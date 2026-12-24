// Logic thuần của thẻ việc đang soạn (không React): tạo thẻ từ gợi ý / mẫu / việc cũ, sắp bước, kiểm trước khi giao.
import { CATEGORY_INFO, SUGGEST_LIMITS, type StepDraft, type TaskCategory, type TaskSuggestion } from "../../../lib/task-catalog.ts";
import { bagSteps } from "../../../lib/tasks.ts";
import { needsAdult } from "../../../lib/task-templates.ts";

export type DraftStep = StepDraft & { uid: number };
export type Draft = {
  category: TaskCategory; title: string; steps: DraftStep[];
  source: "ai" | "template" | "bag" | "reuse" | "manual";
  needsAdult: boolean;
  /** Câu đã gửi đi để xin gợi ý; có thì mới "Đổi gợi ý" được. */
  phrase?: string; variant: number;
};

export const BAG_TITLE = "Chuẩn bị cặp cho ngày mai";
/** Câu mẫu khi ba mẹ chạm một loại việc mà chưa gõ gì. "cap" dùng mẫu cặp có sẵn, "khac" mở thẻ trống. */
export const STARTER: Partial<Record<TaskCategory, string>> = {
  hoc: "ôn bài hôm nay", doc: "đọc sách 15 phút", viec_nha: "dọn phòng", ca_nhan: "đánh răng buổi tối",
  van_dong: "tập thể dục", sang_tao: "vẽ tranh", gia_dinh: "dọn bàn ăn cùng ba mẹ",
};

/** Tính lại mỗi khi ba mẹ sửa tên hoặc bước, cả với việc tự viết và việc dùng lại. Chỉ thêm cảnh báo, không gỡ cờ máy chủ đã đặt. */
export const draftNeedsAdult = (d: Draft): boolean => d.needsAdult || needsAdult("", d.title, d.steps);

let seq = 0;
export const newStep = (label = "", hint = ""): DraftStep => ({ uid: ++seq, label, hint });
const toSteps = (list: readonly StepDraft[]) => list.map((x) => newStep(x.label, x.hint));

export const bagDraft = (): Draft => ({ category: "cap", title: BAG_TITLE, steps: toSteps(bagSteps()), source: "bag", needsAdult: false, variant: 0 });
export const manualDraft = (category: TaskCategory, title = ""): Draft => ({ category, title: title.slice(0, SUGGEST_LIMITS.titleMax), steps: [], source: "manual", needsAdult: false, variant: 0 });
export const suggestedDraft = (s: TaskSuggestion, phrase: string, variant: number, category?: TaskCategory): Draft => ({
  category: category ?? s.category, title: s.title, steps: toSteps(s.steps), source: s.source, needsAdult: s.needs_adult, phrase, variant,
});

export function moveStep(steps: DraftStep[], i: number, by: -1 | 1): DraftStep[] {
  const j = i + by;
  if (i < 0 || j < 0 || i >= steps.length || j >= steps.length) return steps;
  const next = [...steps];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

export function draftProblems(d: Draft): string[] {
  const found: string[] = [];
  if (!d.title.trim()) found.push("Cần nhập tên việc.");
  if (CATEGORY_INFO[d.category].kind === "cap" && (d.steps.length < SUGGEST_LIMITS.stepMin || d.steps.length > SUGGEST_LIMITS.stepMax)) found.push("Việc cặp cần 3–7 bước.");
  else if (d.steps.length > SUGGEST_LIMITS.stepMax) found.push("Tối đa 7 bước.");
  if (d.steps.some((x) => !x.label.trim())) found.push("Có bước còn trống.");
  return found;
}

/** Bước gửi đi (đã cắt khoảng trắng). */
export const stepsOut = (d: Draft): StepDraft[] => d.steps.map((x) => ({ label: x.label.trim(), hint: x.hint.trim() }));
/** Mẫu cặp chưa ai sửa: để máy chủ dùng đúng bước mẫu (giữ mã bước và hình từng bước). */
export const isUntouchedBag = (d: Draft) => d.category === "cap" && JSON.stringify(stepsOut(d)) === JSON.stringify(bagSteps().map((x) => ({ label: x.label, hint: x.hint })));
