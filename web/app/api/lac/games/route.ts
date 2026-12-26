import { getDb } from "../../../../server/db/index.ts";
import { json, readJson, route } from "../../../../server/http.ts";
import { requirePrincipal } from "../../../../server/auth/principal.ts";
import { dropGame, listGames, saveGameSpec } from "../../../../server/lac/games-store.ts";

export const dynamic = "force-dynamic";

/** Bé đọc trò của mình. Ba mẹ đọc trò của con bằng ?child=<id>, máy chủ kiểm đúng nhà. */
export const GET = route((req) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: ["child", "parent"] }, db);
  return json(listGames(db, p, new URL(req.url).searchParams.get("child")));
});

export const PUT = route(async (req) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "child", purpose: "companion" }, db);
  return json(saveGameSpec(db, p, await readJson(req, 300 * 1024)));
});

export const DELETE = route((req) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "child", purpose: "companion" }, db);
  return json(dropGame(db, p, new URL(req.url).searchParams.get("id")));
});
