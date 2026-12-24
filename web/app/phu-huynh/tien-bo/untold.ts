// Ba mẹ: chuyện con kể trong 7 ngày gần đây mà chưa có lời đáp (docs/31 phần C). Thuần. Chỉ trả MỘT chuyện mới nhất, không đếm.
import { addDays, byTime, type JourneyEvent } from "../../../lib/growth.ts";

export const UNTOLD_DAYS = 7;
export const untoldRange = (today: string) => ({ from: addDays(today, 1 - UNTOLD_DAYS), to: today });

export function untoldStory(events: JourneyEvent[], today: string): JourneyEvent | null {
  const { from, to } = untoldRange(today);
  return events.filter((e) => e.teller === "con" && e.source === "entry" && !e.reply && e.date >= from && e.date <= to).sort((a, b) => byTime(b, a))[0] ?? null;
}
