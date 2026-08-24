import { eq } from "drizzle-orm";
import Stripe from "stripe";
import { db, schema } from "../db/client";
import { PLANS, type PlanId } from "./plans";

export const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY) : null;

export const PRICE_MAP: Record<string, PlanId> = {};
for (const planId of Object.keys(PLANS) as PlanId[]) {
  const envKey = `STRIPE_PRICE_${planId.toUpperCase()}`;
  const price = process.env[envKey];
  if (price) PRICE_MAP[price] = planId;
}

export function isConfigured(): boolean {
  return Boolean(stripe && process.env.STRIPE_SECRET_KEY);
}

export async function createCheckoutSession(params: {
  planId: PlanId;
  customerEmail: string;
  orgId: string;
  successUrl: string;
  cancelUrl: string;
}): Promise<string> {
  if (!stripe) throw new Error("Stripe is not configured");
  const priceId = process.env[`STRIPE_PRICE_${params.planId.toUpperCase()}`];
  if (!priceId) throw new Error(`No Stripe price for plan ${params.planId}`);

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer_email: params.customerEmail,
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: params.successUrl,
    cancel_url: params.cancelUrl,
    metadata: { orgId: params.orgId },
    subscription_data: { metadata: { orgId: params.orgId } },
  });
  return session.url ?? params.successUrl;
}

export async function createPortalSession(customerId: string, returnUrl: string): Promise<string> {
  if (!stripe) throw new Error("Stripe is not configured");
  const session = await stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: returnUrl,
  });
  return session.url;
}

/** Apply a subscription event to an org's plan + quota. */
export async function applySubscriptionPlan(orgId: string, planId: PlanId): Promise<void> {
  const plan = PLANS[planId];
  if (!plan) return;
  await db
    .update(schema.orgs)
    .set({ plan: planId, spawnQuota: plan.spawnsPerMonth })
    .where(eq(schema.orgs.id, orgId));
}

export async function handleWebhook(payload: string, sig: string): Promise<void> {
  if (!stripe || !process.env.STRIPE_WEBHOOK_SECRET) throw new Error("Stripe not configured");
  const event = stripe.webhooks.constructEvent(payload, sig, process.env.STRIPE_WEBHOOK_SECRET);

  switch (event.type) {
    case "checkout.session.completed": {
      const sub = event.data.object as Stripe.Checkout.Session;
      const orgId = sub.metadata?.orgId;
      const subscriptionId = typeof sub.subscription === "string" ? sub.subscription : null;
      if (orgId && subscriptionId) {
        await db
          .update(schema.orgs)
          .set({ stripeSubscriptionId: subscriptionId })
          .where(eq(schema.orgs.id, orgId));
      }
      break;
    }
    case "customer.subscription.created":
    case "customer.subscription.updated": {
      const sub = event.data.object as Stripe.Subscription;
      const orgId = sub.metadata?.orgId;
      const priceId = sub.items.data[0]?.price?.id;
      if (orgId && priceId && PRICE_MAP[priceId]) {
        await applySubscriptionPlan(orgId, PRICE_MAP[priceId]);
        await db.update(schema.orgs).set({ stripeSubscriptionId: sub.id }).where(eq(schema.orgs.id, orgId));
      }
      break;
    }
    case "customer.subscription.deleted": {
      const sub = event.data.object as Stripe.Subscription;
      const orgId = sub.metadata?.orgId;
      if (orgId) {
        await applySubscriptionPlan(orgId, "free");
        await db.update(schema.orgs).set({ stripeSubscriptionId: null }).where(eq(schema.orgs.id, orgId));
      }
      break;
    }
  }
}

/** Record a usage event and increment the org's spawns_used counter. */
export async function recordUsage(orgId: string, type = "spawn", amount = 1): Promise<void> {
  const { randomUUID } = await import("node:crypto");
  await db.insert(schema.usageEvents).values({ id: randomUUID(), orgId, type, amount });
  const org = (await db.select().from(schema.orgs).where(eq(schema.orgs.id, orgId)).limit(1))[0];
  if (org) {
    await db
      .update(schema.orgs)
      .set({ spawnsUsed: org.spawnsUsed + amount })
      .where(eq(schema.orgs.id, orgId));
  }
}

/** Returns true if the org has quota remaining. */
export async function hasQuota(orgId: string): Promise<boolean> {
  const org = (await db.select().from(schema.orgs).where(eq(schema.orgs.id, orgId)).limit(1))[0];
  if (!org) return false;
  return org.spawnsUsed < org.spawnQuota;
}
