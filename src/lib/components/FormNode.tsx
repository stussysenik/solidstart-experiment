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
              class="field"
            />
          </label>
        )}
      </For>
      <button type="submit" class="btn-primary w-full">
        {submitted() ? "✓ dispatched" : d.buttonLabel}
      </button>
    </form>
  );
};
