// Nối từ: tiếng cuối của từ trước thành tiếng đầu của từ sau, không lặp. Thuần và tất định.
import { WORDS_RAW } from "./noitu-data.ts";
import { pick, plain, shuffle, type Level, type Rand } from "./common.ts";

export const MAX_TURNS = 12;
export const HINT_CARDS = 3;

/** Gộp hai lối đặt dấu (hoà/hòa, thuỷ/thủy) và bỏ ký tự thừa. */
export function clean(s: string): string {
  const t = s.normalize("NFD").toLowerCase()
    .replace(/o([\u0300\u0301\u0303\u0309\u0323])(a|e)(?![\p{L}\p{M}])/gu, "o$2$1")
    .replace(/(?<!q)u([\u0300\u0301\u0303\u0309\u0323])y(?![\p{L}\p{M}])/gu, "uy$1");
  return t.normalize("NFC").replace(/[^\p{L} ]+/gu, " ").replace(/\s+/g, " ").trim();
}
const canon = (w: string) => w.replace(/(?<=^| )([ho])oà/g, "$1òa");

const list: string[] = [];
for (const line of WORDS_RAW.split("\n")) {
  const [head, tails] = line.split(": ");
  if (!tails) continue;
  for (const tail of tails.split(" ")) if (tail !== head) list.push(canon(clean(`${head} ${tail}`)));
}
export const WORDS: readonly string[] = [...new Set(list)];
const DICT = new Set(WORDS);
const BY_HEAD = new Map<string, string[]>();
for (const w of WORDS) { const h = w.split(" ")[0]; BY_HEAD.set(h, [...(BY_HEAD.get(h) ?? []), w]); }

export const first = (w: string) => w.split(" ")[0];
export const last = (w: string) => w.split(" ").at(-1)!;
/** Số từ còn nối tiếp được sau `w`. */
export const options = (head: string, used: readonly string[]): string[] => (BY_HEAD.get(head) ?? []).filter((w) => !used.includes(w));

// Danh sách ngắn, so cả cụm có dấu để không bắt nhầm từ lành.
const RUDE = ["địt", "đụ", "đéo", "đếch", "lồn", "buồi", "cặc", "đĩ", "cứt", "đái", "ỉa", "vãi", "chó đẻ", "chó chết", "mẹ kiếp", "con mẹ", "đồ ngu", "ngu si", "ngu dốt", "thằng ngu", "con ngu", "mất dạy", "khốn nạn", "đồ điên", "chết tiệt"];
export const isRude = (s: string): boolean => RUDE.some((r) => ` ${clean(s)} `.includes(` ${r} `));

export type Check =
  | { kind: "ok" | "unknown"; word: string }
  | { kind: "rude" | "shape" | "start" | "used" };

/** Kiểm từ bé gõ. Gõ thiếu dấu mà trùng một từ trong từ điển thì hiểu là từ đó. */
export function judge(said: string, need: string, used: readonly string[]): Check {
  if (isRude(said)) return { kind: "rude" };
  let word = canon(clean(said));
  if (word.split(" ").length !== 2) return { kind: "shape" };
  if (!DICT.has(word) && word === plain(word)) word = options(need, used).find((w) => plain(w) === word) ?? (BY_HEAD.get(need) ?? []).find((w) => plain(w) === word) ?? word;
  if (first(word) !== need && !(word === plain(word) && plain(first(word)) === plain(need))) return { kind: "start" };
  if (first(word) !== need) word = `${need} ${last(word)}`;
  if (used.includes(word)) return { kind: "used" };
  return { kind: DICT.has(word) ? "ok" : "unknown", word };
}

/** Từ Lạc đáp. Nấc thấp chừa cho bé nhiều đường; nấc cao chừa ít hơn. Hết từ thì null (Lạc chịu). */
export function lacWord(need: string, used: readonly string[], level: Level, rand: Rand): string | null {
  const all = options(need, used).map((w) => ({ w, n: options(last(w), [...used, w]).length }));
  if (!all.length) return null;
  const alive = all.filter((x) => x.n > 0);
  const pool = alive.length ? alive : all;
  pool.sort((a, b) => b.n - a.n);
  const third = Math.max(1, Math.ceil(pool.length / 3));
  const band = level === 1 ? pool.slice(0, third) : level === 2 ? pool : pool.slice(-third);
  return pick(band, rand).w;
}

/** Số từ nối được mà sau đó vẫn còn đường đi. */
const live = (head: string, used: readonly string[]) => options(head, used).filter((w) => options(last(w), [...used, w]).length > 0).length;

/** Từ mở đầu (hoặc mở toa mới): nhiều đường đi, ưu tiên chưa mở ở ván trước. */
export function starter(used: readonly string[], seen: readonly string[], rand: Rand): string {
  const good = shuffle(WORDS.filter((w) => !used.includes(w) && live(last(w), [...used, w]) >= 5), rand);
  return good.find((w) => !seen.includes(w)) ?? good[0];
}
/** Thẻ gợi ý: một từ nối được, ưu tiên từ còn đường đi tiếp. */
export function hintWord(need: string, used: readonly string[], rand: Rand): string | null {
  return lacWord(need, used, 1, rand);
}
