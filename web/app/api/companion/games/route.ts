import { getDb } from "../../../../server/db/index.ts";
import { json, readJson, route } from "../../../../server/http.ts";
import { requirePrincipal } from "../../../../server/auth/principal.ts";
import { saveGame } from "../../../../server/companion/service.ts";

export const dynamic = "force-dynamic";

export const PUT = route(async (req) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "child", purpose: "companion" }, db);
  return json(saveGame(db, p, await readJson(req)));
});
