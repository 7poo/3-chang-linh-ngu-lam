// Luật thêm cho bài do AI viết, ngoài checkLesson (docs/36 mục 7). Thuần: nhận bài, trả danh sách lỗi.
import type { Lesson } from "../../../lib/tutor/contract.ts";
import { calcRefs, checkLesson, values } from "../../../lib/tutor/check.ts";
import { answer, start, view } from "../../../lib/tutor/engine.ts";
import { type Q, calc, eq, parseQ } from "../../../lib/tutor/num.ts";
import { solve } from "../../../lib/tutor/solvers/index.ts";
import { digitNumbers, numbersIn, wordNumbers } from "./text.ts";

const k = (v: Q) => `${v.n}/${v.d}`;
const keys = (s: string) => new Set(s.split(" ").map((x) => k(parseQ(x)!)));
/** Số đếm nhỏ và hằng số của cách làm (đổi đơn vị, góc): được viết thẳng. */
const METHOD = keys("0 1 2 3 4 5 6 7 8 9 10 12 24 60 90 100 180 360 1000 10000 1000000 3,14");
/** Số hay gặp trong lời giảng; trùng đáp số thì để checkLesson xét theo ngữ cảnh. */
const COMMON = keys("0 1 2 10 100 1000");

/** Đề Toán: phải kiểm bằng lượt giải độc lập dù mô hình xếp nó vào môn nào. */
export function looksLikeMaths(problem: string): boolean {
  const t = problem.normalize("NFC").toLocaleLowerCase("vi");
  if (/\d\s*[+×*:÷−=]\s*\d|\d\s+[x-]\s+\d/.test(t)) return true;
  const digits = digitNumbers(t).length;
  if (digits >= 2 && /bao nhiêu|mấy|tính|tìm|còn lại|tất cả|gấp|mỗi|chia|tổng|hiệu/u.test(t)) return true;
  if (digits >= 1 && /tính|gấp|một nửa|chu vi|diện tích|thể tích|phần trăm/u.test(t)) return true;
  return wordNumbers(t).filter((v) => v.n / v.d >= 2).length >= 2 && /bao nhiêu|mấy|tính/u.test(t) && /thêm|bớt|chia|còn lại|gấp|tất cả/u.test(t);
}

export const literalsIn = (expr: string): Q[] => (expr.match(/[a-zA-Z_]\w*|\d+(?:\.\d+)?/g) ?? []).flatMap((x) => (/^\d/.test(x) ? [parseQ(x)!] : []));

/** Mọi đoạn chữ của một bước, gồm lời giảng lại. */
const spoken = (s: Lesson["steps"][number]): string[] => [
  s.title, s.say, s.write, s.ask?.prompt, ...(s.ask?.hints ?? []),
  ...(s.ask?.kind === "number" ? (s.ask.traps ?? []).map((t) => t.say) : []),
  ...(s.ask?.kind === "choice" ? s.ask.options.flatMap((o) => [o.label, o.say]) : []),
  s.help.again, ...(s.help.split ?? []).flatMap((m) => [m.say, m.write]), ...(s.help.example ?? []).flatMap((m) => [m.say, m.write]), s.help.draw?.say,
].filter((x): x is string => !!x).map((x) => x.replace(/\{[^{}]*\}/g, " | "));

function extra(l: Lesson, final: string[], checkFinal: boolean): string[] {
  const bad: string[] = [];
  const vals = values(l), maths = l.subject === "toan";
  const given = numbersIn(l.problem);
  const isGiven = (v: Q) => given.some((g) => eq(g, v));
  const asks = l.steps.map((s) => (s.ask?.kind === "number" ? s.ask.answer : undefined));
  const asked = asks.flatMap((id) => (id && vals.get(id) ? [vals.get(id)!] : []));
  const problem = l.problem.normalize("NFC").replace(/\s+/g, " ");

  // Số không được "rửa" qua phép tính hay hằng số.
  for (const n of l.nums) {
    if ("calc" in n) { if (literalsIn(n.calc).some((v) => !METHOD.has(k(v)))) bad.push(`số ${n.id}: phép tính "${n.calc}" tự nghĩ ra số`); }
    else {
      const v = vals.get(n.id);
      if (v && !problem.includes(n.quote) && !isGiven(v) && asked.some((a) => eq(a, v))) bad.push(`số ${n.id}: đáp số không được khai như số của đề`);
    }
  }
  for (const s of l.steps) if (s.ask?.kind === "number") for (const t of s.ask.traps ?? []) if (literalsIn(t.calc).some((v) => !METHOD.has(k(v)))) bad.push(`bước ${s.id}: lỗi hay gặp "${t.calc}" tự nghĩ ra số`);

  l.steps.forEach((s, i) => {
    const hidden = asks.slice(i).flatMap((id) => (id && vals.get(id) && !isGiven(vals.get(id)!) ? [vals.get(id)!] : []));
    for (const line of spoken(s)) {
      if (numbersIn(line).some((v) => !COMMON.has(k(v)) && hidden.some((h) => eq(h, v)))) bad.push(`bước ${s.id}: lộ đáp số trong "${line}"`);
      if (maths && wordNumbers(line).some((v) => !isGiven(v) && !METHOD.has(k(v)) && !(v.n === 1 && v.d === 2))) bad.push(`bước ${s.id}: số viết bằng chữ không có trong đề: "${line}"`);
    }
  });

  if (maths) {
    for (const b of l.boards) if (b.kind === "flow" || b.kind === "sentence") bad.push(`hình ${b.id}: bài Toán không dùng ${b.kind}`);
    if (checkFinal) {
      if (!final.length) bad.push("final: bài Toán có số phải ghi mã đáp số cuối cùng");
      // Đáp số cuối không được hỏi thì sẽ hiện ngay, không còn gì cho bé làm.
      for (const id of final) {
        const n = l.nums.find((x) => x.id === id);
        if (!n || !("calc" in n) || !calcRefs(n.calc).length || !asks.includes(id)) bad.push(`final ${id}: phải là số tính từ số khác và được hỏi bằng câu hỏi số`);
      }
    }
  }
  return bad;
}

/** Chạy thử cả bài: máy bài không được vỡ ở bước nào. */
function plays(l: Lesson): string | null {
  try {
    let s = start(l);
    view(s);
    for (const st of l.steps) if (st.ask) { s = answer(s, st.id, null).state; view(s); }
    return null;
  } catch { return "bài không chạy được từ đầu đến cuối"; }
}

export function gate(l: Lesson, final: string[], checkFinal: boolean): string[] {
  const bad = checkLesson(l);
  if (bad.length) return bad;
  const more = extra(l, final, checkFinal);
  if (more.length) return more;
  const p = plays(l);
  return p ? [p] : [];
}

/** "Bài giống thế" chỉ giữ khi bộ giải giải được thật. */
export function keepTwin(l: Lesson): Lesson {
  if (!l.twin) return l;
  const r = solve(l.twin);
  if (r && "lesson" in r) return l;
  const { twin: _, ...rest } = l;
  return rest;
}

/** Đáp số của lượt giải độc lập phải trùng khít đáp số cuối của bài. */
export function sameAnswers(l: Lesson, final: string[], raw: unknown): boolean {
  const o = raw as { solvable?: unknown; finals?: unknown } | null;
  if (o?.solvable !== true || !Array.isArray(o.finals) || !o.finals.length || o.finals.length > 6) return false;
  const allowed = numbersIn(l.problem), vals = values(l);
  const theirs: Q[] = [];
  for (const e of o.finals) {
    if (typeof e !== "string" || e.length > 120) return false;
    try {
      if (literalsIn(e).some((v) => !METHOD.has(k(v)) && !allowed.some((g) => eq(g, v)))) return false;
      theirs.push(calc(e, () => undefined));
    } catch { return false; }
  }
  const mine = [...new Set(final.map((id) => k(vals.get(id)!)))].sort();
  return mine.join(" ") === [...new Set(theirs.map(k))].sort().join(" ");
}
