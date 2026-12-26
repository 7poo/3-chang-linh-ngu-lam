// docs/39: hỏi tiếp về đề vừa nói. Máy giải lại đề đó từ lời của bé và đưa cho mô hình đúng các bước; mô hình chỉ giảng theo.
import type { Turn } from "../../lib/lac/contract.ts";
import type { Lesson } from "../../lib/tutor/contract.ts";
import { values } from "../../lib/tutor/check.ts";
import { eq, fmt, parseQ, type Q } from "../../lib/tutor/num.ts";
import { openText } from "../../lib/tutor/open.ts";
import { answerOf, FOLLOW_CHIPS } from "../../lib/tutor/tell.ts";
import { columnCheck } from "./column.ts";
import { numbersIn } from "../tutor/ai/text.ts";
import { findAsked } from "./sums.ts";

export const LOOK_BACK = 4;
/** Lời hỏi tiếp: không tự mang đề mới mà nhắc tới cách làm. */
const ABOUT = /(?<!\p{L})(mượn|muon|nhớ|hàng|bước|chưa hiểu|không hiểu|ko hiểu|chưa rõ|là sao|mẫu|dư|chia|trừ|cộng|nhân|phép|đáp|kết quả|đúng không|sao lại|sao phải|giảng lại|tiếp theo|chu vi|diện tích)(?!\p{L})|\d/iu;

export type Earlier = { lesson: Lesson; steps: { text: string; result: Q }[]; final: string; answer: Q[]; wrongRow: (line: string) => boolean; leaks: (line: string) => boolean };

function solvedLesson(text: string): Lesson | null {
  const asked = findAsked(text);
  const found = openText(text) ?? (asked ? openText(asked.expr) : null);
  const l = found?.kind === "lesson" ? found.lesson : null;
  return l && l.source === "solver" && l.subject === "toan" ? l : null;
}

export function earlierSum(text: string, history: Turn[]): Earlier | null {
  if ((!ABOUT.test(text) && !FOLLOW_CHIPS.includes(text.normalize("NFC").trim())) || (text.match(/\d+/g) ?? []).length >= 3) return null;
  const lesson = history.filter((t) => t.who === "con").slice(-LOOK_BACK).reverse().reduce<Lesson | null>((found, t) => found ?? solvedLesson(t.text), null);
  if (!lesson) return null;
  // Hai số lạ trở lên so với đề cũ là bé đang đưa đề mới, không phải hỏi nối: để các cổng bài tập bình thường lo.
  // Chữ số của đề ("số 0 thì trừ 6" khi đề là 8206 - 3068) cũng là số cũ.
  const known = [...numbersIn(lesson.problem), ...values(lesson).values(), ...[...lesson.problem.replace(/\D/g, ""), "10"].map((d) => parseQ(d)!), parseQ("1")!];
  if (numbersIn(text).filter((v) => !known.some((k) => eq(k, v))).length >= 2) return null;
  const vals = values(lesson), num = new Map(lesson.nums.map((n) => [n.id, n]));
  const show = (id: string) => { const v = vals.get(id); return v ? fmt(v, num.get(id)?.as) : "?"; };
  const fill = (t: string | undefined) => (t ?? "").replace(/\{([^{}]*)\}/g, (_, x: string) => show(x.replace(/\.u$/, "")) + (x.endsWith(".u") && num.get(x.slice(0, -2))?.unit ? ` ${num.get(x.slice(0, -2))!.unit}` : ""));
  const asks = lesson.steps.filter((s) => s.ask?.kind === "number");
  const last = asks.at(-1);
  // Bài kết bằng câu chọn (so sánh) không có bước số cuối: vẫn hỏi nối được, đưa lời của các bước.
  const end = last?.ask?.kind === "number" ? vals.get(last.ask.answer) : undefined;
  if (!end) return { lesson, steps: lesson.steps.flatMap((s) => (s.say && !/[{}]/.test(fill(s.say)) ? [{ text: `${s.title}: ${fill(s.say)}`, result: parseQ("0")! }] : [])), final: fill(lesson.recap), answer: [], wrongRow: () => false, leaks: () => false };
  /** "16 − 8 = ?" điền thẳng; câu hỏi bằng lời thì ghi đáp ngay sau để mô hình không phải đoán. */
  const solved = (prompt: string, value: string) => (/= \?$/.test(prompt) ? prompt.replace(/\?$/, value) : `${prompt} Đáp: ${value}.`);
  const answer = [end, ...numbersIn(answerOf(lesson) ?? "")];
  const steps = asks.slice(0, -1).flatMap((s) => {
    const result = s.ask?.kind === "number" ? vals.get(s.ask.answer) : undefined;
    return s.ask?.kind === "number" && result ? [{ text: `${s.title}: ${fill(s.say)} ${solved(fill(s.ask.prompt), show(s.ask.answer))}`, result }] : [];
  });
  const given = numbersIn(lesson.problem);
  const leaks = (line: string) => numbersIn(line).some((v) => answer.some((a) => eq(a, v)) && !given.some((g) => eq(g, v)));
  return { lesson, steps, wrongRow: columnCheck(lesson), final: answerOf(lesson) ?? solved(fill(last!.ask!.kind === "number" ? last!.ask!.prompt : ""), show(last!.ask!.kind === "number" ? last!.ask!.answer : "")), answer, leaks };
}

export function followUp(e: Earlier, wants: boolean): string {
  return [
    "[MÁY TÍNH: số đã tính đúng]",
    `Con đang hỏi tiếp về đề: ${e.lesson.problem}`,
    ...e.steps.filter((s) => wants || !e.answer.some((a) => eq(a, s.result)) || numbersIn(e.lesson.problem).some((g) => eq(g, s.result))).map((s) => s.text),
    wants ? `Bước cuối: ${e.final}` : "Bước cuối: con tự làm, không nói kết quả.",
    "Chỉ giải thích theo đúng các bước này, không tự nghĩ cách tính khác, không tự tính số mới. Nếu con đang nói chuyện khác thì bỏ qua khối này.",
  ].join("\n");
}
