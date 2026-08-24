import type { Component } from "solid-js";
import { Show } from "solid-js";
import type { UIEntity } from "../ai/types";
import { REGISTRY } from "./registry";

export const NodeCard: Component<{ node: UIEntity }> = (props) => {
  const Renderer = REGISTRY[props.node.type];
  const refineHref = `#refine?target=${encodeURIComponent(props.node.id)}`;

  return (
    <div class="border border-line bg-panel p-5 mb-px animate-fade-in group relative">
      <div class="flex items-start justify-between gap-4 mb-3">
        <div class="min-w-0">
          <p class="text-[10px] text-ink-faint uppercase tracking-widest">
            [{props.node.type}] · {props.node.id}
          </p>
          <p class="text-sm text-ink mt-0.5 truncate">{props.node.title}</p>
        </div>
        <a
          href={refineHref}
          class="text-[10px] text-accent opacity-0 group-hover:opacity-100 transition-opacity border border-accent/30 px-2 py-0.5 hover:bg-accent hover:text-bg shrink-0 uppercase tracking-wider"
        >
          ⚡ morph
        </a>
      </div>

      <Show when={Renderer} fallback={<p class="text-xs text-rose">unknown type: {props.node.type}</p>}>
        <Renderer node={props.node} />
      </Show>
    </div>
  );
};
