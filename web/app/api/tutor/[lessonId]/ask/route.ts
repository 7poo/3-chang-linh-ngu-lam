import { getDb } from "../../../../../server/db/index.ts";
import { json, readJson, route, str } from "../../../../../server/http.ts";
import { requirePrincipal } from "../../../../../server/auth/principal.ts";
import { askAbout } from "../../../../../server/tutor/service.ts";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ lessonId: string }> };

// Câu hỏi tự do về một bước. Không lưu, không log.
export const POST = route<Ctx>(async (req, ctx) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "child", purpose: "guidance" }, db);
  const { lessonId } = await ctx.params;
  const b = await readJson(req, 4096);
  return json(await askAbout(db, p, lessonId, str(b, "step", { max: 40 }), str(b, "text", { max: 500 })));
});
