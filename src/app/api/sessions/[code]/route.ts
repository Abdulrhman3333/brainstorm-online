import { getSessionByCode, jsonError, loadSnapshot } from "@/lib/server/data";

export async function GET(
  req: Request,
  ctx: RouteContext<"/api/sessions/[code]">
) {
  const { code } = await ctx.params;
  const session = await getSessionByCode(code.toUpperCase());
  if (!session) return jsonError("الجلسة غير موجودة", 404);

  const url = new URL(req.url);
  const userId = url.searchParams.get("u") ?? "";
  const clientVersion = parseInt(url.searchParams.get("v") ?? "0", 10);

  if (clientVersion > 0 && session.version === clientVersion) {
    return Response.json({ v: session.version });
  }

  const snapshot = await loadSnapshot(
    session.id,
    session.code,
    session.title,
    session.version,
    userId
  );
  return Response.json(snapshot, {
    headers: { "cache-control": "no-store" },
  });
}
