import { APIEvent } from "@solidjs/start/server";
import { streamLayout } from "~/lib/ai/cerebras";
import { getSessionUser, sessionCookie } from "~/lib/auth/session";
import { hasQuota, recordUsage } from "~/lib/billing/stripe";

function sidFrom(event: APIEvent): string | undefined {
  const header = event.request.headers.get("cookie");
  if (!header) return undefined;
  for (const part of header.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === sessionCookie) return decodeURIComponent(v.join("="));
  }
  return undefined;
}

/** POST /api/spawn — streams structured UI nodes as newline-delimited JSON (NDJSON). */
export async function POST(event: APIEvent) {
  const user = await getSessionUser(sidFrom(event));
  if (!user) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });

  const body = await event.request.json().catch(() => ({}));
  const prompt = String((body as { prompt?: string }).prompt ?? "").trim();
  if (!prompt) return new Response(JSON.stringify({ error: "prompt is required" }), { status: 400 });

  const quota = await hasQuota(user.orgId);
  if (!quota) {
    return new Response(JSON.stringify({ error: "Quota exceeded. Upgrade your plan." }), { status: 429 });
  }

  const stream = new ReadableStream({
    async start(controller) {
      const enc = new TextEncoder();
      const send = (obj: unknown) => controller.enqueue(enc.encode(`${JSON.stringify(obj)}\n`));
      try {
        for await (const evt of streamLayout(prompt)) send(evt);
        await recordUsage(user.orgId, "spawn", 1);
      } catch (e) {
        send({ kind: "error", message: (e as Error).message });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-cache" },
  });
}
