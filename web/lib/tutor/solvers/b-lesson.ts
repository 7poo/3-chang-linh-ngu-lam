// Đồ nghề dựng bài cho bộ giải số và lời văn: giữ số (chỉ trích đề hoặc code tính), bước hỏi, lời giảng lại.
import type { Ask, Board, BoardCue, ItemIcon, Lesson, Mini, Num, SolveResult, Step } from "../contract.ts";
import { calc as evalCalc, eq, fmt, q, type NumStyle, type Q } from "../num.ts";
import { helpFor, type Help } from "./b-hint.ts";

export type Op = "+" | "-" | "*" | "/";
export const SIGN: Record<Op, string> = { "+": "+", "-": "−", "*": "×", "/": ":" };
const OP_NAME: Record<Op, string> = { "+": "Cộng", "-": "Trừ", "*": "Nhân", "/": "Chia" };
const IDS: Record<Op, string> = { "+": "cong", "-": "tru", "*": "nhan", "/": "chia" };

/** Thứ tự viết phép nhân trong lời văn: số của mỗi nhóm × số nhóm. Muốn đảo thì chỉ sửa ở đây. */
export const groupProduct = <T>(perGroup: T, groups: T): [T, T] => [perGroup, groups];

export const cap = (s: string) => s.charAt(0).toLocaleUpperCase("vi") + s.slice(1);
export const tidy = (s: string) => cap(s.replace(/\s+/g, " ").replace(/\s+([,.?:!])/g, "$1").trim());

export class Bld {
  nums: Num[] = [];
  vals = new Map<string, Q>();
  boards: Board[] = [];
  steps: Step[] = [];
  private n = 0;
  /** Số trích từ đề. */
  given(id: string, quote: string, value: Q, unit?: string, as?: NumStyle): string {
    const raw = value.d === 1 ? String(value.n) : as === "fraction" ? `${value.n}/${value.d}` : String(value.n / value.d);
    this.nums.push({ id, quote, value: raw, ...(unit ? { unit } : {}), ...(as ? { as } : {}) });
    this.vals.set(id, value);
    return id;
  }
  /** Số do code tính từ biểu thức trên các mã đã có. */
  calc(id: string, expr: string, unit?: string, as?: NumStyle): string {
    const v = evalCalc(expr, (k) => this.vals.get(k));
    this.nums.push({ id, calc: expr, ...(unit ? { unit } : {}), ...(as ? { as } : {}) });
    this.vals.set(id, v);
    return id;
  }
  /** Chữ số, số dư... code đã tính sẵn (biểu thức là hằng). */
  lit(value: number, unit?: string): string {
    return this.calc(`k${++this.n}`, String(value), unit);
  }
  v(id: string): Q { return this.vals.get(id)!; }
  int(id: string): number { const x = this.v(id); return x.n / x.d; }
  /** Chỗ điền kèm đơn vị, nếu số có đơn vị. */
  u(id: string): string { return this.nums.find((x) => x.id === id)?.unit ? `{${id}.u}` : `{${id}}`; }
  s(id: string): string { return fmt(this.v(id), this.nums.find((x) => x.id === id)?.as); }
  step(s: Omit<Step, "id">): void {
    this.steps.push({ id: `s${this.steps.length + 1}`, ...s, say: tidy(s.say) });
  }
  lesson(head: Pick<Lesson, "kind" | "title" | "problem" | "recap"> & Partial<Pick<Lesson, "given" | "wants" | "twin">>): { lesson: Lesson } {
    guard(this, head.problem);
    return { lesson: { v: 1, source: "solver", subject: "toan", ...head, nums: this.nums, boards: this.boards, steps: this.steps } };
  }
}

export type Stage = {
  title: string; op: Op; x: string; y: string; out: string;
  /** Cái đang tìm: "số bút của Mai". */
  what: string;
  /** Vì sao chọn phép này (lời ở bước chọn phép). Không chứa đáp số. */
  why: string;
  /** Chỉ hỏi "làm phép gì" khi chọn phép chính là chỗ khó của bài. */
  pick?: boolean;
  /** Lời ở bước tính (mặc định nói bằng chữ phép cần làm). */
  say?: string;
  /** "Nói lại" của bước tính: vì sao, bằng tên vật trong đề. */
  again?: string;
  cue?: BoardCue;
  /** Câu hỏi đếm trên sơ đồ (thay cho phép tính). */
  count?: string;
  /** Lời và dòng thử lại sau khi trả lời đúng. */
  check?: { say: string; write: string };
  /** Hình sau khi trả lời: hiện kết quả. */
  after?: BoardCue;
  write?: string;
  /** Không thêm hàng kết quả vào sơ đồ (đếm số phần, số nhóm...). */
  row?: boolean;
  /** Cộng hơn hai số: danh sách mã (thay cho x + y). */
  terms?: string[];
  /** Lỗi hay gặp: biểu thức trên mã số + lời nói. */
  traps?: { calc: string; say: string }[];
};

const lineOf = (st: Stage) => (st.terms ? st.terms.map((t) => `{${t}}`).join(" + ") : `{${st.x}} ${SIGN[st.op]} {${st.y}}`);
function traps(b: Bld, st: Stage): { calc: string; say: string }[] {
  const x = `{${st.x}}`, y = `{${st.y}}`;
  const wrong: Record<Op, [Op, string][]> = {
    "+": [["-", `Con vừa trừ. Ở đây ${x} và ${y} được gộp lại.`]],
    "-": [["+", `Con vừa cộng. Ở đây ${y} được bớt ra khỏi ${x}.`]],
    "*": [["+", `Con mới thêm ${y} một lần. Ở đây ${x} được lặp lại nhiều lần.`]],
    "/": [["*", `Con vừa nhân. Ở đây ${x} được chia nhỏ ra.`], ["-", `Con mới bớt ${y} một lần, chưa chia đều ${x}.`]],
  };
  const out = [...(st.traps ?? []), ...(st.terms ? [] : wrong[st.op].map(([o, say]) => ({ calc: `${st.x} ${o} ${st.y}`, say })))];
  const seen: Q[] = [b.v(st.out)];
  return out.filter((t) => {
    const v = evalCalc(t.calc, (k) => b.vals.get(k));
    if (v.n < 0 || v.d > 1000 || seen.some((s) => eq(s, v))) return false;
    seen.push(v);
    return true;
  }).slice(0, 3);
}

/** Hình chấm cho nút "Vẽ ra": chỉ khi số đủ nhỏ để đếm, và không vẽ sẵn đáp số. */
export function dots(b: Bld, op: Op, xr: string, yr: string): Step["help"]["draw"] {
  const x = b.v(xr), y = b.v(yr);
  if (x.d !== 1 || y.d !== 1 || x.n <= 0 || y.n <= 0) return undefined;
  const id = `cham${b.boards.length}`;
  const add = (alt: string, groups: { id: string; count: string; crossed?: string }[], say: string) => {
    b.boards.push(itemsBoard(id, alt, groups));
    return { say, board: { use: id, reveal: groups.map((g) => g.id) } };
  };
  if (op === "+" && x.n + y.n <= 60) return add("Hai nhóm chấm", [{ id: "g1", count: xr }, { id: "g2", count: yr }], `Một nhóm {${xr}} chấm, một nhóm {${yr}} chấm. Con gộp hai nhóm lại.`);
  if (op === "-" && x.n <= 60 && y.n <= x.n) return add("Nhóm chấm có gạch bớt", [{ id: "g1", count: xr, crossed: yr }], `Có {${xr}} chấm, mình gạch đi {${yr}} chấm. Con đếm chấm còn lại.`);
  if (op === "*" && y.n <= 10 && x.n * y.n <= 60) return add("Các nhóm chấm bằng nhau", Array.from({ length: y.n }, (_, i) => ({ id: `g${i + 1}`, count: xr })), `Mỗi nhóm có {${xr}} chấm, và có {${yr}} nhóm như thế.`);
  if (op === "/" && x.n <= 60) return add("Đống chấm cần chia", [{ id: "g1", count: xr }], `Đây là {${xr}} chấm. Con thử khoanh chúng theo {${yr}} xem.`);
  return undefined;
}

const PICK: Record<Op, (x: string, y: string, what: string) => { h1: string; h2: string; again: string }> = {
  "+": (x, y, w) => ({ h1: `${cap(w)} sẽ nhiều hơn hay ít hơn ${x}?`, h2: `Phần cần tìm chứa cả ${x} lẫn ${y}.`, again: `Có ${x}, lại được thêm ${y} nữa. Muốn biết tất cả thì đem gộp.` }),
  "-": (x, y, w) => ({ h1: `${cap(w)} sẽ nhiều hơn hay ít hơn ${x}?`, h2: `Phải ít hơn ${x} đúng ${y}. Đó là bớt đi.`, again: `Trong ${x} có một phần là ${y}. Bỏ phần đó ra thì còn cái mình cần.` }),
  "*": (x, y) => ({ h1: `Ở đây ${x} xuất hiện một lần hay lặp lại nhiều lần?`, h2: `${x} được lặp lại ${y} lần. Phép nào viết gọn việc đó?`, again: `Không phải thêm ${y} vào ${x}. Mà là lấy ${x} hết lần này đến lần khác.` }),
  "/": (x, y, w) => ({ h1: `${cap(w)} sẽ lớn hơn hay bé hơn ${x}?`, h2: `Đem ${x} tách thành các phần bằng nhau theo ${y}.`, again: `${cap(x)} được san ra cho đều, mỗi phần bé đi. Đó là phép chia.` }),
};
function wrongSay(correct: Op, o: Op, x: string, y: string): string {
  if (o === "+") return correct === "*" ? `Cộng thì mới thêm ${y} một lần, mà ${x} được lặp lại nhiều lần.` : `Cộng thì ra số lớn hơn ${x}, mà số cần tìm không lớn hơn thế.`;
  if (o === "-") return correct === "+" ? `Trừ thì bé đi, mà ở đây ${y} được góp thêm.` : `Trừ ${y} chỉ là bớt một lần, chưa chia đều được.`;
  if (o === "*") return correct === "+" ? `Nhân là lặp lại ${x} nhiều lần, ở đây chỉ gộp hai phần.` : `Nhân làm số to lên, mà số cần tìm bé hơn ${x}.`;
  return correct === "-" ? `Chia là tách phần bằng nhau, ở đây chỉ bỏ bớt ${y}.` : `Chia làm số bé đi, mà số cần tìm nhiều hơn ${x}.`;
}
const WRONG_OPS: Record<Op, Op[]> = { "+": ["-", "*"], "-": ["+", "/"], "*": ["+", "/"], "/": ["*", "-"] };

/** Bước chọn phép tính: phép đúng và hai cách nhầm dễ gặp. */
export function pickStep(b: Bld, st: Stage): void {
  const x = `{${st.x}}`, y = `{${st.y}}`;
  const options = [st.op, ...WRONG_OPS[st.op]].sort().map((o) => ({ id: IDS[o], label: `${OP_NAME[o]}: ${x} ${SIGN[o]} ${y}`, ...(o === st.op ? {} : { say: wrongSay(st.op, o, x, y) }) }));
  const p = PICK[st.op](x, y, st.what);
  const draw = dots(b, st.op, st.x, st.y);
  b.step({
    title: "Chọn phép tính",
    say: st.why,
    ...(st.cue ? { board: st.cue } : {}),
    ask: { kind: "choice", prompt: `Muốn tìm ${st.what}, con làm phép gì?`, options, answer: IDS[st.op], hints: [p.h1, p.h2] },
    after: { write: lineOf(st), ...(st.cue ? { board: st.cue } : {}) },
    help: {
      again: p.again,
      split: [{ say: `Đề cho ${x} và ${y}.` }, { say: `Xem ${y} được thêm vào, bớt ra, lặp lại hay chia đều.` }],
      ...(draw ? { draw } : {}),
    },
  });
}

const SAY: Record<Op, (x: string, y: string, w: string) => string> = {
  "+": (x, y, w) => `Gộp ${x} với ${y} để tìm ${w}.`,
  "-": (x, y, w) => `Lấy ${x} bớt ${y} để tìm ${w}.`,
  "*": (x, y, w) => `Lấy ${x} nhân ${y} để tìm ${w}.`,
  "/": (x, y, w) => `Lấy ${x} chia ${y} để tìm ${w}.`,
};
const WHY: Record<Op, (x: string, y: string, w: string) => string> = {
  "+": (x, y, w) => `Muốn có ${w} thì không được bỏ sót ${x} hay ${y}, nên gộp cả hai.`,
  "-": (x, y, w) => `Trong ${x} đã tính luôn ${y}. Bỏ phần ấy ra, phần ở lại là ${w}.`,
  "*": (x, y) => `Cứ một lượt là ${x}, mà có ${y} lượt, nên phải cộng lặp lại.`,
  "/": (x, y) => `Phần nào cũng phải bằng nhau, nên ${x} được san đều theo ${y}.`,
};

/** Bước tính ra số. */
export function computeStep(b: Bld, st: Stage): void {
  const line = lineOf(st), x = `{${st.x}}`, y = `{${st.y}}`;
  const draw = st.terms || st.count ? undefined : dots(b, st.op, st.x, st.y);
  const h = st.count ? countHelp(b, st) : st.terms ? sumHelp(b, st.terms) : helpFor(b, st.op, st.x, st.y);
  b.step({
    title: st.title,
    say: st.say ?? (st.terms ? `Cộng lần lượt các số để tìm ${st.what}.` : SAY[st.op](x, y, st.what)),
    ...(st.cue ? { board: st.cue } : {}),
    ask: { kind: "number", prompt: st.count ?? `${line} = ?`, answer: st.out, hints: [h.h1, h.h2], traps: traps(b, st) },
    after: { write: st.check?.write ?? st.write ?? `${line} = ${b.u(st.out)}`, ...(st.check ? { say: st.check.say } : {}), ...(st.after ? { board: st.after } : {}) },
    help: {
      again: st.again ?? (st.terms ? `Muốn có ${st.what} thì số nào cũng phải góp mặt.` : WHY[st.op](x, y, st.what)),
      split: h.split,
      example: h.example,
      ...(draw ? { draw } : {}),
    },
  });
}

function countHelp(b: Bld, st: Stage): Help {
  return {
    h1: "Đếm các đoạn nhỏ bằng nhau trên sơ đồ.",
    h2: `Chỉ tay từng đoạn: đoạn trên có {${st.x}} phần, đoạn dưới có {${st.y}} phần.`,
    split: [{ say: "Đếm số phần ở hàng trên." }, { say: "Đếm số phần ở hàng dưới." }],
    example: [{ say: "Ví dụ một đoạn hai phần và một đoạn một phần." }, { say: "Đếm liền một mạch được ba phần.", write: "2 + 1 = 3" }],
  };
}

/** Cộng nhiều số: ghép từng cặp. */
function sumHelp(b: Bld, terms: string[]): Help {
  const two = `{${b.calc(`cap${b.nums.length}`, `${terms[0]} + ${terms[1]}`)}}`;
  return {
    h1: "Cộng hai số trước, rồi cộng dần từng số còn lại.",
    h2: `Hai số đầu gộp được ${two}. Cộng tiếp ${terms.slice(2).map((t) => `{${t}}`).join(", rồi ") || "cho hết"}.`,
    split: [{ say: "Cộng hai số đầu tiên.", write: `{${terms[0]}} + {${terms[1]}}` }, { say: "Lấy kết quả cộng tiếp với số sau." }],
    example: [{ say: "Ví dụ ba số một, hai, ba: cộng hai số đầu trước." }, { say: "Rồi cộng số cuối.", write: "1 + 2 + 3 = 6" }],
  };
}

/** Nhắc lại điều đề hỏi thành câu xuôi. */
function askAgain(wants: string): string {
  const w = wants.charAt(0).toLocaleLowerCase("vi") + wants.slice(1);
  if (w.startsWith("tìm ")) return `Việc của mình là ${w}.`;
  return /^(số|kết quả|tiền|phần|giá|tổng|tuổi|phân số|trung bình|cả)(?![\p{L}])/u.test(w) && !/(bao nhiêu|mấy)/u.test(w) ? `Đề muốn biết ${w}.` : `Đề hỏi: ${w}?`;
}

/** Bước đọc đề, không hỏi. Lời giảng lại lấy đúng điều đề cho và đề hỏi. */
export function introStep(b: Bld, say: string, cue: BoardCue | undefined, givens: string[], wants: string, write?: string): void {
  const lines = givens.slice(0, 2).map((g) => ({ say: `Đề cho: ${g}.` }));
  b.step({
    title: "Xem đề cho gì",
    say,
    ...(write ? { write } : {}),
    ...(cue ? { board: cue } : {}),
    help: {
      again: askAgain(wants),
      split: [...(lines.length ? lines : [{ say: "Đọc chậm các số trong đề." }]), { say: `Đề hỏi: ${wants}.` }].slice(0, 3),
    },
  });
}

const VERB: Record<Op, string> = { "+": "cộng", "-": "trừ", "*": "nhân", "/": "chia" };
const count = (s: string) => s.split(/\s+/).filter(Boolean).length;
/** Câu kết kể lại đúng cách làm của bài này. */
export function recapOf(stages: Stage[]): string {
  const all = cap(stages.map((s) => `${VERB[s.op]} để có ${s.what}`).join(", rồi ")) + ".";
  if (count(all) <= 25) return all;
  const ends = `Tìm ${stages[0].what} trước, cuối cùng ${VERB[stages[stages.length - 1].op]} ra ${stages[stages.length - 1].what}.`;
  if (count(ends) <= 25) return ends;
  return cap(stages.map((s) => VERB[s.op]).join(", rồi ")) + ", bước sau dùng số của bước trước.";
}

/** Chuỗi phép tính: đọc đề, rồi từng phép (chỉ hỏi chọn phép ở chỗ khó). */
export function chain(b: Bld, stages: Stage[], intro: { say: string; cue?: BoardCue; write?: string; given: string[]; wants: string }): void {
  introStep(b, intro.say, intro.cue, intro.given, intro.wants, intro.write);
  for (const st of stages) {
    if (st.pick) pickStep(b, st);
    computeStep(b, st);
  }
}

/** Hình đồ vật cho số nhỏ (tối đa 60 món). */
export function itemsBoard(id: string, alt: string, groups: { id: string; count: string; label?: string; crossed?: string }[], icon: ItemIcon = "cham"): Board {
  return { id, kind: "items", alt, icon, groups };
}
export type { Ask, BoardCue, SolveResult };
export const Q1 = q(1);

/** Đề cùng dạng, số khác: thử vài cách đổi số, chỉ nhận đề mà chính bộ giải giải ra cùng dạng. */
export function makeTwin(problem: string, kind: string, solve: (t: string) => SolveResult): string | undefined {
  const NUM = /(?<![\p{L}\d,.])\d{1,3}(?:[ .]\d{3})+(?!\d)|\d+,\d+|(?<![\p{L}\d,.])\d+(?![\d\p{Lu}]|[,.]\d)/gu;
  const all = [...problem.matchAll(NUM)].map((m) => Number(m[0].replace(/[ .]/g, "").replace(",", ".")));
  const tries: ((v: number, i: number) => number)[] = [
    // Phân số: đổi mẫu trước cho đề trông tự nhiên.
    ...(problem.includes("/") ? [(v: number, i: number) => (i % 2 ? v * 2 + 1 : v)] : []),
    (v) => (v > 10 ? v * 2 : v), (v) => v * 2, (v) => (v > 10 ? v * 3 : v), (v) => v * 3, (v) => (v > 10 ? v + 10 : v),
    (v) => (v > 10 ? v + 12 : v + 1), (v) => v + 1, (v) => (v > 1 ? v - 1 : v), (v, i) => (i === 0 ? v + 24 : v), (v, i) => (i === 0 ? v * 2 : v),
    (v, i) => (i === 1 ? v + 1 : v), (v) => v * 10,
    (v, i) => (i === 0 ? v + (all[1] ?? 0) : v), (v, i) => (i === 0 ? v - (all[1] ?? 0) : v), (v, i) => (i % 2 === 0 ? v + 1 : v + 2),
  ];
  for (const t of tries) {
    let i = 0;
    const next = problem.replace(NUM, (m) => {
      const comma = m.includes(",");
      const v = Number(comma ? m.replace(",", ".") : m.replace(/[ .]/g, ""));
      const w = t(v, i++);
      if (w === v) return m;
      return comma ? String(Math.round(w * 100) / 100).replace(".", ",") : fmt(q(w));
    });
    if (next === problem) continue;
    const r = solve(next);
    if (r && "lesson" in r && r.lesson.kind === kind) return next;
  }
  return undefined;
}

/**
 * Lưới an toàn cuối: gợi ý hay lời giảng nào nhắc đúng đáp số của bước này (hoặc số trung gian trùng một đáp số còn giấu)
 * thì thay bằng lời không có số.
 */
function guard(b: Bld, problem: string): void {
  const quoted = new Set(b.nums.filter((n) => "quote" in n).map((n) => n.id));
  const inProblem = (v: Q) => [...problem.matchAll(/\d+(?:[ .]\d{3})*(?:,\d+)?/g)].some((m) => Number(m[0].replace(/[ .]/g, "").replace(",", ".")) === v.n / v.d);
  const answers = b.steps.map((s) => (s.ask?.kind === "number" ? b.v(s.ask.answer) : undefined));
  b.steps.forEach((s, i) => {
    const later = answers.slice(i).filter((v): v is Q => !!v && !inProblem(v));
    const leak = (t: string) => {
      for (const m of t.matchAll(/\{(\w+)(?:\.u)?\}/g)) if (!quoted.has(m[1]) && later.some((v) => eq(v, b.v(m[1])))) return true;
      // Số đã nằm trong câu hỏi của bước là số hạng đem tính, nhắc lại không lộ gì.
      const operands = new Set(s.ask?.kind === "number" ? (s.ask.prompt.replace(/\{[^}]*\}/g, " ").match(/\d+(?:,\d+)?/g) ?? []) : []);
      return [...t.replace(/\{[^}]*\}/g, " ").matchAll(/\d+(?:,\d+)?/g)].some((m) => !operands.has(m[0]) && later.some((v) => Number(m[0].replace(",", ".")) === v.n / v.d));
    };
    // Lời thay thế vẫn nói đúng phép và đúng số của bước: chỉ nhắc lại các số đã có trong câu hỏi.
    const prompt = s.ask?.prompt ?? s.title;
    const expr = prompt.replace(/ ?= ?\?$/, "").replace(/\?$/, "");
    const how = / \+ /.test(expr) ? "gộp từng phần nhỏ lại" : / − /.test(expr) ? "bớt dần từng ít một" : / × /.test(expr) ? "cộng lặp lại cho đủ số lần" : / : /.test(expr) ? "nhân thử để tìm số vừa khít" : "đối chiếu với hình đang sáng";
    const safe = (t: string, fallback: string) => (leak(t) ? fallback : t);
    if (s.ask) s.ask.hints = [safe(s.ask.hints[0], `Con đọc kĩ: ${expr}. Phép này bảo mình làm gì?`), safe(s.ask.hints[1], `Với ${expr}, con ${how}.`)];
    s.help.again = safe(s.help.again, `Mình đang làm ${expr}, tức là ${how}.`);
    if (s.help.split?.some((m) => leak(m.say) || leak(m.write ?? ""))) s.help.split = [{ say: "Đọc từng số trong câu hỏi.", write: expr.length < 40 ? expr : s.title }, { say: `Rồi ${how}.` }];
    if (s.help.example?.some((m) => leak(m.say) || leak(m.write ?? ""))) delete s.help.example;
  });
}
