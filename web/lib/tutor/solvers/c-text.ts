// Đọc đề cho hai bộ giải hình và đo lường. Đọc trên bản không dấu để gõ không dấu vẫn hiểu,
// nhưng số trích ra luôn cắt từ đề gốc để trỏ lại được nguyên văn.
import { parseQ, q, mul, div, type Q } from "../num.ts";

export type Dim = "len" | "area" | "vol3" | "mass" | "cap" | "time" | "money" | "speed";
/** f: bao nhiêu đơn vị gốc (mm, mm², g, ml, giây, đồng; vận tốc: m/giờ). */
export type Unit = { s: string; dim: Dim; f: number };

const U = (s: string, dim: Dim, f: number): Unit => ({ s, dim, f });
export const UNITS: Record<string, Unit> = {
  mm: U("mm", "len", 1), cm: U("cm", "len", 10), dm: U("dm", "len", 100), m: U("m", "len", 1000), dam: U("dam", "len", 1e4), hm: U("hm", "len", 1e5), km: U("km", "len", 1e6),
  "mm²": U("mm²", "area", 1), "cm²": U("cm²", "area", 100), "dm²": U("dm²", "area", 1e4), "m²": U("m²", "area", 1e6), "dam²": U("dam²", "area", 1e8), "hm²": U("hm²", "area", 1e10), ha: U("ha", "area", 1e10), "km²": U("km²", "area", 1e12),
  "cm³": U("cm³", "vol3", 1), "dm³": U("dm³", "vol3", 1000), "m³": U("m³", "vol3", 1e6),
  g: U("g", "mass", 1), dag: U("dag", "mass", 10), hg: U("hg", "mass", 100), kg: U("kg", "mass", 1000), "yến": U("yến", "mass", 1e4), "tạ": U("tạ", "mass", 1e5), "tấn": U("tấn", "mass", 1e6),
  ml: U("ml", "cap", 1), l: U("l", "cap", 1000),
  "giây": U("giây", "time", 1), "phút": U("phút", "time", 60), "giờ": U("giờ", "time", 3600), "ngày": U("ngày", "time", 86400), "tuần": U("tuần", "time", 604800),
  "đồng": U("đồng", "money", 1),
  "km/giờ": U("km/giờ", "speed", 1000), "m/phút": U("m/phút", "speed", 60), "m/giây": U("m/giây", "speed", 3600),
};

// Cách viết (không dấu) → đơn vị chuẩn. Xếp dài trước để "cm2" không bị đọc thành "cm".
const SPELL: [string, string][] = [
  ["(?:km|ki ?lo ?met) ?/ ?(?:gio|h)", "km/giờ"], ["(?:m|met) ?/ ?phut", "m/phút"], ["(?:m|met) ?/ ?(?:giay|s)", "m/giây"],
  ["(?:km|ki ?lo ?met) (?:mot|moi) gio", "km/giờ"], ["(?:m|met) (?:mot|moi) phut", "m/phút"], ["(?:m|met) (?:mot|moi) giay", "m/giây"],
  ...["mm", "cm", "dm", "dam", "hm", "km", "m"].flatMap((u): [string, string][] => [[`${u}(?:²|\\^2|2(?![a-z0-9]))`, `${u}²`]]),
  ...["cm", "dm", "m"].map((u): [string, string] => [`${u}(?:³|\\^3|3(?![a-z0-9]))`, `${u}³`]),
  ["mi ?li ?met vuong", "mm²"], ["(?:xang|cen) ?ti ?met vuong", "cm²"], ["de ?xi ?met vuong", "dm²"], ["ki ?lo ?met vuong", "km²"], ["met vuong", "m²"],
  ["(?:xang|cen) ?ti ?met khoi", "cm³"], ["de ?xi ?met khoi", "dm³"], ["met khoi", "m³"],
  ["mi ?li ?met", "mm"], ["(?:xang|cen) ?ti ?met", "cm"], ["de ?xi ?met", "dm"], ["de ?ca ?met", "dam"], ["hec ?to ?met", "hm"], ["ki ?lo ?met", "km"],
  ["ki ?lo ?gam", "kg"], ["mi ?li ?lit", "ml"], ["hec ?ta", "ha"],
  ["vnd", "đồng"], ["dong", "đồng"], ["mm", "mm"], ["cm", "cm"], ["dm", "dm"], ["dam", "dam"], ["hm", "hm"], ["km", "km"], ["met", "m"], ["ml", "ml"], ["m", "m"],
  ["kg", "kg"], ["dag", "dag"], ["hg", "hg"], ["gam", "g"], ["g", "g"], ["yen", "yến"], ["tan", "tấn"], ["ta", "tạ"], ["ha", "ha"],
  ["lit", "l"], ["l", "l"], ["giay", "giây"], ["phut", "phút"], ["gio", "giờ"], ["tieng", "giờ"], ["ngay", "ngày"], ["tuan", "tuần"], ["d(?![a-z])", "đồng"],
];
// Sách viết "xăng-ti-mét", bé gõ "xăng ti mét" hay "xăngtimét": gạch nối và khoảng trắng như nhau.
const spelled = (p: string) => p.replace(/ \?/g, "[ -]?").replace(/ (vuong|khoi)/g, "[ -]$1");
const UNIT_RE = new RegExp(`^ ?(?:${SPELL.map(([p]) => `(${spelled(p)})`).join("|")})(?![a-z²³])`);
export function readUnit(s: string): { unit: Unit; len: number } | null {
  const m = UNIT_RE.exec(s);
  if (!m) return null;
  const i = m.slice(1).findIndex((g) => g !== undefined);
  return { unit: UNITS[SPELL[i][1]], len: m[0].length };
}

export type Qty = { v: Q; raw: string; unit: Unit | null };
export type Read = { problem: string; /** đề không dấu, số đã thay bằng #i */ s: string; q: Qty[] };

export function fold(text: string): { f: string; at: number[] } {
  let f = "";
  const at: number[] = [];
  for (let i = 0; i < text.length; i++) {
    const c = text[i].toLowerCase().replace(/đ/g, "d");
    const base = c === "²" || c === "³" ? c : c.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    for (const ch of base) { f += /[\u00a0\u202f\t\n\r]/.test(ch) ? " " : ch === "−" || ch === "–" ? "-" : ch; at.push(i); }
  }
  return { f, at };
}

/** Đề trỏ tới hình vẽ thì không đọc được: thiếu nửa đề. */
const PICTURE = /hinh (?:ben|duoi|tren(?! ban do)|ve|sau)\b|nhu hinh|trong hinh|so do (?:sau|ben|duoi)|hinh minh ?hoa/;

export function read(text: string): Read | null {
  const problem = text.normalize("NFC").trim();
  if (!problem || problem.length > 400) return null;
  const { f, at } = fold(problem);
  if (PICTURE.test(f)) return null;
  // "Bài 3:", "a)" là số thứ tự, không phải số của đề: xóa nhưng giữ nguyên vị trí.
  let g = f.replace(/^ *(?:bai|cau)(?: toan| so)? *\d+ *[:.)]/, (m) => " ".repeat(m.length));
  g = g.replace(/(^|[.:;?] *)[abc]\)/g, (m) => m.replace(/[abc]\)/, "  "));
  // "5.200" có thể là năm nghìn hai trăm hoặc năm phẩy hai: không đoán.
  if (/\d\.\d{3}(?!\d)/.test(g)) return null;
  // Tên riêng sau "bác", "cô"... không đổi gì bài toán. Chỉ bỏ khi viết hoa, để không nuốt chữ thường.
  const NAME = /(?<=(?:^|\s)(?:[Bb]ác|[Cc]hú|[Cc]ô|[Ôô]ng|[Bb]à|[Aa]nh|[Cc]hị|[Bb]ạn|[Bb]é|[Bb]ac|[Cc]hu|[Cc]o|[Oo]ng|[Bb]a|[Cc]hi|[Bb]an|[Bb]e) )\p{Lu}\p{Ll}+/gu;
  for (const m of problem.matchAll(NAME)) {
    const from = at.indexOf(m.index), to = at.lastIndexOf(m.index + m[0].length - 1);
    g = g.slice(0, from) + " ".repeat(to - from + 1) + g.slice(to + 1);
  }
  const qs: Qty[] = [];
  let s = "", i = 0;
  const NUM = /\d{1,3}(?: \d{3})+(?![\d/])(?:[.,]\d+)?|\d+(?:[.,]\d+)?(?: ?\/ ?\d+)?/y;
  while (i < g.length) {
    // Số 2, 3 dính sau "m", "cm"... là mũ của đơn vị (m2, dm3), không phải số của đề.
    const power = /[23]/.test(g[i]) && !/[\da-z]/.test(g[i + 1] ?? "") && /(?:^|[^a-z])(?:mm|cm|dm|dam|hm|km|m)$/.test(g.slice(0, i));
    NUM.lastIndex = i;
    const m = power ? null : NUM.exec(g);
    if (!m) { s += g[i++]; continue; }
    const end = i + m[0].length;
    if (/^[.,]\d/.test(g.slice(end))) return null;
    const raw = problem.slice(at[i], at[end - 1] + 1);
    const v = parseQ(m[0]);
    if (!v) return null;
    const u = readUnit(g.slice(end));
    qs.push({ v, raw, unit: u?.unit ?? null });
    s += ` #${qs.length - 1} `;
    i = end + (u?.len ?? 0);
  }
  return { problem, s: s.replace(/\s+/g, " ").trim(), q: qs };
}

/** Đổi giá trị sang đơn vị khác cùng loại. */
export const convert = (v: Q, from: Unit, to: Unit): Q => div(mul(v, q(from.f)), q(to.f));

/** Viết số chấm thập phân để làm `value` của Num và để tính tiếp. */
export function raw(v: Q): string {
  if (v.d === 1) return String(v.n);
  let k = 0;
  while (k < 7 && (v.n * 10 ** k) % v.d) k++;
  return k > 6 ? `${v.n}/${v.d}` : (v.n / v.d).toFixed(k);
}
/** Viết được bằng số thập phân gọn (tối đa 3 chữ số sau dấu phẩy). */
export const tidy = (v: Q): boolean => (v.n * 1000) % v.d === 0 && Math.abs(v.n / v.d) <= 1e9;

/** Sau khi đã nhặt hết phần hiểu được, chỉ còn lại được những chữ vô hại. Gặp chữ lạ là thôi. */
export function onlyWords(s: string, allowed: Set<string>): boolean {
  const rest = s.replace(/[.,;:?!()"'“”=…_>-]+/g, " ").split(" ").filter(Boolean);
  return rest.every((w) => allowed.has(w));
}
export const words = (list: string): Set<string> => new Set(list.split(/\s+/).filter(Boolean));
