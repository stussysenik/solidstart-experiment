import { type SpawnResponse, SpawnResponseSchema } from "./types";

const CEREBRAS_BASE = process.env.CEREBRAS_BASE_URL ?? "https://api.cerebras.ai/v1";
const CEREBRAS_MODEL = process.env.CEREBRAS_MODEL ?? "Qwen/Qwen3-235B-A22B-Instruct-2507";
const CEREBRAS_KEY = process.env.CEREBRAS_API_KEY ?? "";

/** Wire-format JSON schema for Cerebras structured output (OpenAI json_schema mode). */
const SOLIDGEN_JSON_SCHEMA: Record<string, unknown> = {
  type: "object",
  properties: {
    intent: { type: "string" },
    nodes: {
      type: "array",
      items: {
        type: "object",
        properties: {
          id: { type: "string" },
          type: { type: "string", enum: ["metric", "form", "chart", "log", "datatable", "statgrid"] },
          title: { type: "string" },
          data: { type: "object" },
        },
        required: ["id", "type", "title", "data"],
        additionalProperties: false,
      },
    },
  },
  required: ["intent", "nodes"],
  additionalProperties: false,
};

const SYSTEM_PROMPT = `You are SolidGen, an engine that turns a business tool description into a JSON dashboard layout.
You MUST respond with ONLY a JSON object matching this exact schema — no markdown, no commentary:
{
  "intent": "<one short sentence describing what you understood>",
  "nodes": [
    {
      "id": "<unique-slug-like-id>",
      "type": "<metric|form|chart|log|datatable|statgrid>",
      "title": "<short human title>",
      "data": { ... }
    }
  ]
}

Data shapes per type:
- metric: { value: number, unit?: string, trend?: string, label?: string }
- form: { fields: [{name,label,type?}], buttonLabel?: string }   type in text|number|email
- chart: { chartType: "bar"|"line", labels: string[], series: [{name,points:number[]}], yLabel?: string }
- log: { entries: [{level:"info"|"warn"|"error"|"success", message}] }
- datatable: { columns: [{key,label}], rows: [{...}] }
- statgrid: { stats: [{label,value,delta?}] }

Rules: 2-6 nodes. ids must be unique kebab ids. Generate realistic-looking business data. Output ONLY the JSON object.`;

export class AiError extends Error {
  constructor(
    message: string,
    readonly status: number = 500,
  ) {
    super(message);
  }
}

/**
 * Calls Cerebras (OpenAI-compatible) with structured JSON mode.
 * Returns parsed SpawnResponse. Throws AiError on failure.
 */
export async function generateLayout(userPrompt: string): Promise<SpawnResponse> {
  if (!CEREBRAS_KEY) {
    throw new AiError("CEREBRAS_API_KEY is not configured on the server.", 503);
  }

  const res = await fetch(`${CEREBRAS_BASE}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${CEREBRAS_KEY}`,
    },
    body: JSON.stringify({
      model: CEREBRAS_MODEL,
      temperature: 0.4,
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "solidgen_spawn",
          strict: true,
          schema: SOLIDGEN_JSON_SCHEMA,
        },
      },
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userPrompt },
      ],
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new AiError(`Cerebras request failed (${res.status}): ${body.slice(0, 300)}`, res.status);
  }

  const json = (await res.json()) as ChatCompletion;
  const content = json.choices?.[0]?.message?.content;
  if (!content) throw new AiError("Cerebras returned no content.", 502);

  try {
    const parsed = JSON.parse(content);
    return SpawnResponseSchema.parse(parsed);
  } catch (e) {
    throw new AiError(`Cerebras output did not match schema: ${(e as Error).message}`, 502);
  }
}

/** Streaming variant: yields partial parsed nodes as they arrive. Uses SSE deltas. */
export async function* streamLayout(
  userPrompt: string,
): AsyncGenerator<
  { kind: "intent"; intent: string } | { kind: "node"; node: SpawnResponse["nodes"][number] }
> {
  if (!CEREBRAS_KEY) throw new AiError("CEREBRAS_API_KEY is not configured on the server.", 503);

  const res = await fetch(`${CEREBRAS_BASE}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${CEREBRAS_KEY}`,
    },
    body: JSON.stringify({
      model: CEREBRAS_MODEL,
      temperature: 0.4,
      stream: true,
      messages: [
        {
          role: "system",
          content: `${SYSTEM_PROMPT}\n\nStream your reasoning, but the final assistant message MUST be ONLY the JSON object.`,
        },
        { role: "user", content: userPrompt },
      ],
    }),
  });

  if (!res.ok || !res.body) {
    const body = await res.text().catch(() => "");
    throw new AiError(`Cerebras stream request failed (${res.status}): ${body.slice(0, 300)}`, res.status);
  }

  // Accumulate streamed content, then parse once complete.
  // (True incremental node streaming requires a token-level JSON parser; we keep it
  // simple and correct: stream tokens, emit a single parsed result at the end, but
  // surface intent early when we can.)
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buf = "";
  let fullContent = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    const lines = buf.split("\n");
    buf = lines.pop() ?? "";
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed?.startsWith("data: ")) continue;
      const data = trimmed.slice(6);
      if (data === "[DONE]") continue;
      try {
        const evt = JSON.parse(data) as StreamEvent;
        const delta = evt.choices?.[0]?.delta?.content;
        if (delta) fullContent += delta;
      } catch {
        /* ignore malformed event */
      }
    }
  }

  // Extract the JSON object from whatever the model returned.
  const jsonMatch = fullContent.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new AiError("Stream produced no JSON object.", 502);

  try {
    const parsed = SpawnResponseSchema.parse(JSON.parse(jsonMatch[0]));
    yield { kind: "intent", intent: parsed.intent };
    for (const node of parsed.nodes) {
      yield { kind: "node", node };
    }
  } catch (e) {
    throw new AiError(`Streamed output did not match schema: ${(e as Error).message}`, 502);
  }
}

// --- minimal type shims for the OpenAI-compatible response ---

interface ChatCompletion {
  choices?: { message?: { content?: string } }[];
}
interface StreamEvent {
  choices?: { delta?: { content?: string } }[];
}
