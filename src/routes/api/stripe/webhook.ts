import { APIEvent } from "@solidjs/start/server";
import { handleWebhook } from "~/lib/billing/stripe";

/** POST /api/stripe/webhook — raw body signature verification + plan sync. */
export async function POST(event: APIEvent) {
  const sig = event.request.headers.get("stripe-signature");
  if (!sig) return new Response("Missing signature", { status: 400 });

  const payload = await event.request.text();
  try {
    await handleWebhook(payload, sig);
    return new Response("ok", { status: 200 });
  } catch (e) {
    return new Response(`Webhook error: ${(e as Error).message}`, { status: 400 });
  }
}
