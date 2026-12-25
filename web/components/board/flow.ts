import type { BoardView } from "../../lib/tutor/contract.ts";
import { Canvas, blockWidth, clamp, r1, longestWord, textWidth, wrap, type Pt, type Scene } from "./core.ts";

type Flow = Extract<BoardView, { kind: "flow" }>;
type Node = Flow["nodes"][number];
const S = 16, ICON = 36;
type Card = { n: Node; lines: string[]; w: number; h: number; top: boolean };

/** Thẻ một ý: hình nhỏ bên trái (thẻ rộng) hoặc ở trên (thẻ hẹp). */
function card(n: Node, w: number, top: boolean): Card {
  // Từ dài không đứng vừa cạnh hình thì đưa hình lên trên.
  if (n.icon && longestWord(n.text, S, true) > w - 16 - ICON - 6) top = true;
  const lines = wrap(n.text, S, w - 16 - (n.icon && !top ? ICON + 6 : 0), true);
  const th = lines.length * 20;
  const h = n.icon ? (top ? ICON + th + 16 : Math.max(ICON + 10, th + 16)) : Math.max(42, th + 18);
  return { n, lines, w, h, top };
}
function put(c: Canvas, k: Card, x: number, y: number, i: number) {
  const id = [k.n.id];
  c.rect(id, `ink node f${[3, 0, 2, 4, 1][i % 5]}`, x, y, k.w, k.h, 14);
  const th = k.lines.length * 20;
  if (!k.n.icon) c.lines(id, x + k.w / 2, y + k.h / 2, k.lines, { size: S, bold: true });
  else if (k.top) {
    const off = (k.h - ICON - th - 4) / 2;
    c.icon(id, k.n.icon, x + (k.w - ICON) / 2, y + off, ICON);
    c.lines(id, x + k.w / 2, y + off + ICON + 4 + th / 2, k.lines, { size: S, bold: true });
  } else {
    const inner = ICON + 6 + blockWidth(k.lines, S, true), x0 = x + Math.max(5, (k.w - inner) / 2);
    c.icon(id, k.n.icon, x0, y + (k.h - ICON) / 2, ICON);
    c.lines(id, x0 + ICON + 6, y + k.h / 2, k.lines, { size: S, bold: true, anchor: "start" });
  }
}
/** Mũi tên chỉ hiện khi cả hai đầu đã hiện. */
function arrow(c: Canvas, from: string, to: string, a: Pt, b: Pt) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len;
  c.line([to], "arrow", a, b, 0.8, [from, to]);
  const h = Math.min(8, len * 0.6);
  c.poly([to], "arrow", [[b[0] - ux * h - uy * h * 0.75, b[1] - uy * h + ux * h * 0.75], b, [b[0] - ux * h + uy * h * 0.75, b[1] - uy * h - ux * h * 0.75]], false, 0);
  c.items[c.items.length - 1].need = [from, to];
}
type Rect = { x: number; y: number; w: number; h: number };
/** Nối mép hai thẻ theo đường nối tâm. */
function link(c: Canvas, ids: [string, string], a: Rect, b: Rect) {
  const ca: Pt = [a.x + a.w / 2, a.y + a.h / 2], cb: Pt = [b.x + b.w / 2, b.y + b.h / 2];
  const dx = cb[0] - ca[0], dy = cb[1] - ca[1];
  const edge = (r: Rect) => Math.min(Math.abs(dx) > 1e-6 ? r.w / 2 / Math.abs(dx) : 1, Math.abs(dy) > 1e-6 ? r.h / 2 / Math.abs(dy) : 1);
  const ta = edge(a), tb = edge(b), len = Math.hypot(dx, dy) || 1, g = 4 / len;
  if (ta + tb + 2 * g >= 1) return;
  arrow(c, ids[0], ids[1], [r1(ca[0] + dx * (ta + g)), r1(ca[1] + dy * (ta + g))], [r1(cb[0] - dx * (tb + g)), r1(cb[1] - dy * (tb + g))]);
}

export function flowScene(b: Flow, W: number): Scene {
  const c = new Canvas(), nodes = b.nodes ?? [], n = nodes.length, total = Math.min(W, 660) - 24;
  if (!n) return c.scene(300);
  const rects: Rect[] = [];
  // Thẻ không hẹp hơn từ dài nhất của bất kỳ ý nào.
  const need = Math.max(0, ...nodes.map((nd) => Math.max(longestWord(nd.text, S, true), longestWord(nd.time ?? "", S, true)))) + 18;
  const place = (k: Card, x: number, y: number, i: number) => { put(c, k, x, y, i); rects[i] = { x, y, w: k.w, h: k.h }; };

  if (b.layout === "timeline") {
    const horiz = total / n >= Math.max(112, need + 10);
    if (horiz) {
      const w = Math.min(170, total / n - 10), cards = nodes.map((nd) => card(nd, w, true));
      const times = nodes.map((nd) => (nd.time ? wrap(nd.time, S, w, true) : []));
      const th = Math.max(0, ...times.map((t) => t.length)) * 20;
      const h = Math.max(...cards.map((k) => k.h));
      cards.forEach((k, i) => {
        const cx = i * (w + 10) + w / 2;
        if (times[i].length) c.lines([k.n.id], cx, -14 - (times[i].length * 20) / 2, times[i], { size: S, bold: true, cls: "t accent" });
        if (i) c.line([k.n.id], "arrow", [cx - w - 10 + 9, 0], [cx - 9, 0], 0.8, [nodes[i - 1].id, k.n.id]);
        c.circle([k.n.id], "dot accent", cx, 0, 7);
        c.line([k.n.id], "thin", [cx, 7], [cx, 20], 0);
        k.h = h;
        place(k, cx - w / 2, 20, i);
      });
      void th;
    } else {
      const tw = clamp(Math.max(0, ...nodes.map((nd) => textWidth(nd.time ?? "", S, true))), 0, 82);
      const cx = tw ? tw + 14 : 8, w = Math.max(need, Math.min(320, total - cx - 18));
      let y = 0, prev = 0;
      nodes.forEach((nd, i) => {
        const k = card(nd, w, false), t = nd.time ? wrap(nd.time, S, Math.max(tw, 50), true) : [];
        k.h = Math.max(k.h, t.length * 20 + 6);
        const mid = y + k.h / 2;
        if (t.length) c.lines([nd.id], cx - 14, mid, t, { size: S, bold: true, anchor: "end", cls: "t accent" });
        if (i) c.line([nd.id], "arrow", [cx, prev + 8], [cx, mid - 8], 0.8, [nodes[i - 1].id, nd.id]);
        c.circle([nd.id], "dot accent", cx, mid, 6);
        place(k, cx + 18, y, i);
        prev = mid;
        y += k.h + 10;
      });
    }
    return c.scene(Math.min(W, 340), 14);
  }

  if (b.layout === "web") {
    const rest = nodes.slice(1);
    if (total >= 500 && rest.length <= 7) {
      const cw = Math.max(150, need), side = Math.max(need, Math.min(190, (total - cw - 90) / 2)), gapX = (total - cw - 2 * side) / 2;
      const left = rest.filter((_, i) => i % 2 === 0).map((nd) => card(nd, side, false));
      const right = rest.filter((_, i) => i % 2 === 1).map((nd) => card(nd, side, false));
      const colH = (l: Card[]) => l.reduce((s, k) => s + k.h + 14, -14);
      const center = card(nodes[0], cw, true), H = Math.max(colH(left), colH(right), center.h);
      place(center, side + gapX, (H - center.h) / 2, 0);
      [left, right].forEach((list, col) => {
        let y = (H - colH(list)) / 2;
        list.forEach((k) => {
          const i = nodes.indexOf(k.n);
          place(k, col ? side + 2 * gapX + cw : 0, y, i);
          link(c, [nodes[0].id, k.n.id], rects[0], rects[i]);
          y += k.h + 14;
        });
      });
    } else {
      // Hẹp: ý chính ở trên, các ý nhỏ treo hai bên một thân giữa để đường nối không đè lên thẻ.
      const w = Math.max(need, Math.min(230, (total - 28) / 2)), mid = w + 14;
      const root = card(nodes[0], Math.max(need, Math.min(220, total)), false);
      place(root, mid - root.w / 2, 0, 0);
      let y = root.h + 18, prev = root.h;
      for (let s = 0; s < rest.length; s += 2) {
        const pair = rest.slice(s, s + 2).map((nd) => card(nd, w, w < 190));
        const h = Math.max(...pair.map((k) => k.h)), cy = y + h / 2;
        pair.forEach((k, j) => {
          const i = s + j + 1;
          k.h = h;
          place(k, j ? mid + 14 : mid - 14 - w, y, i);
          c.line([k.n.id], "arrow", [mid, prev], [mid, cy], 0.6, [nodes[0].id, k.n.id]);
          c.line([k.n.id], "arrow", [mid, cy], [j ? mid + 14 : mid - 14, cy], 0.6, [nodes[0].id, k.n.id]);
        });
        prev = cy;
        y += h + 10;
      }
    }
    return c.scene(Math.min(W, 340), 14);
  }

  const cycle = b.layout === "cycle", GAP = 26;
  // Mỗi hàng bao nhiêu thẻ: vừa một hàng thì một hàng, không thì đi hình rắn.
  const fitCols = Math.max(1, Math.floor((total + GAP) / (Math.max(118, need) + GAP)));
  let cols: number;
  if (cycle) cols = n <= 3 ? 2 : total >= 500 ? Math.ceil(n / 2) : 2;
  else cols = n <= fitCols ? n : total < 500 && n <= 4 ? 1 : Math.min(fitCols, total < 500 ? 2 : Math.ceil(n / 2));
  const w = Math.max(need, Math.min(cols === 1 ? 260 : 190, (total - (cols - 1) * GAP) / cols));
  const top = cols > 1 && w < 140;
  const cards = nodes.map((nd) => card(nd, w, top));

  // Ô (cột, hàng) của từng thẻ.
  let cells: [number, number][];
  if (cycle && n === 3) cells = [[0.5, 0], [1, 1], [0, 1]];
  else if (cycle && n <= 2) cells = [[0, 0], [1, 0]];
  else if (cycle && cols === 2) {
    // Vòng theo chiều kim đồng hồ: hàng trên trái→phải, xuống cột phải, rồi đi lên cột trái.
    const rows = Math.ceil(n / 2);
    cells = nodes.map((_, i): [number, number] => (i === 0 ? [0, 0] : i <= rows ? [1, i - 1] : [0, n - i]));
  } else if (cycle) cells = nodes.map((_, i): [number, number] => (i < cols ? [i, 0] : [cols - 1 - (i - cols), 1]));
  else cells = nodes.map((_, i): [number, number] => { const r = Math.floor(i / cols), k = i % cols; return [r % 2 ? cols - 1 - k : k, r]; });

  const rowsN = Math.max(...cells.map((p) => p[1])) + 1;
  const rowH = Array.from({ length: rowsN }, (_, r) => Math.max(0, ...cards.filter((_, i) => cells[i][1] === r).map((k) => k.h)));
  const rowY = rowH.reduce<number[]>((a, h) => [...a, a[a.length - 1] + h + GAP + 2], [0]);
  cards.forEach((k, i) => {
    const [cx, r] = cells[i];
    // Thẻ cùng hàng cao bằng nhau cho đều.
    k.h = rowH[r];
    place(k, cx * (w + GAP), rowY[r], i);
  });
  for (let i = 1; i < n; i++) link(c, [nodes[i - 1].id, nodes[i].id], rects[i - 1], rects[i]);
  if (cycle && n > 2) link(c, [nodes[n - 1].id, nodes[0].id], rects[n - 1], rects[0]);
  return c.scene(Math.min(W, 340), 14);
}
