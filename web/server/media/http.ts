import { HttpError } from "../http.ts";

/** Đọc body nhị phân có giới hạn, dừng ngay khi vượt. */
export async function readBytes(req: Request, maxBytes: number): Promise<Uint8Array> {
  const declared = Number(req.headers.get("content-length") ?? 0);
  if (declared > maxBytes) throw new HttpError(413, "payload_too_large", "Ảnh quá lớn");
  const reader = req.body?.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  if (reader) {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) { await reader.cancel(); throw new HttpError(413, "payload_too_large", "Ảnh quá lớn"); }
      chunks.push(value);
    }
  }
  return Buffer.concat(chunks);
}
