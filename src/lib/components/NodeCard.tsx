import type { Component } from "solid-js";
import { Show } from "solid-js";
import type { UIEntity } from "../ai/types";
import { REGISTRY } from "./registry";

export const NodeCard: Component<{ node: UIEntity }> = (props) => {
  const Renderer = REGISTRY[props.node.type];
  const refineHref = `#refine?target=${encodeURIComponent(props.node.id)}`;

  return (
    <div class="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 shadow-lg transition-all duration-200 hover:border-neutral-700 relative group animate-fade-in-up">
      {/* Feedback-loop anchor: clicking re-seeds the intent engine with structural context */}
      <a
        href={refineHref}
        class="absolute top-4 right-4 text-[10px] font-mono uppercase tracking-widest text-brand-400 opacity-0 group-hover:opacity-100 transition-opacity bg-brand-500/10 border border-brand-500/20 px-2 py-1 rounded-full hover:bg-brand-500/20"
      >
        ⚡ Morph
      </a>

      <p class="text-[11px] font-mono text-neutral-500 uppercase tracking-widest">{props.node.title}</p>

      <Show when={Renderer} fallback={<p class="mt-4 text-sm text-rose-400">Unknown node type: {props.node.type}</p>}>
        <Renderer node={props.node} />
      </Show>
    </div>
  );
};
