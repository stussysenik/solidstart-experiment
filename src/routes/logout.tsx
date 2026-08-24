import { action, redirect } from "@solidjs/router";
import { deleteCookie, getCookie } from "vinxi/http";
import { destroySession, sessionCookie } from "~/lib/auth/session";

const logout = action(async () => {
  "use server";
  const sid = getCookie(sessionCookie);
  if (sid) await destroySession(sid);
  deleteCookie(sessionCookie);
  throw redirect("/login");
});

export default function Logout() {
  return (
    <main class="min-h-screen bg-neutral-950 text-neutral-100 flex items-center justify-center">
      <form action={logout} method="post">
        <button
          type="submit"
          class="bg-neutral-800 hover:bg-neutral-700 text-white font-semibold py-2.5 px-6 rounded-lg transition-colors"
        >
          Log out
        </button>
      </form>
    </main>
  );
}
