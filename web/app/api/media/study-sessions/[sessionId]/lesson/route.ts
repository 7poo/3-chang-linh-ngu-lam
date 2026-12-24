import { getDb } from "../../../../../../server/db/index.ts";
import { json, readJson, route } from "../../../../../../server/http.ts";
import { requirePrincipal } from "../../../../../../server/auth/principal.ts";
import { lessonAction } from "../../../../../../server/learning/lesson.ts";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ sessionId: string }> };

// Kiểm bước / gợi ý / cách làm / câu nhỏ. Quyền do phiên trẻ + purpose guidance quyết định; client chỉ nêu bước và câu trả lời.
export const POST = route<Ctx>(async (req, ctx) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "child", purpose: "guidance" }, db);
  const { sessionId } = await ctx.params;
  const b = await readJson(req, 2048);
  return json(lessonAction(db, p, sessionId, b, req.headers.get("idempotency-key")));
});
