// Hình SVG (đã làm sạch ở máy chủ) thành ảnh vẽ lên canvas; chưa có hình thì một khối tròn có mặt đứng tạm.
import type { Sprites } from "@/lib/lac/contract";

const RES = 384;
export type Art = Map<string, { svg: string; img: HTMLCanvasElement | null }>;

export const svgUrl = (svg: string): string => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

/** Mỗi hình mô hình vẽ chừa lề một kiểu (con cá bé tí, cái bánh tràn khung): cắt sát nét rồi phóng cho đầy, cỡ trên màn mới đều nhau. */
function fit(c: HTMLCanvasElement): HTMLCanvasElement {
  const { data } = c.getContext("2d", { willReadFrequently: true })!.getImageData(0, 0, RES, RES);
  let x0 = RES, y0 = RES, x1 = 0, y1 = 0;
  for (let y = 0; y < RES; y += 2) for (let x = 0; x < RES; x += 2) if (data[(y * RES + x) * 4 + 3] > 24) {
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  const side = Math.max(x1 - x0, y1 - y0) + 6;
  if (x1 <= x0 || side > RES * 0.96) return c;
  const out = document.createElement("canvas");
  out.width = out.height = RES;
  // Canh đáy để chân nhân vật chạm đất.
  out.getContext("2d")!.drawImage(c, (x0 + x1) / 2 - side / 2, y1 + 4 - side, side, side, 0, 0, RES, RES);
  return out;
}

/** Vẽ sẵn mỗi hình một lần ra canvas phụ: vẽ SVG thẳng mỗi khung hình thì máy yếu giật. */
export function loadArt(art: Art, sprites: Sprites): void {
  for (const [key, svg] of Object.entries(sprites)) {
    if (art.get(key)?.svg === svg) continue;
    const entry: { svg: string; img: HTMLCanvasElement | null } = { svg, img: art.get(key)?.img ?? null };
    art.set(key, entry);
    const img = new Image(RES, RES);
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = c.height = RES;
      // width/height cho Firefox biết cỡ gốc.
      c.getContext("2d")!.drawImage(img, 0, 0, RES, RES);
      entry.img = fit(c);
    };
    img.src = svgUrl(svg.replace("<svg", `<svg width="${RES}" height="${RES}"`));
  }
}

const TINT = ["#ffd166", "#7bdff2", "#b2f7a0", "#ffa6c9", "#c9b6ff", "#ff9f68"];
export function placeholder(g: CanvasRenderingContext2D, key: string, good: boolean, r: number): void {
  const n = key === "hero" ? 1 : key === "boss" ? 4 : key.charCodeAt(0);
  g.fillStyle = good ? TINT[n % TINT.length] : "#9a8fa6";
  g.strokeStyle = "#1f2a44";
  g.lineWidth = Math.max(2, r * 0.1);
  g.beginPath();
  if (good) g.arc(0, 0, r, 0, Math.PI * 2);
  else for (let i = 0; i <= 16; i++) {
    const a = (i / 16) * Math.PI * 2, k = i % 2 ? 0.82 : 1.05;
    g.lineTo(Math.cos(a) * r * k, Math.sin(a) * r * k);
  }
  g.fill();
  g.stroke();
  g.fillStyle = "#1f2a44";
  for (const x of [-0.32, 0.32]) { g.beginPath(); g.arc(x * r, -0.12 * r, r * 0.12, 0, Math.PI * 2); g.fill(); }
  g.beginPath();
  if (good) g.arc(0, 0.16 * r, r * 0.3, 0.15 * Math.PI, 0.85 * Math.PI);
  else g.arc(0, 0.62 * r, r * 0.3, 1.2 * Math.PI, 1.8 * Math.PI);
  g.stroke();
}
