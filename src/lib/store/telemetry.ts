import { createStore } from "solid-js/store";

export type TelemetryState = {
  domPaints: number;
  nodeCount: number;
  streamMs: number;
  tokensEstimate: number;
  lastEvent: string;
};

export function createTelemetryStore() {
  const [state, setState] = createStore<TelemetryState>({
    domPaints: 0,
    nodeCount: 0,
    streamMs: 0,
    tokensEstimate: 0,
    lastEvent: "Idle",
  });

  const bump = (event: string, nodeDelta = 1) => {
    setState((s) => ({
      domPaints: s.domPaints + 1,
      nodeCount: s.nodeCount + nodeDelta,
      lastEvent: event,
    }));
  };

  const setTiming = (streamMs: number, tokensEstimate: number) => {
    setState({ streamMs, tokensEstimate });
  };

  const reset = () =>
    setState({
      domPaints: 0,
      nodeCount: 0,
      streamMs: 0,
      tokensEstimate: 0,
      lastEvent: "Idle",
    });

  return { state, bump, setTiming, reset };
}

export type TelemetryStore = ReturnType<typeof createTelemetryStore>;
