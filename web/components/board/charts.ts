import type { BoardView } from "../../lib/tutor/contract.ts";
import { Canvas, blockWidth, clamp, declutter, fin, packLanes, r1, longestWord, textWidth, wrap, type Pt, type Scene } from "./core.ts";

type Of<K> = Extract<BoardView, { kind: K }>;

/** Số viết kiểu Việt Nam cho vạch chia. */
export function viNum(v: number): string {
  const [w, d] = Math.abs(fin(v)).toFixed(6).replace(/\.?0+$/, "").split(".");
  const g = w.length > 4 ? w.replace(/\B(?=(\d{3})+(?!\d))/g, " ") : w;
  return `${v < 0 ? "−" : ""}${g}${d ? `,${d}` : ""}`;
}

export function lineScene(b: Of<"line">, W: number): Scene {
  const c = new Canvas();
  const from = fin(b.from), span = fin(b.to) - from > 0 ? fin(b.to) - from : 1;
  const total = Math.min(W, 640), AW = total - 60;
  const X = (v: number) => r1(clamp(((v - from) / span) * AW, 0, AW));
  const n = clamp(Math.round(span / (b.tick > 0 ? b.tick : span / 10)), 1, 100000);
  const tick = span / n, px = AW / n;
  const widest = Math.max(textWidth(viNum(from), 16, true), textWidth(viNum(from + span), 16, true), textWidth(viNum(from + tick), 16, true));
  const every = Math.max(1, Math.ceil((widest + 8) / px)), drawEvery = Math.max(1, Math.ceil(5 / px));
  c.line(["axis"], "ink shape", [-14, 0], [AW + 18, 0], 0.6);
  c.poly(["axis"], "ink shape", [[AW + 11, -6], [AW + 19, 0], [AW + 11, 6]], false, 0);
  for (let i = 0; i <= n; i += drawEvery) {
    const x = X(from + i * tick), big = i % every === 0 || i === n;
    c.line(["axis"], "ink rule", [x, big ? -8 : -5], [x, big ? 8 : 5], 0);
  }
  for (let i = 0; i <= n; i += every) {
    // Vạch cuối luôn có số, nên bỏ số đứng quá sát nó.
    if (i !== n && (n - i) * px < widest + 8) continue;
    c.text(["axis"], X(from + i * tick), 22, viNum(from + i * tick), { size: 16, bold: true, cls: "t" });
  }
  if (n % every !== 0) c.text(["axis"], X(from + span), 22, viNum(from + span), { size: 16, bold: true });

  const placed: { a: number; z: number; lane: number }[] = [];
  (b.jumps ?? []).forEach((j, i) => {
    const fv = j.from.v, tv = j.to.v, unknown = fv === null || tv === null;
    const x1 = X(fv ?? (tv === null ? from + span * 0.3 : tv - span * 0.2)), x2 = X(tv ?? (fv === null ? from + span * 0.55 : fv + span * 0.2));
    const a = Math.min(x1, x2), z = Math.max(x1, x2);
    let lane = 0;
    while (placed.some((p) => p.lane === lane && a < p.z - 1 && p.a < z - 1)) lane++;
    placed.push({ a, z, lane });
    const top = 34 + lane * 34, mx = (x1 + x2) / 2;
    c.path([j.id], `jump j${i % 3}${unknown ? " dash" : ""}`, `M${x1} -9Q${mx} ${-9 - top * 2} ${x2} -9`, { x: a, y: -9 - top, w: z - a, h: top });
    const dir = x2 >= x1 ? 1 : -1, ang: Pt = [(x2 - mx) / (Math.hypot(x2 - mx, top * 2) || 1), (top * 2) / (Math.hypot(x2 - mx, top * 2) || 1)];
    const tip: Pt = [x2, -9];
    c.poly([j.id], `jump j${i % 3}`, [[tip[0] - ang[0] * 10 - ang[1] * 6 * dir, tip[1] - ang[1] * 10 + ang[0] * 6 * dir], tip, [tip[0] - ang[0] * 10 + ang[1] * 6 * dir, tip[1] - ang[1] * 10 - ang[0] * 6 * dir]], false, 0);
    const s = j.label ?? (j.to.v === null ? j.to.s : "");
    if (s) {
      const w = textWidth(s, 17, true);
      c.text([j.id], clamp(mx, -14 + w / 2, AW + 18 - w / 2), -9 - top - 13, s, { bold: true, cls: "t accent" });
    }
  });

  const marks = b.marks ?? [];
  const tags = marks.map((m) => {
    const lines = m.label ? [...wrap(m.label, 16, 120, true), m.at.s] : [m.at.s];
    return { lines, w: blockWidth(lines, 17, true) + 14 };
  });
  const pos = packLanes(marks.map((m, i) => ({ cx: X(m.at.v ?? from + span / 2), w: tags[i].w })), -20, AW + 24);
  const lh: number[] = [];
  marks.forEach((_, i) => { lh[pos[i].lane] = Math.max(lh[pos[i].lane] ?? 0, tags[i].lines.length * 21 + 14); });
  marks.forEach((m, i) => {
    const y = 40 + lh.slice(0, pos[i].lane).reduce((s, v) => s + v, 0), t = tags[i], cx = pos[i].x;
    // Chưa biết số thì không chấm lên tia: chấm sai chỗ là nói sai.
    if (m.at.v !== null) {
      c.circle([m.id], "dot accent", X(m.at.v), 0, 7);
      if (pos[i].lane === 0) c.line([m.id], "thin mark", [X(m.at.v), 32], [cx, y], 0);
    }
    c.rect([m.id], "ink f1", cx - t.w / 2, y, t.w, t.lines.length * 21 + 8, 9);
    c.lines([m.id], cx, y + 4 + (t.lines.length * 21) / 2, t.lines, { bold: true, cls: "t num" });
  });
  declutter(c.items);
  return c.scene(Math.min(W, 360), 14);
}

export function chartScene(b: Of<"chart">, W: number): Scene {
  const c = new Canvas(), data = b.data ?? [];
  const total = Math.min(W, 620), n = Math.max(1, data.length);
  const max = Math.max(1e-9, ...data.map((d) => d.value.v ?? 0));
  // Số trên trục đứng bên trái cũng chiếm chỗ.
  const axisW = textWidth(viNum(niceStep(max) * Math.ceil(max / niceStep(max))), 15) + 34;
  const colW = Math.min(110, (total - axisW) / n);
  const labels = data.map((d) => wrap(d.label, 16, colW - 6, true));
  const fits = colW >= 46 && data.every((d, i) => labels[i].length <= 3 && longestWord(d.label, 16, true) <= colW - 4 && textWidth(d.value.s, 16, true) <= colW - 2);
  const unitText = b.unit ? `(${b.unit})` : "";

  if (fits) {
    const H = 160;
    const step = niceStep(max);
    const top = Math.ceil(max / step) * step;
    const Y = (v: number) => r1(H - (clamp(v, 0, top) / top) * H);
    for (let v = 0; v <= top + step / 2; v += step) {
      if (v > 0) c.line(["axis"], "cell dash", [0, Y(v)], [n * colW + 8, Y(v)], 0);
      c.text(["axis"], -8, Y(v), viNum(v), { size: 15, anchor: "end", cls: "t muted" });
    }
    if (unitText) c.text(["axis"], -8, -36, unitText, { size: 15, anchor: "start", cls: "t muted" });
    c.line(["axis"], "ink shape", [0, -14], [0, H], 0.6);
    c.line(["axis"], "ink shape", [0, H], [n * colW + 12, H], 0.6);
    data.forEach((d, i) => {
      const x = i * colW + 8 + colW * 0.14, w = colW * 0.72 - 4, hidden = d.value.v === null;
      const y = hidden ? H * 0.45 : Math.min(Y(d.value.v!), H - 3);
      c.rect([d.id], hidden ? "ink dash f-empty" : `ink f${i % 5}`, x, y, w, H - y, 5);
      c.text([d.id], x + w / 2, y - 13, d.value.s, { size: 16, bold: true, cls: hidden ? "t ask" : "t num" });
      c.lines([d.id], x + w / 2, H + 10 + (labels[i].length * 20) / 2, labels[i], { size: 16, bold: true });
    });
    return c.scene(Math.min(W, 340), 14);
  }
  // Nhiều cột hoặc tên dài: nằm ngang cho chữ đủ to.
  const lab = data.map((d) => wrap(d.label, 16, total * 0.32, true));
  const lw = Math.max(0, ...lab.map((l) => blockWidth(l, 16, true)));
  const vw = Math.max(0, ...data.map((d) => textWidth(d.value.s, 16, true)));
  const bar = Math.max(90, total - lw - vw - 50);
  let y = 0;
  if (unitText) { c.text(["axis"], 0, -6, unitText, { size: 15, anchor: "start", cls: "t muted" }); y = 12; }
  const y0 = y;
  data.forEach((d, i) => {
    const hidden = d.value.v === null, h = Math.max(30, lab[i].length * 20 + 4);
    const w = hidden ? bar * 0.45 : Math.max(3, (d.value.v! / max) * bar);
    c.lines([d.id], -10, y + h / 2, lab[i], { size: 16, bold: true, anchor: "end" });
    c.rect([d.id], hidden ? "ink dash f-empty" : `ink f${i % 5}`, 0, y + (h - 24) / 2, w, 24, 5);
    c.text([d.id], w + 8, y + h / 2, d.value.s, { size: 16, bold: true, anchor: "start", cls: hidden ? "t ask" : "t num" });
    y += h + 8;
  });
  c.line(["axis"], "ink shape", [0, y0 - 6], [0, y], 0.6);
  return c.scene(Math.min(W, 340), 14);
}
function niceStep(max: number): number {
  const raw = max / 4, p = 10 ** Math.floor(Math.log10(raw)), k = raw / p;
  return (k <= 1 ? 1 : k <= 2 ? 2 : k <= 5 ? 5 : 10) * p;
}

export function clockScene(b: Of<"clock">, W: number): Scene {
  const c = new Canvas(), times = b.times ?? [];
  const total = Math.min(W, 620), n = Math.max(1, times.length);
  const cols = Math.min(n, Math.max(2, Math.floor(total / 180)));
  const cw = Math.max(Math.min(200, total / cols), ...times.map((t) => longestWord(t.label ?? "", 17, true) + 8)), R = clamp(cw / 2 - 10, 66, 82);
  let y = 0;
  for (let s = 0; s < n; s += cols) {
    const row = times.slice(s, s + cols);
    const labs = row.map((t) => (t.label ? wrap(t.label, 17, cw - 8, true) : []));
    row.forEach((t, i) => {
      // Hàng cuối thiếu đồng hồ thì canh giữa.
      const ids = [t.id], cx = i * cw + cw / 2 + ((cols - row.length) * cw) / 2, cy = y + R;
      c.circle(ids, "ink face f-empty", cx, cy, R);
      c.circle(ids, "thin dial", cx, cy, R - 6);
      for (let k = 1; k <= 12; k++) {
        const a = (k * Math.PI) / 6;
        c.text(ids, cx + Math.sin(a) * (R - 17), cy - Math.cos(a) * (R - 17), String(k), { size: 15, bold: true });
      }
      const hand = (angle: number, len: number, cls: string) => {
        const a = (angle * Math.PI) / 180;
        c.line(ids, cls, [cx, cy], [cx + Math.sin(a) * len, cy - Math.cos(a) * len], 0);
      };
      const hv = t.h.v, mv = t.m.v;
      if (hv !== null) hand(((hv % 12) + (mv ?? 0) / 60) * 30, R * 0.42, "hand-h");
      if (mv !== null) hand(mv * 6, R * 0.6, "hand-m");
      c.circle(ids, "dot", cx, cy, 5);
      if (hv === null || mv === null) c.text(ids, cx, cy + R * 0.3, "?", { size: 26, bold: true, cls: "t ask" });
      if (labs[i].length) c.lines(ids, cx, y + 2 * R + 8 + (labs[i].length * 21) / 2, labs[i], { bold: true });
    });
    y += 2 * R + 20 + Math.max(0, ...labs.map((l) => l.length)) * 21;
  }
  return c.scene(Math.min(W, 340), 14);
}

type Cell = { ids: string[]; s: string; own?: string[] };
type Grid = { head: Cell[]; rows: { cells: Cell[] }[]; lead: boolean };

/** Bảng kẻ tay dùng cho bảng hàng/đơn vị và bảng so sánh. `lead`: cột đầu là tên hàng. */
function grid(g: Grid, W: number): { c: Canvas; width: number } {
  const c = new Canvas(), total = Math.min(W, 640) - 24, S = 16;
  const all = [g.head, ...g.rows.map((r) => r.cells)], n = Math.max(1, ...all.map((r) => r.length));
  const col = (i: number) => all.map((r) => r[i]?.s ?? "");
  const sum = (a: number[]) => a.reduce((s, v) => s + v, 0);
  // Cột chật: bớt lề trước, rồi mới bớt cỡ chữ (không dưới 14) — không bao giờ cắt giữa từ.
  let size = S, pad = 10, min: number[] = [];
  for ([size, pad] of [[16, 10], [16, 6], [15, 6], [14, 5]]) {
    min = Array.from({ length: n }, (_, i) => Math.max(34, ...col(i).map((s) => longestWord(s, size, true) + pad)));
    if (sum(min) <= total) break;
  }
  const nat = Array.from({ length: n }, (_, i) => Math.max(min[i], ...col(i).map((s) => textWidth(s, size, true) + 16)));
  const sMin = sum(min), sNat = sum(nat);
  const widths = sNat <= total ? nat.map((v) => v + Math.min(24, (total - sNat) / n)) : sMin >= total ? min : min.map((v, i) => v + ((nat[i] - v) * (total - sMin)) / (sNat - sMin || 1));
  const xs = widths.reduce<number[]>((a, w) => [...a, a[a.length - 1] + w], [0]);
  let y = 0;
  all.forEach((row, ri) => {
    const lines = row.map((cell, i) => (cell.s ? wrap(cell.s, size, widths[i] - 4, true) : []));
    const h = Math.max(36, ...lines.map((l) => l.length * 20 + 14));
    row.forEach((cell, i) => {
      const cls = ri === 0 ? "cellbox f1" : g.lead && i === 0 ? "cellbox f0" : "cellbox f-empty";
      const at = c.items.length;
      c.rect(cell.ids, cls, xs[i], y, widths[i], h, 3);
      if (lines[i].length) c.lines(cell.ids, xs[i] + widths[i] / 2, y + h / 2, lines[i], { size, bold: ri === 0 || (g.lead && i === 0), cls: cell.s === "?" ? "t ask" : "t num" });
      if (cell.own) for (const p of c.items.slice(at)) p.own = cell.own;
    });
    y += h;
  });
  return { c, width: xs[n] };
}

export function placesScene(b: Of<"places">, W: number): Scene {
  const rows = b.rows ?? [], cols = b.cols ?? [];
  const lead = rows.some((r) => r.label);
  const g: Grid = {
    lead,
    head: [...(lead ? [{ ids: ["head"], s: "" }] : []), ...cols.map((s) => ({ ids: ["head"], s }))],
    rows: rows.map((r) => ({
      cells: [
        ...(lead ? [{ ids: [r.id, ...cols.map((_, i) => `${r.id}.${i}`)], s: r.label ?? "", own: [r.id] }] : []),
        ...cols.map((_, i) => ({ ids: [`${r.id}.${i}`, r.id], s: r.cells[i] ?? "" })),
      ],
    })),
  };
  let { c, width } = grid(g, W);
  // Nhiều cột quá mà ít hàng: xoay bảng lại cho chữ không bị thu nhỏ.
  // Thu nhỏ chút ít (chữ còn từ 14px) thì giữ bảng ngang như trong sách.
  if (width > (Math.min(W, 640) - 24) * 1.06 && rows.length <= 3) {
    const t: Grid = {
      lead: true,
      head: [{ ids: ["head"], s: "" }, ...(lead ? g.rows.map((r) => r.cells[0]) : rows.map((r) => ({ ids: [r.id], s: "" })))],
      rows: cols.map((s, i) => ({ cells: [{ ids: ["head"], s }, ...g.rows.map((r) => r.cells[i + (lead ? 1 : 0)])] })),
    };
    if (!lead) t.head = [{ ids: ["head"], s: "Hàng" }, ...rows.map((r) => ({ ids: [r.id], s: "Số" }))];
    ({ c } = grid(t, W));
  }
  return c.scene(Math.min(W, 340), 12);
}

export function tableScene(b: Of<"table">, W: number): Scene {
  const cols = b.cols ?? [];
  const { c } = grid({
    lead: true,
    head: cols.map((s) => ({ ids: ["head"], s })),
    rows: (b.rows ?? []).map((r) => ({ cells: cols.map((_, i) => ({ ids: [r.id], s: r.cells[i] ?? "" })) })),
  }, W);
  return c.scene(Math.min(W, 340), 12);
}
