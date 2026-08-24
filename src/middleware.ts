import { createMiddleware } from "@solidjs/start/middleware";
import { getSessionUser, sessionCookie } from "./lib/auth/session";

function readCookie(header: string | null, name: string): string | undefined {
  if (!header) return undefined;
  for (const part of header.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return decodeURIComponent(v.join("="));
  }
  return undefined;
}

export default createMiddleware({
  onRequest: async (event) => {
    const request = (event as unknown as { request: Request }).request;
    const sid = readCookie(request.headers.get("cookie"), sessionCookie);
    const user = await getSessionUser(sid);
    (event as unknown as { locals: Record<string, unknown> }).locals.user = user;
  },
});
