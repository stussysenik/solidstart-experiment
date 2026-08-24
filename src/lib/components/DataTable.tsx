import { For, type Component } from "solid-js";
import type { UIEntity } from "../ai/types";

export const DataTable: Component<{ node: UIEntity }> = (props) => {
  const d = props.node.data as {
    columns: { key: string; label: string }[];
    rows: Record<string, string | number>[];
  };
  return (
    <div class="mt-4 overflow-x-auto">
      <table class="w-full text-xs text-left">
        <thead>
          <tr class="border-b border-neutral-800">
            <For each={d.columns}>
              {(c) => <th class="py-2 px-3 text-neutral-400 font-medium uppercase tracking-wider text-[10px]">{c.label}</th>}
            </For>
          </tr>
        </thead>
        <tbody>
          <For each={d.rows}>
            {(row) => (
              <tr class="border-b border-neutral-800/50 hover:bg-neutral-900/50">
                <For each={d.columns}>{(c) => <td class="py-2 px-3 text-neutral-300">{String(row[c.key] ?? "")}</td>}</For>
              </tr>
            )}
          </For>
        </tbody>
      </table>
    </div>
  );
};
