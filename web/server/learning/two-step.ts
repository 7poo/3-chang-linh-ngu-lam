// Tách đề hai bước thành hai bài một bước (docs/34 mục 6.6). Thuần, chỉ máy chủ dùng.
// Bộ đọc đề khá rộng tay (vd không xét ai nhiều hơn ai), nên ở đây xét lại chặt trên chữ CÓ DẤU: không chắc thì không tách.
// Không trường nào chứa phép tính hay kết quả; mọi số trong chữ đều lấy từ đề.
import { oneStepOf, parseMathProblem, type MathProblem } from "../../lib/math-eval.ts";
import type { TwoStepSplit } from "../../lib/grading-view.ts";

type Op = "+" | "−" | "×" | ":";
type Plan = {
  want: string; other: string;
  /** Mỗi phần: câu dùng danh từ trong đề trước, câu trung tính sau. */
  start: string[]; then: string[];
  a: [Op, number, number]; b: (x: number) => [Op, number, number];
};

const words = (s: string) => s.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
// Danh từ/đơn vị biết chắc. Gặp từ lạ thì dừng, thà nói trung tính còn hơn ghép sai.
const UNIT_WORDS = new Set(words("g gam viên bi quả trái cái con quyển cuốn chiếc bông cây tờ hộp túi gói bạn người học sinh kg l lít m cm nhãn vở bút kẹo bánh sách truyện cam táo xoài ổi na chanh dừa chuối gà vịt ngan cá chim thỏ lợn bò trâu hoa hồng cúc gạo đường muối trứng tem ảnh ghế áo mũ thuyền cờ bóng tranh thước dầu sữa nước mắm ki lô gam"));
const BOX_WORDS = new Set(words("hộp túi rổ thùng đĩa chuồng hàng tổ lớp bạn em người khay lọ bình can giỏ bó gói vỉ ngăn kệ bao bàn nhóm xe đội phòng chậu đoạn phần"));
const FILLER = new Set(words("số của là bạn so với được"));
const NOT_NAME = new Set(words("Có Một Hai Ba Bốn Năm Sáu Bảy Tám Chín Mười Tổ Lớp Đội Nhóm Thùng Hộp Túi Rổ Ngày Buổi Bạn Em Anh Chị Cô Chú Số Cả Hỏi Sau Trong Nhà Vườn Kho Đàn"));

/** Danh từ đứng ngay sau số n đầu tiên trong đoạn t. */
const unitAfter = (t: string, n: number): string => {
  const m = new RegExp(`(?<!\\d)${n}(?!\\d)([^\\d.,;:?!]*)`, "u").exec(t);
  const out: string[] = [];
  for (const w of (m?.[1] ?? "").trim().split(" ")) { if (!UNIT_WORDS.has(w) || out.length === 3) break; out.push(w); }
  return out.join(" ");
};
/** Hai đơn vị khớp nhau (hoặc một bên trống): trả bản đầy đủ hơn; lệch nhau: null. */
const sameUnit = (x: string, y: string): string | null =>
  !x || !y ? x || y : x.split(" ")[0] === y.split(" ")[0] ? (x.length >= y.length ? x : y) : null;
const q = (n: number | "{x}", u: string) => (u ? `${n} ${u}` : `${n}`);
const many = (u: string) => (u ? `mấy ${u}` : "bao nhiêu");
const howMany = (u: string) => (u ? `bao nhiêu ${u}` : "bao nhiêu");

/** Người/nhóm làm mốc ("hơn X", "so với X", "lần X") phải chính là chủ của số đã cho. */
function refersTo(t: string, a: number, refs: string[]): boolean {
  const owner = t.split(/[.,;?!]| và | còn /u).find((s) => new RegExp(`(?<!\\d)${a}(?!\\d)`).test(s));
  if (!owner) return false;
  const have = new Set(words(owner.replace(/(nhiều hơn|ít hơn|gấp).*$/u, "")));
  return refs.every((r) => words(r).every((w) => FILLER.has(w) || UNIT_WORDS.has(w) && !BOX_WORDS.has(w) || have.has(w)));
}

/** Tên riêng một chữ trong đúng khuôn "Lan có 12 ..., Mai có nhiều hơn Lan 5 ...". */
function namesOf(raw: string, a: number, d: number): [string, string] | null {
  const A = new RegExp(`(\\p{Lu}\\p{Ll}*) có ${a}(?!\\d)`, "u").exec(raw)?.[1];
  if (!A || NOT_NAME.has(A)) return null;
  const B = new RegExp(`(\\p{Lu}\\p{Ll}*) (?:có )?(?:nhiều|ít) hơn ${A} ${d}(?!\\d)`, "u").exec(raw)?.[1];
  return B && B !== A && !NOT_NAME.has(B) ? [A, B] : null;
}

function planOf(p: MathProblem, raw: string, t: string): Plan | null {
  const sentences = t.split(/[.?!]+/u).map((s) => s.trim()).filter(Boolean);
  const ask = sentences.filter((s) => /bao nhiêu|mấy/u.test(s)).pop();
  if (!ask || ask !== sentences[sentences.length - 1]) return null;
  // Số viết bằng chữ hoặc bên thứ ba làm đổi phép tính mà bộ đọc không thấy.
  if (/nửa|gấp đôi|một phần|(cả|^| )ba (tổ|bạn|lớp|thùng|ngày|người)|cả ba(?!\p{L})/u.test(t)) return null;
  const total = /tất cả|tổng|cả hai|cả \p{L}+ và /u.test(ask);

  if (p.form === "MORE_TOTAL") {
    const [a, d] = p.numbers;
    const m = new RegExp(`(nhiều|ít) hơn([^\\d.,;?!]*?)${d}(?!\\d)`, "u").exec(t);
    if (!m || !total || /gấp|mỗi/u.test(t) || /còn/u.test(ask)) return null;
    const soVoi = /so với ([^\d.,;?!]+)/u.exec(t)?.[1] ?? "";
    if (!refersTo(t, a, [m[2], soVoi])) return null;
    const more = m[1] === "nhiều", s1 = more ? a + d : a - d;
    const u = sameUnit(unitAfter(t, a), unitAfter(t.slice(m.index), d));
    if (u === null || s1 <= 0) return null;
    const names = namesOf(raw, a, d);
    const [A, B] = names ?? ["A", "B"];
    const [ca, cb] = names ? [A, B] : ["Bên A", "Bên B"];
    return {
      want: `${cb} có ${many(u)}`, other: `Cả hai có ${many(u)}`,
      start: [`${ca} có ${q(a, u)}. ${cb} có ${m[1]} hơn ${A} ${q(d, u)}. ${cb} có ${howMany(u)}?`],
      then: [`${ca} có ${q(a, u)}, ${names ? cb : "bên B"} có ${q("{x}", u)}. Cả hai có tất cả ${howMany(u)}?`],
      a: [more ? "+" : "−", a, d], b: (x) => ["+", a, x],
    };
  }

  if (p.form === "MUL_SUM") {
    const [a, k] = p.numbers;
    const m = new RegExp(`gấp ${k} lần([^\\d.,;?!]*)`, "u").exec(t);
    if (!m || !total || /mỗi|nhiều hơn|ít hơn|giảm/u.test(t)) return null;
    if (!refersTo(t, a, [m[1].split(/ và | còn | thì | nên /u)[0]])) return null;
    const u = unitAfter(t, a);
    return {
      want: `Phần gấp lên có ${many(u)}`, other: `Cả hai có ${many(u)}`,
      start: [u, ""].map((v) => `${q(a, v)} gấp ${k} lần thì được ${howMany(v)}?`),
      then: [u, ""].map((v) => `Có ${q("{x}", v)}, thêm ${q(a, v)} nữa. Có tất cả ${howMany(v)}?`),
      a: ["×", a, k], b: (x) => ["+", x, a],
    };
  }

  if (p.form === "TOTAL_TAKE") {
    const [g, m, k] = p.numbers;
    const box = /mỗi (\p{L}+)/u.exec(t)?.[1];
    // Số nhóm phải đi liền đúng loại nhóm của "mỗi": "5 hộp, mỗi hộp ...".
    if (!box || !BOX_WORDS.has(box) || !new RegExp(`(?<!\\d)${g} ${box}(?!\\p{L})`, "u").test(t)) return null;
    if (!/còn/u.test(ask) || /thêm|gấp|nhiều hơn|ít hơn/u.test(t)) return null;
    const clauses = t.split(/[.,;?!]| rồi | sau đó /u);
    const verb = /(^| )(cho|tặng|biếu|lấy|bớt|bán|ăn|dùng|để riêng|hỏng|vỡ|mất|héo)( |$)/u;
    const took = clauses.find((c) => verb.test(c) && new RegExp(`(?<!\\d)${k}(?!\\d)`).test(c));
    if (!took || took.includes("mỗi")) return null;
    const u = sameUnit(unitAfter(t.slice(t.indexOf(`mỗi ${box}`)), m), unitAfter(took, k));
    // "bán 2 thùng" là bớt cả thùng, không phải bớt 2 món.
    if (u === null || new RegExp(`(?<!\\d)${k} ${box}(?!\\p{L})`, "u").test(took)) return null;
    return {
      want: `Tất cả có ${many(u)}`, other: `Còn lại ${many(u)}`,
      start: [
        ...(u ? [`Có ${g} ${box}, mỗi ${box} có ${q(m, u)}. Có tất cả ${howMany(u)}?`] : []),
        `Có ${g} nhóm, mỗi nhóm ${m}. Có tất cả bao nhiêu?`,
      ],
      then: [u, ""].map((v) => `Có ${q("{x}", v)}, bớt đi ${q(k, v)}. Còn lại ${howMany(v)}?`),
      a: ["×", g, m], b: (x) => ["−", x, k],
    };
  }

  if (p.form === "SHARE_REMAINING") {
    const [whole, take, k] = p.numbers;
    // Lần cuối "k <loại nhóm>": số lấy ra có thể trùng số phần.
    const part = [...t.matchAll(new RegExp(`(?<!\\d)${k} (\\p{L}+)`, "gu"))].filter((x) => BOX_WORDS.has(x[1])).pop();
    const box = part?.[1];
    // Hỏi đúng "mỗi <loại nhóm>": chia thành k phần, không phải mỗi phần có k.
    if (!part || !box || !new RegExp(`mỗi ${box}(?!\\p{L})`, "u").test(ask)) return null;
    if (/thêm|gấp|nhiều hơn|ít hơn|được cho/u.test(t)) return null;
    const at = (n: number) => t.search(new RegExp(`(?<!\\d)${n}(?!\\d)`));
    const rest = t.slice(at(whole) + String(whole).length);
    if (!(at(whole) < at(take) && t.slice(at(whole) + String(whole).length, part.index).search(new RegExp(`(?<!\\d)${take}(?!\\d)`)) >= 0)) return null;
    if (!/(để riêng|bớt|lấy|hỏng|vỡ|héo|ăn|tặng|biếu|bán|cho|dùng)/u.test(t.slice(at(whole), t.indexOf("chia")))) return null;
    const u = sameUnit(unitAfter(t, whole), unitAfter(rest, take));
    if (u === null || whole - take <= 0) return null;
    return {
      want: `Còn lại ${many(u)}`, other: `Mỗi ${box} có ${many(u)}`,
      start: [u, ""].map((v) => `Có ${q(whole, v)}, bớt đi ${q(take, v)}. Còn lại ${howMany(v)}?`),
      then: [
        `Có ${q("{x}", u)}, chia đều vào ${k} ${box}. Mỗi ${box} có ${howMany(u)}?`,
        `Có {x}, chia đều vào ${k} phần. Mỗi phần có bao nhiêu?`,
      ],
      a: ["−", whole, take], b: (x) => [":", x, k],
    };
  }
  return null;
}

/** Câu phải được đọc đúng là bài một bước với đúng phép tính đó (cùng đường resolveProblemSpec của đề tự nhập). */
function reads(text: string, [op, a, b]: [Op, number, number]): boolean {
  const r = parseMathProblem(text);
  const s = r.status === "ok" ? oneStepOf(r.problem) : null;
  if (!s || s.op !== op) return false;
  return (s.a === a && s.b === b) || ((op === "+" || op === "×") && s.a === b && s.b === a);
}

// Đảo thứ tự hai lối theo đề, tất định.
const hash = (s: string) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.codePointAt(0)!) >>> 0, 7);

export function splitTwoStep(text: string, p: MathProblem): TwoStepSplit | undefined {
  const raw = text.normalize("NFC").replace(/(\d)[.\u00a0\u202f ](?=\d{3}(?!\d))/g, "$1").replace(/\s+/g, " ").trim();
  const t = raw.toLocaleLowerCase("vi");
  const plan = planOf(p, raw, t);
  if (!plan) return undefined;
  const x = p.steps.find((s) => s.id === "c1")!.value;
  const start = plan.start.find((s) => reads(s, plan.a));
  const then = plan.then.find((s) => reads(s.replace("{x}", String(x)), plan.b(x)));
  if (!start || !then) return undefined;
  const first = ((hash(t) >>> 3) & 1) as 0 | 1;
  return { options: first === 0 ? [plan.want, plan.other] : [plan.other, plan.want], first, start, then };
}
