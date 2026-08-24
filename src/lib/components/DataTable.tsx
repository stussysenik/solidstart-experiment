import { type Component, For } from "solid-js";
import type { UIEntity } from "../ai/types";

export const DataTable: Component<{ node: UIEntity }> = (props) => {
  const d = props.node.data as {
    columns: { key: string; label: string }[];
    rows: Record<string, string | number>[];
  };
  return (
    <div class="mt-3 overflow-x-auto border border-line">
      <table class="w-full text-[11px] text-left">
        <thead>
          <For each={d.columns}>
            {(c) => (
              <th class="py-2 px-3 text-ink-dim font-normal uppercase tracking-wider text-[9px] border-b border-line-bright bg-panel">
                {c.label}
              </th>
            )}
          </For>
        </thead>
        <tbody>
          <For each={d.rows}>
            {(row) => (
              <tr class="border-b border-line hover:bg-panel/50">
                <For each={d.columns}>
                  {(c) => <td class="py-2 px-3 text-ink">{String(row[c.key] ?? "")}</td>}
                </For>
              </tr>
            )}
          </For>
        </tbody>
      </table>
    </div>
  );
};
