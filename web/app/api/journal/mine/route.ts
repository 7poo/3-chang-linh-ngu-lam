import { getDb } from "../../../../server/db/index.ts";
import { json, readJson, route } from "../../../../server/http.ts";
import { requirePrincipal } from "../../../../server/auth/principal.ts";
import { createChildEntry, listMine } from "../../../../server/journal/service.ts";

export const dynamic = "force-dynamic";

export const GET = route((req) => {
  const db = getDb();
  return json(listMine(db, requirePrincipal(req, { role: "child", purpose: "growth_journal" }, db)));
});

export const POST = route(async (req) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "child", purpose: "growth_journal" }, db);
  const out = createChildEntry(db, p, req.headers.get("idempotency-key"), await readJson(req));
  return json({ entry: out.entry, safety: out.safety }, { status: out.replayed ? 200 : 201 });
});
