import { getDb } from "../../../../../../server/db/index.ts";
import { json, route } from "../../../../../../server/http.ts";
import { requirePrincipal } from "../../../../../../server/auth/principal.ts";
import { getUploadBytes, MAX_IMAGE_BYTES, storeContent } from "../../../../../../server/media/service.ts";
import { readBytes } from "../../../../../../server/media/http.ts";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ uploadId: string }> };

export const PUT = route<Ctx>(async (req, ctx) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "child", purpose: "photo" }, db);
  const { uploadId } = await ctx.params;
  const bytes = await readBytes(req, MAX_IMAGE_BYTES);
  return json(storeContent(db, p, uploadId, bytes));
});

export const GET = route<Ctx>(async (req, ctx) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "child", purpose: "photo" }, db);
  const { uploadId } = await ctx.params;
  const { bytes, mime } = getUploadBytes(db, p, uploadId);
  return new Response(new Uint8Array(bytes), { headers: { "content-type": mime, "cache-control": "private, no-store", "x-content-type-options": "nosniff" } });
});
