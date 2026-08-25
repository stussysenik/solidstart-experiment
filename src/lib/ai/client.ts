import type { UIEntity } from "./types";

/**
 * Client-side streaming spawn. POSTs the prompt to the server's NDJSON endpoint
 * (/api/spawn) and yields parsed events as they arrive.
 *
 * The server owns the Cerebras key, auth, and quota — the client never touches them.
 */
export type SpawnEvent =
  | { kind: "intent"; intent: string }
  | { kind: "node"; node: UIEntity }
  | { kind: "error"; message: string };

export class SpawnError extends Error {}

export async function* streamSpawn(prompt: string): AsyncGenerator<SpawnEvent> {
  let res: Response;
  try {
    res = await fetch("/api/spawn", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt }),
    });
  } catch (e) {
    throw new SpawnError(`Network error: ${(e as Error).message}`);
  }

  if (res.status === 401) {
    throw new SpawnError("Sign in to spawn tools.");
  }
  if (res.status === 429) {
    throw new SpawnError("Quota exceeded. Upgrade your plan.");
  }
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new SpawnError((body as { error?: string }).error ?? `Request failed (${res.status})`);
  }

  if (!res.body) throw new SpawnError("No response stream.");

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buf = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    const lines = buf.split("\n");
    buf = lines.pop() ?? "";
    for (const line of lines) {
      const t = line.trim();
      if (!t) continue;
      try {
        yield JSON.parse(t) as SpawnEvent;
      } catch {
        /* skip malformed line */
      }
    }
  }
}
