import { getDb } from "../../../../../server/db/index.ts";
import { json, readJson, route, str } from "../../../../../server/http.ts";
import { requirePrincipal } from "../../../../../server/auth/principal.ts";
import { helpStep } from "../../../../../server/tutor/service.ts";
import type { HelpMode } from "../../../../../lib/tutor/contract.ts";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ lessonId: string }> };

export const POST = route<Ctx>(async (req, ctx) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "child", purpose: "guidance" }, db);
  const { lessonId } = await ctx.params;
  const b = await readJson(req, 1024);
  return json(helpStep(db, p, lessonId, str(b, "step", { max: 40 }), str(b, "mode", { pattern: /^(again|split|example|draw)$/ }) as HelpMode));
});
