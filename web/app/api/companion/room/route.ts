import { getDb } from "../../../../server/db/index.ts";
import { json, readJson, route } from "../../../../server/http.ts";
import { requirePrincipal } from "../../../../server/auth/principal.ts";
import { getRoom, saveRoom } from "../../../../server/companion/room.ts";

export const dynamic = "force-dynamic";

export const GET = route((req) => {
  const db = getDb();
  return json(getRoom(db, requirePrincipal(req, { role: "child" }, db)));
});

export const PUT = route(async (req) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "child", purpose: "companion" }, db);
  return json(saveRoom(db, p, await readJson(req, 4 * 1024)));
});
