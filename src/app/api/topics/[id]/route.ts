import { db, bumpVersion } from "@/lib/server/db";
import {
  isAdminRequest,
  jsonError,
  topicSession,
  userIdFromReq,
} from "@/lib/server/data";

export async function DELETE(
  req: Request,
  ctx: RouteContext<"/api/topics/[id]">
) {
  const { id } = await ctx.params;
  if (!userIdFromReq(req)) return jsonError("معرّف المستخدم مفقود", 400);

  const sessionId = await topicSession(id);
  if (!sessionId) return jsonError("الموضوع غير موجود", 404);

  if (!(await isAdminRequest(sessionId, req))) {
    return jsonError("حذف المواضيع متاح للمسؤول فقط", 403);
  }

  const ideaIdsRes = await db.execute({
    sql: "SELECT id FROM ideas WHERE topic_id = ?",
    args: [id],
  });
  const ideaIds = ideaIdsRes.rows.map((r) => String(r.id));

  await db.batch(
    [
      {
        sql: `DELETE FROM votes WHERE target_type = 'comment' AND target_id IN
              (SELECT c.id FROM comments c JOIN ideas i ON i.id = c.idea_id WHERE i.topic_id = ?)`,
        args: [id],
      },
      {
        sql: "DELETE FROM comments WHERE idea_id IN (SELECT id FROM ideas WHERE topic_id = ?)",
        args: [id],
      },
      {
        sql: `DELETE FROM votes WHERE target_type = 'idea' AND target_id IN (${ideaIds
          .map(() => "?")
          .join(",") || "NULL"})`,
        args: ideaIds,
      },
      { sql: "DELETE FROM ideas WHERE topic_id = ?", args: [id] },
      { sql: "DELETE FROM topics WHERE id = ?", args: [id] },
    ],
    "write"
  );
  await bumpVersion(sessionId);

  return Response.json({ ok: true });
}
