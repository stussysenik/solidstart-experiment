import { For, type Component } from "solid-js";
import type { UIEntity } from "../ai/types";

const LEVEL_STYLE = {
  info: "text-sky-400 bg-sky-500/10 border-sky-500/20",
  success: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  warn: "text-amber-400 bg-amber-500/10 border-amber-500/20",
  error: "text-rose-400 bg-rose-500/10 border-rose-500/20",
} as const;

export const LogView: Component<{ node: UIEntity }> = (props) => {
  const entries = (props.node.data as { entries: { level: "info" | "warn" | "error" | "success"; message: string }[] }).entries;
  return (
    <div class="mt-4 space-y-1.5 max-h-56 overflow-y-auto">
      <For each={entries}>
        {(e) => (
          <div class={`text-xs font-mono px-2.5 py-1.5 rounded border ${LEVEL_STYLE[e.level]}`}>
            <span class="opacity-70 mr-2">{e.level.toUpperCase()}</span>
            {e.message}
          </div>
        )}
      </For>
    </div>
  );
};
