import { getDb } from "../../../../server/db/index.ts";
import { json, readJson, route } from "../../../../server/http.ts";
import { requirePrincipal } from "../../../../server/auth/principal.ts";
import { setPacked } from "../../../../server/tasks/bag.ts";

export const dynamic = "force-dynamic";

export const PUT = route(async (req) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: ["child", "parent"] }, db);
  return json(setPacked(db, p, await readJson(req)));
});
