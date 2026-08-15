import { db, ensureSchema, newId } from "@/lib/server/db";
import {
  cleanText,
  getSessionByCode,
  jsonError,
  readJson,
  userIdFromReq,
} from "@/lib/server/data";

export async function POST(
  req: Request,
  ctx: RouteContext<"/api/sessions/[code]/topics">
) {
  const { code } = await ctx.params;
  const userId = userIdFromReq(req);
  if (!userId) return jsonError("معرّف المستخدم مفقود", 400);

  const session = await getSessionByCode(code.toUpperCase());
  if (!session) return jsonError("الجلسة غير موجودة", 404);

  const body = await readJson(req);
  const title = cleanText(body.title, 120);
  if (!title) return jsonError("عنوان الموضوع مطلوب", 400);

  await ensureSchema();
  const maxRes = await db.execute({
    sql: "SELECT COALESCE(MAX(position), -1) AS max_pos FROM topics WHERE session_id = ?",
    args: [session.id],
  });
  const maxPos =
    typeof maxRes.rows[0]?.max_pos === "number"
      ? (maxRes.rows[0].max_pos as number)
      : -1;

  const id = newId();
  await db.execute({
    sql: `INSERT INTO topics (id, session_id, title, position, created_by, created_at)
          VALUES (?, ?, ?, ?, ?, ?)`,
    args: [id, session.id, title, maxPos + 1, userId, Date.now()],
  });
  await db.execute({
    sql: "UPDATE sessions SET version = version + 1 WHERE id = ?",
    args: [session.id],
  });

  return Response.json({ id }, { status: 201 });
}
