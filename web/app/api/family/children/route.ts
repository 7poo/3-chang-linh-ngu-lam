import { getDb } from "../../../../server/db/index.ts";
import { int, json, readJson, route, str } from "../../../../server/http.ts";
import { requirePrincipal } from "../../../../server/auth/principal.ts";
import { createChild, listChildren } from "../../../../server/auth/service.ts";

export const dynamic = "force-dynamic";

export const GET = route((req) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "parent" }, db);
  return json({ children: listChildren(db, p.familyId) });
});

export const POST = route(async (req) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "parent" }, db);
  const b = await readJson(req);
  const { replayed, ...child } = createChild(db, p, { nickname: str(b, "nickname", { min: 1, max: 30 }), age: int(b, "age", 8, 12) }, req.headers.get("idempotency-key"));
  return json({ child }, { status: replayed ? 200 : 201 });
});
