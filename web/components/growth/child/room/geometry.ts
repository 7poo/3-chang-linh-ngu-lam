// Hai bố cục của phòng (docs/34 mục 5): dọc cho điện thoại, ngang cho màn rộng. Mọi số theo hệ tọa độ của bản vẽ.
import { SPOTS, type Spot } from "@/lib/companion/room";

export type Box = { x: number; y: number; w: number; h: number };
export type Layout = {
  id: "doc" | "ngang"; W: number; H: number; floor: number;
  window: Box; mail: Box; shelf: Box; lac: Box;
  plank: { x: number; y: number; w: number };
  rug: { cx: number; cy: number; rx: number; ry: number };
  spots: Record<Spot, Box>;
};
const boxes = (list: [number, number, number, number][]) =>
  Object.fromEntries(SPOTS.map((s, i) => { const [x, y, w, h] = list[i]; return [s, { x, y, w, h }]; })) as Record<Spot, Box>;

export const PORTRAIT: Layout = {
  id: "doc", W: 360, H: 540, floor: 374,
  window: { x: 6, y: 10, w: 244, h: 167 }, mail: { x: 256, y: 8, w: 98, h: 86 }, shelf: { x: 256, y: 96, w: 98, h: 90 },
  lac: { x: 106, y: 362, w: 148, h: 162 }, plank: { x: 8, y: 344, w: 344 }, rug: { cx: 180, cy: 510, rx: 150, ry: 25 },
  spots: boxes([[20, 194, 94, 78], [133, 188, 94, 78], [246, 194, 94, 78], [14, 278, 80, 67], [98, 278, 80, 67], [182, 278, 80, 67], [266, 278, 80, 67], [8, 410, 98, 100], [254, 410, 98, 100]]),
};

export const LANDSCAPE: Layout = {
  id: "ngang", W: 960, H: 600, floor: 428,
  window: { x: 34, y: 34, w: 366, h: 250 }, mail: { x: 838, y: 50, w: 110, h: 120 }, shelf: { x: 824, y: 290, w: 128, h: 178 },
  lac: { x: 385, y: 330, w: 220, h: 241 }, plank: { x: 418, y: 300, w: 400 }, rug: { cx: 495, cy: 550, rx: 300, ry: 40 },
  spots: boxes([[438, 62, 110, 90], [564, 46, 110, 90], [690, 62, 110, 90], [426, 214, 92, 87], [522, 214, 92, 87], [618, 214, 92, 87], [714, 214, 92, 87], [190, 412, 134, 134], [662, 412, 134, 134]]),
};

export const SPOT_NAME: Record<Spot, string> = {
  "tuong-1": "Khung tranh trái", "tuong-2": "Khung tranh giữa", "tuong-3": "Khung tranh phải",
  "ke-1": "Kệ, ô một", "ke-2": "Kệ, ô hai", "ke-3": "Kệ, ô ba", "ke-4": "Kệ, ô bốn",
  "san-1": "Sàn bên trái", "san-2": "Sàn bên phải",
};
export const isFrame = (s: Spot) => s.startsWith("tuong");
