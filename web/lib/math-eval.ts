// Evaluator Toán 3 tất định cho đề chữ đã chuẩn hóa: chia, so sánh theo số lần, bài hai bước, chia có dư.
// Không dùng LLM, không dùng eval. Dạng chưa hỗ trợ (hình học, đo lường cần hình/đổi đơn vị) trả
// ask_again thay vì đoán. Dữ liệu tham khảo, chờ giáo viên duyệt; không tuyên bố tương đương chuẩn lớp.
import { lessons, type CurriculumLesson } from "./curriculum.ts";
import type { AskAgainReason } from "./grading-view.ts";
export type { AskAgainReason } from "./grading-view.ts";

export type MathScope = "100" | "1000";
export type MathForm =
  | "DIV" | "DIV_GROUP" | "DIV_REM" | "MUL"
  | "SCALE_UP" | "SCALE_DOWN" | "SCALE_TIMES"
  | "MORE_TOTAL" | "TOTAL_TAKE" | "MUL_SUM" | "SHARE_REMAINING"
  // Một bước cộng/trừ (FIX-BE-02): biểu thức trực tiếp, thêm, gộp, bớt, so sánh hơn/kém, tìm thành phần chưa biết.
  | "ADD" | "SUB" | "GIVE_END" | "PART_WHOLE" | "TAKE_END" | "COMPARE_MORE" | "COMPARE_LESS" | "ADD_UNKNOWN" | "SUB_UNKNOWN";
export type RubricStep = {
  id: string; kind: "PLAN" | "CALC" | "CHECK"; label: string;
  /** Biểu thức đúng (PLAN) hoặc mô tả giá trị (CALC/CHECK). */
  expr: string; value: number;
  /** Bước chỉ chấm được khi bước này đúng (hai bước: s1 sai thì s2 chưa đủ điều kiện). */
  dependsOn?: string;
};
export type MathProblem = {
  form: MathForm; scope: MathScope; numbers: number[]; steps: RubricStep[];
  /** Đáp án cuối (cho DIV_REM là thương; số dư ở steps). Chỉ dùng phía máy chủ. */
  result: number; text: string;
};
export type MathParse =
  | { status: "ok"; problem: MathProblem }
  | { status: "ask_again"; reason: AskAgainReason; message: string };
export type Verdict = "correct" | "incorrect" | "unreadable" | "blocked";

export const SCALE_LIMITS: Record<MathScope, number> = { "100": 100, "1000": 1000 };
/** Ngưỡng nhỏ nhất chứa mọi số; null nếu vượt 1 000. */
export function scopeOf(values: number[]): MathScope | null {
  const m = Math.max(0, ...values);
  return m <= 100 ? "100" : m <= 1000 ? "1000" : null;
}

/** Hạ chữ thường, bỏ dấu, chuẩn ký hiệu phép tính. */
export function foldMathText(raw: string): string {
  let t = raw.normalize("NFC").replace(/đ/gi, "d").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  t = t.replace(/[−–—]/g, "-").replace(/÷/g, ":").replace(/(\d)\s*[×*]\s*(?=\d)/g, "$1*")
    .replace(/(\d)\s*x\s*(?=\d)/g, "$1*").replace(/(\d)[.\u00a0\u202f](?=\d{3}(?!\d))/g, "$1")
    .replace(/(\d{1,3}) (?=\d{3}(?!\d))/g, "$1");
  return t.replace(/\s+/g, " ").trim();
}

const ask = (reason: AskAgainReason, message: string): MathParse => ({ status: "ask_again", reason, message });
const nums = (t: string) => (t.match(/\d+/g) ?? []).map(Number);
const FIG = /\b(hinh|goc|trung diem|tam giac|tu giac|chu vi|dien tich|compa|eke|gap khuc|khoi|nhiet do|nhiet ke|duong tron|ban kinh|dong ho|doan thang)\b/;
const UNITS = /\d\s*(mm|cm|dm|km|kg|ml|g|l|m|°c)\b/g;

function build(form: MathForm, text: string, numbers: number[], steps: RubricStep[], result: number, limit: MathScope): MathParse {
  const all = [...numbers, ...steps.map((s) => s.value)];
  const sc = scopeOf(all);
  if (sc === null || (limit === "100" && sc === "1000")) {
    return ask("out_of_range", limit === "100" ? "Số lớn hơn 100, chưa chấm trong phạm vi này. Em hỏi lại thầy cô hoặc bố mẹ nhé." : "Số lớn hơn 1 000, chưa chấm được. Em hỏi lại thầy cô hoặc bố mẹ nhé.");
  }
  return { status: "ok", problem: { form, scope: sc, numbers, steps, result, text } };
}
const plan = (id: string, label: string, expr: string, value: number, dependsOn?: string): RubricStep => ({ id, kind: "PLAN", label, expr, value, dependsOn });
const calc = (id: string, label: string, expr: string, value: number, dependsOn?: string): RubricStep => ({ id, kind: "CALC", label, expr, value, dependsOn });

/** Phân tích một đề chữ đã chuẩn hóa thành bài có rubric. Không đoán: thiếu số, ngoài ngưỡng, cần hình thì hỏi lại. */
export function parseMathProblem(raw: string, opts: { maxScope?: MathScope } = {}): MathParse {
  const limit = opts.maxScope ?? "1000";
  const t = foldMathText(raw);
  if (!t) return ask("not_recognized", "Chưa đọc được đề. Em chụp hoặc gõ lại giúp mình nhé.");
  if (FIG.test(t)) return ask("needs_figure", "Bài này cần xem hình hoặc thao tác, mình chưa chấm được. Em hỏi thầy cô hoặc bố mẹ nhé.");
  const units = new Set([...t.matchAll(UNITS)].map((m) => m[1]));
  if (units.size > 1 || /\b(bang bao nhieu|doi)\b.*\b(mm|cm|dm|km|kg|ml|g|l|m)\b/.test(t) || /do c\b|nhiet/.test(t)) {
    return ask("unit_unsupported", "Bài có đổi hoặc so sánh đơn vị đo, mình chưa chấm được. Em hỏi lại thầy cô hoặc bố mẹ nhé.");
  }
  const n = nums(t);
  const missing = (need: number) => ask("missing_number", `Đề còn thiếu số (cần ${need} số, thấy ${n.length}). Em kiểm tra lại đề giúp mình nhé.`);
  const extra = () => ask("ambiguous", "Đề có nhiều số hơn dự kiến, mình chưa chắc em hỏi gì. Em gõ lại từng câu nhé.");

  // Số lần: "gấp mấy lần" (SCALE_TIMES)
  if (/\b(may|bao nhieu) lan\b/.test(t)) {
    if (n.length < 2) return missing(2);
    if (n.length > 2) return extra();
    const [big, small] = [Math.max(...n), Math.min(...n)];
    if (small === 0) return ask("invalid", "Số chia bằng 0 nên không tính được.");
    if (big % small !== 0) return ask("not_exact", "Hai số không chia hết cho nhau nên không phải 'gấp mấy lần' tròn. Em kiểm tra lại đề nhé.");
    const q = big / small;
    return build("SCALE_TIMES", t, [big, small], [plan("p1", "Chọn phép tính (số lớn : số bé)", `${big} : ${small}`, q), calc("c1", "Tính số lần", `${big} : ${small}`, q, "p1")], q, limit);
  }

  // Câu HỎI của đề quyết định số bước: hỏi cả hai bên, hỏi hơn kém hay hỏi phần còn lại thì phép "gấp/giảm" chỉ là bước đầu.
  const asked = t.slice(Math.max(t.lastIndexOf("hoi "), t.replace(/[.?\s]+$/, "").lastIndexOf(". "), 0));
  const askBoth = /\b(ca ngay|ca hai|ca tuan|hai (ban|lop|buoi|ngay|thung|bao|ke|to|bo|nguoi|anh em|chi em))\b/.test(asked);
  const askGap = /\b(hon|kem)\b.*\b(may|bao nhieu)\b/.test(asked), askLeft = /\bcon (phai|lai)\b/.test(asked);
  const manyIdeas = () => ask("ambiguous", "Đề có nhiều ý nên mình chưa chắc em hỏi gì. Em gõ lại từng câu nhé.");

  // Giảm đi n lần (SCALE_DOWN); "giảm đi n" không có "lần" là phép trừ, hỏi lại.
  if (/\bgiam\b/.test(t) && /\bdi \d+/.test(t)) {
    const m = t.match(/(\d+)\s+lan\b/);
    if (!m) return ask("ambiguous", "Đề viết 'giảm đi' mà không có 'lần'. Là bớt đi một số đơn vị hay giảm đi mấy lần? Em kiểm tra lại đề nhé.");
    const k = Number(m[1]);
    const others = n.filter((_, i) => i !== n.findIndex((x) => x === k));
    if (others.length < 1) return missing(2);
    if (others.length > 1) return extra();
    if (k === 0) return ask("invalid", "Số lần bằng 0 nên không tính được.");
    if (askBoth || askGap || askLeft || /\b(tat ca|tong)\b/.test(asked)) return manyIdeas();
    if (others[0] % k !== 0) return ask("not_exact", "Số này không chia hết cho số lần, chưa chấm được dạng có dư ở đây. Em kiểm tra lại đề nhé.");
    const q = others[0] / k;
    return build("SCALE_DOWN", t, [others[0], k], [plan("p1", "Chọn phép tính (chia cho số lần)", `${others[0]} : ${k}`, q), calc("c1", "Tính kết quả", `${others[0]} : ${k}`, q, "p1")], q, limit);
  }

  const gap = t.match(/gap\s+(\d+)\s+lan/);
  const total = /\b(tat ca|tong|ca hai|cung co|co tat ca)\b/.test(t) || ((!!gap || /\b(nhieu|it) hon\b/.test(t)) && askBoth);

  // Tổng và hiệu cùng cho (toán tổng hiệu lớp 4): không phải phép cộng, chưa chấm được.
  if (/\btong\b/.test(t) && /\bhieu\b/.test(t) && n.length >= 2) return manyIdeas();
  // "An có 12 viên, nhiều hơn Bình 5 viên" / "An có 12 viên, gấp 3 lần Bình": số đã cho là của bên NHIỀU, tính xuôi là sai nên hỏi lại.
  const turned = /\b(\w+) (?:co|duoc|ban|hai|trong|nuoi)(?: duoc)? \d+[^\d]*?[,.;]\s*(?:\1 (?:co )?(?:so [^\d,.;]*?)?)?(?:(?:nhieu|it) hon|gap)\b/.test(t);

  // Hai bước: gấp lên rồi cộng (MUL_SUM)
  if (gap && turned) return manyIdeas();
  if (gap && total) {
    const k = Number(gap[1]);
    const others = n.filter((_, i) => i !== n.indexOf(k));
    if (others.length < 1) return missing(2);
    if (others.length > 1) return extra();
    const a = others[0], s1 = a * k, s2 = s1 + a;
    return build("MUL_SUM", t, [a, k], [
      plan("p1", "Bước 1: chọn phép tính tìm số gấp lên", `${a} × ${k}`, s1), calc("c1", "Bước 1: tính số gấp lên", `${a} × ${k}`, s1),
      plan("p2", "Bước 2: chọn phép tính tìm tất cả", `${s1} + ${a}`, s2, "c1"), calc("c2", "Bước 2: tính tất cả", `${s1} + ${a}`, s2, "c1"),
    ], s2, limit);
  }

  // Hai bước: nhiều hơn / ít hơn rồi tổng (MORE_TOTAL)
  const diff = t.match(/(nhieu|it) hon\s+[^\d,.;?]*?(\d+)/);
  if (diff && total && turned) return manyIdeas();
  if (diff && total) {
    const d = Number(diff[2]);
    const rest = n.filter((_, i) => i !== n.indexOf(d));
    if (rest.length < 1) return missing(2);
    if (rest.length > 1) return extra();
    const a = rest[0], more = diff[1] === "nhieu";
    if (!more && a < d) return ask("invalid", "Số 'ít hơn' lớn hơn số ban đầu nên không hợp lý. Em kiểm tra lại đề nhé.");
    const s1 = more ? a + d : a - d, s2 = a + s1, op = more ? "+" : "−";
    return build("MORE_TOTAL", t, [a, d], [
      plan("p1", "Bước 1: chọn phép tính tìm số của bạn thứ hai", `${a} ${op} ${d}`, s1), calc("c1", "Bước 1: tính số của bạn thứ hai", `${a} ${op} ${d}`, s1),
      plan("p2", "Bước 2: chọn phép tính tìm tất cả", `${s1} + ${a}`, s2, "c1"), calc("c2", "Bước 2: tính tất cả", `${s1} + ${a}`, s2, "c1"),
    ], s2, limit);
  }

  // Hai bước: bớt rồi chia đều (SHARE_REMAINING)
  const share = t.match(/chia (?:deu )?(?:vao|cho|thanh)\s+[^\d]*?(\d+)/);
  const remove = /(de rieng|bot di|lay ra|lay di|bi hong|con lai|an het|tang|ban di)/.test(t);
  if (share && remove) {
    const k = Number(share[1]);
    const others = n.filter((_, i) => i !== n.lastIndexOf(k));
    if (others.length < 2) return missing(3);
    if (others.length > 2) return extra();
    const [whole, take] = [Math.max(...others), Math.min(...others)];
    if (k === 0) return ask("invalid", "Số chia bằng 0 nên không tính được.");
    if ((whole - take) % k !== 0) return ask("not_exact", "Số còn lại không chia đều được, mình chưa chấm dạng có dư này. Em kiểm tra lại đề nhé.");
    const s1 = whole - take, s2 = s1 / k;
    return build("SHARE_REMAINING", t, [whole, take, k], [
      plan("p1", "Bước 1: chọn phép tính tìm số còn lại", `${whole} − ${take}`, s1), calc("c1", "Bước 1: tính số còn lại", `${whole} − ${take}`, s1),
      plan("p2", "Bước 2: chọn phép tính chia đều", `${s1} : ${k}`, s2, "c1"), calc("c2", "Bước 2: tính mỗi phần", `${s1} : ${k}`, s2, "c1"),
    ], s2, limit);
  }

  // Hai bước: gộp nhóm rồi bớt (TOTAL_TAKE)
  const take = t.match(/\b(cho|tang|lay ra|bot|de rieng|lam hong|dung het|ban di|an het|mat)\b(?:\s+(?:ban|em|anh|chi|co|me|ba))?[^\d]*?(\d+)/);
  const per = t.match(/\bmoi\b[^\d]*?(\d+)/);
  if (take && per && /\bcon\b/.test(t) && !gap && !share) {
    const k = Number(take[2]), m = Number(per[1]);
    const left = [...n]; for (const v of [k, m]) { const i = left.indexOf(v); if (i >= 0) left.splice(i, 1); }
    if (left.length < 1) return missing(3);
    if (left.length > 1) return extra();
    const g = left[0], s1 = g * m, s2 = s1 - k;
    if (s2 < 0) return ask("invalid", "Số bớt đi lớn hơn số có, em kiểm tra lại đề nhé.");
    return build("TOTAL_TAKE", t, [g, m, k], [
      plan("p1", "Bước 1: chọn phép tính tìm tổng các nhóm", `${g} × ${m}`, s1), calc("c1", "Bước 1: tính tổng các nhóm", `${g} × ${m}`, s1),
      plan("p2", "Bước 2: chọn phép tính bớt đi", `${s1} − ${k}`, s2, "c1"), calc("c2", "Bước 2: tính số còn lại", `${s1} − ${k}`, s2, "c1"),
    ], s2, limit);
  }

  // Gấp lên n lần (SCALE_UP)
  if (gap) {
    const k = Number(gap[1]);
    const others = n.filter((_, i) => i !== n.indexOf(k));
    if (others.length < 1) return missing(2);
    if (others.length > 1) return extra();
    if (askGap || askLeft) return manyIdeas();
    const a = others[0], r = a * k;
    return build("SCALE_UP", t, [a, k], [plan("p1", "Chọn phép tính (nhân với số lần)", `${a} × ${k}`, r), calc("c1", "Tính kết quả", `${a} × ${k}`, r, "p1")], r, limit);
  }

  // Chia nhóm: "xếp 36 bút vào các hộp, mỗi hộp 6 bút. Cần mấy hộp?" (DIV_GROUP)
  if (/\b(xep|chia|dong goi|bo)\b/.test(t) && /\bmoi\b/.test(t) && /\b(can|duoc|thanh)\s+(may|bao nhieu)\b/.test(t) && !total) {
    if (n.length < 2) return missing(2);
    if (n.length > 2) return extra();
    const [a, b] = [Math.max(...n), Math.min(...n)];
    if (b === 0) return ask("invalid", "Số chia bằng 0 nên không tính được.");
    if (a % b !== 0) return ask("not_exact", "Không chia hết, mình chưa chấm dạng có dư trong lời văn này. Em kiểm tra lại đề nhé.");
    // "mỗi hộp 6 bút" cho biết cỡ nhóm, hỏi số nhóm. "mỗi bạn được mấy cái" thì ngược lại: biết số phần, hỏi một phần (chia đều).
    const size = /\bmoi\b(?:(?!\b(?:may|bao nhieu)\b)[^\d])*\d/.test(t);
    return build(size ? "DIV_GROUP" : "DIV", t, [a, b], [plan("p1", "Chọn phép tính (chia)", `${a} : ${b}`, a / b), calc("c1", size ? "Tính số nhóm" : "Tính kết quả", `${a} : ${b}`, a / b, "p1")], a / b, limit);
  }

  // ---- Một bước + − × : cho đề tự nhập (FIX-BE-02). Không đoán: thiếu/thừa số hoặc tín hiệu mâu thuẫn thì hỏi lại. ----
  const one = (form: MathForm, a: number, op: "+" | "−" | "×" | ":", b: number): MathParse => {
    const r = op === "+" ? a + b : op === "−" ? a - b : op === "×" ? a * b : a / b;
    const expr = `${a} ${op} ${b}`;
    return build(form, t, [a, b], [plan("p1", "Chọn phép tính", expr, r), calc("c1", "Tính kết quả", expr, r, "p1")], r, limit);
  };
  const negative = () => ask("invalid", "Số bớt đi lớn hơn số có, em kiểm tra lại đề nhé.");
  // Biểu thức trực tiếp: "24 + 15", "tính: 35 - 12 = ?"
  const dir = t.match(/^(?:tinh\s*:?\s*)?(\d+)\s*([+-])\s*(\d+)\s*(?:=\s*\??)?\s*[.?]*$/);
  if (dir && n.length === 2) {
    const [a, b] = [Number(dir[1]), Number(dir[3])];
    if (dir[2] === "+") return one("ADD", a, "+", b);
    return a < b ? negative() : one("SUB", a, "−", b);
  }
  // Tìm thành phần chưa biết: "x + 15 = 40", "15 + x = 40", "x - 15 = 40", "40 - x = 15".
  const UNK = "(?:x|\\?|_{2,}|\\.{3,}|\u2026)";
  const u1 = t.match(new RegExp(`(?:^|[^a-z0-9])${UNK}\\s*([+-])\\s*(\\d+)\\s*=\\s*(\\d+)`));
  const u2 = t.match(new RegExp(`(\\d+)\\s*([+-])\\s*${UNK}\\s*=\\s*(\\d+)`));
  if ((u1 || u2) && n.length === 2) {
    if (u1) {
      const [k, s] = [Number(u1[2]), Number(u1[3])];
      if (u1[1] === "+") return s < k ? ask("invalid", "Tổng nhỏ hơn số đã biết, em kiểm tra lại đề nhé.") : one("ADD_UNKNOWN", s, "−", k);
      return one("SUB_UNKNOWN", s, "+", k);
    }
    const [k, s] = [Number(u2![1]), Number(u2![3])];
    if (u2![2] === "+") return s < k ? ask("invalid", "Tổng nhỏ hơn số đã biết, em kiểm tra lại đề nhé.") : one("ADD_UNKNOWN", s, "−", k);
    return k < s ? negative() : one("SUB_UNKNOWN", k, "−", s);
  }
  // Nhân theo nhóm: "Có 3 hộp, mỗi hộp có 5 viên bi. Có tất cả bao nhiêu viên bi?"
  const per2 = t.match(/\bmoi\b[^\d]*?(\d+)/);
  const askCount = /\b(can|duoc)\s+(may|bao nhieu)\b/.test(t);
  if (per2 && n.length === 2 && !askCount && /\b(tat ca|tong)\b/.test(t)) {
    const per = Number(per2[1]);
    const groups = n.filter((_, i) => i !== n.indexOf(per))[0];
    return build("MUL", t, [groups, per], [plan("p1", "Chọn phép tính", `${groups} × ${per}`, groups * per), calc("c1", "Tính kết quả", `${groups} × ${per}`, groups * per, "p1")], groups * per, limit);
  }
  // Chia nhóm không có động từ: "Có 36 bút, mỗi hộp 6 bút. Cần mấy hộp?"
  if (per2 && n.length === 2 && askCount && !total) {
    const [a, b] = [Math.max(...n), Math.min(...n)];
    if (b === 0) return ask("invalid", "Số chia bằng 0 nên không tính được.");
    if (a % b !== 0) return ask("not_exact", "Không chia hết, mình chưa chấm dạng có dư trong lời văn này. Em kiểm tra lại đề nhé.");
    return one("DIV_GROUP", a, ":", b);
  }
  // Chia đều: "Có 24 quả cam, chia đều vào 4 hộp. Mỗi hộp có bao nhiêu?" / "Chia 24 quả cam cho 4 bạn."
  const sh1 = t.match(/\bchia (?:deu )?(?:vao|cho|thanh)\s+[^\d]*?(\d+)/);
  const sh2 = t.match(/\bchia\s+(\d+)\s+[^\d]*?\bcho\s+[^\d]*?(\d+)/);
  if ((sh1 || sh2) && n.length === 2 && !/\b(thuong|du)\b/.test(t)) {
    let whole: number, k: number;
    if (sh2) [whole, k] = [Number(sh2[1]), Number(sh2[2])];
    else { k = Number(sh1![1]); whole = n.filter((_, i) => i !== n.lastIndexOf(k))[0]; }
    if (k === 0) return ask("invalid", "Số chia bằng 0 nên không tính được.");
    if (whole % k !== 0) return ask("not_exact", "Số này không chia đều được, mình chưa chấm dạng có dư. Em kiểm tra lại đề nhé.");
    return one("DIV", whole, ":", k);
  }

  // Chia trực tiếp: "36 : 6", "36 chia 6", "chia 36 cho 6"; có dư thì DIV_REM
  const dm = t.match(/(\d+)\s*(?::|chia(?: cho)?)\s*(\d+)/) ?? t.match(/chia\s+(\d+)\s+cho\s+(\d+)/);
  const hasDiv = /\d\s*:|:\s*\d|\bchia\b/.test(t);
  if (hasDiv) {
    if (!dm) return missing(2);
    if (n.length > 2) return extra();
    const [a, b] = [Number(dm[1]), Number(dm[2])];
    if (b === 0) return ask("invalid", "Số chia bằng 0 nên không tính được.");
    const q = Math.floor(a / b), r = a % b;
    if (r === 0 && !/\b(thuong|du)\b/.test(t)) return build("DIV", t, [a, b], [calc("c1", "Tính thương", `${a} : ${b}`, q)], q, limit);
    return build("DIV_REM", t, [a, b], [
      calc("q", "Tính thương", `${a} : ${b}`, q), calc("r", "Tính số dư", `${a} − ${b} × ${q}`, r),
      { id: "check", kind: "CHECK", label: "Kiểm tra số dư nhỏ hơn số chia", expr: `số dư < ${b}`, value: b },
    ], q, limit);
  }

  // Nhân trực tiếp "24 * 3" (đã chuẩn hóa dấu ×)
  const mm = t.match(/(\d+)\s*\*\s*(\d+)/) ?? t.match(/(\d+)\s+nhan\s+(\d+)/);
  if (mm && n.length === 2 && !/\b(hop|tui|nhom|moi)\b/.test(t)) {
    const [a, b] = [Number(mm[1]), Number(mm[2])];
    return build("MUL", t, [a, b], [calc("c1", "Tính tích", `${a} × ${b}`, a * b)], a * b, limit);
  }

  // Cộng/trừ/so sánh bằng lời, một bước. Tín hiệu cộng và trừ cùng có thì hỏi lại.
  if (diff && !total) {
    if (n.length < 2) return missing(2);
    if (n.length > 2) return extra();
    // Phải biết RÕ ai nhiều/ít hơn ai, số đã cho là của ai và hỏi ai; không chắc thì hỏi lại, không đoán.
    const cmp = t.match(/(\w+) co (nhieu|it) hon (\w+)\s+[^\d]*?(\d+)/);
    const d = Number(diff[2]);
    const ownerM = [...t.matchAll(/(\w+) co (\d+)/g)].find((m) => Number(m[2]) !== d || n.filter((x) => x === d).length === 2);
    const askedM = [...t.matchAll(/(\w+) (?:con )?co (?:tat ca )?(?:bao nhieu|may)\b/g)].pop() ?? [...t.matchAll(/(\w+) (?:con )?(?:bao nhieu|may)\b/g)].pop();
    if (!cmp || !ownerM || !askedM) return ask("ambiguous", "Đề so sánh nhưng mình chưa rõ ai hơn ai. Em kiểm tra lại đề nhé.");
    const [X, Y, more] = [cmp[1], cmp[3], cmp[2] === "nhieu"];
    const [owner, asked, base] = [ownerM[1], askedM[1], Number(ownerM[2])];
    if (owner === Y && asked === X) return more ? one("COMPARE_MORE", base, "+", d) : base < d ? negative() : one("COMPARE_LESS", base, "−", d);
    if (owner === X && asked === Y) return more ? (base < d ? negative() : one("COMPARE_MORE", base, "−", d)) : one("COMPARE_LESS", base, "+", d);
    return ask("ambiguous", "Đề so sánh nhưng mình chưa rõ ai hơn ai. Em kiểm tra lại đề nhé.");
  }
  const giveSig = /\b(them|duoc cho|nhan duoc|mua them)\b/.test(t);
  const addSig = giveSig || /\b(gop|tat ca|tong|cung co|ca hai)\b/.test(t);
  const subSig = /\b(con lai|con bao nhieu|con may|tang ban|cho ban|bot|lay di|lay ra|an het|ban di|mat|bi hong|de rieng)\b/.test(t);
  if ((addSig || subSig) && n.length >= 1) {
    if (addSig && subSig) return ask("ambiguous", "Đề vừa có ý thêm vừa có ý bớt, mình chưa chắc em hỏi gì. Em gõ lại từng câu nhé.");
    if (n.length < 2) return missing(2);
    if (n.length > 2) return extra();
    if (addSig) return one(giveSig ? "GIVE_END" : "PART_WHOLE", n[0], "+", n[1]);
    return n[0] < n[1] ? negative() : one("TAKE_END", n[0], "−", n[1]);
  }

  if (/\b(chia|gap|giam|nhieu hon|it hon)\b/.test(t) && n.length < 2) return missing(2);
  return ask("not_recognized", "Mình chưa nhận ra dạng bài này nên chưa chấm được. Em hỏi lại thầy cô hoặc bố mẹ nhé.");
}

// ---- Biểu thức an toàn (không eval) ----
type Expr = { value: number; operands: number[]; ops: string[] };
export function parseSafeExpr(raw: string): Expr | null {
  const s = foldMathText(raw.split("=")[0]).replace(/[x×]/g, "*").replace(/:/g, "/");
  if (!/^[\d+\-*/() ]+$/.test(s) || !/\d/.test(s)) return null;
  const toks = s.match(/\d+|[+\-*/()]/g) ?? [];
  let i = 0; const operands: number[] = []; const ops: string[] = [];
  const prim = (): number => {
    const tk = toks[i++];
    if (tk === "(") { const v = add(); if (toks[i++] !== ")") throw 0; return v; }
    if (tk === undefined || !/^\d+$/.test(tk)) throw 0;
    operands.push(Number(tk)); return Number(tk);
  };
  const mul = (): number => { let v = prim(); while (toks[i] === "*" || toks[i] === "/") { const o = toks[i++]; ops.push(o); const r = prim(); v = o === "*" ? v * r : v / r; } return v; };
  const add = (): number => { let v = mul(); while (toks[i] === "+" || toks[i] === "-") { const o = toks[i++]; ops.push(o); const r = mul(); v = o === "+" ? v + r : v - r; } return v; };
  try { const v = add(); if (i !== toks.length || !Number.isFinite(v)) return null; return { value: v, operands, ops }; } catch { return null; }
}
const OPSYM: Record<string, string> = { "×": "*", "x": "*", "*": "*", ":": "/", "÷": "/", "/": "/", "+": "+", "−": "-", "-": "-" };
function exprParts(expr: string): { value: number; operands: number[]; ops: string[] } | null { return parseSafeExpr(expr); }

function singleNumber(s: string): number | null {
  const m = foldMathText(s).match(/\d+/g);
  return m && m.length === 1 ? Number(m[0]) : null;
}
/** Đọc "6 dư 2", "thương 6 dư 2", "6 r 2". */
export function parseQuotRem(s: string): { q?: number; r?: number } {
  const t = foldMathText(s);
  const m = t.match(/(\d+)\s*(?:,|;|\bdu\b|\br\b)\s*(\d+)/);
  if (m) return { q: Number(m[1]), r: Number(m[2]) };
  const one = singleNumber(t);
  const dOnly = t.match(/\bdu\s*(\d+)/);
  if (dOnly) return { r: Number(dOnly[1]) };
  return one === null ? {} : { q: one };
}

/** Chấm một bước. Tất định; "unreadable" khi không đọc ra đúng một giá trị (không đoán). */
export function gradeStep(p: MathProblem, stepId: string, answer: string): Verdict {
  const step = p.steps.find((s) => s.id === stepId);
  if (!step) return "unreadable";
  if (step.kind === "PLAN") {
    const bare = answer.trim().replace(/\s/g, "");
    if (/^[×x*:÷/+\-−]$/.test(bare) && p.steps.filter((s) => s.kind === "PLAN").length === 1) {
      const want = exprParts(step.expr);
      return want && OPSYM[bare] === (want.ops[0] === "-" ? "-" : want.ops[0]) ? "correct" : "incorrect";
    }
    const got = exprParts(answer), want = exprParts(step.expr);
    if (!got || !want) return "unreadable";
    const same = (a: (string | number)[], b: (string | number)[]) => JSON.stringify([...a].sort()) === JSON.stringify([...b].sort());
    return Math.abs(got.value - want.value) < 1e-9 && same(got.operands, want.operands) && same(got.ops, want.ops) ? "correct" : "incorrect";
  }
  if (p.form === "DIV_REM") {
    const qr = parseQuotRem(answer);
    if (stepId === "q") return qr.q === undefined ? "unreadable" : qr.q === step.value ? "correct" : "incorrect";
    const r = qr.r ?? (qr.q === undefined ? undefined : qr.q);
    if (r === undefined) return "unreadable";
    if (stepId === "r") return r === step.value ? "correct" : "incorrect";
    // check: chỉ xét số dư học sinh viết có nhỏ hơn số chia, không suy từ đáp án lệch
    return r < p.numbers[1] ? "correct" : "incorrect";
  }
  const v = singleNumber(answer);
  if (v === null) return "unreadable";
  return v === step.value ? "correct" : "incorrect";
}

/** Chấm nhiều bước; bước phụ thuộc chưa đúng trả "blocked" (cấp bước trước đúng rồi hỏi lại). */
export function gradeSteps(p: MathProblem, answers: Record<string, string | undefined>): Record<string, Verdict | "unanswered"> {
  const out: Record<string, Verdict | "unanswered"> = {};
  for (const s of p.steps) {
    const a = answers[s.id];
    if (a === undefined || a === "") { out[s.id] = "unanswered"; continue; }
    out[s.id] = s.dependsOn && out[s.dependsOn] !== "correct" ? "blocked" : gradeStep(p, s.id, a);
  }
  return out;
}

/** Kiểm đáp án cuối. DIV_REM đòi đúng cả thương lẫn số dư. */
export function checkFinalAnswer(p: MathProblem, answer: string): Verdict {
  if (p.form === "DIV_REM") {
    const qr = parseQuotRem(answer);
    if (qr.q === undefined || qr.r === undefined) return "unreadable";
    return qr.q === p.steps[0].value && qr.r === p.steps[1].value ? "correct" : "incorrect";
  }
  const v = singleNumber(answer);
  return v === null ? "unreadable" : v === p.result ? "correct" : "incorrect";
}

// ---- Gợi ý theo bậc, không lộ đáp án ----
export type HintLevel = 1 | 2 | 3;
const PLAN_CUE: Partial<Record<MathForm, string>> = {
  DIV: "", DIV_GROUP: "Chia các đồ vật thành các nhóm bằng nhau để biết có mấy nhóm: em chọn phép chia.",
  SCALE_UP: "'Gấp lên một số lần' nghĩa là lấy số ban đầu nhiều lần bằng nhau: em chọn phép nhân, không phải phép cộng.",
  SCALE_DOWN: "'Giảm đi một số lần' nghĩa là chia đều thành từng phần: em chọn phép chia, không phải phép trừ.",
  SCALE_TIMES: "Hỏi 'gấp mấy lần' là hỏi số lớn có bao nhiêu lần số bé: em lấy số lớn chia cho số bé.",
};
function example(form: MathForm, avoid: number[]): string {
  const op = form === "SCALE_UP" || form === "MUL" || form === "TOTAL_TAKE" || form === "MUL_SUM" ? "×" : form === "MORE_TOTAL" ? "+" : ":";
  const bad = new Set(avoid);
  for (const [x, y] of [[2, 3], [3, 4], [2, 5], [4, 5], [3, 5], [2, 4], [3, 6], [5, 6]]) {
    const r = op === "×" ? x * y : op === "+" ? x + y : y;
    const big = op === ":" ? x * y : x;
    if (![x, y, r, big, x * y].some((v) => bad.has(v))) {
      if (op === ":") return `Ví dụ: ${big} : ${x} = ${y}, vì ${x} × ${y} = ${big}.`;
      return `Ví dụ: ${x} ${op} ${y} = ${r}.`;
    }
  }
  return "Ví dụ: em thử với số nhỏ hơn để hiểu phép tính.";
}
/** Gợi ý theo bậc: 1 định hướng, 2 gợi ý cụ thể, 3 ví dụ với số khác. Không chứa đáp án của bước. */
export function hintFor(p: MathProblem, stepId: string, level: HintLevel): string {
  const step = p.steps.find((s) => s.id === stepId);
  if (!step) return "Em đọc lại đề và gạch chân các số nhé.";
  const avoid = [...p.numbers, ...p.steps.map((s) => s.value), p.result];
  if (level === 1) {
    if (step.kind === "CHECK") return "Số dư là phần còn lại. Em so sánh số dư với số chia xem số nào nhỏ hơn.";
    return step.kind === "PLAN" ? "Đề cho biết những số nào và hỏi điều gì? Em tìm các từ khóa như 'gấp', 'giảm', 'mỗi', 'tất cả'."
      : "Em đã chọn phép tính. Hãy tính từng bước thật chậm rồi thử kiểm lại bằng phép tính ngược.";
  }
  if (level === 2) {
    if (step.kind === "CHECK") return "Số dư luôn nhỏ hơn số chia. Nếu số dư bằng hoặc lớn hơn số chia thì còn chia thêm được.";
    if (step.kind === "PLAN") {
      const base = PLAN_CUE[p.form];
      if (base) return base;
      if (step.id === "p1") return "Bài có hai bước. Em tìm trước số chưa biết ở giữa, rồi mới trả lời câu hỏi cuối.";
      return "Em dùng số vừa tìm được ở bước 1 cùng một số trong đề để trả lời câu hỏi cuối.";
    }
    if (p.form === "DIV_REM") return step.id === "r"
      ? "Lấy số chia nhân với thương, rồi xem số bị chia hơn số đó bao nhiêu: đó là số dư."
      : "Tìm số lớn nhất mà nhân với số chia không vượt quá số bị chia.";
    if (/:/.test(step.expr)) return "Nghĩ phép nhân ngược: số nào nhân với số chia thì được số bị chia?";
    if (/×/.test(step.expr)) return "Dùng bảng nhân, hoặc cộng các nhóm bằng nhau rồi kiểm lại.";
    return "Đặt tính theo hàng, nhớ mượn hoặc nhớ khi cần.";
  }
  return example(p.form, avoid) + " Em làm tương tự với số trong đề của mình.";
}

/** Hỏi lại thay vì đoán: lời nhắn thân thiện cho từng lý do. */
export function askAgainMessage(parse: MathParse): string | null { return parse.status === "ask_again" ? parse.message : null; }

// ---- Tra cứu bài/dạng/kiến thức nền từ một đề ----
export type CurriculumMatch = {
  lesson: CurriculumLesson; form: MathForm; confidence: "high" | "medium";
  foundation: string; prerequisiteCodes: string[]; requires: CurriculumLesson[];
};
const FORM_LESSON: Partial<Record<MathForm, string>> = {
  DIV_REM: "k3t1-25", SCALE_UP: "k3t1-24", SCALE_DOWN: "k3t1-27", SCALE_TIMES: "k3t1-39",
  MORE_TOTAL: "k3t1-28", TOTAL_TAKE: "k3t1-29", MUL_SUM: "k3t1-40", SHARE_REMAINING: "k3t1-44", DIV_GROUP: "k3t1-15",
};
const TABLE_LESSON: Record<number, string> = { 2: "k3t1-04", 5: "k3t1-04", 3: "k3t1-05", 4: "k3t1-06", 6: "k3t1-09", 7: "k3t1-10", 8: "k3t1-11", 9: "k3t1-12" };
/** Từ đề đã chuẩn hóa suy ra bài khớp; trả null khi không chắc (ask_again, ngoài bảng, nhiều bài có thể khớp). */
export function matchCurriculum(raw: string): CurriculumMatch | null {
  const parsed = parseMathProblem(raw);
  if (parsed.status !== "ok") return null;
  const p = parsed.problem;
  let id: string | undefined = FORM_LESSON[p.form];
  let confidence: "high" | "medium" = "high";
  if (p.form === "DIV" || p.form === "MUL") {
    const [a, b] = p.numbers;
    const table = p.form === "DIV" ? b : Math.min(a, b);
    const other = p.form === "DIV" ? p.result : Math.max(a, b);
    if (TABLE_LESSON[table] && other <= 10 && (p.form === "MUL" ? Math.max(a, b) <= 10 : a <= 90)) { id = TABLE_LESSON[table]; confidence = table === 2 || table === 5 ? "medium" : "high"; }
    else if (p.form === "DIV") id = a >= 100 ? "k3t1-37" : "k3t1-26";
    else id = Math.max(a, b) >= 100 ? "k3t1-36" : "k3t1-23";
    if (p.form === "DIV" && (b < 2 || (!TABLE_LESSON[b] && b > 9))) return null;
    if (p.form === "MUL" && Math.min(a, b) > 9) return null;
  }
  const lesson = id ? lessons.find((l) => l.id === id) : undefined;
  if (!lesson) return null;
  return { lesson, form: p.form, confidence, foundation: lesson.foundation, prerequisiteCodes: lesson.prerequisiteCodes,
    requires: lesson.requires.map((r) => lessons.find((l) => l.id === r)!).filter(Boolean) };
}

// ---- Đề một bước: rút phép tính cho luồng Hỏi bài (chỉ máy chủ) ----
const ONE_STEP_FORMS: readonly MathForm[] = ["DIV", "DIV_GROUP", "MUL", "SCALE_UP", "SCALE_DOWN", "SCALE_TIMES", "ADD", "SUB", "GIVE_END", "PART_WHOLE", "TAKE_END", "COMPARE_MORE", "COMPARE_LESS", "ADD_UNKNOWN", "SUB_UNKNOWN"];
/** Phép tính duy nhất của một đề một bước; null với đề hai bước và chia có dư (hoãn sang chặng sau). */
export function oneStepOf(p: MathProblem): { op: "+" | "−" | "×" | ":"; a: number; b: number; result: number } | null {
  if (!ONE_STEP_FORMS.includes(p.form)) return null;
  const s = p.steps.find((x) => x.kind === "PLAN") ?? p.steps.find((x) => x.kind === "CALC");
  const m = s ? /^(\d+) ([+−×:]) (\d+)$/.exec(s.expr) : null;
  if (!m) return null;
  const [a, b, op] = [Number(m[1]), Number(m[3]), m[2] as "+" | "−" | "×" | ":"];
  const result = op === "+" ? a + b : op === "−" ? a - b : op === "×" ? a * b : b === 0 ? NaN : a / b;
  return Number.isInteger(result) && result >= 0 && result === p.result ? { op, a, b, result } : null;
}
