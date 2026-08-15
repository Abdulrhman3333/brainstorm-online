import { db, ensureSchema, row } from "./db";
import type { Comment, Idea, Snapshot, Topic } from "@/lib/types";

export async function getSessionByCode(code: string) {
  await ensureSchema();
  const res = await db.execute({
    sql: "SELECT id, code, admin_key, title, version FROM sessions WHERE code = ?",
    args: [code],
  });
  if (res.rows.length === 0) return null;
  const r = row(res.rows[0]);
  return {
    id: r.str("id"),
    code: r.str("code"),
    adminKey: r.str("admin_key"),
    title: r.str("title"),
    version: r.int("version"),
  };
}

export async function loadSnapshot(
  sessionId: string,
  code: string,
  title: string,
  version: number,
  userId: string
): Promise<Snapshot> {
  const [topicsRes, ideasRes, commentsRes] = await Promise.all([
    db.execute({
      sql: `SELECT t.id, t.title, t.position, t.created_by, t.created_at,
              (SELECT COUNT(*) FROM ideas i WHERE i.topic_id = t.id) AS ideas_count
            FROM topics t WHERE t.session_id = ? ORDER BY t.position ASC, t.created_at ASC`,
      args: [sessionId],
    }),
    db.execute({
      sql: `SELECT i.id, i.topic_id, i.title, i.description, i.created_by, i.author_name, i.created_at, i.updated_at,
              (SELECT COUNT(*) FROM votes v WHERE v.target_type = 'idea' AND v.target_id = i.id AND v.value = 1) AS likes,
              (SELECT COUNT(*) FROM votes v WHERE v.target_type = 'idea' AND v.target_id = i.id AND v.value = -1) AS dislikes,
              (SELECT COUNT(*) FROM comments c WHERE c.idea_id = i.id) AS comments_count,
              (SELECT v.value FROM votes v WHERE v.target_type = 'idea' AND v.target_id = i.id AND v.user_id = ?) AS my_vote
            FROM ideas i JOIN topics t ON t.id = i.topic_id
            WHERE t.session_id = ?
            ORDER BY i.created_at ASC`,
      args: [userId, sessionId],
    }),
    db.execute({
      sql: `SELECT c.id, c.idea_id, c.body, c.created_by, c.author_name, c.created_at, c.updated_at,
              (SELECT COUNT(*) FROM votes v WHERE v.target_type = 'comment' AND v.target_id = c.id AND v.value = 1) AS likes,
              (SELECT COUNT(*) FROM votes v WHERE v.target_type = 'comment' AND v.target_id = c.id AND v.value = -1) AS dislikes,
              (SELECT v.value FROM votes v WHERE v.target_type = 'comment' AND v.target_id = c.id AND v.user_id = ?) AS my_vote
            FROM comments c JOIN ideas i ON i.id = c.idea_id JOIN topics t ON t.id = i.topic_id
            WHERE t.session_id = ?
            ORDER BY c.created_at ASC`,
      args: [userId, sessionId],
    }),
  ]);

  const topics: Topic[] = topicsRes.rows.map((raw) => {
    const r = row(raw);
    return {
      id: r.str("id"),
      title: r.str("title"),
      position: r.int("position"),
      createdBy: r.str("created_by"),
      createdAt: r.int("created_at"),
      ideasCount: r.int("ideas_count"),
    };
  });

  const ideas: Idea[] = ideasRes.rows.map((raw) => {
    const r = row(raw);
    return {
      id: r.str("id"),
      topicId: r.str("topic_id"),
      title: r.str("title"),
      description: r.str("description"),
      createdBy: r.str("created_by"),
      authorName: r.str("author_name"),
      createdAt: r.int("created_at"),
      updatedAt: r.int("updated_at"),
      likes: r.int("likes"),
      dislikes: r.int("dislikes"),
      commentsCount: r.int("comments_count"),
      myVote: r.nullableInt("my_vote") ?? 0,
    };
  });

  const comments: Comment[] = commentsRes.rows.map((raw) => {
    const r = row(raw);
    return {
      id: r.str("id"),
      ideaId: r.str("idea_id"),
      body: r.str("body"),
      createdBy: r.str("created_by"),
      authorName: r.str("author_name"),
      createdAt: r.int("created_at"),
      updatedAt: r.int("updated_at"),
      likes: r.int("likes"),
      dislikes: r.int("dislikes"),
      myVote: r.nullableInt("my_vote") ?? 0,
    };
  });

  return { v: version, session: { code, title }, topics, ideas, comments };
}

export function jsonError(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

export async function readJson(req: Request): Promise<Record<string, unknown>> {
  try {
    const body = await req.json();
    if (body && typeof body === "object") return body as Record<string, unknown>;
    return {};
  } catch {
    return {};
  }
}

export function cleanText(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const t = value.trim();
  if (!t) return null;
  return t.slice(0, max);
}

export function userIdFromReq(req: Request): string | null {
  const id = req.headers.get("x-user-id");
  if (!id || id.length < 8 || id.length > 64) return null;
  return id;
}

export async function topicSession(topicId: string) {
  const res = await db.execute({
    sql: "SELECT session_id FROM topics WHERE id = ?",
    args: [topicId],
  });
  if (res.rows.length === 0) return null;
  return row(res.rows[0]).str("session_id");
}

export async function ideaSession(ideaId: string) {
  const res = await db.execute({
    sql: `SELECT t.session_id AS session_id, i.created_by AS created_by
          FROM ideas i JOIN topics t ON t.id = i.topic_id WHERE i.id = ?`,
    args: [ideaId],
  });
  if (res.rows.length === 0) return null;
  const r = row(res.rows[0]);
  return { sessionId: r.str("session_id"), createdBy: r.str("created_by") };
}

export async function commentSession(commentId: string) {
  const res = await db.execute({
    sql: `SELECT t.session_id AS session_id, c.created_by AS created_by, c.idea_id AS idea_id
          FROM comments c JOIN ideas i ON i.id = c.idea_id JOIN topics t ON t.id = i.topic_id
          WHERE c.id = ?`,
    args: [commentId],
  });
  if (res.rows.length === 0) return null;
  const r = row(res.rows[0]);
  return {
    sessionId: r.str("session_id"),
    createdBy: r.str("created_by"),
    ideaId: r.str("idea_id"),
  };
}

export async function isAdminRequest(
  sessionId: string,
  req: Request
): Promise<boolean> {
  const key = req.headers.get("x-admin-key");
  if (!key) return false;
  const res = await db.execute({
    sql: "SELECT admin_key FROM sessions WHERE id = ?",
    args: [sessionId],
  });
  if (res.rows.length === 0) return false;
  return row(res.rows[0]).str("admin_key") === key;
}
