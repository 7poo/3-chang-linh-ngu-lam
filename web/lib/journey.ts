// "Hành trình của con" (docs/25, giai đoạn 1: TB02–TB08). Hàm thuần, không React, kiểm được bằng node --test.
// Chỉ đếm và ghi lại SỰ KIỆN đã quan sát. KHÔNG điểm tổng, KHÔNG nhãn tính cách, KHÔNG chẩn đoán, KHÔNG so với trẻ khác.
// Mọi câu nhận xét sinh bằng CÂU MẪU từ sự kiện thật (không LLM) và mang theo mã nguồn để mở đúng sự kiện gốc.
import type { ApiProfile, ProfileHistory } from "./api.ts";

export type JourneyEntry = ProfileHistory & { track_id: string; pos: number };

/** Mọi lượt ghi nhận, bỏ trùng observation_id, GIỮ thứ tự máy chủ trả trong từng bước (theo thời điểm ghi nhận). */
export function journeyEntries(profile: ApiProfile | null | undefined): JourneyEntry[] {
  if (!profile) return [];
  const seen = new Set<string>();
  const out: JourneyEntry[] = [];
  for (const t of profile.tracks) t.history.forEach((h, pos) => {
    if (seen.has(h.observation_id)) return;
    seen.add(h.observation_id);
    out.push({ ...h, track_id: t.track_id, pos });
  });
  return out;
}
const inDays = (e: { local_day: string }, days?: Set<string>) => !days || days.has(e.local_day);

// ---- TB04: kết quả của từng bước ----
export type Outcome = "independent" | "supported" | "not_yet" | "unknown";
/**
 * Tự làm = đúng ngay lần đầu và không cần gợi ý. Chưa đúng = lần cuối ghi nhận vẫn chưa đúng (hoặc chưa thử lại).
 * Có hỗ trợ = cuối cùng đúng nhưng có xem gợi ý/ví dụ hoặc làm lại sau gợi ý. Còn lại: chưa rõ (không đoán).
 */
export function outcomeOf(h: Pick<ProfileHistory, "first_try" | "after_help" | "support_level">): Outcome {
  if (h.first_try === "correct" && h.support_level === "none") return "independent";
  if (h.after_help === "correct" || h.first_try === "correct") return "supported";
  if (h.first_try === "incorrect" || h.after_help === "incorrect") return "not_yet";
  return "unknown";
}
export type OutcomeTally = Record<Outcome, number> & { total: number };
export function outcomeTally(entries: JourneyEntry[]): OutcomeTally {
  const t: OutcomeTally = { independent: 0, supported: 0, not_yet: 0, unknown: 0, total: 0 };
  for (const e of entries) { t[outcomeOf(e)] += 1; t.total += 1; }
  return t;
}

// ---- TB02: tách lượt / bước / bài ----
export type UnitCounts = {
  /** Bước đã ghi nhận: mỗi quan sát là một bước của một bài. */
  steps: number;
  /** Bài khác nhau. null = dữ liệu không có mã bài (không đoán). Làm lại một bài KHÔNG làm tăng số này. */
  items: number | null;
  /** Số bước thuộc bài đã làm từ lần thứ hai trở đi. null khi không biết mã bài. */
  repeatSteps: number | null;
};
export function unitCounts(entries: JourneyEntry[]): UnitCounts {
  const keyed = entries.filter((e) => e.item_key);
  // Thiếu mã bài ở BẤT KỲ bước nào thì tổng số bài và số bước làm lại chưa xác định được: trả null, không tự điền số.
  if (keyed.length === 0 || keyed.length < entries.length) return { steps: entries.length, items: null, repeatSteps: null };
  const items = new Set(keyed.map((e) => e.item_key as string)).size;
  const perStep = new Map<string, number>();
  for (const e of keyed) { const k = `${e.track_id}|${e.item_key}`; perStep.set(k, (perStep.get(k) ?? 0) + 1); }
  let repeat = 0;
  for (const n of perStep.values()) repeat += n - 1;
  return { steps: entries.length, items, repeatSteps: repeat };
}

// ---- TB03: trước và sau gợi ý ----
export type HintEffect = { beforeNotYet: number; afterCorrect: number; afterNotYet: number; notRetried: number; noSupport: number; hintFirst: number };
/**
 * Chỉ mô tả kết quả GHI NHẬN sau hỗ trợ. Máy chủ lưu mức hỗ trợ CAO NHẤT và kết quả có hỗ trợ cuối cùng, không lưu trình tự từng lần xem/thử,
 * nên không nói "ngay sau gợi ý", "đã xem" hay "chưa thử lại". Không suy "hiểu bài".
 */
export function hintEffect(entries: JourneyEntry[]): HintEffect {
  const r: HintEffect = { beforeNotYet: 0, afterCorrect: 0, afterNotYet: 0, notRetried: 0, noSupport: 0, hintFirst: 0 };
  for (const e of entries) {
    if (e.first_try === "unobserved") { r.hintFirst += 1; continue; }
    if (e.first_try !== "incorrect") continue;
    r.beforeNotYet += 1;
    if (e.after_help === "correct") r.afterCorrect += 1;
    else if (e.after_help === "incorrect") r.afterNotYet += 1;
    else if (e.support_level === "none") r.noSupport += 1; // lần đầu chưa đúng và chưa có ghi nhận hỗ trợ nào
    else r.notRetried += 1; // có hỗ trợ nhưng chưa ghi kết quả sau đó
  }
  return r;
}

// ---- TB05: dòng thời gian "lần thử lại" ----
export type RetryAttempt = { n: number; observation_id: string; day: string; outcome: Outcome };
export type RetryGroup = { trackId: string; itemKey: string; attempts: RetryAttempt[] };
/**
 * "insufficient": dữ liệu không có mã bài nên không biết lần nào là cùng một bài, hiện "Chưa đủ thông tin" (không dựng chuyện).
 * "none": có mã bài nhưng chưa bài nào làm lại. "ready": có bài làm lại, thứ tự = thứ tự máy chủ ghi nhận trong bước đó.
 * Thứ tự chỉ đúng TRONG MỘT BƯỚC (PLAN hoặc CALC) của cùng bài; không xếp chéo hai bước.
 */
export type RetryTimeline = { state: "insufficient" | "none" | "ready"; groups: RetryGroup[] };
export function retryTimeline(entries: JourneyEntry[]): RetryTimeline {
  if (!entries.some((e) => e.item_key)) return { state: "insufficient", groups: [] };
  const missing = entries.some((e) => !e.item_key); // còn bước không rõ bài: có thể khẳng định "có làm lại", KHÔNG được khẳng định "chưa có"
  const by = new Map<string, JourneyEntry[]>();
  for (const e of entries) {
    if (!e.item_key) continue;
    const k = `${e.track_id}|${e.item_key}`;
    by.set(k, [...(by.get(k) ?? []), e]);
  }
  const groups: RetryGroup[] = [];
  for (const list of by.values()) {
    if (list.length < 2) continue;
    const ordered = [...list].sort((a, b) => a.pos - b.pos);
    groups.push({
      trackId: ordered[0].track_id, itemKey: ordered[0].item_key as string,
      attempts: ordered.map((e, i) => ({ n: i + 1, observation_id: e.observation_id, day: e.local_day, outcome: outcomeOf(e) })),
    });
  }
  groups.sort((a, b) => b.attempts[b.attempts.length - 1].day.localeCompare(a.attempts[a.attempts.length - 1].day));
  if (groups.length) return { state: "ready", groups };
  return { state: missing ? "insufficient" : "none", groups: [] };
}

// ---- TB06: sinh hoạt ----
export type TaskEventLike = { at: string; actor: string; type: string };
export type TaskLike = { id: string; title: string; events?: TaskEventLike[] };
export type LivingStats = { assigned: number; childDone: number; confirmed: number; askedHelp: number };
export type LivingRef = { taskId: string; title: string; type: "assign" | "child_report_done" | "confirm" | "ask_help"; at: string };
const LIVING_TYPES = new Set(["assign", "child_report_done", "confirm", "ask_help"]);
/** Đếm SỰ KIỆN việc trong khung ngày. Không có dữ liệu nhắc nhở nên không có và không suy "tự làm không cần nhắc". */
export function livingRefs(tasks: TaskLike[], days: Set<string>, dayOf: (iso: string) => string): LivingRef[] {
  const out: LivingRef[] = [];
  for (const t of tasks) for (const e of t.events ?? []) {
    if (!LIVING_TYPES.has(e.type) || !days.has(dayOf(e.at))) continue;
    if (e.type === "assign" && e.actor !== "parent") continue;
    out.push({ taskId: t.id, title: t.title, type: e.type as LivingRef["type"], at: e.at });
  }
  return out.sort((a, b) => b.at.localeCompare(a.at));
}
export function livingStats(refs: LivingRef[]): LivingStats {
  const n = (t: LivingRef["type"]) => new Set(refs.filter((r) => r.type === t).map((r) => r.taskId)).size;
  return { assigned: n("assign"), childDone: n("child_report_done"), confirmed: n("confirm"), askedHelp: refs.filter((r) => r.type === "ask_help").length };
}

// ---- TB07 + TB08: thẻ "Điều đáng ghi nhận" bằng câu mẫu, kèm nguồn ----
export type Notable = { id: string; text: string; obsIds: string[]; taskRefs: LivingRef[] };

/**
 * Câu mẫu cố định, điền số và tên bước từ sự kiện thật. Thứ tự ưu tiên cố định. Không có sự kiện thì không có câu.
 * Cấm: tính từ về con người (chăm, kiên trì, giỏi), so sánh, dự đoán. Dùng "chưa đúng", không dùng "sai".
 */
export function notables(entries: JourneyEntry[], living: LivingRef[] = []): Notable[] {
  const out: Notable[] = [];
  const tl = retryTimeline(entries);
  const recovered = tl.groups.filter((g) => {
    const last = g.attempts[g.attempts.length - 1].outcome;
    return g.attempts.slice(0, -1).some((a) => a.outcome === "not_yet") && (last === "independent" || last === "supported");
  });
  if (recovered.length) {
    // Đơn vị là BÀI: một bài làm lại cả bước chọn phép tính lẫn bước tính chỉ là một bài (đếm itemKey khác nhau).
    const itemCount = new Set(recovered.map((g) => g.itemKey)).size;
    out.push({
      id: "retry",
      text: `Trong ${itemCount} bài, con đã sửa đúng chỗ từng vướng.`,
      obsIds: recovered.flatMap((g) => g.attempts.map((a) => a.observation_id)), taskRefs: [],
    });
  }
  const rec = entries.filter((e) => e.first_try === "incorrect" && e.after_help === "correct");
  if (rec.length) out.push({ id: "after-hint", text: `Sau khi được giúp, con làm đúng ${rec.length} lần.`, obsIds: rec.map((e) => e.observation_id), taskRefs: [] });
  // Đơn vị là PHẦN BÀI (chọn phép tính hoặc tính) có ghi nhận mức hỗ trợ cao nhất đó; không nói "đã xem" vì dữ liệu không có sự kiện xem riêng.
  const ex = entries.filter((e) => e.support_level === "worked_example");
  if (ex.length) out.push({ id: "example", text: `Có ${ex.length} phần bài được hỗ trợ bằng ví dụ mẫu.`, obsIds: ex.map((e) => e.observation_id), taskRefs: [] });
  const sol = entries.filter((e) => e.support_level === "explained_solution");
  if (sol.length) out.push({ id: "solution", text: `Có ${sol.length} phần bài được hỗ trợ bằng lời giải.`, obsIds: sol.map((e) => e.observation_id), taskRefs: [] });
  const own = entries.filter((e) => outcomeOf(e) === "independent");
  if (own.length) out.push({ id: "own", text: `Con tự làm đúng ${own.length} lần.`, obsIds: own.map((e) => e.observation_id), taskRefs: [] });
  const done = living.filter((r) => r.type === "child_report_done");
  if (done.length) out.push({ id: "done", text: `Con đã báo xong ${new Set(done.map((r) => r.taskId)).size} việc.`, obsIds: [], taskRefs: done });
  const ask = living.filter((r) => r.type === "ask_help");
  if (ask.length) out.push({ id: "ask", text: `Con đã nhờ người lớn giúp ${ask.length} lần.`, obsIds: [], taskRefs: ask });
  return out;
}

/** Từ cấm trong câu sinh ra (kiểm bằng test): nhãn tính cách, điểm, so sánh, chẩn đoán. */
export const FORBIDDEN_IN_COPY = /chăm|kiên trì|lười|giỏi|yếu|thông minh|điểm|xếp hạng|so với|bạn khác|\bsai\b|chẩn đoán|hiểu bài/i;
