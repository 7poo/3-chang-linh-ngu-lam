// Chữ trên vở → lời cô giáo đọc (docs/36 mục 8). Hàm thuần, chạy được cả ở máy chủ và trình duyệt.
// Vì sao không để máy đọc tự lo: máy đọc "8 m" thành "tám mờ", "3/4" thành "ba tư", "(8 + 5) × 2" thì bỏ ngoặc.
// Giới hạn: chữ tiếng Anh giữ nguyên, giọng Việt sẽ đọc lơ lớ.

const ONES = ["không", "một", "hai", "ba", "bốn", "năm", "sáu", "bảy", "tám", "chín"];

/** 0–999. `full`: đứng sau hàng lớn hơn nên phải đọc đủ "không trăm", "linh". */
function triple(n: number, full: boolean): string {
  const h = Math.floor(n / 100), t = Math.floor(n / 10) % 10, u = n % 10;
  const out: string[] = [];
  if (h || full) out.push(ONES[h], "trăm");
  if (t === 0) {
    if (u) { if (out.length) out.push("linh"); out.push(ONES[u]); }
  } else {
    out.push(t === 1 ? "mười" : `${ONES[t]} mươi`);
    if (u === 1 && t > 1) out.push("mốt");
    else if (u === 4 && t > 1) out.push("tư");
    else if (u === 5) out.push("lăm");
    else if (u) out.push(ONES[u]);
  }
  return out.join(" ");
}

/** Số nguyên không âm viết liền ("100000"). Dài quá hay có số 0 đứng đầu (số điện thoại) thì đọc từng chữ số. */
export function integerWords(digits: string): string {
  if (/^0\d/.test(digits) || digits.length > 15) return [...digits].map((d) => ONES[+d]).join(" ");
  if (/^0+$/.test(digits)) return "không";
  const groups: number[] = [];
  for (let i = digits.length; i > 0; i -= 3) groups.unshift(Number(digits.slice(Math.max(0, i - 3), i)));
  const out: string[] = [];
  groups.forEach((g, i) => {
    const place = groups.length - 1 - i; // 0 đơn vị, 1 nghìn, 2 triệu, 3 tỉ, 4 nghìn tỉ
    if (g) out.push(triple(g, i > 0), ["", "nghìn", "triệu", "tỉ", "nghìn"][place]);
    if (place === 3 && groups.length > 4 && !g) out.push("tỉ"); // "một nghìn tỉ": giữ chữ "tỉ" khi nhóm tỉ bằng 0
  });
  return out.filter(Boolean).join(" ");
}

function decimalWords(whole: string, frac: string): string {
  // Đến ba chữ số thì đọc như một số ("phẩy mười bốn"); dài hơn thì đọc từng chữ số cho bé kịp nghe.
  const zeros = /^0*/.exec(frac)![0], rest = frac.slice(zeros.length);
  const tail = frac.length > 3 ? [...frac].map((d) => ONES[+d]).join(" ") : [...zeros].map(() => "không").concat(rest ? [integerWords(rest)] : []).join(" ");
  return `${integerWords(whole)} phẩy ${tail}`;
}

const UNITS: Record<string, string> = {
  mm: "mi-li-mét", cm: "xăng-ti-mét", dm: "đề-xi-mét", m: "mét", dam: "đề-ca-mét", hm: "héc-tô-mét", km: "ki-lô-mét",
  mg: "mi-li-gam", g: "gam", dag: "đề-ca-gam", hg: "héc-tô-gam", kg: "ki-lô-gam", ml: "mi-li-lít", mL: "mi-li-lít", cl: "xăng-ti-lít",
  l: "lít", L: "lít", ha: "héc-ta", s: "giây", h: "giờ", "đ": "đồng", "°C": "độ xê", "°": "độ",
};
const PER: Record<string, string> = { h: "giờ", "giờ": "giờ", s: "giây", "giây": "giây", "phút": "phút" };
const LETTER: Record<string, string> = {
  a: "a", b: "bê", c: "xê", d: "đê", h: "hát", m: "em mờ", n: "en", r: "e rờ", s: "ét", t: "tê", v: "vê", x: "ích", y: "i dài",
  S: "ét", P: "pê", C: "xê", V: "vê", R: "e rờ", A: "a", B: "bê", D: "đê", H: "hát", M: "em", N: "en", O: "o",
};
const ROMAN: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100 };
const roman = (s: string) => [...s].reduce((sum, c, i) => sum + (ROMAN[c] < (ROMAN[s[i + 1]] ?? 0) ? -ROMAN[c] : ROMAN[c]), 0);

// Sau đơn vị không được dính chữ cái khác: "5 sách" không phải "5 giây ách".
const END = "(?![\\p{L}\\p{N}])";
const BEFORE_UNIT = "(\\d|\\?|\\))[ ]?";
const unitAlt = Object.keys(UNITS).sort((a, b) => b.length - a.length).join("|");
const power = (p?: string) => (p === "²" || p === "2" ? " vuông" : p === "³" || p === "3" ? " khối" : "");

function units(s: string): string {
  // Vận tốc, đơn giá: "km/h", "đồng/kg".
  s = s.replace(new RegExp(`(?<![\\p{L}])(km|m|cm)\\s?/\\s?(h|s|giờ|giây|phút)${END}`, "gu"), (_, a, b) => `${UNITS[a]} trên ${PER[b]}`);
  s = s.replace(new RegExp(`(đồng|đ|người|lít|l)\\s?/\\s?(kg|km²|m²|l|người|giờ)${END}`, "gu"),
    (_, a, b) => `${a === "đ" ? "đồng" : a === "l" ? "lít" : a} trên ${b.startsWith("km") ? "ki-lô-mét vuông" : b === "m²" ? "mét vuông" : UNITS[b] ?? b}`);
  // Đơn vị sau số (kể cả chỗ trống "?").
  s = s.replace(new RegExp(`${BEFORE_UNIT}(${unitAlt})([²³]|(?<=m)[23])?${END}`, "gu"), (_, n, u, p) => `${n === "?" ? "mấy" : n} ${UNITS[u]}${power(p)}`);
  // Đơn vị đứng một mình nhưng không thể hiểu nhầm: "đổi ra cm", "cm²", "m³".
  s = s.replace(new RegExp(`(?<![\\p{L}\\p{N}])(mm|cm|dm|dam|hm|km|mg|kg|ml|mL)([²³])?${END}`, "gu"), (_, u, p) => `${UNITS[u]}${power(p)}`);
  s = s.replace(new RegExp(`(?<![\\p{L}\\p{N}])m([²³])`, "gu"), (_, p) => `mét${power(p)}`);
  s = s.replace(/(đơn vị )(m|g|l)(?![\p{L}\p{N}])/gu, (_, a, u) => a + UNITS[u]);
  return s;
}

/** Trong ngoặc chỉ có số, dấu phép tính, chữ cái đơn: đó là biểu thức, không phải lời chú thích. */
const MATHY = /^[\d\s.,+−\-×x*:÷/?%a-zSPVh]+$/u;
function parentheses(s: string): string {
  s = s.replace(/\(\s*([+−×:÷-])\s*\)/g, ""); // "(+)" là tên phép tính đã viết bằng chữ
  return s.replace(/\(([^()]*)\)(\s*)([+−×:÷-]?)/g, (all, inner: string, gap: string, op: string, at: number) => {
    const body = inner.trim();
    if (!MATHY.test(body) || !/[+−×:÷-]|\d\s*x\s*\d/.test(body)) return `, ${body},${gap}${op}`;
    const lead = /[=:]\s*$/.test(s.slice(0, at)) || at === 0 || /[.?!,]\s*$/.test(s.slice(0, at));
    if (op && lead) return `${body}, tất cả ${op}`;
    return `mở ngoặc ${body} đóng ngoặc${gap}${op}`;
  });
}

const NUMBER_SIDE = "(?<=[\\d?)\\p{L}²³%°]\\s?)";
function operators(s: string): string {
  const hadAll = /, tất cả /.test(s);
  // Chỗ trống: "__", "[ ? ]", "…" đứng cạnh dấu tính.
  s = s.replace(/\[\s*[_?.…]*\s*\]|_{2,}/g, " ? ");
  s = s.replace(/([=+−×:÷]\s*)(…|\.{3})/g, "$1?").replace(/(…|\.{3})(\s*[=+−×÷])/g, "?$2");
  s = s.replace(/=\s*\?(?!\s*[\d(])/g, hadAll ? ", bằng mấy " : " bằng mấy ");
  // "?" là ô trống khi đứng cạnh dấu phép tính; còn lại là dấu hỏi của câu.
  s = s.replace(/\?(?=\s*[+−×÷=<>≤≥]|\s+:\s|\s+-\s)/g, " mấy ").replace(/([+−×÷=<>≤≥]|\s:|\s-)\s*\?/g, "$1 mấy ");
  s = s.replace(/(\d)\s*[x*·]\s*(?=\d)/g, "$1 × ").replace(/×/g, " nhân ").replace(/÷/g, " chia ");
  s = s.replace(new RegExp(`${NUMBER_SIDE}\\+`, "gu"), " cộng ").replace(/\+(?=\s?[\d?])/g, " cộng ");
  s = s.replace(/(\d)\s*[−–-]\s*(?=[\d(])/g, "$1 trừ ").replace(/(?<=\S\s)[−–-](?=\s\S)(?=\s(?:\d|mấy|mở|[a-zA-Z](?![\p{L}])))/gu, "trừ").replace(/−(?=\s?\d)/g, " âm ").replace(/\s−\s/g, " trừ ");
  // Dấu hai chấm chỉ là phép chia khi hai bên đều là số (hoặc ô trống, chữ cái đơn trong công thức).
  s = s.replace(/(\d|mấy|đóng ngoặc|tất cả)\s*:\s*(?=\d|mấy|mở ngoặc|\()/g, "$1 chia ").replace(/(?<![\p{L}])([a-zSPV])\s*:\s*(?=[a-z\d](?![\p{L}]))/gu, "$1 chia ");
  s = s.replace(/tất cả\s*:/g, "tất cả chia").replace(/tất cả\s*[−-]/g, "tất cả trừ").replace(/tất cả\s*\+/g, "tất cả cộng");
  return s.replace(/\s*≤\s*/g, " bé hơn hoặc bằng ").replace(/\s*≥\s*/g, " lớn hơn hoặc bằng ").replace(/\s*≠\s*/g, " khác ").replace(/\s*≈\s*/g, " khoảng ")
    .replace(/\s*<\s*/g, " bé hơn ").replace(/\s*>\s*/g, " lớn hơn ").replace(/\s*=\s*/g, " bằng ");
}

/** Chữ cái đơn trong công thức: "S = a × h". Chỉ đổi khi đứng cạnh từ chỉ phép tính, để "bạn A" hay "a" trong câu thường giữ nguyên. */
function letters(s: string): string {
  const NEAR = "(?:nhân|chia|cộng|trừ|bằng)";
  const re = new RegExp(`(?<=${NEAR} |mở ngoặc )([a-zA-Z])(?![\\p{L}\\p{N}])|(?<![\\p{L}\\p{N}])([a-zA-Z])(?=,? (?:${NEAR}|đóng ngoặc)(?![\\p{L}]))`, "gu");
  return s.replace(re, (all, a, b) => LETTER[a ?? b] ?? all).replace(/π/g, "pi");
}

export function spoken(text: string): string {
  let s = text.normalize("NFC").replace(/[\u00a0\u202f\u2009]/g, " ").replace(/\r?\n+/g, ". ")
    .replace(/\p{Extended_Pictographic}|\uFE0F|[✓✔✗✘●○▪•*#`|]/gu, " ").replace(/\s*(→|⇒|->)\s*/g, ", ");
  // Số có dấu cách hoặc dấu chấm ngăn hàng nghìn: "100 000", "1.250.000".
  s = s.replace(/(?<![\d,.])\d{1,3}(?:[ .]\d{3})+(?![\d])/g, (m) => m.replace(/[ .]/g, ""));
  s = s.replace(/(?<=thế kỉ |thế kỷ |Thế kỉ |Thế kỷ |chương |Chương )([IVXL]+)(?![\p{L}])/gu, (m) => String(roman(m)));
  s = s.replace(/([Nn]gày) (\d{1,2})\s?\/\s?(\d{1,2})(?:\s?\/\s?(\d{4}))?/g, (_, n, d, m, y) => `${n} ${d} tháng ${+m === 4 ? "tư" : m}${y ? ` năm ${y}` : ""}`);
  s = s.replace(/(?<![\p{L}\d])(\d{1,2})h(\d{2})(?![\p{L}\d])/gu, (_, h, m) => `${h} giờ ${+m} phút`)
    .replace(/([Ll]úc) (\d{1,2}):(\d{2})/g, (_, l, h, m) => `${l} ${h} giờ${+m ? ` ${+m} phút` : ""}`);
  s = units(s);
  s = s.replace(/(\d)\s*%/g, "$1 phần trăm").replace(/%/g, " phần trăm ");
  // "8-12 tuổi", "8–12": khoảng, không phải phép trừ.
  s = s.replace(/(\d)\s?–\s?(?=\d+(?![\d\s]*=))(?<=\d–)/g, "$1 đến ").replace(/(\d)-(\d+)(?= (?:tuổi|ngày|tháng|năm|phút|giờ|câu|bạn))/g, "$1 đến $2");
  s = parentheses(s);
  // Hỗn số rồi phân số. Mẫu số 4 đọc "tư".
  const frac = (n: string, d: string) => `${n} phần ${d === "4" ? "tư" : d}`;
  s = s.replace(/(?<![\d/,])(\d+) (\d+)\/(\d+)(?![\d/])/g, (_, w, n, d) => `${w} và ${frac(n, d)}`)
    .replace(/(?<![\d/])(\d+|\?)\s?\/\s?(\d+|\?)(?![\d/])/g, (_, n, d) => frac(n === "?" ? "mấy" : n, d === "?" ? "mấy" : d));
  s = operators(s);
  s = letters(s.replace(/ {2,}/g, " "));
  s = s.replace(/([Tt]hứ) (\d+)(?![\d,])/g, (_, t, n) => `${t} ${n === "1" ? "nhất" : n === "4" ? "tư" : integerWords(n)}`);
  s = s.replace(/(\d+),(\d+)/g, (_, w, f) => decimalWords(w, f)).replace(/(?<![\d.])(\d+)\.(\d{1,2})(?![\d.])/g, (_, w, f) => decimalWords(w, f));
  s = s.replace(/\d+/g, (d) => ` ${integerWords(d)} `);
  return s.replace(/[\[\]{}"“”_]/g, " ").replace(/\s+/g, " ").replace(/ ([.,!?;:])/g, "$1").replace(/([.,!?;:])\1+/g, "$1")
    .replace(/,([.?!:;])/g, "$1").replace(/([.?!:;]),/g, "$1").replace(/^[\s.,;:]+|[\s,;:]+$/g, "");
}
