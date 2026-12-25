// "Tính cùng Lạc" (docs/36): đề Toán máy chưa hiểu thì bé tự chọn số và phép tính, máy chỉ kiểm PHÉP TÍNH.
// Thuần logic. Không chỗ nào ở đây được khẳng định đáp số đúng: máy không biết đề hỏi gì.
import { type Q, add, cmp, div, fmt, isInt, mul, parseQ, q, sub } from "./num.ts";

/** Chép nguyên câu của lib/tutor/open.ts (không import: màn hình không được mang bộ giải theo). Test giữ hai bản khớp nhau. */
export const MATHS_STUCK = "Đề này mình chưa chắc cách giải nên mình không đoán. Con nghĩ cần phép tính nào? Con gõ phép tính đó, ví dụ 12 × 3, mình làm từng bước cùng con.";

export const OPS = ["+", "−", "×", ":"] as const;
export type Op = (typeof OPS)[number];
export const OP_NAMES: Record<Op, string> = { "+": "Gộp lại", "−": "Bớt đi", "×": "Lặp nhiều lần", ":": "Chia đều" };

export type Num = Val & { id: string; start: number; end: number };

/** "1.500" và "1 500" là một nghìn năm trăm; "0,6"; "3/4"; "52,5%" lấy 52,5; "4A" là tên lớp, không phải số. */
export const readNum = (raw: string): Q | null => {
  const s = raw.trim().replace(/%$/, "");
  return parseQ(/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s) ? s.replace(/\./g, "") : s);
};
export function numbersIn(text: string): Num[] {
  const out: Num[] = [];
  const re = /(?<![\p{L}\d.,/])(\d+\s*\/\s*\d+|\d{1,3}(?:[ \u00a0.]\d{3})+(?:,\d+)?(?!\d)|\d+(?:[.,]\d+)?)%?(?!\d|\p{Lu})/gu;
  for (const m of text.matchAll(re)) {
    const v = readNum(m[0]);
    if (v) out.push({ id: `n${out.length}`, start: m.index, end: m.index + m[0].length, ...val(v, m[0]) });
  }
  return out;
}

/** Các câu đang hỏi: có "Hỏi", "Tính", "Tìm" hoặc dấu hỏi. Trả về đoạn [đầu, cuối). */
export function questionSpans(text: string): [number, number][] {
  const out: [number, number][] = [];
  for (const m of text.matchAll(/(?:[^.?!\n]|[.](?=\d))+[.?!]*/g)) {
    const s = m[0], lead = s.length - s.trimStart().length;
    if (/\?|(?<![\p{L}])(hỏi|tính|tìm)(?![\p{L}])/iu.test(s)) out.push([m.index + lead, m.index + s.trimEnd().length]);
  }
  return out;
}

/** Một số trên vở: giá trị chính xác và cách viết bé đang thấy (bé dùng phân số thì giữ phân số). */
export type Val = { v: Q; s: string };
export const val = (v: Q, like = ""): Val => ({ v, s: fmt(v, like.includes("/") ? "fraction" : "decimal") });

export type Line = { a: Val; op: Op; b: Val; result: Val; rest?: Val; written: string };
export type Pad = { lines: Line[]; a?: Val; op?: Op; b?: Val; wrong: number };
export const EMPTY: Pad = { lines: [], wrong: 0 };

export const ready = (p: Pad): boolean => !!(p.a && p.op && p.b);

/** Bé chạm một số: điền vào chỗ trống đầu tiên. Đang chờ kết quả thì không đổi gì. */
export function pickNum(p: Pad, n: Val): Pad {
  if (ready(p)) return p;
  return p.a && p.op ? { ...p, b: n, wrong: 0 } : { ...p, a: n };
}
export const pickOp = (p: Pad, op: Op): Pad => ({ ...p, op, b: undefined, wrong: 0 });

/** Phép tính không làm được ở tiểu học thì nói ngay, không bắt bé gõ kết quả. */
export function blocked(p: Pad): string | null {
  if (!ready(p)) return null;
  if (p.op === ":" && p.b!.v.n === 0) return "Không chia được cho 0. Con chọn lại nhé.";
  if (p.op === "−" && cmp(p.a!.v, p.b!.v) < 0) return "Số bé không trừ được số lớn. Con chọn lại nhé.";
  return null;
}

export const expression = (p: Pad): string => [p.a?.s, p.op, p.b?.s].filter(Boolean).join(" ");

/** Chia số tự nhiên: cho phép ghi "7 dư 2". */
export const canRemain = (p: Pad): boolean => ready(p) && p.op === ":" && isInt(p.a!.v) && isInt(p.b!.v) && p.b!.v.n !== 0;

/** null: chưa đúng. Đọc được thì so chính xác bằng phân số; chia có dư nhận cả thương kèm số dư. */
export function judge(p: Pad, answer: string): Line | null {
  if (!ready(p) || blocked(p)) return null;
  const { a, op, b } = p as Required<Pick<Pad, "a" | "op" | "b">>;
  try {
    const result = { "+": add, "−": sub, "×": mul, ":": div }[op](a.v, b.v);
    const rem = /^\s*(\d[\d ]*?)\s*(?:\(\s*)?dư\s*(\d+)\s*\)?\s*$/u.exec(answer);
    if (rem) {
      if (!canRemain(p)) return null;
      const whole = Math.floor(a.v.n / b.v.n), rest = a.v.n - whole * b.v.n;
      if (Number(rem[1].replace(/ /g, "")) !== whole || Number(rem[2]) !== rest) return null;
      return { a, op, b, result: val(q(whole)), ...(rest ? { rest: val(q(rest)) } : {}), written: `${val(q(whole)).s} dư ${val(q(rest)).s}` };
    }
    const got = readNum(answer);
    if (!got || got.n !== result.n || got.d !== result.d) return null;
    const r = val(result, answer);
    return { a, op, b, result: r, written: r.s };
  } catch { return null; } // số quá lớn
}

export const lineText = (l: Line): string => `${l.a.s} ${l.op} ${l.b.s} = ${l.written}`;

/** Xóa dòng đang viết dở; không có thì xóa dòng cuối. */
export function removeLast(p: Pad): Pad {
  return p.a || p.op ? { lines: p.lines, wrong: 0 } : { lines: p.lines.slice(0, -1), wrong: 0 };
}
export const accept = (p: Pad, l: Line): Pad => ({ lines: [...p.lines, l], wrong: 0 });

export const INTRO = "Đề này mình chưa chắc cách giải nên mình không đoán. Con chọn số và phép tính, mình kiểm phép tính cùng con.";
export const AGAIN = "Con tính lại nhé.";
/** Lời khi bé chốt đáp số: đọc lại câu hỏi và kết quả bé chọn, nói đúng mức. */
export function finish(text: string, p: Pad): string[] {
  const last = p.lines[p.lines.length - 1];
  if (!last) return [];
  const asked = questionSpans(text).map(([a, b]) => text.slice(a, b)).join(" ");
  return [...(asked ? [`Câu hỏi của đề: ${asked}`] : []), `Con chọn: ${last.written}.`, "Các phép tính con làm đều đúng. Còn cách chọn phép tính thì mình chưa chắc, con đọc lại câu hỏi xem có khớp không nhé."];
}
/** "Chưa biết bắt đầu từ đâu": mỗi lần một câu, không gợi ý phép nào. */
export const GUIDE = ["Đề hỏi cái gì? Con đọc câu tô màu.", "Để biết điều đó, con cần biết thêm số nào?", "Hai số này gộp lại, bớt đi, lặp lại nhiều lần, hay chia đều?"] as const;
