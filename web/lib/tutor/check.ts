// Cổng kiểm bài (docs/36 mục 7): bài nào không qua thì bỏ, bất kể do bộ giải, người soạn hay AI. Thuần, không phụ thuộc ngoài.
import type { Board, BoardCue, Lesson, Num } from "./contract.ts";
import { type Q, add, calc, cmp, eq, isInt, mul, parseQ, q, toNumber } from "./num.ts";
import { vnNumber } from "../talk.ts";

// ---- Số -----------------------------------------------------------------------------------------------------------------

/** Giá trị mọi mã số. Số tính chỉ được dùng mã đứng trước nó (nên không thể vòng). Mã hỏng thì không có trong kết quả. */
export function values(l: Lesson): Map<string, Q> {
  const out = new Map<string, Q>();
  for (const n of l.nums) {
    try {
      const v = "calc" in n ? calc(n.calc, (id) => out.get(id)) : parseQ(n.value);
      if (v) out.set(n.id, v);
    } catch { /* checkLesson báo */ }
  }
  return out;
}

export const PLACEHOLDER = /\{([^{}]*)\}/g;
/** Các mã số được nhắc trong một đoạn chữ. */
export const refsIn = (s: string | undefined): string[] => [...(s ?? "").matchAll(PLACEHOLDER)].map((m) => m[1].replace(/\.u$/, ""));
export const calcRefs = (expr: string): string[] => expr.match(/[a-zA-Z_][a-zA-Z0-9_]*/g) ?? [];

// ---- Đặt tính -----------------------------------------------------------------------------------------------------------

export type Column = {
  a: string; b: string; r: string[]; carry: string[]; p: string[]; q: string[]; m: { s: string; end: number }[];
  comma: { a: number; b: number; r: number };
  /** Giá trị kết quả: tổng, hiệu, tích, hoặc thương viết ra (chưa tính số dư). */
  result: Q;
  partials: Q[];
};
const places = (v: Q): number => { for (let k = 0, s = 1; k <= 3; k++, s *= 10) if ((v.n * s) % v.d === 0) return k; return -1; };
const scaled = (v: Q, k: number): number => (v.n * 10 ** k) / v.d;
const dec = (digits: number, k: number): string => { const s = String(digits).padStart(k + 1, "0"); return k ? `${s.slice(0, -k)},${s.slice(-k)}` : s; };
const low = (n: number, width: number): string[] => [...String(n).padStart(width, "0")].reverse();

/**
 * Tính mọi chữ số của một phép đặt tính; không đặt tính được thì null.
 * carry[i]: số nhớ (hoặc số mượn) sinh ra ở cột i tính từ phải, "" là không có. Phép chia: `rest` = có dùng phần tử "rest" → chia có dư.
 */
export function column(op: "+" | "−" | "×" | ":", a: Q, b: Q, rest = false): Column | null {
  const ka = places(a), kb = places(b);
  if (ka < 0 || kb < 0 || a.n < 0 || b.n < 0 || toNumber(a) > 1e9 || toNumber(b) > 1e9) return null;
  const base = { r: [] as string[], carry: [] as string[], p: [] as string[], q: [] as string[], m: [] as Column["m"], partials: [] as Q[] };
  if (op === "+" || op === "−") {
    if (op === "−" && cmp(a, b) < 0) return null;
    const k = Math.max(ka, kb), A = scaled(a, k), B = scaled(b, k), R = op === "+" ? A + B : A - B;
    const r = low(R, k + 1), x = low(A, r.length), y = low(B, r.length);
    let c = 0;
    const carry = r.map((_, i) => {
      c = op === "+" ? Math.floor((+x[i] + +y[i] + c) / 10) : +(+x[i] - +y[i] - c < 0);
      return c ? String(c) : "";
    });
    return { ...base, a: dec(A, k), b: dec(B, k), r, carry, comma: { a: k, b: k, r: k }, result: q(R, 10 ** k) };
  }
  if (op === "×") {
    const A = scaled(a, ka), B = scaled(b, kb), R = A * B, k = ka + kb;
    if (!Number.isSafeInteger(R)) return null;
    const bd = low(B, 1), parts = bd.map((d) => A * +d);
    const r = low(R, k + 1);
    let carry: string[] = [];
    if (bd.length === 1) {
      let c = 0;
      carry = low(A, r.length).map((d) => { c = Math.floor((+d * B + c) / 10); return c ? String(c) : ""; });
    } else {
      let c = 0;
      const cols = parts.map((v, i) => low(v * 10 ** i, r.length));
      carry = r.map((_, i) => { c = Math.floor((cols.reduce((s, x) => s + +(x[i] ?? 0), c)) / 10); return c ? String(c) : ""; });
    }
    const many = bd.length > 1;
    return { ...base, a: dec(A, ka), b: dec(B, kb), r, carry, p: many ? parts.map(String) : [], partials: many ? parts.map((v) => q(v, 10 ** k)) : [], comma: { a: ka, b: kb, r: k }, result: q(R, 10 ** k) };
  }
  // Chia: số chia phải là số tự nhiên (sách dạy bỏ dấu phẩy ở số chia trước khi đặt tính).
  if (b.n === 0 || kb !== 0) return null;
  const digits = String(scaled(a, ka)).padStart(ka + 1, "0").split("").map(Number), B = b.n, intLen = digits.length - ka;
  // Thương thập phân hữu hạn trong 3 chữ số thì chia tiếp, trừ khi bài nói tới "rest" (chia có dư).
  const exact = !rest && places(q(a.n, a.d * b.n)) >= 0;
  let i = 0, cur = digits[0];
  while (cur < B && i < intLen - 1) cur = cur * 10 + digits[++i];
  const qs: string[] = [], m: Column["m"] = [];
  let after = 0;
  for (;;) {
    if (i >= intLen) after++;
    qs.push(String(Math.floor(cur / B)));
    const left = cur % B;
    const more = i < digits.length - 1 || (exact && left !== 0);
    if (!more) { m.push({ s: String(left), end: i }); break; }
    i++;
    cur = left * 10 + (digits[i] ?? 0);
    m.push({ s: String(cur), end: i });
    if (qs.length > 14) return null;
  }
  return { ...base, a: dec(scaled(a, ka), ka), b: String(B), q: qs, m, comma: { a: ka, b: 0, r: after }, result: q(Number(qs.join("")), 10 ** after) };
}

/** Phép chia có dùng "rest" ở đâu đó trong bài → tính theo chia có dư. */
export function wantsRest(l: Lesson, boardId: string): boolean {
  return l.steps.some((s) => [s.board, s.after?.board, s.help.draw?.board].some((c) => c?.use === boardId && [...(c.reveal ?? []), ...(c.focus ?? []), ...(c.zoom ?? [])].includes("rest")) || (s.ask?.kind === "tap" && s.ask.use === boardId && s.ask.targets.includes("rest")));
}

// ---- Phần tử của hình ---------------------------------------------------------------------------------------------------

const SHAPE_IDS = ["outline", "names", "a", "b", "c", "h", "m", "n", "r", "d", "deg", "a2", "b2", "right", "grid", "row", "inside", "around", "copy", "cut", "mid", "rsq"];
const SOLID_IDS = ["outline", "a", "b", "c", "base", "sides", "layer", "net"];

/** Các mã phần tử hợp lệ của một hình (theo chú thích trong contract.ts). */
export function elementIds(board: Board, nums: Map<string, Q>): Set<string> {
  const out: string[] = [];
  switch (board.kind) {
    case "bars": for (const r of board.rows) out.push(r.id, ...r.segs.map((s) => s.id)); out.push(...(board.braces ?? []).map((b) => b.id)); break;
    case "column": {
      out.push("a", "b", "line");
      const a = nums.get(board.a), b = nums.get(board.b);
      const c = a && b ? column(board.op, a, b) : null;
      if (!c) break;
      out.push(...c.r.map((_, i) => `r${i}`), ...c.carry.map((_, i) => `carry${i}`), ...c.p.map((_, i) => `p${i}`), ...c.q.map((_, i) => `q${i}`), ...c.m.map((_, i) => `m${i}`));
      if (board.op === ":") out.push("rest");
      break;
    }
    case "fraction": out.push("sign", ...board.items.map((i) => i.id)); break;
    case "line": out.push("axis", ...(board.marks ?? []).map((m) => m.id), ...(board.jumps ?? []).map((j) => j.id)); break;
    case "places": out.push("head"); for (const r of board.rows) out.push(r.id, ...r.cells.map((_, i) => `${r.id}.${i}`)); break;
    case "shape": out.push(...SHAPE_IDS); break;
    case "solid": out.push(...SOLID_IDS); break;
    case "chart": out.push("axis", ...board.data.map((d) => d.id)); break;
    case "clock": out.push(...board.times.map((t) => t.id)); break;
    case "items": out.push(...board.groups.map((g) => g.id)); break;
    case "sentence": out.push("text", ...board.spans.map((s) => s.id)); break;
    case "flow": out.push(...board.nodes.map((n) => n.id)); break;
    case "table": out.push("head", ...board.rows.map((r) => r.id)); break;
  }
  return new Set(out);
}

/** Hiện một phần tử gom (hàng) thì các phần tử con cũng đã hiện. */
export function expand(board: Board, ids: Iterable<string>): Set<string> {
  const out = new Set(ids);
  if (board.kind === "bars") for (const r of board.rows) if (out.has(r.id)) r.segs.forEach((s) => out.add(s.id));
  if (board.kind === "places") for (const r of board.rows) if (out.has(r.id)) r.cells.forEach((_, i) => out.add(`${r.id}.${i}`));
  return out;
}

/** Mọi đoạn chữ và mã số của một hình. */
export function boardTexts(b: Board): { texts: (string | undefined)[]; refs: (string | undefined)[] } {
  const texts: (string | undefined)[] = [b.alt], refs: (string | undefined)[] = [];
  switch (b.kind) {
    case "bars": for (const r of b.rows) { texts.push(r.label); for (const s of r.segs) { texts.push(s.tag); refs.push(s.size, s.ticks); } } texts.push(...(b.braces ?? []).map((x) => x.tag)); break;
    case "column": refs.push(b.a, b.b); break;
    case "fraction": for (const i of b.items) { texts.push(i.label); refs.push(i.num, i.den); } break;
    case "line": refs.push(b.from, b.to, b.tick); for (const m of b.marks ?? []) { texts.push(m.label); refs.push(m.at); } for (const j of b.jumps ?? []) { texts.push(j.label); refs.push(j.from, j.to); } break;
    case "places": texts.push(...b.cols); for (const r of b.rows) texts.push(r.label, ...r.cells); break;
    case "shape": refs.push(...Object.values(b.dims)); break;
    case "solid": refs.push(b.dims.a, b.dims.b, b.dims.c); break;
    case "chart": for (const d of b.data) { texts.push(d.label); refs.push(d.value); } break;
    case "clock": for (const t of b.times) { texts.push(t.label); refs.push(t.h, t.m); } break;
    case "items": for (const g of b.groups) { texts.push(g.label); refs.push(g.count, g.crossed); } break;
    case "sentence": break;
    case "flow": break;
    case "table": texts.push(...b.cols); for (const r of b.rows) texts.push(...r.cells); break;
  }
  return { texts, refs };
}

// ---- Kiểm bài -----------------------------------------------------------------------------------------------------------

const ID = /^[a-z][a-z0-9_]*$/;
const CONSTANTS = ["3,14", "60", "100", "24", "7", "12"].map((s) => parseQ(s)!);
// Số viết thẳng được phép ngoài số của đề: số đếm nhỏ, góc, và hằng số đổi đơn vị.
const METHOD = new Set(["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "12", "24", "60", "90", "100", "180", "360", "1000", "10000", "1000000", "3,14"].map((s) => key(parseQ(s)!)));
function key(v: Q) { return `${v.n}/${v.d}`; }
const NUMBER = /\d{1,3}(?:[ \u00a0\u202f]\d{3})+(?:,\d+)?|\d+(?:\.\d{3})+(?!\d)|\d+(?:[.,]\d+)?(?:\s?\/\s?\d+)?/g;
/** Các cách đọc một số viết trong chữ ("1.000" có thể là một nghìn). */
function readings(tok: string): Q[] {
  const out = [parseQ(tok)];
  if (/^\d{1,3}(\.\d{3})+$/.test(tok)) out.push(parseQ(tok.replace(/\./g, "")));
  return out.filter((v): v is Q => !!v);
}
const norm = (s: string) => s.normalize("NFC").replace(/\s+/g, " ").trim();

/** Đoạn trích có đúng là con số này không (chữ số hoặc số viết bằng chữ). */
function quoteHas(quote: string, v: Q): boolean {
  const low = norm(quote).toLocaleLowerCase("vi");
  for (const t of low.match(NUMBER) ?? []) if (readings(t).some((x) => eq(x, v))) return true;
  const mixed = /(\d+) (\d+)\s*\/\s*(\d+)/.exec(low);
  if (mixed) { const x = parseQ(mixed[0]); if (x && eq(x, v)) return true; }
  const words = low.replace(/[.,;:!?()]/g, " ").split(/\s+/).filter(Boolean);
  for (let i = 0; i < words.length; i++) for (let j = i + 1; j <= words.length; j++) {
    const run = words.slice(i, j).join(" ");
    const n = vnNumber(run);
    if (n !== null && eq(q(n), v)) return true;
    const frac = /^(.+) phần (.+)$/.exec(run);
    if (frac) { const a = vnNumber(frac[1]), b = vnNumber(frac[2]); if (a !== null && b && eq(q(a, b), v)) return true; }
  }
  const special: [RegExp, Q[]][] = [
    [/đôi/, [q(2)]], [/nửa|rưỡi|rưởi/, [q(1, 2), q(2), q(3, 2)]], [/chục/, [q(10)]], [/tá(?!\p{L})/u, [q(12)]],
  ];
  return special.some(([re, vs]) => re.test(low) && vs.some((x) => eq(x, v)));
}

const sentences = (s: string) => s.split(/(?<=[.!?…])\s+/).filter((x) => /[\p{L}\p{N}{]/u.test(x)).length;
const syllables = (s: string) => s.split(/\s+/).filter((x) => /[\p{L}\p{N}{]/u.test(x)).length;

export function checkLesson(l: Lesson): string[] {
  const bad: string[] = [];
  const fail = (s: string) => { bad.push(s); };
  try { run(l, fail); } catch (e) { fail(`bài sai cấu trúc: ${e instanceof Error ? e.message : "?"}`); }
  return bad;
}

function run(l: Lesson, fail: (s: string) => void) {
  const ids = (what: string, list: string[]) => {
    const seen = new Set<string>();
    for (const id of list) {
      if (!ID.test(id)) fail(`${what}: mã "${id}" không hợp lệ`);
      if (seen.has(id)) fail(`${what}: mã "${id}" bị trùng`);
      seen.add(id);
    }
  };
  if (l.v !== 1) fail("v phải là 1");
  if (!norm(l.problem)) fail("thiếu đề");
  if (!l.steps.length) fail("không có bước nào");
  ids("nums", l.nums.map((n) => n.id));
  ids("boards", l.boards.map((b) => b.id));
  ids("steps", l.steps.map((s) => s.id));

  // Số: trích phải đúng đề, phép tính phải ra được.
  const vals = values(l), problem = norm(l.problem), numById = new Map<string, Num>(l.nums.map((n) => [n.id, n]));
  const given: Q[] = [];
  for (const n of l.nums) {
    const v = vals.get(n.id);
    if (!v) { fail(`số ${n.id}: không tính được`); continue; }
    if ("calc" in n) continue;
    given.push(v);
    if (CONSTANTS.some((c) => eq(c, v))) continue;
    if (!norm(n.quote) || !problem.includes(norm(n.quote))) fail(`số ${n.id}: "${n.quote}" không có trong đề`);
    else if (!quoteHas(n.quote, v)) fail(`số ${n.id}: "${n.quote}" không phải là ${n.value}`);
  }
  for (const t of problem.match(NUMBER) ?? []) given.push(...readings(t));
  const isGiven = (v: Q) => given.some((g) => eq(g, v));
  const need = (ref: string, where: string): Q | undefined => { const v = vals.get(ref); if (!v) fail(`${where}: không có số "${ref}"`); return v; };

  const holders = (s: string | undefined, where: string) => {
    if (s === undefined) return;
    for (const r of refsIn(s)) if (!vals.has(r)) fail(`${where}: chỗ điền {${r}} không có số`);
    for (const m of s.matchAll(PLACEHOLDER)) if (m[1].endsWith(".u") && !numById.get(m[1].slice(0, -2))?.unit) fail(`${where}: {${m[1]}} không có đơn vị`);
    if (/[{}]/.test(s.replace(PLACEHOLDER, ""))) fail(`${where}: ngoặc nhọn hỏng`);
  };

  // Đáp số còn giấu ở bước i: đáp của mọi câu hỏi từ bước i trở đi.
  const asked = l.steps.map((s) => (s.ask?.kind === "number" ? vals.get(s.ask.answer) : undefined));
  const hiddenFrom = (i: number) => asked.slice(i).filter((v): v is Q => !!v && !isGiven(v));
  const RESULT = /(=|bằng|được|là|ra)\s*$/u;
  /** Số viết thẳng: không được là đáp số còn giấu; bài Toán thì phải truy được nguồn. */
  const literals = (s: string | undefined, hidden: Q[], where: string, example = false) => {
    if (s === undefined) return;
    const plain = s.replace(PLACEHOLDER, " ");
    for (const m of plain.matchAll(NUMBER)) {
      const vs = readings(m[0]);
      if (!vs.length || vs.some(isGiven)) continue;
      const small = vs.some((v) => METHOD.has(key(v)));
      const asResult = RESULT.test(plain.slice(0, m.index));
      if (vs.some((v) => hidden.some((h) => eq(h, v))) && (asResult || (!small && !example))) { fail(`${where}: lộ đáp số ${m[0]}`); continue; }
      if (!small && !example && l.subject === "toan") fail(`${where}: số ${m[0]} không có trong đề`);
    }
  };
  const text = (s: string | undefined, i: number, where: string) => { holders(s, where); literals(s, hiddenFrom(i), where); };
  const speech = (s: string | undefined, i: number, where: string) => {
    if (s === undefined) return;
    text(s, i, where);
    if (!norm(s)) fail(`${where}: lời trống`);
    if (sentences(s) > 2) fail(`${where}: quá 2 câu`);
    if (syllables(s) > 30) fail(`${where}: quá 30 tiếng`);
  };

  if (!norm(l.title) || syllables(l.title) > 6) fail("title: cần 1 đến 6 tiếng");
  text(l.title, 0, "title");
  if ((l.given?.length ?? 0) > 4) fail("given: quá 4 dòng");
  for (const g of l.given ?? []) text(g, 0, "given");
  text(l.wants, 0, "wants");
  if (!norm(l.recap) || syllables(l.recap) > 25) fail("recap: cần 1 đến 25 tiếng");
  holders(l.recap, "recap"); literals(l.recap, [], "recap");

  // Hình.
  const boards = new Map(l.boards.map((b) => [b.id, b]));
  const allHidden = hiddenFrom(0);
  for (const b of l.boards) {
    const where = `hình ${b.id}`;
    const { texts, refs } = boardTexts(b);
    for (const t of texts) { holders(t, where); literals(t, allHidden, where); }
    for (const r of refs) if (r !== undefined) need(r, where);
    const elements = b.kind === "bars" ? [...b.rows.flatMap((r) => [r.id, ...r.segs.map((s) => s.id)]), ...(b.braces ?? []).map((x) => x.id)]
      : b.kind === "fraction" ? b.items.map((x) => x.id) : b.kind === "line" ? [...(b.marks ?? []), ...(b.jumps ?? [])].map((x) => x.id)
      : b.kind === "places" || b.kind === "table" ? b.rows.map((x) => x.id) : b.kind === "chart" ? b.data.map((x) => x.id) : b.kind === "clock" ? b.times.map((x) => x.id)
      : b.kind === "items" ? b.groups.map((x) => x.id) : b.kind === "sentence" ? b.spans.map((x) => x.id) : b.kind === "flow" ? b.nodes.map((x) => x.id) : [];
    ids(where, elements);
    geometry(b, vals, fail);
  }

  // Đầu mút tia số luôn hiện nên không được là số đang hỏi.
  const answers = new Set(l.steps.flatMap((s) => (s.ask?.kind === "number" ? [s.ask.answer] : [])));
  for (const b of l.boards) if (b.kind === "line" && [b.from, b.to, b.tick].some((r) => answers.has(r))) fail(`hình ${b.id}: đầu mút tia số là số đang hỏi`);

  // Bước.
  const shown = new Map<string, Set<string>>();
  const cue = (c: BoardCue | undefined, where: string, into = shown) => {
    if (!c) return;
    const b = boards.get(c.use);
    if (!b) return fail(`${where}: không có hình "${c.use}"`);
    const legal = elementIds(b, vals);
    for (const id of [...(c.reveal ?? []), ...(c.focus ?? []), ...(c.zoom ?? [])]) if (!legal.has(id)) fail(`${where}: hình ${c.use} không có phần "${id}"`);
    const now = expand(b, [...(into.get(c.use) ?? []), ...(c.reveal ?? [])]);
    into.set(c.use, now);
    if (!now.size) fail(`${where}: hình ${c.use} chưa hiện phần nào`);
    for (const id of [...(c.focus ?? []), ...(c.zoom ?? [])]) if (!now.has(id)) fail(`${where}: "${id}" được chiếu trước khi hiện`);
  };

  let silent = 0;
  l.steps.forEach((s, i) => {
    const where = `bước ${s.id}`;
    silent = s.ask ? 0 : silent + 1;
    if (silent > 2) fail(`${where}: quá 2 bước liền không hỏi`);
    if (!norm(s.title) || syllables(s.title) > 6) fail(`${where}: title cần 1 đến 6 tiếng`);
    text(s.title, i, where);
    speech(s.say, i, `${where}.say`);
    text(s.write, i, `${where}.write`);
    cue(s.board, where);
    const a = s.ask;
    if (a) {
      text(a.prompt, i, `${where}.prompt`);
      if (a.hints.length !== 2) fail(`${where}: cần đúng 2 gợi ý`);
      for (const h of a.hints) { text(h, i, `${where}.hint`); if (!norm(h)) fail(`${where}: gợi ý trống`); }
      if (a.kind === "number") {
        const v = need(a.answer, where);
        for (const t of a.traps ?? []) {
          speech(t.say, i, `${where}.trap`);
          try { const w = calc(t.calc, (id) => vals.get(id)); if (v && eq(w, v)) fail(`${where}: lỗi hay gặp trùng đáp số`); }
          catch { fail(`${where}: lỗi hay gặp "${t.calc}" không tính được`); }
        }
      } else if (a.kind === "choice") {
        ids(`${where}.options`, a.options.map((o) => o.id));
        if (a.options.length < 2 || a.options.length > 4) fail(`${where}: cần 2 đến 4 lựa chọn`);
        if (!a.options.some((o) => o.id === a.answer)) fail(`${where}: đáp án không nằm trong lựa chọn`);
        for (const o of a.options) { text(o.label, i + 1, `${where}.option`); if (o.say !== undefined) speech(o.say, i, `${where}.option.say`); }
      } else {
        const b = boards.get(a.use);
        if (!b) fail(`${where}: không có hình "${a.use}"`);
        else {
          const legal = elementIds(b, vals), now = shown.get(a.use) ?? new Set();
          for (const t of a.targets) { if (!legal.has(t)) fail(`${where}: hình ${a.use} không có phần "${t}"`); else if (!now.has(t)) fail(`${where}: "${t}" chưa hiện mà đã bắt chạm`); }
          if (!a.answer.length || new Set(a.answer).size !== a.answer.length || !a.answer.every((t) => a.targets.includes(t))) fail(`${where}: đáp án chạm phải nằm trong targets`);
        }
      }
    }
    if (s.after) {
      if (s.after.say !== undefined) speech(s.after.say, i + 1, `${where}.after.say`);
      text(s.after.write, i + 1, `${where}.after.write`);
      cue(s.after.board, `${where}.after`);
    }
    const h = s.help;
    if (!h?.again) return fail(`${where}: thiếu help.again`);
    speech(h.again, i, `${where}.again`);
    if (h.split && (h.split.length < 2 || h.split.length > 3)) fail(`${where}: split cần 2 đến 3 bước con`);
    for (const m of h.split ?? []) { speech(m.say, i, `${where}.split`); text(m.write, i, `${where}.split`); }
    for (const m of h.example ?? []) {
      holders(m.say, `${where}.example`); holders(m.write, `${where}.example`);
      if (sentences(m.say) > 2 || syllables(m.say) > 30) fail(`${where}.example: lời quá dài`);
      literals(m.say, hiddenFrom(i), `${where}.example`, true); literals(m.write, hiddenFrom(i), `${where}.example`, true);
      if ([...refsIn(m.say), ...refsIn(m.write)].length) fail(`${where}.example: ví dụ không dùng số của đề`);
    }
    if (h.draw) { speech(h.draw.say, i, `${where}.draw`); cue(h.draw.board, `${where}.draw`, new Map(shown)); }
  });
}

/** Hình vẽ được và không vô lý. */
function geometry(b: Board, vals: Map<string, Q>, fail: (s: string) => void) {
  const where = `hình ${b.id}`;
  const v = (ref: string | undefined) => (ref === undefined ? undefined : vals.get(ref));
  const pos = (ref: string | undefined, zero = false) => { const x = v(ref); if (x && (x.n < 0 || (!zero && x.n === 0))) fail(`${where}: số ${ref} phải dương`); };
  const whole = (ref: string | undefined, min: number, max: number) => { const x = v(ref); if (x && (!isInt(x) || x.n < min || x.n > max)) fail(`${where}: số ${ref} phải là số tự nhiên từ ${min} đến ${max}`); };
  if (b.kind === "shape") {
    const d = Object.fromEntries(Object.entries(b.dims).map(([k, r]) => [k, v(r)])) as Partial<Record<string, Q>>;
    Object.values(b.dims).forEach((r) => pos(r));
    const gt = (x?: Q, y?: Q) => !!x && !!y && cmp(x, y) > 0;
    const needs = { rectangle: ["a", "b"], square: ["a"], triangle: ["a", "h"], trapezium: ["a", "b", "h"], parallelogram: ["a", "h"], rhombus: ["m", "n"], circle: [], angle: ["deg"], segment: ["a"] }[b.shape];
    for (const k of needs) if (!(k in b.dims)) fail(`${where}: ${b.shape} thiếu ${k}`);
    if (b.shape === "triangle" && d.a && d.b && d.c && (!gt(add(d.b, d.c), d.a) || !gt(add(d.a, d.c), d.b) || !gt(add(d.a, d.b), d.c))) fail(`${where}: ba cạnh không thành tam giác`);
    if ((b.shape === "triangle" || b.shape === "parallelogram") && (gt(d.h, d.b) || gt(d.h, d.c))) fail(`${where}: chiều cao dài hơn cạnh bên`);
    if (b.shape === "trapezium" && d.a && d.b && !gt(d.a, d.b)) fail(`${where}: đáy lớn phải lớn hơn đáy bé`);
    if (b.shape === "circle") { if (!d.r && !d.d) fail(`${where}: thiếu r hoặc d`); if (d.r && d.d && !eq(d.d, mul(d.r, q(2)))) fail(`${where}: d phải gấp đôi r`); }
    if (b.shape === "angle" && d.deg && cmp(d.deg, q(360)) > 0) fail(`${where}: góc quá 360`);
  }
  if (b.kind === "solid") { [b.dims.a, b.dims.b, b.dims.c].forEach((r) => pos(r)); if (b.shape === "cuboid" && (!b.dims.b || !b.dims.c)) fail(`${where}: hộp cần a, b, c`); }
  if (b.kind === "bars") for (const r of b.rows) for (const s of r.segs) { pos(s.size); whole(s.ticks, 1, 100); }
  if (b.kind === "fraction") for (const i of b.items) { whole(i.num, 0, 100000); whole(i.den, 1, 100000); }
  if (b.kind === "clock") for (const t of b.times) { whole(t.h, 0, 24); whole(t.m, 0, 59); }
  if (b.kind === "items") {
    let total = 0;
    for (const g of b.groups) {
      whole(g.count, 0, 60); whole(g.crossed, 0, 60);
      const c = v(g.count), x = v(g.crossed);
      total += c?.n ?? 0;
      if (c && x && cmp(x, c) > 0) fail(`${where}: gạch nhiều hơn số đang có`);
    }
    if (total > 60) fail(`${where}: quá 60 món`);
  }
  if (b.kind === "chart") b.data.forEach((d) => pos(d.value, true));
  if (b.kind === "line") {
    const from = v(b.from), to = v(b.to);
    if (from && to && cmp(from, to) >= 0) fail(`${where}: from phải nhỏ hơn to`);
    pos(b.tick);
  }
  if (b.kind === "column") {
    const a = v(b.a), c = v(b.b);
    if (a && c && !column(b.op, a, c)) fail(`${where}: không đặt tính được`);
  }
  if (b.kind === "sentence") {
    const used: [number, number][] = [];
    for (const s of b.spans) {
      let at = b.text.indexOf(s.quote);
      while (at >= 0 && used.some(([x, y]) => at < y && at + s.quote.length > x)) at = b.text.indexOf(s.quote, at + 1);
      if (!s.quote || at < 0) fail(`${where}: đoạn "${s.quote}" không có trong câu hoặc chồng nhau`);
      else used.push([at, at + s.quote.length]);
    }
  }
}
