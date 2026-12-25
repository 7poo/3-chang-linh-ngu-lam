import type { BoardView } from "../../lib/tutor/contract.ts";
import { union, type Box, type Prim, type Scene } from "./core.ts";
import { barsScene } from "./bars.ts";
import { columnScene } from "./column.ts";
import { shapeScene, solidScene } from "./shape.ts";
import { chartScene, clockScene, lineScene, placesScene, tableScene } from "./charts.ts";
import { fractionScene, itemsScene, sentenceScene } from "./objects.ts";
import { flowScene } from "./flow.ts";

export type { Box, Prim, Scene } from "./core.ts";

/**
 * Cảnh của một hình ở bề rộng `width` (px). `shown` chỉ ảnh hưởng những phần cần chỗ riêng (hình khai triển).
 * `height`: khung chứa cao cố định. Hình cao quá thì thử dàn rộng hơn hoặc gọn lại, lấy cách cho chữ to nhất.
 */
export function layoutBoard(board: BoardView, width: number, shown: ReadonlySet<string> = new Set(), height?: number): Scene {
  const W = Math.max(320, Math.min(Number.isFinite(width) ? width : 360, 660));
  let best = scene(board, W, shown);
  if (!height || !(height > 0)) return best;
  const zoomOf = (s: Scene) => Math.min(1, width / s.w, height / s.h);
  for (const w of [W, 480, 560, 660]) {
    if (zoomOf(best) >= 0.999) break;
    if (w < W) continue;
    const next = scene(board, w, shown, height);
    if (zoomOf(next) > zoomOf(best) + 0.01) best = next;
  }
  return best;
}

function scene(board: BoardView, W: number, shown: ReadonlySet<string>, H?: number): Scene {
  switch (board.kind) {
    case "bars": return barsScene(board, W);
    case "column": return columnScene(board, W);
    case "fraction": return fractionScene(board, W);
    case "line": return lineScene(board, W);
    case "places": return placesScene(board, W);
    case "shape": return shapeScene(board, W, H);
    case "solid": return solidScene(board, W, shown.has("net"), H);
    case "chart": return chartScene(board, W);
    case "clock": return clockScene(board, W);
    case "items": return itemsScene(board, W);
    case "sentence": return sentenceScene(board, W);
    case "flow": return flowScene(board, W);
    case "table": return tableScene(board, W);
    default: return { w: W, h: 80, items: [] };
  }
}

export const isShown = (p: Prim, shown: ReadonlySet<string>) => p.ids.some((i) => shown.has(i)) && (p.need ?? []).every((i) => shown.has(i));
/** Nét mới: có mã vừa hiện và trước đó chưa hiện nhờ mã nào khác. */
export function isFresh(p: Prim, shown: ReadonlySet<string>, fresh: ReadonlySet<string>): boolean {
  if (!fresh.size || !isShown(p, shown)) return false;
  const before = new Set([...shown].filter((i) => !fresh.has(i)));
  return !isShown(p, before);
}

/** Khung bao của một phần tử: ưu tiên nét mang mã đó ở đầu (mã hàng thì gom cả hàng). */
export function elementBox(scene: Scene, id: string, shown?: ReadonlySet<string>): Box | null {
  return union(scene.items.filter((p) => (p.own ?? p.ids).includes(id) && (!shown || isShown(p, shown))).map((p) => p.box));
}

/** Khung nhìn khi phóng to: ôm các phần tử, cùng tỉ lệ với cả hình, phóng tối đa 2,2 lần. */
export function zoomBox(scene: Scene, ids: string[], shown?: ReadonlySet<string>): Box {
  const full = { x: 0, y: 0, w: scene.w, h: scene.h };
  const boxes = ids.map((id) => elementBox(scene, id, shown)).filter((b): b is Box => !!b);
  const b = union(boxes);
  if (!b) return full;
  const k = Math.min(1, Math.max(1 / 2.2, (b.w + 40) / scene.w, (b.h + 40) / scene.h));
  const w = scene.w * k, h = scene.h * k;
  const at = (center: number, size: number, max: number) => Math.max(0, Math.min(center - size / 2, max - size));
  return { x: at(b.x + b.w / 2, w, scene.w), y: at(b.y + b.h / 2, h, scene.h), w, h };
}

/** Đang hỏi chạm thì tên vai của phần được hỏi là đáp án: ẩn đi, chỉ giữ tên trung tính một ký tự (A, B, 1). */
export function hideRoles(board: BoardView, targets: readonly string[]): BoardView {
  if (board.kind !== "sentence") return board;
  return { ...board, spans: board.spans.map((s) => (targets.includes(s.id) && [...s.role.trim()].length > 1 ? { ...s, role: "" } : s)) };
}

/** Các khung của phần nhìn thấy của một phần tử; nét mảnh được tính dày tối thiểu 8. */
export function elementBoxes(scene: Scene, id: string, shown?: ReadonlySet<string>): Box[] {
  return scene.items.filter((p) => (p.own ?? p.ids).includes(id) && (!shown || isShown(p, shown))).map(({ box: b }) => (
    { x: b.x - Math.max(0, 8 - b.w) / 2, y: b.y - Math.max(0, 8 - b.h) / 2, w: Math.max(b.w, 8), h: Math.max(b.h, 8) }));
}

export const grow = (b: Box, w: number, h: number): Box => ({ x: b.x - Math.max(0, w - b.w) / 2, y: b.y - Math.max(0, h - b.h) / 2, w: Math.max(b.w, w), h: Math.max(b.h, h) });

/**
 * Chạm vào (x, y) là chọn phần nào: trong số các phần có vùng chạm chứa điểm đó, lấy phần có nét nhìn thấy gần nhất
 * (cùng nằm trên nét thì lấy nét nhỏ hơn). Nhờ vậy lề nới rộng không cướp cú chạm trúng phần bên cạnh.
 */
export function pickTarget(x: number, y: number, targets: { id: string; boxes: Box[] }[], min: number): string | null {
  let best: { id: string; d: number; a: number } | null = null;
  for (const t of targets) {
    const all = union(t.boxes);
    if (!all) continue;
    const g = grow(all, min, min);
    if (x < g.x || x > g.x + g.w || y < g.y || y > g.y + g.h) continue;
    for (const b of t.boxes) {
      const d = Math.hypot(Math.max(b.x - x, 0, x - b.x - b.w), Math.max(b.y - y, 0, y - b.y - b.h)), a = b.w * b.h;
      if (!best || d < best.d - 0.01 || (d <= best.d + 0.01 && a < best.a)) best = { id: t.id, d, a };
    }
  }
  return best?.id ?? null;
}

/** Một vùng nhận chạm của hình phẳng/hình khối. `width` có thì là dải dọc theo đường, không có thì là cả mảng. */
export type Hit = { id: string; d: string; width?: number };
const AREAS = new Set(["inside", "copy", "base", "sides", "layer", "net", "grid", "row", "rsq"]);
const EDGES = new Set(["outline", "around", "a", "b", "c", "a2", "b2"]);
const boxD = (b: Box) => `M${b.x} ${b.y}H${b.x + b.w}V${b.y + b.h}H${b.x}Z`;

/**
 * Vùng chạm theo đúng HÌNH DẠNG, xếp từ dưới lên (cái sau đè cái trước): nửa ngoài của dải viền, mảng nền,
 * nửa trong của dải viền, cạnh/chiều cao/bán kính, chữ số, nét nhìn thấy. `px`: số đơn vị hình ứng với 1px màn hình.
 */
export function hitShapes(scene: Scene, targets: readonly string[], shown: ReadonlySet<string>, px: number): Hit[] {
  const wide = 48 * px;
  const of = (id: string) => scene.items.filter((p) => (p.own ?? p.ids).includes(id) && isShown(p, shown));
  // "outline" đứng một mình thì chạm đâu trong hình cũng là nó.
  const isArea = (id: string) => AREAS.has(id) || (id === "outline" && !targets.includes("inside") && !targets.includes("around"));
  const hasArea = targets.some(isArea);
  // Viền lấn vào trong ít lại khi hình mỏng, phần thiếu bù ra ngoài: dải vẫn rộng 48px mà ở giữa còn chỗ cho mảng nền.
  const frame = union(scene.items.filter((p) => p.ids.includes("outline") && p.t === "path").map((p) => p.box));
  const inner = hasArea && frame ? Math.max(8 * px, Math.min(wide / 2, Math.min(frame.w, frame.h) * 0.4 - 16 * px)) : wide / 2;
  const layers: Hit[][] = [[], [], [], [], [], []];
  const areas: { hit: Hit; size: number }[] = [];
  // "around" nằm dưới các cạnh: hỏi cả hai thì cạnh thắng.
  for (const id of [...targets].sort((p, q) => Number(q === "around") - Number(p === "around"))) {
    const prims = of(id);
    if (isArea(id)) {
      const fills = prims.filter((p) => p.t === "path" && /\bsoft\b|face/.test(p.cls) && p.d.endsWith("Z"));
      const whole = union(prims.map((p) => p.box));
      if (fills.length) for (const p of fills) areas.push({ hit: { id, d: (p as { d: string }).d }, size: p.box.w * p.box.h });
      else if (whole) areas.push({ hit: { id, d: boxD(whole) }, size: whole.w * whole.h });
      continue;
    }
    for (const p of prims) {
      if (p.t === "text") { layers[4].push({ id, d: boxD(grow(p.box, 28 * px, 28 * px)) }); continue; }
      // Dấu góc vuông nằm sát cạnh đáy: nhận chạm thì nó cướp mất cạnh.
      if (p.t !== "path" || /\bmark\b/.test(p.cls)) continue;
      if (EDGES.has(id) && hasArea) {
        layers[0].push({ id, d: p.d, width: 2 * (wide - inner) });
        layers[2].push({ id, d: p.d, width: 2 * inner });
      } else layers[EDGES.has(id) ? 2 : 3].push({ id, d: p.d, width: wide });
      // Nét nhìn thấy nằm trên cùng, trên cả lề rộng của chữ số bên cạnh.
      layers[5].push({ id, d: p.d, width: 14 * px });
    }
  }
  // Mảng nhỏ nằm trên mảng lớn.
  layers[1] = areas.sort((p, q) => q.size - p.size).map((v) => v.hit);
  return layers.flat();
}

/**
 * Đường bao thật của một phần tử hình phẳng, để khung sáng và khung chạm đi theo hình (tròn là tròn, tam giác là tam giác).
 * `areas`: mảng kín để tô; `lines`: nét để viền dày; `labels`: khung số đo. Không có đường nào thì null.
 */
export function outlineOf(scene: Scene, id: string, shown: ReadonlySet<string>): { areas: string[]; lines: string[]; labels: Box[] } | null {
  const prims = scene.items.filter((p) => (p.own ?? p.ids).includes(id) && isShown(p, shown));
  const paths = prims.flatMap((p) => (p.t === "path" ? [p] : []));
  const areas = AREAS.has(id) ? paths.filter((p) => /\bsoft\b/.test(p.cls) && p.d.endsWith("Z")).map((p) => p.d) : [];
  const lines = areas.length ? [] : paths.filter((p) => !/\b(dimline|mark|cell|soft)\b/.test(p.cls)).map((p) => p.d);
  const labels = prims.filter((p) => p.t === "text").map((p) => p.box);
  return areas.length || lines.length ? { areas, lines: [...new Set(lines)], labels } : null;
}
