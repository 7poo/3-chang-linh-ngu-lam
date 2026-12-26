import { getDb } from "../../../../../server/db/index.ts";
import { json, route } from "../../../../../server/http.ts";
import { requirePrincipal } from "../../../../../server/auth/principal.ts";
import { readDay } from "../../../../../server/lac/journey.ts";

export const dynamic = "force-dynamic";

export const GET = route((req) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: ["child", "parent"] }, db);
  const q = new URL(req.url).searchParams;
  return json(readDay(db, p, q.get("child"), q.get("day")));
});
