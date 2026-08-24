import { createMiddleware } from "@solidjs/start/middleware";
import { getCookie } from "vinxi/http";
import { getSessionUser, sessionCookie } from "./lib/auth/session";

export default createMiddleware({
  onRequest: async (event) => {
    const sid = getCookie(event, sessionCookie);
    const user = await getSessionUser(sid);
    (event as unknown as { locals: Record<string, unknown> }).locals.user = user;
  },
});
