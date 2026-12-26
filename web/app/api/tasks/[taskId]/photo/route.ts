import { getDb } from "../../../../../server/db/index.ts";
import { requirePrincipal } from "../../../../../server/auth/principal.ts";
import { HttpError, json, route } from "../../../../../server/http.ts";
import { PHOTO_INPUT_LIMIT, prepareTaskPhoto, readTaskPhoto, saveTaskPhoto } from "../../../../../server/tasks/task-photo.ts";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
type Ctx = { params: Promise<{ taskId: string }> };

export const POST = route<Ctx>(async (req, ctx) => {
  const db = getDb(), p = requirePrincipal(req, { role: "child", purpose: "photo" }, db);
  const taskId = (await ctx.params).taskId;
  const reportId = prepareTaskPhoto(db, p, taskId);
  const length = Number(req.headers.get("content-length") ?? 0);
  if (length > PHOTO_INPUT_LIMIT) throw new HttpError(413, "photo_size", "Ảnh quá lớn");
  const reader = req.body?.getReader(), chunks: Uint8Array[] = [];
  let size = 0;
  if (reader) for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > PHOTO_INPUT_LIMIT) { await reader.cancel(); throw new HttpError(413, "photo_size", "Ảnh quá lớn"); }
    chunks.push(value);
  }
  const bytes = Buffer.concat(chunks);
  try { await saveTaskPhoto(db, p, taskId, bytes, reportId); }
  finally { bytes.fill(0); for (const chunk of chunks) chunk.fill(0); }
  return json({ ok: true });
});

export const GET = route<Ctx>(async (req, ctx) => {
  const db = getDb(), p = requirePrincipal(req, { role: "parent" }, db);
  const { bytes, remainingMs } = readTaskPhoto(db, p, (await ctx.params).taskId);
  return new Response(bytes as BodyInit, { headers: { "content-type": "image/jpeg", "cache-control": "no-store, private", "x-content-type-options": "nosniff", "x-photo-ttl-ms": String(remainingMs) } });
});
