import { getDb } from "../../../../server/db/index.ts";
import { json, route } from "../../../../server/http.ts";
import { requirePrincipal } from "../../../../server/auth/principal.ts";
import { recentLessons } from "../../../../server/tutor/recent.ts";

export const dynamic = "force-dynamic";

export const GET = route((req) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "parent" }, db);
  return json(recentLessons(db, p, new URL(req.url).searchParams.get("child")));
});
