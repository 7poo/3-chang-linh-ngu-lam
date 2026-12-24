import { getDb } from "../../../../server/db/index.ts";
import { json, route } from "../../../../server/http.ts";
import { requirePrincipal } from "../../../../server/auth/principal.ts";
import { buildSummary } from "../../../../server/summary/service.ts";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ childId: string }> };

// Phiên trẻ nhận 403 (forbidden_role) từ requirePrincipal.
export const GET = route<Ctx>(async (req, ctx) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "parent" }, db);
  return json(buildSummary(db, p, (await ctx.params).childId, new URL(req.url).searchParams.get("date") ?? ""));
});
