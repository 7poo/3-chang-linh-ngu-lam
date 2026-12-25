// Một câu nêu đúng một việc có thật trong vườn đang hiện (docs/31 phần C). Không đếm, không so với hôm khác, không nói điều chưa làm.
import { dateShort, type GardenDay } from "../../../../components/visual/progressLogic.ts";
import { shiftDay } from "../../../../lib/api.ts";

export const GARDEN_INVITE = "Kệ đang chờ món đầu tiên.";

const DID = "Tớ đã làm: ";
// Tên việc mở đầu bằng động từ quen thì đọc thành câu; còn lại thì trích nguyên tên.
const VERB = /^(soạn|dọn|gấp|tưới|đọc|rửa|quét|xếp|đánh|tập|vẽ|phơi|lau|cho|học|ôn|viết|giúp|tự)\s/i;
const lowerFirst = (s: string) => s.charAt(0).toLocaleLowerCase("vi") + s.slice(1);

/** Ngày gần nhất trước; trong ngày ưu tiên việc hơn bài toán. null khi vườn trống. */
export function gardenSentence(days: GardenDay[], now: Date = new Date()): string | null {
  const d = days[0];
  const item = d?.items.find((i) => i.type === "task") ?? d?.items[0];
  if (!d || !item) return null;
  const when = d.day === shiftDay(now, 0) ? "Hôm nay" : d.day === shiftDay(now, -1) ? "Hôm qua" : `Hôm ${dateShort(d.day)}`;
  if (item.type === "lesson") return `${when} ${lowerFirst(item.say).replace(/^tớ/, "con")}`;
  const title = item.say.slice(DID.length).trim().replace(/[.!?…]+$/, "");
  return VERB.test(title) ? `${when} con đã ${lowerFirst(title)}.` : `${when} con làm xong “${title}”.`;
}
