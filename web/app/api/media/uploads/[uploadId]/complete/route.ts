import { getDb } from "../../../../../../server/db/index.ts";
import { json, route } from "../../../../../../server/http.ts";
import { requirePrincipal } from "../../../../../../server/auth/principal.ts";
import { completeUpload } from "../../../../../../server/media/service.ts";
import { readPhoto } from "../../../../../../server/media/reader-live.ts";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ uploadId: string }> };

export const POST = route<Ctx>(async (req, ctx) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "child", purpose: "photo" }, db);
  const { uploadId } = await ctx.params;
  const view = completeUpload(db, p, uploadId);
  return json((await readPhoto(db, p, uploadId)) ?? view); // AI đọc ảnh chỉ khi bật và có đồng ý
});
