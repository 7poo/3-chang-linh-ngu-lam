import { getDb } from "../../../../server/db/index.ts";
import { json, readJson, route } from "../../../../server/http.ts";
import { requirePrincipal } from "../../../../server/auth/principal.ts";
import { addDrawing, dropDrawing } from "../../../../server/companion/room.ts";

export const dynamic = "force-dynamic";
const child = (req: Request) => {
  const db = getDb();
  return { db, p: requirePrincipal(req, { role: "child", purpose: "companion" }, db) };
};

export const POST = route(async (req) => {
  const { db, p } = child(req);
  return json(addDrawing(db, p, await readJson(req, 96 * 1024)));
});

export const DELETE = route((req) => {
  const { db, p } = child(req);
  return json(dropDrawing(db, p, new URL(req.url).searchParams.get("id")));
});
