import type { BoardView } from "../../lib/tutor/contract.ts";
import { Canvas, type Scene } from "./core.ts";

type Col = Extract<BoardView, { kind: "column" }>;
const CW = 24, RH = 38, F = 28;
const digits = (s: string) => [...s.replace(/[\s\u00a0\u202f]/g, "")].filter((c) => c !== "," && c !== ".");

/** Đặt tính kiểu Việt Nam. `W` chỉ để giữ hình không bị phóng quá to. */
export function columnScene(b: Col, W: number): Scene {
  const c = new Canvas();
  const dig = (ids: string[], x: number, y: number, ch: string, cls = "t num") => c.text(ids, x, y, ch, { size: F, bold: true, cls: ch === "?" ? "t ask" : cls });
  const comma = (ids: string[], x: number, y: number) => c.text(ids, x + CW / 2, y + 3, ",", { size: F - 4, bold: true, cls: "t num" });
  const a = digits(b.a), bb = digits(b.b);
  const da = b.comma?.a ?? 0, db = b.comma?.b ?? 0, dr = b.comma?.r ?? 0;

  if (b.op === ":") {
    // Cột 0 là chữ số trái nhất của số bị chia.
    const X = (col: number) => col * CW + CW / 2;
    a.forEach((ch, i) => dig(["a"], X(i), 0, ch));
    if (da) comma(["a"], X(a.length - da - 1), 0);
    const m = b.m ?? [], q = b.q ?? [];
    // Chia tiếp sang phần thập phân thì cột số dư lấn ra ngoài số bị chia: vạch dọc đứng sau cột xa nhất.
    const cols = Math.max(a.length, ...m.map((x) => x.end + 1));
    const bar = cols * CW + 8, right = bar + 12;
    bb.forEach((ch, i) => dig(["b"], right + i * CW + CW / 2, 0, ch));
    if (db) comma(["b"], right + (bb.length - db - 1) * CW + CW / 2, 0);
    const qRight = right + Math.max(q.length, bb.length, 3) * CW;
    const bottom = RH * Math.max(1.5, m.length + 0.5);
    for (const [p, q2] of [[[bar, -RH / 2], [bar, bottom]], [[bar, RH / 2], [qRight, RH / 2]]] as [number, number][][]) {
      c.line(["line", "a", "b"], "ink rule", p as [number, number], q2 as [number, number], 0.8);
      c.items[c.items.length - 1].own = ["line"];
    }
    q.forEach((s, i) => dig([`q${i}`], right + i * CW + CW / 2, RH + 2, s));
    if (dr && q.length > dr) comma([`q${q.length - dr - 1}`], right + (q.length - dr - 1) * CW + CW / 2, RH + 2);
    // Số dư sau lượt cuối chính là "rest".
    const rest = m.length < q.length ? [...(b.r ?? [])].reverse().join("") : "";
    const rows = m.map((x, i) => ({ s: x.s, end: x.end, ids: i === m.length - 1 && !rest ? [`m${i}`, "rest"] : [`m${i}`] }));
    if (rest) rows.push({ s: rest, end: a.length - 1, ids: ["rest"] });
    rows.forEach((row, i) => {
      const d = digits(row.s), end = Math.max(d.length - 1, Math.min(row.end ?? 0, cols - 1));
      d.forEach((ch, k) => dig(row.ids, X(end - (d.length - 1 - k)), RH * (i + 1) + 2, ch));
    });
    return c.scene(Math.min(W, 300), 18);
  }

  // Cộng, trừ thẳng cột theo dấu phẩy; nhân thì thẳng cột chữ số bên phải như nhân số tự nhiên.
  const mulOp = b.op === "×";
  const r = b.r ?? [], p = b.p ?? [];
  const maxDec = mulOp ? 0 : Math.max(da, db, dr);
  const offA = mulOp ? 0 : maxDec - da, offB = mulOp ? 0 : maxDec - db, offR = mulOp ? 0 : maxDec - dr;
  /** x của cột thứ k tính từ phải. */
  const X = (k: number) => -k * CW - CW / 2;
  const row = (ids: (i: number) => string[], d: string[], off: number, dec: number, y: number) => {
    d.forEach((ch, i) => dig(ids(i), X(off + d.length - 1 - i), y, ch));
    if (dec > 0 && dec < d.length) comma(ids(d.length - 1 - dec), X(off + dec), y);
  };
  row(() => ["a"], a, offA, da, 0);
  row(() => ["b"], bb, offB, db, RH);
  const width = Math.max(a.length + offA, bb.length + offB, r.length + offR, ...p.map((s, i) => i + digits(s).length));
  const left = -width * CW;
  c.text(["b", "a"], left - CW * 0.6, RH / 2, b.op, { size: F, bold: true, cls: "t accent" });
  c.items[c.items.length - 1].own = [];
  const rule = (ids: string[], y: number) => c.line(ids, "ink rule", [left - CW * 1.3, y], [4, y], 0.8);
  rule(["line"], RH * 1.6);
  // carry{i}: số nhớ sinh ra ở hàng thứ i (tính từ phải), viết nhỏ trên đầu hàng bên trái.
  (b.carry ?? []).forEach((s, i) => {
    if (s && s !== "0") c.text([`carry${i}`], X(i + 1) + 2, -RH * 0.82, s, { size: 18, bold: true, cls: "t accent" });
  });
  let y = RH * 2.2;
  if (mulOp && p.length > 1) {
    p.forEach((s, i) => {
      const d = digits(s);
      d.forEach((ch, k) => dig([`p${i}`], X(i + d.length - 1 - k), y, ch));
      y += RH;
    });
    rule(r.map((_, i) => `r${i}`), y - RH * 0.4);
    y += RH * 0.2;
  }
  // r[0] là hàng thấp nhất nên đảo lại khi viết.
  r.forEach((s, i) => dig([`r${i}`], X(offR + i), y, s));
  if (dr > 0 && dr < r.length) comma([`r${dr}`], X(offR + dr), y);
  return c.scene(Math.min(W, 300), 18);
}
