// H-03: dọn dữ liệu hết hạn theo lịch và khi khởi động, không phụ thuộc có upload/đọc hồ sơ mới.
import { all, getDb, type Db } from "./db/index.ts";
import { sweepExpired as sweepMedia } from "./media/service.ts";
import { sweepExpired as sweepLearning } from "./learning/service.ts";
import { MAX_ATTEMPTS, processDeletion, RUNNING_STALE_MS, settleStaleDeletions } from "./consent/service.ts";
import type { Registry } from "./consent/purge.ts";
import { now } from "./clock.ts";

/** N-09: quét thường xuyên để tệp ảnh không tồn tại lâu sau hạn 24 giờ. */
export const MAINTENANCE_INTERVAL_MS = 60_000;
/** Yêu cầu xóa dang dở chỉ được tự tiếp tục sau khoảng này kể từ lần hoạt động cuối (không giành lượt của route đang chạy). */
export const RESUME_GRACE_MS = 2 * 60_000;

/** Mỗi phần chạy riêng: lỗi ở phần này không làm bỏ phần kia; lỗi được trả về trong `errors` (không chứa nội dung). */
export function runMaintenance(db: Db) {
  const errors: string[] = [];
  let media: ReturnType<typeof sweepMedia> | null = null, learning: ReturnType<typeof sweepLearning> | null = null;
  try { media = sweepMedia(db); if (media.failed > 0) errors.push("media_partial"); } catch { errors.push("media"); }
  try { learning = sweepLearning(db); } catch { errors.push("learning"); }
  return { media, learning, errors };
}

/**
 * N-06: tự tiếp tục yêu cầu xóa dang dở (pending/partial không ai xử lý, hoặc running đã stale) mà chưa hết số lần thử.
 * Yêu cầu failed (đã đủ MAX_ATTEMPTS) không tự chạy lại: phụ huynh phải bấm thử lại. Có giới hạn số yêu cầu mỗi lượt.
 */
export async function resumeDeletions(db: Db, o: { registry?: Registry; limit?: number } = {}): Promise<{ resumed: number }> {
  const t = now();
  settleStaleDeletions(db); // R3-05: running stale ở lượt cuối -> failed để có nút Thử lại
  const due = all<{ id: string }>(db,
    `SELECT id FROM deletion_requests WHERE attempts < ? AND ((status IN ('pending','partial') AND updated_at <= ?) OR (status = 'running' AND updated_at <= ?))
     ORDER BY updated_at, id LIMIT ?`, MAX_ATTEMPTS, t - RESUME_GRACE_MS, t - RUNNING_STALE_MS, o.limit ?? 10);
  let resumed = 0;
  for (const r of due) {
    try { await processDeletion(db, r.id, o.registry); resumed++; } catch { /* lần sau thử tiếp */ }
  }
  return { resumed };
}

const g = globalThis as unknown as { __lacMaint?: { timer: ReturnType<typeof setInterval>; stop: () => void } };

/** Khởi động bộ dọn định kỳ (một bộ cho mỗi tiến trình). Trả hàm dừng. Timer unref nên không giữ tiến trình sống. */
export function ensureMaintenance(db: Db = getDb(), o: { intervalMs?: number; runNow?: boolean } = {}): () => void {
  if (g.__lacMaint) return g.__lacMaint.stop;
  const tick = () => {
    try { const r = runMaintenance(db); if (r.errors.length) console.error("[lac] dọn dữ liệu hết hạn có lỗi:", r.errors.join(",")); } catch (e) { console.error("[lac] dọn dữ liệu hết hạn lỗi:", e instanceof Error ? e.message : "unknown"); }
    resumeDeletions(db).catch((e) => console.error("[lac] tiếp tục yêu cầu xóa lỗi:", e instanceof Error ? e.message : "unknown"));
  };
  if (o.runNow !== false) tick();
  const timer = setInterval(tick, o.intervalMs ?? MAINTENANCE_INTERVAL_MS);
  timer.unref?.();
  const stop = () => { clearInterval(timer); g.__lacMaint = undefined; };
  g.__lacMaint = { timer, stop };
  return stop;
}
