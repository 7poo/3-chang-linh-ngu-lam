// Lõi thuần (không DB, không node:) của luồng Hỏi bài: nhận đề, chấm một bước, dựng phần hiển thị. Chỉ máy chủ dùng;
// bản demo (NEXT_PUBLIC_LAC_MODE=demo) nạp riêng qua lib/lesson-demo.ts. Trình duyệt ở chế độ máy chủ KHÔNG import file này.
import { bank, parsedItem, photos, type Item, type Skill } from "../../lib/math.ts";
import { oneStepOf, parseMathProblem } from "../../lib/math-eval.ts";
import type { AskAgainReason, ProblemGradingView, TwoStepSplit } from "../../lib/grading-view.ts";
import { splitTwoStep } from "./two-step.ts";
import { hints, understandingCheck, shownHints } from "./lesson-content.ts";

export type GradeStep = "plan" | "calc";
export const norm = (s: string) => s.normalize("NFC").trim().replace(/\s+/g, " ").toLocaleLowerCase("vi");
const OP_ALIAS: Record<string, string> = { "+": "+", "-": "−", "−": "−", "x": "×", "×": "×", "*": "×", ":": ":", "÷": ":", "/": ":" };

export function gradeAnswer(item: Item, step: GradeStep, answer: string): "correct" | "incorrect" {
  const a = answer.trim();
  const ok = step === "plan" ? OP_ALIAS[a] === item.op : /^\d{1,6}$/.test(a) && Number(a) === item.result;
  return ok ? "correct" : "incorrect";
}

/** Đề đang giữ khớp một đề trong kho (hoặc đề mẫu ảnh) thì mới chấm được. Không khớp: null, không đoán. */
export const itemOfText = (text: string): Item | undefined => [...photos, ...bank].find((q) => norm(q.question) === norm(text));

/** Lời nhắn ngắn (<= 8 từ, vừa ngân sách chữ màn thoát) cho trẻ theo từng lý do chưa chấm được; máy chủ quyết định, không lộ phép tính. */
export const ASK_AGAIN_MESSAGE: Record<AskAgainReason, string> = {
  missing_number: "Đề thiếu số. Con kiểm tra lại nhé.",
  out_of_range: "Số lớn quá, mình chưa chấm được.",
  needs_figure: "Bài cần xem hình, mình chưa chấm được.",
  unit_unsupported: "Bài đổi đơn vị, mình chưa chấm được.",
  not_recognized: "Mình chưa nhận ra dạng bài này.",
  ambiguous: "Đề có nhiều ý. Con gõ từng câu.",
  not_exact: "Phép chia không hết, mình chưa chấm được.",
  invalid: "Đề chưa hợp lý. Con xem lại nhé.",
  two_step_pending: "Bài hai bước, mình chưa chấm được.",
};

export type ResolvedSpec = { scope: "bank" | "parsed"; item: Item };
export type Resolution = { ok: true; spec: ResolvedSpec } | { ok: false; reason: AskAgainReason; message: string; split?: TwoStepSplit };
const refuse = (reason: AskAgainReason): Resolution => ({ ok: false, reason, message: ASK_AGAIN_MESSAGE[reason] });

/**
 * FIX-00 mục 4: MỘT nơi duy nhất quyết định đề này chấm được không và chấm theo phép tính nào (lessonAction, appendEvent, verifyClientObservation).
 * - `bankItemId` do máy chủ cấp lúc tạo đề và đề đúng nguyên văn bài trong kho: scope "bank" (nguồn chuẩn).
 * - Còn lại (gõ tay, ảnh, kể cả gõ trùng chữ trong kho): scope "parsed", chỉ là bằng chứng hỗ trợ.
 * Đề hai bước và chia có dư: two_step_pending, không đoán. Hai bước tách được chắc chắn thì kèm `split` (hai đề một bước).
 */
export function resolveProblemSpec(text: string, bankItemId?: string | null): Resolution {
  if (bankItemId) {
    const b = bank.find((x) => x.id === bankItemId);
    if (b && norm(b.question) === norm(text)) return { ok: true, spec: { scope: "bank", item: b } };
  }
  const known = itemOfText(text);
  if (known) return { ok: true, spec: { scope: "parsed", item: known } };
  const parsed = parseMathProblem(text);
  if (parsed.status !== "ok") return refuse(parsed.reason);
  const step = oneStepOf(parsed.problem);
  if (!step) {
    const split = splitTwoStep(text, parsed.problem);
    return { ...refuse("two_step_pending"), ...(split ? { split } : {}) };
  }
  return { ok: true, spec: { scope: "parsed", item: parsedItem(text, step.op, step.a, step.b, step.result) } };
}

/** Bản gửi cho trình duyệt: KHÔNG có phép tính đúng, biểu thức hay kết quả. Đề tự nhập dùng nhãn chung để nhãn không lộ phép tính. */
export function gradingView(r: Resolution): ProblemGradingView {
  if (!r.ok) return { gradable: false, reason: r.reason, message: r.message, ...(r.split ? { split: r.split } : {}) };
  const { scope, item } = r.spec;
  return {
    gradable: true, scope, level: item.level,
    topic: scope === "bank" ? item.topic : "Đề tự nhập", knowledge: scope === "bank" ? item.knowledge : "Toán lớp 3",
    steps: [{ key: "plan", label: "Chọn phép tính", input: "op" }, { key: "calc", label: "Tính kết quả", input: "integer" }],
  };
}

/** Dữ kiện hiển thị (đã có trong đề chữ). Phép nhân không dựng minh họa. */
export function factsOf(item: Item): { kind: "add" | "take"; rows: { label: string; value: number; dots: boolean }[] } | null {
  if (item.op === "×" || item.op === ":") return null;
  const draw = item.a <= 20 && item.b <= 20;
  return { kind: item.op === "+" ? "add" : "take", rows: [{ label: "Đang có", value: item.a, dots: draw }, { label: item.op === "+" ? "Được thêm" : "Bớt đi", value: item.b, dots: draw }] };
}
export const promptOf = (item: Item) => `${item.a} ${item.op} ${item.b} bằng bao nhiêu?`;
export const equationOf = (item: Item) => `${item.a} ${item.op} ${item.b} = ${item.result}`;
export const quizQuestion = (item: Item) => understandingCheck(item).question;

export type CheckView =
  | { verdict: "incorrect" }
  | { verdict: "correct"; prompt?: string; equation?: string; quiz?: string };
/** Đúng thì kèm phần giải thích được phép hiện; sai thì KHÔNG kèm gì (không lộ đáp án, phép tính hay gợi ý theo bài). */
export function checkView(item: Item, step: GradeStep, answer: string): CheckView {
  if (gradeAnswer(item, step, answer) !== "correct") return { verdict: "incorrect" };
  return step === "plan" ? { verdict: "correct", prompt: promptOf(item) } : { verdict: "correct", equation: equationOf(item), quiz: quizQuestion(item) };
}
/** Mức 1–3: gợi ý không chứa kết quả. Mức 4: cách làm, kèm phần được lộ sau khi xem lời giải. */
export function hintView(item: Item, skill: Skill, level: number) {
  const lines = shownHints(item, skill, level);
  return level >= 4
    ? { lines, reveal: { prompt: promptOf(item), ...(skill === 1 ? { equation: equationOf(item), quiz: quizQuestion(item) } : {}) } }
    : { lines };
}
export function quizView(item: Item, answer: string) {
  const q = understandingCheck(item);
  return { correct: answer.trim() !== "" && Number(answer.trim()) === q.answer, why: q.why };
}
export { hints };
