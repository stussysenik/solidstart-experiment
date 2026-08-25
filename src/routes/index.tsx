import { type Component, createSignal, For, onMount, Show } from "solid-js";
import { streamSpawn } from "~/lib/ai/client";
import { planFor } from "~/lib/billing/plans";
import { NodeCard } from "~/lib/components/NodeCard";
import { ThemeToggle } from "~/lib/components/ThemeToggle";
import { createCanvasStore } from "~/lib/store/canvas";
import { createTelemetryStore } from "~/lib/store/telemetry";

const PROMPT_EXAMPLES = [
  "internal workspace manager with live action analytics",
  "micro-SaaS revenue dashboard: MRR, churn, acquisition channels",
  "customer support ticket queue with priority + SLA timers",
  "sprint velocity tracker with burndown and throughput",
];

export default function Home() {
  const canvas = createCanvasStore();
  const telemetry = createTelemetryStore();
  const [quotaMsg, _setQuotaMsg] = createSignal<string | null>(null);

  // Refine/morph feedback loop via hash fragment (client-only, no SSR nav).
  onMount(() => {
    const handleHash = () => {
      const hash = window.location.hash;
      if (hash.startsWith("#refine")) {
        const p = new URLSearchParams(hash.slice(8));
        const target = p.get("target");
        if (target) {
          runStream(`Enhance component [${target}] with richer data, validation, and related metrics.`);
        }
      }
    };
    window.addEventListener("hashchange", handleHash);
    handleHash();
  });

  async function runStream(prompt: string) {
    if (!prompt.trim()) return;
    canvas.begin(prompt);
    telemetry.reset();
    const started = Date.now();
    telemetry.bump("stream initiated");

    try {
      for await (const evt of streamSpawn(prompt)) {
        if (evt.kind === "intent") {
          telemetry.bump(`intent: ${evt.intent.slice(0, 36)}`);
        } else if (evt.kind === "node") {
          canvas.upsertNode(evt.node);
          telemetry.bump(`+ ${evt.node.type} :: ${evt.node.title}`);
        } else {
          canvas.fail(evt.message);
          telemetry.bump(`ERR ${evt.message.slice(0, 50)}`);
        }
      }
      telemetry.setTiming(Date.now() - started, 0);
    } catch (e) {
      canvas.fail((e as Error).message);
      telemetry.bump(`ERR ${(e as Error).message.slice(0, 50)}`);
    } finally {
      canvas.finish();
    }
  }

  const onSubmit = (e: Event) => {
    e.preventDefault();
    runStream(canvas.state.intent);
  };

  const plan = planFor("free");

  return (
    <main class="min-h-screen bg-bg text-ink font-mono">
      {/* ============================================================================
          PANEL 1 — GLOBAL INTENT ENGINE
          ============================================================================ */}
      <section class="max-w-6xl mx-auto px-4 md:px-8 pt-10 md:pt-14">
        <div class="flex items-start justify-between gap-4">
          <AsciiHeader />
          <div class="pt-1 shrink-0">
            <ThemeToggle />
          </div>
        </div>

        <div class="flex items-center justify-between mt-6 mb-4 text-[11px] text-ink-dim uppercase tracking-widest">
          <span>{/* intent engine v1.0 */}</span>
          <div class="flex items-center gap-4">
            <span class="text-accent">●</span>
            <span>
              {plan.name} · {plan.spawnsPerMonth}/mo
            </span>
            <a href="/pricing" class="hover:text-accent transition-colors">
              [upgrade]
            </a>
          </div>
        </div>

        <form onSubmit={onSubmit} class="flex gap-0 surface overflow-hidden">
          <span class="bg-panel text-accent px-3 py-3 text-sm select-none border-r border-line-bright font-bold">
            $
          </span>
          <input
            type="text"
            value={canvas.state.intent}
            onInput={(e) => canvas.begin(e.currentTarget.value)}
            placeholder="describe any internal tool..."
            class="flex-1 bg-panel px-3 py-3 text-sm text-ink focus:outline-none placeholder-ink-faint"
          />
          <button
            type="submit"
            disabled={canvas.state.streaming}
            class="btn-primary px-5 py-3 text-sm tracking-wider disabled:opacity-40 border-l border-line-bright uppercase"
          >
            {canvas.state.streaming ? "spawning.." : "spawn"}
          </button>
        </form>

        <Show when={quotaMsg()}>
          <p class="mt-2 text-xs text-amber">{quotaMsg()}</p>
        </Show>

        <div class="mt-3 flex flex-wrap gap-2">
          <For each={PROMPT_EXAMPLES}>
            {(p) => (
              <button
                type="button"
                onClick={() => {
                  canvas.begin(p);
                  runStream(p);
                }}
                class="text-[11px] text-ink-faint hover:text-accent border border-line hover:border-line-bright px-2.5 py-1 rounded-md transition-colors"
              >
                {p}
              </button>
            )}
          </For>
        </div>
      </section>

      {/* ============================================================================
          TWO-COLUMN — CANVAS + TELEMETRY
          ============================================================================ */}
      <section class="max-w-6xl mx-auto px-4 md:px-8 py-10 grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* CANVAS */}
        <div class="lg:col-span-2 surface-soft p-6 min-h-[400px]">
          <div class="text-[10px] text-ink-faint uppercase tracking-widest mb-4 pb-2 border-b border-line">
            {/* generative canvas · */}
            {Object.keys(canvas.state.entities).length} nodes
          </div>

          <Show
            when={Object.keys(canvas.state.entities).length > 0}
            fallback={
              <div class="border border-dashed border-line py-20 text-center text-ink-faint text-xs rounded-md">
                [ awaiting intent ]
              </div>
            }
          >
            <For each={Object.values(canvas.state.entities)}>{(entity) => <NodeCard node={entity} />}</For>
          </Show>

          <Show when={canvas.state.error}>
            <div class="mt-4 border border-rose/40 bg-rose/8 px-4 py-3 text-xs text-rose rounded-md">
              <span class="font-bold">stream error:</span> {canvas.state.error}
            </div>
          </Show>
        </div>

        {/* TELEMETRY */}
        <div class="surface-soft p-6 lg:sticky lg:top-4 self-start">
          <div class="text-[10px] text-ink-faint uppercase tracking-widest mb-4 pb-2 border-b border-line">
            {/* diagnostics */}
          </div>

          <div class="grid grid-cols-2 gap-3 mb-4">
            <Stat label="paints" value={String(telemetry.state.domPaints)} accent="text-accent" />
            <Stat label="nodes" value={String(telemetry.state.nodeCount)} accent="text-cyan" />
            <Stat label="ms" value={String(telemetry.state.streamMs)} accent="text-amber" />
            <Stat label="tokens" value={String(telemetry.state.tokensEstimate)} accent="text-ink-dim" />
          </div>

          <div class="surface p-3 mb-4">
            <p class="text-[10px] text-ink-faint uppercase mb-1">last event</p>
            <p class="text-[11px] text-ink break-words leading-relaxed">{telemetry.state.lastEvent}</p>
          </div>

          <div class="surface p-3 text-[10px] text-ink-dim leading-relaxed">
            <p class="text-ink-faint uppercase mb-1">{/* note */}</p>
            <p>
              nodes mount via fine-grained reactivity — mutating one metric re-renders only that text node. no
              virtual-dom diff.
            </p>
            <p class="mt-2">
              click <span class="text-accent">[morph]</span> on any node to re-seed the engine with structural
              context.
            </p>
          </div>
        </div>
      </section>

      <footer class="max-w-6xl mx-auto px-4 md:px-8 py-8 text-[10px] text-ink-faint border-t border-line">
        solidgen · spawn functional tools from a prompt · made with ⚡
      </footer>
    </main>
  );
}

const Stat: Component<{ label: string; value: string; accent: string }> = (props) => (
  <div class="surface p-3">
    <span class="text-[9px] text-ink-faint block uppercase tracking-wider">{props.label}</span>
    <span class={`text-xl font-bold ${props.accent}`}>{props.value}</span>
  </div>
);

function AsciiHeader() {
  return (
    <pre class="text-accent text-[10px] sm:text-xs leading-[1.15] select-none overflow-x-hidden">{`
   ╔══════════════════════════════════════╗
   ║   _____ _       _     ____           ║
   ║  / ____| |     | |   / ___|          ║
   ║ | (___ | | ___ | | _| |  _          ║
   ║  \\___ \\| |/ _ \\| |/ / |_| |         ║
   ║  ____) | | (_) |   < \\____|          ║
   ║ |_____/|_|\\___/|_|\\_\\___(_)         ║
   ║         zero-state app spawner       ║
   ╚══════════════════════════════════════╝`}</pre>
  );
}
