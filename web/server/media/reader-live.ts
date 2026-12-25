// Đọc ảnh đề bằng AI (docs/36): chỉ khi AI bật và có đồng ý `photo` + `tutor_ai`. Ảnh đã được nhận, kiểm ở server/media.
// Kết quả đúng hình dạng luồng xác nhận sẵn có; chữ số không chắc để trống cho bé nhập. Không mô tả ảnh, không log.
import type { Db } from "../db/index.ts";
import { checkAccess } from "../auth/guard.ts";
import type { Principal } from "../auth/principal.ts";
import { getChildProfile } from "../auth/service.ts";
import type { Provider } from "../companion/ai/provider.ts";
import { providerFor } from "../tutor/ai/index.ts";
import { limits, timed } from "../tutor/ai/pipeline.ts";
import { PHOTO_SYSTEM } from "../tutor/ai/prompt.ts";
import { admit } from "../tutor/ai/quota.ts";
import { scrub, unsafeText } from "../tutor/ai/text.ts";
import { acceptExtraction, getExtraction, getUploadBytes } from "./service.ts";

const obj = (properties: Record<string, unknown>) => ({ type: "object", additionalProperties: false, required: Object.keys(properties), properties });
export const PHOTO_SCHEMA = obj({
  reason: { type: "string", enum: ["", "no_homework", "person", "unreadable", "unsafe"] },
  has_figure: { type: "boolean" },
  questions: { type: "array", items: obj({ text: { type: "string" }, numbers: { type: "array", items: obj({ value: { type: "string" }, sure: { type: "boolean" } }) } }) },
});

/** Bỏ EXIF, XMP, chú thích (có thể chứa vị trí, tên máy) trước khi gửi đi. Tệp lạ thì trả nguyên. */
export function stripMetadata(b: Buffer, mime: string): Buffer {
  const out: Buffer[] = [];
  if (mime === "image/jpeg") {
    out.push(b.subarray(0, 2));
    let i = 2;
    while (i + 4 <= b.length && b[i] === 0xff && b[i + 1] !== 0xda) {
      const end = i + 2 + b.readUInt16BE(i + 2);
      if (!((b[i + 1] >= 0xe1 && b[i + 1] <= 0xef) || b[i + 1] === 0xfe)) out.push(b.subarray(i, end));
      i = end;
    }
    out.push(b.subarray(i));
  } else if (mime === "image/png") {
    out.push(b.subarray(0, 8));
    for (let i = 8; i + 8 <= b.length;) {
      const end = i + 12 + b.readUInt32BE(i);
      if (!["eXIf", "tEXt", "iTXt", "zTXt", "tIME"].includes(b.toString("latin1", i + 4, i + 8))) out.push(b.subarray(i, end));
      i = end;
    }
  } else {
    out.push(b.subarray(0, 12));
    for (let i = 12; i + 8 <= b.length;) {
      const size = b.readUInt32LE(i + 4), end = i + 8 + size + (size % 2), tag = b.toString("latin1", i, i + 4);
      if (tag !== "EXIF" && tag !== "XMP ") {
        const chunk = Buffer.from(b.subarray(i, end));
        if (tag === "VP8X" && chunk.length > 8) chunk[8] &= ~0x0c; // cờ "có EXIF/XMP"
        out.push(chunk);
      }
      i = end;
    }
    const all = Buffer.concat(out);
    all.writeUInt32LE(all.length - 8, 4);
    return all;
  }
  return Buffer.concat(out);
}

type Question = { index: number; text: string; quantities: { role: string; value: number | null; unit: string; uncertain: boolean }[] };
export type Reading = { status: "ready" | "failed"; error_code: string | null; questions: Question[]; has_figure: boolean };
const failed = (error_code: string): Reading => ({ status: "failed", error_code, questions: [], has_figure: false });

/** Đầu ra mô hình → kết quả lưu. null: đầu ra hỏng, không lưu gì để còn đọc lại được. */
export function toReading(raw: unknown, nickname?: string | null): Reading | null {
  const o = raw as { reason?: unknown; has_figure?: unknown; questions?: unknown } | null;
  if (!o || typeof o.reason !== "string" || !Array.isArray(o.questions)) return null;
  if (o.reason) return failed(o.reason === "person" ? "person_in_photo" : o.reason === "unsafe" ? "unsafe" : o.reason === "unreadable" ? "unreadable" : "not_homework");
  if (!o.questions.length || o.questions.length > 4) return failed("unreadable");
  const questions: Question[] = [];
  for (const [index, item] of (o.questions as { text?: unknown; numbers?: unknown }[]).entries()) {
    if (typeof item?.text !== "string" || !Array.isArray(item.numbers) || item.numbers.length > 30) return null;
    const text = scrub(item.text.replace(/\s+/g, " ").trim(), nickname);
    if (!text || text.length > 500) return failed("unreadable");
    if (unsafeText(text)) return failed("unsafe");
    const nums = item.numbers as { value?: unknown; sure?: unknown }[];
    // Mỗi số không chắc phải có đúng một chỗ trống trong đề, nếu không thì số đoán có thể còn nằm trong chữ.
    if (nums.filter((n) => n?.sure !== true).length !== (text.match(/___/g) ?? []).length) return failed("unreadable");
    const quantities: Question["quantities"] = [];
    for (const n of nums) {
      const sure = n?.sure === true;
      // Màn xác nhận chỉ nhận số tự nhiên; số thập phân, phân số đã chắc thì nằm trong chữ đề.
      const value = sure && typeof n.value === "string" && /^\d{1,9}$/.test(n.value.replace(/(?<=\d) (?=\d{3}(?!\d))/g, "")) ? Number(n.value.replace(/ /g, "")) : null;
      if (!sure || value !== null) quantities.push({ role: String(quantities.length + 1), value, unit: "", uncertain: !sure });
    }
    if (quantities.filter((x) => x.uncertain).length > 12) return failed("unreadable");
    // Luồng xác nhận nhận tối đa 12 số: bỏ bớt số đã chắc, giữ mọi số còn trống.
    let spare = 12 - quantities.filter((x) => x.uncertain).length;
    questions.push({ index: index + 1, text, quantities: quantities.filter((x) => x.uncertain || spare-- > 0) });
  }
  return { status: "ready", error_code: null, questions, has_figure: o.has_figure === true };
}

const g = globalThis as unknown as { __lacReading?: Map<string, Promise<void>> };
const running = (g.__lacReading ??= new Map<string, Promise<void>>());

async function read(db: Db, p: Principal, uploadId: string, version: number, provider: Provider): Promise<void> {
  const release = admit(p.childId!);
  if (!release) return;
  try {
    checkAccess(db, p, { purpose: "tutor_ai" }, "before_call");
    const { bytes, mime } = getUploadBytes(db, p, uploadId);
    const { nickname } = getChildProfile(db, p.familyId, p.childId!);
    let raw: unknown = null;
    try {
      raw = await timed(provider, { system: PHOTO_SYSTEM, input: "Chép đề trong ảnh.", images: [{ mediaType: mime, data: stripMetadata(bytes, mime).toString("base64") }], schema: PHOTO_SCHEMA, maxTokens: 6000 }, limits.photo);
    } catch { console.error("[lac] AI đọc ảnh lỗi"); }
    checkAccess(db, p, { purpose: "tutor_ai" }, "before_write"); // acceptExtraction kiểm thêm quyền ảnh
    const reading = toReading(raw, nickname);
    if (reading) acceptExtraction(db, p, uploadId, version, reading);
  } finally {
    release();
  }
}

/** Gọi sau khi ảnh đã xác minh. null: không đọc (AI tắt, thiếu đồng ý). Gọi lặp trong lúc đang đọc thì chờ cùng một lượt. */
export async function readPhoto(db: Db, p: Principal, uploadId: string) {
  const provider = providerFor(p);
  if (!provider || !p.purposes.includes("photo")) return null;
  const view = getExtraction(db, p, uploadId);
  if (view.status !== "awaiting_extraction") return view;
  const key = `${uploadId}:${view.extraction_version}`;
  let job = running.get(key);
  if (!job) running.set(key, (job = read(db, p, uploadId, view.extraction_version, provider).finally(() => running.delete(key))));
  await job;
  return getExtraction(db, p, uploadId);
}
