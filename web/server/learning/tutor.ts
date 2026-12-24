// Lạc trả lời khi con hỏi trong lúc làm bài (docs/31). Soạn sẵn, tất định, KHÔNG gọi mô hình: nhận ý của câu hỏi rồi chọn lời đáp theo đúng đề.
// Chỉ máy chủ (và bản demo) dùng. Không lời nào ở đây chứa kết quả của đề; có test. Câu con hỏi không được lưu.
import type { Item } from "../../lib/math.ts";
import { parseMathProblem, type MathForm } from "../../lib/math-eval.ts";
import { hasDangerWords, SAFETY_LINE } from "../../lib/growth-catalog.ts";

/** Hình minh họa quan hệ trong đề. Chỉ gồm số đã có trong đề; chỗ cần tìm luôn là dấu hỏi. */
export type Picture =
  | { kind: "join"; parts: [number, number] }
  | { kind: "rest"; whole: number; part: number }
  | { kind: "more"; base: number; diff: number } | { kind: "less"; base: number; diff: number }
  | { kind: "groups"; groups: number; each: number }
  | { kind: "share"; whole: number; parts: number }
  | { kind: "fit"; whole: number; each: number };

const formOf = (text: string): MathForm | null => { const p = parseMathProblem(text); return p.status === "ok" ? p.problem.form : null; };

export function pictureOf(item: Item, text: string): Picture {
  const { a, b, op } = item, f = formOf(text);
  if (f === "COMPARE_MORE" || f === "COMPARE_LESS") return op === "+" ? { kind: "more", base: a, diff: b } : { kind: "less", base: a, diff: b };
  if (op === "+") return { kind: "join", parts: [a, b] };
  if (op === "−") return { kind: "rest", whole: a, part: b };
  if (op === "×") return f === "SCALE_UP" ? { kind: "groups", groups: b, each: a } : { kind: "groups", groups: a, each: b };
  return f === "DIV_GROUP" || f === "SCALE_TIMES" ? { kind: "fit", whole: a, each: b } : { kind: "share", whole: a, parts: b };
}

/** Kể lại đề bằng câu ngắn, bám đúng quan hệ trong hình. */
export function retell(p: Picture): string {
  switch (p.kind) {
    case "join": return `Có hai phần: ${p.parts[0]} và ${p.parts[1]}. Đề hỏi cả hai phần.`;
    case "rest": return `Lúc đầu có ${p.whole}. Bớt đi ${p.part}. Đề hỏi phần còn lại.`;
    case "more": return `Một bên có ${p.base}. Bên kia nhiều hơn ${p.diff}. Đề hỏi bên kia.`;
    case "less": return `Một bên có ${p.base}. Bên kia ít hơn ${p.diff}. Đề hỏi bên kia.`;
    case "groups": return `Có ${p.groups} nhóm, nhóm nào cũng ${p.each}. Đề hỏi tất cả.`;
    case "share": return `Có ${p.whole}, chia thành ${p.parts} phần bằng nhau. Đề hỏi một phần.`;
    case "fit": return `Có ${p.whole}, mỗi nhóm ${p.each}. Đề hỏi được mấy nhóm.`;
  }
}

/** Khớp cả từ tiếng Việt (\b của JS chỉ hiểu chữ không dấu nên "vẽ", "khó" sẽ trượt). */
const w = (words: string) => new RegExp(`(?<!\\p{L})(?:${words})(?!\\p{L})`, "u");
const GLOSSARY: [RegExp, string][] = [
  [w("chia đều|bằng nhau"), "Chia đều là phần nào cũng nhiều như nhau."],
  [w("tất cả|tổng"), "Tất cả là tính hết, không bỏ phần nào."],
  [w("còn lại|còn"), "Còn lại là phần chưa bị lấy đi."],
  [w("gấp"), "Gấp đôi là có hai phần như nhau."],
  [w("ít hơn|kém"), "Ít hơn là chưa có đủ bằng bên kia."],
  [w("nhiều hơn|hơn"), "Nhiều hơn là có đủ bằng bên kia và còn thêm nữa."],
  [w("mỗi"), "Mỗi là nói từng cái một, cái nào cũng vậy."],
];

export type TalkKind = "safety" | "who" | "answer" | "tired" | "word" | "draw" | "lost" | "why" | "hello" | "unknown";
/** `help`: mức hỗ trợ đã trao (2 = gợi ý cụ thể), để hồ sơ không ghi nhầm là con tự làm. */
export type TalkReply = { kind: TalkKind; say: string; help?: 2; picture?: Picture };

export function reply(item: Item, text: string, asked: string): TalkReply {
  const s = asked.normalize("NFC").toLocaleLowerCase("vi").replace(/\s+/g, " ").trim();
  if (hasDangerWords(s)) return { kind: "safety", say: SAFETY_LINE };
  const picture = pictureOf(item, text);
  if (w("(bạn|lạc|mày|cậu) là (ai|gì|người).*|người thật|có phải (là )?người|robot|máy tính").test(s)) return { kind: "who", say: "Mình là Lạc, một chương trình máy tính. Mình giúp con làm bài." };
  if (w("đáp án|đáp số|(kết quả|bằng) (là )?(bao nhiêu|mấy)|(giải|làm) (hộ|giúp|giùm|dùm)").test(s)) return { kind: "answer", say: "Mình để dành phần đó cho con. Mình cùng tìm từng bước nhé." };
  if (w("mệt|chán|nản|buồn|không muốn (làm|học)|ghét").test(s)) return { kind: "tired", say: "Bài này để lát nữa cũng được. Con muốn nghỉ thì bấm nút Dừng nhé." };
  if (w("là gì|nghĩa là|là sao").test(s)) { const g = GLOSSARY.find(([re]) => re.test(s)); if (g) return { kind: "word", say: g[1], help: 2 }; }
  if (w("vẽ|hình").test(s)) return { kind: "draw", say: "Mình vẽ lên bảng rồi. Dấu hỏi là chỗ cần tìm.", help: 2, picture };
  if (w("(không|chưa|chẳng|ko|k|hông) (hiểu|biết)|khó|là sao|giảng|giải thích|kể lại|đọc lại").test(s)) return { kind: "lost", say: retell(picture), help: 2, picture };
  if (w("tại sao|vì sao|sao lại").test(s)) return { kind: "why", say: "Con nhìn hình trên bảng nhé. Dấu hỏi nằm ở đâu?", help: 2, picture };
  if (w("chào|hello|hi|alo").test(s)) return { kind: "hello", say: "Chào con. Mình cùng làm bài này nhé." };
  return { kind: "unknown", say: "Mình chỉ biết giúp bài này thôi. Con thử bấm Gợi ý nhé." };
}
