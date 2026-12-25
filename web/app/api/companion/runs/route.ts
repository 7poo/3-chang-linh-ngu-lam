import { getDb } from "../../../../server/db/index.ts";
import { json, readJson, route } from "../../../../server/http.ts";
import { requirePrincipal } from "../../../../server/auth/principal.ts";
import { dropRun, saveRun } from "../../../../server/companion/service.ts";

export const dynamic = "force-dynamic";
const child = (req: Request) => {
  const db = getDb();
  return { db, p: requirePrincipal(req, { role: "child", purpose: "companion" }, db) };
};

export const PUT = route(async (req) => {
  const { db, p } = child(req);
  return json(saveRun(db, p, await readJson(req, 32 * 1024)));
});

export const DELETE = route((req) => {
  const { db, p } = child(req);
  return json(dropRun(db, p, new URL(req.url).searchParams.get("script")));
});
