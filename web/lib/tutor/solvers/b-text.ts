// Đọc đề theo kiểu "tách ý": số thành #i, câu chia thành mệnh đề, danh từ so bằng từ khóa chứ không bằng cả cụm.
import { parseQ, q, type Q } from "../num.ts";

export type Tk = { raw: string; value: Q; pct: boolean; frac: boolean };
export type Text = {
  tokens: Tk[];
  /** Cả đề (chữ thường, số đã thay bằng #i). */
  all: string;
  /** Phần cho và phần hỏi. */
  body: string; ask: string;
  /** Mệnh đề của phần cho. */
  clauses: string[];
};

const ASK = /bao nhiêu|mấy|^hỏi(?![\p{L}])|^tính(?![\p{L}])|^tìm(?![\p{L}])|viết số|số nào/u;
export const has = (s: string, src: string) => new RegExp(`(?<![\\p{L}])(?:${src})(?![\\p{L}])`, "u").test(s);
export const ids = (s: string) => [...s.matchAll(/#(\d+)/g)].map((m) => Number(m[1]));

export function read(problem: string): Text | null {
  const text = problem.normalize("NFC").replace(/[\u00a0\u202f]/g, " ").replace(/\s+/g, " ").trim();
  // Chỉ đọc đề có dấu; đề không dấu để các bộ khuôn lo.
  if (text.length > 400 || !/[\u00c0-\u1ef9]/.test(text)) return null;
  const tokens: Tk[] = [];
  // "Lớp 5A", "tổ 2": chữ số trong tên không phải số của đề.
  let s = text.replace(/(?<![\p{L}\d])(\d)(?=[A-Ea-e](?![\p{L}\d]))|(?<=(?<![\p{L}])(?:lớp|khối|tổ|đội) )([1-9])(?![\d ,]*\d)/gu, (_, a, b) => String.fromCharCode(0xe000 + +(a ?? b))).replace(/(\d{1,3}(?:[ .]\d{3})+(?!\d)|\d+)(,\d+)?(\s*\/\s*\d+)?(\s?%)?/g, (m, int: string, dec = "", fr = "", pct = "") => {
    const whole = int.replace(/[ .]/g, "");
    const value = parseQ(fr ? `${whole}${fr.replace(/\s/g, "")}` : whole + dec);
    tokens.push({ raw: m.trim(), value: value && !(fr && dec) ? value : q(-1), pct: !!pct, frac: !!fr });
    return `#${tokens.length - 1}${pct ? " %" : ""}`;
  });
  if (tokens.some((t) => t.value.n < 0)) return null;
  s = s.toLocaleLowerCase("vi")
    .replace(/ki[- ]?lô[- ]?gam/g, "kg").replace(/ki[- ]?lô[- ]?mét/g, "km").replace(/xăng[- ]?ti[- ]?mét/g, "cm")
    .replace(/(?<![\p{L}])lít(?![\p{L}])/gu, "l").replace(/(?<![\p{L}])mét(?! vuông)(?![\p{L}])/gu, "m").replace(/(#\d+) cân(?![\p{L}])/gu, "$1 kg");
  const sentences = s.split(/[.?!]+(?=\s|$)/).map((x) => x.trim()).filter(Boolean);
  const body: string[] = [], ask: string[] = [];
  for (const x of sentences) {
    if (!ASK.test(x)) { body.push(x); continue; }
    // "Có ..., hỏi ..." trong cùng một câu: phần trước chữ hỏi vẫn là dữ kiện.
    const m = /^(.*?#\d+.*?)(?:[,;] ?| )((?:hỏi|tính|tìm|thì) .*)$/u.exec(x);
    if (m && ASK.test(m[2]) && !ASK.test(m[1])) { body.push(m[1]); ask.push(m[2]); }
    else ask.push(x);
  }
  // Hai câu hỏi trong một đề thì không biết bé cần câu nào.
  if (ask.length !== 1) return null;
  const clauses = body.flatMap((x) => x.split(/[,;:]/)).flatMap((p) => {
    const bits = p.split(/ (?:và|rồi|nhưng) /);
    return bits.length > 1 && bits.every((b) => b.includes("#")) ? bits : [p];
  }).map((x) => x.trim()).filter(Boolean);
  return { tokens, all: s, body: body.join(" . "), ask: ask.join(" . "), clauses };
}

/** Chữ mang ý phép tính. Khung nào không giải thích được chữ nào thì không được giải. */
const HAZARDS = ["không", "chưa", "thêm", "bớt", "gấp", "hơn", "kém", "mỗi", "giảm", "nửa", "tăng", "lần", "bằng", "còn", "thừa", "dư", "trong đó", "gồm", "trung bình",
  "chia", "lãi", "khác", "đều", "mất", "vỡ", "hỏng", "trả", "đưa", "nghỉ", "một số", "một ít", "vài", "dỡ", "rơi", "nữa", "kể cả", "ngoài", "trừ", "tổng", "hiệu", "tất cả", "cả hai"];
/** Bỏ các chữ khung đã hiểu; còn chữ phép tính nào thì sai khung. */
export function clean(t: Text, allowed: string[]): boolean {
  let s = t.all;
  for (const w of [...allowed].sort((a, b) => b.length - a.length)) s = s.replace(new RegExp(`(?<![\\p{L}])(?:${w})(?![\\p{L}])`, "gu"), " ");
  return !HAZARDS.some((w) => has(s, w)) && (allowed.includes("%") || !s.includes("%"));
}

const EMPTY = new Set(("số của là bằng có được trong đó và cả cái con quả trái cây quyển cuốn viên chiếc bạn học sinh người bao nhiêu mấy hỏi tính tìm tất hái trồng đào nuôi bán chứa dài đựng làm thì so với vừa " +
  "kg g tạ tấn yến m cm km l đồng").split(" "));
/** Từ khóa của một cụm danh từ: "số cây cam" → cam. */
export const keys = (phrase: string) => phrase.split(/\s+/).filter((w) => w && !EMPTY.has(w) && !w.includes("#"));
