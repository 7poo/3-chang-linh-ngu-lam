import { get, getDb } from "../../../server/db/index.ts";
import { json, route } from "../../../server/http.ts";
import { requirePrincipal } from "../../../server/auth/principal.ts";
import { listChildren } from "../../../server/auth/service.ts";

export const dynamic = "force-dynamic";

export const GET = route((req) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "parent" }, db);
  const fam = get<{ id: string; name: string }>(db, "SELECT id, name FROM families WHERE id = ?", p.familyId);
  return json({ family: fam, children: listChildren(db, p.familyId) });
});
