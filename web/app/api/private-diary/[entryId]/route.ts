import { getDb } from "../../../../server/db/index.ts";
import { requirePrincipal } from "../../../../server/auth/principal.ts";
import { json } from "../../../../server/http.ts";
import { privateRoute } from "../../../../server/journal/private-route.ts";
import { deletePrivateDiary } from "../../../../server/journal/private-diary.ts";

export const dynamic = "force-dynamic";
export const DELETE = privateRoute<{ params: Promise<{ entryId: string }> }>(async (req, ctx) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "child", purpose: "growth_journal" }, db);
  deletePrivateDiary(db, p, (await ctx.params).entryId);
  return json({ deleted: true });
});
