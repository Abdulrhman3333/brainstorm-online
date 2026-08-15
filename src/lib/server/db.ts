import { createClient, type Client } from "@libsql/client";

const url = process.env.TURSO_DATABASE_URL ?? "file:brainstorm.db";

export const db: Client = createClient({
  url,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

const SCHEMA = `
CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  admin_key TEXT NOT NULL,
  title TEXT NOT NULL DEFAULT 'جلسة عصف ذهني',
  version INTEGER NOT NULL DEFAULT 1,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS topics (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL,
  title TEXT NOT NULL,
  position INTEGER NOT NULL,
  created_by TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS ideas (
  id TEXT PRIMARY KEY,
  topic_id TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  created_by TEXT NOT NULL,
  author_name TEXT NOT NULL DEFAULT 'ضيف',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS comments (
  id TEXT PRIMARY KEY,
  idea_id TEXT NOT NULL,
  body TEXT NOT NULL,
  created_by TEXT NOT NULL,
  author_name TEXT NOT NULL DEFAULT 'ضيف',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS votes (
  target_type TEXT NOT NULL,
  target_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  value INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (target_type, target_id, user_id)
);
CREATE INDEX IF NOT EXISTS idx_topics_session ON topics(session_id, position);
CREATE INDEX IF NOT EXISTS idx_ideas_topic ON ideas(topic_id, created_at);
CREATE INDEX IF NOT EXISTS idx_comments_idea ON comments(idea_id, created_at);
CREATE INDEX IF NOT EXISTS idx_votes_target ON votes(target_type, target_id);
`;

let schemaPromise: Promise<void> | null = null;

export function ensureSchema(): Promise<void> {
  if (!schemaPromise) {
    schemaPromise = db
      .executeMultiple(SCHEMA)
      .then(() => undefined)
      .catch((err) => {
        schemaPromise = null;
        throw err;
      });
  }
  return schemaPromise;
}

export function newId(): string {
  return crypto.randomUUID();
}

const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export function newCode(length = 6): string {
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  let out = "";
  for (let i = 0; i < length; i++) {
    out += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  }
  return out;
}

export function newAdminKey(): string {
  return crypto.randomUUID().replace(/-/g, "") + newCode(8);
}

export async function bumpVersion(sessionId: string): Promise<void> {
  await db.execute({
    sql: "UPDATE sessions SET version = version + 1 WHERE id = ?",
    args: [sessionId],
  });
}

type Row = Record<string, unknown>;

export function row(r: Row) {
  return {
    str(col: string): string {
      return String(r[col] ?? "");
    },
    int(col: string): number {
      const v = r[col];
      return typeof v === "number"
        ? v
        : typeof v === "bigint"
          ? Number(v)
          : parseInt(String(v ?? 0), 10) || 0;
    },
    nullableInt(col: string): number | null {
      const v = r[col];
      if (v === null || v === undefined) return null;
      const n = typeof v === "number" ? v : Number(v);
      return Number.isNaN(n) ? null : n;
    },
  };
}
