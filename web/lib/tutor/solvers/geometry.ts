// Bộ giải hình (lớp 3–5): chu vi, diện tích, thể tích, trung điểm, loại góc.
// Đọc đề theo "ngữ pháp đóng": nhặt số có nhãn, quan hệ, câu hỏi; còn sót chữ lạ hay số lạ thì trả null.
import { add, cmp, div, eq, fmt, isInt, mul, q, sub, toNumber, type Q } from "../num.ts";
import type { SolveResult, Solver, Text } from "../contract.ts";
import { onlyWords, read, readUnit, tidy, words, type Qty, type Read, type Unit } from "./c-text.ts";
import { Build, choice, cue, examplePair, help, mini, num, tap } from "./c-lesson.ts";
import { solveCutout, solveThirdAngle, solveTiling } from "./c-compose.ts";

type Shape = "rect" | "square" | "tri" | "trap" | "para" | "rhom" | "circle" | "cube" | "box";
type Key = "L" | "W" | "P" | "half" | "S" | "a" | "h" | "base" | "big" | "small" | "r" | "d" | "m" | "n" | "c1" | "c2" | "c3" | "leg1" | "leg2" | "H";
type Ask = "P" | "S" | "V" | "Sxq" | "Stp" | "half" | "L" | "W" | "a";
type Parsed = {
  r: Read; shape: Shape; kindTri: "" | "vuong" | "deu";
  given: Map<Key, Qty>; asks: Set<Ask>;
  /** W = p/s × L */
  ratio?: { p: number; s: number; x?: Qty };
  /** L − W */
  diff?: Qty;
  want: Unit | null;
  litre?: boolean;
};

const SHAPES: [RegExp, Shape, ("" | "vuong" | "deu")?][] = [
  [/(?:hinh|khoi) lap phuong/g, "cube"], [/(?:hinh|khoi) hop chu nhat/g, "box"], [/hinh chu nhat/g, "rect"], [/hinh vuong/g, "square"],
  [/(?:hinh )?tam giac vuong/g, "tri", "vuong"], [/(?:hinh )?tam giac deu/g, "tri", "deu"], [/(?:hinh )?tam giac/g, "tri"],
  [/hinh thang/g, "trap"], [/hinh binh hanh/g, "para"], [/hinh thoi/g, "rhom"], [/hinh tron/g, "circle"],
];
const LABELS: [string, Key | Ask][] = [
  ["nua chu vi", "half"], ["chu vi", "P"], ["dien tich xung quanh", "Sxq"], ["dien tich toan phan", "Stp"], ["dien tich", "S"], ["the tich", "V"],
  ["day lon", "big"], ["day (?:be|nho)", "small"], ["(?:canh )?day", "base"], ["(?:chieu cao|duong cao|cao)", "h"],
  ["chieu dai|dai", "L"], ["chieu rong|rong", "W"], ["ban kinh", "r"], ["duong kinh", "d"], ["(?:moi )?canh", "a"],
];
const ALLOWED = words(`mot cai manh tam to khu thua vuon san dat ruong bia giay bang phong hoc nen nha mat ban vien gach khan tranh khung anh ao be thung hop khoi ho boi truong cong vien can trong long tuong ung bong
  co la bang hinh cua no ay nay do tren dang tinh tim hoi bao nhieu may va the biet rang cho em con lop bac chu co ong ba chi mieng go kinh cu mỗi moi dai do thi duoc`);

const nums = String.raw`#(\d+)`;
function parse(problem: string): Parsed | SolveResult {
  const r = read(problem);
  if (!r) return null;
  let s = ` ${r.s} `.replace(/ do dai /g, " ");
  if (/(^| )-/.test(s) && /- *#/.test(s)) return null;
  const given = new Map<Key, Qty>(), used = new Set<number>(), asks = new Set<Ask>();
  let ratio: Parsed["ratio"], diff: Qty | undefined, bad = false, want: Unit | null = null, litre = false;
  // "Hộp hình chữ nhật" mà có chiều cao là hình hộp; "cạnh dài bao nhiêu" chỉ hỏi cạnh, không hỏi chiều dài.
  if (/(?<= )(?:be|ho)(?= )/.test(s)) s = s.replace(/(?:chieu )?sau (?=(?:la |bang )?#)/, "cao ");
  const boxed = ["dai", "rong", "cao"].every((w) => new RegExp(`${w} (?:la |bang )?#`).test(s));
  if (boxed) s = s.replace(/ (hop|be|thung|phong(?: hoc)?) (?:dang )?hinh chu nhat /, " $1 hinh hop chu nhat ").replace(/the tich khong khi/, "the tich");
  s = s.replace(/canh((?: cua)?(?: hinh vuong(?: do| ay| nay)?)?) dai (?=bao nhieu|may)/, "canh$1 ");
  // Bể, thùng: "chứa được bao nhiêu lít" là hỏi thể tích; "nước" chỉ nói bể đựng gì.
  if (/(?<= )(?:be|thung|ho|hop)(?= )/.test(s) && (boxed || /(?:hinh|khoi) (?:hop chu nhat|lap phuong)/.test(s))) {
    s = s.replace(/(?:co the )?(?:chua(?: duoc)?|dung(?: duoc)?)(?: nhieu nhat| toi da| day)? bao nhieu li?t(?: nuoc)?/, () => { litre = true; return " the tich "; });
    s = s.replace(/(?<=(?:be|thung|ho|hop|chua|dung|lit) )(?:nuoc|ca|dau|xang)(?= )/g, " ");
  }
  const put = (k: Key, i: string) => { if (given.has(k) || used.has(+i)) bad = true; given.set(k, r.q[+i]); used.add(+i); };
  const eat = (re: RegExp, f: (m: string[]) => void) => { s = s.replace(re, (...a) => { f(a.slice(0, -2) as string[]); return " "; }); };

  // Đơn vị người ta muốn: "bao nhiêu mét vuông", "theo đơn vị cm".
  s = s.replace(/(bao nhieu|theo don vi(?: do)?(?: la)?) ([a-z²³^0-9/ -]+)/g, (all, head: string, rest: string) => {
    const u = readUnit(rest);
    if (!u) return all;
    want = u.unit;
    return `${head.startsWith("bao") ? "bao nhieu" : " "} ${rest.slice(u.len)}`;
  });

  const L = "(?:chieu dai|dai)", W = "(?:chieu rong|rong)", COUNT: Record<string, number> = { doi: 2, hai: 2, ba: 3, bon: 4, nam: 5 };
  const setRatio = (p: number, d: number, x?: Qty) => { if (ratio) bad = true; ratio = { p, s: d, x }; };
  eat(new RegExp(`${L} (?:bang |= )?gap (doi|ruoi|hai|ba|bon|nam|${nums})(?: lan)? ${W}`, "g"), (m) => {
    if (m[2] !== undefined) { const x = r.q[+m[2]]; used.add(+m[2]); if (x.unit || !isInt(x.v) || x.v.n < 2 || x.v.n > 10) bad = true; else setRatio(1, x.v.n, x); }
    else if (m[1] === "ruoi") setRatio(2, 3);
    else setRatio(1, COUNT[m[1]]);
  });
  eat(new RegExp(`${W} (?:bang|=) (?:(?:mot )?(nua)|mot phan (hai|ba|tu|bon|nam)|${nums}) ${L}`, "g"), (m) => {
    if (m[3] !== undefined) { const x = r.q[+m[3]]; used.add(+m[3]); if (x.unit || !x.raw.includes("/") || x.v.n >= x.v.d) bad = true; else setRatio(x.v.n, x.v.d, x); }
    else setRatio(1, m[1] ? 2 : { hai: 2, ba: 3, tu: 4, bon: 4, nam: 5 }[m[2]]!);
  });
  const setDiff = (i: string) => { if (diff || used.has(+i)) bad = true; diff = r.q[+i]; used.add(+i); };
  eat(new RegExp(`${L} hon ${W} (?:la )?${nums}`, "g"), (m) => setDiff(m[1]));
  eat(new RegExp(`${W} (?:kem|it hon|ngan hon|thua) ${L} (?:la )?${nums}`, "g"), (m) => setDiff(m[1]));

  let shape: Shape | undefined, kindTri: Parsed["kindTri"] = "";
  for (const [re, sh, tri] of SHAPES) eat(re, () => { if (shape && shape !== sh) bad = true; shape = sh; if (tri) kindTri = tri; });

  s = s.replace(/ {2,}/g, " ");
  const to = String.raw`(?:lan luot )?(?:la |dai |bang |= )?`, and = String.raw` *(?:,|va|;) *`;
  eat(new RegExp(`(?:cac|ba|3) canh ${to}${nums}${and}${nums}${and}${nums}`, "g"), (m) => { put("c1", m[1]); put("c2", m[2]); put("c3", m[3]); });
  eat(new RegExp(`(?:hai|cac) duong cheo ${to}${nums}${and}${nums}`, "g"), (m) => { put("m", m[1]); put("n", m[2]); });
  eat(new RegExp(`hai day ${to}${nums}${and}${nums}`, "g"), (m) => { put("big", m[1]); put("small", m[2]); });
  eat(new RegExp(`(?:hai )?canh goc vuong ${to}${nums}${and}${nums}`, "g"), (m) => { put("leg1", m[1]); put("leg2", m[2]); });
  eat(new RegExp(`(?:chieu )?dai${and}(?:chieu )?rong ${to}${nums}${and}${nums}`, "g"), (m) => { put("L", m[1]); put("W", m[2]); });

  const link = String.raw`(?: (?:cua )?(?:(?:mot|khu|no|hinh|do|ay|manh|vuon|san|dat|tam|bia|to|giay|thua|ruong|khu|nen|phong|mat|ban|cai|vien|gach|be|thung|hop|khoi) )*(?:la|bang|=|:|do duoc)| (?:la|bang|=|:|do duoc)|)`;
  for (const [label, key] of LABELS)
    eat(new RegExp(`(?<=[ ,.;:?])(?:${label})${link} *${nums}(?= |[,.;:?])`, "g"), (m) => put(key as Key, m[1]));
  for (const [label, key] of LABELS)
    eat(new RegExp(`(?<=[ ,.;:?])(?:${label})(?=[ ,.;:?])`, "g"), () => asks.add(key as Ask));

  if (bad || used.size !== r.q.length || !/tinh|tim|hoi|bao nhieu|\?/.test(r.s)) return null;
  if (!onlyWords(s, ALLOWED)) return null;
  // Không nói tên hình nhưng có chiều dài và chiều rộng: hình chữ nhật.
  if (!shape && (given.has("L") || asks.has("L")) && (given.has("W") || asks.has("W") || ratio || diff) && !given.has("h")) shape = "rect";
  // Vật dạng hộp quen thuộc (danh sách kín) và đủ dài, rộng, cao: hình hộp chữ nhật.
  if (!shape && ["L", "W", "h"].every((k) => given.has(k as Key)) && /(?<= )(?:be|thung|hop|phong|ho)(?= )/.test(` ${r.s} `)) shape = "box";
  if (!shape) return null;
  if (litre && (want || asks.size !== 1)) return null;
  return { r, shape, kindTri, given, asks, ratio, diff, want: want as Unit | null, litre };
}

// ---- Đơn vị ---------------------------------------------------------------------------------------------------------
const SQUARE = new Set(["mm", "cm", "dm", "m", "km"]);
type Units = { u: string; sq: string; cu: string };
const units = (u: string): Units => ({ u, sq: SQUARE.has(u) ? `${u}²` : "", cu: SQUARE.has(u) && u !== "km" ? `${u}³` : "" });
const LEN_KEYS: Key[] = ["L", "W", "P", "half", "a", "h", "base", "big", "small", "r", "d", "m", "n", "c1", "c2", "c3", "leg1", "leg2", "H"];

type Ctx = { b: Build; p: Parsed; un: Units; id: Map<Key | "diff", string>; seed: number };
/** Đưa các độ dài về cùng một đơn vị; đổi đơn vị là bước đầu của bài. Không khớp thì null. */
function prepare(p: Parsed): Ctx | null {
  const lens: [Key | "diff", Qty][] = [...p.given].filter(([k]) => LEN_KEYS.includes(k));
  if (p.diff) lens.push(["diff", p.diff]);
  const area = p.given.get("S");
  if (lens.some(([, x]) => x.unit && x.unit.dim !== "len") || (area?.unit && area.unit.dim !== "area")) return null;
  if ([...p.given.values(), ...(p.diff ? [p.diff] : [])].some((x) => cmp(x.v, q(0)) <= 0 || toNumber(x.v) > 100000)) return null;
  const named = lens.filter(([, x]) => x.unit).map(([, x]) => x.unit!);
  if (named.length && named.length !== lens.length) return null;
  let target: Unit | null = [...named].sort((a, c) => a.f - c.f)[0] ?? null;
  // Đơn vị được hỏi: độ dài, hoặc diện tích/thể tích ứng với một độ dài.
  const asked = p.want ? p.want.s.replace(/[²³]$/, "") : null;
  if (asked) {
    const u = readUnit(asked)?.unit;
    const dimOk = p.asks.has("S") || p.asks.has("Sxq") || p.asks.has("Stp") ? "area" : p.asks.has("V") ? "vol3" : "len";
    if (!u || u.dim !== "len" || p.want!.dim !== dimOk || (p.asks.size > 1 && p.asks.has("P"))) return null;
    if (target && u.f > target.f) return null;
    if (target && u.f < target.f) target = u;
    if (!target) return null;
  }
  // Chỉ có diện tích: đơn vị cạnh suy từ đơn vị diện tích.
  if (area?.unit && !lens.length && !p.want) target = readUnit(area.unit.s.replace("²", ""))?.unit ?? null;
  if (area?.unit && (!target || area.unit.s !== `${target.s}²`)) return null;
  if (area && !area.unit && target) return null;
  const b = new Build(), un = units(target?.s ?? ""), id: Ctx["id"] = new Map();
  if ((p.asks.has("S") || p.asks.has("Sxq") || p.asks.has("Stp")) && target && !un.sq) return null;
  if (p.asks.has("V") && target && !un.cu) return null;
  if (p.litre && !["m", "dm", "cm"].includes(un.u)) return null;
  const names: Partial<Record<Key | "diff", string>> = { L: "a", W: "b", P: "p", half: "half", S: "dt", a: "a", h: "h", base: "a", big: "a", small: "bb", r: "r", d: "d", m: "m", n: "n", c1: "a", c2: "b", c3: "c", leg1: "a", leg2: "h", H: "h", diff: "hon" };
  const todo: [string, string, number][] = [];
  for (const [k, x] of lens) {
    const nid = names[k]!;
    const f = x.unit && target ? x.unit.f / target.f : 1;
    if (f === 1) { b.given(nid, x, x.unit?.s); id.set(k, nid); continue; }
    b.given(`${nid}0`, x, x.unit!.s);
    b.calc(`k${nid}`, String(f));
    b.calc(nid, `${nid}0 * k${nid}`, target!.s);
    id.set(k, nid);
    todo.push([nid, x.unit!.s, f]);
  }
  if (area) { b.given("dt", area, un.sq || undefined); id.set("S", "dt"); }
  return { b, p, un, id, seed: p.r.problem.length, ...{ todo } } as Ctx & { todo: typeof todo };
}

/** Các bước đổi đơn vị đặt trước phần còn lại. Cần một hình đã khai báo. */
function convSteps(c: Ctx): void {
  for (const [nid, from, f] of (c as Ctx & { todo: [string, string, number][] }).todo)
    c.b.step("Đổi về cùng đơn vị", `Các số đo phải cùng đơn vị. Con đổi {${nid}0.u} ra ${c.un.u} nhé.`, {
      write: `{${nid}0.u} = ? ${c.un.u}`,
      ask: num(`{${nid}0.u} bằng bao nhiêu ${c.un.u}?`, nid, `1 ${from} gồm mấy ${c.un.u}?`, `1 ${from} = {k${nid}} ${c.un.u}. Con lấy {${nid}0} nhân với số đó.`, [[`${nid}0`, "Số chưa đổi. Đơn vị mới nhỏ hơn nên số phải lớn lên."]]),
      after: { write: `{${nid}0.u} = {${nid}.u}` },
      help: help(`Đổi ra đơn vị nhỏ hơn thì được nhiều đơn vị hơn, nên mình nhân.`, [mini(`Một ${from} bằng {k${nid}} ${c.un.u}.`), mini(`Lấy {${nid}0} nhân {k${nid}}.`)], [mini(`Ví dụ 1 m = 100 cm.`), mini(`Vậy 2 m là 2 × 100 = 200 cm.`, `2 m = 200 cm`)]),
    });
}

// ---- Chữ dùng chung -------------------------------------------------------------------------------------------------
const wU = (un: Units) => (un.u ? ` ${un.u}` : "");
const AREA_AS_P = "Con đang tính diện tích. Chu vi là đi quanh hình, mình cộng các cạnh.";
const P_AS_AREA = "Con đang tính chu vi. Diện tích là phủ kín bên trong hình.";

function whatIs(c: Ctx, board: string, what: "P" | "S"): void {
  const P = what === "P", want = P ? "around" : "inside";
  const dims = Object.keys((c.b.boards.find((x) => x.id === board) as { dims: object }).dims);
  const told = P ? (c.p.given.has("P") ? "chu vi" : c.p.given.has("half") ? "nửa chu vi" : "") : c.p.given.has("S") ? "diện tích" : "";
  const word = P ? "chu vi" : "diện tích";
  c.b.step(P ? "Chu vi là gì?" : "Diện tích là gì?", told ? `Đề cho ${told}. Con chỉ xem ${word} là phần nào?` : `Đề hỏi ${word}. Con thử chỉ xem ${word} nằm ở đâu trên hình.`, {
    board: cue(board, ["outline", "around", "inside", ...dims]),
    ask: tap(P ? "Chạm vào phần là chu vi của hình." : "Chạm vào phần là diện tích của hình.", board, ["around", "inside"], [want],
      P ? "Chu vi là đường con đi khi men theo mép hình." : "Diện tích là cả phần bề mặt bị hình che kín.",
      P ? "Tìm đường viền chạy quanh, không phải phần tô ở giữa." : "Tìm phần tô ở giữa, không phải đường viền."),
    after: { say: P ? "Đúng là đường viền. Chu vi là độ dài một vòng quanh hình." : "Đúng là phần bên trong. Diện tích là độ lớn của phần đó.", board: cue(board, undefined, [want]) },
    help: help(P ? "Con tưởng tượng một chú kiến bò sát mép hình một vòng. Đường kiến bò là chu vi." : "Con tưởng tượng tô màu kín hình. Chỗ được tô là diện tích.",
      [mini("Hình này có đường viền ở ngoài và phần giấy ở giữa."), mini(P ? "Chu vi là độ dài, đo theo đường con đi một vòng." : "Diện tích là độ rộng của mặt, đo phần được che kín."), mini(P ? "Con tìm đường đi một vòng đó." : "Con tìm chỗ sẽ được tô màu.")],
      [mini(P ? "Ví dụ mép bàn: sờ tay một vòng quanh mép là đi theo chu vi." : "Ví dụ mặt bàn: khăn trải kín mặt bàn chính là diện tích.")],
      { say: P ? "Nhìn viền chạy quanh hình này." : "Nhìn phần tô bên trong hình này.", board: cue(board, [want], [want]) }),
  });
}

// ---- Hình chữ nhật và hình vuông ------------------------------------------------------------------------------------
function rectBoards(c: Ctx, grid: boolean): void {
  const { b } = c, a = c.id.get("L") ?? "a", w = c.id.get("W") ?? "b";
  const dim = (id: string) => (b.has(id) && b.nums.some((n) => n.id === id && "value" in n) ? `{${id}.u}` : "chưa biết");
  b.board({ id: "h", kind: "shape", shape: "rectangle", dims: { a, b: w }, alt: `Hình chữ nhật. Chiều dài ${dim(a)}, chiều rộng ${dim(w)}.` });
  b.board({ id: "walk", kind: "bars", rows: [{ id: "ring", label: "Một vòng", segs: [{ id: "g1", size: a, tag: `{${a}}` }, { id: "g2", size: w, tag: `{${w}}` }, { id: "g3", size: a, tag: `{${a}}` }, { id: "g4", size: w, tag: `{${w}}` }] }], braces: [{ id: "one", over: ["g1", "g2"], tag: "nửa vòng" }], alt: "Đường viền được kéo thẳng: dài, rộng, dài, rộng." });
  if (grid) b.board({ id: "rows", kind: "bars", rows: Array.from({ length: toNumber(b.v(w)) }, (_, i) => ({ id: `y${i + 1}`, label: `Hàng ${i + 1}`, segs: [{ id: `o${i + 1}`, size: a, ticks: a }] })), alt: "Các hàng ô vuông xếp chồng lên nhau." });
}
const gridOk = (b: Build, a: string, w: string) => [a, w].every((i) => isInt(b.v(i)) && toNumber(b.v(i)) >= 2 && toNumber(b.v(i)) <= 12);

/** Chu vi khi đã biết hai cạnh a, b. */
function rectP(c: Ctx, a: string, w: string): void {
  const { b, un } = c;
  b.calc("half", `${a} + ${w}`, un.u || undefined);
  b.calc("p", "half * 2", un.u || undefined);
  const [x, y] = examplePair(b, (x, y) => [x + y, (x + y) * 2]);
  b.step("Tìm nửa chu vi", "Đi một vòng thì con qua hai chiều dài và hai chiều rộng. Gộp một dài, một rộng trước.", {
    board: cue("h", ["a", "b", "around"], ["a", "b"]),
    ask: num("Một chiều dài cộng một chiều rộng bằng bao nhiêu?", "half", "Lấy số đo của cạnh dài và cạnh ngắn trên hình.", `Con tính {${a}} + {${w}}.`, [[`${a} * ${w}`, AREA_AS_P]]),
    after: { write: `Nửa chu vi: {${a}} + {${w}} = {half.u}` },
    help: help("Nửa chu vi là đi nửa vòng: hết một cạnh dài rồi một cạnh ngắn.",
      [mini(`Cạnh dài là {${a}.u}.`), mini(`Cạnh ngắn là {${w}.u}. Cộng hai số này.`)],
      [mini(`Ví dụ dài ${x}, rộng ${y}.`), mini("Nửa chu vi là dài cộng rộng.", `${x} + ${y} = ${x + y}`)],
      { say: "Kéo thẳng đường viền ra, nửa vòng là hai đoạn đầu.", board: cue("walk", ["ring", "g1", "g2", "one"], ["one"]) }),
  });
  b.step("Tính chu vi", "Một vòng gồm hai nửa như thế. Con tính cả vòng nhé.", {
    board: cue("walk", ["ring", "g1", "g2", "g3", "g4"]),
    ask: num("Chu vi của hình là bao nhiêu?", "p", "Cả vòng gấp đôi nửa vòng.", "Con lấy {half} nhân 2.", [["half", "Đó mới là nửa vòng. Còn một chiều dài và một chiều rộng nữa."], [`${a} * ${w}`, AREA_AS_P]]),
    after: { write: `Chu vi: ({${a}} + {${w}}) × 2 = {p.u}` },
    help: help("Đi hết vòng là đi nửa vòng hai lần.", [mini("Nửa vòng là {half.u}."), mini("Lấy số đó nhân 2.")],
      [mini(`Ví dụ dài ${x}, rộng ${y}.`), mini("Cộng rồi nhân 2.", `(${x} + ${y}) × 2 = ${(x + y) * 2}`)],
      { say: "Nhìn bốn đoạn của một vòng.", board: cue("walk", ["g1", "g2", "g3", "g4"], ["ring"]) }),
  });
}

/** Diện tích hình chữ nhật khi đã biết hai cạnh. */
function rectS(c: Ctx, a: string, w: string, short = false): void {
  const { b, un } = c, grid = b.boards.some((x) => x.id === "rows"), u = un.u || "đơn vị";
  b.calc("s", `${a} * ${w}`, un.sq || undefined);
  const [x, y] = examplePair(b, (x, y) => [x * y]);
  if (!isInt(b.v(a)) || !isInt(b.v(w))) return rectFormula(c, a, w, short, x, y);
  if (!short) b.step("Chọn cách tính", grid ? `Lát ô vuông cạnh 1 ${u} cho kín. Mỗi hàng {${a}} ô, có {${w}} hàng.` : `Diện tích là số ô vuông cạnh 1 ${u} lát kín hình. Con hình dung từng hàng ô.`, {
    board: cue("h", grid ? ["a", "b", "grid", "row"] : ["a", "b", "inside"], grid ? ["row"] : ["inside"]),
    ask: choice("Muốn biết có tất cả bao nhiêu ô, con làm phép nào?", `{${a}} × {${w}}`,
      [[`{${a}} + {${w}}`, "Cộng chỉ được một hàng và một cột. Mình cần đếm hết mọi hàng."], [`({${a}} + {${w}}) × 2`, "Đó là đi quanh hình, là chu vi."]],
      "Các hàng đều có số ô như nhau.", "Số ô một hàng được lấy nhiều lần, mỗi hàng một lần.", c.seed),
    after: { write: `Diện tích = dài × rộng` },
    help: help("Đếm ô theo hàng: hàng nào cũng như nhau, nên mình nhân.",
      [mini(`Một hàng có {${a}} ô.`), mini(`Có {${w}} hàng như vậy.`), mini("Nhiều nhóm bằng nhau thì nhân.")],
      [mini(`Ví dụ ${y} hàng, mỗi hàng ${x} ô.`), mini("Số ô là tích.", `${x} × ${y} = ${x * y}`)],
      grid ? { say: "Đây là các hàng ô xếp lại.", board: cue("rows", Array.from({ length: toNumber(b.v(w)) }, (_, i) => `y${i + 1}`)) } : { say: "Nhìn cả phần bên trong được lát kín.", board: cue("h", ["inside"], ["inside"]) }),
  });
  b.step("Tính diện tích", "Giờ con nhân chiều dài với chiều rộng nhé.", {
    board: cue("h", ["a", "b", "inside"], ["inside"]),
    ask: num("Diện tích của hình là bao nhiêu?", "s", "Lấy chiều dài nhân chiều rộng.", `Con tính {${a}} × {${w}}.`, [[`(${a} + ${w}) * 2`, P_AS_AREA], [`${a} + ${w}`, "Con vừa cộng. Diện tích là đếm ô theo hàng, mình nhân."]]),
    after: { write: `Diện tích: {${a}} × {${w}} = {s.u}`, board: cue("h", undefined, ["a", "b"]) },
    help: help("Mỗi hàng ô dài bằng chiều dài. Chiều rộng cho biết xếp được mấy hàng như thế.", [mini(`Một hàng: {${a}} ô.`), mini(`Số hàng: {${w}}. Nhân lên.`)],
      [mini(`Ví dụ dài ${x}, rộng ${y}.`), mini("Nhân dài với rộng.", `${x} × ${y} = ${x * y}`)],
      grid ? { say: "Đếm theo từng hàng.", board: cue("rows", ["y1"], ["y1"]) } : { say: "Nhìn một hàng ô dọc theo chiều dài.", board: cue("h", ["row"], ["row"]) }),
  });
}

/** Cạnh là số lẻ: không có "hàng ô" để đếm, giảng bằng công thức. */
function rectFormula(c: Ctx, a: string, w: string, short: boolean, x: number, y: number): void {
  const { b } = c;
  if (!short) b.step("Chọn cách tính", `Cạnh là số lẻ nên mình không đếm từng ô. Con nhớ quy tắc diện tích nhé.`, {
    board: cue("h", ["a", "b", "inside"], ["inside"]),
    ask: choice("Diện tích hình chữ nhật tính thế nào?", "Chiều dài nhân chiều rộng", [["Chiều dài cộng chiều rộng", "Cộng hai cạnh mới được nửa đường viền."], ["Cộng hai cạnh rồi nhân hai", "Đó là chu vi, đi quanh hình."]], "Con đang tìm phần phủ kín, không phải đường viền.", "Quy tắc này đúng cả khi cạnh là số thập phân.", c.seed),
    help: help("Kéo một cạnh dài gấp đôi thì mặt hình cũng rộng gấp đôi. Vì thế hai cạnh được nhân với nhau.", [mini("Một cạnh cho biết hình dài bao nhiêu."), mini("Cạnh kia cho biết dải đó rộng bao nhiêu.")], [mini(`Ví dụ dài ${x}, rộng ${y}.`), mini("Nhân hai cạnh.", `${x} × ${y} = ${x * y}`)]),
  });
  b.step("Tính diện tích", "Con nhân chiều dài với chiều rộng, nhớ đặt dấu phẩy.", {
    board: cue("h", ["a", "b", "inside"], ["a", "b"]),
    ask: num("Diện tích của hình là bao nhiêu?", "s", "Lấy chiều dài nhân chiều rộng.", `Con tính {${a}} × {${w}}.`, [[`(${a} + ${w}) * 2`, P_AS_AREA], [`${a} + ${w}`, "Con vừa cộng. Diện tích thì nhân hai cạnh."]]),
    after: { write: `Diện tích: {${a}} × {${w}} = {s.u}`, board: cue("h", ["inside"], ["inside"]) },
    help: help("Nhân như số tự nhiên trước, rồi đếm chữ số sau dấu phẩy để đặt lại dấu phẩy.", [mini("Bỏ dấu phẩy đi và nhân."), mini("Đếm xem hai số có mấy chữ số sau dấu phẩy.")], [mini("Ví dụ 2,5 nhân 4."), mini("Nhân rồi đặt dấu phẩy.", "2,5 × 4 = 10")]),
  });
}

function solveRect(p: Parsed): SolveResult {
  const c = prepare(p);
  if (!c) return null;
  const { b, un, id } = c;
  const has = (k: Key) => p.given.has(k);
  const asks = p.asks;
  if (asks.size === 0 || [...p.given.keys()].some((k) => !["L", "W", "P", "half", "S"].includes(k))) return null;
  if ([...asks].some((k) => !["P", "S", "L", "W", "half"].includes(k))) return null;
  const rel = p.ratio || p.diff;
  if (p.ratio && p.diff) return null;
  const sides = +has("L") + +has("W"), extra = +has("P") + +has("half") + +has("S");
  if (extra > 1) return null;
  let a = "a", w = "b";
  const uu = un.u || undefined;
  const need = (): SolveResult => ({ ask: { say: has("L") ? "Đề mới có chiều dài. Con cho mình thêm chiều rộng nhé." : has("W") ? "Đề mới có chiều rộng. Con cho mình thêm chiều dài nhé." : "Mình cần thêm số đo của hình. Con chép lại cả đề giúp mình nhé." } });
  const sizeAsk = (say: string): SolveResult => ({ ask: { say } });
  const givenBoth = sides === 2;
  let kind = "", title = "", recap = "";
  if (givenBoth) {
    if (rel || extra || asks.has("L") || asks.has("W")) return null;
    if (cmp(b.v(a), b.v(w)) < 0) return sizeAsk("Chiều rộng đang lớn hơn chiều dài. Con xem lại hai số giúp mình nhé.");
  } else if (sides === 1 && rel && !extra) {
    // Biết một cạnh và quan hệ → tìm cạnh kia.
  } else if (sides === 1 && !rel && extra === 1) {
    // Bài ngược.
  } else if (sides === 0 && rel && (has("P") || has("half"))) {
    // Tổng và hiệu / tỉ.
  } else return (asks.has("P") || asks.has("S")) && sides === 1 && !extra && !rel ? need() : null;

  const knownL = has("L");
  const other = knownL ? w : a;
  if (sides === 1 && rel) {
    if (extra || asks.has(knownL ? "L" : "W")) return null;
  }
  const inverse = sides === 1 && extra === 1;
  if (inverse) {
    const key: Ask = knownL ? "W" : "L";
    if (asks.has(knownL ? "L" : "W")) return null;
    if (has("S") && asks.has("S")) return null;
    if ((has("P") && asks.has("P")) || (has("half") && asks.has("half"))) return null;
    if (!asks.has(key) && !asks.has("S") && !asks.has("P")) return null;
    const k = knownL ? a : w;
    if (!has("S")) {
      const halfV = has("P") ? div(b.v("p"), q(2)) : b.v("half");
      if (cmp(halfV, b.v(k)) <= 0) return sizeAsk("Một cạnh đang dài bằng hoặc hơn nửa chu vi. Con xem lại số trong đề nhé.");
      const o = sub(halfV, b.v(k));
      if (cmp(knownL ? b.v(k) : o, knownL ? o : b.v(k)) < 0) return sizeAsk("Tính ra chiều rộng lại lớn hơn chiều dài. Con xem lại đề giúp mình nhé.");
      if (!tidy(o)) return null;
    } else {
      const o = div(b.v("dt"), b.v(k));
      if (!tidy(o)) return null;
      if (knownL ? cmp(o, b.v(k)) > 0 : cmp(o, b.v(k)) < 0) return sizeAsk("Tính ra chiều rộng lại lớn hơn chiều dài. Con xem lại đề giúp mình nhé.");
    }
  }
  if (givenBoth) {
    rectBoards(c, asks.has("S") && gridOk(b, a, w));
    convSteps(c);
    const both = asks.has("P") || asks.has("half");
    if (both) { whatIs(c, "h", "P"); rectP(c, a, w); if (!asks.has("P") && asks.has("half")) b.steps.pop(); }
    if (asks.has("S")) { if (!both) whatIs(c, "h", "S"); rectS(c, a, w); }
    if (!both && !asks.has("S")) return null;
  } else if (sides === 1 && rel) {
    const k = knownL ? a : w;
    if (p.diff) {
      const o = knownL ? sub(b.v(a), b.v("hon")) : add(b.v(w), b.v("hon"));
      if (cmp(o, q(0)) <= 0) return sizeAsk("Phần hơn kém đang lớn hơn cả chiều dài. Con xem lại đề nhé.");
      b.calc(other, knownL ? `${a} - hon` : `${w} + hon`, uu);
    } else {
      const { p: rp, s: rs } = p.ratio!;
      const o = knownL ? div(mul(b.v(a), q(rp)), q(rs)) : div(mul(b.v(w), q(rs)), q(rp));
      if (!tidy(o)) return null;
      if (p.ratio!.x) b.given("lan", p.ratio!.x);
      b.calc("tu", String(rp)); b.calc("mau", String(rs));
      b.calc(other, knownL ? `${a} * tu / mau` : `${w} * mau / tu`, uu);
    }
    const needS = asks.has("S"), needP = asks.has("P");
    if (!needS && !needP && !asks.has(knownL ? "W" : "L")) return null;
    rectBoards(c, needS && gridOk(b, a, w));
    convSteps(c);
    sideFromRelation(c, k, other, knownL);
    if (needP) rectP(c, a, w);
    if (needS) rectS(c, a, w);
  } else if (inverse) {
    const k = knownL ? a : w, target = knownL ? "Tìm chiều rộng" : "Tìm chiều dài", what = knownL ? "chiều rộng" : "chiều dài";
    rectBoards(c, false);
    if (!has("S")) {
      if (has("P")) b.calc("half", "p / 2", uu);
      b.calc(other, `half - ${k}`, uu);
    } else b.calc(other, `dt / ${k}`, uu);
    convSteps(c);
    const [x, y] = examplePair(b, (x, y) => [x + y, (x + y) * 2, x * y]);
    if (has("P")) {
      whatIs(c, "h", "P");
      b.step("Tìm nửa chu vi", "Chu vi {p.u} là cả một vòng. Nửa vòng gồm một chiều dài và một chiều rộng.", {
        board: cue("h", ["a", "b"]),
        ask: num("Nửa chu vi là bao nhiêu?", "half", "Nửa vòng thì bằng cả vòng chia đôi.", "Con lấy {p} chia 2.", [[`p - ${k}`, "Một vòng có hai cạnh như thế. Con chia 2 trước rồi mới trừ."]]),
        after: { write: "Nửa chu vi: {p} : 2 = {half.u}" },
        help: help("Cả vòng là hai lần dài cộng rộng. Chia 2 thì còn một lần.", [mini("Cả vòng là {p.u}."), mini("Chia đôi số đó.")],
          [mini(`Ví dụ chu vi ${(x + y) * 2}.`), mini("Nửa chu vi là chu vi chia 2.", `${(x + y) * 2} : 2 = ${x + y}`)],
          { say: "Nhìn nửa vòng được ngoặc lại.", board: cue("walk", ["ring", "g1", "g2", "g3", "g4", "one"], ["one"]) }),
      });
    } else if (has("half")) {
      whatIs(c, "h", "P");
    }
    if (!has("S")) {
      b.step(target, `Nửa chu vi gồm cạnh đã biết {${k}.u} và cạnh còn lại.`, {
        board: cue("h", ["a", "b"], [knownL ? "b" : "a"]),
        ask: num(`${what[0].toUpperCase()}${what.slice(1)} là bao nhiêu?`, other, "Bỏ cạnh đã biết ra khỏi nửa chu vi.", `Con lấy {half} trừ {${k}}.`,
          has("P") ? [[`p - ${k}`, "Con quên chia đôi chu vi. Nửa vòng mới chỉ có một cạnh dài, một cạnh rộng."]] : []),
        after: { write: `${what[0].toUpperCase()}${what.slice(1)}: {half} − {${k}} = {${other}.u}` },
        help: help("Hai cạnh gộp lại thành nửa chu vi. Biết một cạnh thì trừ đi là ra cạnh kia.", [mini("Nửa chu vi là {half.u}."), mini(`Đã biết một cạnh {${k}.u}. Trừ đi.`)],
          [mini(`Ví dụ nửa chu vi ${x + y}, một cạnh ${x}.`), mini("Cạnh kia là phần còn lại.", `${x + y} − ${x} = ${y}`)],
          { say: "Nửa vòng gồm hai đoạn.", board: cue("walk", ["g1", "g2", "one"], [knownL ? "g2" : "g1"]) }),
      });
    } else {
      whatIs(c, "h", "S");
      if (!asks.has("S") && !asks.has("P")) b.step("Chọn phép tính", "Con đã biết diện tích và một cạnh, còn thiếu cạnh kia.", {
        board: cue("h", ["a", "b", "inside"]),
        ask: choice("Tìm cạnh chưa biết bằng phép gì?", "Diện tích : cạnh đã biết", [["Diện tích − cạnh đã biết", "Diện tích là phép nhân hai cạnh, muốn làm ngược phải chia."], ["Diện tích × cạnh đã biết", "Nhân thêm thì số to lên mãi, không ra cạnh."]], "Diện tích được tính bằng phép gì?", "Phép làm ngược của phép nhân.", c.seed),
        help: help("Cạnh này nhân cạnh kia ra diện tích, nên đi ngược thì chia.", [mini("Diện tích là dài nhân rộng."), mini("Biết một thừa số, tìm thừa số kia bằng phép chia.")], [mini(`Ví dụ ${x} × ${y} = ${x * y}.`), mini(`Vậy ${x * y} : ${x} = ${y}.`)]),
      });
      b.step(target, `Diện tích {dt.u} là dài nhân rộng. Con đã biết một cạnh.`, {
        board: cue("h", ["a", "b", "inside"], [knownL ? "b" : "a"]),
        ask: num(`${what[0].toUpperCase()}${what.slice(1)} là bao nhiêu?`, other, "Muốn tìm thừa số chưa biết thì làm phép gì?", `Con lấy {dt} chia cho {${k}}.`, [[`dt - ${k}`, "Diện tích là phép nhân, muốn làm ngược phải chia."]]),
        after: { write: `${what[0].toUpperCase()}${what.slice(1)}: {dt} : {${k}} = {${other}.u}` },
        help: help("Diện tích được tạo ra bằng phép nhân hai cạnh. Muốn gỡ ra một cạnh thì làm ngược lại, là chia.", [mini(`Cạnh nhân cạnh ra {dt.u}.`), mini(`Một cạnh là {${k}.u}. Lấy diện tích chia cho nó.`)],
          [mini(`Ví dụ diện tích ${x * y}, một cạnh ${x}.`), mini("Cạnh kia là thương.", `${x * y} : ${x} = ${y}`)],
          { say: "Nhìn một hàng ô dọc theo cạnh.", board: cue("h", ["row"], ["row"]) }),
      });
    }
    if (asks.has("P")) rectP(c, a, w);
    if (asks.has("S") && !has("S")) rectS(c, a, w);
    if (!asks.has("P") && !asks.has("S") && !asks.has(knownL ? "W" : "L")) return null;
  } else {
    const r = relSum(c);
    if (!r) return null;
    if ("ask" in r) return r;
  }
  if (p.ratio?.x && !b.has("lan")) b.given("lan", p.ratio.x);
  const lastAsk = b.steps[b.steps.length - 1]?.ask;
  if (!lastAsk) return null;
  const onlyP = asks.has("P") && !asks.has("S"), onlyS = asks.has("S") && !asks.has("P");
  kind = inverse ? "hcn-tim-canh" : sides === 0 ? "hcn-nua-chu-vi" : rel ? "hcn-quan-he" : onlyP ? "chu-vi-chu-nhat" : onlyS ? "dien-tich-chu-nhat" : "chu-nhat-ca-hai";
  title = onlyP ? "Chu vi hình chữ nhật" : onlyS ? "Diện tích hình chữ nhật" : "Hình chữ nhật";
  recap = inverse ? "Đi ngược lại: từ chu vi lấy nửa rồi trừ, từ diện tích thì chia cho cạnh đã biết."
    : rel ? "Vẽ sơ đồ dài và rộng, tìm từng cạnh rồi mới tính tiếp."
      : onlyP ? "Chu vi hình chữ nhật: cộng dài với rộng, rồi nhân 2."
        : onlyS ? "Diện tích hình chữ nhật: chiều dài nhân chiều rộng, đơn vị vuông." : "Chu vi là đi quanh: cộng rồi nhân 2. Diện tích là phủ kín: dài nhân rộng.";
  return done(c, { kind, title, recap, shapeName: "hình chữ nhật", wants: wantsOf(asks), twin: rectTwin(c, { inverse, sides, knownL }) });
}

function sideFromRelation(c: Ctx, known: string, other: string, knownL: boolean): void {
  const { b, p } = c, what = knownL ? "chiều rộng" : "chiều dài";
  const [x, y] = examplePair(b, (x, y) => [x + y, x - y, x * 3]);
  const rt = p.ratio;
  const expr = p.diff ? (knownL ? `{${known}} − {hon}` : `{${known}} + {hon}`)
    : knownL ? (rt!.p === 1 ? `{${known}} : {mau}` : `{${known}} : {mau} × {tu}`) : rt!.p === 1 ? `{${known}} × {mau}` : `{${known}} : {tu} × {mau}`;
  const say = p.diff ? (knownL ? "Chiều rộng ngắn hơn chiều dài {hon.u}." : "Chiều dài hơn chiều rộng {hon.u}.")
    : rt!.p === 1 ? "Chiều rộng là 1 phần, chiều dài gồm {mau} phần như thế." : "Chiều rộng là {tu} phần, chiều dài là {mau} phần bằng nhau.";
  const segs = (n: number, pre: string) => Array.from({ length: n }, (_, i) => ({ id: `${pre}${i + 1}`, size: "don" }));
  if (p.diff) b.board({ id: "sodo", kind: "bars", rows: [{ id: "rd", label: "Dài", segs: [{ id: "d1", size: "b" }, { id: "d2", size: "hon", tag: "{hon}" }] }, { id: "rr", label: "Rộng", segs: [{ id: "r1", size: "b" }] }], alt: "Sơ đồ: chiều dài bằng chiều rộng thêm một đoạn." });
  else { b.calc("don", `${knownL ? known : other} / mau`); b.board({ id: "sodo", kind: "bars", rows: [{ id: "rd", label: "Dài", segs: segs(rt!.s, "d") }, { id: "rr", label: "Rộng", segs: segs(rt!.p, "r") }], alt: "Sơ đồ đoạn thẳng so chiều dài với chiều rộng." }); }
  const all = p.diff ? ["rd", "rr", "d1", "r1", "d2"] : ["rd", "rr", ...Array.from({ length: rt!.s }, (_, i) => `d${i + 1}`), ...Array.from({ length: rt!.p }, (_, i) => `r${i + 1}`)];
  b.step(knownL ? "Tìm chiều rộng" : "Tìm chiều dài", say, {
    board: cue("sodo", all),
    ask: num(`${what[0].toUpperCase()}${what.slice(1)} là bao nhiêu?`, other, "Nhìn sơ đồ: đoạn nào dài hơn?", `Con tính ${expr}.`,
      p.diff ? [[knownL ? `${known} + hon` : `${known} - hon`, "Con xem lại: cạnh nào dài hơn thì số phải lớn hơn."]] : []),
    after: { write: `${what[0].toUpperCase()}${what.slice(1)}: ${expr} = {${other}.u}` },
    help: help("Vẽ hai đoạn thẳng rồi so: chiều dài luôn là đoạn dài hơn.", [mini(say), mini(`Vậy con tính ${expr}.`)],
      p.diff ? [mini(`Ví dụ dài ${x}, rộng kém ${y}.`), mini("Cạnh ngắn hơn thì trừ.", `${x} − ${y} = ${x - y}`)] : [mini(`Ví dụ rộng ${x}, dài gấp 3.`), mini("Dài là 3 lần rộng.", `${x} × 3 = ${x * 3}`)],
      { say: "Con nhìn hai cạnh trên hình.", board: cue("h", ["a", "b"], [knownL ? "b" : "a"]) }),
  });
}

/** Biết chu vi (hoặc nửa chu vi) và quan hệ dài–rộng. */
function relSum(c: Ctx): { ask: { say: string } } | { ok: true } | null {
  const { b, p, un } = c, uu = un.u || undefined, asks = p.asks;
  const isP = p.given.has("P");
  const half = isP ? div(b.v("p"), q(2)) : b.v("half");
  if (p.diff && cmp(half, b.v("hon")) <= 0) return { ask: { say: "Phần hơn kém đang lớn hơn cả nửa chu vi. Con xem lại đề nhé." } };
  const rt = p.ratio;
  const Wv = p.diff ? div(sub(half, b.v("hon")), q(2)) : div(mul(half, q(rt!.p)), q(rt!.p + rt!.s));
  const Lv = sub(half, Wv);
  if (!tidy(Wv) || !tidy(Lv)) return null;
  if (!(asks.has("S") || asks.has("L") || asks.has("W"))) return null;
  if (isP && asks.has("P")) return null;
  rectBoards(c, false);
  if (isP) b.calc("half", "p / 2", uu);
  if (p.diff) {
    b.calc("hai", "half - hon", uu);
    b.calc("b", "hai / 2", uu);
    b.calc("a", "b + hon", uu);
    b.board({ id: "sodo", kind: "bars", rows: [{ id: "rd", label: "Dài", segs: [{ id: "d1", size: "b" }, { id: "d2", size: "hon", tag: "{hon}" }] }, { id: "rr", label: "Rộng", segs: [{ id: "r1", size: "b" }] }], braces: [{ id: "all", over: ["rd", "rr"], tag: "{half}" }], alt: "Sơ đồ tổng và hiệu của chiều dài và chiều rộng." });
  } else {
    if (rt!.x) b.given("lan", rt!.x);
    b.calc("tu", String(rt!.p)); b.calc("mau", String(rt!.s));
    b.calc("phan", "tu + mau");
    b.calc("don", "half / phan", uu);
    b.calc("b", "don * tu", uu);
    b.calc("a", "don * mau", uu);
    const segs = (n: number, pre: string) => Array.from({ length: n }, (_, i) => ({ id: `${pre}${i + 1}`, size: "don" }));
    b.board({ id: "sodo", kind: "bars", rows: [{ id: "rd", label: "Dài", segs: segs(rt!.s, "d") }, { id: "rr", label: "Rộng", segs: segs(rt!.p, "r") }], braces: [{ id: "all", over: ["rd", "rr"], tag: "{half}" }], alt: "Sơ đồ tổng và tỉ của chiều dài và chiều rộng." });
  }
  convSteps(c);
  if (p.diff && isP) whatIs(c, "h", "P");
  const all = p.diff ? ["rd", "rr", "d1", "r1", "d2", "all"] : ["rd", "rr", "all", ...Array.from({ length: rt!.s }, (_, i) => `d${i + 1}`), ...Array.from({ length: rt!.p }, (_, i) => `r${i + 1}`)];
  const [x, y] = examplePair(b, (x, y) => [x + y, (x + y) * 2, x - y, x * 2]);
  if (isP) b.step("Tìm nửa chu vi", "Chu vi là hai lần dài cộng rộng. Mình tìm tổng một dài một rộng trước.", {
    board: cue("h", ["a", "b", "around"], ["around"]),
    ask: num("Chiều dài cộng chiều rộng bằng bao nhiêu?", "half", "Cả vòng chia làm hai nửa bằng nhau.", "Con lấy {p} chia 2.", [["p", "Đó là cả vòng. Một dài một rộng chỉ là nửa vòng."]]),
    after: { write: "Nửa chu vi: {p} : 2 = {half.u}" },
    help: help("Đi nửa vòng thì gặp đúng một chiều dài và một chiều rộng.", [mini("Cả vòng là {p.u}."), mini("Lấy một nửa.")],
      [mini(`Ví dụ chu vi ${(x + y) * 2}.`), mini("Chia 2 được tổng hai cạnh.", `${(x + y) * 2} : 2 = ${x + y}`)],
      { say: "Nhìn một vòng kéo thẳng.", board: cue("walk", ["ring", "g1", "g2", "g3", "g4", "one"], ["one"]) }),
  });
  if (p.diff) {
    b.step("Bớt phần dài hơn", "Nhìn sơ đồ: bớt đoạn {hon.u} dư ra thì hai đoạn bằng nhau.", {
      board: cue("sodo", all, ["d2"]),
      ask: num("Bớt phần dư rồi, hai đoạn bằng nhau còn lại dài bao nhiêu?", "hai", "Bỏ phần hơn ra khỏi tổng.", "Con lấy {half} trừ {hon}.", [["half + hon", "Mình đang bớt đi, nên trừ."]]),
      after: { write: "{half} − {hon} = {hai.u}" },
      help: help("Cắt bỏ khúc dư thì còn hai khúc giống nhau.", [mini("Tổng là {half.u}."), mini("Khúc dư là {hon.u}. Trừ đi.")],
        [mini(`Ví dụ tổng ${x + y}, hơn ${x - y}.`), mini("Trừ phần hơn.", `${x + y} − ${x - y} = ${2 * y}`)], { say: "Nhìn khúc dư trên sơ đồ.", board: cue("sodo", ["d2"], ["d2"]) }),
    });
    b.step("Tìm chiều rộng", "Hai đoạn còn lại đều bằng chiều rộng.", {
      board: cue("sodo", all, ["rr"]),
      ask: num("Chiều rộng là bao nhiêu?", "b", "Hai đoạn bằng nhau thì chia đôi.", "Con lấy {hai} chia 2.", [["half / 2", "Con phải bớt phần dư trước rồi mới chia đôi."]]),
      after: { write: "Chiều rộng: {hai} : 2 = {b.u}" },
      help: help("Hai phần bằng nhau, mỗi phần là một nửa.", [mini("Hai đoạn gộp lại là {hai.u}."), mini("Chia đều làm 2.")], [mini(`Ví dụ hai đoạn dài ${2 * y}.`), mini("Mỗi đoạn là một nửa.", `${2 * y} : 2 = ${y}`)]),
    });
    b.step("Tìm chiều dài", "Chiều dài bằng chiều rộng thêm phần hơn.", {
      board: cue("sodo", all, ["rd"]),
      ask: num("Chiều dài là bao nhiêu?", "a", "Ghép khúc dư vào đoạn bằng chiều rộng.", "Con lấy {b} cộng {hon}.", [["b - hon", "Chiều dài phải lớn hơn chiều rộng."]]),
      after: { write: "Chiều dài: {b} + {hon} = {a.u}", board: cue("h", ["a", "b"]) },
      help: help("Chiều dài gồm một đoạn bằng chiều rộng và khúc dư.", [mini("Chiều rộng là {b.u}."), mini("Thêm {hon.u}.")], [mini(`Ví dụ rộng ${y}, dài hơn ${x - y}.`), mini("Cộng phần hơn.", `${y} + ${x - y} = ${x}`)]),
    });
  } else {
    b.step("Đếm số phần bằng nhau", rt!.p === 1 ? "Chiều rộng là 1 phần, chiều dài gồm {mau} phần như thế." : "Chiều rộng là {tu} phần, chiều dài là {mau} phần bằng nhau.", {
      board: cue("sodo", all),
      ask: num("Cả dài và rộng gồm mấy phần bằng nhau?", "phan", "Đếm ô ở cả hai hàng trên sơ đồ.", "Con cộng số phần của rộng và của dài.", [["mau", "Đó mới là phần của chiều dài. Còn phần của chiều rộng."]]),
      after: { write: "Tổng số phần: {tu} + {mau} = {phan}" },
      help: help("Mỗi ô trên sơ đồ là một phần. Đếm hết các ô.", [mini("Hàng rộng có {tu} phần."), mini("Hàng dài có {mau} phần.")], [mini("Ví dụ rộng 1 phần, dài 2 phần."), mini("Đếm hết.", "1 + 2 = 3")]),
    });
    b.step("Tìm một phần", "Nửa chu vi {half.u} được chia đều cho các phần.", {
      board: cue("sodo", all, ["all"]),
      ask: num("Một phần dài bao nhiêu?", "don", "Chia đều thì làm phép chia.", "Con lấy {half} chia {phan}.", [["half / mau", "Chia cho tổng số phần, tính cả phần của chiều rộng."]]),
      after: { write: "Một phần: {half} : {phan} = {don.u}" },
      help: help("Tổng chia cho số phần thì ra một phần.", [mini("Tổng là {half.u}."), mini("Có {phan} phần. Chia đều.")], [mini(`Ví dụ tổng ${x * 3}, 3 phần.`), mini("Một phần là thương.", `${x * 3} : 3 = ${x}`)]),
    });
    if (asks.has("W") || asks.has("S")) b.step("Tìm hai cạnh", "Biết một phần rồi thì tìm chiều rộng, chiều dài.", {
      board: cue("sodo", all, ["rr"]),
      ask: num("Chiều rộng là bao nhiêu?", "b", "Chiều rộng gồm mấy phần?", "Con lấy {don} nhân {tu}.", [["don * mau", "Đó là chiều dài. Chiều rộng ít phần hơn."]]),
      after: { write: "Chiều rộng: {don} × {tu} = {b.u}" },
      help: help("Đếm số ô của chiều rộng rồi nhân với độ dài một ô.", [mini("Một phần là {don.u}."), mini("Rộng gồm {tu} phần.")], [mini(`Ví dụ một phần ${x}, rộng 2 phần.`), mini("Nhân lên.", `${x} × 2 = ${x * 2}`)]),
    });
    if (asks.has("L") || asks.has("S")) b.step("Tìm chiều dài", "Chiều dài nhiều phần hơn chiều rộng.", {
      board: cue("sodo", all, ["rd"]),
      ask: num("Chiều dài là bao nhiêu?", "a", "Đếm số phần của chiều dài.", "Con lấy {don} nhân {mau}.", [["don * tu", "Đó là chiều rộng."]]),
      after: { write: "Chiều dài: {don} × {mau} = {a.u}", board: cue("h", ["a", "b"]) },
      help: help("Các ô trên sơ đồ dài bằng nhau. Chiều dài có bao nhiêu ô thì lấy độ dài một ô bấy nhiêu lần.", [mini("Một phần là {don.u}."), mini("Dài gồm {mau} phần.")], [mini(`Ví dụ một phần ${x}, dài 3 phần.`), mini("Nhân lên.", `${x} × 3 = ${x * 3}`)]),
    });
  }
  if (asks.has("S")) rectS(c, "a", "b", true);
  return { ok: true };
}

function solveSquare(p: Parsed): SolveResult {
  if (p.ratio || p.diff) return null;
  const c = prepare(p);
  if (!c) return null;
  const { b, un, id, asks } = { ...c, asks: p.asks }, uu = un.u || undefined;
  const keys = [...p.given.keys()];
  if (keys.length === 1 && keys[0] === "S") return squareFromArea(c);
  if (keys.length !== 1 || !["a", "P"].includes(keys[0])) return null;
  const fromP = keys[0] === "P";
  if (![...asks].every((k) => (fromP ? ["a", "S"] : ["P", "S"]).includes(k)) || !asks.size) return null;
  if (fromP && !tidy(div(b.v("p"), q(4)))) return null;
  if (fromP) { b.calc("a", "p / 4", uu); b.calc("so", "4"); }
  const small = isInt(b.v("a")) && toNumber(b.v("a")) <= 12 && toNumber(b.v("a")) >= 2, whole = isInt(b.v("a"));
  b.board({ id: "h", kind: "shape", shape: "square", dims: { a: "a" }, alt: fromP ? "Hình vuông, cạnh chưa biết." : "Hình vuông, cạnh {a.u}." });
  b.board({ id: "walk", kind: "bars", rows: [{ id: "ring", label: "Một vòng", segs: [1, 2, 3, 4].map((i) => ({ id: `g${i}`, size: "a", tag: "{a}" })) }], alt: "Bốn cạnh bằng nhau kéo thẳng." });
  convSteps(c);
  const [x, y] = examplePair(b, (x) => [x * 4, x * x]);
  void y;
  if (fromP) {
    whatIs(c, "h", "P");
    if (!asks.has("S")) b.step("Đếm số cạnh", "Một vòng hình vuông đi qua các cạnh bằng nhau.", {
      board: cue("walk", ["ring", "g1", "g2", "g3", "g4"]),
      ask: num("Hình vuông có mấy cạnh bằng nhau?", "so", "Đếm các đoạn trên hình kéo thẳng.", "Đếm từng cạnh: trên, dưới, trái, phải."),
      help: help("Hình vuông như viên gạch: cạnh nào cũng dài bằng nhau.", [mini("Đếm cạnh trên và cạnh dưới."), mini("Rồi đếm cạnh trái và cạnh phải.")], [mini("Ví dụ viên gạch vuông ở sàn nhà.")]),
    });
    b.step("Tìm cạnh", "Hình vuông có 4 cạnh bằng nhau. Một vòng là {p.u}.", {
      board: cue("walk", ["ring", "g1", "g2", "g3", "g4"]),
      ask: num("Một cạnh dài bao nhiêu?", "a", "Một vòng chia đều cho mấy cạnh?", "Con lấy {p} chia 4.", [["p / 2", "Hình vuông có 4 cạnh, không phải 2."]]),
      after: { write: "Cạnh: {p} : 4 = {a.u}", board: cue("h", ["a"]) },
      help: help("Bốn cạnh dài như nhau nên chia vòng làm bốn phần bằng nhau.", [mini("Một vòng là {p.u}."), mini("Chia đều cho 4 cạnh.")], [mini(`Ví dụ chu vi ${x * 4}.`), mini("Cạnh là chu vi chia 4.", `${x * 4} : 4 = ${x}`)], { say: "Đây là bốn cạnh bằng nhau.", board: cue("walk", ["g1"], ["g1"]) }),
    });
  }
  if (asks.has("P")) {
    b.calc("cv", "a * 4", uu);
    whatIs(c, "h", "P");
    b.step("Chọn cách tính", "Hình vuông có 4 cạnh, cạnh nào cũng dài {a.u}.", {
      board: cue("walk", ["ring", "g1", "g2", "g3", "g4"]),
      ask: choice("Đi một vòng thì con làm phép nào?", "{a} × 4", [["{a} × {a}", "Đó là phủ kín bên trong, là diện tích."], ["{a} × 2", "Mới có 2 cạnh. Hình vuông có 4 cạnh."]], "Đếm xem một vòng qua mấy cạnh.", "Bốn cạnh bằng nhau, cộng bốn lần.", c.seed),
      help: help("Một vòng là cạnh cộng cạnh cộng cạnh cộng cạnh.", [mini("Đếm số cạnh: 4."), mini("Cạnh dài như nhau nên nhân.")], [mini(`Ví dụ cạnh ${x}.`), mini("Nhân 4.", `${x} × 4 = ${x * 4}`)], { say: "Nhìn đường viền chạy quanh.", board: cue("h", ["around"], ["around"]) }),
    });
    b.step("Tính chu vi", "Giờ con tính một vòng nhé.", {
      board: cue("h", ["a", "around"]),
      ask: num("Chu vi là bao nhiêu?", "cv", "Lấy độ dài một cạnh, tính đủ bốn cạnh.", "Con tính {a} × 4.", [["a * a", AREA_AS_P], ["a * 2", "Con mới tính 2 cạnh."]]),
      after: { write: "Chu vi: {a} × 4 = {cv.u}" },
      help: help("Vì bốn cạnh dài y như nhau, đi một vòng là đi đoạn ấy bốn lần.", [mini("Một cạnh {a.u}."), mini("Bốn cạnh: nhân 4.")], [mini(`Ví dụ cạnh ${x}.`), mini("Chu vi hình vuông đó là:", `${x} × 4 = ${x * 4}`)]),
    });
  }
  if (asks.has("S")) {
    b.calc("s", "a * a", un.sq || undefined);
    if (!asks.has("P")) whatIs(c, "h", "S");
    b.step("Chọn cách tính", small ? "Lát ô vuông đơn vị: mỗi hàng {a} ô, và có {a} hàng." : whole ? "Lát ô vuông cho kín: số ô một hàng bằng số hàng." : "Cạnh là số lẻ nên mình không đếm ô. Con nhớ quy tắc nhé.", {
      board: cue("h", small ? ["a", "grid", "row"] : ["a", "inside"]),
      ask: choice(whole ? "Đếm hết số ô thì con làm phép nào?" : "Diện tích hình vuông tính bằng phép nào?", "{a} × {a}", [["{a} × 4", "Đó là đi quanh hình, là chu vi."], ["{a} + {a}", "Mới đếm một hàng và một cột thôi."]], "Các hàng đều nhau.", "Số ô một hàng nhân với số hàng.", c.seed + 1),
      after: { write: "Diện tích = cạnh × cạnh" },
      help: help("Hình vuông rộng bao nhiêu thì cao bấy nhiêu. Vì thế cạnh được nhân với chính nó.", whole ? [mini("Một hàng có {a} ô."), mini("Cũng có {a} hàng.")] : [mini("Chiều ngang của hình là {a.u}."), mini("Chiều dọc cũng đúng bằng thế.")], [mini(`Ví dụ cạnh ${x}.`), mini("Cạnh nhân cạnh.", `${x} × ${x} = ${x * x}`)]),
    });
    b.step("Tính diện tích", "Con nhân cạnh với cạnh nhé.", {
      board: cue("h", ["a", "inside"], ["inside"]),
      ask: num("Diện tích là bao nhiêu?", "s", "Lấy cạnh nhân chính nó.", "Con tính {a} × {a}.", [["a * 4", P_AS_AREA], ["a * 2", "Cạnh nhân cạnh, không phải cạnh nhân 2."]]),
      after: { write: "Diện tích: {a} × {a} = {s.u}" },
      help: help("Mặt hình trải theo hai chiều, ngang và dọc. Hai chiều ấy dài bằng nhau.", [mini("Chiều ngang là {a.u}."), mini("Chiều dọc là {a.u}. Nhân hai chiều.")], [mini(`Ví dụ cạnh ${x}.`), mini("Cạnh nhân cạnh.", `${x} × ${x} = ${x * x}`)]),
    });
  }
  const only = asks.size === 1 ? [...asks][0] : "";
  return done(c, {
    kind: fromP ? "vuong-tim-canh" : only === "P" ? "chu-vi-vuong" : only === "S" ? "dien-tich-vuong" : "vuong-ca-hai",
    title: only === "P" ? "Chu vi hình vuông" : only === "S" ? "Diện tích hình vuông" : "Hình vuông",
    recap: fromP ? "Cạnh hình vuông bằng chu vi chia 4." : "Hình vuông: chu vi là cạnh nhân 4, diện tích là cạnh nhân cạnh.",
    shapeName: "hình vuông", wants: wantsOf(asks),
    twin: fromP ? `Một hình vuông có chu vi ${fmt(q((Math.floor(toNumber(b.v("a"))) + 3) * 4))}${wU(un)}. Tính ${askWords(asks, "a")} hình vuông đó.`
      : `Tính ${askWords(asks)} hình vuông có cạnh ${fmt(add(b.v("a"), q(3)))}${wU(un)}.`,
  });
}

/** Cạnh từ diện tích: lớp dưới chưa học khai căn, chỉ nhận số là tích của một số với chính nó, cạnh đến 20. */
function squareFromArea(c: Ctx): SolveResult {
  const { b, un, p } = c, asks = p.asks, area = b.v("dt");
  const root = Math.round(Math.sqrt(toNumber(area)));
  if (!asks.size || ![...asks].every((k) => k === "a" || k === "P") || !eq(q(root * root), area) || root < 2 || root > 20) return null;
  b.calc("a", String(root), un.u || undefined);
  b.board({ id: "h", kind: "shape", shape: "square", dims: { a: "a" }, alt: "Hình vuông, cạnh chưa biết." });
  b.board({ id: "walk", kind: "bars", rows: [{ id: "ring", label: "Một vòng", segs: [1, 2, 3, 4].map((i) => ({ id: `g${i}`, size: "a", tag: "{a}" })) }], alt: "Bốn cạnh bằng nhau kéo thẳng." });
  const [x] = examplePair(b, (v) => [v * v, v * 4]);
  whatIs(c, "h", "S");
  b.step("Diện tích từ đâu ra?", "Diện tích {dt.u} được tính từ cạnh của hình vuông.", {
    board: cue("h", ["a", "inside"], ["a"]),
    ask: choice("Diện tích hình vuông bằng gì?", "Cạnh nhân chính nó", [["Cạnh nhân 4", "Đó là đi một vòng quanh hình."], ["Cạnh cộng cạnh", "Cộng hai cạnh mới là một đoạn đường viền."]], "Nghĩ đến các hàng ô vuông.", "Số ô một hàng bằng số hàng.", c.seed),
    after: { write: "Cạnh × cạnh = {dt.u}", board: cue("h", ["inside"], ["inside"]) },
    help: help("Hình vuông có ngang và dọc bằng nhau, nên cùng một số được nhân với nhau.", [mini("Một hàng có số ô bằng độ dài cạnh."), mini("Số hàng cũng bằng thế.")], [mini(`Ví dụ cạnh ${x}.`), mini("Diện tích là:", `${x} × ${x} = ${x * x}`)]),
  });
  b.step("Tìm cạnh", "Con tìm một số nhân với chính nó ra diện tích đề cho.", {
    board: cue("h", ["a"], ["a", "inside"]),
    ask: num("Cạnh hình vuông dài bao nhiêu?", "a", "Thử lần lượt các số trong bảng nhân.", "Trong bảng nhân, tìm phép nhân hai số giống nhau ra {dt}.", [["dt / 4", "Chia bốn là làm với chu vi. Đây là diện tích."], ["dt / 2", "Cạnh nhân cạnh, không phải cạnh nhân hai."]]),
    after: { write: "{a} × {a} = {dt}, nên cạnh là {a.u}", board: cue("h", ["a"], ["a"]) },
    help: help("Thử từng số một: số bé quá thì tích nhỏ hơn diện tích, lớn quá thì vượt.", [mini("Thử một số rồi nhân với chính nó."), mini("So với {dt}, chỉnh lên hoặc xuống.")], [mini(`Ví dụ diện tích ${x * x}.`), mini("Cạnh là:", `${x} × ${x} = ${x * x}`)]),
  });
  if (asks.has("P")) {
    b.calc("cv", "a * 4", un.u || undefined);
    b.step("Tính chu vi", "Biết cạnh rồi, con đi đủ bốn cạnh.", {
      board: cue("walk", ["ring", "g1", "g2", "g3", "g4"]),
      ask: num("Chu vi là bao nhiêu?", "cv", "Bốn cạnh dài bằng nhau.", "Con tính {a} × 4.", [["a * 2", "Mới có hai cạnh."]]),
      after: { write: "Chu vi: {a} × 4 = {cv.u}", board: cue("walk", ["ring"], ["ring"]) },
      help: help("Đi một vòng là qua bốn đoạn dài như nhau.", [mini("Một cạnh {a.u}."), mini("Lấy bốn lần.")], [mini(`Ví dụ cạnh ${x}.`), mini("Chu vi là:", `${x} × 4 = ${x * 4}`)]),
    });
  }
  return done(c, { kind: "vuong-tu-dien-tich", title: "Tìm cạnh hình vuông", shapeName: "hình vuông", wants: wantsOf(asks), recap: "Cạnh hình vuông là số nhân với chính nó ra diện tích.",
    twin: `Một hình vuông có diện tích ${fmt(q((root + 1) ** 2))}${un.sq ? ` ${un.sq}` : ""}. Tính ${askWords(asks, "a")} hình vuông đó.` });
}

// ---- Tam giác, hình thang, bình hành, hình thoi, hình tròn ----------------------------------------------------------
function halfShape(p: Parsed): SolveResult {
  if (p.ratio || p.diff) return null;
  const c = prepare(p);
  if (!c) return null;
  const { b, un } = c, asks = p.asks, keys = [...p.given.keys()].sort().join(",");
  const uu = un.u || undefined;
  if (p.shape === "tri" && asks.size === 1 && asks.has("P")) return triPerimeter(c, keys);
  if (p.given.has("S")) return fromArea(c);
  if (asks.size !== 1 || !asks.has("S")) return null;
  // Đưa mọi hình về: hai số đem nhân, rồi chia 2 hay không.
  let kind: string, title: string, board: Parameters<Build["board"]>[0], dimKeys: [string, string, string], halve = true;
  if (p.shape === "tri") {
    const legs = p.kindTri === "vuong" && keys === "leg1,leg2";
    if (!legs && keys !== "base,h" && keys !== "a,h") return null;
    kind = legs ? "dien-tich-tam-giac-vuong" : "dien-tich-tam-giac"; title = "Diện tích tam giác";
    board = { id: "h", kind: "shape", shape: "triangle", dims: { a: "a", h: "h" }, alt: "Tam giác có đáy {a.u}, chiều cao {h.u}." };
    dimKeys = ["a", "h", "a"];
  } else if (p.shape === "para") {
    if (keys !== "base,h" && keys !== "a,h") return null;
    halve = false; kind = "dien-tich-binh-hanh"; title = "Diện tích hình bình hành";
    board = { id: "h", kind: "shape", shape: "parallelogram", dims: { a: "a", h: "h" }, alt: "Hình bình hành có đáy {a.u}, chiều cao {h.u}." };
    dimKeys = ["a", "h", "a"];
  } else if (p.shape === "trap") {
    if (keys !== "big,h,small") return null;
    if (cmp(b.v("a"), b.v("bb")) <= 0) return { ask: { say: "Đáy lớn phải dài hơn đáy bé. Con xem lại hai số nhé." } };
    kind = "dien-tich-hinh-thang"; title = "Diện tích hình thang";
    b.calc("tong", "a + bb", uu);
    board = { id: "h", kind: "shape", shape: "trapezium", dims: { a: "a", b: "bb", h: "h" }, alt: "Hình thang đáy lớn {a.u}, đáy bé {bb.u}, cao {h.u}." };
    dimKeys = ["tong", "h", "a"];
  } else {
    if (keys !== "m,n") return null;
    kind = "dien-tich-hinh-thoi"; title = "Diện tích hình thoi";
    board = { id: "h", kind: "shape", shape: "rhombus", dims: { m: "m", n: "n" }, alt: "Hình thoi có hai đường chéo {m.u} và {n.u}." };
    dimKeys = ["m", "n", "m"];
  }
  const [f, g] = dimKeys;
  b.calc("tich", `${f} * ${g}`, un.sq || undefined);
  if (halve) b.calc("s", "tich / 2", un.sq || undefined);
  const ans = halve ? "s" : "tich";
  if (!tidy(b.v(ans))) return null;
  b.board(board);
  // Hình chữ nhật/bình hành ghép đôi dưới dạng sơ đồ: hai phần bằng nhau.
  b.board({ id: "hai", kind: "bars", rows: [{ id: "r", label: "Hình ghép", segs: [{ id: "g1", size: "tich", tag: "hình của đề" }, { id: "g2", size: "tich", tag: "phần còn lại", dashed: true }] }], alt: "Hình ghép gồm hai phần bằng nhau." });
  convSteps(c);
  const [x, y] = examplePair(b, (x, y) => [x * y, (x * y) / 2, x + y]);
  const tapH = p.shape !== "rhom";
  whatIs(c, "h", "S");
  if (tapH) {
    b.step(p.shape === "trap" ? "Tìm chiều cao" : "Nhận ra chiều cao", "Chiều cao là đoạn kẻ thẳng góc xuống đáy.", {
      board: cue("h", ["a", "h", "right"]),
      ask: tap("Chạm vào chiều cao của hình.", "h", ["a", "h"], ["h"], "Chiều cao đứng thẳng so với đáy.", "Tìm đoạn có dấu góc vuông ở chân."),
      after: { write: "Chiều cao: {h.u}" },
      help: help("Đáy nằm dưới, chiều cao đứng vuông góc với đáy.", [mini("Đáy dài {a.u}."), mini("Đoạn đứng thẳng là chiều cao.")], [mini("Ví dụ: bức tường đứng vuông góc với mặt sàn.")], { say: "Nhìn đoạn đứng này.", board: cue("h", ["h", "right"], ["h"]) }),
    });
  }
  if (p.shape === "trap") {
    b.step("Cộng hai đáy", "Ghép thêm một hình thang lật ngược. Ta được hình bình hành có đáy dài bằng hai đáy cộng lại.", {
      board: cue("h", ["a", "b", "copy"], ["copy"]),
      ask: num("Đáy của hình ghép dài bao nhiêu?", "tong", "Đáy ghép gồm đáy lớn và đáy bé.", "Con tính {a} + {bb}.", [["a - bb", "Hai đáy nối tiếp nhau nên mình cộng."]]),
      after: { write: "Tổng hai đáy: {a} + {bb} = {tong.u}" },
      help: help("Lật một hình thang rồi đặt cạnh, đáy lớn nối với đáy bé.", [mini("Đáy lớn {a.u}."), mini("Đáy bé {bb.u}. Cộng lại.")], [mini(`Ví dụ hai đáy ${x} và ${y}.`), mini("Đáy ghép là tổng.", `${x} + ${y} = ${x + y}`)]),
    });
  }
  const cutOrCopy = p.shape === "para" ? "Cắt một tam giác ở đầu này, ghép sang đầu kia. Ta được hình chữ nhật dài {a.u}, rộng {h.u}."
    : p.shape === "tri" ? "Ghép thêm một tam giác y hệt. Được hình bình hành đáy {a.u}, cao {h.u}."
      : p.shape === "rhom" ? "Vẽ hình chữ nhật bọc ngoài hình thoi. Hai cạnh của nó bằng hai đường chéo."
        : "Hình bình hành đó tính bằng đáy nhân chiều cao.";
  const prompt = p.shape === "trap" ? "Diện tích hình ghép là bao nhiêu?" : p.shape === "rhom" ? "Diện tích hình chữ nhật bọc ngoài là bao nhiêu?" : p.shape === "tri" ? "Diện tích hình ghép là bao nhiêu?" : "Diện tích hình bình hành là bao nhiêu?";
  b.step(halve ? "Tính hình ghép" : "Cắt rồi ghép lại", cutOrCopy, {
    board: cue("h", p.shape === "para" ? ["a", "h", "cut"] : p.shape === "rhom" ? ["m", "n", "outline"] : ["a", "h", "copy"]),
    ask: num(prompt, "tich", "Lấy đáy nhân chiều cao của hình ghép.".replace("đáy nhân chiều cao của hình ghép", p.shape === "rhom" ? "đường chéo này nhân đường chéo kia" : "đáy nhân chiều cao"), `Con tính {${f}} × {${g}}.`, [[`${f} + ${g}`, "Con vừa cộng. Diện tích là phủ kín nên mình nhân."]]),
    after: { write: halve ? `{${f}} × {${g}} = {tich.u}` : "Diện tích: {a} × {h} = {tich.u}" },
    help: help("Hình ghép đủ to như hình chữ nhật, nên nhân hai số đo vuông góc.", [mini(`Số thứ nhất {${f}.u}.`), mini(`Số thứ hai {${g}.u}. Nhân lại.`)], [mini(`Ví dụ ${x} và ${y}.`), mini("Nhân hai số.", `${x} × ${y} = ${x * y}`)], p.shape === "tri" || p.shape === "trap" ? { say: "Nhìn hai hình giống nhau ghép khít.", board: cue("h", ["copy"], ["copy"]) } : p.shape === "para" ? { say: "Nhìn đường cắt.", board: cue("h", ["cut"], ["cut"]) } : { say: "Nhìn hai đường chéo vuông góc.", board: cue("h", ["m", "n"], ["m", "n"]) }),
  });
  if (halve) {
    const name = p.shape === "tri" ? "Tam giác" : p.shape === "trap" ? "Hình thang" : "Hình thoi";
    b.step("Lấy một nửa", `${name} chỉ chiếm một nửa hình ghép.`, {
      board: cue("hai", ["r", "g1", "g2"], ["g1"]),
      ask: num("Vậy diện tích hình của đề là bao nhiêu?", "s", "Một nửa thì chia mấy?", "Con lấy {tich} chia 2.", [["tich", `Đó là cả hình ghép. ${name} chỉ bằng một nửa, con chia 2 nhé.`]]),
      after: { write: p.shape === "trap" ? "Diện tích: ({a} + {bb}) × {h} : 2 = {s.u}" : `Diện tích: {${f}} × {${g}} : 2 = {s.u}` },
      help: help("Hình ghép gồm hai phần bằng nhau, mình chỉ lấy một.", [mini("Cả hình ghép là {tich.u}."), mini("Lấy một nửa.")], [mini(`Ví dụ hình ghép ${x * y}.`), mini("Chia đôi.", `${x * y} : 2 = ${fmt(q(x * y, 2))}`)], { say: "Nhìn hai nửa bằng nhau.", board: cue("hai", ["g1", "g2"], ["g2"]) }),
    });
  }
  const names = { tri: "tam giác", para: "hình bình hành", trap: "hình thang", rhom: "hình thoi" } as const;
  const sh = p.shape as keyof typeof names;
  const n = (i: string, add_: number) => fmt(add(b.v(i), q(add_)));
  const twin = sh === "trap" ? `Một hình thang có đáy lớn ${n("a", 4)}${wU(un)}, đáy bé ${n("bb", 2)}${wU(un)}, chiều cao ${n("h", 2)}${wU(un)}. Tính diện tích hình thang đó.`
    : sh === "rhom" ? `Một hình thoi có hai đường chéo ${n("m", 2)}${wU(un)} và ${n("n", 4)}${wU(un)}. Tính diện tích hình thoi đó.`
      : p.kindTri === "vuong" && keys === "leg1,leg2" ? `Một tam giác vuông có hai cạnh góc vuông là ${n("a", 2)}${wU(un)} và ${n("h", 2)}${wU(un)}. Tính diện tích tam giác đó.`
        : `Một ${names[sh]} có đáy ${n("a", 4)}${wU(un)} và chiều cao ${n("h", 2)}${wU(un)}. Tính diện tích ${names[sh]} đó.`;
  return done(c, { kind, title, shapeName: names[sh], wants: "Tính diện tích.", twin,
    recap: sh === "para" ? "Diện tích hình bình hành: đáy nhân chiều cao." : sh === "trap" ? "Hình thang: cộng hai đáy, nhân chiều cao, rồi chia 2."
      : sh === "rhom" ? "Hình thoi: nhân hai đường chéo, rồi chia 2." : "Tam giác: đáy nhân chiều cao, rồi chia 2." });
}

/** Biết diện tích, tìm ngược chiều cao hoặc đáy của tam giác, hình bình hành, hình thang. */
function fromArea(c: Ctx): SolveResult {
  const { b, p, un } = c, keys = [...p.given.keys()].sort().join(",");
  const asked = [...p.asks] as string[];
  const trap = p.shape === "trap", halve = p.shape !== "para";
  if (asked.length !== 1 || !["tri", "para", "trap"].includes(p.shape) || (p.kindTri !== "")) return null;
  const wantH = asked[0] === "h" && (trap ? keys === "S,big,small" : keys === "S,base" || keys === "S,a");
  const wantA = asked[0] === "base" && !trap && keys === "S,h";
  if (!wantH && !wantA) return null;
  if (trap && cmp(b.v("a"), b.v("bb")) <= 0) return { ask: { say: "Đáy lớn phải dài hơn đáy bé. Con xem lại hai số nhé." } };
  const uu = un.u || undefined, ans = wantH ? "h" : "a", other = wantH ? (trap ? "tong" : "a") : "h";
  if (trap) b.calc("tong", "a + bb", uu);
  if (halve) b.calc("tich", "dt * 2", un.sq || undefined);
  b.calc(ans, `${halve ? "tich" : "dt"} / ${other}`, uu);
  if (!tidy(b.v(ans))) return null;
  const name = p.shape === "tri" ? "tam giác" : trap ? "hình thang" : "hình bình hành";
  const what = wantH ? "chiều cao" : "đáy", What = wantH ? "Chiều cao" : "Đáy";
  b.board({ id: "h", kind: "shape", shape: p.shape === "tri" ? "triangle" : trap ? "trapezium" : "parallelogram", dims: trap ? { a: "a", b: "bb", h: "h" } : { a: "a", h: "h" }, alt: `Một ${name}, còn một số đo chưa biết.` });
  convSteps(c);
  const [x, y] = examplePair(b, (x, y) => [x * y, x * y * 2, x + y]);
  whatIs(c, "h", "S");
  const rule = trap ? "Tổng hai đáy × chiều cao : 2" : halve ? "Đáy × chiều cao : 2" : "Đáy × chiều cao";
  b.step("Nhớ công thức", `Con nhớ lại cách tính diện tích ${name} đã.`, {
    board: cue("h", trap ? ["a", "b", "h"] : ["a", "h"]),
    ask: choice(`Diện tích ${name} tính thế nào?`, rule, [[halve ? (trap ? "Đáy lớn × đáy bé : 2" : "Đáy × chiều cao") : "Đáy × chiều cao : 2", halve ? "Con thử nhớ lại hình ghép, mỗi hình chỉ chiếm một nửa." : "Cắt ghép hình này ra đúng một hình chữ nhật, không phải chia."], ["(Đáy + chiều cao) × 2", "Đó là cách làm của chu vi hình chữ nhật."]], "Nghĩ đến lúc cắt ghép hình.", "Đáy và chiều cao đi với nhau, rồi xem có chia đôi không.", c.seed),
    help: help(halve ? "Hai hình giống nhau ghép lại mới thành hình bình hành, nên một hình là một nửa." : "Cắt một đầu ghép sang đầu kia thì thành hình chữ nhật.", [mini("Nhìn đáy và chiều cao."), mini(halve ? "Nhân rồi lấy một nửa." : "Chỉ cần nhân.")], [mini("Ví dụ hình chữ nhật cũng nhân hai số đo vuông góc.")]),
  });
  if (trap) b.step("Cộng hai đáy", "Đề cho đủ hai đáy, con gộp lại trước.", {
    board: cue("h", ["a", "b"], ["a", "b"]),
    ask: num("Tổng hai đáy là bao nhiêu?", "tong", "Cộng đáy lớn và đáy bé.", "Con tính {a} + {bb}.", [["a - bb", "Công thức cần tổng hai đáy."]]),
    after: { write: "Tổng hai đáy: {a} + {bb} = {tong.u}" },
    help: help("Lật một hình thang rồi đặt cạnh, đáy lớn nối với đáy bé thành một đáy dài.", [mini("Đáy lớn {a.u}."), mini("Đáy bé {bb.u}. Cộng lại.")], [mini(`Ví dụ hai đáy ${x} và ${y}.`), mini("Cộng.", `${x} + ${y} = ${x + y}`)]),
  });
  if (halve) b.step("Bỏ phép chia đôi", "Diện tích đề cho là sau khi đã chia đôi. Mình đi ngược lại.", {
    board: cue("h", ["inside"], ["inside"]),
    ask: num("Trước khi chia 2 thì số đó là bao nhiêu?", "tich", "Làm ngược phép chia là phép gì?", "Con lấy {dt} nhân 2.", [["dt / 2", "Đang đi ngược, nên gấp đôi chứ không chia tiếp."]]),
    after: { write: "{dt} × 2 = {tich}" },
    help: help("Một nửa của số cần tìm là diện tích, vậy cả số đó gấp hai diện tích.", [mini("Diện tích là {dt.u}."), mini("Gấp đôi lên.")], [mini(`Ví dụ một nửa là ${x} thì cả số là ${x * 2}.`)]),
  });
  const from = halve ? "tich" : "dt";
  b.step(`Tìm ${what}`, wantH ? "Còn một phép nhân, thiếu chiều cao." : "Còn một phép nhân, thiếu đáy.", {
    board: cue("h", [ans], [ans]),
    ask: num(`${What} dài bao nhiêu?`, ans, "Muốn tìm thừa số chưa biết thì làm phép gì?", `Con lấy {${from}} chia cho {${other}}.`, [[`${from} - ${other}`, "Đây là phép nhân, muốn làm ngược phải chia."], ...(halve ? [[`dt / ${other}`, "Con quên gấp đôi diện tích."] as [string, string]] : [])]),
    after: { write: `${What}: {${from}} : {${other}} = {${ans}.u}` },
    help: help(`Số đã biết nhân ${what} ra số kia, nên làm ngược là chia.`, [mini(`Một thừa số là {${other}.u}.`), mini(`Lấy {${from}} chia cho nó.`)], [mini(`Ví dụ ${x} × ${y} = ${x * y}.`), mini(`Vậy ${x * y} : ${x} = ${y}.`)]),
  });
  const n = (i: string) => `${fmt(b.v(i))}${wU(un)}`;
  const na = add(b.v(ans), q(2)), base = trap ? add(b.v("a"), b.v("bb")) : b.v(other);
  const area = fmt(halve ? div(mul(base, na), q(2)) : mul(base, na)) + (un.sq ? ` ${un.sq}` : "");
  const twin = trap ? `Một hình thang có diện tích ${area}, đáy lớn ${n("a")}, đáy bé ${n("bb")}. Tính chiều cao hình thang đó.`
    : `Một ${name} có diện tích ${area}, ${wantH ? "đáy" : "chiều cao"} ${n(other)}. Tính ${what} của hình đó.`;
  return done(c, { kind: `tim-${wantH ? "cao" : "day"}-${p.shape}`, title: `Tìm ${what}`, shapeName: name, wants: `Tính ${what}.`, twin,
    recap: `Tìm ngược: ${halve ? "gấp đôi diện tích rồi chia" : "lấy diện tích chia"} cho số đo đã biết.` });
}

function triPerimeter(c: Ctx, keys: string): SolveResult {
  const { b, p, un } = c, uu = un.u || undefined;
  const equal = p.kindTri === "deu" && keys === "a";
  if (!equal && keys !== "c1,c2,c3") return null;
  if (!equal) {
    const [x, y, z] = ["a", "b", "c"].map((i) => b.v(i));
    if (cmp(add(x, y), z) <= 0 || cmp(add(x, z), y) <= 0 || cmp(add(y, z), x) <= 0) return { ask: { say: "Ba cạnh này không ghép được thành tam giác. Con xem lại các số nhé." } };
  }
  const sides = equal ? ["a", "a", "a"] : ["a", "b", "c"];
  b.board({ id: "walk", kind: "bars", rows: [{ id: "ring", label: "Một vòng", segs: sides.map((s, i) => ({ id: `g${i + 1}`, size: s, tag: `{${s}}` })) }], alt: "Ba cạnh kéo thẳng nối nhau." });
  b.calc("p", equal ? "a * 3" : "a + b + c", uu);
  convSteps(c);
  const [x, y] = examplePair(b, (x, y) => [x + y + x, x * 3]);
  b.step("Chu vi là gì?", "Đề hỏi chu vi của tam giác. Con nhớ chu vi là gì nào?", {
    board: cue("walk", ["ring", "g1", "g2", "g3"]),
    ask: choice("Chu vi của một hình là gì?", "Độ dài một vòng quanh hình", [["Phần bên trong hình", "Phần bên trong là diện tích."], ["Cạnh dài nhất của hình", "Mới có một cạnh, chưa đi hết vòng."]], "Con thử đi men theo mép hình.", "Đi từ một đỉnh, qua hết các cạnh rồi về chỗ cũ.", c.seed + 1),
    help: help("Chú kiến bò men theo mép một vòng. Quãng đường đó là chu vi.", [mini("Kiến đi qua từng cạnh."), mini("Cả quãng đường là chu vi.")], [mini("Ví dụ sờ tay một vòng quanh mép bàn.")]),
  });
  b.step("Chọn cách tính", equal ? "Tam giác đều có ba cạnh bằng nhau." : "Đi một vòng tam giác thì đi qua đủ ba cạnh.", {
    board: cue("walk", ["ring", "g1", "g2", "g3"]),
    ask: choice("Chu vi tam giác tính thế nào?", equal ? "{a} × 3" : "{a} + {b} + {c}", [equal ? ["{a} × 4", "Tam giác chỉ có 3 cạnh."] : ["{a} + {b}", "Còn thiếu một cạnh."], equal ? ["{a} × {a}", "Đó không phải đi quanh hình."] : ["{a} × {b}", "Nhân hai cạnh không phải đi quanh hình."]],
      "Tam giác có mấy cạnh?", "Đi hết vòng là qua đủ mọi cạnh.", c.seed),
    help: help("Đi hết một vòng thì cạnh nào cũng phải đi qua một lần, nên không được bỏ sót.", [mini("Tam giác có 3 cạnh."), mini("Cộng đủ cả ba.")], [mini(`Ví dụ cạnh ${x}, ${y}, ${x}.`), mini("Cộng ba cạnh.", `${x} + ${y} + ${x} = ${x + y + x}`)]),
  });
  b.step("Tính chu vi", "Con tính đủ một vòng nhé.", {
    board: cue("walk", ["g1", "g2", "g3"], ["ring"]),
    ask: num("Chu vi là bao nhiêu?", "p", "Cộng đủ ba cạnh.", equal ? "Con tính {a} × 3." : "Con tính {a} + {b} + {c}.", equal ? [["a * 2", "Mới có hai cạnh."]] : [["a + b", "Còn một cạnh chưa cộng."]]),
    after: { write: equal ? "Chu vi: {a} × 3 = {p.u}" : "Chu vi: {a} + {b} + {c} = {p.u}" },
    help: help("Tưởng tượng gỡ ba cạnh ra và nối thành một đoạn thẳng. Đoạn đó dài bằng cả vòng.", [mini("Cộng {a.u} với cạnh thứ hai."), mini("Rồi cộng cạnh thứ ba.")], [mini(`Ví dụ ba cạnh ${x}.`), mini("Cạnh nhân 3.", `${x} × 3 = ${x * 3}`)], { say: "Ba đoạn nối thành một vòng.", board: cue("walk", ["g1", "g2", "g3"], ["ring"]) }),
  });
  const n = (i: string) => fmt(add(b.v(i), q(2)));
  return done(c, { kind: equal ? "chu-vi-tam-giac-deu" : "chu-vi-tam-giac", title: "Chu vi tam giác", shapeName: "tam giác", wants: "Tính chu vi.",
    recap: "Chu vi tam giác là tổng độ dài ba cạnh.",
    twin: equal ? `Tính chu vi tam giác đều có cạnh ${n("a")}${wU(un)}.` : `Một tam giác có ba cạnh là ${n("a")}${wU(un)}, ${n("b")}${wU(un)} và ${n("c")}${wU(un)}. Tính chu vi tam giác đó.` });
}

function solveCircle(p: Parsed): SolveResult {
  if (p.ratio || p.diff) return null;
  const c = prepare(p);
  if (!c) return null;
  const { b, un } = c, asks = p.asks, keys = [...p.given.keys()].join(",");
  if (!["r", "d"].includes(keys) || !asks.size || ![...asks].every((k) => k === "P" || k === "S")) return null;
  const uu = un.u || undefined, fromR = keys === "r";
  b.constant("pi", "3,14", "3.14");
  if (!fromR) b.calc("r", "d / 2", uu);
  if (!tidy(b.v("r"))) return null;
  if (asks.has("P")) { if (fromR) b.calc("d", "r * 2", uu); b.calc("cv", "d * pi", uu); }
  if (asks.has("S")) { b.calc("rr", "r * r"); b.calc("s", "rr * pi", un.sq || undefined); }
  b.board({ id: "h", kind: "shape", shape: "circle", dims: fromR ? { r: "r" } : { d: "d" }, alt: fromR ? "Hình tròn bán kính {r.u}." : "Hình tròn đường kính {d.u}." });
  convSteps(c);
  const [x] = examplePair(b, (x) => [x * 2, x * x, x * 2 * 3.14, x * x * 3.14]);
  const dec = (v: number) => fmt(q(Math.round(v * 100), 100));
  if (asks.has("P")) {
    whatIs(c, "h", "P");
    if (!fromR) b.step("Chọn cách tính", "Đề cho đường kính của hình tròn.", {
      board: cue("h", ["d", "around"]),
      ask: choice("Chu vi hình tròn tính thế nào?", "{d} × {pi}", [["{d} × {d} × {pi}", "Đường kính nhân hai lần là đang tính phủ kín."], ["{d} + {pi}", "Vòng tròn dài gấp hơn ba lần đường kính, nên nhân."]], "Vòng tròn dài hơn đường kính mấy lần?", "Lấy đường kính nhân với số ba phẩy mười bốn.", c.seed),
      help: help("Vòng quanh dài hơn ba lần đường kính một chút.", [mini("Đường kính là {d.u}."), mini("Số lần là {pi}.")], [mini("Ví dụ đường kính 1 m thì vòng dài hơn 3 m một chút.")]),
    });
    if (fromR) b.step("Tìm đường kính", "Đường kính đi qua tâm, dài bằng hai bán kính.", {
      board: cue("h", ["r", "d"]),
      ask: num("Đường kính dài bao nhiêu?", "d", "Đường kính gồm mấy bán kính?", "Con lấy {r} nhân 2.", [["r / 2", "Đường kính dài hơn bán kính."]]),
      after: { write: "Đường kính: {r} × 2 = {d.u}" },
      help: help("Hai bán kính nối thẳng nhau thành đường kính.", [mini("Bán kính là {r.u}."), mini("Gấp đôi lên.")], [mini(`Ví dụ bán kính ${x}.`), mini("Gấp đôi.", `${x} × 2 = ${x * 2}`)]),
    });
    b.step("Tính chu vi", "Một vòng tròn dài gấp khoảng {pi} lần đường kính.", {
      board: cue("h", ["d", "around"]),
      ask: num("Chu vi hình tròn là bao nhiêu?", "cv", "Lấy đường kính nhân {pi}.", "Con tính {d} × {pi}.", [["r * pi", "Con dùng bán kính. Chu vi dùng đường kính."], ["r * r * pi", AREA_AS_P]]),
      after: { write: "Chu vi: {d} × {pi} = {cv.u}", board: cue("h", undefined, ["around"]) },
      help: help("Quấn sợi dây một vòng quanh hình tròn, dây dài hơn ba lần đường kính một chút.", [mini("Đường kính là {d.u}."), mini("Nhân với {pi}.")], [mini(`Ví dụ đường kính ${x}.`), mini("Nhân 3,14.", `${x} × 3,14 = ${dec(x * 3.14)}`)], { say: "Nhìn viền tròn chạy quanh.", board: cue("h", ["around"], ["around"]) }),
    });
  }
  if (asks.has("S")) {
    whatIs(c, "h", "S");
    if (!fromR) b.step("Tìm bán kính", "Bán kính đi từ tâm ra viền, bằng nửa đường kính.", {
      board: cue("h", ["d", "r"]),
      ask: num("Bán kính dài bao nhiêu?", "r", "Bán kính là mấy phần đường kính?", "Con lấy {d} chia 2.", [["d * 2", "Bán kính ngắn hơn đường kính."]]),
      after: { write: "Bán kính: {d} : 2 = {r.u}" },
      help: help("Đường kính gồm hai bán kính, nên chia đôi.", [mini("Đường kính là {d.u}."), mini("Chia 2.")], [mini(`Ví dụ đường kính ${x * 2}.`), mini("Chia đôi.", `${x * 2} : 2 = ${x}`)]),
    });
    b.step("Hình vuông bán kính", "Con dựng hình vuông có cạnh bằng bán kính. Tính diện tích hình vuông đó trước.", {
      board: cue("h", ["r", "inside", "rsq"], ["rsq"]),
      ask: num("Bán kính nhân bán kính bằng bao nhiêu?", "rr", "Lấy số đo bán kính nhân chính nó.", "Con tính {r} × {r}.", [["r * 2", "Bán kính nhân bán kính, không phải nhân 2."]]),
      after: { write: "{r} × {r} = {rr}" },
      help: help("Vẽ một hình vuông có cạnh bằng bán kính. Hình tròn rộng hơn ba hình vuông như thế một chút, nên trước hết tính hình vuông ấy.", [mini("Bán kính là {r.u}."), mini("Nhân nó với chính nó.")], [mini(`Ví dụ bán kính ${x}.`), mini("Nhân với chính nó.", `${x} × ${x} = ${x * x}`)]),
    });
    b.step("Tính diện tích", "Hình tròn rộng gấp {pi} lần hình vuông ấy.", {
      board: cue("h", ["r", "inside", "rsq"], ["inside"]),
      ask: num("Diện tích hình tròn là bao nhiêu?", "s", "Lấy kết quả vừa tìm nhân {pi}.", "Con tính {rr} × {pi}.", [["r * 2 * pi", P_AS_AREA]]),
      after: { write: "Diện tích: {r} × {r} × {pi} = {s.u}" },
      help: help("Hình vuông cạnh bằng bán kính vừa tính xong. Cả hình tròn chứa được hơn ba hình vuông đó, đúng là 3,14 lần.", [mini("Đã có {rr}."), mini("Nhân với {pi}.")], [mini(`Ví dụ bán kính ${x}.`), mini("Làm đủ.", `${x} × ${x} × 3,14 = ${dec(x * x * 3.14)}`)], { say: "Nhìn phần bên trong hình tròn.", board: cue("h", ["inside"], ["inside"]) }),
    });
  }
  const only = asks.size === 1 ? [...asks][0] : "";
  const k = fromR ? "r" : "d";
  return done(c, { kind: only === "P" ? "chu-vi-hinh-tron" : only === "S" ? "dien-tich-hinh-tron" : "hinh-tron-ca-hai", title: only === "P" ? "Chu vi hình tròn" : only === "S" ? "Diện tích hình tròn" : "Hình tròn",
    shapeName: "hình tròn", wants: wantsOf(asks), recap: only === "P" ? "Chu vi hình tròn: đường kính nhân 3,14." : only === "S" ? "Diện tích hình tròn: bán kính nhân bán kính nhân 3,14." : "Chu vi dùng đường kính, diện tích dùng bán kính, cùng nhân 3,14.",
    twin: `Một hình tròn có ${fromR ? "bán kính" : "đường kính"} ${fmt(add(b.v(k), q(2)))}${wU(un)}. Tính ${askWords(asks)} hình tròn đó.` });
}

// ---- Hình khối ------------------------------------------------------------------------------------------------------
function solveSolid(p: Parsed): SolveResult {
  if (p.ratio || p.diff) return null;
  const c = prepare(p);
  if (!c) return null;
  const { b, un } = c, cube = p.shape === "cube", asks = p.asks, keys = [...p.given.keys()].sort().join(",");
  if (keys !== (cube ? "a" : "L,W,h") || !asks.size || ![...asks].every((k) => ["V", "Sxq", "Stp"].includes(k))) return null;
  const uu = un.u || undefined, sq = un.sq || undefined, cu = un.cu || undefined;
  const d = cube ? { a: "a", b: "a", c: "a" } : { a: "a", b: "b", c: "h" };
  b.board({ id: "h", kind: "solid", shape: cube ? "cube" : "cuboid", dims: cube ? { a: "a" } : { a: "a", b: "b", c: "h" }, alt: cube ? "Hình lập phương cạnh {a.u}." : "Hình hộp chữ nhật dài {a.u}, rộng {b.u}, cao {h.u}." });
  convSteps(c);
  const [x, y] = examplePair(b, (x, y) => [x * y, x * y * 2, x * x, x * x * x, x * x * 6, x * x * 4, (x + y) * 2]);
  const shapeName = cube ? "hình lập phương" : "hình hộp chữ nhật";
  if (asks.size === 1) b.step(cube ? "Nhận ra các cạnh" : "Nhận ra chiều cao", cube ? "Hình lập phương có cạnh nào cũng dài {a.u}." : "Hình hộp có chiều dài, chiều rộng và chiều cao.", {
    board: cue("h", ["outline", "a", "b", "c"]),
    ask: cube ? choice("Mỗi mặt của hình lập phương là hình gì?", "Hình vuông", [["Hình tròn", "Mặt của nó phẳng và có góc."], ["Hình tam giác", "Mỗi mặt có bốn cạnh."]], "Nhìn một mặt có mấy cạnh.", "Bốn cạnh bằng nhau và có góc vuông.", c.seed)
      : tap("Chạm vào chiều cao của hình hộp.", "h", ["a", "b", "c"], ["c"], "Chiều cao là cạnh đứng.", "Tìm cạnh đứng thẳng từ đáy lên."),
    help: help(cube ? "Hình lập phương như viên xúc xắc: 6 mặt vuông bằng nhau." : "Như hộp sữa: đáy nằm dưới, chiều cao đứng lên.", [mini("Nhìn đáy trước."), mini(cube ? "Mỗi mặt đều là hình vuông." : "Cạnh đứng là chiều cao.")], [mini("Ví dụ: hộp đựng đồ ở nhà con.")], { say: "Nhìn các mặt xung quanh.", board: cue("h", ["sides"], ["sides"]) }),
  });
  if (asks.has("V")) volume(c, d, x, y);
  if (asks.has("Sxq") || asks.has("Stp")) {
    if (cube) {
      b.calc("mot", "a * a", sq);
      b.step("Tính một mặt", "Sáu mặt giống nhau. Mình tính một mặt trước.", {
        board: cue("h", ["base", "net"]),
        ask: num("Diện tích một mặt là bao nhiêu?", "mot", "Một mặt là hình vuông.", "Con tính {a} × {a}.", [["a * 4", P_AS_AREA]]),
        after: { write: "Một mặt: {a} × {a} = {mot.u}" },
        help: help("Hộp lập phương có sáu mặt giống hệt nhau. Biết một mặt là suy ra được các mặt kia.", [mini("Cạnh {a.u}."), mini("Cạnh nhân cạnh.")], [mini(`Ví dụ cạnh ${x}.`), mini("Một mặt là:", `${x} × ${x} = ${x * x}`)]),
      });
      for (const [key, idn, faces, name] of [["Sxq", "sxq", 4, "xung quanh"], ["Stp", "stp", 6, "toàn phần"]] as const) {
        if (!asks.has(key)) continue;
        b.calc(idn, `mot * ${faces}`, sq);
        b.step(`Diện tích ${name}`, faces === 4 ? "Xung quanh gồm 4 mặt đứng." : "Toàn phần gồm cả 6 mặt.", {
          board: cue("h", faces === 4 ? ["sides"] : ["net"], faces === 4 ? ["sides"] : ["net"]),
          ask: num(`Diện tích ${name} là bao nhiêu?`, idn, "Đếm số mặt cần tính.", `Con lấy {mot} nhân ${faces}.`, [[`mot * ${faces === 4 ? 6 : 4}`, faces === 4 ? "Xung quanh không tính đáy trên và đáy dưới." : "Toàn phần tính cả đáy trên và đáy dưới."]]),
          after: { write: `Diện tích ${name}: {mot} × ${faces} = {${idn}.u}` },
          help: help("Mỗi mặt như nhau nên nhân với số mặt.", [mini("Một mặt {mot.u}."), mini(`Có ${faces} mặt.`)], [mini(`Ví dụ một mặt ${x * x}.`), mini(`Nhân ${faces}.`, `${x * x} × ${faces} = ${x * x * faces}`)]),
        });
      }
    } else {
      b.calc("day2", "(a + b) * 2", uu);
      b.calc("sxq", "day2 * h", sq);
      b.step("Chu vi đáy", "Trải bốn mặt bên ra, ta được một hình chữ nhật dài bằng chu vi đáy.", {
        board: cue("h", ["base", "a", "b"], ["base"]),
        ask: num("Chu vi đáy là bao nhiêu?", "day2", "Đáy là hình chữ nhật.", "Con tính ({a} + {b}) × 2.", [["a * b", AREA_AS_P]]),
        after: { write: "Chu vi đáy: ({a} + {b}) × 2 = {day2.u}" },
        help: help("Đi một vòng quanh đáy hộp.", [mini("Cộng dài với rộng."), mini("Rồi nhân 2.")], [mini(`Ví dụ đáy ${x} và ${y}.`), mini("Chu vi đáy:", `(${x} + ${y}) × 2 = ${(x + y) * 2}`)]),
      });
      b.step("Diện tích xung quanh", "Hình chữ nhật trải ra đó rộng bằng chiều cao của hộp.", {
        board: cue("h", ["net", "sides", "c"], ["sides"]),
        ask: num("Diện tích xung quanh là bao nhiêu?", "sxq", "Lấy chu vi đáy nhân chiều cao.", "Con tính {day2} × {h}.", [["a * b * h", "Đó là thể tích, không phải diện tích các mặt."]]),
        after: { write: "Diện tích xung quanh: {day2} × {h} = {sxq.u}" },
        help: help("Trải bốn mặt bên thành một dải giấy dài.", [mini("Dải giấy dài {day2.u}."), mini("Rộng {h.u}. Nhân lại.")], [mini(`Ví dụ dải dài ${x * 2}, cao ${y}.`), mini("Nhân.", `${x * 2} × ${y} = ${x * 2 * y}`)], { say: "Nhìn hình khai triển.", board: cue("h", ["net"], ["net"]) }),
      });
      if (asks.has("Stp")) {
        b.calc("hai_day", "a * b * 2", sq);
        b.calc("stp", "sxq + hai_day", sq);
        b.step("Hai mặt đáy", "Toàn phần còn thêm mặt đáy dưới và mặt trên.", {
          board: cue("h", ["base"], ["base"]),
          ask: num("Hai mặt đáy rộng tất cả bao nhiêu?", "hai_day", "Tính một đáy rồi gấp đôi.", "Con tính {a} × {b} × 2.", [["a * b", "Mới một đáy. Hộp có đáy dưới và mặt trên."]]),
          after: { write: "Hai đáy: {a} × {b} × 2 = {hai_day.u}" },
          help: help("Đáy trên và đáy dưới giống hệt nhau.", [mini("Một đáy là dài nhân rộng."), mini("Nhân 2.")], [mini(`Ví dụ đáy ${x} và ${y}.`), mini("Hai đáy:", `${x} × ${y} × 2 = ${x * y * 2}`)]),
        });
        b.step("Diện tích toàn phần", "Gộp xung quanh với hai đáy.", {
          board: cue("h", ["net"], ["net"]),
          ask: num("Diện tích toàn phần là bao nhiêu?", "stp", "Cộng hai phần đã tính.", "Con tính {sxq} + {hai_day}.", [["sxq", "Còn thiếu hai đáy."]]),
          after: { write: "Toàn phần: {sxq} + {hai_day} = {stp.u}" },
          help: help("Muốn bọc kín cả hộp thì ngoài bốn mặt đứng còn phải che cả nắp và đáy.", [mini("Bốn mặt bên: {sxq.u}."), mini("Hai đáy: {hai_day.u}.")], [mini("Ví dụ xung quanh 40, hai đáy 12."), mini("Cộng.", "40 + 12 = 52")]),
        });
      }
    }
  }
  // Chỉ hỏi Sxq của hộp thì hai bước đáy ở trên là đủ.
  const only = asks.size === 1 ? [...asks][0] : "";
  const vn = { V: "thể tích", Sxq: "diện tích xung quanh", Stp: "diện tích toàn phần" } as Record<string, string>;
  const list = [...asks].map((k) => vn[k]).join(", ").replace(/, ([^,]*)$/, " và $1");
  const nx = (i: string, k: number) => `${fmt(add(b.v(i), q(k)))}${wU(un)}`;
  return done(c, { kind: `${cube ? "lap-phuong" : "hop"}-${only.toLowerCase() || "nhieu"}`, title: only === "V" ? (cube ? "Thể tích lập phương" : "Thể tích hình hộp") : cube ? "Hình lập phương" : "Hình hộp chữ nhật",
    shapeName, wants: `Tính ${list}.`,
    recap: only === "V" ? ((cube ? ["a"] : ["a", "b", "h"]).every((i) => isInt(b.v(i))) ? "Thể tích: đếm một lớp ở đáy, rồi nhân với số lớp." : "Thể tích: tính diện tích đáy, rồi nhân với chiều cao.") : "Diện tích các mặt: đếm đủ mặt cần tính rồi cộng lại.",
    twin: cube ? `Tính ${list} của hình lập phương có cạnh ${nx("a", 2)}.` : `Một hình hộp chữ nhật có chiều dài ${nx("a", 3)}, chiều rộng ${nx("b", 2)}, chiều cao ${nx("h", 1)}. Tính ${list} của hình đó.` });
}

/** Thể tích. Cạnh nguyên thì đếm khối; có cạnh lẻ thì đáy (diện tích) nhân chiều cao. */
function volume(c: Ctx, d: { a: string; b: string; c: string }, x: number, y: number): void {
  const { b, un } = c, cube = c.p.shape === "cube", cu = un.cu || undefined;
  const whole = [d.a, d.b, d.c].every((i) => isInt(b.v(i))), one = eq(b.v(d.c), q(1));
  const block = un.u ? `khối cạnh 1 ${un.u}` : "khối nhỏ cạnh 1";
  b.calc("lop", `${d.a} * ${d.b}`, whole ? undefined : un.sq || undefined);
  b.calc("v", `lop * ${d.c}`, cu);
  b.step(whole ? "Đếm một lớp" : "Tính diện tích đáy", whole ? `Mình xếp các ${block} cho đầy hình. Trước hết đếm một lớp sát đáy.` : "Có cạnh là số lẻ nên mình không đếm khối. Trước hết tính diện tích mặt đáy.", {
    board: cue("h", whole ? ["base", "layer"] : ["base", "a", "b"], [whole ? "layer" : "base"]),
    ask: num(whole ? `Một lớp ở đáy có bao nhiêu ${block}?` : "Diện tích mặt đáy là bao nhiêu?", "lop", whole ? "Một lớp giống một hình chữ nhật lát ô." : "Mặt đáy là hình chữ nhật.", `Con tính {${d.a}} × {${d.b}}.`, [[`${d.a} + ${d.b}`, "Đáy là cả một mặt, nên nhân chứ không cộng."]]),
    after: { write: whole ? `Một lớp: {${d.a}} × {${d.b}} = {lop} khối` : `Diện tích đáy: {${d.a}} × {${d.b}} = {lop.u}`, board: cue("h", ["base"], ["base"]) },
    help: whole
      ? help("Đáy rộng theo hai chiều, nên khối cũng xếp thành nhiều hàng bằng nhau.", [mini(`Dọc chiều dài xếp được {${d.a}} khối.`), mini(`Theo chiều rộng được {${d.b}} hàng như thế.`)], [mini(`Ví dụ đáy ${x} và ${y}.`), mini("Một lớp có:", `${x} × ${y} = ${x * y} khối`)])
      : help("Mặt đáy là chỗ hộp đặt xuống bàn. Đo mặt ấy giống đo một hình chữ nhật.", [mini(`Đáy dài {${d.a}.u}.`), mini(`Đáy rộng {${d.b}.u}. Con nhân hai số đó.`)], [mini(`Ví dụ đáy ${x} và ${y}.`), mini("Diện tích đáy:", `${x} × ${y} = ${x * y}`)]),
  });
  b.step("Tính thể tích", !whole ? "Thể tích bằng diện tích đáy nhân chiều cao." : one ? `Hình chỉ cao 1 ${un.u || "đơn vị"}, nên cả hình đúng bằng một lớp đó.` : "Hình cao bao nhiêu thì có bấy nhiêu lớp chồng lên nhau.", {
    board: cue("h", ["c"], ["c"]),
    ask: num("Thể tích là bao nhiêu?", "v", whole ? "Lấy số khối một lớp nhân số lớp." : "Lấy diện tích đáy nhân chiều cao.", `Con tính {lop} × {${d.c}}.`, [["lop", "Đó mới là phần đáy. Còn nhân với chiều cao."], [`lop + ${d.c}`, "Đáy được nâng cao lên, nên nhân chứ không cộng."]]),
    after: { write: cube ? "Thể tích: {a} × {a} × {a} = {v.u}" : "Thể tích: {a} × {b} × {h} = {v.u}", board: cue("h", ["sides"], ["sides"]) },
    help: whole
      ? help("Lớp nào cũng nhiều khối như lớp đáy. Đếm số lớp theo chiều cao là biết hết.", [mini("Một lớp có {lop} khối."), mini(`Chiều cao cho biết có {${d.c}} lớp.`)], [mini(`Ví dụ lớp ${x * y} khối, cao 2 lớp.`), mini("Nhân.", `${x * y} × 2 = ${x * y * 2}`)])
      : help("Hình càng cao thì chứa càng nhiều, cao gấp đôi thì chứa gấp đôi.", [mini("Đáy đã tính là {lop.u}."), mini(`Chiều cao là {${d.c}.u}. Nhân lên.`)], [mini("Ví dụ đáy 6, cao 0,5."), mini("Nhân.", "6 × 0,5 = 3")]),
  });
  // "Chứa được bao nhiêu lít": đổi ra đề-xi-mét khối, mỗi đề-xi-mét khối là một lít.
  if (c.p.litre) {
    const f = un.u === "m" ? 1000 : un.u === "dm" ? 1 : 0.001;
    b.calc("kd", f >= 1 ? String(f) : "1000");
    b.calc("dm3", f >= 1 ? "v * kd" : "v / kd", "dm³");
    b.calc("lit", "dm3", "l");
    if (un.u !== "dm") b.step("Đổi ra đề-xi-mét khối", "Một đề-xi-mét khối đựng vừa đúng một lít. Vậy con đổi ra đề-xi-mét khối trước.", {
      board: cue("h", ["outline"], ["outline"]),
      ask: num("{v.u} bằng bao nhiêu đề-xi-mét khối?", "dm3", "Hai đơn vị thể tích liền nhau gấp kém nhau một nghìn lần.", f >= 1 ? "Đơn vị nhỏ hơn thì số lớn lên, con nhân một nghìn." : "Đơn vị lớn hơn thì số bé đi, con chia một nghìn."),
      after: { write: "{v.u} = {dm3.u}", board: cue("h", ["sides"], ["sides"]) },
      help: help("Khối lớn chứa được rất nhiều khối nhỏ, vì nhỏ đi cả ba chiều.", [mini("Mỗi chiều gấp mười lần."), mini("Ba chiều thì gấp một nghìn lần.")], [mini("Ví dụ 2 m³ là 2000 dm³.")]),
    });
    b.step("Đổi ra lít", "Mỗi đề-xi-mét khối là một lít.", {
      board: cue("h", ["outline", "sides"], ["sides"]),
      ask: num("Hình chứa được bao nhiêu lít?", "lit", "Mỗi đề-xi-mét khối đựng một lít.", "Có bao nhiêu đề-xi-mét khối thì có bấy nhiêu lít."),
      after: { write: "Chứa được {lit.u}" , board: cue("h", ["base"], ["base"]) },
      help: help("Một hộp nhỏ mỗi cạnh mười xăng-ti-mét đựng vừa một chai một lít.", [mini("Một đề-xi-mét khối là một lít."), mini("Đếm số đề-xi-mét khối là xong.")], [mini("Ví dụ 5 dm³ đựng được 5 l.")]),
    });
  }
}

// ---- Góc, trung điểm ------------------------------------------------------------------------------------------------
function solveAngle(problem: string): SolveResult {
  const r = read(problem);
  if (!r || r.q.length !== 1 || r.q[0].unit) return null;
  if (!/^(?:hoi )?(?:mot )?goc (?:co so do )?(?:bang |la )?#0 ?(?:do|°) (?:la|goi la|duoc goi la|thuoc loai) (?:goc )?(?:gi|loai gi|loai nao|goc gi|goc nao) ?[?.]?$/.test(r.s)) return null;
  const v = toNumber(r.q[0].v);
  if (!(v > 0 && v <= 180)) return null;
  const b = new Build(), seed = r.problem.length;
  b.given("deg", r.q[0]);
  b.board({ id: "g", kind: "shape", shape: "angle", dims: { deg: "deg" }, alt: "Một góc {deg} độ, cạnh mở như hai kim." });
  b.calc("vg", "90");
  b.board({ id: "v", kind: "shape", shape: "angle", dims: { deg: "vg" }, alt: "Góc vuông để so." });
  const type = v < 90 ? "nhọn" : v === 90 ? "vuông" : v < 180 ? "tù" : "bẹt";
  const cmpText = v < 90 ? "Bé hơn góc vuông" : v === 90 ? "Bằng góc vuông" : "Lớn hơn góc vuông";
  b.step("Nhớ góc vuông", "Muốn biết loại góc, mình so với góc vuông.", {
    board: cue("g", ["outline", "deg"]),
    ask: choice("Góc vuông bằng bao nhiêu độ?", "90°", [["60°", "Số này bé hơn góc vuông."], ["180°", "Đó là góc bẹt, thẳng như cái thước."]], "Góc ở quyển vở là góc vuông.", "Con nhớ ê ke: góc lớn nhất của ê ke.", seed),
    help: help("Góc vuông là góc ở góc quyển vở.", [mini("Nhìn góc quyển vở."), mini("Số đo của nó là 90°.")], [mini("Góc ở góc bảng cũng là góc vuông.")], { say: "Đây là một góc vuông.", board: cue("v", ["outline", "right", "deg"]) }),
  });
  b.step("So với góc vuông", "Góc này đo được {deg} độ.", {
    board: cue("g", ["deg"], ["deg"]),
    ask: choice("So với góc vuông thì góc này thế nào?", cmpText, ["Bé hơn góc vuông", "Bằng góc vuông", "Lớn hơn góc vuông"].filter((t) => t !== cmpText).map((t) => [t, "Con so số đo với 90 xem."] as [string, string]), "So {deg} với 90.", "Số nào lớn hơn thì góc đó mở rộng hơn.", seed + 1),
    help: help("So hai số đo góc như so hai số thường.", [mini("Góc vuông là 90°."), mini("Góc này là {deg}°.")], [mini("Ví dụ 30 bé hơn 90, nên góc 30° bé hơn góc vuông.")]),
  });
  const kinds = ["nhọn", "vuông", "tù", "bẹt"];
  b.step("Gọi tên góc", "Góc bé hơn vuông là góc nhọn, lớn hơn là tù, thẳng hàng là bẹt.", {
    ask: choice("Vậy đây là góc gì?", `Góc ${type}`, kinds.filter((k) => k !== type).slice(0, 3).map((k) => [`Góc ${k}`, k === "bẹt" ? "Góc bẹt là 180°, hai cạnh thành một đường thẳng." : k === "vuông" ? "Góc vuông đúng bằng 90°." : k === "tù" ? "Góc tù lớn hơn 90° và bé hơn 180°." : "Góc nhọn bé hơn 90°."] as [string, string]), "Nhìn lại góc bé hơn hay lớn hơn góc vuông.", "Nhọn thì bé hơn 90°, tù thì lớn hơn 90°.", seed + 2),
    after: { write: `Góc {deg}° là góc ${type}.`, board: cue("g", ["outline", "deg"], ["outline"]) },
    help: help("Đặt ê ke vào đỉnh góc rồi so hai cạnh.", [mini("Bé hơn 90°: góc nhọn."), mini("Lớn hơn 90°, bé hơn 180°: góc tù.")], [mini("Ví dụ kim đồng hồ lúc 6 giờ thẳng hàng: góc bẹt.")]),
  });
  const next = v < 90 ? v + 90 : v === 90 ? 45 : v === 180 ? 100 : v - 60;
  return { lesson: b.lesson({ kind: "loai-goc", title: "Đây là góc gì?", problem: r.problem, given: ["Góc {deg} độ."], wants: "Góc gì?", recap: "So số đo với 90°: bé hơn là nhọn, lớn hơn là tù, 180° là bẹt.", twin: `Góc ${next} độ là góc gì?` }) };
}

function solveMid(problem: string): SolveResult {
  const r = read(problem);
  if (!r || r.q.length !== 1) return null;
  const x = r.q[0];
  if (x.unit && x.unit.dim !== "len") return null;
  let s = ` ${r.s} `.replace(/ do dai /g, " ");
  let M = "", A = "", B = "";
  s = s.replace(/(?:(?<= )([a-z]) la trung diem (?:cua )?|trung diem ([a-z]) (?:cua )?)(?:doan thang |doan )?([a-z])([a-z])(?=[ .,?])/g, (_a, m1, m2, a, c) => { if (M) M = "!"; else [M, A, B] = [m1 || m2, a, c]; return " "; });
  if (!M || M === "!" || A === B || M === A || M === B) return null;
  let given = "", asked = "";
  s = s.replace(/(?:doan thang |doan )?(?<= |doan |thang )([a-z]{2}) (?:dai |co do dai |bang |la |= )+#0/g, (_a, n) => { given = n; return " "; });
  s = s.replace(/(?:tinh|tim|hoi) (?:doan thang |doan )?([a-z]{2})(?= |[.?])|(?:doan thang |doan )?(?<= |doan |thang )([a-z]{2}) (?:dai )?(?:la )?bao nhieu(?: [a-z]+)?/g, (_a, p1, p2) => { asked = asked ? "!" : (p1 || p2); return " "; });
  if (!given || !asked || asked === "!" || !onlyWords(s, words("cho doan thang biet co mot dai cm m dm mm la va"))) return null;
  const same = (s1: string, a: string, c: string) => s1 === a + c || s1 === c + a;
  const whole = (n: string) => same(n, A, B), halfSeg = (n: string) => same(n, A, M) || same(n, M, B);
  const down = whole(given) && halfSeg(asked);
  if (!down && !(halfSeg(given) && whole(asked))) return null;
  if (cmp(x.v, q(0)) <= 0) return null;
  const U = x.unit?.s, b = new Build();
  const names = (M + A + B).toUpperCase();
  const [m, a, c] = names;
  if (down) { b.given("ab", x, U); if (!tidy(div(x.v, q(2)))) return null; b.calc("am", "ab / 2", U); }
  else { b.given("am", x, U); b.calc("ab", "am * 2", U); }
  b.board({ id: "h", kind: "shape", shape: "segment", dims: { a: "ab" }, names: a + c + m, alt: `Đoạn thẳng ${a}${c} có điểm ${m} ở chính giữa.` });
  b.board({ id: "s", kind: "bars", rows: [{ id: "r", label: a + c, segs: [{ id: "g1", size: "am", tag: a + m }, { id: "g2", size: "am", tag: m + c }] }], alt: "Đoạn thẳng chia thành hai phần bằng nhau." });
  const ex = examplePair(b, (p, z) => [p * 2, z])[0];
  b.step("Trung điểm ở đâu?", `${m} là trung điểm của đoạn ${a}${c}.`, {
    board: cue("h", ["outline", "mid"]),
    ask: choice(`Trung điểm ${m} nằm thế nào?`, "Chính giữa, chia đoạn thành hai phần bằng nhau", [["Ở một đầu đoạn thẳng", "Đầu đoạn thẳng là điểm mút, không phải trung điểm."], ["Ở ngoài đoạn thẳng", "Trung điểm luôn nằm trên đoạn thẳng."]], "Chữ \"trung\" là ở giữa.", "Hai phần hai bên dài như nhau.", r.problem.length),
    help: help("Gập đôi sợi dây, nếp gấp là trung điểm.", [mini(`${m} nằm trên đoạn ${a}${c}.`), mini("Hai bên dài bằng nhau.")], [mini("Ví dụ điểm giữa của thước kẻ.")], { say: "Hai đoạn hai bên bằng nhau.", board: cue("s", ["r", "g1", "g2"]) }),
  });
  b.step("Chia hay gộp?", down ? `Đề cho cả đoạn ${a}${c}, hỏi một nửa.` : `Đề cho một nửa, hỏi cả đoạn ${a}${c}.`, {
    board: cue("s", ["r", "g1", "g2"]),
    ask: choice("Con làm phép gì?", down ? "Chia cho 2" : "Nhân với 2", [[down ? "Nhân với 2" : "Chia cho 2", down ? "Một nửa thì phải ngắn hơn cả đoạn." : "Cả đoạn thì dài hơn một nửa."], ["Trừ đi 2", "Hai phần bằng nhau, không phải bớt 2."]], "So một phần với cả đoạn.", "Cả đoạn gồm hai phần bằng nhau.", r.problem.length + 1),
    help: help("Cả đoạn gồm đúng hai nửa.", [mini("Nhìn sơ đồ hai phần."), mini(down ? "Muốn một phần thì chia đôi." : "Muốn cả hai thì gấp đôi.")], [mini(`Ví dụ cả đoạn ${ex * 2}, một nửa là ${ex}.`)]),
  });
  const ans = down ? "am" : "ab";
  b.step("Tính độ dài", "Con tính nhé.", {
    board: cue("s", ["r"], [down ? "g1" : "r"]),
    ask: num(`Đoạn ${asked.toUpperCase()} dài bao nhiêu?`, ans, down ? "Lấy cả đoạn chia đôi." : "Lấy một nửa nhân hai.", down ? "Con tính {ab} : 2." : "Con tính {am} × 2.", [[down ? "ab * 2" : "am / 2", "Con làm ngược phép tính rồi. Xem lại phần nào dài hơn."]]),
    after: { write: down ? `${asked.toUpperCase()} = {ab} : 2 = {am.u}` : `${asked.toUpperCase()} = {am} × 2 = {ab.u}` },
    help: help("Hai nửa bằng nhau ghép thành cả đoạn.", [mini(down ? "Cả đoạn là {ab.u}." : "Một nửa là {am.u}."), mini(down ? "Chia đều làm hai." : "Lấy hai lần.")], [mini(`Ví dụ đoạn ${ex * 2}.`), mini("Một nửa là:", `${ex * 2} : 2 = ${ex}`)]),
  });
  const nx = fmt(add(x.v, q(down ? 4 : 3))), u = U ? ` ${U}` : "";
  const G = given.toUpperCase(), K = asked.toUpperCase();
  return { lesson: b.lesson({ kind: "trung-diem", title: "Trung điểm đoạn thẳng", problem: r.problem, given: [`${m} là trung điểm ${a}${c}.`, `${G} dài {${down ? "ab" : "am"}.u}.`], wants: `Tính ${K}.`,
    recap: "Trung điểm chia đoạn thẳng thành hai phần bằng nhau.", twin: `${m} là trung điểm của đoạn thẳng ${a}${c}, ${G} = ${nx}${u}. Tính ${K}.` }) };
}

// ---- Ghép bài -------------------------------------------------------------------------------------------------------
const askWords = (asks: Set<string>, extra?: "a"): string => {
  const t: string[] = [];
  if (extra && asks.has("a")) t.push("cạnh của");
  if (asks.has("P")) t.push("chu vi");
  if (asks.has("S")) t.push("diện tích");
  return t.join(" và ");
};
const wantsOf = (asks: Set<string>): Text => {
  const name: Record<string, string> = { P: "chu vi", S: "diện tích", half: "nửa chu vi", L: "chiều dài", W: "chiều rộng", a: "cạnh" };
  return `Tính ${[...asks].map((k) => name[k]).join(" và ")}.`;
};
const LABEL_VN: Partial<Record<Key, string>> = { L: "Chiều dài", W: "Chiều rộng", P: "Chu vi", half: "Nửa chu vi", S: "Diện tích", a: "Cạnh", h: "Chiều cao", base: "Đáy", big: "Đáy lớn", small: "Đáy bé", r: "Bán kính", d: "Đường kính", m: "Đường chéo", n: "Đường chéo", c1: "Cạnh", c2: "Cạnh", c3: "Cạnh", leg1: "Cạnh góc vuông", leg2: "Cạnh góc vuông" };

function done(c: Ctx, o: { kind: string; title: string; recap: string; shapeName: string; wants: string; twin: string }): SolveResult {
  const { b, p } = c;
  const lines: string[] = [];
  // Đề cho kể theo đúng thứ tự trong đề.
  for (const [k] of [...p.given].sort((x, y) => p.r.q.indexOf(x[1]) - p.r.q.indexOf(y[1]))) {
    const n = b.nums.find((x) => x.id === c.id.get(k));
    const src = b.nums.find((x) => x.id === `${c.id.get(k)}0`) ?? n;
    if (src) lines.push(`${LABEL_VN[k] ?? "Số đo"}: {${src.id}.u}`);
  }
  if (p.diff) lines.push("Chiều dài hơn chiều rộng {" + (b.nums.some((x) => x.id === "hon0") ? "hon0" : "hon") + ".u}");
  if (p.ratio) lines.push(p.ratio.p === 1 ? "Dài gấp {mau} lần rộng" : "Rộng bằng {tu}/{mau} dài");
  const given = [o.shapeName[0].toUpperCase() + o.shapeName.slice(1), ...lines].slice(0, 4);
  return { lesson: b.lesson({ kind: o.kind, title: o.title, problem: p.r.problem, given, wants: o.wants, recap: o.recap, twin: o.twin }) };
}

function rectTwin(c: Ctx, o: { inverse: boolean; sides: number; knownL: boolean }): string {
  const { b, p, un } = c, U = wU(un), asks = p.asks;
  const what = wantsOf(asks).slice(5, -1);
  const tail = ` Tính ${what} của hình đó.`;
  const nx = (v: Q, k: number) => fmt(add(v, q(k)));
  if (p.diff) {
    const hon = add(b.v("hon"), q(2));
    if (o.sides === 0) {
      const wv = add(b.v("b"), q(3)), P = mul(add(add(wv, wv), hon), q(2));
      return `Một hình chữ nhật có chu vi ${fmt(P)}${U}, chiều dài hơn chiều rộng ${fmt(hon)}${U}.${tail}`;
    }
    const base = add(o.knownL ? add(b.v("a"), q(5)) : add(b.v("b"), q(2)), q(0));
    return `Một hình chữ nhật có ${o.knownL ? "chiều dài" : "chiều rộng"} ${fmt(base)}${U}, ${o.knownL ? "chiều rộng kém chiều dài" : "chiều dài hơn chiều rộng"} ${fmt(hon)}${U}.${tail}`;
  }
  if (p.ratio) {
    const { p: rp, s: rs } = p.ratio;
    const rel = rp === 1 ? `chiều dài gấp ${rs} lần chiều rộng` : `chiều rộng bằng ${rp}/${rs} chiều dài`;
    const unit = q(Math.min(99, Math.floor(toNumber(b.has("don") ? b.v("don") : q(3)))) + 3);
    if (o.sides === 0) return `Một hình chữ nhật có nửa chu vi ${fmt(mul(unit, q(rp + rs)))}${U}, ${rel}.${tail}`;
    return `Một hình chữ nhật có ${o.knownL ? "chiều dài" : "chiều rộng"} ${fmt(mul(unit, q(o.knownL ? rs : rp)))}${U}, ${rel}.${tail}`;
  }
  const a = add(b.v("a"), q(3)), w = add(b.v("b"), q(2));
  if (o.inverse) {
    const k = o.knownL ? a : w, side = o.knownL ? "chiều dài" : "chiều rộng";
    const known = p.given.has("P") ? `chu vi ${fmt(mul(add(a, w), q(2)))}${U}` : p.given.has("half") ? `nửa chu vi ${fmt(add(a, w))}${U}` : `diện tích ${fmt(mul(a, w))}${un.sq ? ` ${un.sq}` : ""}`;
    return `Một hình chữ nhật có ${known}, ${side} ${fmt(k)}${U}.${tail}`;
  }
  return `Một hình chữ nhật có chiều dài ${nx(b.v("a"), 3)}${U}, chiều rộng ${nx(b.v("b"), 2)}${U}.${tail}`;
}

function solveGeometry(problem: string): SolveResult {
  const angle = solveAngle(problem) ?? solveMid(problem) ?? solveThirdAngle(problem) ?? solveTiling(problem) ?? solveCutout(problem);
  if (angle) return angle;
  const p = parse(problem);
  if (!p || !("shape" in p)) return p as SolveResult;
  switch (p.shape) {
    case "rect": return solveRect(p);
    case "square": return solveSquare(p);
    case "circle": return solveCircle(p);
    case "cube": case "box": return solveSolid(p);
    default: return halfShape(p);
  }
}

export const solvers: Solver[] = [{
  id: "geometry",
  solve(problem) { try { return solveGeometry(problem); } catch { return null; } },
}];

export const samples: { text: string; answer: string; kind: string }[] = [
  { text: "Một mảnh vườn hình chữ nhật có chiều dài 8 m, chiều rộng 5 m. Tính chu vi mảnh vườn đó.", answer: "26", kind: "chu-vi-chu-nhat" },
  { text: "Một cái sân hình chữ nhật dài 25 m, rộng 14 m. Tính diện tích cái sân.", answer: "350", kind: "dien-tich-chu-nhat" },
  { text: "Tính chu vi hình vuông có cạnh 9 cm.", answer: "36", kind: "chu-vi-vuong" },
  { text: "Một hình vuông có chu vi 28 cm. Tính diện tích hình vuông đó.", answer: "49", kind: "vuong-tim-canh" },
  { text: "Một hình chữ nhật có chu vi 30 cm, chiều dài 9 cm. Tính chiều rộng.", answer: "6", kind: "hcn-tim-canh" },
  { text: "Một tam giác có đáy 12 cm và chiều cao 7 cm. Tính diện tích tam giác đó.", answer: "42", kind: "dien-tich-tam-giac" },
  { text: "Một hình thang có đáy lớn 14 cm, đáy bé 10 cm, chiều cao 6 cm. Tính diện tích hình thang đó.", answer: "72", kind: "dien-tich-hinh-thang" },
  { text: "Tính diện tích hình tròn có bán kính 5 cm.", answer: "78,5", kind: "dien-tich-hinh-tron" },
  { text: "Một hình hộp chữ nhật có chiều dài 8 cm, chiều rộng 5 cm, chiều cao 4 cm. Tính thể tích hình đó.", answer: "160", kind: "hop-v" },
  { text: "Góc 120 độ là góc gì?", answer: "Góc tù", kind: "loai-goc" },
];
