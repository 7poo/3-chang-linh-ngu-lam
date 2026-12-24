import { getDb } from "../../../../server/db/index.ts";
import { json, readJson, route, str } from "../../../../server/http.ts";
import { requirePrincipal } from "../../../../server/auth/principal.ts";
import { startStudySession } from "../../../../server/media/service.ts";

export const dynamic = "force-dynamic";

export const POST = route(async (req) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "child", purpose: "guidance" }, db);
  const b = await readJson(req);
  return json(startStudySession(db, p, str(b, "problem_key", { max: 64 })), { status: 201 });
});
