// Ngày, giờ và cách gọi từng việc. Thuần, dùng cho cả màn của con lẫn của ba mẹ.
import { MOOD_LABEL, type Mood } from "@/lib/growth-catalog";
import { actLine, addDays, vnDay, vnTime } from "@/lib/lac/journey";

export { actLine, addDays };
export const clock = (at: number): string => vnTime(at);
export const todayKey = (): string => vnDay(Date.now());
/** Thứ trong tuần, 0 là Thứ Hai. */
export const weekday = (day: string): number => (new Date(`${day}T12:00:00Z`).getUTCDay() + 6) % 7;
export const dm = (day: string): string => `${Number(day.slice(8, 10))}/${Number(day.slice(5, 7))}`;
const WEEK = ["Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy", "Chủ nhật"];
export function dayName(day: string, today = todayKey()): string {
  if (day === today) return "Hôm nay";
  if (day === addDays(today, -1)) return "Hôm qua";
  return `${WEEK[weekday(day)]} ${dm(day)}`;
}

export const moodWord = (m: Mood): string => MOOD_LABEL[m].toLocaleLowerCase("vi");

/** Câu đáp soạn sẵn cho từng tâm trạng (docs/39). Buồn, lo, mệt có lối đi tiếp. */
export const MOOD_ANSWER: Record<Mood, string> = {
  vui: "Vui ghê! Mình vui theo con luôn.",
  hao_hung: "Đang hăng ghê! Mình làm gì đó với sức này nha.",
  binh_thuong: "Một ngày bình thường cũng được mà.",
  met: "Mệt thì nghỉ một chút nhé. Hít vào, thở ra cùng mình.",
  buon: "Mình nghe con. Buồn thì mình thở chậm, hoặc kể với người lớn nhé.",
  lo: "Đang lo hả con. Mình thở chậm cùng nhau trước nha.",
};
export const HEAVY: readonly Mood[] = ["met", "buon", "lo"];
