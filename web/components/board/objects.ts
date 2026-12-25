import type { BoardView } from "../../lib/tutor/contract.ts";
import { Canvas, blockWidth, clamp, packLanes, r1, textWidth, wrap, type Pt, type Scene } from "./core.ts";

type Of<K> = Extract<BoardView, { kind: K }>;
type FItem = Of<"fraction">["items"][number];

export function fractionScene(b: Of<"fraction">, W: number): Scene {
  const c = new Canvas(), items = b.items ?? [], total = Math.min(W, 620);
  const fw = Math.max(28, ...items.flatMap((i) => [textWidth(i.num.s, 22, true) + 8, textWidth(i.den.s, 22, true) + 8]));
  const stacked = (it: FItem, cx: number, cy: number) => {
    c.text([it.id], cx, cy - 17, it.num.s, { size: 22, bold: true, cls: it.num.s === "?" ? "t ask" : "t num" });
    c.line([it.id], "ink rule", [cx - fw / 2 + 2, cy], [cx + fw / 2 - 2, cy], 0.5);
    c.text([it.id], cx, cy + 18, it.den.s, { size: 22, bold: true, cls: it.den.s === "?" ? "t ask" : "t num" });
  };
  /** Số hình nguyên cần vẽ và phần tô của hình thứ k. Phân số quá 4 đơn vị thì chỉ vẽ 4, chữ vẫn nói đúng. */
  const parts = (it: FItem) => {
    const d = it.den.v && it.den.v > 0 ? it.den.v : 0, n = it.num.v ?? 0;
    const wholes = d ? clamp(Math.ceil(n / d - 1e-9), 1, 4) : 1;
    return { d, wholes, share: (k: number) => (d ? clamp(n / d - k, 0, 1) : 0), lines: Number.isInteger(d) && d > 1 && d <= 60 ? d : 0 };
  };

  if (b.shape === "bar") {
    let y = 0;
    items.forEach((it, idx) => {
      const p = parts(it);
      if (idx > 0 && b.sign) { c.text(["sign"], fw / 2, y + 2, b.sign, { size: 26, bold: true, cls: "t accent" }); y += 24; }
      // Phân số bên trái cao hơn thanh: không có tên thì chừa một khoảng trên.
      y += it.label ? c.lines([it.id], fw + 14, y + 10, wrap(it.label, 17, total - fw - 40, true), { bold: true, anchor: "start" }) + 2 : 14;
      const per = Math.min(p.wholes, 2), rows = Math.ceil(p.wholes / per);
      const bw = (total - 24 - fw - 14 - (per - 1) * 10) / per, H = 42;
      for (let k = 0; k < p.wholes; k++) {
        const x = fw + 14 + (k % per) * (bw + 10), yy = y + Math.floor(k / per) * (H + 10), sh = p.share(k);
        c.rect([it.id], p.d ? "ink f-empty" : "ink dash f-empty", x, yy, bw, H, 4);
        if (sh > 0) c.rect([it.id], `soft f${(idx % 3) + 1} shade`, x, yy, bw * sh, H, 3);
        const step = p.lines ? bw / p.lines : 0;
        for (let i = 1; i < p.lines; i++) c.line([it.id], step < 7 ? "cell" : "thin", [x + i * step, yy], [x + i * step, yy + H], 0);
        if (p.d) c.rect([it.id], "ink", x, yy, bw, H, 4);
      }
      const hh = rows * (H + 10) - 10;
      stacked(it, fw / 2, y + hh / 2);
      y += Math.max(hh, 66) + 14;
    });
    return c.scene(Math.min(W, 340), 14);
  }

  const grid = b.shape === "grid100";
  const R = grid ? 0 : 46, unitW = grid ? 140 : 2 * R;
  let x = 0, y = 0, rowH = 0;
  items.forEach((it, idx) => {
    const p = parts(it);
    const per = Math.min(p.wholes, 2), rows = Math.ceil(p.wholes / per);
    const lab = it.label ? wrap(it.label, 17, Math.max(unitW, 130), true) : [];
    const w = Math.max(per * unitW + (per - 1) * 8, blockWidth(lab, 17, true), fw);
    const sw = idx > 0 && b.sign ? 40 : idx > 0 ? 20 : 0;
    if (x > 0 && x + sw + w > total - 24) { x = 0; y += rowH + 16; rowH = 0; }
    if (sw === 40) c.text(["sign"], x + 20, y + unitW / 2, b.sign!, { size: 28, bold: true, cls: "t accent" });
    x += sw;
    const x0 = x + (w - (per * unitW + (per - 1) * 8)) / 2;
    for (let k = 0; k < p.wholes; k++) {
      const gx = x0 + (k % per) * (unitW + 8), gy = y + Math.floor(k / per) * (unitW + 8), sh = p.share(k);
      if (grid) {
        c.rect([it.id], "ink f-empty", gx, gy, unitW, unitW, 2);
        // Tô theo cột như sách: mỗi cột 10 ô.
        const cells = r1(sh * 100), full = Math.floor(cells / 10), rest = cells - full * 10, s = unitW / 10;
        if (full) c.rect([it.id], `soft f${(idx % 3) + 1} shade`, gx, gy, full * s, unitW, 1);
        if (rest > 0) c.rect([it.id], `soft f${(idx % 3) + 1} shade`, gx + full * s, gy, s, rest * s, 1);
        for (let i = 1; i < 10; i++) {
          c.line([it.id], "cell", [gx + i * s, gy], [gx + i * s, gy + unitW], 0);
          c.line([it.id], "cell", [gx, gy + i * s], [gx + unitW, gy + i * s], 0);
        }
        c.rect([it.id], "ink", gx, gy, unitW, unitW, 2);
      } else {
        const cx = gx + R, cy = gy + R;
        const at = (t: number): Pt => [r1(cx + R * Math.sin(t * 2 * Math.PI)), r1(cy - R * Math.cos(t * 2 * Math.PI))];
        c.circle([it.id], p.d ? "ink f-empty" : "ink dash f-empty", cx, cy, R);
        if (sh >= 1) c.circle([it.id], `soft f${(idx % 3) + 1} shade`, cx, cy, R);
        else if (sh > 0) {
          const steps = Math.max(2, Math.ceil(sh * 48));
          c.poly([it.id], `soft f${(idx % 3) + 1} shade`, [[cx, cy], ...Array.from({ length: steps + 1 }, (_, i) => at((sh * i) / steps))], true, 0);
        }
        for (let i = 0; i < p.lines; i++) c.line([it.id], p.lines > 24 ? "cell" : "thin", [cx, cy], at(i / p.lines), 0);
        if (p.d) c.circle([it.id], "ink", cx, cy, R);
      }
    }
    let yy = y + rows * (unitW + 8) - 8;
    stacked(it, x + w / 2, yy + 38);
    yy += 72;
    if (lab.length) yy += c.lines([it.id], x + w / 2, yy + (lab.length * 21) / 2, lab, { bold: true }) + 4;
    rowH = Math.max(rowH, yy - y);
    x += w;
  });
  return c.scene(Math.min(W, 340), 14);
}

export function itemsScene(b: Of<"items">, W: number): Scene {
  const c = new Canvas(), groups = b.groups ?? [], total = Math.min(W, 640) - 24;
  const counts = groups.map((g) => (g.count.v === null ? null : clamp(Math.round(g.count.v), 0, 60)));
  const all = counts.reduce<number>((s, v) => s + (v ?? 4), 0);
  const s = all > 40 ? 24 : all > 24 ? 28 : all > 12 ? 34 : 40, pad = 10;
  const boxes = groups.map((g, i) => {
    const n = counts[i], cols = n === null ? 3 : clamp(n, 1, n > 30 ? 10 : 5);
    const inner = cols * s;
    const lab = wrap(g.label ? `${g.label}: ${g.count.s}` : g.count.s, 17, Math.max(inner + 2 * pad, 110), true);
    const w = Math.max(inner + 2 * pad, blockWidth(lab, 17, true) + 6);
    const h = Math.max(1, n === null ? 1.5 : Math.ceil(n / cols)) * s + 2 * pad;
    return { g, n, cols, inner, lab, w, h };
  });
  const rows: (typeof boxes)[] = [];
  let used = 0;
  for (const bx of boxes) {
    if (rows.length && used + 14 + bx.w <= total) { rows[rows.length - 1].push(bx); used += 14 + bx.w; }
    else { rows.push([bx]); used = bx.w; }
  }
  let y = 0;
  rows.forEach((row) => {
    const rw = row.reduce((a, bx) => a + bx.w, 0) + 14 * (row.length - 1);
    const boxH = Math.max(...row.map((bx) => bx.h)), labH = Math.max(...row.map((bx) => bx.lab.length)) * 21;
    let x = (total - rw) / 2;
    row.forEach((bx) => {
      const id = [bx.g.id], gi = groups.indexOf(bx.g);
      c.rect(id, `ink soft group f${[0, 3, 2, 4, 1][gi % 5]}`, x, y, bx.w, boxH, 14);
      if (bx.n === null) c.text(id, x + bx.w / 2, y + boxH / 2, "?", { size: 34, bold: true, cls: "t ask" });
      else {
        const crossed = clamp(bx.g.crossed?.v ?? 0, 0, bx.n), x0 = x + (bx.w - bx.inner) / 2;
        for (let k = 0; k < bx.n; k++) {
          const ix = x0 + (k % bx.cols) * s, iy = y + pad + Math.floor(k / bx.cols) * s;
          c.icon(id, b.icon, ix + 1, iy + 1, s - 2);
          if (k >= bx.n - crossed) {
            c.items[c.items.length - 1].cls = "faded";
            c.line(id, "cross", [ix + 4, iy + 4], [ix + s - 4, iy + s - 4], 0.8);
            c.line(id, "cross", [ix + s - 4, iy + 4], [ix + 4, iy + s - 4], 0.8);
          }
        }
      }
      c.lines(id, x + bx.w / 2, y + boxH + 6 + (bx.lab.length * 21) / 2, bx.lab, { bold: true });
      x += bx.w + 14;
    });
    y += boxH + labH + 18;
  });
  return c.scene(Math.min(W, 340), 14);
}

export function sentenceScene(b: Of<"sentence">, W: number): Scene {
  const c = new Canvas(), S = 22, total = Math.min(W, 620) - 28;
  const text = b.text.replace(/\s+/g, " ").trim();
  // Vị trí từng phần tô trong câu (không chồng nhau).
  const ranges: { a: number; z: number; id: string; role: string; k: number }[] = [];
  (b.spans ?? []).forEach((sp, k) => {
    const q = sp.quote.replace(/\s+/g, " ").trim();
    if (!q) return;
    for (let at = text.indexOf(q); at >= 0; at = text.indexOf(q, at + 1)) {
      if (ranges.every((r) => at + q.length <= r.a || at >= r.z)) { ranges.push({ a: at, z: at + q.length, id: sp.id, role: sp.role, k }); break; }
    }
  });
  const lines: [number, number][] = [];
  let start = 0, end = 0;
  for (const m of text.matchAll(/\S+/g)) {
    const z = m.index + m[0].length;
    if (end > start && textWidth(text.slice(start, z), S) > total - 16) { lines.push([start, end]); start = m.index; }
    end = z;
  }
  if (end > start) lines.push([start, end]);
  let y = 0;
  const labelled = new Set<string>();
  for (const [from, to] of lines) {
    const cuts = [...new Set([from, to, ...ranges.flatMap((r) => [r.a, r.z]).filter((v) => v > from && v < to)])].sort((p, q) => p - q);
    let x = 0;
    const tags: { r: (typeof ranges)[number]; cx: number; a: number; w: number }[] = [];
    for (let i = 0; i + 1 < cuts.length; i++) {
      const raw = text.slice(cuts[i], cuts[i + 1]), s = raw.trim();
      if (!s) { x += textWidth(raw, S); continue; }
      if (raw.startsWith(" ")) x += textWidth(" ", S);
      const w = textWidth(s, S), r = ranges.find((v) => v.a <= cuts[i] && v.z >= cuts[i + 1]);
      if (r) {
        c.rect([r.id], `soft hl f${[0, 3, 2, 4, 1][r.k % 5]}`, x - 3, y, w + 6, 34, 7);
        c.line([r.id], `under u${r.k % 3}`, [x, y + 35], [x + w, y + 35], 0.8);
        tags.push({ r, cx: x + w / 2, a: x, w });
      }
      c.text(["text", ...(r ? [r.id] : [])], x, y + 17, s, { size: S, anchor: "start", len: r1(w), cls: "t num" });
      x += w + (raw.endsWith(" ") ? textWidth(" ", S) : 0);
    }
    const show = tags.filter((t) => t.r.role && !labelled.has(t.r.id));
    show.forEach((t) => labelled.add(t.r.id));
    const tl = show.map((t) => wrap(t.r.role, 15, 140, true));
    const pos = packLanes(show.map((t, i) => ({ cx: t.cx, w: blockWidth(tl[i], 15, true) + 14 })), -8, total + 8);
    const lh: number[] = [];
    show.forEach((_, i) => { lh[pos[i].lane] = Math.max(lh[pos[i].lane] ?? 0, tl[i].length * 19 + 10); });
    show.forEach((t, i) => {
      const ty = y + 42 + lh.slice(0, pos[i].lane).reduce((a, v) => a + v, 0), w = blockWidth(tl[i], 15, true) + 14;
      c.rect([t.r.id], `ink tag f${[0, 3, 2, 4, 1][t.r.k % 5]}`, pos[i].x - w / 2, ty, w, tl[i].length * 19 + 6, 8);
      c.lines([t.r.id], pos[i].x, ty + 3 + (tl[i].length * 19) / 2, tl[i], { size: 15, bold: true, cls: "t" });
    });
    y += 50 + lh.reduce((a, v) => a + v, 0);
  }
  return c.scene(Math.min(W, 340), 16);
}
