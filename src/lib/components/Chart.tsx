import { For, type Component } from "solid-js";
import type { UIEntity } from "../ai/types";

export const Chart: Component<{ node: UIEntity }> = (props) => {
  const d = props.node.data as {
    chartType: "bar" | "line";
    labels: string[];
    series: { name: string; points: number[] }[];
    yLabel?: string;
  };
  const max = Math.max(...d.series.flatMap((s) => s.points), 1);
  const colors = ["#818cf8", "#22d3ee", "#34d399", "#fbbf24", "#f472b6"];

  return (
    <div class="mt-4">
      {d.yLabel && <p class="text-[10px] text-neutral-500 uppercase tracking-wider mb-2">{d.yLabel}</p>}
      <div class="space-y-3">
        <For each={d.series}>
          {(s, si) => (
            <div>
              <p class="text-[10px] text-neutral-400 mb-1 font-medium">{s.name}</p>
              <div class="flex items-end gap-1 h-24">
                <For each={d.labels}>
                  {(label, li) => {
                    const val = s.points[li()] ?? 0;
                    const h = Math.max(2, (val / max) * 100);
                    return (
                      <div class="flex-1 flex flex-col items-center gap-1 group">
                        <div
                          class="w-full rounded-t transition-all group-hover:opacity-80"
                          style={{
                            height: `${h}%`,
                            "background-color": colors[si() % colors.length],
                          }}
                          title={`${label}: ${val}`}
                        />
                        <span class="text-[8px] text-neutral-600 truncate max-w-full">{label}</span>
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
