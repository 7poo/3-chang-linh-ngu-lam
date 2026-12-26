// Biểu đồ từng lần của một chủ đề, đi từ dưới lên. Thuần, không React.
// "tu_luc" (môn học): ba hàng Đang tập, Làm đúng, Tự làm. "muc" (trò): mỗi mức một hàng, chỉ nối các lần đã qua.
import { rung, RUNG_NAME } from "../../../lib/journey/status.ts";
import type { Act } from "../../../lib/lac/journey.ts";

export const CHART = { width: 326, height: 206, max: 6 } as const;
export type Axis = "tu_luc" | "muc";
export type Dot = { id: string; day: string; ok: boolean; rung: number; word: string; x: number; y: number; last: boolean };
export type Drawn = { dots: Dot[]; rows: { label: string; y: number }[]; line: string; left: number; more: number };

const RUNGS = [RUNG_NAME[1], RUNG_NAME[2], RUNG_NAME[3]].map((x) => x.charAt(0).toLocaleUpperCase("vi") + x.slice(1));

/** `max` lần gần nhất đã chấm. Ít hơn ba lần thì không vẽ (null). */
export function drawn(tries: Act[], axis: Axis): Drawn | null {
  const all = tries.filter((a) => a.ok !== undefined);
  if (all.length < 3) return null;
  const last = all.slice(-CHART.max);
  const value = (a: Act) => (axis === "tu_luc" ? (rung(a) ?? 1) - 1 : (a.level ?? 1) - 1);
  const size = axis === "tu_luc" ? RUNGS.length : Math.max(3, ...last.map((a) => a.level ?? 1));
  const y = (v: number) => Math.round(166 - (v * 130) / (size - 1));
  const left = axis === "tu_luc" ? 100 : 70;
  const step = (296 - left) / (last.length - 1);
  const dots = last.map((a, i): Dot => ({
    id: a.id, day: a.day, ok: !!a.ok, rung: value(a), word: axis === "tu_luc" ? RUNGS[value(a)] : a.ok ? "qua" : "đang thử",
    x: Math.round(left + step * i), y: y(value(a)), last: i === last.length - 1,
  }));
  return {
    dots,
    rows: Array.from({ length: size }, (_, v) => ({ label: axis === "tu_luc" ? RUNGS[v] : `Mức ${v + 1}`, y: y(v) })),
    line: (axis === "muc" ? dots.filter((d) => d.ok) : dots).map((d) => `${d.x},${d.y}`).join(" "),
    left, more: all.length - last.length,
  };
}
