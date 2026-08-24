import { action, redirect } from "@solidjs/router";
import { eq } from "drizzle-orm";
import { setCookie } from "vinxi/http";
import { verifyPassword } from "~/lib/auth/password";
import { createSession, sessionCookie } from "~/lib/auth/session";
import { db, schema } from "~/lib/db/client";

const login = action(async (form: FormData) => {
  "use server";
  const email = String(form.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(form.get("password") ?? "");

  const rows = await db.select().from(schema.users).where(eq(schema.users.email, email)).limit(1);
  const user = rows[0];
  if (!user || !verifyPassword(password, user.passwordHash)) {
    throw new Error("Invalid email or password.");
  }

  const sid = await createSession(user.id, user.orgId);
  setCookie(sessionCookie, sid, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });

  throw redirect("/");
});

export default function Login() {
  return (
    <main class="min-h-screen bg-bg text-ink font-mono flex items-center justify-center p-6">
      <form action={login} method="post" class="w-full max-w-sm border border-line-bright p-6 space-y-4">
        <pre class="text-accent text-[10px] leading-tight">{`╔══════════════╗
║   solidgen   ║
╚══════════════╝`}</pre>
        <p class="text-[10px] text-ink-faint uppercase tracking-widest pb-2 border-b border-line">
          {/* log in */}
        </p>

        <Field name="email" label="email" type="email" required />
        <Field name="password" label="password" type="password" required />

        <button
          type="submit"
          class="w-full bg-accent text-bg text-xs font-bold py-2.5 tracking-wider hover:bg-accent-dim transition-colors uppercase"
        >
          authenticate
        </button>

        <p class="text-[10px] text-ink-faint text-center pt-2">
          no account?{" "}
          <a href="/signup" class="text-accent hover:underline">
            [sign up]
          </a>
        </p>
      </form>
    </main>
  );
}

function Field(props: { name: string; label: string; type?: string; required?: boolean }) {
  return (
    <div class="space-y-1">
      <label for={props.name} class="text-[10px] text-ink-dim uppercase tracking-wider">
        {props.label}
      </label>
      <input
        id={props.name}
        name={props.name}
        type={props.type ?? "text"}
        required={props.required}
        class="w-full bg-panel border border-line-bright px-2.5 py-2 text-xs text-ink focus:border-accent outline-none transition-colors"
      />
    </div>
  );
}
