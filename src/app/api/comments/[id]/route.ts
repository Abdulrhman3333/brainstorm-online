import { db, bumpVersion } from "@/lib/server/db";
import {
  cleanText,
  commentSession,
  isAdminRequest,
  jsonError,
  readJson,
  userIdFromReq,
} from "@/lib/server/data";

export async function PATCH(
  req: Request,
  ctx: RouteContext<"/api/comments/[id]">
) {
  const { id } = await ctx.params;
  const userId = userIdFromReq(req);
  if (!userId) return jsonError("معرّف المستخدم مفقود", 400);

  const info = await commentSession(id);
  if (!info) return jsonError("التعليق غير موجود", 404);
  if (info.createdBy !== userId) {
    return jsonError("يمكنك تعديل تعليقاتك فقط", 403);
  }

  const body = await readJson(req);
  const text = cleanText(body.text, 2000);
  if (!text) return jsonError("نص التعليق مطلوب", 400);

  await db.execute({
    sql: "UPDATE comments SET body = ?, updated_at = ? WHERE id = ?",
    args: [text, Date.now(), id],
  });
  await bumpVersion(info.sessionId);

  return Response.json({ ok: true });
}

export async function DELETE(
  req: Request,
  ctx: RouteContext<"/api/comments/[id]">
) {
  const { id } = await ctx.params;
  const userId = userIdFromReq(req);
  if (!userId) return jsonError("معرّف المستخدم مفقود", 400);

  const info = await commentSession(id);
  if (!info) return jsonError("التعليق غير موجود", 404);

  const admin = await isAdminRequest(info.sessionId, req);
  if (info.createdBy !== userId && !admin) {
    return jsonError("لا تملك صلاحية حذف هذا التعليق", 403);
  }

  await db.batch(
    [
      {
        sql: "DELETE FROM votes WHERE target_type = 'comment' AND target_id = ?",
        args: [id],
      },
      { sql: "DELETE FROM comments WHERE id = ?", args: [id] },
    ],
    "write"
  );
  await bumpVersion(info.sessionId);

  return Response.json({ ok: true });
}
