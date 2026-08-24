import { randomUUID } from "node:crypto";
import { action, redirect } from "@solidjs/router";
import { eq } from "drizzle-orm";
import { setCookie } from "vinxi/http";
import { hashPassword } from "~/lib/auth/password";
import { createSession, sessionCookie } from "~/lib/auth/session";
import { db, schema } from "~/lib/db/client";

const signup = action(async (form: FormData) => {
  "use server";
  const orgName = String(form.get("orgName") ?? "").trim();
  const name = String(form.get("name") ?? "").trim();
  const email = String(form.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(form.get("password") ?? "");

  if (!email || password.length < 8 || !orgName) {
    throw new Error("Email, org name, and a password of 8+ chars are required.");
  }

  const existing = await db.select().from(schema.users).where(eq(schema.users.email, email)).limit(1);
  if (existing[0]) throw new Error("An account with that email already exists.");

  const orgId = randomUUID();
  const userId = randomUUID();
  const slug = `${orgName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")}-${orgId.slice(0, 4)}`;

  await db.insert(schema.orgs).values({ id: orgId, name: orgName, slug, plan: "free", spawnQuota: 20 });
  await db
    .insert(schema.users)
    .values({ id: userId, orgId, email, name, passwordHash: hashPassword(password), role: "owner" });

  const sid = await createSession(userId, orgId);
  setCookie(sessionCookie, sid, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });

  throw redirect("/");
});

export default function Signup() {
  return (
    <main class="min-h-screen bg-bg text-ink font-mono flex items-center justify-center p-6">
      <form action={signup} method="post" class="w-full max-w-sm border border-line-bright p-6 space-y-4">
        <pre class="text-accent text-[10px] leading-tight">{`╔══════════════╗
║   solidgen   ║
╚══════════════╝`}</pre>
        <p class="text-[10px] text-ink-faint uppercase tracking-widest pb-2 border-b border-line">
          {/* create workspace */}
        </p>

        <Field name="orgName" label="organization" placeholder="Acme Inc." required />
        <Field name="name" label="your name" placeholder="Jane Doe" />
        <Field name="email" label="email" type="email" placeholder="jane@acme.com" required />
        <Field name="password" label="password" type="password" placeholder="min 8 chars" required />

        <button
          type="submit"
          class="w-full bg-accent text-bg text-xs font-bold py-2.5 tracking-wider hover:bg-accent-dim transition-colors uppercase"
        >
          create account
        </button>

        <p class="text-[10px] text-ink-faint text-center pt-2">
          have an account?{" "}
          <a href="/login" class="text-accent hover:underline">
            [log in]
          </a>
        </p>
      </form>
    </main>
  );
}

function Field(props: {
  name: string;
  label: string;
  type?: string;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <div class="space-y-1">
      <label for={props.name} class="text-[10px] text-ink-dim uppercase tracking-wider">
        {props.label}
      </label>
      <input
        id={props.name}
        name={props.name}
        type={props.type ?? "text"}
        placeholder={props.placeholder}
        required={props.required}
        class="w-full bg-panel border border-line-bright px-2.5 py-2 text-xs text-ink focus:border-accent outline-none transition-colors placeholder-ink-faint"
      />
    </div>
  );
}
