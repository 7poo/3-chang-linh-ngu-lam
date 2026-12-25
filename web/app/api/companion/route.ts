import { getDb } from "../../../server/db/index.ts";
import { json, route } from "../../../server/http.ts";
import { requirePrincipal } from "../../../server/auth/principal.ts";
import { getCompanion } from "../../../server/companion/service.ts";

export const dynamic = "force-dynamic";

export const GET = route((req) => {
  const db = getDb();
  return json(getCompanion(db, requirePrincipal(req, { role: "child" }, db)));
});
