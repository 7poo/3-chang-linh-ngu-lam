import { getDb } from "../../../../server/db/index.ts";
import { json, readJson, route } from "../../../../server/http.ts";
import { requirePrincipal } from "../../../../server/auth/principal.ts";
import { forgetAll, setMemory } from "../../../../server/companion/service.ts";

export const dynamic = "force-dynamic";
const child = (req: Request) => {
  const db = getDb();
  return { db, p: requirePrincipal(req, { role: "child", purpose: "companion" }, db) };
};

export const PUT = route(async (req) => {
  const { db, p } = child(req);
  return json(setMemory(db, p, await readJson(req)));
});

export const DELETE = route((req) => {
  const { db, p } = child(req);
  return json(forgetAll(db, p));
});
