// Phần dùng chung của toán lời văn: đọc câu hỏi, đưa số vào bài, đặt tên, dựng sơ đồ cho từng bước.
import type { BoardCue, SolveResult } from "../contract.ts";
import { div, q, type Q } from "../num.ts";
import { Bld, cap, chain, recapOf, type Stage } from "./b-lesson.ts";
import { type Read } from "./b-read.ts";

export const WRONG: SolveResult = { ask: { say: "Các số trong đề làm ra kết quả không hợp lý. Con xem lại đề giúp mình nhé." } };
export const MEASURE = /^(kg|g|gam|yến|tạ|tấn|m|cm|dm|mm|km|lít|l|ml|đồng|nghìn_đồng|triệu_đồng|giờ|phút|giây|mét|ki-lô-gam|yen|ta|tan|lit|dong|nghin_dong|trieu_dong|gio|phut|giay|met)$/;
export const CLASSIFIER = /^(cái|quả|trái|con|quyển|cuốn|chiếc|cai|qua|trai|quyen|cuon|chiec) /;
export const word1 = (u: string) => u.split(" ")[0] ?? "";

/** Hai danh từ cùng một thứ: trống, giống nhau, hoặc một bên là bản đầy đủ của bên kia. */
export function same(a: string, b: string): boolean {
  if (!a || !b || a === b) return true;
  // "bạn", "học sinh", "người", "em" khi không kèm gì khác là cùng một thứ.
  const PEOPLE = /^(bạn|học sinh|người|em|ban|hoc sinh|nguoi)$/;
  if (PEOPLE.test(a) && PEOPLE.test(b)) return true;
  const x = a.replace(CLASSIFIER, ""), y = b.replace(CLASSIFIER, "");
  if (MEASURE.test(word1(a)) || MEASURE.test(word1(b))) return word1(a) === word1(b) && (a.startsWith(b) || b.startsWith(a));
  return x === y || x.startsWith(`${y} `) || y.startsWith(`${x} `) || a.startsWith(`${b} `) || b.startsWith(`${a} `) || a.endsWith(` ${b}`) || b.endsWith(` ${a}`);
}
/** Danh từ chung cho cả nhóm; null nếu có hai thứ khác nhau mà câu hỏi không gom được. */
export function unitFor(asked: string, givens: string[]): string | null {
  if (asked) return givens.every((g) => same(asked, g)) ? pick(asked, givens) : null;
  const some = givens.filter(Boolean);
  return some.every((g) => same(some[0], g)) ? (some[0] ?? "") : null;
}
/** Ưu tiên danh từ đầy đủ đi ngay sau số ("cái kẹo" hơn "cái"), nhưng không lấy chi tiết thừa khi hỏi chung. */
export function pick(asked: string, givens: string[]): string {
  const full = givens.find((g) => g.startsWith(`${asked} `));
  return full && givens.every((g) => !g || g === full) ? full : asked;
}
export const nice = (u: string) => u.replace(/_/g, " ");

// ---- Câu hỏi --------------------------------------------------------------------------------------------------------

export type Ask = {
  raw: string;
  total: boolean; left: boolean; gap: boolean; times: boolean; rem: boolean; avg: boolean; pct: boolean; each: boolean;
  /** Danh từ đứng sau "bao nhiêu"/"mấy". */
  u: string;
  /** Hỏi số lúc đầu. */
  initial: boolean;
  /** Phần chữ trước và sau chỗ hỏi. */
  pre: string; post: string;
};
export function question(r: Read): Ask | null {
  const t = r.question.replace(r.R("^(?:hỏi|tính|tìm) "), "");
  const has = (src: string) => r.R(`(?<![\\p{L}])(?:${src})(?![\\p{L}])`).test(t);
  // Những ý đổi hẳn bài toán: chưa làm.
  if (has("(?<!trong )mấy giờ") || has("một nửa|gấp đôi|cần thêm|thiếu|sớm|muộn|bao lâu|chu vi|diện tích|vận tốc|quãng đường") || (t.match(r.R("bao nhiêu|mấy")) && t.split(r.R("bao nhiêu|mấy")).length > 3)) return null;
  const m = r.R("^(?<pre>.*?)(?<![\\p{L}])(?:bao nhiêu|mấy)(?![\\p{L}])(?<tail>.*)$").exec(t);
  const tail = m?.groups!.tail.trim() ?? "";
  const um = r.R("^(?<u>(?:(?!(?:và|tất cả|cả|còn|lại|nữa|bằng|so|là|ở|trong|trên)(?![\\p{L}]))[^ #%]+ ?){0,3})(?<post>.*)$").exec(tail);
  return {
    raw: t,
    total: has("cả ngày|cả buổi|cả tuần|cả hai|tất cả|tổng cộng|tổng|cộng lại|cả [^ ]+ (?:ngày|buổi|bạn|lớp|tổ|thùng|đội|người)|cả ba|cả \\p{L}+ và"),
    left: has("còn lại|còn phải|còn"),
    gap: has("hơn|kém"),
    times: has("(?:mấy|bao nhiêu) lần|gấp (?:mấy|bao nhiêu)"),
    rem: has("thừa|dư"),
    avg: has("trung bình"),
    pct: has("phần trăm") || t.includes("%"),
    each: has("mỗi"),
    initial: has("lúc đầu|ban đầu|trước đó|lúc trước"),
    // Đơn vị viết dài trong câu hỏi ("ki-lô-gam", "lít") đưa về cách viết tắt như trong đề.
    u: r.R("^lần(?![\\p{L}])").test(tail) ? "" : (um?.groups!.u ?? "").trim().replace(r.R("^ki[- ]lô[- ]gam"), "kg").replace(r.R("^xăng[- ]ti[- ]mét"), "cm").replace(r.R("^lít(?![\\p{L}])"), "l").replace(r.R("^mét(?![\\p{L}])"), "m"),
    pre: (m?.groups!.pre ?? t).trim(),
    post: (um?.groups!.post ?? "").trim(),
  };
}

export type Ctx = { r: Read; a: Ask; problem: string; b: Bld };
/** Đưa số thứ i của đề vào bài. */
export function given(c: Ctx, id: string, i: number, unit: string): string {
  const t = c.r.tokens[i];
  const u = unit ? nice(unit) : undefined;
  // "12k": trích "12" rồi code nhân một nghìn, để cổng kiểm lần được nguồn.
  if (/k$/i.test(t.raw)) {
    c.b.given(`${id}_k`, t.raw.slice(0, -1), div(t.value, q(1000)));
    return c.b.calc(id, `${id}_k * 1000`, u);
  }
  return c.b.given(id, t.raw, t.value, u, t.frac ? "fraction" : undefined);
}
export const val = (c: Ctx, i: number): Q => c.r.tokens[i].value;
export const plainCount = (t: { frac: boolean; pct: boolean }) => !t.frac && !t.pct;
/** Kết quả hợp lý: không âm; thứ đếm được thì phải nguyên. */
export const sensible = (v: Q, unit: string) => v.n >= 0 && (v.d === 1 || MEASURE.test(word1(unit)));

/** "số bút của Mai", "tuổi của mẹ". */
export function whatOf(c: Ctx, entity: string, unit: string): string {
  const who = entity ? c.r.show(entity) : "";
  const u = nice(unit);
  if (who.startsWith("số ")) return who;
  if (u === "tuổi" || u === "tuoi") return who ? `tuổi của ${who}` : "số tuổi";
  if (!u) return who ? `số của ${who}` : "số cần tìm";
  return who ? `số ${u} của ${who}` : `số ${u}`;
}

export type Row = { label: string; segs: { size: string; tag?: string; dashed?: boolean; ticks?: string }[] };
/** Sơ đồ đoạn thẳng từ các hàng; `drawn`: số hàng hiện ngay từ đầu, hàng sau chỉ hiện khi tính ra. */
export function bars(b: Bld, rows: Row[], brace?: { over: number[]; tag: string }, drawn = rows.length): BoardCue {
  b.boards.push({
    id: "sd", kind: "bars", alt: "Sơ đồ đoạn thẳng của bài toán",
    rows: rows.map((r, i) => ({ id: `h${i}`, label: r.label.slice(0, 40), segs: r.segs.map((s, j) => ({ id: `h${i}_${j}`, ...s })) })),
    ...(brace ? { braces: [{ id: "ng", over: brace.over.map((i) => `h${i}`), tag: brace.tag }] } : {}),
  });
  return { use: "sd", reveal: [...rows.slice(0, drawn).map((_, i) => `h${i}`), ...(brace ? ["ng"] : [])] };
}

export function finish(c: Ctx, o: { kind: string; title: string; stages: Stage[]; rows: Row[]; brace?: { over: number[]; tag: string }; given: string[]; table?: [string, string][]; intro: string; recap?: string; wants: string }): SolveResult {
  const cue = picture(c.b, o.stages, o.rows, o.brace);
  const given = o.given.slice(0, 4);
  chain(c.b, o.stages, { say: o.intro, cue, given, wants: o.wants });
  return c.b.lesson({ kind: o.kind, title: o.title, problem: c.problem, given, wants: o.wants, recap: o.recap ?? recapOf(o.stages) });
}

/** Sơ đồ đi cùng các bước: mỗi bước chiếu đúng đoạn đang dùng, trả lời xong thì đoạn "?" thành số. */
export function picture(b: Bld, stages: Stage[], rows: Row[], brace?: { over: number[]; tag: string }): BoardCue {
  if (brace?.tag === "?") brace.tag = `{${stages[stages.length - 1].out}}`;
  const drawn = rows.length;
  const rowOf = (ref: string) => rows.flatMap((r, i) => (r.segs.some((s) => s.size === ref || s.ticks === ref) ? [i] : []));
  const braced = (ref: string) => !!brace && brace.tag.includes(`{${ref}}`);
  const used: string[][] = [];
  for (const st of stages) {
    let out = rowOf(st.out);
    for (const i of out) for (const s of rows[i].segs) if (s.size === st.out && (!s.tag || s.tag === "?")) s.tag = `{${st.out}}`;
    const v = b.v(st.out);
    if (!out.length && !braced(st.out) && st.row !== false && v.n > 0) {
      rows.push({ label: cap(st.what), segs: [{ size: st.out, tag: `{${st.out}}` }] });
      out = [rows.length - 1];
    }
    const operands = [...new Set((st.terms ?? [st.x, st.y]).flatMap(rowOf))];
    used.push([...operands.map((i) => `h${i}`)]);
    const known = operands.filter((i) => i < drawn || used.length > 1);
    const focus = st.count ? rows.slice(0, Math.min(2, drawn)).map((_, i) => `h${i}`) : known.length ? known.map((i) => `h${i}`) : braced(st.x) || braced(st.y) ? ["ng"] : ["h0"];
    const shown = out.length ? out.map((i) => `h${i}`) : braced(st.out) ? ["ng"] : focus;
    st.cue ??= { use: "sd", focus };
    st.after ??= { use: "sd", ...(shown[0] === "ng" ? {} : { reveal: shown }), focus: shown };
  }
  return bars(b, rows, brace, drawn);
}
export const label = (c: Ctx, e: string, fallback: string) => (e ? cap(c.r.show(e)) : fallback);
/** Tên đứng giữa câu: "lớp 4A", "Mai". */
export const mid = (c: Ctx, e: string, fallback: string) => (e ? c.r.show(e) : fallback);

