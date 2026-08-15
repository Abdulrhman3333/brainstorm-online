import { db, bumpVersion } from "@/lib/server/db";
import {
  cleanText,
  ideaSession,
  isAdminRequest,
  jsonError,
  readJson,
  userIdFromReq,
} from "@/lib/server/data";

export async function PATCH(
  req: Request,
  ctx: RouteContext<"/api/ideas/[id]">
) {
  const { id } = await ctx.params;
  const userId = userIdFromReq(req);
  if (!userId) return jsonError("معرّف المستخدم مفقود", 400);

  const info = await ideaSession(id);
  if (!info) return jsonError("الفكرة غير موجودة", 404);
  if (info.createdBy !== userId) {
    return jsonError("يمكنك تعديل أفكارك فقط", 403);
  }

  const body = await readJson(req);
  const title = cleanText(body.title, 200);
  if (!title) return jsonError("عنوان الفكرة مطلوب", 400);
  const description =
    typeof body.description === "string"
      ? body.description.trim().slice(0, 4000)
      : "";

  await db.execute({
    sql: "UPDATE ideas SET title = ?, description = ?, updated_at = ? WHERE id = ?",
    args: [title, description, Date.now(), id],
  });
  await bumpVersion(info.sessionId);

  return Response.json({ ok: true });
}

export async function DELETE(
  req: Request,
  ctx: RouteContext<"/api/ideas/[id]">
) {
  const { id } = await ctx.params;
  const userId = userIdFromReq(req);
  if (!userId) return jsonError("معرّف المستخدم مفقود", 400);

  const info = await ideaSession(id);
  if (!info) return jsonError("الفكرة غير موجودة", 404);

  const admin = await isAdminRequest(info.sessionId, req);
  if (info.createdBy !== userId && !admin) {
    return jsonError("لا تملك صلاحية حذف هذه الفكرة", 403);
  }

  await db.batch(
    [
      {
        sql: "DELETE FROM votes WHERE (target_type = 'comment' AND target_id IN (SELECT id FROM comments WHERE idea_id = ?)) OR (target_type = 'idea' AND target_id = ?)",
        args: [id, id],
      },
      { sql: "DELETE FROM comments WHERE idea_id = ?", args: [id] },
      { sql: "DELETE FROM ideas WHERE id = ?", args: [id] },
    ],
    "write"
  );
  await bumpVersion(info.sessionId);

  return Response.json({ ok: true });
}
