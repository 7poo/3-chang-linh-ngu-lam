// Nghe bằng máy chủ của mình: TẮT sẵn (LAC_LISTEN=1 mới mở, docs/36 mục 8). Tiếng của bé không lưu lại ở đâu.
// Lọc chữ nguy hiểm do nơi nhận chữ làm, không làm ở đây.
import { getDb } from "../../../../server/db/index.ts";
import { errors, HttpError, json, route } from "../../../../server/http.ts";
import { requirePrincipal } from "../../../../server/auth/principal.ts";
import { checkWav, limit, listenOn, MAX_WAV, transcribe } from "../../../../server/voice/service.ts";

export const dynamic = "force-dynamic";

async function readWav(req: Request): Promise<Uint8Array> {
  if (!(req.headers.get("content-type") ?? "").toLowerCase().startsWith("audio/wav")) throw new HttpError(415, "unsupported_media_type", "Cần audio/wav");
  const chunks: Uint8Array[] = [];
  let size = 0;
  const reader = req.body?.getReader();
  for (;;) {
    const part = await reader?.read();
    if (!part || part.done) break;
    size += part.value.byteLength;
    if (size > MAX_WAV) { await reader!.cancel(); throw new HttpError(413, "payload_too_large", "Đoạn nói dài quá"); }
    chunks.push(part.value);
  }
  return new Uint8Array(Buffer.concat(chunks));
}

export const POST = route(async (req) => {
  if (!listenOn()) throw errors.notFound();
  const p = requirePrincipal(req, { role: "child", purpose: "guidance" }, getDb());
  limit(p.childId!, "listen");
  const wav = await readWav(req);
  if (!checkWav(wav)) throw errors.badRequest("invalid_audio", "Cần WAV 16 kHz một kênh, tối đa 15 giây");
  return json({ text: await transcribe(wav) });
});
