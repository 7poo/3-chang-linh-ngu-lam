import { getDb } from "../../../../../server/db/index.ts";
import { json, readJson, route } from "../../../../../server/http.ts";
import { requirePrincipal } from "../../../../../server/auth/principal.ts";
import { deleteEntry, updateEntry } from "../../../../../server/journal/service.ts";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ entryId: string }> };

export const PATCH = route<Ctx>(async (req, ctx) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "parent" }, db);
  const { entryId } = await ctx.params;
  return json(updateEntry(db, p, entryId, await readJson(req)));
});

export const DELETE = route<Ctx>(async (req, ctx) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: ["parent", "child"] }, db);
  return json(deleteEntry(db, p, (await ctx.params).entryId));
});
