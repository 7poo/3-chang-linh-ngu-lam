// Xếp chỗ cho bàn diễn: chỉ tính toạ độ. Cỡ hạt tính theo lúc đầy nhất nên không đổi giữa chừng.
import { boxName, tierOf, type ActState, type Piece } from "@/lib/math-act";
import type { LessonPicture } from "@/lib/api";

export type Rect = { x: number; y: number; w: number; h: number };
export type Zone = Rect & { key: string; look: "pile" | "tray" | "gone" | "plate" | "bag" | "box" | "ghost"; tag?: string; box?: string };
export type Spot = Rect & { piece: Piece; lift?: boolean };
export type Scene = { zones: Zone[]; spots: Spot[]; holes: Rect[]; links: Rect[]; tags: { x: "left" | "right"; y: "top" | "bottom"; text: string }[] };

const ROD = 5; // thanh chục rộng bằng mấy ô hạt
type Count = { tens: number; ones: number };
const countOf = (n: number, tens: boolean): Count => (tens ? { tens: Math.floor(n / 10), ones: n % 10 } : { tens: 0, ones: n });
const countPieces = (xs: Piece[]): Count => ({ tens: xs.filter((x) => x.ten).length, ones: xs.filter((x) => !x.ten).length });

/** Số hàng khi xếp: thanh chục trước, hạt lẻ sau. */
function rows(c: Count, cols: number): number | null {
  if (c.tens && cols < ROD) return null;
  const perRow = Math.floor(cols / ROD);
  return (c.tens ? Math.ceil(c.tens / perRow) : 0) + Math.ceil(c.ones / cols);
}
/** Cỡ ô lớn nhất để `c` nằm gọn trong khung. */
function cellFor(c: Count, w: number, h: number, max: number): number {
  for (let d = max; d > 5; d--) {
    const r = rows(c, Math.floor(w / d));
    if (r !== null && r * d <= h) return d;
  }
  return 5;
}
/** Chỗ của từng món, canh giữa khung, cùng thứ tự với `tens` (mỗi phần tử: có phải thanh chục không). */
function pack(tens: boolean[], r: Rect, d: number): Rect[] {
  const cols = Math.max(1, Math.floor(r.w / d));
  const lines: { span: number; i: number }[][] = [];
  let used = cols;
  tens.map((ten, i) => ({ ten, i })).sort((a, b) => Number(b.ten) - Number(a.ten)).forEach(({ ten, i }) => {
    const span = ten ? Math.min(ROD, cols) : 1;
    if (used + span > cols) { lines.push([]); used = 0; }
    lines.at(-1)!.push({ span, i }); used += span;
  });
  const out: Rect[] = [];
  const top = r.y + (r.h - lines.length * d) / 2;
  lines.forEach((line, row) => {
    let x = r.x + (r.w - line.reduce((s, c) => s + c.span, 0) * d) / 2;
    for (const c of line) { out[c.i] = { x, y: top + row * d, w: c.span * d, h: d }; x += c.span * d; }
  });
  return out;
}
/** Lưới n ô bằng nhau, chọn số cột cho ô vuông vắn nhất. */
function grid(r: Rect, n: number, gap = 8): Rect[] {
  let best = 1, score = 0;
  for (let cols = 1; cols <= n; cols++) {
    const lines = Math.ceil(n / cols);
    const s = Math.min((r.w - gap * (cols - 1)) / cols, ((r.h - gap * (lines - 1)) / lines) * 1.25);
    if (s > score) { score = s; best = cols; }
  }
  const lines = Math.ceil(n / best), w = (r.w - gap * (best - 1)) / best, h = Math.min((r.h - gap * (lines - 1)) / lines, w * 1.5);
  const top = r.y + (r.h - lines * h - gap * (lines - 1)) / 2;
  return Array.from({ length: n }, (_, i) => {
    const line = Math.floor(i / best), inLine = Math.min(best, n - line * best);
    return { x: r.x + (r.w - inLine * w - gap * (inLine - 1)) / 2 + (i % best) * (w + gap), y: top + line * (h + gap), w, h };
  });
}

export function sceneOf(p: LessonPicture, s: ActState, W: number, H: number, still: boolean, done: boolean): Scene {
  const out: Scene = { zones: [], spots: [], holes: [], links: [], tags: [] };
  if (p.kind === "more" || p.kind === "less") return pairScene(p, s, W, H, still, done, out);
  const tens = tierOf(p) === "tens";
  const gap = 8, head = still ? 20 : 26;
  const inner = (z: Rect, tag = true): Rect => ({ x: z.x + 5, y: z.y + (tag ? head : 5), w: z.w - 10, h: z.h - (tag ? head : 5) - 5 });
  const max = still ? 30 : W > 480 ? 48 : 36;
  // Chừa chỗ cho một thanh chục được đổi ra mười hạt lẻ.
  const room = (n: number): Count => { const c = countOf(n, tens); return tens ? { tens: c.tens, ones: c.ones + 10 } : c; };
  const home = (at: string) => s.pieces.filter((x) => x.home === at).sort((a, b) => a.id.length - b.id.length || (a.id < b.id ? -1 : 1));
  const at = (key: string) => s.pieces.filter((x) => x.at === key);
  const put = (xs: Piece[], places: Rect[]) => xs.forEach((piece, i) => out.spots.push({ ...places[i], piece }));
  /** Hạt còn ở đống đầu: đứng nguyên chỗ, lấy đi thì để hổng, để vuốt không bị trượt. */
  const stay = (key: string, r: Rect, d: number) => {
    const xs = home(key), places = pack(xs.map((x) => x.ten), r, d);
    xs.forEach((piece, i) => { if (piece.at === key) out.spots.push({ ...places[i], piece }); });
  };
  const flow = (key: string, r: Rect, d: number) => { const xs = at(key); put(xs, pack(xs.map((x) => x.ten), r, d)); };

  if (p.kind === "join") {
    const [a, b] = p.parts, hp = still ? 0 : Math.round((H - gap) * .42);
    const tray = { x: 0, y: still ? 0 : hp + gap, w: W, h: still ? H : H - hp - gap };
    const piles = [0, 1].map((i) => ({ x: i * (W + gap) / 2, y: 0, w: (W - gap) / 2, h: hp }));
    const d = Math.min(cellFor(room(a + b), tray.w - 10, tray.h - head - 5, max),
      ...(still ? [] : [a, b].map((n) => cellFor(room(n), inner(piles[0]).w, inner(piles[0]).h, max))));
    if (!still) (["a", "b"] as const).forEach((key, i) => { out.zones.push({ ...piles[i], key, look: "pile", tag: String(p.parts[i]) }); stay(key, inner(piles[i]), d); });
    out.zones.push({ ...tray, key: "tray", look: "tray", tag: "Tất cả: ?" });
    flow("tray", inner(tray), d);
    return out;
  }
  if (p.kind === "rest") {
    const frac = Math.min(.55, Math.max(.36, p.part / p.whole));
    const pw = Math.round((W - gap) * (1 - frac)), ph = Math.round((H - gap) * (1 - frac));
    const pile = still ? { x: 0, y: 0, w: pw, h: H } : { x: 0, y: 0, w: W, h: ph };
    const gone = still ? { x: pw + gap, y: 0, w: W - pw - gap, h: H } : { x: 0, y: ph + gap, w: W, h: H - ph - gap };
    const d = Math.min(cellFor(room(p.whole), inner(pile).w, inner(pile).h, max), cellFor(room(p.part), inner(gone).w, inner(gone).h, max));
    out.zones.push({ ...pile, key: "pile", look: "pile", tag: done ? "Còn lại: ?" : `Có ${p.whole}` }, { ...gone, key: "gone", look: "gone", tag: `Cho đi ${p.part}` });
    stay("pile", inner(pile), d);
    // Đổi thanh chục sinh hạt mới ngay chỗ cũ (đã nằm trong home). Ô trống bên "cho đi" đúng bằng số của đề.
    const got = at("gone"), left = p.part - got.reduce((n, x) => n + (x.ten ? 10 : 1), 0);
    const holes = countOf(left, tens), shape = [...got.map((x) => x.ten), ...Array<boolean>(holes.tens).fill(true), ...Array<boolean>(holes.ones).fill(false)];
    const places = pack(shape, inner(gone), d);
    put(got, places);
    out.holes = places.slice(got.length);
    return out;
  }
  const boxes = p.kind === "groups" ? p.groups : p.kind === "share" ? p.parts : p.whole / p.each;
  const each = p.kind === "share" ? p.whole / p.parts : p.each;
  const hasPile = p.kind !== "groups" && !still;
  const ph = hasPile ? Math.round((H - gap) * .36) : 0;
  const pile = { x: 0, y: 0, w: W, h: ph };
  const top = hasPile ? ph + gap : p.kind === "share" ? 0 : still ? 20 : 30;
  const cells = grid({ x: 0, y: top, w: W, h: H - top }, boxes, boxes > 6 ? 5 : 8);
  const boxTag = p.kind === "share" ? "?" : String(p.each);
  const boxHead = still || cells[0].h < 80 ? 17 : head;
  const inBox = (z: Rect): Rect => ({ x: z.x + 3, y: z.y + boxHead, w: z.w - 6, h: z.h - boxHead - 3 });
  const d = Math.min(cellFor(room(each), inBox(cells[0]).w, inBox(cells[0]).h, max),
    ...(hasPile ? [cellFor(room(p.whole), inner(pile).w, inner(pile).h, max)] : []));
  if (hasPile) { out.zones.push({ ...pile, key: "pile", look: "pile", tag: `Có ${p.whole}` }); stay("pile", inner(pile), d); }
  const filled = new Set(s.pieces.map((x) => x.at));
  cells.forEach((c, i) => {
    const box = boxName(i), key = `box:${box}`, full = filled.has(key);
    // Số túi là chỗ cần tìm: chỉ bày túi đã gói và một chỗ chờ.
    if (p.kind === "fit" && !full && (still || done || i > 0 && !filled.has(`box:${boxName(i - 1)}`))) return;
    out.zones.push({ ...c, key, box, look: p.kind === "share" ? "plate" : full ? (p.kind === "fit" ? "bag" : "box") : "ghost", tag: p.kind === "share" || full ? boxTag : "+" });
    flow(key, inBox(c), d);
  });
  if (p.kind === "groups") out.tags.push({ x: "right", y: "top", text: "Tất cả: ?" }, { x: "left", y: "top", text: `${p.groups} nhóm` });
  if (p.kind === "fit" && still) out.tags.push({ x: "right", y: "bottom", text: "? túi" });
  return out;
}

/** Nhiều hơn, ít hơn: hai hàng thẳng cột, ghép thì khép lại, phần dư nhô lên. */
function pairScene(p: LessonPicture & { kind: "more" | "less" }, s: ActState, W: number, H: number, still: boolean, done: boolean, out: Scene): Scene {
  const row = (side: "top" | "bot") => s.pieces.filter((x) => x.home === side).sort((a, b) => a.id.length - b.id.length || (a.id < b.id ? -1 : 1));
  const top = row("top"), bot = row("bot");
  const [long, short] = p.kind === "more" ? [bot, top] : [top, bot];
  // Ghép đúng theo cách máy đi: hạt trên thứ mấy đi với hạt dưới cùng cỡ đầu tiên còn lẻ.
  const free = [...bot];
  const mate = new Map<Piece, Piece>();
  for (const t of top) { const i = free.findIndex((x) => x.ten === t.ten); if (i >= 0) { const [b] = free.splice(i, 1); mate.set(p.kind === "more" ? b : t, p.kind === "more" ? t : b); } }
  const head = still ? 20 : 30, gap = 6;
  const box = { x: gap, y: head, w: W - gap * 2, h: H - head * 2 };
  const shape = long.map((x) => x.ten);
  const need = (d: number) => { const cols = Math.floor(box.w / d); const r = rows(countPieces(long), cols); return r === null ? Infinity : r * d * 2.7; };
  let d = still ? 24 : W > 480 ? 46 : 34;
  while (d > 6 && need(d) > box.h) d--;
  const lineH = d * 2.7, flat = pack(shape, { ...box, h: need(d) / 2.7 }, d);
  const y0 = box.y + Math.max(0, (box.h - need(d)) / 2);
  // Hàng dài phải xuống dòng thì mỗi dòng một dải nền: thấy rõ hạt trên nào đi với hạt dưới nào.
  const lineCount = Math.round((need(d) / 2.7) / d);
  if (lineCount > 1) for (let n = 0; n < lineCount; n++) out.zones.push({ key: `line${n}`, look: "pile", x: box.x, y: y0 + n * lineH - d * .1, w: box.w, h: lineH - 3 });
  long.forEach((x, i) => {
    const line = Math.round((flat[i].y - box.y) / d), y = y0 + line * lineH;
    const other = mate.get(x), tp = p.kind === "more" ? other : x, bt = p.kind === "more" ? x : other;
    const joined = tp?.at === "pair-top";
    const extra = !other && done;
    if (tp) out.spots.push({ ...flat[i], y: y + (joined ? d * .4 : 0), piece: tp, lift: extra && p.kind === "less" });
    if (bt) out.spots.push({ ...flat[i], y: y + (joined ? d * 1.32 : d * 1.72), piece: bt, lift: extra && p.kind === "more" });
    if (joined) out.links.push({ x: flat[i].x + flat[i].w / 2 - 2, y: y + d * 1.25, w: 4, h: d * .3 });
  });
  out.tags.push({ x: "left", y: "top", text: `${p.base}` }, { x: "left", y: "bottom", text: "?" });
  if (done) out.tags.push({ x: "right", y: p.kind === "more" ? "bottom" : "top", text: `${p.kind === "more" ? "Nhiều" : "Ít"} hơn ${p.diff}` });
  return out;
}
