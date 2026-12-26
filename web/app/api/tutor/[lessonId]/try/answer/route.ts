import { getDb } from "../../../../../../server/db/index.ts";
import { json, readJson, route, str } from "../../../../../../server/http.ts";
import { requirePrincipal } from "../../../../../../server/auth/principal.ts";
import { answerTry } from "../../../../../../server/tutor/service.ts";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ lessonId: string }> };

export const POST = route<Ctx>(async (req, ctx) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "child", purpose: "guidance" }, db);
  const { lessonId } = await ctx.params;
  const b = await readJson(req, 2048);
  return json(answerTry(db, p, lessonId, str(b, "value", { max: 40 })));
});
