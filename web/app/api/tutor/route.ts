import { getDb } from "../../../server/db/index.ts";
import { json, readJson, route, str } from "../../../server/http.ts";
import { requirePrincipal } from "../../../server/auth/principal.ts";
import { openLesson } from "../../../server/tutor/service.ts";

export const dynamic = "force-dynamic";

// Gửi đề, nhận bài giảng (không kèm đáp án). Chữ của bé không vào URL và không vào log.
export const POST = route(async (req) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "child", purpose: "guidance" }, db);
  const b = await readJson(req, 8 * 1024);
  return json(await openLesson(db, p, str(b, "text", { max: 1000 })));
});
