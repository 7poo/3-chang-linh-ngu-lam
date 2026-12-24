// Logic thuần của luồng hỏi bài nối API thật và của màn tiến bộ. Không import React, kiểm được bằng node --test.
// Chấm và gợi ý do máy chủ làm (server/learning/lesson.ts). Trình duyệt không biết phép tính đúng nên chỉ số/loại bước chung
// được gửi lên; máy chủ tự điền chỉ báo/track theo bài của nó (verifyClientObservation).
import { ApiError, retryable, type ApiObservationPayload, type ProfileHistory, type ProfileTrack, type Quantity } from "./api.ts";
import type { Skill } from "./bank-public.ts";

/** Bài như trình duyệt biết: id và mức. `op` chỉ có ở máy chủ/kiểm thử (không có thì dùng chỉ báo chung). */
export type ItemLike = { id: string; level: 0 | 1; op?: "+" | "−" | "×" | ":" };

// ---------- đề ----------

/** Lấy các số trẻ đã gõ trong đề. Không điền thêm số nào. */
export function quantitiesFromText(text: string): Quantity[] {
  return [...text.matchAll(/\d+/g)].slice(0, 12).map((m, i) => ({ role: `so_${i + 1}`, value: Number(m[0]), unit: "" }));
}
/** Đề có chỗ trống trẻ chưa điền (___, …, [ ]). Có thì không đoán thay trẻ. */
export const hasBlank = (text: string) => /_{2,}|…|\.{3,}|\[\s*\]/.test(text);

export const ALLOWED_IMAGE = ["image/png", "image/jpeg", "image/webp"] as const;
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
/** Lý do chặn ảnh ngay ở máy; null nếu hợp lệ. */
export function imageProblem(type: string, size: number): string | null {
  if (!type.startsWith("image/")) return "Đây không phải ảnh. Con chọn một tấm ảnh bài toán nhé.";
  if (!(ALLOWED_IMAGE as readonly string[]).includes(type)) return "Mình chỉ nhận ảnh png, jpeg hoặc webp. Con chụp lại hoặc gõ đề nhé.";
  if (size > MAX_UPLOAD_BYTES) return "Ảnh nặng quá. Con chụp lại ở chế độ thường hoặc gõ đề nhé.";
  return null;
}

// ---------- hỗ trợ và sự kiện ----------

export type Support = ApiObservationPayload["supportBefore"];
/** Mức gợi ý trên màn (0 chưa xin, 1–3 gợi ý, 4 xem cách làm) sang mức hỗ trợ của hồ sơ. */
export const SUPPORT_BY_LEVEL: Support[] = ["none", "orientation", "concrete_hint", "worked_example", "explained_solution"];
export const supportOfLevel = (level: number): Support => SUPPORT_BY_LEVEL[Math.max(0, Math.min(4, level))];

const OP_CODE = { "+": "ADD", "−": "SUB", "×": "MUL", ":": "DIV" } as const;
/** Chỉ báo và track cho một bước của một bài trong kho. Mức 2 (có nhớ/mượn) tách track riêng, không trộn với mức cơ bản. */
export function trackOf(item: ItemLike, skill: Skill): { stepKey: string; indicator: string; trackId: string; stepD: string } {
  const op = item.op ? `.${OP_CODE[item.op]}` : "";
  const regroup = item.level === 1 && item.op !== undefined && item.op !== "×" && item.op !== ":";
  const indicator = skill === 0 ? `PLAN${op}` : `CALC${op}${regroup ? "_REGROUP" : ""}`;
  const stepD = `D${item.level + 1}`;
  return { stepKey: skill === 0 ? "plan" : "calc", indicator, trackId: `${indicator}.${stepD}`, stepD };
}

export type ObservationCtx = {
  sessionId: string; problemKey: string; problemVersion: number; source: "bank" | "photo" | "text"; item: ItemLike; skill: Skill;
  correct: boolean; level: number; answer?: string; eventSeq?: number; supportEventSeq?: number; clientActionId: string;
};
/** Gửi kèm câu trả lời của trẻ (ngắn) để máy chủ tự chấm. Không gửi childId hay quyền: máy chủ suy ra từ phiên. */
export function observationPayload(c: ObservationCtx): ApiObservationPayload {
  const t = trackOf(c.item, c.skill);
  return {
    clientActionId: c.clientActionId, sessionId: c.sessionId, problemVersionId: `${c.problemKey}:v${c.problemVersion}`, source: c.source,
    itemKey: c.source === "bank" ? `bank-${c.item.id}` : `${c.source}-${c.problemKey}`,
    stepKey: t.stepKey, indicator: t.indicator, trackId: t.trackId, stepD: t.stepD,
    outcome: c.correct ? "correct" : "incorrect", supportBefore: supportOfLevel(c.level),
    ...(c.eventSeq !== undefined ? { eventSeq: c.eventSeq } : {}), ...(c.supportEventSeq !== undefined ? { supportEventSeq: c.supportEventSeq } : {}),
    closes: c.correct,
    ...(c.answer !== undefined && c.answer.length > 0 && c.answer.length <= 40 ? { answer: c.answer } : {}),
  };
}

// ---------- hàng đợi tuần tự ----------

/**
 * Một việc trong hàng đợi: ghi một sự kiện phiên rồi (nếu có) chạy bước tiếp theo với `seq`.
 * `eventId` cố định cho sự kiện này: mất phản hồi rồi bấm Thử lại thì gửi lại đúng khóa đó, máy chủ nhận ra mà không ghi trùng.
 * Đã có `seq` thì không gửi lại sự kiện, chỉ chạy lại bước tiếp theo.
 */
export function studyEventJob(
  send: (eventId: string) => Promise<{ seq: number }>, eventId: string, after?: (seq: number) => Promise<void>,
): () => Promise<void> {
  let seq: number | undefined;
  return async () => {
    if (seq === undefined) seq = (await send(eventId)).seq;
    if (after) await after(seq);
  };
}

export type QueueState = { pending: number; failed: boolean; fatal: ApiError | null };
/**
 * Gửi sự kiện đúng thứ tự bấm. Lỗi mạng/5xx: dừng, giữ việc ở đầu hàng để bấm Thử lại, không mất bước.
 * Lỗi 4xx: bỏ việc đó (thử lại cũng vô ích), ghi `fatal` để màn hình báo rõ, hàng đợi chạy tiếp.
 */
export class SerialQueue {
  private jobs: (() => Promise<void>)[] = [];
  private running = false;
  failed = false;
  fatal: ApiError | null = null;
  onChange: (s: QueueState) => void = () => {};
  push(job: () => Promise<void>): void { this.jobs.push(job); void this.run(); }
  retry(): void { this.failed = false; void this.run(); }
  clearFatal(): void { this.fatal = null; this.emit(); }
  get state(): QueueState { return { pending: this.jobs.length, failed: this.failed, fatal: this.fatal }; }
  /** Chờ hàng đợi xong hoặc dừng vì lỗi. */
  async idle(): Promise<void> { while (this.running) await new Promise((r) => setTimeout(r, 5)); }
  private emit() { this.onChange(this.state); }
  private async run(): Promise<void> {
    if (this.running || this.failed) return;
    this.running = true;
    try {
      while (this.jobs.length && !this.failed) {
        try { await this.jobs[0](); this.jobs.shift(); } catch (e) {
          if (retryable(e)) { this.failed = true; } else { this.jobs.shift(); this.fatal = e instanceof ApiError ? e : new ApiError(0, "unknown", String(e)); }
        }
        this.emit();
      }
    } finally { this.running = false; this.emit(); }
  }
}

// ---------- hồ sơ tiến bộ ----------

export const stepOf = (trackId: string) => (trackId.startsWith("PLAN.") ? "Chọn phép tính" : trackId.startsWith("CALC.") ? "Tính kết quả" : "Bước khác");
export const knowledgeOf = (trackId: string) => (/\.ADD/.test(trackId) ? "Phép cộng" : /\.SUB/.test(trackId) ? "Phép trừ" : /\.MUL/.test(trackId) ? "Phép nhân" : /\.DIV/.test(trackId) ? "Phép chia" : "Khác");
export const topicOf = (trackId: string) => (/\.ADD/.test(trackId) ? "Gộp hai nhóm" : /\.SUB/.test(trackId) ? "Tìm phần còn lại" : /\.MUL/.test(trackId) ? "Các nhóm bằng nhau" : /\.DIV/.test(trackId) ? "Chia đều" : "Khác");
export const levelOf = (trackId: string) => (/\.D2$/.test(trackId) ? "Có nhớ hoặc mượn" : "Cơ bản");
export const trackLabel = (trackId: string) => `${stepOf(trackId)} · ${knowledgeOf(trackId).toLocaleLowerCase("vi")} · ${levelOf(trackId).toLocaleLowerCase("vi")}`;

export const SUPPORT_LABEL: Record<string, string> = {
  none: "Tự làm, không cần gợi ý", orientation: "Gợi ý định hướng", concrete_hint: "Gợi ý cụ thể",
  worked_example: "Xem ví dụ tương tự", explained_solution: "Xem cách làm",
};
const OUTCOME_LABEL: Record<string, string> = { correct: "đúng", incorrect: "chưa đúng", unobserved: "" };
export const firstTryLabel = (h: Pick<ProfileHistory, "first_try">) =>
  h.first_try === "unobserved" ? "Có hỗ trợ, chưa ghi lần đầu" : `Lần đầu: ${OUTCOME_LABEL[h.first_try] ?? h.first_try}`;
export const afterHelpLabel = (h: Pick<ProfileHistory, "after_help">) =>
  h.after_help === "unobserved" ? "" : `Sau gợi ý: ${OUTCOME_LABEL[h.after_help] ?? h.after_help}`;
/** Nguồn bằng chứng nói bằng lời của trẻ, không dùng mã. */
export const sourceLabel = (h: Pick<ProfileHistory, "source">) =>
  h.source === "valid_bank" ? "Bài luyện trong kho bài đã duyệt" : "Bài con tự hỏi (chỉ để xem lại, không dùng để kết luận)";
export const dropLabel = (r?: string) =>
  r === "repeat_item" ? "Bài này con đã làm rồi, nên không tính thêm" : r === "repeat_variant" ? "Bài cùng dạng đã tính, nên không tính thêm" : r === "over_cap" ? "Đã đủ số bài gần nhất, bài cũ không tính nữa" : "";
export const statusLabel = (t: Pick<ProfileTrack, "status" | "reason_code">): string =>
  t.status === "demonstrated_recently" ? "Gần đây làm tốt ở bước này" : t.status === "practicing" ? "Đang luyện thêm ở bước này"
    : t.reason_code === "dispute_pending" ? "Đang chờ xem lại một bài đã báo" : "Chưa đủ dữ liệu";

export type Filters = { step: string; knowledge: string; topic: string };
export const NO_FILTER: Filters = { step: "", knowledge: "", topic: "" };
export const filterTracks = (tracks: ProfileTrack[], f: Filters) =>
  tracks.filter((t) => (!f.step || stepOf(t.track_id) === f.step) && (!f.knowledge || knowledgeOf(t.track_id) === f.knowledge) && (!f.topic || topicOf(t.track_id) === f.topic));
export const optionsOf = (tracks: ProfileTrack[], by: (id: string) => string) => [...new Set(tracks.map((t) => by(t.track_id)))].sort((a, b) => a.localeCompare(b, "vi"));

/** Mỗi quan sát chỉ một dòng dù xuất hiện ở nhiều chỗ; mới nhất trước. */
export function uniqueHistory(tracks: ProfileTrack[]): (ProfileHistory & { track_id: string })[] {
  const seen = new Set<string>();
  const out: (ProfileHistory & { track_id: string })[] = [];
  for (const t of tracks) for (const h of t.history) if (!seen.has(h.observation_id)) { seen.add(h.observation_id); out.push({ ...h, track_id: t.track_id }); }
  return out.sort((a, b) => b.local_day.localeCompare(a.local_day));
}
/** Mô tả một dòng Dấu chân (X3): bước, mức giúp, nguồn. Không gán tính cách hay xu hướng. Nói rõ khi con dừng giữa chừng. */
export function footprint(h: ProfileHistory & { track_id: string }): string {
  const step = stepOf(h.track_id);
  // CHỈ nêu các trường máy chủ ghi: lần đầu (đúng / chưa đúng / chưa ghi), mức hỗ trợ CAO NHẤT, kết quả sau hỗ trợ (đúng / chưa đúng / chưa ghi).
  // Không dựng trình tự hay đánh giá: không "làm lại", "xem trước", "cần luyện thêm".
  const first = h.first_try === "correct" ? `Con làm đúng ngay ở bước “${step}”.` : h.first_try === "incorrect" ? `Bước “${step}”: lần đầu chưa đúng.` : `Bước “${step}”: chưa ghi lần đầu.`;
  const SUP: Record<string, string> = { orientation: "gợi ý định hướng", concrete_hint: "gợi ý cụ thể", worked_example: "ví dụ", explained_solution: "cách làm" };
  const sup = SUP[h.support_level] ? ` Mức hỗ trợ cao nhất ghi nhận: ${SUP[h.support_level]}.` : "";
  const after = h.after_help === "correct" ? " Kết quả sau hỗ trợ: đúng." : h.after_help === "incorrect" ? " Kết quả sau hỗ trợ: chưa đúng." : "";
  return first + sup + after + unfinished(h);
}
/**
 * Bước chưa có lần làm đúng nào và cũng chưa có lần làm lại sau gợi ý: bước này đang dở (chưa ghi nhận lần đúng; không biết lý do).
 * Máy chủ gắn thêm cờ stopped_by_child để phân biệt dừng chủ động với bỏ dở.
 */
export function isUnfinished(h: Pick<ProfileHistory, "first_try" | "after_help">): boolean {
  if (h.first_try === "correct" || h.after_help === "correct") return false;
  return h.after_help === "unobserved";
}
/** M-09: máy chủ có cờ stopped_by_child thì nói rõ "con chọn dừng"; không có cờ thì chỉ nói bước còn dở, không đoán lý do. */
const unfinished = (h: ProfileHistory) => !isUnfinished(h) ? "" : h.stopped_by_child ? " Con đã chủ động dừng ở bước này, không sao cả, khi nào sẵn sàng con làm tiếp." : " Bước này chưa làm xong.";
