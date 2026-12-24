// Bộ chọn thuần cho biểu đồ Tiến bộ (docs/reports/ux-it-chu-dac-ta.md, mục D). Không React, kiểm được bằng node --test.
// Chỉ đếm LƯỢT HOẠT ĐỘNG đã ghi nhận theo ngày. KHÔNG điểm tổng, KHÔNG xếp hạng, KHÔNG kết luận năng lực (B17 chưa duyệt).
// Chỉ trả dữ liệu khi có đồng ý (`allowed`); chưa tải, tắt quyền, chưa có hoạt động là ba trạng thái khác nhau và đều trả rỗng.
import { shiftDay, type ApiProfile, type ProfileHistory } from "./api.ts";

export type Support = "independent" | "supported" | "unknown";
const SUPPORTED = new Set(["orientation", "concrete_hint", "worked_example", "explained_solution"]);
/** Tự làm = không cần gợi ý và đã thử lần đầu. Có gợi ý = mọi mức hỗ trợ, hoặc con xem gợi ý trước khi thử. Còn lại: chưa rõ (không đoán thành tự làm). */
export function supportOf(h: Pick<ProfileHistory, "support_level" | "first_try">): Support {
  if (SUPPORTED.has(h.support_level)) return "supported";
  if (h.support_level !== "none") return "unknown";
  return h.first_try === "unobserved" ? "supported" : "independent";
}

export type ActivityEntry = { observation_id: string; day: string; track_id: string; support: Support; counted: boolean };
/** Mọi lượt trong hồ sơ, bỏ trùng observation_id (một lượt có thể nằm ở nhiều bước), ngày mới nhất trước. */
export function activityEntries(profile: ApiProfile | null | undefined): ActivityEntry[] {
  if (!profile) return [];
  const seen = new Set<string>();
  const out: ActivityEntry[] = [];
  for (const t of profile.tracks) for (const h of t.history) {
    if (seen.has(h.observation_id)) continue;
    seen.add(h.observation_id);
    out.push({ observation_id: h.observation_id, day: h.local_day, track_id: t.track_id, support: supportOf(h), counted: h.counted === true });
  }
  return out.sort((a, b) => b.day.localeCompare(a.day));
}

export type ActivityDay = { day: string; total: number; independent: number; supported: number; unknown: number; isToday: boolean };
export type ActivityState = "off" | "loading" | "empty" | "sparse" | "ready";
export type ActivityChart = { state: ActivityState; range: 7 | 28; days: ActivityDay[]; total: number; counted: number; max: number; ticks: number[] };
const SPARSE_BELOW = 3;

const niceTicks = (max: number): number[] => {
  if (max <= 0) return [];
  if (max <= 4) return Array.from({ length: max + 1 }, (_, i) => i);
  const step = Math.ceil(max / 3);
  return Array.from({ length: Math.floor(max / step) + 1 }, (_, i) => i * step);
};
const none = (state: ActivityState, range: 7 | 28): ActivityChart => ({ state, range, days: [], total: 0, counted: 0, max: 0, ticks: [] });

/**
 * Biểu đồ cột 7 hoặc 28 ngày gần nhất (gồm hôm nay). `total` bằng tổng các cột = số lượt trong khung.
 * `counted` là số lượt được tính (counted === true), TÁCH RIÊNG và không cộng với `total`.
 * off: chưa đồng ý lưu · loading: chưa tải · empty: chưa có hoạt động trong khung (không trả bảy cột 0) · sparse: dưới 3 lượt, vẫn có cột thật nhưng không nói xu hướng.
 */
export function activityChart(profile: ApiProfile | null | undefined, o: { allowed: boolean; range: 7 | 28; now?: Date }): ActivityChart {
  if (!o.allowed) return none("off", o.range);
  if (!profile) return none("loading", o.range);
  const now = o.now ?? new Date();
  const today = shiftDay(now, 0);
  const days: ActivityDay[] = Array.from({ length: o.range }, (_, i) => ({ day: shiftDay(now, i - (o.range - 1)), total: 0, independent: 0, supported: 0, unknown: 0, isToday: false }));
  days[days.length - 1].isToday = days[days.length - 1].day === today;
  const byDay = new Map(days.map((d) => [d.day, d]));
  let counted = 0;
  for (const e of activityEntries(profile)) {
    const d = byDay.get(e.day);
    if (!d) continue;
    d.total += 1; d[e.support] += 1;
    if (e.counted) counted += 1;
  }
  const total = days.reduce((a, d) => a + d.total, 0);
  if (total === 0) return none("empty", o.range);
  const max = Math.max(...days.map((d) => d.total));
  return { state: total < SPARSE_BELOW ? "sparse" : "ready", range: o.range, days, total, counted, max, ticks: niceTicks(max) };
}

/** Các lượt của một ngày (chạm cột), mới nhất trước, tối đa `limit`. Tắt quyền hoặc chưa tải: rỗng. */
export function dayEntries(profile: ApiProfile | null | undefined, day: string, allowed: boolean, limit = 20): ActivityEntry[] {
  return allowed ? activityEntries(profile).filter((e) => e.day === day).slice(0, limit) : [];
}

export type GrowthNode = { day: string; active: boolean; isToday: boolean };
export type GrowthPath = { state: "off" | "loading" | "empty" | "ready"; nodes: GrowthNode[] };
/** Đường mầm cây của bé: bảy ngày, mỗi ngày chỉ có/không có hoạt động. Không đếm câu đúng, không điểm, không chuỗi ngày. */
export function growthPath(profile: ApiProfile | null | undefined, o: { allowed: boolean; now?: Date }): GrowthPath {
  if (!o.allowed) return { state: "off", nodes: [] };
  if (!profile) return { state: "loading", nodes: [] };
  const now = o.now ?? new Date();
  const active = new Set(activityEntries(profile).map((e) => e.day));
  const nodes = Array.from({ length: 7 }, (_, i) => { const day = shiftDay(now, i - 6); return { day, active: active.has(day), isToday: i === 6 }; });
  return nodes.some((n) => n.active) ? { state: "ready", nodes } : { state: "empty", nodes: [] };
}

export type Operation = "add" | "sub" | "mul" | "div";
/** Thứ tự cố định để hiển thị, không xếp hạng. */
export const OPERATIONS: readonly Operation[] = ["add", "sub", "mul", "div"];
export const opOf = (trackId: string): Operation | null => (/\.ADD/.test(trackId) ? "add" : /\.SUB/.test(trackId) ? "sub" : /\.MUL/.test(trackId) ? "mul" : /\.DIV/.test(trackId) ? "div" : null);
/** Số lượt đã luyện theo phép toán (cộng, trừ, nhân, chia) để làm ô lọc. Không xếp hạng; thứ tự cố định. Tắt quyền hoặc chưa tải: rỗng. */
export function operationTally(profile: ApiProfile | null | undefined, allowed: boolean): { op: Operation; total: number }[] {
  if (!allowed || !profile) return [];
  const totals: Record<Operation, number> = { add: 0, sub: 0, mul: 0, div: 0 };
  for (const e of activityEntries(profile)) { const op = opOf(e.track_id); if (op) totals[op] += 1; }
  return OPERATIONS.map((op) => ({ op, total: totals[op] }));
}
