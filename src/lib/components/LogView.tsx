import { type Component, For } from "solid-js";
import type { UIEntity } from "../ai/types";

const LEVEL: Record<string, string> = {
  info: "text-cyan border-cyan/30 bg-cyan/5",
  success: "text-accent border-accent/30 bg-accent/5",
  warn: "text-amber border-amber/30 bg-amber/5",
  error: "text-rose border-rose/30 bg-rose/5",
} as const;

const LEVEL_TAG: Record<string, string> = {
  info: "INF",
  success: " OK",
  warn: "WRN",
  error: "ERR",
} as const;

export const LogView: Component<{ node: UIEntity }> = (props) => {
  const entries = (
    props.node.data as { entries: { level: "info" | "warn" | "error" | "success"; message: string }[] }
  ).entries;
  return (
    <div class="mt-3 space-y-1 max-h-52 overflow-y-auto">
      <For each={entries}>
        {(e) => (
          <div class={`text-[11px] px-2.5 py-1.5 border ${LEVEL[e.level]}`}>
            <span class="opacity-60 mr-2">[{LEVEL_TAG[e.level]}]</span>
            {e.message}
          </div>
        )}
      </For>
    </div>
  );
};
