// Lõi dựng hình: mỗi loại hình là một hàm thuần trả về "cảnh" (danh sách nét, chữ, hình nhỏ). Không JSX để node test nạp được.

/** ids: chỉ cần một mã đã hiện là phần này hiện. need: phải hiện đủ (mũi tên nối hai nút). */
/** own: mã nào tính phần này vào khung bao (chiếu sáng, phóng to, chạm). Bỏ trống là mọi mã trong ids. */
type Base = { ids: string[]; need?: string[]; own?: string[]; cls: string };
export type Prim =
  | (Base & { t: "path"; d: string; box: Box; draw?: boolean })
  | (Base & { t: "text"; x: number; y: number; s: string; size: number; bold?: boolean; anchor: "start" | "middle" | "end"; box: Box; len?: number })
  | (Base & { t: "icon"; name: string; x: number; y: number; s: number; box: Box })
  /** Chấm đi một vòng theo đường `d` (chu vi). */
  | (Base & { t: "walk"; d: string; box: Box });
export type Box = { x: number; y: number; w: number; h: number };
export type Scene = { w: number; h: number; items: Prim[] };

export const fin = (v: number, d = 0) => (Number.isFinite(v) ? v : d);
export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, fin(v, a)));
export const r1 = (v: number) => Math.round(fin(v) * 10) / 10;

// Bề rộng chữ (đơn vị trên 100) đo từ Segoe UI đậm, cộng dư 5% cho phông Android.
const NARROW: Record<string, number> = { i: 29, j: 29, l: 29, I: 33, f: 40, t: 40, r: 41, " ": 28, ".": 28, ",": 28, ":": 28, ";": 28, "!": 34, "(": 38, ")": 38, "/": 45, "-": 41, "²": 41, "³": 41 };
const WIDE: Record<string, number> = { m: 93, w: 81, M: 97, W: 101, "%": 88, "+": 72, "−": 72, "×": 72, "=": 72 };
export function textWidth(s: string, size: number, bold = false): number {
  let u = 0;
  for (const ch of s.normalize("NFC")) {
    const base = ch.normalize("NFD")[0];
    u += NARROW[ch] ?? WIDE[ch] ?? NARROW[base] ?? WIDE[base] ?? (base >= "A" && base <= "Z" || ch === "Đ" ? 72 : 61);
  }
  return (u * size * (bold ? 1.05 : 0.98)) / 100;
}

/** Các từ của một chuỗi; "100 000" là một số nên không bị tách. */
export const wordsOf = (s: string) => s.trim().split(/(?<!\d) +| +(?!\d{3}(?!\d))/);
/** Bề rộng từ dài nhất: khung chứa chữ không được hẹp hơn. */
export const longestWord = (s: string, size: number, bold = false) => Math.max(0, ...wordsOf(s).map((w) => textWidth(w, size, bold)));

/**
 * Ngắt dòng theo từ, KHÔNG cắt giữa từ: từ dài hơn maxW thì dòng đó rộng hơn và nơi gọi phải nới chỗ.
 * Chỉ cắt khi một từ rộng hơn cả hình (`figure`).
 */
export function wrap(s: string, size: number, maxW: number, bold = false, figure = 300): string[] {
  const words: string[] = [], limit = Math.max(maxW, figure);
  for (const w of wordsOf(s)) {
    let rest = w;
    while (rest.length > 1 && textWidth(rest, size, bold) > limit) {
      let n = rest.length - 1;
      while (n > 1 && textWidth(rest.slice(0, n), size, bold) > limit) n--;
      words.push(rest.slice(0, n));
      rest = rest.slice(n);
    }
    words.push(rest);
  }
  const lines: string[] = [];
  for (const w of words) {
    const last = lines[lines.length - 1];
    if (last !== undefined && textWidth(`${last} ${w}`, size, bold) <= maxW) lines[lines.length - 1] = `${last} ${w}`;
    else lines.push(w);
  }
  return lines;
}
/** Chiều rộng khối chữ sau khi ngắt. */
export const blockWidth = (lines: string[], size: number, bold = false) => Math.max(0, ...lines.map((l) => textWidth(l, size, bold)));

/** Số giả ngẫu nhiên tất định theo tọa độ: nét run tay mà lần vẽ nào cũng như nhau. */
const jit = (a: number, b: number) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v) - 0.5; };

export type Pt = [number, number];
/** Một cạnh hơi cong như vẽ tay. */
function seg(a: Pt, b: Pt, amp = 1.6): string {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const k = len < 14 ? 0 : jit(mx, my) * amp * 2;
  return `Q${r1(mx - ((b[1] - a[1]) / len) * k)} ${r1(my + ((b[0] - a[0]) / len) * k)} ${r1(b[0])} ${r1(b[1])}`;
}
export const lineD = (a: Pt, b: Pt, amp?: number) => `M${r1(a[0])} ${r1(a[1])}${seg(a, b, amp)}`;
export const polyD = (pts: Pt[], close = true, amp?: number) => {
  let d = `M${r1(pts[0][0])} ${r1(pts[0][1])}`;
  for (let i = 1; i < pts.length; i++) d += seg(pts[i - 1], pts[i], amp);
  return close ? `${d}${seg(pts[pts.length - 1], pts[0], amp)}Z` : d;
};
export const rrectD = (x: number, y: number, w: number, h: number, r = 8) => {
  const k = Math.max(0, Math.min(r, w / 2, h / 2));
  return `M${r1(x + k)} ${r1(y)}H${r1(x + w - k)}Q${r1(x + w)} ${r1(y)} ${r1(x + w)} ${r1(y + k)}V${r1(y + h - k)}Q${r1(x + w)} ${r1(y + h)} ${r1(x + w - k)} ${r1(y + h)}H${r1(x + k)}Q${r1(x)} ${r1(y + h)} ${r1(x)} ${r1(y + h - k)}V${r1(y + k)}Q${r1(x)} ${r1(y)} ${r1(x + k)} ${r1(y)}Z`;
};
export const circleD = (cx: number, cy: number, r: number) => `M${r1(cx - r)} ${r1(cy)}a${r1(r)} ${r1(r)} 0 1 0 ${r1(2 * r)} 0a${r1(r)} ${r1(r)} 0 1 0 ${r1(-2 * r)} 0Z`;

export function union(boxes: Box[]): Box | null {
  if (!boxes.length) return null;
  const x = Math.min(...boxes.map((b) => b.x)), y = Math.min(...boxes.map((b) => b.y));
  return { x, y, w: Math.max(...boxes.map((b) => b.x + b.w)) - x, h: Math.max(...boxes.map((b) => b.y + b.h)) - y };
}
export const overlaps = (a: Box, b: Box, gap = 0) => a.x < b.x + b.w + gap && b.x < a.x + a.w + gap && a.y < b.y + b.h + gap && b.y < a.y + a.h + gap;
const boxOfPts = (pts: Pt[]): Box => union(pts.map(([x, y]) => ({ x, y, w: 0, h: 0 })))!;

export type TextOpts = { size?: number; bold?: boolean; anchor?: "start" | "middle" | "end"; cls?: string; need?: string[]; len?: number };

/** Gom nét vẽ. Chữ đặt theo TÂM dòng (cy) cho dễ canh. */
export class Canvas {
  items: Prim[] = [];
  path(ids: string[], cls: string, d: string, box: Box, draw = !/\bdash\b/.test(cls), need?: string[]) {
    this.items.push({ t: "path", ids, cls, d, box, draw, need });
  }
  line(ids: string[], cls: string, a: Pt, b: Pt, amp?: number, need?: string[]) { this.path(ids, cls, lineD(a, b, amp), boxOfPts([a, b]), undefined, need); }
  poly(ids: string[], cls: string, pts: Pt[], close = true, amp?: number) { this.path(ids, cls, polyD(pts, close, amp), boxOfPts(pts)); }
  rect(ids: string[], cls: string, x: number, y: number, w: number, h: number, r = 8) { this.path(ids, cls, rrectD(x, y, w, h, r), { x, y, w, h }); }
  circle(ids: string[], cls: string, cx: number, cy: number, r: number) { this.path(ids, cls, circleD(cx, cy, r), { x: cx - r, y: cy - r, w: 2 * r, h: 2 * r }); }
  icon(ids: string[], name: string, x: number, y: number, s: number) { this.items.push({ t: "icon", ids, cls: "", name, x, y, s, box: { x, y, w: s, h: s } }); }
  text(ids: string[], x: number, cy: number, s: string, o: TextOpts = {}) {
    const { size = 17, bold = false, anchor = "middle", cls = "t", need, len } = o;
    const w = len ?? textWidth(s, size, bold);
    const left = anchor === "middle" ? x - w / 2 : anchor === "end" ? x - w : x;
    this.items.push({ t: "text", ids, need, cls, x: r1(x), y: r1(cy + size * 0.35), s, size, bold, anchor, len, box: { x: left, y: cy - size * 0.6, w, h: size * 1.2 } });
  }
  /** Nhiều dòng, canh giữa quanh cy. Trả về chiều cao khối. */
  lines(ids: string[], x: number, cy: number, lines: string[], o: TextOpts = {}): number {
    const lh = (o.size ?? 17) * 1.25;
    lines.forEach((l, i) => this.text(ids, x, cy + (i - (lines.length - 1) / 2) * lh, l, o));
    return lines.length * lh;
  }
  /** Khung nhìn ôm sát mọi nét, thêm lề; bề ngang không hẹp hơn minW (chữ không bị phóng quá to). */
  scene(minW = 0, pad = 12): Scene {
    const b = union(this.items.map((p) => p.box)) ?? { x: 0, y: 0, w: 100, h: 60 };
    const w = Math.max(b.w + pad * 2, minW), h = b.h + pad * 2;
    return { w: r1(w), h: r1(h), items: this.items.map((p) => shift(p, (w - b.w) / 2 - b.x, pad - b.y)) };
  }
}

/** Dời một nét. Đường dùng tọa độ tuyệt đối (M Q H V a Z) nên dời được theo từng lệnh. */
export function shift(p: Prim, dx: number, dy: number): Prim {
  const box = { x: p.box.x + dx, y: p.box.y + dy, w: p.box.w, h: p.box.h };
  if (p.t === "text" || p.t === "icon") return { ...p, x: r1(p.x + dx), y: r1(p.y + dy), box };
  return { ...p, d: moveD(p.d, dx, dy), box };
}
export function moveD(d: string, dx: number, dy: number): string {
  return d.replace(/([MLQCHVaZ])([^MLQCHVaZ]*)/g, (_, c: string, args: string) => {
    if (c === "a" || c === "Z") return c + args;
    const n = args.trim().split(/[ ,]+/).map(Number);
    return c + n.map((v, i) => r1(v + (c === "H" ? dx : c === "V" ? dy : i % 2 ? dy : dx))).join(" ");
  });
}

/**
 * Xếp nhãn theo làn ngang: mỗi nhãn muốn đứng ở cx, rộng w; không đè nhau, không ra ngoài [lo, hi].
 * Trả về tâm mới và số làn cho từng nhãn (cùng thứ tự đầu vào).
 */
export function packLanes(items: { cx: number; w: number }[], lo: number, hi: number, gap = 6): { x: number; lane: number }[] {
  const out = items.map(() => ({ x: 0, lane: 0 }));
  const ends: number[] = [];
  items.map((it, i) => ({ ...it, i })).sort((a, b) => a.cx - b.cx).forEach(({ cx, w, i }) => {
    const want = clamp(cx - w / 2, lo, Math.max(lo, hi - w));
    let lane = ends.findIndex((e) => e + gap <= want);
    let left = want;
    if (lane < 0) {
      // Xích sang phải một chút thì vẫn ở làn cũ; xa quá thì mở làn mới.
      lane = ends.findIndex((e) => e + gap - want <= Math.min(30, w / 2) && e + gap + w <= hi);
      if (lane >= 0) left = ends[lane] + gap;
      else lane = ends.length;
    }
    ends[lane] = left + w;
    out[i] = { x: left + w / 2, lane };
  });
  return out;
}

/** Nhãn một dòng nào còn đè nhãn khác thì nhích ra chỗ trống gần nhất. */
export function declutter(items: Prim[], gap = 0) {
  const done: Box[] = [];
  for (const p of items) {
    if (p.t !== "text") continue;
    if (done.some((b) => overlaps(p.box, b, gap))) {
      search: for (let d = 6; d <= 240; d += 6) {
        for (const [ux, uy] of [[0, -1], [0, 1], [1, 0], [-1, 0], [1, -1], [-1, -1], [1, 1], [-1, 1]]) {
          const box = { ...p.box, x: p.box.x + ux * d, y: p.box.y + uy * d };
          if (done.every((b) => !overlaps(box, b, gap))) { p.x = r1(p.x + ux * d); p.y = r1(p.y + uy * d); p.box = box; break search; }
        }
      }
    }
    done.push(p.box);
  }
}
