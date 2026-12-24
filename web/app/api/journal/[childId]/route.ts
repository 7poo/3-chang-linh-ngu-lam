import { getDb } from "../../../../server/db/index.ts";
import { json, readJson, route } from "../../../../server/http.ts";
import { requirePrincipal } from "../../../../server/auth/principal.ts";
import { createParentEntry, listRange } from "../../../../server/journal/service.ts";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ childId: string }> };

export const GET = route<Ctx>(async (req, ctx) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "parent" }, db);
  const q = new URL(req.url).searchParams;
  return json(listRange(db, p, (await ctx.params).childId, q.get("from"), q.get("to")));
});

export const POST = route<Ctx>(async (req, ctx) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "parent" }, db);
  const { childId } = await ctx.params;
  const out = createParentEntry(db, p, childId, req.headers.get("idempotency-key"), await readJson(req));
  return json({ entry: out.entry }, { status: out.replayed ? 200 : 201 });
});
