// Kể chuyện từng bước (docs/31 phần C): câu mở sẵn và luật "câu mở chưa viết thêm thì chưa phải chuyện". Thuần, không React.
// Câu mở chỉ nói về bé và điều bé muốn kể: không gợi kể xấu ai, không hỏi điều riêng tư.
import type { Aspect, Mood } from "../../../lib/growth-catalog.ts";
import type { ChildShare } from "../../../lib/api.ts";

const ANY = ["Hôm nay, tớ", "Tớ vui vì", "Tớ thích nhất"];
const BY_TOPIC: Record<Aspect, string[]> = {
  hoc_tap: ["Hôm nay ở lớp, tớ", "Tớ vui vì", "Tớ thích nhất"],
  quan_he: ["Ở nhà, tớ", "Tớ đã chơi", "Tớ vui vì"],
  so_thich: ["Dạo này tớ mê", "Tớ thích nhất", "Tớ muốn thử"],
  ki_nang: ["Tớ vừa tự", "Lần đầu tớ", "Tớ muốn thử"],
  tam_tu: ["Tớ đang nghĩ về", "Tớ mong", "Tớ vui vì"],
  suc_khoe: ["Hôm nay người tớ", "Tớ đã chạy chơi", "Tớ muốn"],
};
const ALL = [...new Set([...ANY, ...Object.values(BY_TOPIC).flat()])].sort((a, b) => b.length - a.length);
const HEAVY_MOODS: readonly string[] = ["met", "buon", "lo"];

/** Đang mệt, buồn, lo thì không mời "Tớ vui vì". */
export const openersFor = (aspect: Aspect | null, mood: Mood | null): string[] =>
  (aspect ? BY_TOPIC[aspect] : ANY).filter((o) => !(mood && HEAVY_MOODS.includes(mood) && o === "Tớ vui vì"));

const norm = (s: string) => s.normalize("NFC").toLocaleLowerCase("vi").replace(/[^\p{L}\p{N}]+/gu, " ").trim();

/** Chữ sẽ gửi như một câu chuyện; rỗng khi ô chỉ có câu mở (hoặc dấu câu). */
export function storyOf(text: string): string {
  let rest = ` ${norm(text)} `;
  for (const o of ALL) rest = rest.split(` ${norm(o)} `).join(" ");
  return rest.trim() ? text.trim() : "";
}

/** Chạm câu mở: ô trống hoặc mới chỉ có câu mở thì thay; đã viết rồi thì nối thêm, không xóa chữ của bé. Quá dài thì giữ nguyên. */
export function withOpener(text: string, opener: string, max: number): string {
  const next = storyOf(text) ? `${text.trimEnd()} ${opener} ` : `${opener} `;
  return next.length > max ? text : next;
}

export function tellBody(text: string, aspect: Aspect | null, mood: Mood | null): ChildShare | null {
  const words = storyOf(text);
  if (words) return { kind: "moment", aspect: aspect ?? "tam_tu", text: words, ...(mood ? { mood } : {}) };
  return mood ? { kind: "mood", mood } : null;
}
