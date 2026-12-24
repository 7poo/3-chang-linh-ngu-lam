import { getDb } from "../../../../../server/db/index.ts";
import { errors, json, readJson, route } from "../../../../../server/http.ts";
import { requirePrincipal } from "../../../../../server/auth/principal.ts";
import { updateChild } from "../../../../../server/auth/service.ts";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ childId: string }> };

// Chỉ phụ huynh cùng nhà. familyId/role không nhận từ body.
export const PATCH = route<Ctx>(async (req, ctx) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "parent" }, db);
  const b = await readJson(req);
  if (Object.keys(b).some((k) => k !== "nickname" && k !== "ageBand")) throw errors.badRequest("unknown_field", "Có trường không được chấp nhận");
  return json({ child: updateChild(db, p, (await ctx.params).childId, { nickname: b.nickname, ageBand: b.ageBand }) });
});
