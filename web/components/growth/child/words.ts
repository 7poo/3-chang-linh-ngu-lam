// Lời và dữ liệu nhỏ dùng chung cho các trang con của căn phòng (thuần, không React).
import { MOOD_LABEL, type Aspect } from "@/lib/growth-catalog";
import type { MineEntry } from "@/lib/growth";

/** Sáu hình ở trang Kể chuyện: nhãn do bé nói ("tớ"), câu gợi là lời Lạc ("con"). */
export const TELL: { aspect: Aspect; name: string; art: string; ask: string }[] = [
  { aspect: "hoc_tap", name: "Trường lớp", art: "bag", ask: "Ở lớp có gì vui hay lạ?" },
  { aspect: "quan_he", name: "Bạn bè và nhà mình", art: "family", ask: "Con đã chơi gì, với ai?" },
  { aspect: "so_thich", name: "Món tớ thích", art: "palette", ask: "Dạo này con mê món gì?" },
  { aspect: "ki_nang", name: "Tớ làm được", art: "sprout", ask: "Con vừa tự làm được gì?" },
  { aspect: "tam_tu", name: "Trong lòng tớ", art: "chat", ask: "Trong lòng con đang có gì?" },
  { aspect: "suc_khoe", name: "Cơ thể tớ", art: "ball", ask: "Người con thấy thế nào?" },
];
export const nameOfAspect = (a: Aspect) => TELL.find((t) => t.aspect === a)!.name;

/** Câu của chính bé, gọn trong một dòng chữ (để hiện lại và trích trong thư). */
export function ownWords(e: MineEntry): string {
  if (e.kind === "reflection") return [e.answers.happy, e.answers.hard, e.answers.try].filter(Boolean).join(" · ");
  return e.text || (e.mood ? `Tớ thấy ${MOOD_LABEL[e.mood].toLowerCase()}` : "");
}
const newest = (a: MineEntry, b: MineEntry) => b.happenedOn.localeCompare(a.happenedOn) || (b.time ?? "").localeCompare(a.time ?? "");
export const mineOf = (entries: MineEntry[]) => entries.filter((e) => e.author === "child").sort(newest);
export const byNewest = newest;
/** Câu "muốn thử" gần nhất. Không hạn, không đạt hay chưa đạt. */
export const latestTry = (entries: MineEntry[]) => mineOf(entries).find((e) => e.kind === "reflection" && e.answers.try)?.answers.try ?? null;
