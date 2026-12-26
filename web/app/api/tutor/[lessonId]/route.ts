import { getDb } from "../../../../server/db/index.ts";
import { json, route } from "../../../../server/http.ts";
import { requirePrincipal } from "../../../../server/auth/principal.ts";
import { openOffered } from "../../../../server/tutor/service.ts";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ lessonId: string }> };

// Mở lại bài đã tạo cho chính bé này (màn Lạc nhận mã bài từ trò chuyện). Không kèm đáp án.
export const GET = route<Ctx>(async (req, ctx) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "child", purpose: "guidance" }, db);
  return json(openOffered(db, p, (await ctx.params).lessonId));
});
