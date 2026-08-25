import type { Component } from "solid-js";
import type { UIEntity } from "../ai/types";

export const Metric: Component<{ node: UIEntity }> = (props) => {
  const d = props.node.data as { value: number; unit?: string; trend?: string; label?: string };
  return (
    <div class="mt-3">
      {d.label && <p class="text-[10px] text-ink-dim mb-1 uppercase">{d.label}</p>}
      <div class="flex items-baseline gap-3">
        <span class="text-3xl font-bold text-accent tracking-tight">
          {d.unit === "USD" ? "$" : ""}
          {d.value.toLocaleString()}
          {d.unit && d.unit !== "USD" ? ` ${d.unit}` : ""}
        </span>
        {d.trend && (
          <span class="text-[10px] text-accent border border-accent/40 px-1.5 py-0.5 rounded-sm">
            {d.trend}
          </span>
        )}
      </div>
    </div>
  );
};
