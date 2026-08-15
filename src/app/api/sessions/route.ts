import { db, ensureSchema, newAdminKey, newCode, newId } from "@/lib/server/db";
import { cleanText, jsonError, readJson } from "@/lib/server/data";

export async function POST(req: Request) {
  await ensureSchema();
  const body = await readJson(req);
  const title = cleanText(body.title, 100) ?? "جلسة عصف ذهني";

  for (let attempt = 0; attempt < 5; attempt++) {
    const code = newCode();
    const adminKey = newAdminKey();
    try {
      await db.execute({
        sql: `INSERT INTO sessions (id, code, admin_key, title, version, created_at)
              VALUES (?, ?, ?, ?, 1, ?)`,
        args: [newId(), code, adminKey, title, Date.now()],
      });
      return Response.json({ code, adminKey }, { status: 201 });
    } catch {
      // code collision — retry
    }
  }
  return jsonError("تعذر إنشاء الجلسة، حاول مرة أخرى", 500);
}
