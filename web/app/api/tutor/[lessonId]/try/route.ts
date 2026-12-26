import { getDb } from "../../../../../server/db/index.ts";
import { json, route } from "../../../../../server/http.ts";
import { requirePrincipal } from "../../../../../server/auth/principal.ts";
import { makeTry } from "../../../../../server/tutor/service.ts";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ lessonId: string }> };

// "Thử số khác": đề cùng dạng với bài này. Đáp án không rời máy chủ.
export const POST = route<Ctx>(async (req, ctx) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "child", purpose: "guidance" }, db);
  const { lessonId } = await ctx.params;
  return json({ try: makeTry(db, p, lessonId) });
});
