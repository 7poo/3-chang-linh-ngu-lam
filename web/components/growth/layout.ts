// Vị trí trên các cảnh vẽ của "cuốn sổ lớn lên" (docs/29). Thuần, tất định (không Math.random): cùng dữ liệu thì cùng hình.
// Mọi toạ độ theo khung vẽ rộng W=360; nút HTML đặt theo % chiều ngang và px chiều cao đã nhân tỉ lệ.
export const W = 360;

/** Số nhỏ ổn định 0..1 từ một chuỗi (ngày, id): dùng để nghiêng, lệch cho đỡ đều tăm tắp. */
export function jitter(seed: string, salt = 0): number {
  let h = 2166136261 ^ salt;
  for (let i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
  h ^= h >>> 13; h = Math.imul(h, 1274126177); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
export const tilt = (seed: string, max: number) => Math.round((jitter(seed, 7) * 2 - 1) * max * 10) / 10;

export type Box = { x: number; y: number; w: number; h: number };
export const overlaps = (a: Box, b: Box) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

// ---- Năm: con đường ----
export const ROW = 78, ROAD_TOP = 92, ROAD_BOTTOM = 64, STONE = 52, STICKER = 26, SIGN_H = 62;
export const roadHeight = () => ROAD_TOP + 11 * ROW + ROAD_BOTTOM;
/** Tâm phiến đá của tháng 1..12. Tháng 1 ở dưới cùng; đường uốn chữ S, đá lần lượt phải rồi trái. */
export function stonePos(month: number): { x: number; y: number; side: "left" | "right" } {
  const i = month - 1;
  const right = i % 2 === 0;
  const wave = [0, 6, -8, 4, -4, 8, -6, 2, 6, -8, 4, 0][i];
  return { x: (right ? 246 : 114) + wave, y: ROAD_TOP + (11 - i) * ROW, side: right ? "right" : "left" };
}
/** Đường cong đi qua các đá, từ dưới lên; `from`,`to` là tháng. */
export function roadPath(from = 1, to = 12): string {
  const p = [] as string[];
  for (let m = from; m <= to; m++) {
    const c = stonePos(m);
    if (m === from) { p.push(`M${c.x} ${c.y}`); continue; }
    const a = stonePos(m - 1), mid = (a.y + c.y) / 2;
    p.push(`C${a.x} ${mid} ${c.x} ${mid} ${c.x} ${c.y}`);
  }
  return p.join(" ");
}
/** Bảng gỗ của cột mốc: nằm ở phía đối diện phiến đá nên không đè lên đá hay hình dán. */
export function signBox(month: number): Box {
  const s = stonePos(month);
  const y = s.y - SIGN_H / 2;
  if (s.side === "right") return { x: 8, y, w: s.x - STONE / 2 - 14 - 8, h: SIGN_H };
  const x = s.x + STONE / 2 + 14;
  return { x, y, w: W - 8 - x, h: SIGN_H };
}
export const stoneBox = (month: number): Box => { const s = stonePos(month); return { x: s.x - STONE / 2, y: s.y - STONE / 2, w: STONE, h: STONE }; };
/** Tối đa ba hình dán ở phía ngoài phiến đá (cùng phía mép giấy). */
export function stickerBoxes(month: number, n: number): Box[] {
  const s = stonePos(month), dir = s.side === "right" ? 1 : -1;
  const spots = [[41, -20], [68, 4], [41, 28]];
  return spots.slice(0, Math.max(0, Math.min(3, n))).map(([dx, dy]) => ({ x: s.x + dir * dx - STICKER / 2, y: s.y + dy - STICKER / 2, w: STICKER, h: STICKER }));
}

// ---- Tháng: lịch ----
/** Ô lịch của tháng, tuần bắt đầu Thứ Hai; null là ô trống đầu/cuối. */
export function monthCells(year: number, month: number): (string | null)[] {
  const first = (new Date(year, month - 1, 1).getDay() + 6) % 7;
  const days = new Date(year, month, 0).getDate();
  const cells: (string | null)[] = Array(first).fill(null);
  for (let d = 1; d <= days; d++) cells.push(`${year}-${String(month).padStart(2, "0")}-${String(d).padStart(2, "0")}`);
  while (cells.length % 7) cells.push(null);
  return cells;
}

// ---- Tâm tư: bầu trời ----
export type CloudSpot = { side: "left" | "right"; width: number; shift: number };
/** Mây to nhỏ theo độ dài câu (không theo "mức" cảm xúc), xếp so le. width tính theo % khung. */
export function cloudSpot(text: string, index: number, seed: string): CloudSpot {
  const len = text.trim().length;
  const width = Math.min(94, Math.max(62, 58 + Math.round(len / 2.6)));
  const side = index % 2 === 0 ? "left" : "right";
  const room = 100 - width;
  return { side, width, shift: Math.round(jitter(seed, 3) * Math.min(room, 8)) };
}

// ---- Kĩ năng: cái cây ----
/** Năm cành: điểm đầu, điểm uốn, điểm ngọn trên khung 360x360. */
export const BRANCHES = [
  { from: [176, 262], mid: [116, 262], tip: [46, 224] },
  { from: [174, 214], mid: [128, 176], tip: [62, 116] },
  { from: [180, 176], mid: [172, 108], tip: [178, 46] },
  { from: [186, 214], mid: [234, 172], tip: [298, 112] },
  { from: [184, 262], mid: [246, 260], tip: [314, 222] },
] as const;
function onBranch(b: number, t: number): { x: number; y: number; dx: number; dy: number } {
  const { from, mid, tip } = BRANCHES[b], u = 1 - t;
  const x = u * u * from[0] + 2 * u * t * mid[0] + t * t * tip[0];
  const y = u * u * from[1] + 2 * u * t * mid[1] + t * t * tip[1];
  const dx = 2 * u * (mid[0] - from[0]) + 2 * t * (tip[0] - mid[0]);
  const dy = 2 * u * (mid[1] - from[1]) + 2 * t * (tip[1] - mid[1]);
  const n = Math.hypot(dx, dy) || 1;
  return { x, y, dx: dx / n, dy: dy / n };
}
export const TREE_MAX = 9;
/** Chỗ mọc lá/hoa/nụ thứ i trên cành b: dọc cành, lần lượt hai bên. Tối đa TREE_MAX (còn lại đọc trong danh sách). */
export function leafPos(branch: number, i: number): { x: number; y: number; angle: number } {
  const k = i % TREE_MAX;
  const t = 1 - (k % TREE_MAX) * 0.075;
  const p = onBranch(branch, t);
  const side = k % 2 === 0 ? 1 : -1;
  const off = k === 0 ? 0 : 13;
  return {
    x: Math.round((p.x - p.dy * side * off) * 10) / 10,
    y: Math.round((p.y + p.dx * side * off) * 10) / 10,
    angle: Math.round((Math.atan2(p.dy, p.dx) * 180) / Math.PI + side * (k === 0 ? 0 : 55)),
  };
}

// ---- Sức khỏe: vòng cung một ngày ----
export type Slot = "sang" | "trua" | "chieu" | "toi";
export const SLOTS: Slot[] = ["sang", "trua", "chieu", "toi"];
export const slotOf = (hour: number): Slot => (hour >= 5 && hour < 11 ? "sang" : hour >= 11 && hour < 14 ? "trua" : hour >= 14 && hour < 18 ? "chieu" : "toi");
/** Vòng ngày có bốn buổi và một chỗ trung tính "Trong ngày" cho chuyện không rõ lúc nào. */
export type DaySlot = Slot | "trong_ngay";
/**
 * Giờ chỉ đáng tin với việc và bài trong app (lúc làm xong). Giờ của mục nhật ký là lúc GÕ, không phải lúc chuyện xảy ra,
 * và các chủ đề như vận động, ăn uống không nói buổi nào: chỉ giấc ngủ chắc chắn thuộc buổi tối. Không đoán.
 */
export function daySlot(e: { source: string; time: string | null; topic: string | null }): DaySlot {
  if (e.topic === "ngu") return "toi";
  return e.source !== "entry" && e.time ? slotOf(+e.time.slice(0, 2)) : "trong_ngay";
}
export const ARC = { cx: 180, cy: 190, r: 146 };
/** Điểm trên vòng cung, t từ 0 (mặt trời mọc, trái) tới 1 (mặt trăng, phải). */
export function arcPoint(t: number): { x: number; y: number } {
  const a = Math.PI * (1 - t);
  return { x: Math.round((ARC.cx + ARC.r * Math.cos(a)) * 10) / 10, y: Math.round((ARC.cy - ARC.r * Math.sin(a)) * 10) / 10 };
}
export const SLOT_T: Record<Slot, number> = { sang: 0.14, trua: 0.39, chieu: 0.64, toi: 0.89 };
