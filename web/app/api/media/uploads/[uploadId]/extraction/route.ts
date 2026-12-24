import { getDb } from "../../../../../../server/db/index.ts";
import { json, route } from "../../../../../../server/http.ts";
import { requirePrincipal } from "../../../../../../server/auth/principal.ts";
import { getExtraction } from "../../../../../../server/media/service.ts";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ uploadId: string }> };

// Hỏi lại trạng thái trích xuất ảnh (awaiting_extraction | ready | failed...). Không trả ảnh.
export const GET = route<Ctx>(async (req, ctx) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "child", purpose: "photo" }, db);
  const { uploadId } = await ctx.params;
  return json(getExtraction(db, p, uploadId));
});
