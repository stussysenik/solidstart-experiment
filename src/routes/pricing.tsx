import { For } from "solid-js";
import { PLANS, type PlanId } from "~/lib/billing/plans";

const TIERS: PlanId[] = ["starter", "pro", "team"];

export default function Pricing() {
  return (
    <main class="min-h-screen bg-bg text-ink font-mono p-6 md:p-12">
      <div class="max-w-4xl mx-auto">
        <pre class="text-accent text-[10px] leading-tight mb-2">{`╔═══════════════════════════╗
║  solidgen · pricing      ║
╚═══════════════════════════╝`}</pre>
        <p class="text-[10px] text-ink-faint uppercase tracking-widest mb-8">
          {/* plans that scale with your stack */}
        </p>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-px bg-line">
          <For each={TIERS}>
            {(planId) => {
              const plan = PLANS[planId];
              return (
                <div class="bg-bg p-6 flex flex-col">
                  <p class="text-[10px] text-ink-faint uppercase tracking-widest">{plan.name}</p>
                  <p class="text-2xl font-bold text-accent mt-1">{plan.priceLabel}</p>
                  <p class="text-[10px] text-ink-dim mt-1 mb-4">
                    {plan.seats} seats · {plan.spawnsPerMonth.toLocaleString()}/mo
                  </p>
                  <ul class="space-y-2 flex-1">
                    <For each={plan.features}>
                      {(f) => (
                        <li class="text-[11px] text-ink-dim flex gap-2">
                          <span class="text-accent">›</span>
                          {f}
                        </li>
                      )}
                    </For>
                  </ul>
                  <a
                    href="/signup"
                    class="mt-6 text-center border border-accent text-accent text-xs font-bold py-2.5 tracking-wider hover:bg-accent hover:text-bg transition-colors uppercase"
                  >
                    start {plan.name}
                  </a>
                </div>
              );
            }}
          </For>
        </div>

        <p class="text-[10px] text-ink-faint mt-6 text-center">
          encrypted streaming · saved dashboards · stripe-managed billing ·{" "}
          <a href="mailto:hello@solidgen.dev" class="text-accent hover:underline">
            contact sales
          </a>
        </p>
      </div>
    </main>
  );
}
