import { type Component, For } from "solid-js";
import type { UIEntity } from "../ai/types";

const COLORS = ["#4ade80", "#22d3ee", "#fbbf24", "#fb7185", "#a78bfa"];

export const Chart: Component<{ node: UIEntity }> = (props) => {
  const d = props.node.data as {
    chartType: "bar" | "line";
    labels: string[];
    series: { name: string; points: number[] }[];
    yLabel?: string;
  };
  const max = Math.max(...d.series.flatMap((s) => s.points), 1);

  return (
    <div class="mt-3">
      {d.yLabel && <p class="text-[9px] text-ink-faint uppercase tracking-wider mb-2">{d.yLabel}</p>}
      <div class="space-y-4">
        <For each={d.series}>
          {(s, si) => (
            <div>
              <p class="text-[10px] text-ink-dim mb-1.5">{s.name}</p>
              <div class="flex items-end gap-px h-20">
                <For each={d.labels}>
                  {(_, li) => {
                    const val = s.points[li()] ?? 0;
                    const h = Math.max(4, (val / max) * 100);
                    return (
                      <div class="flex-1 flex flex-col items-center gap-1 group">
                        <div
                          class="w-full transition-opacity group-hover:opacity-80"
                          style={{ height: `${h}%`, "background-color": COLORS[si() % COLORS.length] }}
                        />
                        <span class="text-[7px] text-ink-faint">{d.labels[li()]}</span>
                      </div>
                    );
                  }}
                </For>
              </div>
            </div>
          )}
        </For>
      </div>
    </div>
  );
};
