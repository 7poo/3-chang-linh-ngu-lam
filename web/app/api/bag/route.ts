import { getDb } from "../../../server/db/index.ts";
import { json, route } from "../../../server/http.ts";
import { requirePrincipal } from "../../../server/auth/principal.ts";
import { getBag } from "../../../server/tasks/bag.ts";

export const dynamic = "force-dynamic";

export const GET = route((req) => {
  const db = getDb();
  return json(getBag(db, requirePrincipal(req, { role: ["child", "parent"] }, db), new URL(req.url).searchParams.get("child_id")));
});
