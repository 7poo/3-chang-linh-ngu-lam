// Ảnh xem trước chỉ tồn tại trong tiến trình và chỉ dành cho nhà giả.
import sharp from "sharp";
import { get, type Db } from "../db/index.ts";
import { assertSessionLive, checkAccess } from "../auth/guard.ts";
import { livePurposes, type Principal } from "../auth/principal.ts";
import { errors, HttpError } from "../http.ts";

/** Muộn nhất 24 giờ; ba mẹ xác nhận, bảo làm lại hay việc rời trạng thái "con báo xong" thì xóa ngay. */
export const PHOTO_TTL_MS = 24 * 3600_000;
export const PHOTO_INPUT_LIMIT = 5 * 1024 * 1024;
const OUTPUT_LIMIT = 2 * 1024 * 1024;
const MAX_PHOTOS = 50;
type Entry = { familyId: string; childId: string; consentVersion: number; reportId: string; bytes: Buffer; expires: number; timer: ReturnType<typeof setTimeout> };
const root = globalThis as typeof globalThis & { __lacTaskPhotos?: Map<string, Entry> };
const photos = root.__lacTaskPhotos ??= new Map<string, Entry>();

export function removeTaskPhoto(id: string): void {
  const entry = photos.get(id);
  if (entry) { clearTimeout(entry.timer); entry.bytes.fill(0); photos.delete(id); }
}
const remove = removeTaskPhoto;
export function purgeTaskPhotos(familyId: string, childId: string): void {
  for (const [id, entry] of photos) if (entry.familyId === familyId && entry.childId === childId) remove(id);
}

/**
 * Nơi DUY NHẤT quyết định bé này có dùng được ảnh việc không: không phải production/real, nhà giả, hồ sơ không đang xóa,
 * ba mẹ đang đồng ý ảnh (đúng nhà cung cấp). "stale": có bật nhưng đồng ý chưa còn hiệu lực.
 */
function photoGate(db: Db, familyId: string, childId: string): { consentVersion: number } | "stale" | null {
  if (process.env.NODE_ENV === "production" || process.env.LAC_ENV === "real") return null;
  const c = get<{ version: number }>(db, "SELECT c.version FROM families f JOIN children ch ON ch.family_id = f.id JOIN consents c ON c.child_id = ch.id AND c.purpose = 'photo' AND c.granted = 1 WHERE f.id = ? AND f.is_demo = 1 AND ch.id = ? AND ch.deleting_at IS NULL", familyId, childId);
  if (!c) return null;
  return livePurposes(db, childId).includes("photo") ? { consentVersion: c.version } : "stale";
}

/** Hai cờ kèm mỗi việc: `canPhoto` (gửi và xem được ảnh) và `hasPhoto` (đang giữ một ảnh còn hạn). */
export function photoFlags(db: Db, p: Principal, taskId: string, childId: string): { canPhoto: boolean; hasPhoto: boolean } {
  const gate = photoGate(db, p.familyId, childId);
  // Phiên của con cũng phải mang quyền ảnh, như lúc gửi.
  const canPhoto = !!gate && gate !== "stale" && (p.role !== "child" || p.purposes.includes("photo"));
  const photo = photos.get(taskId);
  const hasPhoto = canPhoto && !!photo && photo.familyId === p.familyId && photo.childId === childId && photo.expires > Date.now() && photo.consentVersion === (gate as { consentVersion: number }).consentVersion;
  return { canPhoto, hasPhoto };
}

function authorize(db: Db, p: Principal, taskId: string, role: "child" | "parent") {
  assertSessionLive(db, p);
  if (p.role !== role) throw errors.forbidden();
  const t = get<{ child_id: string; status: string; report_id: string | null }>(db,
    "SELECT t.child_id, t.status, (SELECT e.id FROM task_events e WHERE e.task_id = t.id AND e.family_id = t.family_id AND e.child_id = t.child_id AND e.actor = 'child' AND e.type = 'child_report_done' ORDER BY e.version_after DESC, e.rowid DESC LIMIT 1) AS report_id FROM tasks t WHERE t.id = ? AND t.family_id = ?", taskId, p.familyId);
  if (!t || (role === "child" && t.child_id !== p.childId)) throw errors.notFound();
  const gate = photoGate(db, p.familyId, t.child_id);
  if (!gate) throw errors.notFound();
  if (gate === "stale") throw errors.forbidden("purpose_denied", "Chưa có đồng ý cho ảnh");
  if (role === "child") checkAccess(db, p, { purpose: "photo" }, "before_write");
  if ((role === "child" ? t.status !== "child_reported_done" : !["child_reported_done", "parent_confirmed"].includes(t.status)) || !t.report_id) throw errors.conflict("task_not_reported", "Việc chưa có lần báo xong phù hợp");
  return { ...t, consent_version: gate.consentVersion };
}

export function prepareTaskPhoto(db: Db, p: Principal, taskId: string): string {
  return authorize(db, p, taskId, "child").report_id!;
}

export async function saveTaskPhoto(db: Db, p: Principal, taskId: string, input: Uint8Array, reportId: string): Promise<void> {
  if (prepareTaskPhoto(db, p, taskId) !== reportId) throw errors.conflict("report_changed", "Việc đã được báo lại");
  if (!input.byteLength || input.byteLength > PHOTO_INPUT_LIMIT) throw new HttpError(413, "photo_size", "Ảnh quá lớn hoặc rỗng");
  let bytes: Buffer;
  try {
    const image = sharp(input, { limitInputPixels: 16_000_000, animated: false, failOn: "error" });
    const meta = await image.metadata();
    if (!meta.format || !["jpeg", "png", "webp"].includes(meta.format) || (meta.pages ?? 1) !== 1) throw new Error("format");
    bytes = await image.rotate().resize(1600, 1600, { fit: "inside", withoutEnlargement: true }).jpeg({ quality: 78 }).toBuffer();
  } catch { throw errors.unprocessable("invalid_photo", "Ảnh không hợp lệ"); }
  if (bytes.byteLength > OUTPUT_LIMIT) { bytes.fill(0); throw new HttpError(413, "photo_size", "Ảnh quá lớn"); }
  try {
    const t = authorize(db, p, taskId, "child");
    if (t.report_id !== reportId) throw errors.conflict("report_changed", "Việc đã được báo lại");
    remove(taskId);
    while (photos.size >= MAX_PHOTOS) remove(photos.keys().next().value!);
    const timer = setTimeout(() => remove(taskId), PHOTO_TTL_MS);
    timer.unref?.();
    photos.set(taskId, { familyId: p.familyId, childId: t.child_id, consentVersion: t.consent_version, reportId, bytes, expires: Date.now() + PHOTO_TTL_MS, timer });
  } catch (e) { bytes.fill(0); throw e; }
}

export function readTaskPhoto(db: Db, p: Principal, taskId: string): { bytes: Uint8Array; remainingMs: number } {
  const t = authorize(db, p, taskId, "parent");
  const photo = photos.get(taskId);
  if (!photo || photo.familyId !== p.familyId || photo.childId !== t.child_id) throw errors.notFound();
  const remainingMs = photo.expires - Date.now();
  if (remainingMs <= 0 || photo.consentVersion !== t.consent_version || photo.reportId !== t.report_id) { remove(taskId); throw errors.notFound(); }
  return { bytes: Uint8Array.from(photo.bytes), remainingMs };
}
