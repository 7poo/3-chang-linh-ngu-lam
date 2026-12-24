// Hiểu câu con gõ hoặc nói ở phía trình duyệt (docs/31): số, phép tính, hay một câu hỏi. Không chấm, không biết đáp án.
export type Heard = { type: "number"; value: string } | { type: "op"; value: "+" | "−" | "×" | ":" } | { type: "ask"; value: string };

const DIGIT: Record<string, number> = { không: 0, một: 1, mốt: 1, hai: 2, ba: 3, bốn: 4, tư: 4, năm: 5, lăm: 5, nhăm: 5, sáu: 6, bảy: 7, bẩy: 7, tám: 8, chín: 9 };
/** "mười bảy" → 17, "hai mươi tư" → 24, "một trăm linh năm" → 105. Không chắc thì trả null. */
export function vnNumber(raw: string): number | null {
  const s = raw.normalize("NFC").toLocaleLowerCase("vi").replace(/[.,!?]/g, " ").replace(/\s+/g, " ").trim();
  if (/^\d{1,6}$/.test(s)) return Number(s);
  if (!s) return null;
  let total = 0, cur = 0, last: number | null = null, seen = false;
  for (const w of s.split(" ")) {
    if (w in DIGIT) { if (last !== null) return null; last = DIGIT[w]; seen = true; }
    else if (w === "mười") { if (last !== null) return null; cur += 10; seen = true; }
    else if (w === "mươi") { if (last === null || last < 2) return null; cur += last * 10; last = null; }
    else if (w === "trăm") { if (last === null || cur) return null; cur += last * 100; last = null; }
    else if (w === "linh" || w === "lẻ") { if (!cur || cur % 100 || last !== null) return null; }
    else if (w === "nghìn" || w === "ngàn") { if (total || (last === null && !cur)) return null; total = (cur + (last ?? 0)) * 1000; cur = 0; last = null; }
    else return null;
  }
  return seen ? total + cur + (last ?? 0) : null;
}
const OPS: [RegExp, "+" | "−" | "×" | ":"][] = [[/^(cộng|\+)$/, "+"], [/^(trừ|-|−)$/, "−"], [/^(nhân|x|×|\*)$/, "×"], [/^(chia|:|÷)$/, ":"]];

export function understand(raw: string): Heard {
  const text = raw.trim();
  // Bỏ phần đệm quen miệng: "con chọn phép …", "kết quả là …", "… ạ".
  const core = text.normalize("NFC").toLocaleLowerCase("vi").replace(/[.!]+$/, "")
    .replace(/^(dạ|con|em|tớ|mình|thưa)\s+/, "").replace(/^(nghĩ|chọn|làm|dùng|đoán)\s+/, "").replace(/^(kết quả|đáp số)\s+/, "")
    .replace(/^(là|bằng)\s+/, "").replace(/^(phép|tính)\s+/, "").replace(/\s+(ạ|nhé|nha)$/, "").trim();
  const op = OPS.find(([re]) => re.test(core));
  if (op) return { type: "op", value: op[1] };
  const n = vnNumber(core);
  if (n !== null) return { type: "number", value: String(n) };
  return { type: "ask", value: text };
}
/** Chữ trên màn sang lời đọc: dấu phép tính thành tiếng. Dấu hai chấm chỉ đổi khi nằm giữa hai số. */
export const speakable = (s: string) => s.replace(/(\d)\s*\+\s*(?=\d)/g, "$1 cộng ").replace(/(\d)\s*[−–-]\s*(?=\d)/g, "$1 trừ ").replace(/(\d)\s*×\s*(?=\d)/g, "$1 nhân ")
  .replace(/(\d)\s*:\s*(?=\d)/g, "$1 chia ").replace(/\s*=\s*/g, " bằng ").replace(/\([+−×:]\)/g, "").replace(/\s+/g, " ").trim();
