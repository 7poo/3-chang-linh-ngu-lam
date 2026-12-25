// Đọc đề lời văn: tách số, tách mệnh đề, nhận từng mệnh đề theo khuôn. Một mệnh đề không khớp khuôn nào thì bỏ cả đề.
// Gõ không dấu cũng đọc được: khi cả đề không dấu thì khuôn được bỏ dấu theo.
import { parseQ, q, type Q } from "../num.ts";

export type Token = { raw: string; value: Q; pct: boolean; frac: boolean };
export type Rec =
  | { t: "have"; s: string; v: string; n: number; u: string }
  | { t: "event"; s: string; v: string; sign: 1 | -1; to: string; n: number; u: string }
  | { t: "cmp"; s: string; o: string; more: boolean; n: number; u: string }
  | { t: "times"; s: string; o: string; k: number; down?: boolean }
  | { t: "frac"; s: string; o: string; f: number }
  | { t: "per"; c: string; n: number; u: string }
  | { t: "share"; k: number; c: string }
  | { t: "rate"; k: number; c: string; v: number; u: string; verb: string }
  | { t: "sum"; who: string; n: number; u: string }
  | { t: "diff"; n: number; u: string }
  | { t: "ratio"; a: string; b: string; f: number }
  | { t: "pct"; n: number; what: string; off: boolean }
  | { t: "list"; ns: number[]; u: string }
  /** Số còn lại sau cùng (đề hỏi số lúc đầu). */
  | { t: "end"; n: number; u: string }
  | { t: "price"; n: number; c: string }
  | { t: "pay"; n: number }
  | { t: "work"; a: number; b: number; pu: string; tu: string }
  | { t: "span"; a: number; b: number; n: number; u: string };

export type Read = { tokens: Token[]; recs: Rec[]; question: string; plain: boolean; R: (src: string) => RegExp; show: (entity: string) => string };

export const fold = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D");

const STOP = "có thêm bớt cho tặng bán mua ăn mỗi gấp chia giảm nhiều ít hơn kém còn tất cả tổng hiệu tỉ bằng lần phần trăm thừa dư lại nữa nhiêu mấy không chưa hết đi được đã".split(" ");
// Không dấu thì "an" (An/ăn), "ca" (cá/cả), "di" (dì/đi), "cho" (chó/cho), "ban" (bạn/bán) lẫn nhau: chỉ chặn các chữ không nhập nhằng.
const AMBIGUOUS = new Set(["an", "ca", "di", "ban", "lai", "du", "mua", "con", "lan"]);
const WORDNUM = "một hai ba bốn năm sáu bảy tám chín mười mươi chục trăm nghìn ngàn triệu nửa rưỡi đôi tá".split(" ");

const EVENT: [string, 1 | -1][] = [
  ["được cho thêm", 1], ["được tặng thêm", 1], ["được mẹ cho thêm", 1], ["được bố cho thêm", 1], ["mua thêm", 1], ["nhận thêm", 1], ["được thêm", 1], ["hái thêm", 1], ["mang đến thêm", 1], ["nhập thêm", 1], ["được tặng", 1], ["được cho", 1], ["thêm", 1],
  ["cho thêm", -1], ["tặng thêm", -1], ["xuống xe", -1], ["xuống", -1], ["lên xe", 1], ["lên", 1], ["đã tiêu", -1], ["tiêu", -1], ["đã cho", -1], ["cho đi", -1], ["cho", -1], ["đã tặng", -1], ["tặng", -1], ["đã ăn", -1], ["ăn mất", -1], ["ăn", -1], ["đã bán đi", -1], ["đã bán", -1], ["bán đi", -1], ["bán", -1], ["đã dùng", -1], ["dùng hết", -1], ["dùng", -1],
  ["làm vỡ", -1], ["đánh mất", -1], ["làm mất", -1], ["đánh rơi", -1], ["đã biếu", -1], ["biếu", -1], ["đã cắt", -1], ["cắt", -1], ["đẻ thêm", 1], ["nở thêm", 1], ["lấy ra", -1], ["lấy đi", -1], ["bớt đi", -1], ["bớt", -1], ["cắt đi", -1], ["đã đọc", -1], ["đã tiêu", -1], ["tiêu hết", -1], ["để riêng", -1],
];
const AFTER: [string, 1 | -1][] = [
  ["bay đi", -1], ["bị vỡ", -1], ["bị hỏng", -1], ["bị héo", -1], ["xuống xe", -1], ["xuống", -1], ["chạy đi", -1], ["bơi đi", -1], ["rời đi", -1],
  ["lên xe", 1], ["lên", 1], ["bay đến", 1], ["bay tới", 1], ["chạy đến", 1], ["chạy tới", 1], ["đến thêm", 1],
];
const HAVE = ["quyên góp được", "thu hoạch được", "hái được", "trồng được", "thu được", "gấp được", "cắt được", "làm được", "đọc được", "góp được", "may được", "dệt được", "bán được", "cân nặng", "chở được", "chở", "đựng được", "đựng", "chứa", "có tất cả", "có", "được", "nuôi", "nặng", "dài", "cao", "giá", "mua", "hái", "trồng", "bán"];
/** Nhóm chứa hay gặp: "mỗi <nhóm>". */
export const BOXES = "hộp túi rổ thùng đĩa chuồng hàng tổ lớp bạn em người khay lọ bình can giỏ bó gói vỉ ngăn kệ bao bàn nhóm xe đội phòng chậu đoạn phần ngày tuần quyển cái con chiếc cây bông".split(" ");

const alt = (xs: string[]) => [...xs].sort((a, b) => b.length - a.length).join("|");

/** Đề → số + mệnh đề. null: có chỗ không đọc được. */
export function readProblem(problem: string): Read | null {
  const text = problem.normalize("NFC").replace(/[\u00a0\u202f]/g, " ").replace(/\s+/g, " ").trim();
  const plain = !/[\u00c0-\u00ff\u0100-\u01b0\u1ea0-\u1ef9]/.test(text);
  const R = (src: string) => new RegExp(plain ? fold(src) : src, "u");
  const F = (s: string) => (plain ? fold(s) : s);
  if (text.length > 400) return null;
  let low = text.toLocaleLowerCase("vi");
  // Nhãn ("lớp 4a", "tổ 2 trồng") và "thứ hai", "nghìn đồng" không phải số: che đi, giữ nguyên độ dài.
  const hide = (s: string) => s.replace(/\d/g, (d) => String.fromCharCode(0xe000 + +d));
  low = low.replace(/(?<![\d,.])[1-9][a-e](?![\p{L}\d])/gu, hide);
  low = low.replace(new RegExp(R("(?<![\\p{L}])(?:lớp|khối|tổ|đội|nhóm|thùng|xe) [1-9](?= (?:có|trồng|hái|quyên|thu|góp|nuôi|làm|được|nhiều|ít|gấp|bằng|bán))").source, "gu"), hide);
  const G = (src: string) => new RegExp(R(src).source, "gu");
  low = low.replace(G("thứ (?:nhất|hai|ba|tư|năm)(?![\\p{L}])"), (m) => m.replace(" ", "_")).replace(G("(?:nghìn|ngàn|triệu) đồng"), (m) => m.replace(" ", "_"));
  low = low.replace(R("(?<![\\p{L}])năm nay "), " ");
  if (/\d\.(?!\d{3}(?!\d))\d|-\s*\d|\d\s*[+×*=:]\s*\d/.test(low)) return null;
  const tokens: Token[] = [];
  let marked = low.replace(/(\d{1,3}(?:[ .]\d{3})+(?!\d)|\d+)(,\d+)?(\s*\/\s*\d+)?(\s?%| phần trăm(?![\p{L}]))?(k(?![\p{L}]))?/gu, (m, int: string, dec = "", fr = "", pct = "", k = "") => {
    const whole = int.replace(/[ .]/g, "");
    let value = parseQ(fr ? `${whole}${fr.replace(/\s/g, "")}` : whole + dec);
    if (!value || (fr && dec)) value = q(-1);
    if (k) value = q(value.n * 1000, value.d);
    const at = text.toLocaleLowerCase("vi").indexOf(m);
    tokens.push({ raw: at >= 0 ? text.slice(at, at + m.length).trim() : m.trim(), value, pct: !!pct, frac: !!fr });
    return ` #${tokens.length - 1} ${pct ? "% " : ""}${k ? F("đồng ") : ""}`;
  });
  if (!tokens.length || tokens.some((t) => t.value.n < 0)) return null;
  marked = marked.replace(R("đồng đồng"), F("đồng")).replace(/\s+/g, " ").trim();

  // Câu hỏi: từ chữ "hỏi"/"tính"/"tìm", hoặc mệnh đề đầu tiên có "bao nhiêu"/"mấy", đến hết.
  const Q = R("(?<![\\p{L}])(?:bao nhiêu|mấy)(?![\\p{L}])|\\?");
  let cut = R("^(?:(?:hỏi|tìm|tính) )?trung bình cộng (?:của )?(?:các số )?#").test(marked) ? 0 : -1;
  const lead = R("(?:^|[.?!;,] ?)(?:hỏi|tính|tìm)(?![\\p{L}])|(?<![\\p{L}])hỏi(?![\\p{L}])").exec(marked);
  if (lead && cut < 0) cut = lead.index;
  const first = Q.exec(marked);
  if (first && (cut < 0 || first.index < cut)) {
    const before = marked.slice(0, first.index);
    cut = Math.max(before.lastIndexOf("."), before.lastIndexOf("?"), before.lastIndexOf("!"), before.lastIndexOf(","), before.lastIndexOf(";"), before.lastIndexOf(F(" thì "))) + 1;
  }
  if (cut < 0) return null;
  // Lùi về đầu câu hỏi nếu phía trước chỉ là "hỏi".
  const question = marked.slice(cut).replace(/^[.?!;, ]+/, "").replace(R("^(?:thì|hỏi) "), "").replace(R("^hỏi "), "").replace(/[.?! ]+$/, "");
  const body = marked.slice(0, cut);

  const stop = new Set(STOP.map(F).filter((w) => !plain || !AMBIGUOUS.has(w)));
  const wordnum = new Set(WORDNUM.map(F));
  const words = (s: string) => s.split(" ").filter(Boolean);
  /** Danh từ sau số: tối đa 4 chữ, không chứa chữ chỉ quan hệ. */
  const noun = (s: string): string | null => {
    const w = words(s.trim().replace(R("(?<![\\p{L}])ki[- ]lô[- ]gam"), F("kg")).replace(R("(?<![\\p{L}])xăng[- ]ti[- ]mét"), F("cm")).replace(R("^lít(?![\\p{L}])"), "l").replace(R("^mét(?![\\p{L}])"), "m")
      .replace(R(" (?:đang )?xếp(?: thành)?(?: các)? hàng(?: dọc| ngang)?$"), "").replace(R(" (?:trong|ở|trên|tại)(?![\\p{L}]).*$"), "").replace(R(" (?:như nhau|như thế|như vậy|bằng nhau)$"), ""));
    return w.length <= 4 && w.every((x) => !stop.has(x) && !wordnum.has(x) && !x.includes("#") && x !== "%") ? w.join(" ") : null;
  };
  /** Chủ ngữ: bỏ "bạn", "số ... của", "tuổi"; null nếu có chữ lạ. */
  const who = (s: string): string | null => {
    const tailVerb = R("(?: (?:là|có|được|gấp được|cắt được|làm được|đọc được|trồng|bán|hái|nuôi|quyên góp|thu hoạch|cân nặng|nặng|cao|dài))+$");
    let e = s.trim().replace(tailVerb, "").replace(R("^(?:của|là|có) "), "");
    e = e.replace(R("^buổi (?=sáng|trưa|chiều|tối)"), "").replace(R("^một (?=.)"), "").replace(R("^số [^ #]+(?: [^ #]+){0,2}? của "), "").replace(R("(?: có)? số (?!lớn|bé)[^ #]+(?: [^ #]+)?$"), "").replace(R("^tuổi (?:của )?"), "").replace(R("^của "), "").replace(R("^bạn (?=.)"), "").replace(tailVerb, "");
    const w = words(e);
    return w.length <= 5 && w.every((x) => !stop.has(x) && !x.includes("#") && ![F("một"), F("nửa"), F("đôi"), F("chục")].includes(x)) ? w.join(" ") : null;
  };

  const recs: Rec[] = [];
  const CONNECT = R("^(?:(?:và|còn(?! lại)|rồi|sau đó|biết rằng|biết|trong đó|nhưng|lúc đầu|ban đầu|người ta|đem) )+");
  let prefix = "";
  const sentences = body.split(/[.?!;]+/).map((s) => s.trim()).filter(Boolean);
  // Chỉ khi đề hỏi số lúc đầu thì "còn N" mới là số sau cùng.
  const initial = R("lúc đầu|ban đầu|trước đó|lúc trước").test(question);
  for (let sentence of sentences) {
    sentence = sentence.replace(R("^sau khi "), "");
    if (initial) sentence = sentence.replace(R("(?:(?:,| thì| và) (?:[^ #,]+ ){0,4}?|(?:,? thì)? )còn(?: lại)? (?=#)"), ", ~ ");
    const parts = sentence.split(",").flatMap((p) => {
      const bits = p.split(R(" (?:và|rồi|còn(?! lại)) "));
      return bits.length > 1 && bits.every((x) => /#/.test(x)) ? bits : [p];
    }).map((s) => s.trim()).filter(Boolean);
    for (let i = 0; i < parts.length; i++) {
      const c = `${prefix} ${parts[i]}`.trim();
      // "Từ 7 giờ đến 9 giờ, ..." đi liền với mệnh đề sau.
      if (R("^từ #\\d+ giờ đến #\\d+ giờ$").test(c)) { prefix = c; continue; }
      if (initial && R("(?<![\\p{L}])một số(?![\\p{L}])").test(c) && !c.includes("#")) { prefix = ""; continue; }
      // "còn lại là nam" chỉ nói phần kia là gì, câu hỏi sẽ nhắc lại.
      if (R("^còn lại là (?:các )?(?:bạn )?(?:nam|nữ)$").test(c)) continue;
      if (!c.includes("#")) {
        // Câu cuối không số, không chữ quan hệ ("Mẹ đi chợ") thì bỏ qua được; còn lại là phần đầu của mệnh đề sau.
        if (i === parts.length - 1 && words(c).every((w) => !stop.has(w) && !wordnum.has(w))) { prefix = ""; continue; }
        prefix = c;
        continue;
      }
      prefix = "";
      const found = clause(c.replace(CONNECT, ""));
      if (!found) return null;
      recs.push(...found);
    }
  }
  if (prefix) return null;

  function clause(c: string): Rec[] | null {
    const num = (x: string) => Number(x.slice(1));
    let m: RegExpExecArray | null;
    const g = () => m!.groups!;
    const hit = (src: string) => (m = R(src).exec(c));
    const N = "(?<n>#\\d+)";
    if (hit(`^~ ${N}(?<u> [^#]*)?$`)) { const u = noun(g().u ?? ""); return u === null ? null : [{ t: "end", n: num(g().n), u }]; }
    if (hit(`^từ (?<a>#\\d+) giờ đến (?<b>#\\d+) giờ (?:[^#]*? )?(?:đọc|viết|làm|đi|may|gói|trồng) (?:được )?${N} (?<u>[^#]+)$`)) { const u = noun(g().u); return u ? [{ t: "span", a: num(g().a), b: num(g().b), n: num(g().n), u }] : null; }
    if (hit(`^(?:[^#]*? )?(?<a>#\\d+) (?<pu>người|công nhân|bạn|thợ|máy)(?: thợ)? [^#]*?(?<![\\p{L}])(?:làm xong|hoàn thành|làm hết|đắp xong|sơn xong|sửa xong|ăn hết)(?![\\p{L}])[^#]*? (?<b>#\\d+) (?<tu>ngày|giờ|phút)$`)) return [{ t: "work", a: num(g().a), b: num(g().b), pu: g().pu, tu: g().tu }];
    // Đơn giá và tiền đưa.
    if (hit(`^(?<head>[^#]*?#\\d+ [^#]*?)?(?:với )?(?:giá )?${N} (?:đồng|nghìn_đồng) ?(?:\\/ ?|một |mỗi )(?<c>[^#]+)$`)) {
      const box = noun(g().c);
      const price: Rec = { t: "price", n: num(g().n), c: box ?? "" };
      const head = g().head ? clause(g().head.trim()) : [];
      return box && head ? [...head, price] : null;
    }
    if (hit(`^(?:[^#]*? )?(?:đưa|trả) (?:[^#]*? )?${N} (?:đồng|nghìn_đồng)$`)) return [{ t: "pay", n: num(g().n) }];
    // "18 bạn nữ chiếm 60%".
    if (hit(`^(?:[^#]*? )?(?:có )?(?<a>#\\d+) (?<u>[^#%]+?) chiếm (?<b>#\\d+) %(?: [^#]*)?$`)) {
      const u = noun(g().u);
      return u ? [{ t: "have", s: "", v: "", n: num(g().a), u }, { t: "pct", n: num(g().b), what: "", off: false }] : null;
    }
    if (hit(`^chiếm ${N} %(?: [^#]*)?$`)) return [{ t: "pct", n: num(g().n), what: "", off: false }];
    // "Thùng kia ít hơn 12 l": bên được so là bên vừa nói.
    if (hit(`^(?<s>(?:[^ #]+ )?(?:[^ #]+ )?(?:kia|thứ_hai))(?: đựng| có| chứa| nặng| bán)? (?<dir>nhiều hơn|ít hơn) ${N}(?<u> [^#]*)?$`)) {
      const u = noun(g().u ?? "");
      return u === null ? null : [{ t: "cmp", s: g().s, o: "", more: g().dir !== F("ít hơn"), n: num(g().n), u }];
    }
    // Danh sách số: "lần lượt 25, 30, 35 cây" (dấu phẩy đã tách mệnh đề nên chỉ còn dạng "và").
    if (hit(`^(?:tổng (?:của )?hai số|hai số có tổng|tổng) (?:là|bằng) ${N}$`)) return [{ t: "sum", who: "", n: num(g().n), u: "" }];
    if (hit(`^(?:hiệu (?:của )?hai số|hai số có hiệu|hiệu) (?:là|bằng) ${N}$`)) return [{ t: "diff", n: num(g().n), u: "" }];
    if (hit(`^tỉ số (?:của )?(?:hai số|(?<a>[^#]+?) và (?<b>[^#]+?)) (?:đó )?(?:là|bằng) ${N}$`)) {
      const a = g().a ? who(g().a) : "", b = g().b ? who(g().b) : "";
      return a === null || b === null ? null : [{ t: "ratio", a, b, f: num(g().n) }];
    }
    if (hit(`^(?<w>[^#]+?) (?:có )?(?:tổng cộng|tất cả|cộng lại(?: là| được)?|tổng số là) (?:là )?${N}(?<u> [^#]*)?$`) || hit(`^(?<w>hai [^#]+?|[^#]+? và [^#]+?) (?:có|trồng được|hái được|quyên góp được|nuôi|được) (?:tất cả |tổng cộng )?${N}(?<u> [^#]*)?$`) || hit(`^tổng (?<w>[^#]+?) (?:là|bằng) ${N}(?<u> [^#]*)?$`)) {
      const u = noun(g().u ?? ""), w = g().w.replace(R("^(?:cả )"), "").replace(R(" (?:trồng được|trồng|có|hái được|nuôi|quyên góp được|được)$"), "");
      if (u !== null && (R("^hai (?![\\p{L}]*#)").test(w) || R(" và ").test(w) || R("^(?:số )?tuổi").test(w) || R("^số (?:của )?(?:hai|cả)").test(w))) return [{ t: "sum", who: w, n: num(g().n), u }];
    }
    // Phần trăm.
    if (hit(`^(?<w>[^#]*?) ?giảm (?:giá )?(?:đi )?${N} %(?: [^#]*)?$`)) return [{ t: "pct", n: num(g().n), what: "", off: true }];
    if (hit(`^(?:trong đó )?(?:có )?${N} % (?:số [^#]+? )?là (?<w>[^#]+)$`) || hit(`^(?:số )?(?<w>[^#]+?) chiếm ${N} %(?: [^#]*)?$`)) {
      const w = noun(g().w.replace(R("^(?:trong đó )?(?:số )?"), ""));
      return w ? [{ t: "pct", n: num(g().n), what: w, off: false }] : null;
    }
    if (c.includes("%")) return null;
    // Chia đều.
    if (hit(`^(?<s>[^#]*?) ?chia (?:đều )?${N} (?<u>[^#]*?) (?:đều )?cho (?<k>#\\d+) (?<c>[^#]+)$`)) {
      const u = noun(g().u), box = noun(g().c);
      return u === null || !box ? null : [{ t: "have", s: "", v: "", n: num(g().n), u }, { t: "share", k: num(g().k), c: box }];
    }
    if (hit(`^(?:(?<head>[^#]*?${N} [^#]*?) )?(?:(?:số còn lại|còn lại|số đó) )?(?:đem )?(?:được )?(?:(?:chia|xếp|rót|đóng)(?: đều)?(?: số [^#]+?)?|chia) (?:vào|cho|thành) (?<k>#\\d+) (?<c>[^#]+?)(?: bằng nhau)?$`)) {
      const box = noun(g().c);
      const head = g().head ? clause(g().head) : [];
      return box && head ? [...head, { t: "share", k: num(g().k), c: box }] : null;
    }
    // Mỗi nhóm.
    const PER = "(?:chở (?:được )?|có |đựng |xếp |được |trồng |chứa |nặng |giá (?:là )?|hết |là )?";
    if (hit(`^(?<pre>[^#]*?)(?:giá )?mỗi (?<c>[^ #]+(?: [^ #]+)??) ${PER}${N} (?<u>[^#]*)$`)) {
      const u = noun(g().u), pre = g().pre.trim();
      // Phần đứng trước chỉ được là lời dẫn việc xếp ("xếp vào các hộp").
      if (u === null || (pre && !R("^(?:[^ ]+ ){0,3}?(?:xếp|chia|đóng|bỏ|cho|rót)(?: đều)?(?: [^ ]+){0,2}? (?:vào|thành)(?: các)? [^ ]+(?: [^ ]+)?$").test(pre))) return null;
      return [{ t: "per", c: g().c, n: num(g().n), u }];
    }
    if (hit(`^(?:giá )?(?:mỗi|một) (?<c>[^ #]+(?: [^ #]+)?) (?:có )?giá (?:là )?${N} (?<u>[^#]*)$`)) { const u = noun(g().u); return u === null ? null : [{ t: "per", c: g().c, n: num(g().n), u }]; }
    // Nhiều hơn, ít hơn.
    if (hit(`^(?<s>[^#]*?) ?(?<dir>nhiều hơn|ít hơn|hơn|kém) (?<o>[^#]+?) ${N}(?<u> [^#]*)?$`)) {
      const s = who(g().s), o = who(g().o), u = noun(g().u ?? "");
      return s === null || !o || u === null ? null : [{ t: "cmp", s, o, more: g().dir !== F("ít hơn") && g().dir !== F("kém"), n: num(g().n), u }];
    }
    // Gấp, giảm số lần, một phần mấy.
    if (hit(`^(?<s>[^#]*?) ?(?<w>gấp|giảm)(?: lên| đi)? ${N} lần(?: (?<o>[^#]+))?$`) || hit(`^(?<s>[^#]*?) ?(?<w>gấp|giảm) ${N} lần(?<o>)$`)) {
      const s = who(g().s), o = who((g().o ?? "").replace(R("^so với "), ""));
      return s === null || o === null ? null : [{ t: "times", s, o, k: num(g().n), ...(g().w === F("giảm") ? { down: true } : {}) }];
    }
    if (hit(`^(?<s>[^#]+?) bằng ${N} (?<o>[^#]+)$`)) {
      const s = who(g().s), o = who(g().o);
      return !s || !o ? null : [{ t: "frac", s, o, f: num(g().n) }];
    }
    if (hit(`^(?<s>[^#]*?) ?(?<v>đã (?:bán|ăn|dùng|cho|đọc|tặng|tiêu)|bán|ăn|dùng|cho|đọc|tặng) (?:đi |mất |hết )?${N} (?<o>số [^#]+)$`)) {
      const s = who(g().s);
      return s === null ? null : [{ t: "event", s, v: g().v, sign: -1, to: "", n: num(g().n), u: g().o }];
    }
    // Đơn giá kiểu rút về đơn vị: "5 hộp có 40 bút".
    if (hit(`^(?<s>[^#]*?) ?(?<a>#\\d+) (?<c>[^#]+?) (?<v>có tất cả|có|đựng được|đựng|chứa được|chứa|hết|giá|nặng|may hết|trồng được|làm được) (?<b>#\\d+) (?<u>[^#]*)$`)) {
      const c2 = noun(g().c), u = noun(g().u);
      if (c2 && u !== null) return [{ t: "rate", k: num(g().a), c: c2, v: num(g().b), u, verb: g().v }];
    }
    // Việc xảy ra sau: "6 con bay đi".
    if (hit(`^(?:(?:sau đó|lại) )?(?:có )?(?:thêm )?${N} (?<u>[^#]*?) ?(?<v>${alt(AFTER.map(([w]) => F(w)))})(?: xe| thêm| nữa)?$`)) {
      const u = noun(g().u);
      return u === null ? null : [{ t: "event", s: "", v: g().v, sign: AFTER.find(([w]) => F(w) === g().v)![1], to: "", n: num(g().n), u }];
    }
    if (hit(`^(?<s>[^#]*?) ?(?<![\\p{L}])(?<v>${alt(EVENT.map(([w]) => F(w)))})(?![\\p{L}]) (?<to>[^#]*?) ?${N}(?<u> [^#]*)?$`)) {
      const s = who(g().s.replace(R(" (?:được|đã|lại|có)$"), "")), to = who(g().to.replace(R("^(?:đi|thêm)(?: |$)"), "").replace(R("(?: thêm)$"), "")), u = noun((g().u ?? "").replace(R(" (?:nữa|đi)$"), ""));
      if (s !== null && to !== null && u !== null) return [{ t: "event", s, v: g().v, sign: EVENT.find(([w]) => F(w) === g().v)![1], to, n: num(g().n), u }];
    }
    // Có bao nhiêu.
    if (hit(`^(?<s>[^#]*?) ?(?:(?<![\\p{L}])(?<v>${alt(HAVE.map(F))})(?![\\p{L}]) )?(?:là )?${N}(?<u> [^#]*)?$`)) {
      const s = who((g().s ?? "").replace(R(" (?:được|đã|lại|cân)$"), "")), u = noun((g().u ?? "").replace(R(" (?:một|mỗi) .*$"), " !"));
      return s === null || u === null || u === "!" ? null : [{ t: "have", s, v: g().v ?? "", n: num(g().n), u }];
    }
    return null;
  }

  const show = (e: string) => {
    const key = e.replace(/[\ue000-\ue009]/g, (d) => String(d.charCodeAt(0) - 0xe000)).replace(/_/g, " ");
    const at = text.toLocaleLowerCase("vi").indexOf(key);
    const out = at >= 0 ? text.slice(at, at + key.length) : key;
    // Chữ thường viết hoa đầu câu trong đề không phải tên riêng.
    const unhidden = out;
    return R("^(?:số|buổi|ngày|lớp|tổ|đội|thùng|bao|xe|mẹ|bố|con|anh|chị|em|cô|chú|bà|ông|cửa|trong|trên|hộp|túi|rổ|đàn|vườn|kho)(?![\\p{L}])").test(unhidden.toLocaleLowerCase("vi")) ? unhidden.charAt(0).toLocaleLowerCase("vi") + unhidden.slice(1) : unhidden;
  };
  return { tokens, recs, question, plain, R, show };
}
