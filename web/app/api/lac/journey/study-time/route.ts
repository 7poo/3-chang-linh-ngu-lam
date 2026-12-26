import { getDb } from "../../../../../server/db/index.ts";
import { json, readJson, route } from "../../../../../server/http.ts";
import { requirePrincipal } from "../../../../../server/auth/principal.ts";
import { recordStudyTime } from "../../../../../server/lac/journey.ts";

export const dynamic = "force-dynamic";
export const POST = route(async (req) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "child", purpose: "growth_journal" }, db);
  return json(recordStudyTime(db, p, await readJson(req, 1024)));
});
