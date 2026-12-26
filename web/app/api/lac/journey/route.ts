import { getDb } from "../../../../server/db/index.ts";
import { json, readJson, route } from "../../../../server/http.ts";
import { requirePrincipal } from "../../../../server/auth/principal.ts";
import { readJourney, recordFromClient } from "../../../../server/lac/journey.ts";

export const dynamic = "force-dynamic";

/** Con đọc của mình; ba mẹ đọc bằng ?child=<id>, máy chủ kiểm đúng nhà. */
export const GET = route((req) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: ["child", "parent"] }, db);
  const q = new URL(req.url).searchParams;
  return json(readJourney(db, p, q.get("child"), q.get("from"), q.get("to")));
});

export const POST = route(async (req) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "child", purpose: "growth_journal" }, db);
  const out = recordFromClient(db, p, await readJson(req, 2 * 1024));
  return json(out, { status: out.recorded && !out.replayed ? 201 : 200 });
});
