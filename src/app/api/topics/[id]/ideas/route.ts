import { db, ensureSchema, newId, bumpVersion } from "@/lib/server/db";
import {
  cleanText,
  jsonError,
  readJson,
  topicSession,
  userIdFromReq,
} from "@/lib/server/data";

export async function POST(
  req: Request,
  ctx: RouteContext<"/api/topics/[id]/ideas">
) {
  const { id } = await ctx.params;
  const userId = userIdFromReq(req);
  if (!userId) return jsonError("معرّف المستخدم مفقود", 400);

  const sessionId = await topicSession(id);
  if (!sessionId) return jsonError("الموضوع غير موجود", 404);

  const body = await readJson(req);
  const title = cleanText(body.title, 200);
  if (!title) return jsonError("عنوان الفكرة مطلوب", 400);
  const description =
    (typeof body.description === "string"
      ? body.description.trim().slice(0, 4000)
      : "") ?? "";
  const authorName = cleanText(body.authorName, 30) ?? "ضيف";

  await ensureSchema();
  const ideaId = newId();
  const now = Date.now();
  await db.execute({
    sql: `INSERT INTO ideas (id, topic_id, title, description, created_by, author_name, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [ideaId, id, title, description, userId, authorName, now, now],
  });
  await bumpVersion(sessionId);

  return Response.json({ id: ideaId }, { status: 201 });
}
