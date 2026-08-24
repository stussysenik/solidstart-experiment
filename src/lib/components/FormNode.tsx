import { type Component, createSignal, For } from "solid-js";
import type { UIEntity } from "../ai/types";

export const FormNode: Component<{ node: UIEntity }> = (props) => {
  const d = props.node.data as {
    fields: { name: string; label: string; type: string }[];
    buttonLabel: string;
  };
  const [submitted, setSubmitted] = createSignal(false);

  return (
    <form
      class="mt-3 space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        setSubmitted(true);
        setTimeout(() => setSubmitted(false), 2000);
      }}
    >
      <For each={d.fields}>
        {(f) => (
          <label class="block space-y-1">
            <span class="text-[10px] text-ink-dim uppercase tracking-wider">{f.label}</span>
            <input
              type={f.type === "number" ? "number" : f.type === "email" ? "email" : "text"}
              name={f.name}
              class="w-full bg-bg border border-line-bright px-2.5 py-2 text-xs text-ink focus:border-accent outline-none transition-colors"
            />
          </label>
        )}
      </For>
      <button
        type="submit"
        class="w-full bg-accent text-bg text-xs font-bold py-2.5 tracking-wider hover:bg-accent-dim transition-colors uppercase"
      >
        {submitted() ? "✓ dispatched" : d.buttonLabel}
      </button>
    </form>
  );
};
