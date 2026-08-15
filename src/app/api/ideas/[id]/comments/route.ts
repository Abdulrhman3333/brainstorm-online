import { db, ensureSchema, newId, bumpVersion } from "@/lib/server/db";
import {
  cleanText,
  ideaSession,
  jsonError,
  readJson,
  userIdFromReq,
} from "@/lib/server/data";

export async function POST(
  req: Request,
  ctx: RouteContext<"/api/ideas/[id]/comments">
) {
  const { id } = await ctx.params;
  const userId = userIdFromReq(req);
  if (!userId) return jsonError("معرّف المستخدم مفقود", 400);

  const info = await ideaSession(id);
  if (!info) return jsonError("الفكرة غير موجودة", 404);

  const body = await readJson(req);
  const text = cleanText(body.text, 2000);
  if (!text) return jsonError("نص التعليق مطلوب", 400);
  const authorName = cleanText(body.authorName, 30) ?? "ضيف";

  await ensureSchema();
  const commentId = newId();
  const now = Date.now();
  await db.execute({
    sql: `INSERT INTO comments (id, idea_id, body, created_by, author_name, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?)`,
    args: [commentId, id, text, userId, authorName, now, now],
  });
  await bumpVersion(info.sessionId);

  return Response.json({ id: commentId }, { status: 201 });
}
