import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { db, schema } from "../db/client";

const SESSION_TTL_DAYS = 30;
const SESSION_TTL_MS = SESSION_TTL_DAYS * 24 * 60 * 60 * 1000;

export type SessionUser = {
  id: string;
  orgId: string;
  email: string;
  name: string | null;
  role: string;
  plan: string;
};

export async function createSession(userId: string, orgId: string): Promise<string> {
  const id = randomUUID();
  const expiresAt = Math.floor((Date.now() + SESSION_TTL_MS) / 1000);
  await db.insert(schema.sessions).values({ id, userId, orgId, expiresAt });
  return id;
}

export async function getSessionUser(sessionId: string | undefined | null): Promise<SessionUser | null> {
  if (!sessionId) return null;
  const rows = await db
    .select({
      id: schema.users.id,
      orgId: schema.users.orgId,
      email: schema.users.email,
      name: schema.users.name,
      role: schema.users.role,
      plan: schema.orgs.plan,
      expiresAt: schema.sessions.expiresAt,
    })
    .from(schema.sessions)
    .innerJoin(schema.users, eq(schema.sessions.userId, schema.users.id))
    .innerJoin(schema.orgs, eq(schema.users.orgId, schema.orgs.id))
    .where(eq(schema.sessions.id, sessionId))
    .limit(1);

  const row = rows[0];
  if (!row) return null;
  if (row.expiresAt * 1000 < Date.now()) {
    await db.delete(schema.sessions).where(eq(schema.sessions.id, sessionId));
    return null;
  }
  return {
    id: row.id,
    orgId: row.orgId,
    email: row.email,
    name: row.name,
    role: row.role,
    plan: row.plan,
  };
}

export async function destroySession(sessionId: string): Promise<void> {
  await db.delete(schema.sessions).where(eq(schema.sessions.id, sessionId));
}

export const sessionCookie = "sid";
