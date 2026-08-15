import { db, bumpVersion } from "@/lib/server/db";
import {
  commentSession,
  jsonError,
  readJson,
  userIdFromReq,
} from "@/lib/server/data";

export async function POST(
  req: Request,
  ctx: RouteContext<"/api/comments/[id]/vote">
) {
  const { id } = await ctx.params;
  const userId = userIdFromReq(req);
  if (!userId) return jsonError("معرّف المستخدم مفقود", 400);

  const info = await commentSession(id);
  if (!info) return jsonError("التعليق غير موجود", 404);

  const body = await readJson(req);
  const value = body.value;
  if (value !== 1 && value !== -1 && value !== 0) {
    return jsonError("قيمة التصويت غير صالحة", 400);
  }

  if (value === 0) {
    await db.execute({
      sql: "DELETE FROM votes WHERE target_type = 'comment' AND target_id = ? AND user_id = ?",
      args: [id, userId],
    });
  } else {
    await db.execute({
      sql: `INSERT INTO votes (target_type, target_id, user_id, value, created_at)
            VALUES ('comment', ?, ?, ?, ?)
            ON CONFLICT (target_type, target_id, user_id) DO UPDATE SET value = excluded.value`,
      args: [id, userId, value, Date.now()],
    });
  }
  await bumpVersion(info.sessionId);

  return Response.json({ ok: true });
}
