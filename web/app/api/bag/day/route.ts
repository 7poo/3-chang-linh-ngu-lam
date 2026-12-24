import { getDb } from "../../../../server/db/index.ts";
import { json, readJson, route } from "../../../../server/http.ts";
import { requirePrincipal } from "../../../../server/auth/principal.ts";
import { setDay } from "../../../../server/tasks/bag.ts";

export const dynamic = "force-dynamic";

export const PUT = route(async (req) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: ["child", "parent"] }, db);
  return json(setDay(db, p, await readJson(req)));
});
