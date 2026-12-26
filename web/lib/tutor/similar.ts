// "Thử số khác" (docs/39): cùng dạng bài, số mới. Đề mới phải được chính bộ giải đọc lại và ra đúng dạng cũ.
import type { Lesson } from "./contract.ts";
import { values } from "./check.ts";
import { solve } from "./solvers/index.ts";
import { eq, type Q } from "./num.ts";
import { bareSum, readable } from "./child-text.ts";
import { answerOf } from "./tell.ts";

/** Hình minh họa chỉ dựng từ số CỦA ĐỀ, không mang đáp số. */
export type Picture =
  | { form: "chia"; total: number; groups: number }
  | { form: "nhom"; groups: number; each: number }
  | { form: "gop"; a: number; b: number }
  | { form: "bot"; a: number; b: number }
  | { form: "phan"; a: [number, number]; b: [number, number] }
  | { form: "hinh"; w: number; h: number; measure: "chu-vi" | "dien-tich" };

const NUMBER = /\d+(?:,\d+)?/g;

/** Câu hỏi số cuối cùng của bài; null nếu bài kết bằng kiểu hỏi khác. */
export function finalAsk(l: Lesson): { stepId: string; value: Q; unit?: string } | null {
  const last = [...l.steps].reverse().find((s) => s.ask);
  if (last?.ask?.kind !== "number") return null;
  const id = last.ask.answer, value = values(l).get(id);
  return value ? { stepId: last.id, value, unit: l.nums.find((n) => n.id === id)?.unit } : null;
}

function range(text: string, at: number, raw: string): [number, number] {
  const v = Number(raw.replace(",", "."));
  if (text.slice(at + raw.length).trimStart().startsWith("/")) return [1, 4];
  if (text.slice(0, at).trimEnd().endsWith("/")) return [2, 6];
  // Số mới gần cỡ số cũ, để đề không bỗng dễ hẳn hay khó hẳn.
  if (v <= 10) return [Math.max(2, v - 3), Math.min(9, Math.max(5, v + 2))];
  return [Math.max(2, Math.floor(v * 0.6)), Math.ceil(v * 1.4)];
}

/** Viết hoa đầu câu và thêm dấu hỏi cho câu hỏi, để đề đọc như trong vở. */
export function neat(problem: string): string {
  const t = problem.trim().replace(/(^|[.?!]\s+)(\p{Ll})/gu, (_m, lead: string, c: string) => lead + c.toLocaleUpperCase("vi"));
  return /(mấy|bao nhiêu)[^.?!]*$/iu.test(t) ? `${t}?` : t;
}

/** Đề đúng như để trong vở: phép tính thì có "= ?", đề lời thì đủ dấu. null: chữ không phục hồi được. */
export function shown(problem: string): string | null {
  const t = problem.normalize("NFC").replace(/^(?:\s*đố con bài tương tự\s*:\s*)+/iu, "").trim();
  const sum = bareSum(t);
  if (sum) return `${sum} = ?`;
  if (/^[\dx\s+\-−×:=().,/]+$/i.test(t) && t.includes("=")) return t;
  const full = readable(t);
  return full ? neat(full) : null;
}

/** Số lần phải nhớ (cộng) hoặc mượn (trừ) của phép đặt tính. */
function carries(kind: string, problem: string): { count: number; digits: string } {
  const nums = (problem.match(NUMBER) ?? []).map((x) => x.replace(",", "."));
  const digits = nums.map((x) => x.replace(".", "").length).join(",");
  const places = Math.max(0, ...nums.map((x) => x.split(".")[1]?.length ?? 0));
  const [a, ...rest] = nums.map((x) => Math.round(Number(x) * 10 ** places));
  let count = 0, left = a ?? 0;
  for (const b of rest) {
    let carry = 0;
    for (let x = left, y = b; x > 0 || y > 0; x = Math.floor(x / 10), y = Math.floor(y / 10)) {
      carry = (kind === "tru-cot" ? (x % 10) - (y % 10) - carry < 0 : (x % 10) + (y % 10) + carry > 9) ? 1 : 0;
      count += carry;
    }
    left = kind === "tru-cot" ? left - b : left + b;
  }
  return { count, digits };
}

/** Đề mới khó ngang đề cũ: đặt tính thì giữ số chữ số, và đề cũ có nhớ thì đề mới cũng có. */
function level(was: Lesson, now: Lesson): boolean {
  if (!/-cot$/.test(was.kind)) return true;
  const a = carries(was.kind, was.problem), b = carries(now.kind, now.problem);
  return a.digits === b.digits && (!/^(cong|tru)-cot$/.test(was.kind) || (a.count > 0 ? b.count >= Math.min(a.count, 2) : b.count === 0));
}

/** Thẻ "Thử số khác" chỉ có một ô số: đề hỏi hai đại lượng trở lên mà nhận một số là ghi công cho phần trẻ không làm. */
export function oneQuantity(l: Lesson): boolean {
  if (answerOf(l) !== null || /ca-hai|-nhieu$|hai-phan|co-du|^(tong|hieu)-/.test(l.kind)) return false;
  const text = l.problem.normalize("NFC").toLocaleLowerCase("vi");
  if ((text.match(/(?<!\p{L})(mấy|bao nhiêu)(?!\p{L})/gu)?.length ?? 0) >= 2) return false;
  const size = "(chu vi|diện tích|thể tích|cạnh|chiều dài|chiều rộng)";
  return !new RegExp(`(?<!\\p{L})(tính|tìm|hỏi)(?!\\p{L})[^.?!]*${size}[^.?!]*(?<!\\p{L})(và|với)(?!\\p{L})[^.?!]*${size}`, "u").test(text);
}

const proper = (text: string) => [...text.matchAll(/(\d+)\s*\/\s*(\d+)/g)].every((m) => Number(m[1]) < Number(m[2]));

/** null: không dựng được đề cùng dạng cho bài này. */
export function similar(lesson: Lesson, random: () => number = Math.random): Lesson | null {
  const was = finalAsk(lesson);
  if (!was || lesson.subject !== "toan") return null;
  const asSolved = (text: string | undefined) => { const r = text ? solve(text) : null; return r && "lesson" in r && r.lesson.kind === lesson.kind ? r.lesson : null; };
  // Số mới đặt vào đề đọc được; đề cũ không phục hồi dấu được thì mượn đề mẫu của dạng đó.
  const clean = shown(lesson.problem)?.replace(/ = \?$/, "");
  const base = asSolved(clean) ?? asSolved(lesson.twin);
  if (!base) return null;
  const quoted = new Set(base.nums.flatMap((n) => ("quote" in n ? [n.quote] : [])));
  const column = /-cot$/.test(lesson.kind);
  const fits = (text: string): Lesson | null => {
    const r = solve(text);
    if (!r || !("lesson" in r) || r.lesson.kind !== lesson.kind || r.lesson.problem === lesson.problem || r.lesson.problem === base.problem || !level(lesson, r.lesson)) return null;
    const now = finalAsk(r.lesson);
    return now && now.value.n > 0 && (was.value.d !== 1 || now.value.d === 1) && !eq(now.value, was.value) ? r.lesson : null;
  };
  for (let i = 0; i < 400; i++) {
    const text = base.problem.replace(NUMBER, (raw: string, at: number) => {
      if (!quoted.has(raw) || raw === "1" || (raw.includes(",") && !column)) return raw;
      // Đặt tính số thập phân: đổi từng chữ số, giữ số chữ số mỗi bên dấu phẩy.
      if (raw.includes(",")) return raw.replace(/\d/g, (_d, i: number) => String(i === raw.length - 1 || i === 0 ? 1 + Math.floor(random() * 9) : Math.floor(random() * 10)));
      const [lo, hi] = column ? [raw.length === 1 ? 2 : 10 ** (raw.length - 1), 10 ** raw.length - 1] : range(base.problem, at, raw);
      return String(lo + Math.floor(random() * (hi - lo + 1)));
    });
    // Phân số tử bé hơn mẫu thì đề mới cũng vậy.
    const made = text === base.problem || (proper(base.problem) && !proper(text)) ? null : fits(text);
    if (made) return made;
  }
  return lesson.twin ? fits(lesson.twin) : null;
}

export function picture(l: Lesson): Picture | null {
  const answer = finalAsk(l)?.value;
  if (!answer) return null;
  const text = l.problem.toLocaleLowerCase("vi");
  const fractions = [...text.matchAll(/(\d+)\s*\/\s*(\d+)/g)].map((m): [number, number] => [Number(m[1]), Number(m[2])]);
  if (fractions.length) return fractions.length === 2 && fractions.every(([n, d]) => d >= 1 && d <= 24 && n <= d) ? { form: "phan", a: fractions[0], b: fractions[1] } : null;
  const nums = (text.match(NUMBER) ?? []).map((x) => Number(x.replace(",", ".")));
  const measure = /chu vi|chu-vi/.test(`${text} ${l.kind}`) ? "chu-vi" : /diện tích|dien tich|dien-tich/.test(`${text} ${l.kind}`) ? "dien-tich" : null;
  if (measure && /chữ nhật|chu nhat|vuông|vuong/.test(text) && nums.length >= 1 && nums.length <= 2) return { form: "hinh", w: nums[0], h: nums[1] ?? nums[0], measure };
  if (nums.length !== 2 || nums.some((n) => !Number.isInteger(n) || n < 1) || answer.d !== 1) return null;
  const [x, y] = nums, z = answer.n;
  if (z * y === x) return { form: "chia", total: x, groups: y };
  if (z === x * y) {
    const each = l.nums.find((n) => n.id === "m"), groups = l.nums.find((n) => n.id === "g");
    return each && "value" in each && groups && "value" in groups ? { form: "nhom", groups: Number(groups.value), each: Number(each.value) } : { form: "nhom", groups: x, each: y };
  }
  if (z === x + y) return { form: "gop", a: x, b: y };
  if (z === x - y) return { form: "bot", a: x, b: y };
  return null;
}
