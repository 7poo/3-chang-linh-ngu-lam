// Bộ ghép theo đồ thị số lượng: mỗi khung nhận một kiểu liên hệ giữa các số, câu hỏi phải chỉ đúng một nút.
// Luật an toàn: số nào cũng phải có vai, chữ phép tính nào cũng phải được hiểu, danh từ hỏi phải khớp. Không chắc thì null.
import type { Solver, SolveResult } from "../contract.ts";

import { Bld, cap, makeTwin, type Op, type Stage } from "./b-lesson.ts";
import { finish, type Ctx, type Row } from "./b-common.ts";
import { clean, has, ids, keys, read, type Text } from "./b-text.ts";

type G = { t: Text; b: Bld; problem: string };
const WRONG: SolveResult = { ask: { say: "Các số trong đề làm ra kết quả không hợp lý. Con xem lại đề giúp mình nhé." } };
const num = (g: G, i: number, id: string, unit = "") => g.b.given(id, g.t.tokens[i].raw, g.t.tokens[i].value, unit || undefined, g.t.tokens[i].frac ? "fraction" : undefined);
const tidy = (s: string) => s.replace(/ {2,}/g, " ").trim();
const int = (g: G, ref: string) => g.b.v(ref).d === 1 && g.b.v(ref).n >= 0;
const plain = (g: G, list: number[]) => list.every((i) => !g.t.tokens[i].frac && !g.t.tokens[i].pct);
const all = (g: G, used: number[]) => used.length === g.t.tokens.length && new Set(used).size === used.length;

type S = { op: Op; x: string; y: string; unit?: string; title: string; what: string; why: string; again?: string; pick?: boolean; say?: string; write?: (out: string) => string };
/** Danh sách bước: mỗi bước tính một nút mới. */
class Plan {
  stages: Stage[] = [];
  rows: Row[] = [];
  lines: string[] = [];
  g: G;
  constructor(g: G) { this.g = g; }
  row(label: string, ref: string, dashed?: boolean) { this.rows.push({ label: cap(label), segs: [{ size: ref, tag: `{${ref}}`, ...(dashed ? { dashed } : {}) }] }); }
  step(s: S): string {
    const out = this.g.b.calc(`x${this.stages.length}`, `${s.x} ${s.op} ${s.y}`, s.unit || undefined);
    this.stages.push({ title: s.title.split(" ").slice(0, 6).join(" "), op: s.op, x: s.x, y: s.y, out, what: tidy(s.what), why: s.why, ...(s.again ? { again: s.again } : {}), ...(s.pick ? { pick: true } : {}), ...(s.say ? { say: s.say } : {}), ...(s.write ? { write: s.write(out) } : {}) });
    return out;
  }
  done(kind: string, title: string, wants: string, intro: string, recap?: string): SolveResult {
    const g = this.g;
    if (this.stages.some((s) => g.b.v(s.out).n < 0)) return WRONG;
    if (!this.rows.length) return null;
    const c = { b: g.b, problem: g.problem } as Ctx;
    return finish(c, { kind, title, stages: this.stages, rows: this.rows, given: this.lines.length ? this.lines : this.rows.map((r) => `${r.label}: {${r.segs[0].size}}`), wants: tidy(wants), intro, ...(recap ? { recap } : {}) });
  }
}

/** Câu hỏi chỉ được nhắc những chữ đã có trong phần cho (hay chữ hỏi chung). */
const COMMON = new Set("hết mua trả hỏi tính tìm bao nhiêu mấy số tất cả hai cả và là được có còn lại phải nữa thì sau đó trong tổng cộng con cái quả cây quyển cuốn viên chiếc bạn học sinh người mét m kg g l km cm đồng tiền hơn như thế ấy này của một".split(" "));
function known(g: G, extra = ""): boolean {
  const vocab = new Set(`${g.t.body} ${extra}`.split(/[^\p{L}\d]+/u));
  return g.t.ask.split(/[^\p{L}#\d]+/u).every((w) => !w || w.startsWith("#") || COMMON.has(w) || vocab.has(w));
}

// ---- 1. Hai đại lượng liên hệ: hơn kém, gấp, một phần; có thể kèm tổng ---------------------------------------------------

type Rel = { s: string; o: string; kind: "frac" | "times" | "more" | "less"; n: number | null };
function relation(c: string): Rel | null {
  let m: RegExpExecArray | null;
  if ((m = /^(.*?) ?gấp (?:(#\d+) lần|đôi) ?(.*)$/u.exec(c))) return { s: m[1], o: m[3], kind: "times", n: m[2] ? ids(m[2])[0] : null };
  if ((m = /^(.*?) ?(?<![\p{L}])(nhiều hơn|ít hơn) (.*?) ?(#\d+)(?: [^#]*)?$/u.exec(c))) return { s: m[1], o: m[3], kind: m[2] === "ít hơn" ? "less" : "more", n: ids(m[4])[0] };
  if ((m = /^(.*?) ?(?<![\p{L}])bằng (#\d+) (?!%)(.*)$/u.exec(c))) return { s: m[1], o: m[3].replace(/^của /, ""), kind: "frac", n: ids(m[2])[0] };
  return null;
}
/** Từ khóa riêng của hai bên: chữ bên này có mà bên kia không. */
const own = (a: string[], b: string[]) => a.filter((w) => !b.includes(w));
const meets = (phrase: string, words: string[]) => words.some((w) => has(phrase, w));
const PEOPLE = ["người", "bạn", "học sinh", "học", "em"];
const sameItem = (a: string, b: string) => !a || !b || a === b || (PEOPLE.includes(a) && PEOPLE.includes(b));
const PAIRS = [["trâu", "bò"], ["vịt", "ngan"], ["gà", "vịt"], ["nam", "nữ"]];

function related(g: G): SolveResult {
  const t = g.t;
  if (!clean(t, ["gấp", "đôi", "lần", "hơn", "bằng", "trong đó", "gồm", "tổng", "tất cả", "cả hai"])) return null;
  let rel: Rel | null = null, base: { c: string; i: number; u: string } | null = null, part: { c: string; i: number } | null = null;
  for (const c of t.clauses) {
    const list = ids(c);
    const r = relation(c);
    // "gấp đôi" là quan hệ không có chữ số.
    if (!list.length && !(r && r.kind === "times" && r.n === null)) { if (has(c, "gấp|hơn|bằng|đã|ăn|cho|mua|bán|một ít")) return null; continue; }
    if (r) { if (rel) return null; rel = r; continue; }
    if (list.length !== 1) return null;
    const p = /(?:trong đó (?:có )?)#\d+|#\d+ (?:số [^ ]+ )?là /u.test(c);
    if (p) { if (part) return null; part = { c, i: list[0] }; continue; }
    if (base) return null;
    base = { c, i: list[0], u: /#\d+ ([\p{L}]+)/u.exec(c)?.[1] ?? "" };
  }
  if (!base || (!rel && !part) || (rel && part)) return null;
  const used = [base.i, ...(part ? [part.i] : []), ...(rel && rel.n !== null ? [rel.n] : [])];
  if (!all(g, used) || !plain(g, [base.i])) return null;

  // Tên hai phần khi đề cho cả nhóm.
  let names: [string, string] | null = null;
  const listed = /(?:gồm|vừa) ([^,.#]+?) (?:và|vừa) ([^,.#]+?)(?=$| \.|,| trong| số)/u.exec(t.body);
  if (has(t.body, "gồm") && !listed) return null;
  if (listed) names = [listed[1], listed[2]];
  else {
    const pair = PAIRS.find(([x, y]) => has(t.body, `${x} ${y}|${x} và ${y}`));
    if (pair) names = [pair[0], pair[1]];
    else if (has(t.body, "học sinh|bạn") && has(`${t.body} ${t.ask}`, "nam|nữ")) names = ["nam", "nữ"];
  }
  const b = g.b, P = new Plan(g);
  const ask = t.ask;
  const u = base.u && !["vừa", "là"].includes(base.u) ? base.u : "";

  if (part) {
    if (!names || !g.t.tokens[part.i]) return null;
    const tail = / là (.*)$/u.exec(part.c)?.[1] ?? part.c.replace(/^.*?#\d+/u, "");
    const known1 = names.filter((n) => own(keys(n), keys(names!.find((m) => m !== n)!)).some((w) => has(tail, w)));
    if (known1.length !== 1) return null;
    const other = names.find((n) => n !== known1[0])!;
    const wantK = keys(other), haveK = keys(known1[0]);
    if (!meets(ask, own(wantK, haveK)) || meets(ask, own(haveK, wantK)) || !known(g, other) || has(ask, "tất cả|hơn|tổng")) return null;
    const N = num(g, base.i, "s", u), k = num(g, part.i, "k");
    let sub = k;
    P.row("tất cả", N);
    if (g.t.tokens[part.i].frac) {
      const f = g.t.tokens[part.i].value;
      if (f.n >= f.d) return WRONG;
      const den = b.lit(f.d), nume = b.lit(f.n);
      const one = P.step({ op: "/", x: N, y: den, unit: u, title: "Tìm một phần", what: "một phần", pick: true, why: `Cả {${N}} được chia theo mẫu số.` });
      sub = f.n === 1 ? one : P.step({ op: "*", x: one, y: nume, unit: u, title: `Tìm số ${known1[0]}`, what: `số ${known1[0]}`, why: "Tử số cho biết lấy mấy phần." });
      if (!int(g, sub)) return WRONG;
    } else if (!plain(g, [part.i])) return null;
    else P.row(known1[0], k, true);
    const out = P.step({ op: "-", x: N, y: sub, unit: u, title: `Tìm số ${other}`, what: `số ${other}`, pick: P.stages.length === 0, why: `Cả nhóm chỉ có ${known1[0]} và ${other}.`, again: `Bỏ ${known1[0]} ra khỏi cả nhóm thì còn lại ${other}.` });
    if (b.v(out).n < 0 || !int(g, out)) return WRONG;
    P.lines = [`Tất cả: {${N}}`, `${cap(known1[0])}: {${k}}`];
    return P.done("phan-con-lai", `Tìm số ${other}`, `số ${other}`, "Cả nhóm gồm hai phần ghép lại.", `Tìm ${known1[0]} rồi lấy tất cả bớt đi.`);
  }

  const r = rel!;
  // Phần hơn kém phải cùng đơn vị với số đã cho ("5 quyển vở" không so được với "12 bút").
  if ((r.kind === "more" || r.kind === "less") && !sameItem(new RegExp(`#${r.n}(?!\\d) ([\\p{L}]+)`, "u").exec(t.all)?.[1] ?? "", u)) return null;
  const sk = keys(r.s), ok = keys(r.o);
  const bk = keys(base.c.replace(/trong đó/u, ""));
  let so = own(sk, ok), oo = own(ok, sk);
  // "Gấp 3 lần Lan": bên được nói đến phải có tên.
  if (!so.length || !oo.length) return null;
  // Bên nào có đủ từ khóa riêng trong câu cho số thì số ấy là của bên đó.
  const isS = so.every((w) => has(base!.c, w)), isO = oo.every((w) => has(base!.c, w));
  const whole = has(base.c, "gồm|vừa|tổng cộng|tất cả|hai") || (names !== null && isS === isO);
  const label = (phrase: string, mine: string[]) => tidy(phrase.replace(/^.*?(?= số )/u, "").replace(/(?<![\p{L}])(?:số|được|có|hái|trồng|đào|nuôi|chứa|bán|dài)(?![\p{L}])/gu, " ")) || mine.join(" ");
  const S = label(r.s, so), O = label(r.o, oo);
  const mentions = (mine: string[]) => meets(ask, mine);
  const askS = mentions(so), askO = mentions(oo);
  const total = has(ask, "tất cả|cả hai|tổng") || (askS && askO && has(ask, "và") && !has(ask, "hơn"));
  const gap = has(ask, "hơn");
  if (!known(g, `${r.s} ${r.o}`)) return null;

  const factor = (): { k: string; num?: number; den?: number } | null => {
    if (r.kind === "times") return { k: r.n === null ? b.lit(2) : num(g, r.n, "k") };
    if (r.n === null) return null;
    const v = g.t.tokens[r.n];
    if (r.kind !== "frac") return plain(g, [r.n]) ? { k: num(g, r.n, "d") } : null;
    if (!v.frac || v.value.n >= v.value.d) return null;
    num(g, r.n, "f");
    return { k: "f", num: v.value.n, den: v.value.d };
  };

  if (whole && (isS === isO)) {
    // Biết cả hai cộng lại: tổng và tỉ, hoặc tổng và hiệu.
    if (total || gap || askS === askO) return null;
    const f = factor();
    if (!f) return null;
    const T = num(g, base.i, "s", u), target = askS ? S : O;
    P.row(`${S} và ${O}`, T);
    let out: string;
    if (r.kind === "times" || r.kind === "frac") {
      if (r.kind === "times" && g.t.tokens[r.n ?? base.i].frac) return null;
      const ps = r.kind === "times" ? f.k : b.lit(f.num!), po = r.kind === "times" ? b.lit(1) : b.lit(f.den!);
      const parts = P.step({ op: "+", x: ps, y: po, title: "Đếm số phần", what: "tổng số phần bằng nhau", why: "Vẽ hai phần thành các đoạn bằng nhau rồi đếm." });
      P.stages[0].row = false; P.stages[0].count = "Cả hai có mấy phần bằng nhau?"; P.stages[0].say = "Con đếm số phần bằng nhau của hai bên nhé.";
      const one = P.step({ op: "/", x: T, y: parts, unit: u, title: "Tìm một phần", what: "một phần", pick: true, why: "Tổng được chia đều cho các phần đó." });
      if (!int(g, one)) return WRONG;
      const mine = askS ? ps : po;
      out = P.step({ op: "*", x: one, y: mine, unit: u, title: `Tìm số ${target}`, what: `số ${target}`, why: `Xem ${target} chiếm mấy phần.` });
    } else {
      // S hơn (kém) O một đoạn d.
      const bigIsS = r.kind === "more";
      const two = b.lit(2);
      const same = P.step({ op: "-", x: T, y: f.k, unit: u, title: "Bỏ phần hơn", what: "hai lần số bé", pick: true, why: "Bỏ phần hơn đi thì hai bên bằng nhau." });
      const small = P.step({ op: "/", x: same, y: two, unit: u, title: "Tìm bên ít", what: `số ${bigIsS ? O : S}`, why: "Hai bên bằng nhau nên chia đôi." });
      if (!int(g, small)) return WRONG;
      out = small;
      if (askS === bigIsS) out = P.step({ op: "+", x: small, y: f.k, unit: u, title: "Tìm bên nhiều", what: `số ${bigIsS ? S : O}`, why: "Bên nhiều gồm bên ít và phần hơn." });
    }
    if (!int(g, out)) return WRONG;
    P.lines = [`Tất cả: {${T}}`, `Hỏi: số ${target}`];
    return P.done(r.kind === "more" || r.kind === "less" ? "tong-hieu" : "tong-ti", r.kind === "more" || r.kind === "less" ? "Tổng và hiệu" : "Tổng và tỉ số", `số ${target}`, "Đề cho cả hai cộng lại và cho biết hơn kém nhau thế nào.");
  }

  // Biết một bên, tìm bên kia rồi trả lời.
  if (isS === isO || bk.length === 0 || (names && has(base.c, "gồm|vừa"))) return null;
  if (!total && !gap && askS === askO) return null;
  const f = factor();
  if (!f) return null;
  const [K, U] = isO ? [O, S] : [S, O];
  const x = num(g, base.i, "s", u);
  P.row(K, x);
  let out: string;
  if (r.kind === "more" || r.kind === "less") {
    const plus = isO === (r.kind === "more");
    out = P.step({ op: plus ? "+" : "-", x, y: f.k, unit: u, title: `Tìm số ${U}`, what: `số ${U}`, pick: true, why: `${cap(S)} ${r.kind === "more" ? "nhiều hơn" : "ít hơn"} ${O}. Con xem bên nào dài hơn.` });
  } else if (r.kind === "times") {
    out = P.step({ op: isO ? "*" : "/", x, y: f.k, unit: u, title: `Tìm số ${U}`, what: `số ${U}`, pick: true, why: `${cap(S)} gấp ${O} một số lần.` });
  } else {
    const den = b.lit(f.den!), nume = b.lit(f.num!);
    if (!isO && f.num !== 1) return null;
    out = P.step({ op: isO ? "/" : "*", x, y: den, unit: u, title: isO ? "Tìm một phần" : `Tìm số ${U}`, what: isO && f.num !== 1 ? "một phần" : `số ${U}`, pick: true, why: "Mẫu số cho biết có mấy phần bằng nhau." });
    if (isO && f.num !== 1) out = P.step({ op: "*", x: out, y: nume, unit: u, title: `Tìm số ${U}`, what: `số ${U}`, why: "Tử số cho biết lấy mấy phần." });
  }
  if (!int(g, out) && !has(u, "m|kg|l|km|cm")) return WRONG;
  if (b.v(out).n < 0) return WRONG;
  let wants = `số ${U}`;
  const note = `${cap(S)} ${r.kind === "more" ? "nhiều hơn" : r.kind === "less" ? "ít hơn" : r.kind === "times" ? "gấp" : "bằng"} ${O}: {${f.k}}${r.kind === "times" ? " lần" : ""}`;
  if (total) {
    P.step({ op: "+", x, y: out, unit: u, title: "Gộp cả hai", what: "tất cả", why: `Đề hỏi cả ${K} và ${U}.` });
    wants = "tất cả bao nhiêu";
  } else if (gap) {
    const big = b.v(x).n * b.v(out).d >= b.v(out).n * b.v(x).d;
    P.step({ op: "-", x: big ? x : out, y: big ? out : x, unit: u, title: "So hơn kém", what: "phần hơn", why: "So hai đoạn xem chênh nhau bao nhiêu." });
    wants = "hai bên hơn kém nhau bao nhiêu";
  } else if ((askS ? S : O) !== U) return null;
  P.lines = [`${cap(K)}: {${x}}`, note];
  return P.done(total ? "quan-he-roi-tong" : gap ? "quan-he-roi-hieu" : "quan-he", total ? "Tính tất cả" : `Tìm số ${U}`, wants, "Mình vẽ bên đã biết trước, rồi vẽ bên còn lại theo đó.");
}

// ---- 2. Có một lượng, dùng dần -------------------------------------------------------------------------------------------

const USE = "đọc|dùng|chở đi|sửa|phát|cắt đi|cắt|tiêu|bán|cho";
const SCALE: Record<string, number> = { "m>cm": 100, "kg>g": 1000, "km>m": 1000 };
function spend(g: G): SolveResult {
  const t = g.t;
  if (!has(t.ask, "còn") || !clean(t, ["còn", "chưa", "nữa", "lần đầu", "lần sau", "lần"])) return null;
  const [first, ...rest] = t.clauses.filter((c) => ids(c).length);
  if (!first || !rest.length || rest.length > 3 || t.clauses.some((c) => ids(c).length > 1 || (!ids(c).length && has(c, "mua|một|thêm|khác")))) return null;
  if (!has(first, "có|dài|dày|gồm")) return null;
  const used = [first, ...rest].map((c) => ids(c)[0]);
  if (!all(g, used) || !plain(g, [used[0]])) return null;
  const unitOf = (c: string) => /#\d+ ([\p{L}]+)/u.exec(c)?.[1] ?? "";
  const u = unitOf(first);
  if (!u || u === "đồng" || !rest.every((c) => has(c, USE) && !has(c, "nhận|được cho|mua") && (!unitOf(c) || unitOf(c) === u || SCALE[`${u}>${unitOf(c)}`]))) return null;
  // Đơn vị hỏi phải là đơn vị của lượng ban đầu, hoặc đơn vị nhỏ hơn đổi được.
  const asked = /(?:bao nhiêu|mấy) ([\p{L}]+)/u.exec(t.ask)?.[1];
  if (!asked) return null;
  const small = rest.map(unitOf).find((x) => x && x !== u);
  const want = small ?? (SCALE[`${u}>${asked}`] ? asked : u);
  if (asked !== want && !known(g)) return null;
  // Hỏi bằng đơn vị đo khác đơn vị sẽ tính ra thì không trả số sai đơn vị.
  if (/^(km|m|dm|cm|mm|tấn|tạ|yến|kg|g|l|ml)$/.test(asked) && asked !== want) return null;
  // "Sau lần đầu" hỏi số ở giữa chừng, không phải số cuối.
  if (rest.length > 1 && has(t.ask, "(?:lần|ngày|buổi) (?:đầu|một|thứ nhất)")) return null;
  if (SCALE[`${u}>${asked}`] === undefined && asked !== u && !has(t.body, asked)) return null;
  if (!known(g, "chưa đọc sửa")) return null;
  // Người dùng bớt phải là người trong câu đầu hoặc người được hỏi; "cho Lan" là nhận thêm chứ không bớt.
  // Chủ là đồ vật ("một quyển truyện", "kho") thì một người khác tên đọc hay lấy vẫn được, miễn chỉ có một người.
  const thing = /^(?:một |trong )?(?:quyển|cuốn|kho|bể|đoạn|tấm|cuộn|thùng|sợi)(?![\p{L}])/u.test(first);
  const actors = new Set<string>();
  for (const c of rest) {
    const [who, after = ""] = c.split(new RegExp(`(?<![\\p{L}])(?:${USE})(?![\\p{L}])`, "u"));
    const names = who.replace(/(?<![\p{L}])(?:sau đó|rồi|và|lần (?:đầu|sau|hai|thứ hai)|ngày (?:đầu|sau|thứ \p{L}+|hai)|buổi \p{L}+|thứ (?:hai|ba|tư|năm|sáu|bảy)|người ta|đã|được)(?![\p{L}])/gu, " ").split(/\s+/).filter((w) => w && !w.startsWith("#"));
    const other = names.filter((w) => !has(first, w) && !has(t.ask, w));
    if (other.length) { if (!thing) return null; actors.add(other.join(" ")); }
    if (actors.size > 1) return null;
    if (/(?<![\p{L}])cho (?!tổ|lớp|đội|bạn|em)/u.test(c) && keys(after).some((w) => has(first, w))) return null;
  }
  const b = g.b, P = new Plan(g);
  let cur = num(g, used[0], "s", u);
  P.row("lúc đầu", cur);
  P.lines = [`Lúc đầu: {${cur}} ${u}`];
  if (want !== u) {
    const k = b.lit(SCALE[`${u}>${want}`]);
    cur = P.step({ op: "*", x: cur, y: k, unit: want, title: `Đổi ra ${want}`, what: `số ${want} lúc đầu`, pick: true, why: "Hai đơn vị khác nhau thì phải đổi cho giống." });
  }
  for (const [i, c] of rest.entries()) {
    const tk = t.tokens[used[i + 1]];
    let y: string;
    if (tk.frac) {
      if (i || !has(c, "số [\\p{L}]+") || tk.value.n >= tk.value.d) return null;
      num(g, used[i + 1], "f");
      const den = b.lit(tk.value.d), nume = b.lit(tk.value.n);
      y = P.step({ op: "/", x: cur, y: den, unit: u, title: "Tìm một phần", what: "một phần", pick: true, why: "Mẫu số cho biết chia mấy phần." });
      if (tk.value.n !== 1) y = P.step({ op: "*", x: y, y: nume, unit: u, title: "Tìm phần đã dùng", what: "phần đã dùng", why: "Tử số cho biết lấy mấy phần." });
      if (!int(g, y)) return WRONG;
    } else {
      y = num(g, used[i + 1], `u${i}`, want);
      P.row(rest.length > 1 ? `lần ${i + 1}` : "đã dùng", y, true);
    }
    P.lines.push(`Bớt: {${y}}`);
    cur = P.step({ op: "-", x: cur, y, unit: want, title: rest.length > 1 ? `Bớt lần ${i + 1}` : "Tìm số còn lại", what: i === rest.length - 1 ? `số ${want} còn lại` : `số ${want} sau lần ${i + 1}`, pick: !P.stages.length, why: `Lần này {${y}} ${want} bị lấy khỏi số đang có.`, again: `{${y}} ${want} đã dùng rồi thì không còn trong đó nữa.` });
    if (b.v(cur).n < 0) return WRONG;
  }
  return P.done(rest.length > 1 ? "bot-nhieu-lan" : "bot-di", "Tìm số còn lại", `còn lại bao nhiêu ${want}`, "Mình vẽ số lúc đầu, rồi bớt dần từng phần.");
}

// ---- 3. Nhóm bằng nhau: chia vào hộp, xe, can; hoặc nhân rồi đổi đơn vị --------------------------------------------------

/** "mỗi ô tô chở được 7 thùng" → hộp "ô tô", số, đơn vị. */
function perOf(c: string): { box: string; i: number; u: string } | null {
  const m = /(?:(?<![\p{L}])mỗi|vào các|vào những) (ô tô|[\p{L}]+)(?: [^#]*?)? (#\d+)(?: ([\p{L}]+(?: sinh)?))?/u.exec(c);
  return m ? { box: m[1], i: ids(m[2])[0], u: m[3] ?? "" } : null;
}
const TO: Record<string, [string, number]> = { yến: ["kg", 10], tạ: ["kg", 100], tấn: ["kg", 1000], km: ["m", 1000], chục: ["", 10] };

function groups(g: G): SolveResult {
  const t = g.t;
  if (!clean(t, ["mỗi", "thừa", "dư", "còn", "đều", "chia đều", "tất cả"])) return null;
  const withN = t.clauses.filter((c) => ids(c).length);
  if (t.clauses.some((c) => ids(c).length > 1 && !perOf(c)) || t.clauses.some((c) => !ids(c).length && has(c, "nghỉ|một ít|dỡ|thêm|bớt|đã"))) return null;
  const perC = withN.find((c) => perOf(c));
  const per = perC ? perOf(perC)! : null;
  if (!per || has(t.body, "giá|đồng")) return null;
  const others = [...new Set([...ids(t.body)])].filter((i) => i !== per.i);
  const askNums = ids(t.ask).filter((i) => i !== per.i);
  if (!plain(g, [per.i, ...others, ...askNums])) return null;
  const b = g.b;
  const box = per.box, boxHead = box.split(" ")[0];
  if (has(t.ask, `mỗi ${boxHead}`) && !has(t.all, "chia đều")) return null;
  const am = /(?:bao nhiêu|mấy) (?:cái |chiếc |con )?(ô tô|[\p{L}]+)/u.exec(t.ask)?.[1] ?? "";
  const asksBox = am === box || am === boxHead;
  const clauseOf = (i: number) => withN.find((c) => ids(c).includes(i)) ?? t.ask;
  const nounAfter = (i: number) => new RegExp(`#${i}(?!\\d) ([\\p{L}]+(?: sinh)?)`, "u").exec(clauseOf(i))?.[1] ?? "";

  if (asksBox) {
    if (others.length !== 1 || askNums.length || !all(g, [per.i, ...others])) return null;
    const item = nounAfter(others[0]);
    if (!sameItem(item, per.u)) return null;
    const unit = per.u || item;
    const T = num(g, others[0], "s", unit), M = num(g, per.i, "m", unit);
    if (!int(g, T) || !int(g, M) || b.v(M).n === 0 || b.v(T).n < b.v(M).n) return WRONG;
    const rem = b.v(T).n % b.v(M).n, qt = Math.floor(b.v(T).n / b.v(M).n);
    const atMost = has(t.ask, "nhiều nhất"), needs = has(t.ask, "ít nhất|cần|phải"), left = has(t.ask, "thừa|dư");
    if (atMost && needs) return null;
    const P = new Plan(g);
    P.row("tất cả", T); P.row(`một ${box}`, M);
    P.lines = [`Tất cả: {${T}} ${unit}`, `Mỗi ${box}: {${M}} ${unit}`];
    if (!rem) {
      if (left) return null;
      P.step({ op: "/", x: T, y: M, unit: box, title: `Tìm số ${box}`, what: `số ${box}`, pick: true, why: `${cap(box)} nào cũng nhận như nhau.` });
      return P.done("chia-nhom", "Chia thành nhóm", `cần mấy ${box}`, `Mình xem một ${box} nhận bao nhiêu.`, `Lấy tất cả chia cho phần của một ${box}.`);
    }
    if (!left && atMost === needs) return { ask: { say: `Số này không chia hết. Đề hỏi ít nhất hay nhiều nhất mấy ${box}, con xem lại nhé.` } };
    const n = b.lit(qt, box), used = b.calc("dung", `${M} * ${n}`);
    const rest = b.calc("du", `${T} - ${used}`, unit);
    P.stages.push({ title: `Đầy được mấy ${box}`.split(" ").slice(0, 6).join(" "), op: "/", x: T, y: M, out: n, what: `số ${box} đầy`, why: `${cap(box)} nào đầy cũng chứa như nhau.`, pick: true, traps: [], write: `{${T}} : {${M}} được {${n}}, còn dư` });
    if (left || needs) P.stages.push({ title: "Còn dư mấy", op: "-", x: T, y: used, out: rest, what: "phần còn dư", why: `Các ${box} đầy đã nhận {${used}}.`, write: `{${T}} : {${M}} = {${n}} (dư {${rest}})` });
    if (needs && !left) P.step({ op: "+", x: n, y: b.lit(1), unit: box, title: `Cần mấy ${box}`, what: `số ${box} cần dùng`, why: "Phần còn dư vẫn cần một chỗ.", say: `Còn dư thì phải thêm một ${box}. Con tính xem cần mấy ${box}.` });
    return P.done(left ? "chia-co-du" : needs ? "chia-can-it-nhat" : "chia-nhieu-nhat", "Chia còn dư", left ? `được mấy ${box} và còn dư mấy` : needs ? `cần ít nhất mấy ${box}` : `được nhiều nhất mấy ${box}`, `Mình xếp lần lượt từng ${box}.`, needs && !left ? `Chia xem đầy mấy ${box}. Còn dư thì thêm một ${box} nữa.` : undefined);
  }

  // Biết số nhóm: nhân, rồi đổi đơn vị hoặc chia đều tiếp.
  const counts = [...others, ...askNums];
  const isCount = (i: number) => new RegExp(`#${i}(?!\\d) (?:cái |chiếc )?${boxHead}(?![\\p{L}])`, "u").test(t.all);
  const n = counts.filter(isCount);
  if (n.length !== 1) return null;
  const k = counts.filter((i) => i !== n[0]);
  if (k.length > 1 || !all(g, [per.i, ...counts])) return null;
  const unit = per.u;
  if (!unit) return null;
  const N = num(g, n[0], "n"), M = num(g, per.i, "m", unit);
  const P = new Plan(g);
  P.row(`một ${box}`, M);
  P.lines = [`Mỗi ${box}: {${M}} ${unit}`, `Số ${box}: {${N}}`];
  const total = P.step({ op: "*", x: M, y: N, unit, title: "Tính tất cả", what: `tất cả số ${unit}`, pick: true, why: `${cap(box)} nào cũng như nhau, lặp lại nhiều lần.` });
  if (k.length) {
    const m = new RegExp(`chia đều[^#]*?cho #${k[0]} ([\\p{L}]+)`, "u").exec(t.all);
    if (!m || !has(t.ask, `mỗi ${m[1]}`)) return null;
    const K = num(g, k[0], "k");
    const out = P.step({ op: "/", x: total, y: K, unit, title: "Chia đều", what: `phần của mỗi ${m[1]}`, why: `Số {${total}} được san đều cho các ${m[1]}.` });
    if (!int(g, out)) return null;
    return P.done("nhom-roi-chia", "Gộp rồi chia đều", `mỗi ${m[1]} được bao nhiêu`, "Mình tìm tất cả trước, rồi mới chia.");
  }
  if (has(t.all, "thừa|dư|còn|đều")) return null;
  const q2 = /(?:bao nhiêu|mấy) ([\p{L}]+)(?: ([\p{L}]+))?/u.exec(t.ask);
  if (!q2) return null;
  const au = q2[1];
  let wantUnit = unit;
  if (au !== unit && !sameItem(au, unit)) {
    const conv = TO[au];
    if (conv && (conv[0] === unit || (au === "chục" && !/^(kg|g|m|km|l)$/.test(unit)))) {
      const c = b.lit(conv[1]);
      P.step({ op: "/", x: total, y: c, unit: au, title: `Đổi ra ${au}`, what: `số ${au}`, why: `Cứ {${c}} ${unit} thì thành một ${au}.` });
      wantUnit = au;
    } else return null;
  }
  if (!known(g, wantUnit)) return null;
  return P.done(wantUnit === unit ? "nhom-bang-nhau" : "nhan-roi-doi-don-vi", "Các nhóm bằng nhau", `tất cả bao nhiêu ${wantUnit}`, `Mình xem một ${box} có bao nhiêu, rồi lặp lại.`);
}

/** "Dệt 420 m trong 6 ngày. Hỏi 9 ngày?" / "35 lít đổ vào 7 can. 4 can như thế?" */
function rate(g: G): SolveResult {
  const t = g.t;
  if (g.t.tokens.length !== 3 || !plain(g, [0, 1, 2]) || !clean(t, ["đều"])) return null;
  const m = /#(\d+) ([\p{L}]+)(?: [\p{L}]+){0,3}? (?:trong|vào) #(\d+) ([\p{L}]+)/u.exec(t.body);
  const a = /#(\d+) ([\p{L}]+)/u.exec(t.ask);
  if (!m || !a || a[2] !== m[4] || !new Set([m[1], m[3], a[1]]).size || ids(t.body).length !== 2 || ids(t.ask).length !== 1) return null;
  const am = /(?:bao nhiêu|mấy) ([\p{L}]+)/u.exec(t.ask)?.[1];
  if (am !== m[2] || !known(g)) return null;
  const b = g.b, P = new Plan(g);
  const T = num(g, +m[1], "v", m[2]), K = num(g, +m[3], "k"), N = num(g, +a[1], "n");
  P.row(`${b.int(K)} ${m[4]}`, T);
  const one = P.step({ op: "/", x: T, y: K, unit: m[2], title: `Tìm một ${m[4]}`, what: `số ${m[2]} của một ${m[4]}`, pick: true, why: `Các ${m[4]} như nhau nên tìm một ${m[4]} trước.` });
  if (!int(g, one)) return null;
  P.step({ op: "*", x: one, y: N, unit: m[2], title: "Tìm số mới", what: `số ${m[2]} của số ${m[4]} mới`, why: `Bây giờ có {${N}} ${m[4]} như thế.` });
  P.lines = [`{${K}} ${m[4]}: {${T}} ${m[2]}`, `Hỏi {${N}} ${m[4]}`];
  return P.done("rut-ve-don-vi", "Rút về đơn vị", `được bao nhiêu ${m[2]}`, `Trước hết mình tìm một ${m[4]}.`);
}

// ---- 4. Lãi suất, tỉ số phần trăm -----------------------------------------------------------------------------------------

function percent(g: G): SolveResult {
  const t = g.t, b = g.b;
  const P = new Plan(g);
  if (has(t.all, "lãi suất")) {
    const money = [...t.all.matchAll(/#(\d+) đồng/gu)].map((m) => +m[1]);
    const rateI = t.tokens.findIndex((x) => x.pct);
    // Chỉ tính đúng một kỳ: lãi suất theo tháng thì hỏi sau một tháng.
    const per = /#\d+ % (?:một|mỗi|\/) ?(tháng|năm)|lãi suất (?:một|mỗi) (tháng|năm)/u.exec(t.all);
    const span = per?.[1] ?? per?.[2];
    if (t.tokens.length !== 2 || money.length !== 1 || rateI < 0 || !span || !has(t.ask, `sau (?:một|1) ${span}`) || !clean(t, ["lãi", "%", "mỗi", "tất cả"])) return null;
    const total = has(t.ask, "tất cả|cả gốc"), interest = has(t.ask, "tiền lãi");
    if (total === interest) return null;
    const S = num(g, money[0], "s", "đồng"), r = num(g, rateI, "p"), h = b.lit(100);
    P.row("tiền gửi", S);
    const one = P.step({ op: "/", x: S, y: h, unit: "đồng", title: "Tìm một phần trăm", what: "một phần trăm của tiền gửi", pick: true, why: "Lãi suất tính theo phần trăm của tiền gửi." });
    const lai = P.step({ op: "*", x: one, y: r, unit: "đồng", title: "Tìm tiền lãi", what: "tiền lãi", why: `Mỗi ${span} được {${r}} phần trăm.` });
    if (total) P.step({ op: "+", x: S, y: lai, unit: "đồng", title: "Cả gốc và lãi", what: "tiền có tất cả", why: "Bác vẫn còn tiền gửi, lại thêm tiền lãi." });
    P.lines = [`Gửi: {${S}} đồng`, `Lãi suất: {${r}}% một ${span}`];
    return P.done(total ? "lai-suat-ca-goc" : "lai-suat", "Tiền lãi tiết kiệm", total ? "có tất cả bao nhiêu tiền" : "tiền lãi là bao nhiêu", "Tiền gửi là cả trăm phần trăm.");
  }
  if (!has(t.all, "phần trăm") || t.tokens.length !== 2 || !plain(g, [0, 1]) || !clean(t, ["trong đó", "tất cả"])) return null;
  let part = -1, whole = -1, what = "phần đang hỏi";
  const direct = /tỉ số phần trăm của #(\d+)(?: [\p{L}]+)? và #(\d+)/u.exec(t.ask);
  if (direct) { part = +direct[1]; whole = +direct[2]; }
  else if (has(t.body, "kế hoạch") && has(t.ask, "kế hoạch")) {
    whole = ids(t.clauses.find((c) => has(c, "kế hoạch")) ?? "")[0] ?? -1;
    part = ids(t.clauses.find((c) => has(c, "đã")) ?? "")[0] ?? -1;
    what = "phần đã làm";
  } else {
    // "22 bạn nữ" trong "40 học sinh": phần là nhóm được hỏi tên.
    const facts = t.clauses.filter((c) => ids(c).length === 1);
    if (facts.length !== 2) return null;
    const p = facts.find((c) => has(c, "trong đó") || / là /u.test(c));
    const w = facts.find((c) => c !== p);
    if (!p || !w) return null;
    const tag = keys(p.replace(/^.*?trong đó/u, "")).filter((x) => !has(w, x));
    const asked = t.ask.replace(/(?:so với|và)[^.]*?cả [^.]*$/u, "");
    if (!tag.some((x) => has(asked, x))) return null;
    part = ids(p)[0]; whole = ids(w)[0]; what = tag.filter((x) => has(asked, x)).join(" ");
    what = `số ${what}`;
  }
  if (part < 0 || whole < 0 || part === whole) return null;
  const a = num(g, part, "a"), s = num(g, whole, "s"), h = b.lit(100);
  if (!b.v(s).n || !b.v(a).n) return WRONG;
  P.row("cả số", s); P.row(what, a);
  const th = P.step({ op: "/", x: a, y: s, title: "Tìm thương", what: "thương của phần và cả số", pick: true, why: "Phần trăm so một phần với cả số." });
  if (b.v(th).d > 1000 || 1000 % b.v(th).d) return null;
  P.step({ op: "*", x: th, y: h, title: "Đổi ra phần trăm", what: "số phần trăm", why: "Nhân một trăm để đọc ra phần trăm." });
  P.stages[0].row = false; P.stages[1].row = false;
  P.lines = [`Phần: {${a}}`, `Cả số: {${s}}`];
  return P.done("tim-ti-so-phan-tram", "Tỉ số phần trăm", "bao nhiêu phần trăm", "Mình so phần với cả số.");
}

// ---- 5. Trung bình cộng -------------------------------------------------------------------------------------------------

const WORDS: Record<string, number> = { hai: 2, ba: 3, bốn: 4, năm: 5 };
function average(g: G): SolveResult {
  const t = g.t, b = g.b;
  if (!has(t.all, "trung bình") || t.tokens.some((x) => x.pct || x.frac)) return null;
  const P = new Plan(g);
  const inverse = /trung bình cộng (?:của )?(#\d+|hai|ba|bốn|năm) số (?:là|bằng) #(\d+)/u.exec(t.all);
  if (inverse && has(t.ask, "số kia|số còn lại|số thứ (?:hai|ba|tư)")) {
    const n = WORDS[inverse[1]] ?? (inverse[1].startsWith("#") ? t.tokens[+inverse[1].slice(1)].value.n : 0);
    const avgI = +inverse[2], countI = inverse[1].startsWith("#") ? +inverse[1].slice(1) : -1;
    const rest = t.tokens.map((_, i) => i).filter((i) => i !== avgI && i !== countI);
    if (rest.length !== n - 1 || !clean(t, ["trung bình", "một số", "số còn lại", "còn lại", "bằng"])) return null;
    const A = num(g, avgI, "tb"), N = b.lit(n);
    const xs = rest.map((i, k) => num(g, i, `a${k}`));
    const total = P.step({ op: "*", x: A, y: N, title: "Tìm tổng", what: "tổng các số", pick: true, why: "Trung bình nhân với số các số ra tổng." });
    let cur = total;
    xs.forEach((x, k) => { P.row(`số đã biết ${k + 1}`, x); cur = P.step({ op: "-", x: cur, y: x, title: xs.length > 1 ? `Bớt số thứ ${k + 1}` : "Tìm số kia", what: k === xs.length - 1 ? "số cần tìm" : "phần còn phải tìm", why: `Trong tổng đã có {${x}}.` }); });
    if (b.v(cur).n < 0) return WRONG;
    P.lines = [`Trung bình: {${A}}`, `Đã biết: ${xs.map((x) => `{${x}}`).join(", ")}`];
    return P.done("tim-so-biet-trung-binh", "Tìm số còn lại", "số còn lại", "Từ trung bình mình tìm tổng trước.");
  }
  if (!has(t.ask, "trung bình") || !clean(t, ["trung bình", "mỗi", "lần lượt", "(?:hai|ba|bốn|năm) lần", "mỗi lần"])) return null;
  const run = /#\d+(?: (?!và )[\p{L}]+)?(?:(?: ?,| và) #\d+(?: (?!và )[\p{L}]+)?)+/u.exec(t.body);
  if (!run) return null;
  const list = ids(run[0]);
  const head = ids(t.body.replace(run[0], " "));
  // "Trong 3 ngày", "ba xe": số đếm phải đúng bằng số giá trị.
  if (head.length > 1 || (head.length && t.tokens[head[0]].value.n !== list.length) || list.length < 2 || list.length > 5 || !all(g, [...head, ...list])) return null;
  const word = /(?<![\p{L}])(hai|ba|bốn|năm) (?:xe|ngày|lần|bài|bạn|tổ|lớp|thùng|đội)/u.exec(t.body);
  if (word && WORDS[word[1]] !== list.length) return null;
  const units = [...new Set([...run[0].matchAll(/#\d+ (?!và )([\p{L}]+)/gu)].map((m) => m[1]))];
  if (units.length > 1) return null;
  const u = units[0] ?? "";
  const asked = /(?:bao nhiêu|mấy) ([\p{L}]+)/u.exec(t.ask)?.[1];
  if (asked && u && asked !== u) return null;
  if (!known(g, "trung bình mỗi")) return null;
  const xs = list.map((i, k) => num(g, i, `a${k}`, u));
  xs.forEach((x, k) => P.row(`giá trị ${k + 1}`, x));
  const n = b.lit(xs.length);
  let total = P.step({ op: "+", x: xs[0], y: xs[1], unit: u, title: "Tính tổng", what: "tổng các số", pick: false, why: "Muốn san đều thì trước hết gộp lại." });
  if (xs.length > 2) {
    total = b.calc("tong", xs.join(" + "), u || undefined);
    Object.assign(P.stages[0], { terms: xs, out: total });
  }
  P.step({ op: "/", x: total, y: n, unit: u, title: "Chia đều", what: "trung bình cộng", pick: true, why: "Đếm xem có mấy giá trị rồi san đều." });
  P.lines = [`Các số: ${xs.map((x) => `{${x}}`).join(", ")}`];
  return P.done("trung-binh-cong", "Trung bình cộng", "trung bình cộng", "Trung bình cộng là san cho bằng nhau.");
}

// ---- 6. Mua nhiều món, tiền còn lại ----------------------------------------------------------------------------------------

function shop(g: G): SolveResult {
  const t = g.t, b = g.b;
  if (!has(t.all, "đồng") || !has(t.body, "mua|bán") || !clean(t, ["mỗi", "còn", "trả", "đưa", "tất cả"])) return null;
  type Item = { qty: number | null; price: number; name: string };
  const items: Item[] = [];
  let money = -1, pending: { qty: number; name: string } | null = null;
  // "và" trong mua sắm luôn nối hai món.
  for (const c of t.body.split(/ \. |[,;]| và (?=[^.]*đồng)| và (?=mua|một)/u).map((x) => x.trim()).filter(Boolean)) {
    const list = ids(c);
    let m: RegExpExecArray | null;
    if ((m = /(?:đưa|mang theo|mang|^[^#]*có)(?: [^#]*?)? #(\d+) đồng/u.exec(c)) && !has(c, "giá|mua|hết|mỗi|một")) {
      if (money >= 0 || list.length !== 1) return null;
      money = +m[1];
    } else if ((m = /(?:#(\d+)|một)(?: cái| chiếc| quyển| bó| kg)? ([\p{L}]+)(?: [\p{L} ]+?)?(?: với)? giá #(\d+) đồng(?: (?:một|mỗi) [\p{L}]+)?$/u.exec(c))) {
      if (pending) return null;
      items.push({ qty: m[1] ? +m[1] : null, price: +m[3], name: m[2] });
    } else if ((m = /^(?:[^#]*?)(?:mỗi|một) ([\p{L}]+)(?: [\p{L}]+)?(?: giá)? #(\d+) đồng$/u.exec(c)) && pending) {
      items.push({ qty: pending.qty, price: +m[2], name: m[1] }); pending = null;
    } else if ((m = /mua ([\p{L} ]+?) hết #(\d+) đồng$/u.exec(c))) {
      if (pending) return null;
      items.push({ qty: null, price: +m[2], name: m[1] });
    } else if ((m = /^một ([\p{L} ]+?) #(\d+) đồng$/u.exec(c))) {
      items.push({ qty: null, price: +m[2], name: m[1] });
    } else if ((m = /(?:mua|bán) #(\d+) ([\p{L}]+)(?: [\p{L}]+){0,2}$/u.exec(c) ?? (items.length ? /^#(\d+) (quyển|cái|hộp|gói|chiếc|kg|bút)(?: [\p{L}]+){0,2}$/u.exec(c) : null))) {
      if (pending) return null;
      pending = { qty: +m[1], name: m[2] };
    } else if (list.length || has(c, "mua|một|bó")) return null;
  }
  if (pending || !items.length || items.length > 3) return null;
  const used = [...items.flatMap((i) => [...(i.qty === null ? [] : [i.qty]), i.price]), ...(money >= 0 ? [money] : [])];
  if (!all(g, used) || !plain(g, used)) return null;
  const left = has(t.ask, "còn|trả lại|thối lại"), cost = !left && has(t.ask, "hết|phải trả|tất cả");
  if (left !== money >= 0 || (!left && !cost) || has(t.ask, "trang|quyển|cái|hộp") || !known(g, "tiền trả lại")) return null;
  // Hỏi tiền của riêng một món, hay hỏi số lượng, thì không trả tiền cả giỏ.
  const named = items.filter((it) => has(t.ask, it.name)).length;
  const au = /(?:bao nhiêu|mấy) ([\p{L}]+)/u.exec(t.ask)?.[1];
  if ((named && named !== items.length) || (au && au !== "tiền" && au !== "đồng")) return null;
  const P = new Plan(g);
  const costs = items.map((it, k) => {
    const price = num(g, it.price, `p${k}`, "đồng");
    if (it.qty === null) { P.row(it.name, price); return price; }
    const n = num(g, it.qty, `n${k}`);
    const out = P.step({ op: "*", x: price, y: n, unit: "đồng", title: `Tiền mua ${it.name}`, what: `tiền mua ${it.name}`, pick: !P.stages.length, why: `Giá một ${it.name} là {${price}}, mua {${n}} ${it.name}.` });
    P.row(`tiền ${it.name}`, out);
    return out;
  });
  let total = costs[0];
  if (costs.length > 1) {
    total = P.step({ op: "+", x: costs[0], y: costs[1], unit: "đồng", title: "Gộp tiền hàng", what: "tiền mua tất cả", why: "Món nào cũng phải trả tiền." });
    if (costs.length > 2) total = P.step({ op: "+", x: total, y: costs[2], unit: "đồng", title: "Cộng món cuối", what: "tiền cả ba món", why: "Còn một món nữa chưa tính." });
  }
  if (left) {
    const M = num(g, money, "d", "đồng");
    const back = P.step({ op: "-", x: M, y: total, unit: "đồng", title: "Tiền còn lại", what: "tiền còn lại", pick: !P.stages.length, why: "Tiền hàng được lấy ra từ số tiền đang có." });
    if (b.v(back).n < 0) return WRONG;
    P.row("tiền có", M);
  }
  return P.done(left ? "mua-ban-tra-lai" : "mua-ban-tien", "Mua hàng", left ? "còn lại bao nhiêu tiền" : "phải trả bao nhiêu tiền", "Mình tính tiền từng món trước.");
}

// ---- 7. Viết số theo hàng ------------------------------------------------------------------------------------------------

const PLACE: Record<string, number> = { "đơn vị": 1, chục: 10, trăm: 100, nghìn: 1000, "chục nghìn": 10000, "trăm nghìn": 100000, triệu: 1000000 };
function places(g: G): SolveResult {
  const t = g.t, b = g.b;
  const m = /số gồm ((?:#\d+ (?:trăm nghìn|chục nghìn|đơn vị|triệu|nghìn|trăm|chục)(?:(?: ?,| và) )?)+)/u.exec(t.all);
  if (!m || !has(t.all, "viết|số nào") || /gồm/u.test(t.all.replace(m[0], ""))) return null;
  // Đề còn hỏi tiếp về số ấy (liền sau, chữ số, hơn kém…) thì viết số chưa phải đáp án.
  if (has(t.all.replace(m[0], ""), "liền|chữ số|hơn|kém|gấp|nửa|trước|sau|thêm|bớt|lần|tổng|hiệu|chẵn|lẻ|tròn")) return null;
  const found = [...m[1].matchAll(/#(\d+) (trăm nghìn|chục nghìn|đơn vị|triệu|nghìn|trăm|chục)/gu)].map((x) => ({ i: +x[1], p: x[2] }));
  if (found.length < 2 || !all(g, found.map((f) => f.i)) || new Set(found.map((f) => f.p)).size !== found.length) return null;
  if (found.some((f) => { const v = t.tokens[f.i].value; return v.d !== 1 || v.n < 1 || v.n > 9; })) return null;
  const P = new Plan(g);
  const vals = found.map((f, k) => {
    const d = num(g, f.i, `c${k}`);
    if (PLACE[f.p] === 1) return d;
    const w = b.lit(PLACE[f.p]);
    return P.step({ op: "*", x: d, y: w, title: `Hàng ${f.p}`, what: `giá trị ở hàng ${f.p}`, why: `Chữ số {${d}} đứng ở hàng ${f.p}.` });
  });
  const total = b.calc("so", vals.join(" + "));
  P.stages.push({ title: "Ghép thành số", op: "+", x: vals[0], y: vals[1], terms: vals, out: total, what: "số cần viết", why: "Cộng giá trị các hàng lại." });
  found.forEach((f, k) => P.row(`hàng ${f.p}`, vals[k]));
  if (P.stages.length > 6) return null;
  return P.done("viet-so-theo-hang", "Viết số theo hàng", "số đó là số nào", "Mỗi hàng cho một phần của số.", "Đặt mỗi chữ số đúng hàng, hàng thiếu thì viết số không.");
}

const FRAMES = [places, percent, average, shop, related, spend, groups, rate];
export const solveGraph = (problem: string): SolveResult => {
  const t = read(problem);
  if (!t || !t.tokens.length) return null;
  const hits: SolveResult[] = [];
  for (const frame of FRAMES) {
    try {
      const r = frame({ t, b: new Bld(), problem });
      if (r && "lesson" in r) return r;
      if (r) hits.push(r);
    } catch { /* khung không hợp thì thử khung khác */ }
  }
  return hits[0] ?? null;
};
export const solvers: Solver[] = [{
  id: "do-thi",
  solve: (p) => {
    const r = solveGraph(p);
    if (r && "lesson" in r) r.lesson.twin = makeTwin(r.lesson.problem, r.lesson.kind, solveGraph);
    return r;
  },
}];

