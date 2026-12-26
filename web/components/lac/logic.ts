// Phần thuần của màn Lạc (docs/38): dựng cuộc trò chuyện từ sự kiện, lịch sử gửi lại, gợi ý mở đầu, việc mẹ giao.
import type { ChatEvent, GameSpec, SavedGame, Sprites, Turn } from "../../lib/lac/contract.ts";
import type { Task } from "../../lib/tasks.ts";
import { guardInput } from "../../lib/companion/guard.ts";

/** `heard`: chữ máy nghe ra từ mic, có thể nhầm: cho bé sửa. */
export type Mine = { who: "con"; id: number; text: string; photo?: string; heard?: boolean };
export type Reply = {
  who: "lac"; id: number; says: string[]; done: boolean;
  answer?: string; lesson?: { id: string; title: string }; draw?: { svg: string; alt: string };
  make?: string; chips?: string[]; adult?: boolean; off?: { reason: string; text: string };
};
/** `saved`: đúng trò đã cất của thẻ này. `title`: tên trò vừa dựng khi chưa cất được. */
export type GameCard = { who: "game"; id: number; idea: string; title?: string; saved?: SavedGame };
export type Item = Mine | Reply | GameCard;

export const reply = (id: number): Reply => ({ who: "lac", id, says: [], done: false });

export function apply(r: Reply, e: ChatEvent): Reply {
  switch (e.t) {
    case "say": return e.text.trim() ? { ...r, says: [...r.says, e.text.trim()] } : r;
    case "answer": return { ...r, answer: e.text };
    case "lesson": return { ...r, lesson: { id: e.id, title: e.title } };
    case "draw": return { ...r, draw: { svg: e.svg, alt: e.alt } };
    case "make": return { ...r, make: e.idea };
    case "chips": return { ...r, chips: e.items.filter((x) => x.trim()).slice(0, 3) };
    case "adult": return { ...r, adult: true };
    case "off": return { ...r, off: { reason: e.reason, text: e.text } };
    case "done": return { ...r, done: true };
  }
}

export const HISTORY_TURNS = 12;
const CLIP = 600;
/** Tối đa 12 lượt gần nhất. Lượt không có lời (hỏng, chưa bật) thì bỏ. */
export function history(items: Item[]): Turn[] {
  const out: Turn[] = [];
  for (const it of items) {
    if (it.who === "con") out.push({ who: "con", text: it.text.slice(0, CLIP) });
    else if (it.who === "lac") {
      const text = [...it.says, ...(it.answer ? [`Đáp số: ${it.answer}`] : [])].join(" ").trim();
      if (text) out.push({ who: "lac", text: text.slice(0, CLIP) });
    } else out.push({ who: "lac", text: `Mình vừa làm trò chơi: ${it.saved?.spec.title ?? it.title ?? it.idea}`.slice(0, CLIP) });
  }
  return out.slice(-HISTORY_TURNS);
}

export const GAME_CHIP = "Làm trò chơi từ bài này";
const SAD = /buồn|khóc|sợ|ghét|cãi|mắng|đánh|chết|ly hôn|ly dị|cô đơn|tủi|lo lắng|trêu|bắt nạt|giận|đau|nhớ (ba|bố|mẹ)/iu;
const LEARNING = /vì sao|tại sao|thế nào|làm sao|bao nhiêu|là gì|ở đâu|mấy|\?|\d\s*[x×:+*/-]\s*\d|bảng (nhân|chia|cộng|trừ)/iu;

/** Điều đang học: câu hỏi kiến thức hay bài tập gần nhất. Chuyện buồn, riêng tư, đòi làm trò thì bỏ. `at` là mã lượt Lạc đáp. */
export function topicOf(items: Item[]): { text: string; at: number } | null {
  for (let i = items.length - 1; i > 0; i--) {
    const lac = items[i], mine = items[i - 1];
    if (lac.who !== "lac" || mine.who !== "con") continue;
    if (lac.adult || lac.off || lac.make || guardInput(mine.text) !== "ok" || SAD.test(mine.text)) continue;
    // Đề trong ảnh: chỉ biết tên bài.
    const text = mine.photo !== undefined ? lac.lesson?.title : lac.answer || lac.lesson || LEARNING.test(mine.text) ? mine.text : undefined;
    if (text) return { text: text.replace(/\s+/g, " ").trim().slice(0, 120), at: lac.id };
  }
  return null;
}

/** Sau câu hỏi kiến thức hay bài tập, một trong ba chips là dựng trò từ chính bài đó. */
export function chipsFor(items: Item[]): string[] {
  const last = items.at(-1);
  if (last?.who !== "lac") return [];
  const chips = last.chips ?? [];
  return topicOf(items)?.at === last.id && (last.done || chips.length) ? [...chips.slice(0, 2), GAME_CHIP] : chips;
}

export type GameWrite = { id?: string; spec: GameSpec; sprites: Sprites; best: number };
/**
 * Xưởng vừa cất một trò: gắn đúng thẻ. `bench` là thẻ đang mở trong xưởng (null: đang chơi ở kệ).
 * Trò đã có thẻ thì cập nhật mọi thẻ của nó; trò mới sinh ngay trong xưởng ("đố lại người nhà") thì thêm thẻ.
 */
export function bindSave(items: Item[], bench: number | null, write: GameWrite, id: string, spare: number): { items: Item[]; bench: number | null } {
  const game = (old?: SavedGame): SavedGame => ({ id, spec: write.spec, sprites: write.sprites, best: write.best, plays: old?.plays ?? 0, updatedAt: Date.now() });
  const same = (x: Item) => x.who === "game" && x.saved?.id === id;
  if (items.some(same)) return { bench, items: items.map((x) => (same(x) ? { ...(x as GameCard), saved: game((x as GameCard).saved) } : x)) };
  const card = items.find((x): x is GameCard => x.who === "game" && x.id === bench);
  // Mã đã có sẵn mà không thẻ nào mang: trò của kệ, không phải của cuộc nói này.
  if (!card || write.id) return { items, bench };
  if (card.saved) return { bench: spare, items: [...items, { who: "game", id: spare, idea: write.spec.title, saved: game() }] };
  return { bench, items: items.map((x) => (x === card ? { ...card, saved: game() } : x)) };
}

export type Hint = { label: string; art: string; tone: "game" | "ask" | "fun" } & ({ idea: string } | { send: string });
// Trò nào cũng phải động não: tra án, chọn đúng luật, lập đường, đoán quy luật.
const GAMES: Hint[] = [
  { label: "Ai ăn trộm bánh mì? Tra án!", art: "bulb", tone: "game", idea: "Ai ăn trộm bánh mì? Mình cùng tra án theo manh mối" },
  { label: "Khủng long chỉ ăn số chia hết cho 3", art: "math-blocks", tone: "game", idea: "Khủng long chỉ ăn số chia hết cho 3" },
  { label: "Lập đường cho robot lấy kho báu", art: "star", tone: "game", idea: "Lập đường đi cho robot né bẫy tới kho báu" },
  { label: "Đoán quy luật, mở cửa rồng", art: "star", tone: "game", idea: "Đoán quy luật dãy số để mở cửa hang rồng" },
  { label: "Cân xem món nào nặng nhất", art: "math-blocks", tone: "game", idea: "Dùng cái cân để tìm món nặng nhất" },
  { label: "Giải mật mã mở rương", art: "bulb", tone: "game", idea: "Giải mật mã để mở rương kho báu" },
  { label: "Mèo bắt chữ đúng nghĩa", art: "book", tone: "game", idea: "Mèo bắt đúng những từ chỉ con vật" },
  { label: "Phi thuyền qua cổng phép tính", art: "star", tone: "game", idea: "Phi thuyền bay qua cổng có kết quả đúng" },
  { label: "Ếch nhảy số chẵn", art: "math-blocks", tone: "game", idea: "Ếch chỉ nhảy lên lá có số chẵn" },
];
const ASKS: Hint[] = [
  { label: "Vì sao trời mưa?", art: "globe", tone: "ask", send: "Vì sao trời mưa?" },
  { label: "Cá có ngủ không?", art: "bulb", tone: "ask", send: "Cá có ngủ không?" },
  { label: "7 nhân 8 sao nhớ?", art: "pencil", tone: "ask", send: "Làm sao nhớ 7 nhân 8?" },
  { label: "Sao trời màu xanh?", art: "globe", tone: "ask", send: "Vì sao bầu trời màu xanh?" },
  { label: "Kiến đi sao không lạc?", art: "bulb", tone: "ask", send: "Vì sao kiến đi xa mà không lạc đường?" },
  { label: "Chia đôi mãi có hết không?", art: "pencil", tone: "ask", send: "Cứ chia đôi một cái bánh mãi thì có hết không?" },
  { label: "Cầu vồng từ đâu ra?", art: "globe", tone: "ask", send: "Cầu vồng từ đâu ra?" },
  { label: "Sao lá cây màu xanh?", art: "bulb", tone: "ask", send: "Vì sao lá cây màu xanh?" },
  { label: "Trăng đi theo mình à?", art: "star", tone: "ask", send: "Vì sao đi đâu mặt trăng cũng như đi theo mình?" },
];
const FUN: Hint[] = [
  { label: "Kể chuyện cười đi", art: "story", tone: "fun", send: "Kể cho tớ một chuyện cười" },
  { label: "Đố tớ một câu", art: "bulb", tone: "fun", send: "Đố tớ một câu đi" },
  { label: "Kể chuyện phiêu lưu", art: "book", tone: "fun", send: "Kể chuyện phiêu lưu, tớ chọn đường đi" },
  { label: "Vẽ cho tớ con rồng", art: "palette", tone: "fun", send: "Vẽ cho tớ một con rồng" },
  { label: "Đố vui con vật", art: "story", tone: "fun", send: "Đố tớ đoán con vật qua ba gợi ý" },
  { label: "Cùng bịa một truyện", art: "book", tone: "fun", send: "Mình thay nhau mỗi người một câu, bịa một câu chuyện nhé" },
  { label: "Vẽ ngôi nhà trên cây", art: "palette", tone: "fun", send: "Vẽ cho tớ một ngôi nhà trên cây" },
  { label: "Thử tài nói lái", art: "bulb", tone: "fun", send: "Đố tớ một câu nói lái" },
  { label: "Gấp giấy con gì dễ?", art: "raised-hand", tone: "fun", send: "Chỉ tớ gấp một con vật bằng giấy thật dễ" },
];
/** Số ngày theo giờ Việt Nam. */
const dayNumber = (at = Date.now()) => Math.floor((at + 7 * 3600_000) / 86_400_000);
/** Mỗi kho chia ba phần theo ngày: hôm nay không lặp lại gợi ý của hai ngày trước, mà không phải nhớ gì trên máy. */
export const hintPool = (all: Hint[], day: number): Hint[] => all.filter((_, i) => i % 3 === day % 3);
export const HINTS: Hint[][] = [GAMES, ASKS, FUN];
/** Ba gợi ý, đổi mỗi lần mở, luôn có một ý dựng trò chơi. */
export function pickHints(random: () => number = Math.random, day: number = dayNumber()): Hint[] {
  return HINTS.map((g) => hintPool(g, day)).map((g) => g[Math.min(g.length - 1, Math.floor(random() * g.length))]);
}

/** Việc ba mẹ giao còn đang mở, tới hạn hôm nay hoặc quá hạn. */
export const momTasks = (tasks: Task[], today: string): Task[] =>
  tasks.filter((t) => t.origin !== "child" && (t.status === "assigned" || t.status === "in_progress") && t.dueDate <= today)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
