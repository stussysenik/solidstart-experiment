import { APIEvent } from "@solidjs/start/server";
import { getSessionUser, sessionCookie } from "~/lib/auth/session";
import { createCheckoutSession, isConfigured } from "~/lib/billing/stripe";

function sidFrom(event: APIEvent): string | undefined {
  const header = event.request.headers.get("cookie");
  if (!header) return undefined;
  for (const part of header.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === sessionCookie) return decodeURIComponent(v.join("="));
  }
  return undefined;
}

/** POST /api/stripe/checkout — creates a Stripe Checkout session for a plan. */
export async function POST(event: APIEvent) {
  const user = await getSessionUser(sidFrom(event));
  if (!user) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });
  if (!isConfigured())
    return new Response(JSON.stringify({ error: "Billing not configured" }), { status: 503 });

  const body = await event.request.json().catch(() => ({}));
  const planId = String((body as { planId?: string }).planId ?? "starter") as Parameters<
    typeof createCheckoutSession
  >[0]["planId"];

  const origin = new URL(event.request.url).origin;
  const url = await createCheckoutSession({
    planId,
    customerEmail: user.email,
    orgId: user.orgId,
    successUrl: `${origin}/?checkout=success`,
    cancelUrl: `${origin}/pricing?checkout=cancel`,
  });

  return new Response(JSON.stringify({ url }), { headers: { "Content-Type": "application/json" } });
}
