// docs/34 mục 5: phần thuần của "Căn phòng của tớ", máy chủ và trình duyệt dùng chung. Không React, không import server.
import { categoryOf, type TaskCategory } from "../task-catalog.ts";
import { taskArt } from "../task-art.ts";
import { DRAW_H, DRAW_W, DRAW_COLORS, DRAW_WIDTHS, MAX_POINTS, MAX_STROKES, RUGS, SPOTS, TOYS, VIEWS, WALLS, WEARS, type Drawing, type Ref, type RoomState, type Stroke, type Thing, type Toy } from "./room.ts";
import type { ActivityId, Script } from "./types.ts";

export type RefKind = Thing["kind"];
const KINDS: readonly string[] = ["do", "tranh", "viec", "truyen", "thu"];
export function parseRef(v: unknown): { ref: Ref; kind: RefKind; id: string } | null {
  if (typeof v !== "string" || v.length > 100) return null;
  const i = v.indexOf(":"), kind = v.slice(0, i), id = v.slice(i + 1);
  return i > 0 && id && KINDS.includes(kind) ? { ref: v as Ref, kind: kind as RefKind, id } : null;
}

const obj = (v: unknown): Record<string, unknown> | null => (typeof v === "object" && v !== null && !Array.isArray(v) ? (v as Record<string, unknown>) : null);
const oneOf = <T extends string>(list: readonly T[], v: unknown): v is T => (list as readonly unknown[]).includes(v);

/** Danh sách đóng; khóa lạ bị bỏ. Sai giá trị thì null. Món có thật hay không do bên gọi kiểm. */
export function cleanRoom(v: unknown): RoomState | null {
  const r = obj(v), spots = obj(r?.spots);
  if (!r || !spots || !oneOf(WALLS, r.wall) || !oneOf(VIEWS, r.view) || !oneOf(RUGS, r.rug) || !(r.wear === null || oneOf(WEARS, r.wear))) return null;
  const out: RoomState = { wall: r.wall, view: r.view, rug: r.rug, wear: r.wear, spots: {} };
  for (const s of SPOTS) {
    if (spots[s] === undefined || spots[s] === null) continue;
    const ref = parseRef(spots[s]);
    if (!ref) return null;
    out.spots[s] = ref.ref;
  }
  return out;
}

const int = (v: unknown, max: number) => Number.isInteger(v) && (v as number) >= 0 && (v as number) <= max;
/** 1..MAX_STROKES nét, tổng ≤ MAX_POINTS điểm (một điểm là một cặp x, y). Sai thì null. */
export function cleanStrokes(v: unknown): Stroke[] | null {
  if (!Array.isArray(v) || !v.length || v.length > MAX_STROKES) return null;
  const out: Stroke[] = [];
  let points = 0;
  for (const item of v) {
    const s = obj(item);
    if (!s || !int(s.c, DRAW_COLORS.length - 1) || !int(s.w, DRAW_WIDTHS.length - 1)) return null;
    const p = s.p;
    if (!Array.isArray(p) || p.length < 2 || p.length % 2 || (points += p.length / 2) > MAX_POINTS) return null;
    if (!p.every((n, i) => int(n, i % 2 ? DRAW_H : DRAW_W))) return null;
    out.push({ c: s.c as number, w: s.w as number, p: p as number[] });
  }
  return out;
}

const TOY_NAMES: Record<Toy, string> = {
  "khung-long": "Khủng long", "meo-mun": "Mèo mun", "rai-ca": "Rái cá", "bach-tuoc": "Bạch tuộc", "den-long": "Đèn lồng", "cai-dieu": "Cái diều", "bong-bong": "Bong bóng",
  "banh-may": "Bánh mây", ruong: "Rương báu", "ban-do": "Bản đồ", ball: "Quả bóng", blocks: "Khối xếp", music: "Nốt nhạc", globe: "Quả địa cầu",
};
export const toyThing = (id: string): Thing | null =>
  oneOf(TOYS, id) ? { ref: `do:${id}`, kind: "do", art: id, title: TOY_NAMES[id], day: null } : null;
export const drawingThing = (d: Drawing): Thing => ({ ref: `tranh:${d.id}`, kind: "tranh", art: "palette", title: "Tranh của tớ", day: d.day, strokes: d.strokes });
export const letterThing = (id: string, day: string): Thing => ({ ref: `thu:${id}`, kind: "thu", art: "envelope", title: "Thư ba mẹ", day });

/** Cùng luật với gardenDays (components/visual/progressLogic.ts): chưa bật hồ sơ học tập thì việc học, đọc không hiện. */
const LEARNING: ReadonlySet<TaskCategory> = new Set<TaskCategory>(["hoc", "doc"]);
export function taskThing(t: { id: string; title: string; kind: "hoc" | "cap"; category?: TaskCategory | null }, day: string, learning: boolean): Thing | null {
  if (!learning && LEARNING.has(categoryOf(t))) return null;
  return { ref: `viec:${t.id}`, kind: "viec", art: taskArt(t), title: t.title, day };
}

export const STORY_PACKS = ["phieu-luu", "vi-sao", "day-lac"] as const;
export const storyThing = (s: Script, day: string): Thing | null =>
  oneOf<ActivityId>(STORY_PACKS, s.activity) ? { ref: `truyen:${s.id}`, kind: "truyen", art: s.cover, title: s.title, day } : null;

export const byRef = (list: (Thing | null)[]): Partial<Record<Ref, Thing>> => Object.fromEntries(list.flatMap((t) => (t ? [[t.ref, t]] : [])));
/** Món không còn (việc bị xóa, truyện bị quên...) thì chỗ đó trống. */
export const keepKnown = (room: RoomState, things: Partial<Record<Ref, Thing>>): RoomState =>
  ({ ...room, spots: Object.fromEntries(Object.entries(room.spots).filter(([, ref]) => things[ref as Ref])) });
