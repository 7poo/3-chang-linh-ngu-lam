import { getDb } from "../../../../../server/db/index.ts";
import { json, route } from "../../../../../server/http.ts";
import { requirePrincipal } from "../../../../../server/auth/principal.ts";
import { getDeletionRequest } from "../../../../../server/consent/service.ts";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ requestId: string }> };

export const GET = route<Ctx>(async (req, ctx) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "parent" }, db);
  const { requestId } = await ctx.params;
  return json(getDeletionRequest(db, p, requestId));
});
