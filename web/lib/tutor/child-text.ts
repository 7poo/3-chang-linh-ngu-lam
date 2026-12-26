// Câu trẻ gõ liền, không dấu câu, có lời thừa: dựng lại vài cách viết gọn để bộ giải đọc (docs/39, đợt sửa sau dùng thử).
// Không đoán đáp số ở đây: mỗi cách viết vẫn phải qua bộ giải đọc chặt, không qua thì coi như không nhận.
import { fold } from "../lac/words.ts";

/** Tìm trên bản bỏ dấu (cùng độ dài với bản gốc), sửa trên bản gốc. */
function sub(text: string, re: RegExp, to: (m: RegExpExecArray, part: (group: number) => string) => string): string {
  const flat = fold(text).toLowerCase();
  if (flat.length !== text.length) return text;
  let out = "", at = 0;
  for (const m of flat.matchAll(new RegExp(re.source, "gd"))) {
    const hit = m as unknown as RegExpExecArray & { indices: ([number, number] | undefined)[] };
    out += text.slice(at, m.index) + to(hit, (g) => { const i = hit.indices[g]; return i ? text.slice(i[0], i[1]) : ""; });
    at = m.index + m[0].length;
  }
  return out + text.slice(at);
}

const ME = "(?:con|minh|em|to|chau)";
const HEAD = new RegExp(`^(?:(?:lac|co|thay|me|ba|bo|ban|cau) oi|cho ${ME} hoi|${ME} (?:khong|ko|k|chua) (?:biet|hieu)(?: cach)?(?: lam| tinh| giai)?|(?:giai|lam|tinh|chi|day|giup|ho)(?: giup| ho| gium)? ${ME}(?: lam| tinh| giai| voi)?|(?:giai|lam|tinh) (?:giup|ho|gium)|(?:bai|cau|phep tinh)(?: toan)?(?: nay)?(?: lam (?:sao|the nao)| kho qua)?|lam (?:sao|the nao)(?: de)?(?: tinh| lam| giai)?|do (?:ban|lac|cau)|(?:the|vay)(?= ))(?![a-z])[\\s:,.!-]*`);
const TAIL = new RegExp(`[\\s,.!-]*(?<![a-z])(?:(?:giup|ho|gium) ${ME}(?: voi| nhe| nha| a)?|(?:la|thi) (?:bao nhieu|may)|(?:bang|ra) (?:bao nhieu|may)|lam (?:sao|the nao)|${ME} (?:khong|ko) (?:biet|hieu)(?: lam)?|a|nhe|nha|voi|di|vay|ta|ha|the)\\s*[?.!]*$`);

function trim(text: string): string {
  let t = text.replace(/\s+/g, " ").trim();
  for (let before = ""; before !== t;) { before = t; t = sub(t, HEAD, () => "").trim(); t = sub(t, TAIL, () => "").trim(); }
  return t;
}

/** "7 nhân 8", "36 chia 4", "12 cộng 5 bằng mấy": cả câu chỉ là phép tính thì đổi chữ thành dấu. */
function expression(text: string): string | null {
  let t = sub(text, /(?<=[\d)]\s*)(?<![a-z])(nhan|chia|cong|tru|x|\*)(?![a-z])(?=\s*[\d(])/, (m) => ({ nhan: "×", chia: ":", cong: "+", tru: "−", x: "×", "*": "×" })[m[1]]!);
  t = sub(t, /\s*(?<![a-z])(?:bang(?: bao nhieu| may)?|bao nhieu|may)\s*(?=[?.]*$)/, () => "");
  t = t.replace(/\s*[=?.]+\s*$/, "").replace(/([\d)])\s*([×:+−])\s*(?=[\d(])/g, "$1 $2 ").trim();
  return /^[\d\s/.,()+\-−×:]+$/.test(t) && /\d\s*[+\-−×:]\s*[\d(]|\d\/\d/.test(t) ? t : null;
}

const HOLDER = "(?:ban|to|nhom|hop|tui|dia|ro|hang|nguoi|em|con|lop|xe|thung|bo|chong)";
const stop = (before: string, mark: string) => (/[.,;?!:]\s*$/.test(before) ? " " : `${mark} `);

/** Đề lời văn gõ liền: thêm dấu câu ở chỗ rõ ràng, viết lại hai cách hỏi trẻ hay dùng. */
function punctuate(text: string): string {
  const plain = fold(text) === text;
  const w = (marked: string) => (plain ? fold(marked) : marked);
  // "chia 4 tổ" là chia đều thành 4 tổ.
  let t = sub(text, new RegExp(`(?<![a-z])(chia(?: cho| thanh| vao)? (\\d+) )(?=${HOLDER}(?![a-z]))`), (_m, part) => `${w("chia đều thành")} ${part(2)} `);
  // "mỗi bạn mấy cái" là "mỗi bạn có mấy cái".
  t = sub(t, new RegExp(`(?<![a-z])(moi ${HOLDER}) (?=may|bao nhieu)`), (_m, part) => `${part(1)} ${w("có")} `);
  // "... 4 hộp có bao nhiêu bút" là "có 4 hộp. hỏi có tất cả bao nhiêu bút".
  const flat = fold(t).toLowerCase();
  const ask = new RegExp(`[\\s,.]+(\\d+) (${HOLDER})(?: nhu (?:the|vay))?(?: thi)?(?: co)?(?: tat ca)? (?=(?:bao nhieu|may) )`).exec(flat);
  if (ask && /(?<![a-z])moi(?![a-z])/.test(flat.slice(0, ask.index))) {
    const n = ask.index + ask[0].indexOf(ask[1]);
    t = `${t.slice(0, ask.index)}. ${w("Có")} ${t.slice(n, n + ask[1].length + 1 + ask[2].length)}. ${w("Hỏi có tất cả")} ${t.slice(ask.index + ask[0].length)}`;
  }
  const cut = (re: RegExp, mark: string) => {
    t = sub(t, re, (m) => {
      const before = t.slice(0, m.index);
      return `${stop(before, mark)}${t.slice(m.index, m.index + m[0].length).trimStart()}`;
    });
  };
  // Câu hỏi đứng riêng.
  cut(/(?<=[a-z0-9)]) +hoi(?![a-z])/, ".");
  cut(new RegExp(`(?<=[a-z0-9)]) +moi ${HOLDER}(?![a-z])(?=[^\\d]*(?<![a-z])(?:may|bao nhieu))`), ".");
  cut(new RegExp(`(?<=[a-z0-9)]) +moi ${HOLDER}(?![a-z])(?=.*\\d)`), ",");
  // "... 15 viên bi Bình cho thêm 8 viên": người cho đứng đầu câu mới.
  cut(/(?<=[a-z]) +[a-z]+ (?:cho|tang|bieu) them(?![a-z])/, ".");
  cut(/(?<=[a-z]) (?<!(?:deu|duoc|hoi|me|ba|bo|chia|lai) )(?:roi )?(?:(?:cho|tang|bieu)(?! them)(?= [a-z]+ \d)|(?:cho di|an|bot|lam mat|danh mat|lam vo|dung het|ban di|mua them|duoc cho them|duoc tang them|cat di|bay di|chay di)(?= (?:het )?\d))/, ",");
  return t.replace(/\s+([.,?])/g, "$1").replace(/\s+/g, " ").trim();
}

// ---- Gõ nửa dấu nửa không ------------------------------------------------------------------------------------------------

// Chỉ đổi chữ ĐANG KHÔNG DẤU, trong câu có hỏi số lượng. Cụm trước, chữ lẻ sau; bộ giải vẫn là người quyết.
const PHRASES: [RegExp, string][] = ([
  // "An" là tên bạn nên "ăn" chỉ đổi chữ viết thường.
  ["an(?= (?:hết|het|mất|mat|\\d))", "ăn", "gu"],
  ["hoi", "hỏi"], ["con lai(?= (?:may|mấy|bao))", "còn lại"], ["con(?= (?:may|mấy|bao nhi|lại (?:may|mấy|bao)))", "còn"],
  ["bao nhieu", "bao nhiêu"], ["tat ca", "tất cả"], ["chia deu", "chia đều"], ["xep deu", "xếp đều"], ["chia đeu", "chia đều"], ["xếp đeu", "xếp đều"], ["xep(?= đều)", "xếp"], ["chia(?= đeu)", "chia"],
  ["(?<!(?:moi|mỗi) )ban(?= (?:di|đi|duoc|được|het|hết)(?![\\p{L}]))", "bán"], ["moi", "mỗi"], ["may(?! (?:man|áo|ao|quan|quần|va|đồ|do)(?![\\p{L}]))", "mấy"],
  ["nhieu hon", "nhiều hơn"], ["it hon", "ít hơn"], ["trong(?= (?:nhiều|ít|mấy|bao|được|\\d))", "trồng"],
  ["(?<=(?:vào|vao|mỗi|moi) )ngan", "ngăn"], ["ngan", "ngàn"], ["(?<=(?:[\\d]|mấy|may|bao nhiêu) )qua", "quả"],
  ["co", "có"], ["them", "thêm"], ["duoc", "được"], ["het", "hết"], ["di", "đi"], ["me", "mẹ"], ["vien", "viên"], ["cai", "cái"], ["quyen", "quyển"], ["cay", "cây"],
  ["keo", "kẹo"], ["banh", "bánh"], ["hop", "hộp"], ["but", "bút"], ["vo", "vở"], ["tao", "táo"], ["ban", "bạn"],
  ["cat", "cắt"], ["tang", "tặng"], ["bieu", "biếu"], ["vao", "vào"], ["hang", "hàng"], ["lop", "lớp"], ["nu", "nữ"], ["mat", "mất"], ["dung", "dùng"], ["sach", "sách"], ["gao", "gạo"],
] as [string, string, string?][]).map(([from, to, flags]) => [new RegExp(`(?<![\\p{L}])${from}(?![\\p{L}])`, flags ?? "giu"), to]);

/** "cho bạn 6 viên hoi con may vien" -> "cho bạn 6 viên hỏi còn mấy viên". Câu không hỏi số lượng thì để nguyên. */
export function restore(text: string): string {
  const t = text.normalize("NFC");
  if (!/(?<![\p{L}])(may|mấy|bao nhieu|bao nhiêu)(?![\p{L}])/iu.test(t)) return t;
  return PHRASES.reduce((s, [re, to]) => s.replace(re, (hit: string) => (hit[0] === hit[0].toLowerCase() ? to : to[0].toUpperCase() + to.slice(1))), t);
}

/** Câu chỉ là một phép tính (kể cả "bang may", "tính giúp con") thì trả về phép tính; không thì null. */
export function bareSum(raw: string): string | null {
  return expression(trim(raw.normalize("NFC").replace(/\s+/g, " ").trim()));
}

/** Đề gõ nửa dấu cho ra chữ đọc được: phục hồi chữ quen, thêm dấu câu. null: phần lớn vẫn không dấu. */
export function readable(raw: string): string | null {
  const t = punctuate(trim(restore(raw.replace(/\s+/g, " ").trim())));
  const all = t.match(/\p{L}{2,}/gu) ?? [];
  return all.length && all.filter((w) => fold(w) !== w).length / all.length >= 0.45 ? t : null;
}

/** Các cách viết gọn đáng thử, khác câu gốc. Câu không có hai con số thì không phải đề tính: không đụng. */
export function childForms(raw: string): string[] {
  const text = raw.normalize("NFC").replace(/\s+/g, " ").trim();
  if (text.length > 600 || (text.match(/\d+/g) ?? []).length < 2) return [];
  const bare = trim(text);
  const expr = expression(bare);
  if (expr) return expr === text ? [] : [expr];
  const shapes = (s: string) => {
    const full = punctuate(s);
    return [s, full, /[?]\s*$/.test(full) ? full : `${full.replace(/[.,!]+$/, "")}?`];
  };
  // Bản đủ dấu thử trước để đề hiện ra đọc được; rồi tới bản bỏ hết dấu, bộ giải đọc được nhiều câu kiểu đó.
  const marked = restore(bare);
  return [...new Set([...(marked === bare ? [] : shapes(marked)), ...shapes(bare), ...(marked === bare ? [] : shapes(fold(bare)))])].filter((x) => x && x !== text);
}
