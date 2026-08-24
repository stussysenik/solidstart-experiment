import { For, type Component } from "solid-js";
import type { UIEntity } from "../ai/types";

export const StatGrid: Component<{ node: UIEntity }> = (props) => {
  const stats = (props.node.data as { stats: { label: string; value: string | number; delta?: string }[] }).stats;
  return (
    <div class="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3">
      <For each={stats}>
        {(s) => (
          <div class="bg-neutral-950 border border-neutral-800 rounded-xl p-3">
            <p class="text-[10px] text-neutral-500 uppercase tracking-wider">{s.label}</p>
            <p class="text-lg font-mono font-semibold text-neutral-100 mt-1">{s.value}</p>
            {s.delta && <p class="text-[10px] text-emerald-400 mt-0.5">{s.delta}</p>}
          </div>
        )}
      </For>
    </div>
  );
};
