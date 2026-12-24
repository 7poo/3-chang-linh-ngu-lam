import { getDb } from "../../../../../server/db/index.ts";
import { json, route } from "../../../../../server/http.ts";
import { requirePrincipal } from "../../../../../server/auth/principal.ts";
import { markSeen } from "../../../../../server/journal/service.ts";

export const dynamic = "force-dynamic";

export const POST = route((req) => {
  const db = getDb();
  return json(markSeen(db, requirePrincipal(req, { role: "child", purpose: "growth_journal" }, db)));
});
