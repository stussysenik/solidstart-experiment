export type PlanId = "free" | "starter" | "pro" | "team";

export type Plan = {
  id: PlanId;
  name: string;
  priceLabel: string;
  spawnsPerMonth: number;
  seats: number;
  features: string[];
};

export const PLANS: Record<PlanId, Plan> = {
  free: {
    id: "free",
    name: "Free",
    priceLabel: "$0",
    spawnsPerMonth: 20,
    seats: 1,
    features: ["20 spawns / month", "1 seat", "Community support"],
  },
  starter: {
    id: "starter",
    name: "Starter",
    priceLabel: "$29/mo",
    spawnsPerMonth: 200,
    seats: 3,
    features: ["200 spawns / month", "3 seats", "Saved dashboards", "Email support"],
  },
  pro: {
    id: "pro",
    name: "Pro",
    priceLabel: "$99/mo",
    spawnsPerMonth: 2000,
    seats: 10,
    features: ["2,000 spawns / month", "10 seats", "Saved dashboards", "Priority support", "API access"],
  },
  team: {
    id: "team",
    name: "Team",
    priceLabel: "$299/mo",
    spawnsPerMonth: 10000,
    seats: 50,
    features: ["10,000 spawns / month", "50 seats", "SSO", "Audit log", "Dedicated support"],
  },
};

export const PLAN_IDS = Object.keys(PLANS) as PlanId[];

export function planFor(planId: string | undefined | null): Plan {
  const id = (planId ?? "free") as PlanId;
  return PLANS[id] ?? PLANS.free;
}
