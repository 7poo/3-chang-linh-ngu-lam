import type { BoardView } from "../../lib/tutor/contract.ts";
import { Canvas, blockWidth, packLanes, textWidth, wrap, clamp, type Scene } from "./core.ts";

type Bars = Extract<BoardView, { kind: "bars" }>;

/** Sơ đồ đoạn thẳng: nhãn hàng bên trái (hoặc trên đầu khi chật), ngoặc ngang cho đoạn, ngoặc dọc cho nhiều hàng. */
export function barsScene(b: Bars, W: number): Scene {
  const c = new Canvas();
  const rows = b.rows ?? [], braces = b.braces ?? [];
  const rowIndex = new Map(rows.map((r, i) => [r.id, i]));
  const segRow = new Map<string, number>();
  rows.forEach((r, i) => r.segs.forEach((s) => segRow.set(s.id, i)));

  // Ngoặc: nhiều hàng -> dọc bên phải; một hàng hoặc vài đoạn -> ngang phía trên hàng đó.
  const vert: { br: Bars["braces"] extends (infer T)[] | undefined ? T : never; from: number; to: number }[] = [];
  const horiz = new Map<number, { br: (typeof braces)[number]; segs: string[] }[]>();
  for (const br of braces) {
    const idx = br.over.map((id) => rowIndex.get(id) ?? segRow.get(id)).filter((v): v is number => v !== undefined);
    if (!idx.length) continue;
    const from = Math.min(...idx), to = Math.max(...idx);
    if (from !== to) { vert.push({ br, from, to }); continue; }
    const segs = br.over.filter((id) => segRow.has(id));
    horiz.set(from, [...(horiz.get(from) ?? []), { br, segs: br.over.some((id) => rowIndex.has(id)) ? [] : segs }]);
  }

  const maxLabel = W * 0.24;
  const natural = Math.max(0, ...rows.map((r) => textWidth(r.label, 17, true)));
  const above = natural > maxLabel * 1.6;
  const vW = vert.map((v) => wrap(v.br.tag, 17, clamp(W * 0.2, 60, 110), true));
  const vTotal = vW.reduce((s, l) => s + 24 + blockWidth(l, 17, true), 0);
  // Nhãn đặt trên đầu chỉ rộng bằng phần thanh, không lấn chỗ của ngoặc dọc.
  const sideW = above ? 0 : Math.max(0, ...rows.map((r) => blockWidth(wrap(r.label, 17, maxLabel, true), 17, true)));
  const x0 = sideW ? sideW + 12 : 0;
  const barW = Math.max(140, W - 24 - x0 - vTotal);
  const labelLines = rows.map((r) => (r.label ? wrap(r.label, 17, above ? barW : maxLabel, true) : []));

  const rowTop: number[] = [], rowBot: number[] = [];
  let y = 0;
  rows.forEach((row, ri) => {
    const rowIds = [row.id, ...row.segs.map((s) => s.id)];
    const lab = labelLines[ri];
    const before = () => c.items.length;
    const ownRow = (from: number) => { for (const p of c.items.slice(from)) p.own = [row.id]; };
    if (above && lab.length) { const at = before(); y += c.lines(rowIds, x0, y + (lab.length * 21) / 2, lab, { bold: true, anchor: "start" }) + 4; ownRow(at); }

    // Đoạn bé quá vẫn phải thấy: tối thiểu 12, phần dư trừ vào các đoạn dài.
    const raw = row.segs.map((s) => Math.max(0, clamp(s.w, 0, 1)) * barW);
    const wid = raw.map((w) => Math.max(12, w));
    const total = wid.reduce((a, v) => a + v, 0);
    if (total > barW) {
      const big = wid.reduce((a, v) => a + (v - 12), 0);
      if (big > 0) { const k = clamp((big - (total - barW)) / big, 0, 1); wid.forEach((v, i) => { wid[i] = 12 + (v - 12) * k; }); }
    }
    const xs: number[] = [];
    wid.reduce((x, w) => { xs.push(x); return x + w; }, x0);

    const hz = horiz.get(ri) ?? [];
    const spans = hz.map(({ br, segs }) => {
      const at = segs.length ? row.segs.map((s, i) => (segs.includes(s.id) ? i : -1)).filter((i) => i >= 0) : row.segs.map((_, i) => i);
      const a = xs[at[0]] ?? x0, z = (xs[at[at.length - 1]] ?? x0) + (wid[at[at.length - 1]] ?? barW);
      const tag = wrap(br.tag, 17, Math.max(z - a, 150), true);
      return { br, a, z, tag, w: Math.max(blockWidth(tag, 17, true), z - a) };
    });
    const lanes = packLanes(spans.map((s) => ({ cx: (s.a + s.z) / 2, w: s.w })), x0, x0 + barW, 8);
    const laneH: number[] = [];
    spans.forEach((s, i) => { laneH[lanes[i].lane] = Math.max(laneH[lanes[i].lane] ?? 0, s.tag.length * 21 + 16); });
    const hzH = laneH.reduce((a, v) => a + v, 0);
    spans.forEach((s, i) => {
      const lane = lanes[i].lane;
      // Làn 0 nằm sát thanh.
      const base = y + hzH - laneH.slice(0, lane).reduce((a, v) => a + v, 0) - 3;
      const mid = clamp((s.a + s.z) / 2, s.a + 4, s.z - 4), h = 9;
      const d = `M${s.a + 1} ${base}Q${s.a + 1} ${base - h} ${s.a + Math.min(12, (s.z - s.a) / 4)} ${base - h}L${mid - 6} ${base - h}L${mid} ${base - h - 5}L${mid + 6} ${base - h}L${s.z - Math.min(12, (s.z - s.a) / 4)} ${base - h}Q${s.z - 1} ${base - h} ${s.z - 1} ${base}`;
      c.path([s.br.id], "ink brace", d, { x: s.a, y: base - h - 5, w: s.z - s.a, h: h + 5 });
      c.lines([s.br.id], lanes[i].x, base - 15 - (s.tag.length * 21) / 2, s.tag, { bold: true, cls: "t accent" });
    });
    y += hzH;

    const H = 36, top = y;
    rowTop[ri] = top;
    if (!above && lab.length) { const at = before(); c.lines(rowIds, x0 - 12, top + H / 2, lab, { bold: true, anchor: "end" }); ownRow(at); }

    const out: { i: number; tag: string }[] = [];
    row.segs.forEach((s, i) => {
      const ids = [s.id, row.id], x = xs[i], w = wid[i];
      c.rect(ids, s.dashed ? "ink dash f-empty" : `ink f${ri % 5}`, x, top, w, H, 5);
      const n = Math.min(Math.floor(s.ticks ?? 0), 100);
      if (n > 1) {
        const step = w / n, every = Math.max(1, Math.ceil(5 / step));
        for (let k = every; k < n; k += every) c.line(ids, "thin", [x + k * step, top + 1], [x + k * step, top + H - 1], 0.6);
      }
      if (!s.tag) return;
      if (textWidth(s.tag, 17, true) + 10 <= w && !(n > 1)) c.text(ids, x + w / 2, top + H / 2, s.tag, { bold: true, cls: "t num" });
      else out.push({ i, tag: s.tag });
    });
    y = top + H;
    rowBot[ri] = y;
    if (out.length) {
      const tags = out.map((o) => wrap(o.tag, 17, 130, true));
      const pos = packLanes(out.map((o, k) => ({ cx: xs[o.i] + wid[o.i] / 2, w: blockWidth(tags[k], 17, true) })), x0, x0 + barW);
      const lh: number[] = [];
      out.forEach((_, k) => { lh[pos[k].lane] = Math.max(lh[pos[k].lane] ?? 0, tags[k].length * 21 + 4); });
      out.forEach((o, k) => {
        const s = row.segs[o.i], cy = y + 8 + lh.slice(0, pos[k].lane).reduce((a, v) => a + v, 0) + (tags[k].length * 21) / 2;
        const sx = xs[o.i] + wid[o.i] / 2;
        // Vạch dẫn chỉ vẽ ở làn đầu, làn dưới tránh cắt ngang chữ làn trên.
        if (pos[k].lane === 0) c.line([s.id, row.id], "thin lead", [sx, y + 2], [pos[k].x, y + 8], 0);
        c.lines([s.id, row.id], pos[k].x, cy, tags[k], { bold: true, cls: "t num" });
      });
      y += 8 + lh.reduce((a, v) => a + v, 0);
    }
    y += 14;
  });

  let vx = x0 + barW + 8;
  vert.forEach((v, k) => {
    const t = rowTop[v.from], z = rowBot[v.to], mid = (t + z) / 2, q = Math.min(10, (z - t) / 4);
    const d = `M${vx} ${t}Q${vx + 8} ${t} ${vx + 8} ${t + q}L${vx + 8} ${mid - 6}L${vx + 14} ${mid}L${vx + 8} ${mid + 6}L${vx + 8} ${z - q}Q${vx + 8} ${z} ${vx} ${z}`;
    c.path([v.br.id], "ink brace", d, { x: vx, y: t, w: 14, h: z - t });
    c.lines([v.br.id], vx + 20, mid, vW[k], { bold: true, anchor: "start", cls: "t accent" });
    vx += 24 + blockWidth(vW[k], 17, true);
  });
  return c.scene(Math.min(W, 360));
}
