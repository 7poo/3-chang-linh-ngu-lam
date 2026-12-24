import { getDb } from "../../../../server/db/index.ts";
import { int, json, readJson, route, str } from "../../../../server/http.ts";
import { requirePrincipal } from "../../../../server/auth/principal.ts";
import { suggestTaskFor } from "../../../../server/tasks/suggest.ts";
import { SUGGEST_LIMITS } from "../../../../lib/task-catalog.ts";

export const dynamic = "force-dynamic";

export const POST = route(async (req) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "parent" }, db);
  const b = await readJson(req);
  return json(await suggestTaskFor(db, p, {
    childId: str(b, "child_id", { max: 100 }),
    text: str(b, "text", { min: 2, max: SUGGEST_LIMITS.textMax }),
    variant: b.variant === undefined ? 0 : int(b, "variant", 0, 1000),
  }));
});
