// Dựng Lesson cho hai bộ giải hình và đo lường: gom số, bước và hình cho gọn.
import { calc as evalCalc, eq, fmt, parseQ, type Q } from "../num.ts";
import type { Ask, Board, BoardCue, Lesson, Mini, Num, Step } from "../contract.ts";
import { raw, type Qty } from "./c-text.ts";

export class Build {
  nums: Num[] = [];
  boards: Board[] = [];
  steps: Step[] = [];
  private val = new Map<string, Q>();

  /** Số trích từ đề. */
  given(id: string, x: Qty, unit?: string): string {
    this.nums.push({ id, quote: x.raw, value: raw(x.v), ...style(x.raw), ...(unit ? { unit } : {}) });
    this.val.set(id, x.v);
    return id;
  }
  /** Hằng số được phép (3,14). */
  constant(id: string, quote: string, value: string): string {
    this.nums.push({ id, quote, value });
    this.val.set(id, parseQ(value)!);
    return id;
  }
  /** Số code tính. */
  calc(id: string, expr: string, unit?: string, as?: Num["as"]): string {
    this.nums.push({ id, calc: expr, ...(unit ? { unit } : {}), ...(as ? { as } : {}) });
    this.val.set(id, evalCalc(expr, (k) => this.val.get(k)));
    return id;
  }
  v(id: string): Q { return this.val.get(id)!; }
  /** Chữ của một số, chỉ dùng cho alt, twin và ví dụ, không dùng cho số còn giấu. */
  s(id: string): string { return fmt(this.v(id)); }
  has(id: string): boolean { return this.val.has(id); }

  board(b: Board): void { this.boards.push(b); }
  step(title: string, say: string, rest: Omit<Step, "id" | "title" | "say">): void {
    // Số đẹp có khi làm "lỗi hay gặp" trùng đáp số (6 × 3 = 18 = chu vi): bỏ lỗi đó, không chấm nhầm.
    const a = rest.ask;
    if (a?.kind === "number" && a.traps) a.traps = a.traps.filter((t) => !eq(evalCalc(t.calc, (k) => this.val.get(k)), this.val.get(a.answer)!));
    this.steps.push({ id: `s${this.steps.length + 1}`, title, say, ...rest });
  }

  /** Bước nào trả lời xong mà hình không đổi thì ghi kết quả vào "sổ": bé luôn thấy mình vừa làm được gì. */
  private ledger(): void {
    const rows: { id: string; cells: string[] }[] = [];
    const key = (c?: BoardCue) => (c ? JSON.stringify(c) : "");
    let last = "";
    for (const s of this.steps) {
      const a = s.ask;
      if (a && !(s.after?.board ? key(s.after.board) !== key(s.board) : s.board && key(s.board) !== last)) {
        const id = `g${rows.length + 1}`;
        const got = s.after?.write ?? (a.kind === "choice" ? a.options.find((o) => o.id === a.answer)!.label : a.kind === "number" ? `{${a.answer}}` : s.title);
        rows.push({ id, cells: [s.title, got] });
        s.after = { ...s.after, board: { use: "so", reveal: ["head", ...rows.map((r) => r.id)], focus: [id] } };
      }
      last = key(s.after?.board) || key(s.board) || last;
    }
    if (rows.length) this.boards.push({ id: "so", kind: "table", cols: ["Bước", "Ghi được"], rows, alt: "Sổ ghi các kết quả đã tìm được." });
  }

  lesson(o: { kind: string; title: string; problem: string; given: string[]; wants: string; recap: string; twin?: string }): Lesson {
    // "Ví dụ khác" viết số cụ thể: ví dụ nào tình cờ nói ra một đáp số còn giấu thì bỏ.
    const givens = this.nums.flatMap((n) => ("value" in n ? [this.v(n.id)] : []));
    this.steps.forEach((s, i) => {
      const hidden = this.steps.slice(i).flatMap((x) => (x.ask?.kind === "number" ? [this.v(x.ask.answer)] : [])).filter((v) => !givens.some((g) => eq(g, v)));
      const said = (s.help.example ?? []).flatMap((m) => `${m.say} ${m.write ?? ""}`.match(/\d{1,3}(?: \d{3})+|\d+(?:,\d+)?/g) ?? []);
      if (said.some((t) => hidden.some((h) => eq(h, parseQ(t)!)))) delete s.help.example;
    });
    this.ledger();
    this.steps.forEach(speakable);
    return { v: 1, source: "solver", subject: "toan", ...o, nums: this.nums, boards: this.boards, steps: this.steps };
  }
}
/** Chữ được đọc to thì không để ký hiệu phép tính: viết thành lời. Dòng viết vào vở (`write`) giữ nguyên. */
const SPOKEN: [RegExp, string][] = [[/ × /g, " nhân "], [/ \+ /g, " cộng "], [/ − /g, " trừ "], [/ : /g, " chia "], [/ = /g, " bằng "], [/°/g, " độ"]];
const aloud = (t: string) => SPOKEN.reduce((s, [re, w]) => s.replace(re, w), t);
function speakable(s: Step): void {
  s.say = aloud(s.say);
  if (s.after?.say) s.after.say = aloud(s.after.say);
  if (s.ask) {
    s.ask.hints = [aloud(s.ask.hints[0]), aloud(s.ask.hints[1])];
    if (s.ask.kind === "number") for (const t of s.ask.traps ?? []) t.say = aloud(t.say);
    if (s.ask.kind === "choice") for (const o of s.ask.options) if (o.say) o.say = aloud(o.say);
  }
  s.help.again = aloud(s.help.again);
  for (const m of [...(s.help.split ?? []), ...(s.help.example ?? [])]) m.say = aloud(m.say);
  if (s.help.draw) s.help.draw.say = aloud(s.help.draw.say);
}
const style = (s: string): { as?: "fraction" | "mixed" } => (s.includes("/") ? { as: /\d \d+ ?\//.test(s) ? "mixed" : "fraction" } : {});

export const num = (prompt: string, answer: string, h1: string, h2: string, traps: [string, string][] = []): Ask =>
  ({ kind: "number", prompt, answer, hints: [h1, h2], ...(traps.length ? { traps: traps.map(([calc, say]) => ({ calc, say })) } : {}) });

/** Lựa chọn đúng viết đầu tiên; thứ tự hiện ra xoay theo độ dài đề để không phải lúc nào cũng là ô đầu. */
export function choice(prompt: string, right: string, wrong: [string, string][], h1: string, h2: string, seed: number): Ask {
  const options: { id: string; label: string; say?: string }[] = wrong.map(([label, say], i) => ({ id: `w${i + 1}`, label, say }));
  options.splice(seed % (options.length + 1), 0, { id: "ok", label: right });
  return { kind: "choice", prompt, options, answer: "ok", hints: [h1, h2] };
}
export const tap = (prompt: string, use: string, targets: string[], answer: string[], h1: string, h2: string): Ask =>
  ({ kind: "tap", prompt, use, targets, answer, hints: [h1, h2] });

export const cue = (use: string, reveal?: string[], focus?: string[]): BoardCue => ({ use, ...(reveal ? { reveal } : {}), ...(focus ? { focus } : {}) });

export function help(again: string, split: Mini[], example: Mini[], draw?: { say: string; board: BoardCue }): Step["help"] {
  return { again, split, example, ...(draw ? { draw } : {}) };
}
export const mini = (say: string, write?: string): Mini => ({ say, ...(write ? { write } : {}) });

/** Cặp số nhỏ cho "Ví dụ khác": tránh mọi số có trong bài để ví dụ không lộ đáp số. */
export function examplePair(b: Build, f: (x: number, y: number) => number[]): [number, number] {
  const used = new Set(b.nums.map((n) => ("value" in n ? parseQ(n.value) : b.v(n.id))).map((v) => v!.n / v!.d));
  const pairs: [number, number][] = [[4, 3], [5, 2], [6, 4], [7, 3], [9, 5], [8, 6], [11, 7], [13, 9], [14, 11], [17, 12], [19, 15], [23, 16], [31, 27]];
  return pairs.find(([x, y]) => [x, y, ...f(x, y)].every((v) => !used.has(v))) ?? [37, 29];
}
