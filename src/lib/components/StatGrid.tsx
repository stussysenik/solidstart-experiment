import { type Component, For } from "solid-js";
import type { UIEntity } from "../ai/types";

export const StatGrid: Component<{ node: UIEntity }> = (props) => {
  const stats = (props.node.data as { stats: { label: string; value: string | number; delta?: string }[] })
    .stats;
  return (
    <div class="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-px bg-line">
      <For each={stats}>
        {(s) => (
          <div class="bg-bg p-3">
            <p class="text-[9px] text-ink-faint uppercase tracking-wider">{s.label}</p>
            <p class="text-base font-bold text-ink mt-1">{s.value}</p>
            {s.delta && <p class="text-[9px] text-accent mt-0.5">{s.delta}</p>}
          </div>
        )}
      </For>
    </div>
  );
};
