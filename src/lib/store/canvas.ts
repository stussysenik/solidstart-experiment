import { createStore, produce } from "solid-js/store";
import type { UIEntity } from "../ai/types";

/**
 * Central data-oriented core. The entire canvas is a flat Record<id, UIEntity>.
 * Components are a pure function of this data — no component-local state.
 * Fine-grained Solid reactivity means mutating one node re-renders only its bindings.
 */
export type CanvasState = {
  entities: Record<string, UIEntity>;
  intent: string;
  streaming: boolean;
  error: string | null;
};

export function createCanvasStore() {
  const [state, setState] = createStore<CanvasState>({
    entities: {},
    intent: "",
    streaming: false,
    error: null,
  });

  const begin = (intent: string) => {
    setState(
      produce((s) => {
        s.entities = {};
        s.intent = intent;
        s.streaming = true;
        s.error = null;
      }),
    );
  };

  const upsertNode = (node: UIEntity) => {
    setState(
      produce((s) => {
        s.entities[node.id] = node;
      }),
    );
  };

  const updateNodeData = (id: string, patch: Record<string, unknown>) => {
    setState(
      produce((s) => {
        const node = s.entities[id];
        if (node) node.data = { ...node.data, ...patch };
      }),
    );
  };

  const finish = () => setState("streaming", false);
  const fail = (error: string) => setState({ streaming: false, error });
  const clear = () => setState({ entities: {}, intent: "", error: null });

  return { state, begin, upsertNode, updateNodeData, finish, fail, clear };
}

export type CanvasStore = ReturnType<typeof createCanvasStore>;
