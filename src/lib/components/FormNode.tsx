import { For, createSignal, type Component } from "solid-js";
import type { UIEntity } from "../ai/types";

export const FormNode: Component<{ node: UIEntity }> = (props) => {
  const d = props.node.data as {
    fields: { name: string; label: string; type: string }[];
    buttonLabel: string;
  };
  const [submitted, setSubmitted] = createSignal(false);

  return (
    <form
      class="mt-4 space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        setSubmitted(true);
        setTimeout(() => setSubmitted(false), 2000);
      }}
    >
      <For each={d.fields}>
        {(f) => (
          <div class="space-y-1">
            <label class="text-xs text-neutral-400 font-medium">{f.label}</label>
            <input
              type={f.type === "number" ? "number" : f.type === "email" ? "email" : "text"}
              name={f.name}
              class="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-2 text-sm focus:border-neutral-600 outline-none text-neutral-300"
            />
          </div>
        )}
      </For>
      <button
        type="submit"
        class="w-full bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold py-2 rounded-lg transition-colors"
      >
        {submitted() ? "✓ Dispatched" : d.buttonLabel}
      </button>
    </form>
  );
};
