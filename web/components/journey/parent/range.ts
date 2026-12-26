// Kỳ đang xem của Hành trình: tuần bắt đầu Thứ Hai, hoặc trọn tháng. Thuần, không React.
import { addDays, dm, weekday } from "../words.ts";

export type Span = "tuan" | "thang";
const month = (m: string, n: number) => { const d = new Date(`${m}-15T12:00:00Z`); d.setUTCMonth(d.getUTCMonth() + n); return d.toISOString().slice(0, 7); };

export function rangeOf(span: Span, at: string): { from: string; to: string } {
  if (span === "tuan") { const from = addDays(at, -weekday(at)); return { from, to: addDays(from, 6) }; }
  return { from: `${at.slice(0, 7)}-01`, to: addDays(`${month(at.slice(0, 7), 1)}-01`, -1) };
}
export const shift = (span: Span, at: string, n: number): string => (span === "tuan" ? addDays(at, 7 * n) : `${month(at.slice(0, 7), n)}-01`);
export const periodLabel = (span: Span, from: string, to: string): string => (span === "tuan" ? `${dm(from)} – ${dm(to)}` : `Tháng ${Number(from.slice(5, 7))}`);
