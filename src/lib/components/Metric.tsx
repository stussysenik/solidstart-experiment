import type { Component } from "solid-js";
import type { UIEntity } from "../ai/types";

export const Metric: Component<{ node: UIEntity }> = (props) => {
  const d = props.node.data as { value: number; unit?: string; trend?: string; label?: string };
  return (
    <div class="mt-4">
      {d.label && <p class="text-xs text-neutral-400 mb-1">{d.label}</p>}
      <div class="flex items-baseline gap-3">
        <span class="text-4xl font-mono font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">
          {d.unit === "USD" ? "$" : ""}
          {d.value.toLocaleString()}
          {d.unit && d.unit !== "USD" ? ` ${d.unit}` : ""}
        </span>
        {d.trend && (
          <span class="text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded font-medium">
            {d.trend}
          </span>
        )}
      </div>
    </div>
  );
};
