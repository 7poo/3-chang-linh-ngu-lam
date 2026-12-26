// docs/38: đố vui do MÃ lo, mô hình không được tự đố. Không lưu gì ở máy chủ: câu đang đố nhận lại từ lịch sử trò chuyện.
import type { ChatEvent, Turn } from "./contract.ts";
import { RIDDLE_DATA } from "./riddle-data.ts";
import { fold, isPlain, words } from "./words.ts";

export type Riddle = { id: string; q: string; answer: string; accept: string[]; hints: string[] };
export const RIDDLES: Riddle[] = RIDDLE_DATA.map(([id, q, answer, alts, ...hints]) => ({ id, q, answer, accept: [answer, ...alts.split("|").filter(Boolean)], hints }));

const match = (text: string, re: RegExp, plainRe: RegExp): boolean => (isPlain(text) ? plainRe.test(words(text)) : re.test(words(text)));
/** "đố con đi", "đố tớ câu nữa", "chơi đố vui". Không phải "con đố Lạc" hay một câu đố bé đưa ra. */
const WANTS = /^(?:lạc (?:ơi )?)?(?:(?:hãy )?đố (?:con|tớ|mình|tui|em)(?: (?:đi|nữa|một|1|câu|khác|tiếp|vui|nào|nha|nhé|với))*|(?:(?:con|tớ|mình) muốn )?(?:chơi )?(?:câu đố|đố vui)(?: (?:đi|nữa|khác|nha|nhé))*|(?:đố )?(?:cho )?(?:con |tớ )?(?:một |1 )?câu (?:đố )?(?:nữa|khác|tiếp)(?: (?:đi|nha|nhé))*|đố (?:tiếp|nữa)(?: đi)?)(?: lạc)?(?: (?:ơi|đi))?$/u;
const WANTS_PLAIN = new RegExp(fold(WANTS.source), "u");
/** Chỉ kêu chán, không kèm chuyện gì khác (có chuyện thì để mô hình nghe). */
const BORED = /^(?:lạc (?:ơi )?)?(?:(?:con|tớ|mình|tui|em) )?(?:đang )?chán(?: (?:quá|ghê|thế|vậy|òm|lắm|ghớm))*(?: lạc(?: ơi)?)?(?: (?:không|ko|k|hong|chả|chẳng) biết (?:làm|chơi) (?:gì|j)(?: hết| cả)?)?$/u;
const BORED_PLAIN = new RegExp(fold(BORED.source).replace("chan(?", "(?:chan|chán)(?"), "u");
const HINT = /gợi ý|goi y|nhắc|khó quá|kho qua/u;
const GIVE_UP = /(?:^| )(?:chịu|chiu|thua|bó tay|bo tay|đáp án|dap an)(?: |$)|(?:không|ko|k|hong) (?:biết|bit|ra|đoán|doan)|(?:khong) (?:biet|ra)/u;

const FILLER = /^(?:(?:dạ|da|thì|chắc|chac|hình như|hinh nhu|con|tớ|mình) )*(?:(?:nghĩ|nghi|đoán|doan) )?(?:(?:đó|do|đấy) )?(?:(?:là|la) )?|(?: (?:ạ|a|phải không|phai khong|đúng không|dung khong|hả|ha|nhỉ|nha|nhé|đó|đấy))+$/gu;
const CLASS = /^(?:(?:con|cái|quả|trái|cây|đôi|chiếc|hàm|bàn|quyển|cuốn|lá|ngọn|cai|qua|trai|cay|doi|chiec|ham|ban|quyen|cuon|la|ngon) )+/u;
/** Đoán đúng nếu phần tên trùng đáp án (bỏ chữ chỉ loại và lời đệm). */
export function isRight(guess: string, r: Riddle): boolean {
  const plain = isPlain(guess), norm = (s: string) => (plain ? fold(s) : s);
  const core = (s: string) => { const t = norm(words(s)).replace(FILLER, "").trim(); return t.replace(CLASS, "") || t; };
  const g = core(guess), raw = norm(words(guess)).replace(FILLER, "").trim();
  return r.accept.some((a) => norm(words(a)) === raw || core(a) === g);
}

const rightLine = (r: Riddle) => `Đúng rồi, là ${r.answer}!`;
const revealLine = (r: Riddle) => `Đáp án là ${r.answer}.`;

/** Câu đang đố dở (trong hai lượt Lạc nói gần nhất) và số gợi ý đã đưa. */
export function pending(history: Turn[]): { r: Riddle; hints: number } | null {
  const lac = history.filter((t) => t.who === "lac").map((t) => t.text.normalize("NFC"));
  for (let i = lac.length - 1; i >= 0; i--) {
    const r = RIDDLES.find((x) => lac[i].includes(x.q));
    const since = lac.slice(i);
    if (r) return since.some((t) => t.includes(rightLine(r)) || t.includes(revealLine(r))) || since.length > 4 ? null : { r, hints: r.hints.filter((h) => since.some((t) => t.includes(h))).length };
  }
  return null;
}

const next = (history: Turn[], seed: number): Riddle => {
  const used = history.map((t) => t.text).join("\n");
  const left = RIDDLES.filter((r) => !used.includes(r.q));
  const pool = left.length ? left : RIDDLES;
  return pool[Math.abs(Math.trunc(seed)) % pool.length];
};

/**
 * Lượt đố vui mã tự trả lời được, hoặc null để mô hình lo.
 * `seed` chọn câu đố (route đưa đồng hồ vào; test đưa số cố định).
 */
export function riddleTurn(text: string, history: Turn[], seed: number): ChatEvent[] | null {
  const say = (...xs: string[]): ChatEvent[] => xs.map((t) => ({ t: "say", text: t }));
  const chips = (...items: string[]): ChatEvent => ({ t: "chips", items });
  const open = pending(history);
  const pose = (lead: string) => { const r = next(history, seed); return [...say(lead, r.q), chips("Gợi ý cho con", "Con chịu", "Câu khác đi")]; };
  const bored = match(text, BORED, BORED_PLAIN);
  if (bored) return [...pose("Chán hả, mình có câu đố nè.").slice(0, -1), chips("Gợi ý cho con", "Con chịu", "Kể chuyện đi")];
  if (match(text, WANTS, WANTS_PLAIN)) return pose("Nghe nè.");
  if (!open) return null;
  const { r, hints } = open, low = words(text);
  const done = chips("Đố con câu nữa", "Kể chuyện đi", "Làm trò chơi đi");
  if (low.split(" ").length <= 8 && isRight(text, r)) return [...say(rightLine(r)), done];
  if (HINT.test(low)) return hints < r.hints.length ? [...say(`Gợi ý nè: ${r.hints[hints]}`), chips("Gợi ý nữa", "Con chịu")] : [...say("Hết gợi ý rồi.", revealLine(r)), done];
  if (GIVE_UP.test(low) && low.split(" ").length <= 8) return [...say("Không sao, câu này cũng lắt léo.", revealLine(r)), done];
  // Một lời đoán ngắn: sai thì đưa gợi ý. Câu dài hay câu hỏi khác thì để mô hình nghe.
  if (/(^| )(đố|do lac|do lại)( |$)/u.test(low)) return null; // bé đố lại Lạc: không phải lời đoán
  if (low.split(" ").length <= 4 && !/[?]|(^| )(sao|gì|gi|ai|đâu|dau)( |$)/u.test(text.toLocaleLowerCase("vi")) && !/(^| )(buồn|buon|chán|chan|thôi|thoi|chào|chao|bye)( |$)/u.test(low)) {
    return hints < r.hints.length ? [...say("Chưa phải đâu.", `Gợi ý nè: ${r.hints[hints]}`), chips("Gợi ý nữa", "Con chịu")] : [...say("Chưa phải.", revealLine(r)), done];
  }
  return null;
}
