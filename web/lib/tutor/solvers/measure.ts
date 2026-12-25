// Bộ giải đo lường (lớp 3–5): đổi đơn vị, so sánh, cộng trừ đại lượng, thời gian, đồng hồ, chuyển động đều, tiền, tỉ lệ bản đồ.
// Mỗi dạng khớp trọn một khuôn câu; lệch khuôn hay thừa số thì trả null.
import { add, cmp, div, fmt, isInt, mul, q, sub, toNumber, type Q } from "../num.ts";
import type { Lesson, SolveResult, Solver } from "../contract.ts";
import { UNITS, fold, onlyWords, read, readUnit, tidy, words, type Qty, type Read, type Unit } from "./c-text.ts";
import { Build, choice, cue, examplePair, help, mini, num } from "./c-lesson.ts";

const lesson = (b: Build, o: Parameters<Build["lesson"]>[0]): { lesson: Lesson } => ({ lesson: b.lesson(o) });

// ---- Đại lượng ghép "3 m 5 cm" --------------------------------------------------------------------------------------
type Group = { parts: Qty[]; dim: Unit["dim"] };
/** "#0 #1": các phần cùng loại, đơn vị giảm dần, từ phần thứ hai phải là số tự nhiên. */
function group(r: Read, ids: string): Group | null {
  const parts = [...ids.matchAll(/#(\d+)/g)].map((m) => r.q[+m[1]]);
  if (!parts.length || parts.some((x) => !x.unit || cmp(x.v, q(0)) < 0)) return null;
  const dim = parts[0].unit!.dim;
  if (parts.some((x, i) => x.unit!.dim !== dim || (i && (x.unit!.f >= parts[i - 1].unit!.f || !isInt(x.v) || cmp(mul(x.v, q(x.unit!.f)), q(parts[i - 1].unit!.f)) >= 0)))) return null;
  return { parts, dim };
}
const small = (g: Group): Unit => g.parts[g.parts.length - 1].unit!;
const total = (g: Group, u: Unit): Q => g.parts.reduce((s, x) => add(s, div(mul(x.v, q(x.unit!.f)), q(u.f))), q(0));
const CONVERTIBLE = new Set(["len", "area", "mass", "cap", "time", "vol3"]);

const LADDER: Record<string, string[]> = { len: ["km", "hm", "dam", "m", "dm", "cm", "mm"], area: ["km²", "hm²", "dam²", "m²", "dm²", "cm²", "mm²"], mass: ["tấn", "tạ", "yến", "kg", "hg", "dag", "g"] };
/** Bảng đơn vị: viết các phần của đại lượng vào đúng cột. */
function unitBoard(b: Build, id: string, lo: Unit, hi: Unit, cells: [Unit, string][]): void {
  const ladder = LADDER[hi.dim];
  const i = ladder?.indexOf(hi.s) ?? -1, j = ladder?.indexOf(lo.s) ?? -1;
  if (i >= 0 && j > i) {
    const cols = ladder.slice(i, j + 1);
    b.board({ id, kind: "places", cols, rows: [{ id: "r", cells: cols.map((c) => cells.find(([u]) => u.s === c)?.[1] ?? "") }], alt: "Bảng đơn vị đo, số viết đúng cột." });
  } else b.board({ id, kind: "table", cols: ["Đại lượng", "Viết là"], rows: [{ id: "r", cells: ["Đề cho", cells.map(([u, t]) => `${t} ${u.s}`).join(" ")] }], alt: "Bảng ghi đại lượng đề cho." });
}
const boardCue = (id: string) => cue(id, ["head", "r"]);
const ladderHint = (u: Unit) => (u.dim === "time" ? "Nhớ lại đồng hồ và lịch." : u.dim === "area" ? "Hình vuông đơn vị lớn chứa rất nhiều hình vuông đơn vị nhỏ." : u.dim === "mass" || u.dim === "len" ? "Đếm xem hai đơn vị cách nhau mấy bậc trên bảng." : "Nhớ lại vạch chia trên chai nước và bình đong.");

/** Bước "1 m bằng bao nhiêu cm". Trả mã hệ số. */
function factorStep(b: Build, big: Unit, lo: Unit, id: string, board: string): string {
  b.calc(id, String(big.f / lo.f), lo.s);
  b.step("Nhớ quan hệ đơn vị", `Đổi giữa ${big.s} và ${lo.s} thì trước hết phải biết một ${big.s} gồm mấy ${lo.s}.`, {
    board: boardCue(board),
    ask: num(`1 ${big.s} bằng bao nhiêu ${lo.s}?`, id, ladderHint(big), big.dim === "time" ? "Kim đồng hồ chạy hết một đơn vị lớn thì qua bao nhiêu đơn vị nhỏ?" : (lo.dim === "len" || lo.dim === "mass") && big.f / lo.f > 10 ? "Mỗi bậc gấp mười lần. Đếm số bậc rồi nhân các lần gấp." : "Đi từng bậc một trên bảng đơn vị, xem mỗi bậc gấp mấy lần."),
    after: { write: `1 ${big.s} = {${id}.u}` },
    help: help("Đơn vị lớn gồm nhiều đơn vị nhỏ ghép lại.", [mini(`Nhìn từ ${big.s} xuống ${lo.s}.`), mini("Mỗi bậc nhỏ đi, số lại lớn lên.")], [mini("Ví dụ 1 tuần gồm 7 ngày, đó là đơn vị lớn chứa đơn vị nhỏ.")]),
  });
  return id;
}

// ---- Đổi đơn vị -----------------------------------------------------------------------------------------------------
function solveConvert(r: Read): SolveResult {
  const m = /^(?:hoi )?(?:(?:doi(?: don vi)?(?: do)?|viet(?: so)?(?: thich hop)?(?: vao (?:cho (?:cham|trong)|o trong))?|dien so(?: thich hop)?(?: vao (?:cho (?:cham|trong)|o trong))?)\s*:?\s*)?((?:#\d+\s*)+)(.*)$/.exec(r.s);
  if (!m) return null;
  let rest = m[2].trim();
  const con = /^(?:=|(?:doi )?(?:ra|sang|thanh)(?: don vi)?|(?:thi )?(?:bang|la|gom|co) (?:bao nhieu|may)|doi (?:ra|sang|thanh) (?:bao nhieu|may)|= bao nhieu)\s*/.exec(rest);
  if (!con) return null;
  rest = rest.slice(con[0].length);
  const targets: Unit[] = [];
  for (;;) {
    rest = rest.replace(targets.length ? /^(?:(?:va|,)\s*)?(?:(?:[.…_?]+|bao nhieu|may)\s*)?/ : /^(?:[.…_?]+|bao nhieu|may)\s*/, "").trim();
    if (!rest) break;
    const u = readUnit(rest);
    if (!u) return null;
    targets.push(u.unit);
    rest = rest.slice(u.len).trim();
  }
  const g = group(r, m[1]);
  if (!g || !targets.length || targets.length > 2 || !CONVERTIBLE.has(g.dim) || targets.some((t) => t.dim !== g.dim)) return null;
  const b = new Build();
  const ids = g.parts.map((x, i) => b.given(`x${i}`, x, x.unit!.s));
  const shownQty = ids.map((i) => `{${i}.u}`).join(" ");
  const cells = g.parts.map((x, i): [Unit, string] => [x.unit!, `{${ids[i]}}`]);
  const hi = g.parts[0].unit!;

  if (targets.length === 2) {
    // "135 phút = ... giờ ... phút": lấy phần nguyên rồi phần dư.
    const [big, lo] = targets;
    if (g.parts.length !== 1 || lo.f >= big.f || hi.f !== lo.f) return null;
    const t = total(g, lo), k = big.f / lo.f;
    if (!isInt(t) || t.n < k) return null;
    const whole = Math.floor(t.n / k), rem = t.n - whole * k;
    if (!rem) return null;
    unitBoard(b, "t", lo, big, cells);
    factorStep(b, big, lo, "k", "t");
    b.calc("nguyen", String(whole), big.s);
    b.calc("nhan", `nguyen * k`, lo.s);
    b.calc("du", `${ids[0]} - nhan`, lo.s);
    b.step("Lấy phần tròn", `Trong {${ids[0]}.u} có bao nhiêu nhóm đủ một ${big.s}?`, {
      board: boardCue("t"),
      ask: num(`Được mấy ${big.s} tròn?`, "nguyen", "Chia thành từng nhóm, mỗi nhóm đủ một đơn vị lớn.", `Con chia {${ids[0]}} cho {k}, lấy phần nguyên.`),
      after: { write: `{${ids[0]}} : {k} được {nguyen}, còn dư` },
      help: help("Gom đủ một nhóm thì đổi thành một đơn vị lớn.", [mini("Một nhóm là {k.u}."), mini("Đếm xem được mấy nhóm.")], [mini("Ví dụ 75 phút."), mini("Đủ một giờ, thừa ít phút.", "75 phút = 1 giờ 15 phút")]),
    });
    b.step("Tìm phần còn lại", "Phần không đủ một nhóm thì giữ đơn vị nhỏ.", {
      board: boardCue("t"),
      ask: num(`Còn dư mấy ${lo.s}?`, "du", "Lấy cả số trừ phần đã gom.", "Con tính {nguyen} × {k} trước, rồi lấy {x0} trừ đi.", []),
      after: { write: `{${ids[0]}.u} = {nguyen} ${big.s} {du} ${lo.s}` },
      help: help("Phần dư là chỗ lẻ sau khi gom đủ nhóm.", [mini("Đã gom được {nguyen} nhóm."), mini("Lấy số ban đầu trừ đi số đã gom.")], [mini("Ví dụ 75 phút đã gom 60 phút."), mini("Phần lẻ:", "75 − 60 = 15")]),
    });
    return lesson(b, { kind: "doi-don-vi-hai-phan", title: "Đổi đơn vị đo", problem: r.problem, given: [`Có ${shownQty}`], wants: `Đổi ra ${big.s} và ${lo.s}.`, recap: "Gom đủ nhóm thì đổi ra đơn vị lớn, phần dư giữ đơn vị nhỏ.", twin: `${fmt(q(t.n + k))} ${lo.s} = ... ${big.s} ... ${lo.s}` });
  }

  const to = targets[0];
  if (g.parts.length === 1 && to.s === hi.s) return null;
  if (g.parts.length > 1 && to.f > small(g).f && to.f !== hi.f) return null;
  const ans = total(g, to);
  if (!tidy(ans)) return null;
  const lo = [to, small(g)].sort((a, c) => a.f - c.f)[0], big = [to, hi].sort((a, c) => c.f - a.f)[0];
  unitBoard(b, "t", lo, big, cells);
  const twinParts = g.parts.map((x, i) => `${fmt(add(x.v, q(i ? 0 : 2)))} ${x.unit!.s}`).join(" ");
  const twin = `${twinParts} = ... ${to.s}`;
  const done = (kind: string, recap: string) => lesson(b, { kind, title: "Đổi đơn vị đo", problem: r.problem, given: [`Có ${shownQty}`], wants: `Đổi ra ${to.s}.`, recap, twin });

  if (g.parts.length === 1) {
    const down = hi.f > to.f;
    const [B, L] = down ? [hi, to] : [to, hi];
    factorStep(b, B, L, "k", "t");
    b.calc("ra", down ? `${ids[0]} * k` : `${ids[0]} / k`, to.s);
    b.step("Nhân hay chia?", down ? `Con đổi từ đơn vị lớn ${hi.s} sang đơn vị nhỏ ${to.s}.` : `Con đổi từ đơn vị nhỏ ${hi.s} sang đơn vị lớn ${to.s}.`, {
      board: boardCue("t"),
      ask: choice("Đổi như vậy thì làm phép gì?", down ? "Nhân" : "Chia", [[down ? "Chia" : "Nhân", down ? "Đơn vị nhỏ hơn thì cần nhiều hơn, số phải lớn lên." : "Đơn vị lớn hơn thì cần ít hơn, số phải bé đi."], ["Cộng", "Mỗi đơn vị lớn đều chứa cùng một số đơn vị nhỏ, nên không chỉ cộng."]], "Đơn vị mới to hơn hay nhỏ hơn?", "Đơn vị càng nhỏ thì số đếm càng lớn.", r.problem.length),
      help: help("Giống đổi tiền: tờ to đổi ra được nhiều tờ nhỏ.", [mini("So hai đơn vị xem cái nào lớn."), mini("Nhỏ hơn thì nhân, lớn hơn thì chia.")], [mini("Ví dụ 2 tuần là 2 nhóm 7 ngày, nên nhân.")]),
    });
    b.step("Đổi số đo", "Giờ con tính ra số mới nhé.", {
      board: boardCue("t"),
      ask: num(`{${ids[0]}.u} bằng bao nhiêu ${to.s}?`, "ra", down ? "Lấy số đo nhân với hệ số vừa tìm." : "Lấy số đo chia cho hệ số vừa tìm.", down ? `Con tính {${ids[0]}} × {k}.` : `Con tính {${ids[0]}} : {k}.`, [[down ? `${ids[0]} / k` : `${ids[0]} * k`, down ? "Con vừa chia. Đổi ra đơn vị nhỏ thì số phải lớn lên." : "Con vừa nhân. Đổi ra đơn vị lớn thì số phải bé đi."]]),
      after: { write: `{${ids[0]}.u} = {ra.u}` },
      help: help(down ? "Mỗi đơn vị lớn đổi ra cùng một số đơn vị nhỏ." : "Cứ đủ một nhóm đơn vị nhỏ thì thành một đơn vị lớn.", [mini(`1 ${B.s} là {k.u}.`), mini(down ? "Lấy số đo nhân lên." : "Lấy số đo chia ra.")], [mini("Ví dụ 3 tuần."), mini("Mỗi tuần 7 ngày.", "3 × 7 = 21")]),
    });
    return done("doi-don-vi", "Đổi ra đơn vị nhỏ thì nhân, đổi ra đơn vị lớn thì chia.");
  }

  // Hai phần trở lên: đổi từng phần lớn rồi cộng.
  if (g.parts.length > 2) return null;
  const big1 = hi, lo1 = small(g);
  if (to.f === big1.f) {
    // "3 m 5 cm = ... m": phần nhỏ thành số lẻ.
    factorStep(b, big1, lo1, "k", "t");
    b.calc("le", `${ids[1]} / k`, big1.s);
    b.calc("ra", `${ids[0]} + le`, big1.s);
    if (!tidy(b.v("le"))) return null;
    b.step("Đổi phần nhỏ", `Phần {${ids[1]}.u} chưa đủ một ${big1.s}.`, {
      board: boardCue("t"),
      ask: num(`{${ids[1]}.u} bằng bao nhiêu ${big1.s}?`, "le", "Nhỏ sang lớn thì làm phép chia.", `Con tính {${ids[1]}} : {k}.`, [[ids[1], "Số này còn đang tính bằng đơn vị nhỏ."]]),
      after: { write: `{${ids[1]}.u} = {le.u}` },
      help: help("Chưa đủ một đơn vị lớn thì viết thành số thập phân.", [mini("Một đơn vị lớn là {k.u}."), mini("Chia phần nhỏ cho số đó.")], [mini("Ví dụ 5 dm."), mini("Đó là nửa mét.", "5 : 10 = 0,5")]),
    });
    b.step("Gộp lại", "Cộng phần nguyên với phần vừa đổi.", {
      board: boardCue("t"),
      ask: num(`Cả đại lượng bằng bao nhiêu ${big1.s}?`, "ra", "Phần lớn giữ nguyên, thêm phần vừa đổi.", `Con tính {${ids[0]}} + {le}.`, [[`${ids[0]} + ${ids[1]}`, "Hai số khác đơn vị thì chưa cộng được."]]),
      after: { write: `${shownQty} = {ra.u}` },
      help: help("Cùng đơn vị rồi thì cộng được.", [mini("Phần lớn là {x0.u}."), mini("Thêm {le.u}.")], [mini("Ví dụ 2 m và 0,5 m."), mini("Gộp lại.", "2 + 0,5 = 2,5")]),
    });
    return done("doi-don-vi-ghep", "Đổi phần nhỏ về đơn vị cần tìm rồi cộng.");
  }
  factorStep(b, big1, lo1, "k", "t");
  b.calc("doi", `${ids[0]} * k`, lo1.s);
  b.calc("gop", `doi + ${ids[1]}`, lo1.s);
  b.step("Đổi phần lớn", `Con đổi {${ids[0]}.u} ra ${lo1.s} trước.`, {
    board: boardCue("t"),
    ask: num(`{${ids[0]}.u} bằng bao nhiêu ${lo1.s}?`, "doi", "Mỗi đơn vị lớn đổi ra cùng một số đơn vị nhỏ.", `Con tính {${ids[0]}} × {k}.`, [[`${ids[0]} + k`, "Phải nhân: có nhiều đơn vị lớn thì lấy nhiều lần."]]),
    after: { write: `{${ids[0]}.u} = {doi.u}` },
    help: help("Đổi phần lớn sang đơn vị nhỏ bằng phép nhân.", [mini(`1 ${big1.s} là {k.u}.`), mini("Lấy số đo nhân lên.")], [mini("Ví dụ 3 tuần."), mini("Mỗi tuần 7 ngày.", "3 × 7 = 21")]),
  });
  if (to.s !== lo1.s) {
    const down2 = to.f < lo1.f;
    if (!down2) return null;
    b.calc("k2", String(lo1.f / to.f));
    b.calc("cuoi", "gop * k2", to.s);
  }
  b.step("Cộng phần còn lại", "Cùng đơn vị rồi thì mình cộng được.", {
    board: boardCue("t"),
    ask: num(`Cộng thêm {${ids[1]}.u} thì được bao nhiêu ${lo1.s}?`, "gop", "Lấy phần vừa đổi cộng phần còn lại.", `Con tính {doi} + {${ids[1]}}.`, [[`${ids[0]} + ${ids[1]}`, "Con cộng khi hai số còn khác đơn vị. Dùng số đã đổi nhé."]]),
    after: { write: `${shownQty} = {gop.u}` },
    help: help("Hai phần cùng đơn vị thì cộng như số thường.", [mini("Phần đã đổi là {doi.u}."), mini("Thêm {x1.u}.")], [mini("Ví dụ 100 cm và 7 cm."), mini("Gộp lại.", "100 + 7 = 107")]),
  });
  if (to.s !== lo1.s) b.step("Đổi ra đơn vị hỏi", `Đề hỏi theo ${to.s}, con đổi thêm một lần.`, {
    board: boardCue("t"),
    ask: num(`{gop.u} bằng bao nhiêu ${to.s}?`, "cuoi", "Sang đơn vị nhỏ hơn thì nhân.", `1 ${lo1.s} = {k2} ${to.s}. Con lấy {gop} nhân số đó.`),
    after: { write: `${shownQty} = {cuoi.u}` },
    help: help("Đổi thêm một bậc nữa như lúc nãy.", [mini("Đang có {gop.u}."), mini("Nhân với {k2}.")], [mini("Ví dụ 2 cm là 20 mm.")]),
  });
  return done("doi-don-vi-ghep", "Đổi hết về một đơn vị rồi mới cộng.");
}

// ---- So sánh, cộng, trừ ---------------------------------------------------------------------------------------------
/** Đổi một đại lượng về đơn vị `u`, thêm bước nếu cần. Trả mã số. */
function toUnit(b: Build, g: Group, u: Unit, tag: string): string {
  const ids = g.parts.map((x, i) => b.given(`${tag}${i}`, x, x.unit!.s));
  if (g.parts.length === 1 && g.parts[0].unit!.f === u.f) return ids[0];
  const terms = g.parts.map((x, i) => {
    if (x.unit!.f === u.f) return ids[i];
    b.calc(`k${tag}${i}`, String(x.unit!.f / u.f));
    return `${ids[i]} * k${tag}${i}`;
  });
  const id = `${tag}v`;
  b.calc(id, terms.join(" + "), u.s);
  const shown = ids.map((i) => `{${i}.u}`).join(" ");
  const expr = g.parts.map((x, i) => (x.unit!.f === u.f ? `{${ids[i]}}` : `{${ids[i]}} × {k${tag}${i}}`)).join(" + ");
  b.step("Đổi về cùng đơn vị", `Con đổi ${shown} ra ${u.s} nhé.`, {
    ask: num(`${shown} bằng bao nhiêu ${u.s}?`, id, `Nhớ xem một đơn vị lớn gồm mấy ${u.s}.`, `Con tính ${expr}.`),
    after: { write: `${shown} = {${id}.u}` },
    help: help("Muốn so hay cộng thì các số phải cùng đơn vị.", [mini(`Đổi từng phần ra ${u.s}.`), mini("Rồi cộng các phần lại.")], [mini("Ví dụ 1 m 7 cm."), mini("Một mét là trăm xăng-ti-mét.", "100 + 7 = 107 cm")]),
  });
  return id;
}

function solveCompare(r: Read): SolveResult {
  const G = "((?:#\\d+ )+)";
  const m = new RegExp(`^(?:so sanh|dien dau(?: thich hop)?(?: >, ?<, ?=| <, ?>, ?=)?(?: vao (?:cho (?:cham|trong)|o trong))?) ?:? ?${G}(?:va|voi|\\.{2,}|…|\\?) ?${G}[.?]?$`).exec(`${r.s.replace(/(#\d+)(?=[.?]?$)/, "$1 ").replace(/ ([.?])$/, "$1")}`);
  if (!m) return null;
  const a = group(r, m[1]), c = group(r, m[2]);
  if (!a || !c || a.dim !== c.dim || !CONVERTIBLE.has(a.dim)) return null;
  const u = [small(a), small(c)].sort((x, y) => x.f - y.f)[0];
  const va = total(a, u), vc = total(c, u);
  if (!tidy(va) || !tidy(vc) || (a.parts.length === 1 && c.parts.length === 1 && a.parts[0].unit!.f === c.parts[0].unit!.f)) return null;
  const b = new Build();
  const hi = a.parts[0].unit!.f >= c.parts[0].unit!.f ? a.parts[0].unit! : c.parts[0].unit!;
  b.step("So sánh cần gì?", "Trước khi so hai số đo, con nhìn đơn vị đã.", {
    ask: choice("Muốn so hai số đo thì con làm gì?", "Đổi về cùng một đơn vị", [["So luôn hai con số", "Đơn vị khác nhau thì con số to chưa chắc đã lớn hơn."], ["Cộng hai số đo lại", "Cộng không cho biết số nào lớn hơn."]], "Một mét với một xăng-ti-mét có bằng nhau không?", "Phải cùng loại đơn vị mới so được con số.", r.problem.length),
    help: help("Số đi với đơn vị to thì đáng giá hơn.", [mini("Nhìn đơn vị của từng số."), mini("Đổi cho giống nhau rồi mới so.")], [mini("Ví dụ 1 m dài hơn 9 cm, dù 9 lớn hơn 1.")]),
  });
  const left = toUnit(b, a, u, "a"), right = toUnit(b, c, u, "c");
  const s = cmp(va, vc), sign = s > 0 ? ">" : s < 0 ? "<" : "=";
  const lt = a.parts.map((_, i) => `{a${i}.u}`).join(" "), rt = c.parts.map((_, i) => `{c${i}.u}`).join(" ");
  b.step("Chọn dấu", `Giờ so {${left}.u} với {${right}.u}.`, {
    ask: choice("Điền dấu nào vào giữa hai số đo?", sign, [">", "<", "="].filter((x) => x !== sign).map((x) => [x, "Con so lại hai số sau khi đã đổi."] as [string, string]), "So hai số cùng đơn vị.", "Đầu nhọn của dấu quay về phía số bé.", r.problem.length + 1),
    after: { write: `${lt} ${sign} ${rt}` },
    help: help("Cùng đơn vị rồi thì so như số tự nhiên.", [mini("Đếm xem số nào nhiều chữ số hơn."), mini("Bằng chữ số thì so từ trái sang.")], [mini("Ví dụ 105 với 150."), mini("Hàng chục nhỏ hơn.", "105 < 150")]),
  });
  const tw = (g: Group) => g.parts.map((x, i) => `${fmt(add(x.v, q(i ? 0 : 2)))} ${x.unit!.s}`).join(" ");
  void hi;
  return lesson(b, { kind: "so-sanh-don-vi", title: "So sánh số đo", problem: r.problem, given: [`Bên trái: ${lt}`, `Bên phải: ${rt}`], wants: "Điền dấu so sánh.", recap: "Đổi về cùng đơn vị rồi mới so.", twin: `So sánh ${tw(a)} và ${tw(c)}` });
}

function solveSum(r: Read): SolveResult {
  const m = /^(?:hoi )?(?:tinh ?:? ?)?((?:#\d+ )+)([+-]) ((?:#\d+ ?)+) ?((?:= ?)?(?:[.…_?]+ ?)?)([a-z²³/ ]*)[.?]?$/.exec(r.s);
  if (!m) return null;
  const a = group(r, m[1]), c = group(r, m[3]);
  if (!a || !c || a.dim !== c.dim || !(CONVERTIBLE.has(a.dim) || a.dim === "money")) return null;
  let u = [small(a), small(c)].sort((x, y) => x.f - y.f)[0], want: Unit | null = null;
  if (m[5].trim()) { const x = readUnit(m[5].trim()); if (!x || x.len !== m[5].trim().length) return null; want = x.unit; }
  if (want && (want.dim !== a.dim || want.f > u.f)) return null;
  if (want) u = want;
  const plus = m[2] === "+", ans = plus ? add(total(a, u), total(c, u)) : sub(total(a, u), total(c, u));
  if (!tidy(ans)) return null;
  if (cmp(ans, q(0)) < 0) return { ask: { say: "Số bị trừ đang bé hơn số trừ. Con xem lại đề giúp mình nhé." } };
  if (a.parts.length === 1 && c.parts.length === 1 && a.parts[0].unit!.f === u.f && c.parts[0].unit!.f === u.f) return null;
  const b = new Build();
  const lt = a.parts.map((_, i) => `{a${i}.u}`).join(" "), rt = c.parts.map((_, i) => `{c${i}.u}`).join(" ");
  b.step("Cần làm gì trước?", "Hai số đo có thể khác đơn vị, con nhìn kĩ nhé.", {
    ask: choice("Trước khi tính, con làm gì?", "Đổi về cùng một đơn vị", [["Tính luôn hai con số", "Khác đơn vị thì tính luôn sẽ sai."], ["Bỏ đơn vị đi", "Bỏ đơn vị thì số không còn đúng nghĩa."]], "Nhìn đơn vị của từng số.", "Cùng đơn vị mới cộng trừ được.", r.problem.length),
    help: help("Như không thể cộng quả táo với hộp táo mà chưa mở hộp.", [mini("Tìm đơn vị nhỏ nhất."), mini("Đổi mọi số về đơn vị đó.")], [mini("Ví dụ 1 m + 7 cm."), mini("Đổi mét trước.", "100 cm + 7 cm = 107 cm")]),
  });
  const x = toUnit(b, a, u, "a"), y = toUnit(b, c, u, "c");
  b.calc("kq", `${x} ${plus ? "+" : "-"} ${y}`, u.s);
  const sign = plus ? "+" : "−";
  b.step(plus ? "Cộng hai số đo" : "Trừ hai số đo", `Giờ hai số đã cùng đơn vị ${u.s}.`, {
    ask: num("Kết quả là bao nhiêu?", "kq", plus ? "Gộp hai số lại." : "Lấy số trước bớt đi số sau.", `Con tính {${x}} ${sign} {${y}}.`, [[`${x} ${plus ? "-" : "+"} ${y}`, "Con xem lại dấu phép tính trong đề."]]),
    after: { write: `${lt} ${sign} ${rt} = {kq.u}` },
    help: help("Cùng đơn vị rồi thì tính như số thường.", [mini(`Số thứ nhất là {${x}.u}.`), mini(`Số thứ hai là {${y}.u}.`)], [mini("Ví dụ 107 cm và 20 cm."), mini("Cộng lại.", "107 + 20 = 127")]),
  });
  const tw = (g: Group, k: number) => g.parts.map((p, i) => `${fmt(add(p.v, q(i ? 0 : k)))} ${p.unit!.s}`).join(" ");
  return lesson(b, { kind: plus ? "cong-don-vi" : "tru-don-vi", title: plus ? "Cộng số đo" : "Trừ số đo", problem: r.problem, given: [`Số thứ nhất: ${lt}`, `Số thứ hai: ${rt}`], wants: `Tính kết quả theo ${u.s}.`, recap: "Đổi về cùng đơn vị rồi mới cộng trừ.", twin: `${tw(a, 3)} ${sign} ${tw(c, 1)} = ... ${u.s}` });
}

// ---- Thời gian ------------------------------------------------------------------------------------------------------
type T = { h: number; m: number; qh: string; qm: string | null; part: string };
/** Tìm các mốc "7 giờ 15 phút", "8h05", "9:30", "9 giờ rưỡi". Trả đề không dấu với #T0, #T1. */
function clockRead(problem: string): { s: string; t: T[] } | null {
  const { f, at } = fold(problem);
  const t: T[] = [];
  let bad = false;
  const s = f.replace(/(?<![\d.,])(\d{1,2}) ?(?:gio|h(?![a-z])|:(?=\d\d(?!\d)))(?: ?(\d{1,2})(?: ?phut|(?![\d]))| ?(ruoi))?( (?:sang|trua|chieu|toi|dem))?/g, (all, h: string, m: string, half: string, part: string, pos: number) => {
    let H = +h; const M = half ? 30 : m === undefined ? 0 : +m;
    const p = (part ?? "").trim();
    if (p === "dem" || H > 24 || M > 59 || (H === 24 && M)) bad = true;
    if ((p === "chieu" || p === "toi" || (p === "trua" && H < 3)) && H < 12) H += 12;
    const orig = (from: number, len: number) => problem.slice(at[from], at[from + len - 1] + 1);
    const mAt = m === undefined ? -1 : pos + all.indexOf(m, h.length);
    t.push({ h: H, m: M, qh: orig(pos, h.length), qm: m === undefined ? null : orig(mAt, m.length), part: p });
    return ` #T${t.length - 1} `;
  });
  return bad ? null : { s: s.replace(/\s+/g, " ").trim(), t };
}
const clockText = (t: T) => `${t.h} giờ${t.m ? ` ${t.m} phút` : ""}`;
const ACTIVITY = words(`hoi tinh thoi gian be em ban nam lan an minh mai hoa di hoc lam bai tap o truong nha choi da bong tu dan doc sach xem phim ngu boi ve tranh tuoi cay nau com quet don the duc buoi chuyen xe tau bay khoi hanh luc den toi ket thuc bat dau va trong cua mot lop tiet me bo anh chi het mat dien ra keo dai la thi do da duoc can phai viec cong tan hoc vao keo dai`);

function solveElapsed(problem: string): SolveResult {
  const c = clockRead(problem);
  if (!c || c.t.length !== 2 || /\d/.test(c.s.replace(/#T\d/g, ""))) return null;
  let s = c.s, ok = false, minutesOnly = false;
  // Giờ nghỉ, giờ ra chơi làm khoảng thời gian thật khác đi: chưa làm.
  if (/nghi|ra choi|giai lao|khong ke|\btru\b/.test(s)) return null;
  const BEGIN = String.raw`(?:tu|(?:bat dau|khoi hanh|di|vao hoc|vao lop)(?: \w+){0,3}?(?: tu| luc)?)`;
  const END = String.raw`(?:den|toi|(?:va )?(?:ket thuc|tan hoc|tan lop|xong|den noi|den truong|ve den nha|ve)(?: luc)?|den luc)`;
  s = s.replace(new RegExp(`${BEGIN} ?#T0 ?[,.;]? ?${END} ?#T1`), () => { ok = true; return " "; });
  if (!ok) return null;
  const ask = /(?:(?:la|het|mat|trong|keo dai) )?(?:bao lau|(?:bao nhieu|may) phut|(?:bao nhieu|may) gio(?: (?:bao nhieu|may) phut)?|bao nhieu thoi gian)/.exec(s);
  if (!ask) return null;
  minutesOnly = /(bao nhieu|may) phut/.test(ask[0]) && !/gio/.test(ask[0]);
  s = s.replace(ask[0], " ");
  if (!onlyWords(s, ACTIVITY)) return null;
  const [x, y] = c.t;
  // "từ 7 giờ đến 9 giờ tối": chỉ một mốc nói buổi chiều/tối thì không biết mốc kia là buổi nào.
  if ([x, y].filter((t) => t.h !== +t.qh).length === 1 && !(x.part && y.part)) return { ask: { say: "Con cho mình biết cả hai mốc giờ là buổi sáng, chiều hay tối nhé." } };
  const start = x.h * 60 + x.m, end = y.h * 60 + y.m;
  if (end <= start) return { ask: { say: "Giờ kết thúc đang sớm hơn giờ bắt đầu. Con cho mình biết là buổi sáng hay buổi chiều nhé." } };
  if (/(bao nhieu|may) gio/.test(ask[0]) && !/phut/.test(ask[0]) && (end - start) % 60) return null;
  const b = new Build();
  const putT = (i: "d" | "c", t: T) => {
    const h24 = +t.qh !== t.h;
    if (h24) { b.given(`${i}h0`, { v: q(+t.qh), raw: t.qh, unit: null }); b.calc(`${i}h`, `${i}h0 + 12`); } else b.given(`${i}h`, { v: q(t.h), raw: t.qh, unit: null });
    if (t.qm !== null) b.given(`${i}m`, { v: q(t.m), raw: t.qm, unit: null }); else b.calc(`${i}m`, String(t.m));
  };
  putT("d", x); putT("c", y);
  hops(b, x, y, minutesOnly);
  const later = (t: T, add_: number) => { const v = t.h * 60 + t.m + add_; return clockText({ ...t, h: Math.floor(v / 60) % 24, m: v % 60 }); };
  return lesson(b, { kind: "thoi-gian-troi", title: "Tính khoảng thời gian", problem, given: [`Bắt đầu: ${clockTpl("d")}`, `Kết thúc: ${clockTpl("c")}`], wants: minutesOnly ? "Mất bao nhiêu phút?" : "Mất bao lâu?",
    recap: "Nhảy đến giờ tròn, nhảy các giờ tròn, nhảy phút lẻ, rồi gộp lại.", twin: `Từ ${later(x, 10)} đến ${later(y, 25)} là ${minutesOnly ? "bao nhiêu phút" : "bao lâu"}?` });
}
const clockTpl = (i: string) => `{${i}h} giờ {${i}m} phút`;

/** Đếm như thầy cô: đến giờ tròn, qua các giờ tròn, thêm phút lẻ, rồi gộp. Mỗi bước hỏi một số, mỗi số là một bước nhảy trên tia. */
function hops(b: Build, x: T, y: T, minutesOnly: boolean): void {
  const same = x.h === y.h, first = x.m ? x.h + 1 : x.h, full = same ? 0 : y.h - first;
  const jumps: { id: string; from: string; to: string; label: string }[] = [];
  b.calc("v0", "dh + dm / 60");
  b.calc("v3", "ch + cm / 60");
  if (!same && x.m) b.calc("moc", "dh + 1");
  b.calc("het", y.m ? "ch + 1" : "ch");
  b.calc("mot", "1");
  const mid = same ? "v0" : x.m ? "moc" : "dh";
  b.board({ id: "dh", kind: "clock", times: [{ id: "bd", h: "dh", m: "dm", label: "Bắt đầu" }, { id: "kt", h: "ch", m: "cm", label: "Kết thúc" }], alt: "Hai đồng hồ: giờ bắt đầu và giờ kết thúc." });
  b.board({ id: "tia", kind: "line", from: "dh", to: "het", tick: "mot", jumps, alt: "Tia giờ, mỗi bước nhảy là một đoạn thời gian." });
  const jump = (id: string, from: string, to: string, label: string) => { jumps.push({ id, from, to, label }); };
  let firstStep = true;
  /** Bước đầu nhìn hai đồng hồ, các bước sau nhìn tia; trả lời xong thì bước nhảy hiện số. */
  const step = (title: string, say: string, ask: Parameters<Build["step"]>[2]["ask"], write: string, hop: string | null, h: ReturnType<typeof help>) => {
    const shown = jumps.map((j) => j.id);
    b.step(title, say, { board: firstStep ? cue("dh", ["bd", "kt"]) : cue("tia", ["axis", ...shown.filter((j) => j !== hop)]), ask, after: { write, board: cue("tia", ["axis", ...shown], hop ? [hop] : ["axis"]) }, help: h });
    firstStep = false;
  };
  const [ex, ey] = examplePair(b, (p, z) => [p * 5, z * 5, 60 - p * 5]);
  const m1 = ex * 5 < 60 ? ex * 5 : 20, m2 = ey * 5 < 60 ? ey * 5 : 10;

  if (same) {
    b.calc("p", "cm - dm", "phút");
    step("Phút lúc bắt đầu", "Con nhìn đồng hồ bắt đầu trước.", num("Lúc bắt đầu, kim phút đã qua mấy phút?", "dm", "Đọc số phút của giờ bắt đầu trong đề.", "Đó là số đứng sau chữ giờ, lúc bắt đầu."), "Lúc bắt đầu: {dm} phút", null,
      help("Hai mốc cùng một giờ nên chỉ cần để ý số phút.", [mini("Tìm giờ bắt đầu trong đề."), mini("Đọc số phút của nó.")], [mini(`Ví dụ 3 giờ ${m1} phút thì số phút là ${m1}.`)]));
    step("Phút lúc kết thúc", "Giờ con nhìn đồng hồ kết thúc.", num("Lúc kết thúc, kim phút đã qua mấy phút?", "cm", "Đọc số phút của giờ kết thúc trong đề.", "Đó là số đứng sau chữ giờ, lúc kết thúc."), "Lúc kết thúc: {cm} phút", null,
      help("Kim phút đi từ số phút đầu đến số phút cuối.", [mini("Tìm giờ kết thúc trong đề."), mini("Đọc số phút của nó.")], [mini(`Ví dụ 3 giờ ${m2} phút thì số phút là ${m2}.`)]));
    jump("j1", "v0", "v3", "{p.u}");
    step("Đếm phút ở giữa", "Kim phút đi từ mốc đầu đến mốc cuối, chưa qua giờ mới.", num("Kim phút đã đi thêm mấy phút?", "p", "Đếm từ số phút đầu đến số phút cuối.", "Lấy {cm} trừ {dm}.", [["cm + dm", "Mình tìm đoạn ở giữa, nên bớt đi."]]), "Thời gian: {p.u}", "j1",
      help("Phần đã đi qua trước lúc bắt đầu thì không tính, nên phải bớt ra.", [mini("Kim đang ở vạch {dm}."), mini("Kim dừng ở vạch {cm}.")], [mini("Ví dụ từ phút thứ 5 đến phút thứ 9 là đi thêm 4 phút.")]));
    return;
  }

  // Bài ít bước nhảy quá thì thêm một bước nhìn mốc giờ tròn, để bé thấy mình sắp nhảy đi đâu.
  const hopCount = +(x.m > 0) + +(full > 0) + +(y.m > 0);
  if (hopCount < 2 || (hopCount === 2 && !(x.m && y.m) && !minutesOnly)) {
    if (!x.m) b.calc("moc", "dh + 1");
    step("Giờ tròn kế tiếp", "Mình đếm theo các mốc giờ tròn trên tia.", num("Sau {dh} giờ, giờ tròn kế tiếp là mấy giờ?", "moc", "Giờ tròn là giờ không có phút lẻ.", "Đếm thêm một giờ từ {dh}."), "Mốc kế tiếp: {moc} giờ", null,
      help("Giờ tròn là lúc kim phút chỉ thẳng lên, nên dễ đếm từ đó.", [mini("Bắt đầu lúc {dh} giờ."), mini("Đếm thêm một giờ.")], [mini("Ví dụ sau 3 giờ 40 phút là 4 giờ.")]));
  }
  // Kết thúc đúng giờ tròn mà mới có hai bước: hỏi nốt phần phút lẻ để bé nhìn lại đích.
  if (!y.m && !minutesOnly && !(x.m && full > 0)) {
    b.calc("p0", "cm", "phút");
    step("Còn phút lẻ không?", "Con nhìn lại giờ kết thúc trên đề.", num("Sau {ch} giờ còn thêm mấy phút lẻ?", "p0", "Giờ kết thúc có nói số phút nào không?", "Giờ đúng thì không có phút lẻ."), "Không còn phút lẻ", null,
      help("Đến đúng giờ tròn là dừng, không nhảy thêm đoạn nào.", [mini("Đọc giờ kết thúc."), mini("Xem có chữ phút không.")], [mini("Ví dụ 5 giờ đúng thì kim phút chỉ số 12.")]));
  }
  if (x.m) {
    b.calc("p1", "60 - dm", "phút");
    jump("j1", "v0", "moc", "{p1.u}");
    step("Nhảy đến giờ tròn", "Nhảy bước đầu từ lúc bắt đầu đến giờ tròn kế tiếp.", num("Từ {dh} giờ {dm} phút đến {moc} giờ là mấy phút?", "p1", "Một giờ tròn gồm sáu mươi phút, đã qua một phần rồi.", "Lấy sáu mươi trừ số phút lúc bắt đầu.", [["dm", "Đó là số phút đã qua. Con cần số phút còn lại đến giờ tròn."]]), "{dh} giờ {dm} phút → {moc} giờ: {p1.u}", "j1",
      help("Kim phút còn phải đi nốt cho đủ một vòng mới sang giờ tròn.", [mini("Một vòng kim phút là sáu mươi phút."), mini("Đã qua {dm} phút, còn lại bao nhiêu?")], [mini(`Ví dụ 4 giờ ${m1} phút.`), mini("Đến 5 giờ còn:", `60 − ${m1} = ${60 - m1}`)]));
  }
  if (full > 0) {
    b.calc("gio", `ch - ${mid}`, "giờ");
    jump("j2", mid, "ch", "{gio.u}");
    step("Nhảy các giờ tròn", "Giờ nhảy từ mốc tròn này đến mốc tròn cuối cùng.", num(x.m ? "Từ {moc} giờ đến {ch} giờ là mấy giờ?" : "Từ {dh} giờ đến {ch} giờ là mấy giờ?", "gio", "Đếm số khoảng giữa hai mốc trên tia.", "Đếm từng giờ một từ mốc đầu đến mốc cuối."), x.m ? "{moc} giờ → {ch} giờ: {gio.u}" : "{dh} giờ → {ch} giờ: {gio.u}", "j2",
      help("Giữa hai giờ tròn chỉ còn các giờ đủ, đếm khoảng cách là xong.", [mini("Đứng ở mốc đầu."), mini("Mỗi lần nhảy một giờ, đếm số lần.")], [mini("Ví dụ từ 3 giờ đến 7 giờ là bốn lần nhảy.")]));
  }
  if (y.m) {
    b.calc("p3", "cm", "phút");
    jump("j3", "ch", "v3", "{p3.u}");
    step("Nhảy nốt phút lẻ", "Còn một đoạn ngắn từ giờ tròn đến lúc kết thúc.", num("Từ {ch} giờ đến lúc kết thúc là mấy phút?", "p3", "Nhìn số phút của giờ kết thúc.", "Bắt đầu từ giờ tròn nên đoạn này đúng bằng số phút lẻ."), "{ch} giờ → {ch} giờ {cm} phút: {p3.u}", "j3",
      help("Từ giờ tròn kim phút mới xuất phát, nên nó chỉ đâu thì đã đi bấy nhiêu.", [mini("Lúc {ch} giờ kim phút ở số 12."), mini("Nó đi đến vạch phút lúc kết thúc.")], [mini(`Ví dụ từ 8 giờ đến 8 giờ ${m2} phút là ${m2} phút.`)]));
  }

  const whole = full > 0 ? "{gio} giờ " : "";
  // Dòng cuối trong vở ghi trọn khoảng thời gian.
  const total = x.m && y.m ? null : y.m ? `Thời gian: ${whole}{p3} phút` : x.m ? `Thời gian: ${whole}{p1} phút` : "Thời gian: {gio.u}";
  if (total && !minutesOnly) b.steps[b.steps.length - 1].after!.write = total;
  if (minutesOnly) {
    if (full > 0) {
      b.calc("gp", "gio * 60", "phút");
      step("Đổi giờ ra phút", "Đề hỏi số phút, nên các giờ tròn phải đổi ra phút.", num("{gio} giờ bằng bao nhiêu phút?", "gp", "Mỗi giờ là sáu mươi phút.", "Lấy sáu mươi nhân với số giờ."), "{gio} giờ = {gp.u}", "j2",
        help("Phút và giờ là hai đơn vị khác nhau, phải đổi mới cộng được.", [mini("Một giờ là sáu mươi phút."), mini("Có mấy giờ thì lấy bấy nhiêu lần.")], [mini("Ví dụ 3 giờ là ba lần sáu mươi phút.")]));
    }
    const parts = [...(x.m ? ["p1"] : []), ...(full > 0 ? ["gp"] : []), ...(y.m ? ["p3"] : [])];
    if (parts.length > 1) {
      b.calc("tong", parts.join(" + "), "phút");
      step("Gộp các bước nhảy", "Cộng các đoạn đã nhảy lại với nhau.", num("Tất cả là bao nhiêu phút?", "tong", "Gộp đủ các đoạn, đừng sót.", `Con tính ${parts.map((i) => `{${i}}`).join(" + ")}.`), `${parts.map((i) => `{${i}}`).join(" + ")} = {tong.u}`, null,
        help("Các đoạn nối đuôi nhau thành cả khoảng thời gian, nên gộp lại.", [mini("Nhìn từng bước nhảy trên tia."), mini("Cộng lần lượt.")], [mini("Ví dụ đoạn 20 phút và đoạn 15 phút là 35 phút.")]));
    }
    return;
  }
  if (x.m && y.m) {
    b.calc("tp", "p1 + p3", "phút");
    const carry = toNumber(b.v("tp")) >= 60;
    step("Gộp các phút lẻ", "Gộp phút của bước đầu và bước cuối.", num(full > 0 && !carry ? "{p1.u} gộp với {p3.u}: cả thời gian là {gio} giờ và mấy phút?" : "{p1.u} và {p3.u} là bao nhiêu phút?", "tp", "Cộng hai đoạn phút lại.", "Con tính {p1} + {p3}.", [["p1", "Còn đoạn phút ở cuối nữa."]]), carry ? "{p1} + {p3} = {tp.u}" : `Thời gian: ${whole}{tp} phút`, null,
      help("Phút gộp với phút trước, giờ để riêng.", [mini("Đoạn đầu là {p1.u}."), mini("Đoạn cuối là {p3.u}.")], [mini("Ví dụ 10 phút và 25 phút là 35 phút.")]));
    if (carry) {
      b.calc("du", "tp - 60", "phút");
      b.calc("tg", full > 0 ? "gio + 1" : "1", "giờ");
      step("Đủ một giờ mới", "Số phút đã đủ một giờ. Con tách một giờ ra.", num("{tp.u} là 1 giờ và mấy phút?", "du", "Một giờ là sáu mươi phút.", "Lấy {tp} trừ sáu mươi."), "Thời gian: {tg} giờ {du} phút", null,
        help("Cứ đủ sáu mươi phút thì gói lại thành một giờ, phần thừa để riêng.", [mini("Tách sáu mươi phút ra."), mini("Phần còn lại là phút lẻ.")], [mini("Ví dụ 75 phút là một giờ và mười lăm phút.")]));
    }
  }
}

/** Bắt đầu lúc T, làm trong D: xong lúc mấy giờ (hoặc ngược lại). */
function solveShift(problem: string): SolveResult {
  const c = clockRead(problem);
  if (!c || c.t.length !== 1) return null;
  // Phần còn lại phải có đúng một khoảng thời gian "#D phút" hoặc "#D giờ" đã bị đọc như mốc: chỉ nhận phút.
  const m = /(?<![\d.,])(\d{1,3}) phut/.exec(c.s);
  if (!m || (c.s.replace(/#T\d/g, "").match(/\d+/g) ?? []).length !== 1) return null;
  let s = c.s.replace(m[0], " #D ");
  const forward = /(?:bat dau|khoi hanh|di|hoc)(?: \w+){0,4}? luc #T0/.test(s) && /(?:xong|ket thuc|den noi|den truong|ve den nha|den) (?:luc )?may gio/.test(s);
  const backward = /(?:xong|ket thuc|den noi|den truong)(?: \w+){0,3}? luc #T0/.test(s) && /(?:bat dau|khoi hanh|di) (?:tu )?luc may gio/.test(s);
  if (forward === backward) return null;
  s = s.replace(/#T0|#D|may gio(?: may phut)?|luc/g, " ");
  if (!onlyWords(s, new Set([...ACTIVITY, ...words("xong noi ve phut truong nha may sau")]))) return null;
  const t = c.t[0], D = +m[1];
  if (D <= 0 || D > 600) return null;
  const from = t.h * 60 + t.m, to = forward ? from + D : from - D;
  if (to < 0 || to >= 1440) return null;
  const b = new Build();
  b.given("h", { v: q(+t.qh), raw: t.qh, unit: null });
  if (+t.qh !== t.h) return null;
  if (t.qm !== null) b.given("m", { v: q(t.m), raw: t.qm, unit: null }); else b.calc("m", "0");
  b.given("d", { v: q(D), raw: m[1], unit: null }, "phút");
  b.calc("moc", `h * 60 + m`);
  b.calc("sau", forward ? "moc + d" : "moc - d");
  b.calc("gio", String(Math.floor(to / 60)), "giờ");
  b.calc("phut", "sau - gio * 60", "phút");
  b.board({ id: "dh", kind: "clock", times: [{ id: "moc_dau", h: "h", m: "m", label: forward ? "Bắt đầu" : "Kết thúc" }, { id: "kq", h: "gio", m: "phut", label: forward ? "Kết thúc" : "Bắt đầu" }], alt: "Đồng hồ mốc đã biết và đồng hồ cần tìm." });
  const way = forward ? "tới" : "lùi";
  b.step("Đi tới hay lùi?", forward ? "Đề cho lúc bắt đầu và thời gian làm." : "Đề cho lúc xong và thời gian làm.", {
    board: cue("dh", ["moc_dau"]),
    ask: choice("Kim đồng hồ phải đi thế nào?", forward ? "Đi tới, cộng thời gian" : "Đi lùi, trừ thời gian", [[forward ? "Đi lùi, trừ thời gian" : "Đi tới, cộng thời gian", forward ? "Lúc xong phải muộn hơn lúc bắt đầu." : "Lúc bắt đầu phải sớm hơn lúc xong."], ["Giữ nguyên", "Làm việc mất thời gian nên kim phải dời đi."]], "Cái cần tìm sớm hơn hay muộn hơn?", "Muộn hơn thì cộng, sớm hơn thì trừ.", problem.length),
    help: help("Thời gian trôi tới phía trước.", [mini("Lúc xong đến sau lúc bắt đầu."), mini("Đi tới thì cộng, đi lùi thì trừ.")], [mini("Ví dụ 2 giờ làm thêm 1 giờ là 3 giờ.")]),
  });
  b.step("Tính số giờ", `Con cho kim đi ${way} {d.u} nhé.`, {
    ask: num(`Sau khi đi ${way}, kim chỉ mấy giờ?`, "gio", "Cứ đủ sáu mươi phút thì đổi một giờ.", `Đếm từ số giờ {h}, xem {d} phút ${forward ? "đưa qua" : "lùi qua"} mấy giờ tròn.`),
    help: help("Kim phút chạy qua số 12 thì đổi sang giờ khác.", [mini("Đang ở {h} giờ {m} phút."), mini(forward ? "Cộng thêm {d} phút." : "Bớt đi {d} phút.")], [mini("Ví dụ 3 giờ 50 phút thêm 20 phút."), mini("Qua giờ mới.", "4 giờ 10 phút")]),
  });
  b.step("Tính số phút", "Còn số phút lẻ là bao nhiêu?", {
    board: cue("dh", ["kq"]),
    ask: num("Số phút trên đồng hồ là mấy?", "phut", "Bỏ các giờ tròn đi, phần lẻ là phút.", forward ? "Lấy {m} cộng {d}, nếu quá sáu mươi thì bớt đi một giờ." : "Lấy {m} trừ {d}, thiếu thì mượn một giờ."),
    after: { write: "Đáp số: {gio} giờ {phut} phút" },
    help: help("Số phút luôn ít hơn sáu mươi.", [mini(forward ? "Cộng phút với phút." : "Trừ phút cho phút."), mini("Đổi giờ nếu cần.")], [mini("Ví dụ 40 phút thêm 30 phút."), mini("Đủ một giờ, thừa mười.", "40 + 30 = 70")]),
  });
  return lesson(b, { kind: forward ? "gio-ket-thuc" : "gio-bat-dau", title: forward ? "Xong lúc mấy giờ?" : "Bắt đầu lúc nào?", problem, given: [forward ? "Bắt đầu lúc {h} giờ {m} phút" : "Xong lúc {h} giờ {m} phút", "Làm trong {d.u}"], wants: forward ? "Xong lúc mấy giờ?" : "Bắt đầu lúc mấy giờ?",
    recap: "Đi tới thì cộng, đi lùi thì trừ. Đủ sáu mươi phút là một giờ.", twin: forward ? `Lan bắt đầu học lúc ${clockText(t)}, học trong ${D + 15} phút. Hỏi Lan học xong lúc mấy giờ?` : `Lan học xong lúc ${clockText({ ...t, h: t.h + 1 })}, đã học ${D + 15} phút. Hỏi Lan bắt đầu lúc mấy giờ?` });
}

/** "8 giờ kém 15 phút", "kim giờ chỉ số 3, kim phút chỉ số 12". */
function solveClock(r: Read): SolveResult {
  const b = new Build();
  let m = /^(?:hoi )?#0 kem #1 (?:la|tuc la|bang|con goi la) (?:may|bao nhieu) gio (?:(?:may|bao nhieu) phut)? ?\??$/.exec(r.s);
  if (m) {
    const [x, y] = r.q;
    if (r.q.length !== 2 || x.unit?.s !== "giờ" || (y.unit && y.unit.s !== "phút") || !isInt(x.v) || !isInt(y.v) || x.v.n < 2 || x.v.n > 24 || y.v.n < 1 || y.v.n > 59) return null;
    b.given("h", x, "giờ"); b.given("kem", y, "phút");
    b.calc("gio", "h - 1", "giờ"); b.calc("phut", "60 - kem", "phút");
    b.board({ id: "dh", kind: "clock", times: [{ id: "c", h: "gio", m: "phut" }], alt: "Đồng hồ cần đọc theo cách giờ hơn." });
    b.step("Kém nghĩa là gì?", "Giờ kém là còn thiếu một ít nữa mới đến giờ tròn.", {
      ask: choice("Lúc đó đã đến {h} giờ chưa?", "Chưa, còn thiếu vài phút", [["Đã qua rồi", "Qua rồi thì người ta nói giờ hơn, không nói kém."], ["Đúng giờ đó", "Đúng giờ thì không nói kém."]], "Kém là ít hơn.", "Kém nghĩa là chưa tới.", r.problem.length),
      help: help("Giống còn thiếu vài đồng nữa mới đủ.", [mini("Kém là còn thiếu."), mini("Vậy kim chưa tới giờ đó.")], [mini("Ví dụ 3 giờ kém 5 phút là chưa đến 3 giờ.")]),
    });
    b.step("Tìm số giờ", "Chưa tới giờ đó thì kim giờ còn ở giờ trước.", {
      ask: num("Số giờ lúc này là mấy?", "gio", "Lùi lại một giờ.", "Con lấy {h} trừ 1.", [["h", "Chưa đến giờ đó nên số giờ phải nhỏ hơn."]]),
      help: help("Trước {h} giờ là giờ liền trước nó.", [mini("Đếm lùi một số."), mini("Đó là số giờ.")], [mini("Ví dụ trước 5 giờ là 4 giờ.")]),
    });
    b.step("Tìm số phút", "Một giờ có sáu mươi phút. Còn thiếu {kem.u} nữa.", {
      board: cue("dh", ["c"]),
      ask: num("Số phút lúc này là mấy?", "phut", "Lấy đủ một giờ bớt đi phần thiếu.", "Lấy sáu mươi trừ {kem}.", [["kem", "Đó là số phút còn thiếu."]]),
      after: { write: "{h} giờ kém {kem} = {gio} giờ {phut} phút" },
      help: help("Kim phút đã đi được phần còn lại của một vòng.", [mini("Một vòng là sáu mươi phút."), mini("Bớt số phút còn thiếu.")], [mini("Ví dụ kém 20 phút."), mini("Đã đi được:", "60 − 20 = 40")]),
    });
    return lesson(b, { kind: "gio-kem", title: "Đọc giờ kém", problem: r.problem, given: ["{h} giờ kém {kem} phút"], wants: "Là mấy giờ mấy phút?", recap: "Giờ kém: lùi một giờ, lấy sáu mươi trừ số phút kém.", twin: `${x.v.n + 1} giờ kém ${y.v.n === 25 ? 10 : 25} phút là mấy giờ mấy phút?` });
  }
  m = /^(?:hoi )?(?:(?:tren )?(?:mot )?(?:chiec |cai )?dong ho(?: co)?,? )?kim (?:gio|ngan) (?:dang )?chi (?:vao )?so #0 ?(?:,|va) ?kim (?:phut|dai) (?:dang )?chi (?:vao )?so #1 ?[.,]? ?(?:hoi )?(?:(?:dong ho|luc do|bay gio) )?(?:dang )?(?:chi |la )?may gio\s*(?:may phut)?\s*\??$/.exec(r.s);
  if (!m) return null;
  const [x, y] = r.q;
  if (r.q.length !== 2 || x.unit || y.unit || !isInt(x.v) || !isInt(y.v) || x.v.n < 1 || x.v.n > 12 || y.v.n < 1 || y.v.n > 12) return null;
  // Kim phút không ở số 12 thì kim giờ không thể chỉ đúng một số.
  if (y.v.n !== 12) return { ask: { say: "Khi kim phút chưa ở số 12, kim giờ nằm giữa hai số. Con xem lại kim giờ nhé." } };
  b.given("h", x); b.given("so", y); b.calc("phut", "0", "phút");
  b.board({ id: "dh", kind: "clock", times: [{ id: "c", h: "h", m: "phut" }], alt: "Đồng hồ có hai kim." });
  b.step("Kim nào chỉ giờ?", "Đồng hồ có kim ngắn và kim dài.", {
    ask: choice("Kim nào chỉ số giờ?", "Kim ngắn", [["Kim dài", "Kim dài chỉ số phút."], ["Cả hai kim", "Mỗi kim có một việc riêng."]], "Kim chạy chậm chỉ giờ.", "Đó là kim ngắn hơn.", r.problem.length),
    help: help("Kim ngắn chạy chậm chỉ giờ, kim dài chạy nhanh chỉ phút.", [mini("Nhìn hai kim."), mini("Kim ngắn là giờ.")], [mini("Ví dụ đồng hồ treo tường ở nhà con.")]),
  });
  b.step("Đọc số phút", "Kim dài chỉ số {so}, tức là vừa đúng một vòng.", {
    board: cue("dh", ["c"]),
    ask: num("Lúc đó là mấy phút lẻ?", "phut", "Kim phút ở đỉnh đồng hồ là chưa có phút lẻ.", "Kim phút chỉ đỉnh thì phần phút lẻ bằng không."),
    help: help("Khi kim dài chỉ thẳng lên là giờ đúng.", [mini("Đỉnh đồng hồ là điểm bắt đầu."), mini("Chưa đi phút nào.")], [mini("Ví dụ 6 giờ đúng, kim dài chỉ thẳng lên.")]),
  });
  b.step("Đọc số giờ", "Kim ngắn chỉ số nào thì đó là giờ.", {
    ask: num("Đồng hồ chỉ mấy giờ?", "h", "Nhìn kim ngắn.", "Số mà kim ngắn đang chỉ là giờ."),
    after: { write: "Đồng hồ chỉ {h} giờ đúng" },
    help: help("Đọc số dưới đầu kim ngắn.", [mini("Tìm kim ngắn."), mini("Đọc số nó chỉ.")], [mini("Ví dụ kim ngắn chỉ số 9 là 9 giờ.")]),
  });
  return lesson(b, { kind: "doc-dong-ho", title: "Đọc đồng hồ", problem: r.problem, given: ["Kim giờ chỉ số {h}", "Kim phút chỉ số {so}"], wants: "Mấy giờ?", recap: "Kim ngắn chỉ giờ, kim dài chỉ số 12 là giờ đúng.", twin: `Đồng hồ kim giờ chỉ số ${(x.v.n % 12) + 1}, kim phút chỉ số 12. Hỏi đồng hồ chỉ mấy giờ?` });
}

// ---- Chuyển động đều ------------------------------------------------------------------------------------------------
const MOTION = words(`hoi tinh mot nguoi xe may o to oto dap dan bo tau hoa thuyen con ngua chiec di chay bay boi tu a b c den toi ve voi van toc trong het mat thoi gian quang duong do dai hai cach nhau cung luc nguoc chieu gap duoi theo kip truoc sau bao lau nhieu may xa la duoc cua ke khi thi va co ab dong thoi tren nhau phia moi gio phut giay km m do thanh pho tinh huyen nha truong khoi hanh xuat phat cung mot nhat o noi ho di bo`);
type Mot = { v: Qty[]; s: Qty[]; t: Qty[][] };
const VUNIT: Record<string, { s: string; t: string }> = { "km/giờ": { s: "km", t: "giờ" }, "m/phút": { s: "m", t: "phút" }, "m/giây": { s: "m", t: "giây" } };

function solveMotion(r: Read): SolveResult {
  const mot: Mot = { v: [], s: [], t: [] };
  const s0 = r.s;
  // Gom "1 giờ 30 phút" thành một khoảng thời gian.
  for (let i = 0; i < r.q.length; i++) {
    const x = r.q[i];
    if (x.unit?.dim === "speed") mot.v.push(x);
    else if (x.unit?.dim === "len") mot.s.push(x);
    else if (x.unit?.dim === "time") {
      const nx = r.q[i + 1];
      if (nx?.unit?.dim === "time" && s0.includes(`#${i} #${i + 1}`) && nx.unit.f < x.unit.f) { mot.t.push([x, nx]); i++; } else mot.t.push([x]);
    } else return null;
  }
  let rest = s0, wantUnit: Unit | null = null;
  // "Mỗi giờ đi được mấy ki-lô-mét?" là hỏi vận tốc.
  if (!mot.v.length) rest = rest.replace(/(?:trung binh )?(?:moi|mot) (gio|phut|giay)((?: (?:thi|nguoi|xe|ban|em|bac|chu|co|anh|chi|do|ay|no|ho|o to|tau|trung binh))*) (?:di|chay|bay|boi)(?: duoc)? (?:bao nhieu|may) (ki[ -]?lo[ -]?met|km|met|m)(?![a-z])/, (all, t: string, _who, len: string) => {
    const u = readUnit(`${/^k/.test(len) ? "km" : "m"}/${t}`);
    if (!u) return all;
    wantUnit = u.unit;
    return " van toc la bao nhieu ";
  });
  if (!mot.v.length && !/van toc/.test(rest)) return null;
  rest = rest.replace(/(?:(?:bang|theo(?: don vi)?|bao nhieu) )((?:km|m)(?: ?\/ ?(?:gio|phut|giay|h|s))?|ki[ -]?lo[ -]?met(?: (?:moi|mot) gio)?|met(?: (?:moi|mot) (?:phut|giay))?|phut|gio)(?![a-z])/g, (all, u: string) => { const x = readUnit(u); if (!x) return all; wantUnit = x.unit; return all.startsWith("bao") ? " bao nhieu " : " "; });
  const want = wantUnit as Unit | null;
  // Đi rồi về là gấp đôi quãng đường: chưa làm, không được lờ đi.
  if (/\bdi (?:va |roi )?ve\b(?! nha)|khu hoi|luot ve|ca di/.test(rest)) return null;
  if (!onlyWords(rest.replace(/#\d+/g, " ").replace(/\bca no\b/g, " "), MOTION)) return null;
  if ([...mot.v, ...mot.s, ...mot.t.flat()].some((x) => cmp(x.v, q(0)) <= 0)) return null;
  const two = /hai (?:xe|nguoi|o to|oto|tau|thuyen|ban)|cung (?:mot )?(?:luc|khoi hanh|xuat phat)|nguoc chieu|duoi|gap nhau/.test(s0) || mot.v.length === 2;
  return two ? meeting(r, mot) : single({ ...r, s: rest === s0 || !/van toc la bao nhieu/.test(rest) ? r.s : rest.replace(/ {2,}/g, " ") }, mot, want);
}

function single(r: Read, mot: Mot, want: Unit | null): SolveResult {
  const { v, s, t } = mot;
  if (v.length > 1 || s.length > 1 || t.length > 1 || v.length + s.length + t.length !== 2) return null;
  const q_ = /(?:hoi|tinh)\b(.*)$/.exec(r.s)?.[1] ?? r.s.split(/[.?](?= )/).pop()!;
  const need = !v.length ? "v" : !s.length ? "s" : "t";
  const asks = { v: /van toc|moi (?:gio|phut|giay)/, s: /quang duong|bao xa|do dai|bao nhieu (?:ki ?lo ?met|km|met|m)\b|bao nhieu\b(?!.*(?:gio|phut|lau))/, t: /thoi gian|bao lau|may gio|may phut|bao nhieu (?:gio|phut|giay)/ };
  if (!asks[need].test(q_) || (need !== "v" && /van toc(?:(?!#).)*$/.test(q_) && !/voi van toc/.test(q_))) return null;
  if (need === "s" && !/quang duong|bao xa|do dai|dai bao nhieu|duoc bao nhieu/.test(q_) && !want) return null;
  const b = new Build();
  // Đơn vị chuẩn của bài: theo vận tốc nếu có; không thì theo câu hỏi; không nữa thì theo đề.
  let vu: string;
  if (v.length) vu = v[0].unit!.s;
  else {
    if (want && want.dim !== "speed") return null;
    const su = s[0].unit!.s, tu = t[0][t[0].length - 1].unit!.s;
    vu = want?.s ?? (su === "km" && tu === "giờ" ? "km/giờ" : su === "m" && tu === "phút" ? "m/phút" : su === "m" && tu === "giây" ? "m/giây" : su === "km" && t[0].length === 1 && tu === "phút" ? "" : su === "km" && t[0][0].unit!.s === "giờ" ? "km/giờ" : "");
    if (!vu) return null;
  }
  const base = VUNIT[vu];
  if (!base) return null;
  const su = UNITS[base.s], tu = UNITS[base.t];
  const conv: { id: string; say: string; from: string; write: string }[] = [];
  let sid = "", tid = "", vid = "";
  if (v.length) vid = b.given("v", v[0], vu);
  if (s.length) {
    const x = s[0];
    if (x.unit!.f === su.f) sid = b.given("s", x, base.s);
    else {
      b.given("s0", x, x.unit!.s);
      const big = x.unit!.f > su.f;
      b.calc("ks", String(big ? x.unit!.f / su.f : su.f / x.unit!.f));
      sid = b.calc("s", big ? "s0 * ks" : "s0 / ks", base.s);
      if (!tidy(b.v("s"))) return null;
      conv.push({ id: "s", say: `Quãng đường phải tính bằng ${base.s} mới khớp vận tốc.`, from: "{s0.u}", write: "{s0.u} = {s.u}" });
    }
  }
  if (t.length) {
    const parts = t[0];
    if (parts.length === 1 && parts[0].unit!.f === tu.f) tid = b.given("t", parts[0], base.t);
    else {
      const terms = parts.map((x, i) => {
        b.given(`t${i}`, x, x.unit!.s);
        if (x.unit!.f === tu.f) return `t${i}`;
        b.calc(`kt${i}`, String(x.unit!.f > tu.f ? x.unit!.f / tu.f : tu.f / x.unit!.f));
        return x.unit!.f > tu.f ? `t${i} * kt${i}` : `t${i} / kt${i}`;
      });
      tid = b.calc("t", terms.join(" + "), base.t);
      if (!tidy(b.v("t"))) return null;
      const shown = parts.map((_, i) => `{t${i}.u}`).join(" ");
      conv.push({ id: "t", say: `Thời gian phải tính bằng ${base.t} mới khớp vận tốc.`, from: shown, write: `${shown} = {t.u}` });
    }
  }
  let ans: Q, expr: string, ansUnit: string, formula: string, label: string;
  let timeInMin = false;
  if (need === "s") { expr = "v * t"; ansUnit = base.s; formula = "Vận tốc × thời gian"; label = "quãng đường"; }
  else if (need === "v") { expr = "s / t"; ansUnit = vu; formula = "Quãng đường : thời gian"; label = "vận tốc"; }
  else {
    expr = "s / v"; ansUnit = base.t; formula = "Quãng đường : vận tốc"; label = "thời gian";
    const raw_ = div(b.v("s"), b.v("v"));
    if (want && want.dim !== "time") return null;
    if ((want?.s === "phút" && base.t === "giờ") || (!want && !tidy(raw_) && base.t === "giờ")) { expr = "s * 60 / v"; ansUnit = "phút"; timeInMin = true; }
    else if (want && want.s !== base.t) return null;
  }
  if (need !== "t" && want && want.s !== ansUnit) return null;
  b.calc("kq", expr, ansUnit);
  ans = b.v("kq");
  if (!tidy(ans) || (timeInMin && !isInt(ans))) return null;

  const names = { v: "Vận tốc", s: "Quãng đường", t: "Thời gian" };
  if (need === "s" && isInt(b.v(tid)) && toNumber(b.v(tid)) >= 2 && toNumber(b.v(tid)) <= 8) {
    b.board({ id: "d", kind: "bars", rows: [{ id: "r", label: "Quãng đường", segs: Array.from({ length: toNumber(b.v(tid)) }, (_, i) => ({ id: `g${i + 1}`, size: vid, tag: `{${vid}}` })) }], alt: "Mỗi giờ đi được một đoạn bằng nhau." });
  } else {
    b.board({ id: "d", kind: "bars", rows: [{ id: "r", label: "Cả đường", segs: [{ id: "g1", size: sid || "kq" }] }, { id: "m", label: `Trong 1 ${base.t}`, segs: [{ id: "g2", size: vid || "kq" }] }], alt: "So quãng đường cả chặng với quãng đường đi trong một đơn vị thời gian." });
  }
  const segIds = b.boards[0].kind === "bars" ? b.boards[0].rows.map((x) => x.id) : [];
  const show = (ids: string[]) => cue("d", ids);
  const [x, y] = examplePair(b, (x, y) => [x * y]);
  b.step("Vận tốc nghĩa là gì?", "Vận tốc cho biết đi được bao xa trong một đơn vị thời gian.", {
    board: show(segIds),
    ask: choice("Đề đang hỏi điều gì?", names[need], (["v", "s", "t"] as const).filter((k) => k !== need).map((k) => [names[k], `Đề đã cho ${names[k].toLowerCase()} rồi.`] as [string, string]), "Đọc câu hỏi cuối của đề.", "Xem cái nào đề chưa cho số.", r.problem.length),
    help: help("Vận tốc theo giờ là số ki-lô-mét đi được trong một giờ.", [mini("Gạch chân câu hỏi."), mini("Cái chưa có số là cái cần tìm.")], [mini("Người đi bộ mỗi giờ đi 5 km thì vận tốc là 5 km/giờ.")]),
  });
  for (const cv of conv) b.step("Đổi cho khớp đơn vị", cv.say, {
    ask: num(`${cv.from} bằng bao nhiêu ${cv.id === "s" ? base.s : base.t}?`, cv.id, "Nhớ quan hệ giữa hai đơn vị.", cv.id === "t" ? "Một giờ là sáu mươi phút. Phút lẻ đổi ra giờ bằng phép chia." : "Con xem một ki-lô-mét là bao nhiêu mét."),
    after: { write: cv.write },
    help: help("Vận tốc tính theo đơn vị nào thì số kia phải theo đơn vị đó.", [mini("Xem đơn vị của vận tốc."), mini("Đổi số còn lại cho khớp.")], [mini("Ví dụ 30 phút là nửa giờ."), mini("Viết số thập phân.", "30 : 60 = 0,5 giờ")]),
  });
  const rightForm = `${formula}`;
  const wrongs: [string, string][] = need === "s" ? [["Vận tốc : thời gian", "Đi lâu hơn thì phải xa hơn, chia sẽ làm ngắn đi."], ["Vận tốc + thời gian", "Hai đại lượng khác loại không cộng được."]]
    : need === "v" ? [["Quãng đường × thời gian", "Vận tốc là phần đường trong một đơn vị thời gian, nên chia."], ["Thời gian : quãng đường", "Con đảo ngược hai số rồi."]]
      : [["Quãng đường × vận tốc", "Đi nhanh hơn thì phải ít thời gian hơn."], ["Vận tốc : quãng đường", "Con đảo ngược hai số rồi."]];
  b.step("Chọn công thức", `Muốn tìm ${label}, con nghĩ xem cần phép tính nào.`, {
    board: show(segIds),
    ask: choice(`Tìm ${label} bằng cách nào?`, rightForm, wrongs, "Nghĩ tới việc mỗi đơn vị thời gian đi được một đoạn.", "Cả đường gồm nhiều đoạn bằng vận tốc nối lại.", r.problem.length + 1),
    after: { write: `${names[need]} = ${formula.toLowerCase()}` },
    help: help(need === "s" ? "Mỗi giờ đi một đoạn, nhiều giờ thì nhiều đoạn." : need === "v" ? "Chia đều quãng đường cho từng giờ." : "Xem cả đường chứa mấy đoạn một giờ.",
      [mini("Vẽ mỗi đơn vị thời gian một đoạn."), mini("Nhiều đoạn bằng nhau thì dùng nhân hoặc chia.")], [mini(`Ví dụ mỗi giờ đi ${x} km, đi ${y} giờ.`), mini("Quãng đường:", `${x} × ${y} = ${x * y} km`)]),
  });
  const sym = (e: string) => e.replace("v", `{${vid}}`).replace("s", `{${sid}}`).replace("t", `{${tid}}`).replace("*", "×").replace("/", ":");
  const shownExpr = need === "s" ? `{${vid}} × {${tid}}` : need === "v" ? `{${sid}} : {${tid}}` : timeInMin ? `{${sid}} × 60 : {${vid}}` : `{${sid}} : {${vid}}`;
  void sym;
  b.step("Tính kết quả", "Con thay số vào và tính nhé.", {
    board: show(segIds),
    ask: num(`${label[0].toUpperCase()}${label.slice(1)} là bao nhiêu ${ansUnit}?`, "kq", "Thay đúng số vào cách làm vừa chọn.", `Con tính ${shownExpr}.`,
      need === "s" ? [["v + t", "Con cộng rồi. Mỗi giờ đi một đoạn nên phải nhân."]] : need === "v" ? [["s * t", "Con nhân rồi. Vận tốc là chia đều quãng đường."]] : [["s * v", "Con nhân rồi. Thời gian là quãng đường chia vận tốc."]]),
    after: { write: `${names[need]}: ${shownExpr} = {kq.u}` },
    help: help(timeInMin ? "Đổi giờ ra phút thì nhân sáu mươi." : "Thay số theo đúng thứ tự của công thức.", [mini("Viết công thức ra trước."), mini("Thay từng số vào.")], [mini(`Ví dụ ${x * y} km đi trong ${y} giờ.`), mini("Vận tốc:", `${x * y} : ${y} = ${x} km/giờ`)]),
  });
  const n = (i: string, k: number) => fmt(add(b.v(i), q(k)));
  const twin = need === "s" ? `Một ô tô đi với vận tốc ${n(vid, 5)} ${vu} trong ${n(tid, 1)} ${base.t}. Tính quãng đường ô tô đi được.`
    : need === "v" ? `Một ô tô đi quãng đường ${fmt(mul(add(b.v("kq"), q(5)), b.v(tid)))} ${base.s} trong ${fmt(b.v(tid))} ${base.t}. Tính vận tốc của ô tô.`
      : `Một ô tô đi quãng đường ${fmt(mul(add(b.v(vid), q(5)), q(3)))} ${base.s} với vận tốc ${n(vid, 5)} ${vu}. Tính thời gian ô tô đi.`;
  return lesson(b, { kind: `chuyen-dong-${need === "s" ? "quang-duong" : need === "v" ? "van-toc" : "thoi-gian"}`, title: `Tìm ${label}`, problem: r.problem,
    given: [...(vid ? [`Vận tốc: {${vid}.u}`] : []), ...(sid ? [`Quãng đường: {${s.length && conv.some((c) => c.id === "s") ? "s0" : sid}.u}`] : []), ...(t.length ? [`Thời gian: ${t[0].length === 1 && tid === "t" && !conv.some((c) => c.id === "t") ? "{t.u}" : t[0].map((_, i) => `{t${i}.u}`).join(" ")}`] : [])],
    wants: `Tính ${label}.`, recap: need === "s" ? "Quãng đường bằng vận tốc nhân thời gian." : need === "v" ? "Vận tốc bằng quãng đường chia thời gian." : "Thời gian bằng quãng đường chia vận tốc.", twin });
}

function meeting(r: Read, mot: Mot): SolveResult {
  const { v, s, t } = mot;
  if (v.length !== 2 || s.length !== 1 || t.length) return null;
  const together = /cung (?:mot )?(?:luc|khoi hanh|xuat phat)|dong thoi/.test(r.s);
  // "Đi ngược chiều trên quãng đường..." là đề rút gọn quen thuộc; xe nào đi trước thì đề phải nói, và khi đó thôi.
  if (!together && !(/nguoc chieu|ve phia nhau/.test(r.s) && /cach nhau|quang duong/.test(r.s) && !/truoc|sau do/.test(r.s))) return null;
  const q_ = /hoi\b(.*)$/.exec(r.s)?.[1] ?? r.s.split(/[.?](?= )/).filter((x) => /[a-z]/.test(x)).pop()!;
  if (!/(?:sau (?:bao lau|may gio|may phut|bao nhieu (?:gio|phut)))|(?:bao lau|may gio) .*(?:gap|kip)/.test(q_) || !/gap|kip/.test(q_)) return null;
  // Đề còn hỏi thêm chỗ gặp thì một mình thời gian là trả lời thiếu.
  if (/cach [ab]\b|quang duong|bao nhieu (?:km|met|ki lo met)/.test(q_)) return null;
  const chase = /duoi|cung chieu/.test(r.s);
  const opposite = /nguoc chieu|den a\b|ve a\b|ve phia nhau/.test(r.s) || (/tu a\b/.test(r.s) && /tu b\b/.test(r.s) && !chase);
  if (chase === opposite) return null;
  const vu = v[0].unit!.s;
  if (v[1].unit!.s !== vu) return null;
  const base = VUNIT[vu];
  if (!base || s[0].unit!.f !== UNITS[base.s].f) return null;
  const b = new Build();
  const i1 = b.given("v1", v[0], vu), i2 = b.given("v2", v[1], vu);
  b.given("s", s[0], base.s);
  let fast = i1, slow = i2;
  if (chase) {
    // Xe đuổi phải là xe nhanh hơn, và đề phải nói rõ xe nào đuổi.
    if (cmp(v[0].v, v[1].v) === 0) return { ask: { say: "Hai xe cùng vận tốc thì không đuổi kịp được. Con xem lại đề nhé." } };
    if (cmp(v[0].v, v[1].v) < 0) [fast, slow] = [i2, i1];
    const k = fast === "v1" ? 0 : 1;
    const sent = r.s.split(/\./);
    const chaser = sent.some((part) => new RegExp(`duoi (?:theo|kip)?[^#]*#(\\d+)`).test(part) && +/duoi (?:theo|kip)?[^#]*#(\d+)/.exec(part)![1] === r.q.indexOf(v[k]))
      || new RegExp(`#${r.q.indexOf(v[k])} ,? ?(?:de )?duoi`).test(r.s);
    if (!chaser) return null;
    b.calc("moi", `${fast} - ${slow}`, vu);
  } else b.calc("moi", "v1 + v2", vu);
  b.calc("kq", "s / moi", base.t);
  if (!tidy(b.v("kq"))) return null;
  b.board({ id: "d", kind: "bars", rows: [{ id: "r", label: chase ? "Khoảng cách" : "Quãng đường", segs: [{ id: "g", size: "s", tag: "{s}" }] }, { id: "m", label: `Trong 1 ${base.t}`, segs: chase ? [{ id: "g1", size: "moi" }] : [{ id: "g1", size: i1, tag: `{${i1}}` }, { id: "g2", size: i2, tag: `{${i2}}` }] }], alt: chase ? "Khoảng cách ban đầu và phần rút ngắn mỗi đơn vị thời gian." : "Hai xe đi lại gần nhau từ hai đầu." });
  b.step("Hai xe đi thế nào?", chase ? "Một xe đi trước, xe sau đuổi theo cùng chiều." : "Hai xe đi lại gần nhau và khởi hành cùng lúc.", {
    board: cue("d", ["r", "m"]),
    ask: choice(`Mỗi ${base.t} khoảng cách giữa hai xe giảm bao nhiêu?`, chase ? "Bằng hiệu hai vận tốc" : "Bằng tổng hai vận tốc", [[chase ? "Bằng tổng hai vận tốc" : "Bằng hiệu hai vận tốc", chase ? "Xe trước cũng chạy tiếp, nên chỉ rút ngắn phần hơn." : "Cả hai đều tiến về phía nhau nên cộng lại."], ["Bằng vận tốc một xe", "Cả hai xe đều đang chạy."]], "Cả hai xe đều chuyển động.", chase ? "Xe sau hơn xe trước bao nhiêu thì gần thêm bấy nhiêu." : "Xe này đi một đoạn, xe kia cũng đi một đoạn.", r.problem.length),
    help: help(chase ? "Hai bạn chạy cùng chiều, bạn sau chỉ gần thêm phần chạy nhanh hơn." : "Hai bạn đi lại phía nhau, mỗi bạn góp một đoạn đường.", [mini("Nhìn một đơn vị thời gian."), mini(chase ? "Lấy phần hơn của xe sau." : "Gộp hai đoạn lại.")], [mini(chase ? "Ví dụ sau đi 10, trước đi 6, gần thêm 4." : "Ví dụ mỗi bạn đi 2 và 3, gần thêm 5.")]),
  });
  b.step(chase ? "Phần rút ngắn" : "Tổng vận tốc", chase ? "Tìm mỗi đơn vị thời gian xe sau gần thêm bao nhiêu." : "Gộp đoạn đường hai xe đi trong một đơn vị thời gian.", {
    board: cue("d", ["m"], ["m"]),
    ask: num(`Mỗi ${base.t} khoảng cách giảm mấy ${base.s}?`, "moi", chase ? "Lấy vận tốc lớn trừ vận tốc bé." : "Cộng hai vận tốc.", chase ? `Con tính {${fast}} − {${slow}}.` : "Con tính {v1} + {v2}.", [[chase ? "v1 + v2" : `${cmp(v[0].v, v[1].v) >= 0 ? "v1 - v2" : "v2 - v1"}`, chase ? "Cùng chiều thì trừ." : "Đi ngược chiều thì cộng."]]),
    after: { write: chase ? `{${fast}} − {${slow}} = {moi.u}` : "{v1} + {v2} = {moi.u}" },
    help: help("Đoạn đường hai xe làm ngắn đi trong một đơn vị thời gian.", [mini("Xe thứ nhất đi {v1.u}."), mini("Xe thứ hai đi {v2.u}.")], [mini("Ví dụ hai xe đi 30 và 20."), mini(chase ? "Phần hơn:" : "Tổng:", chase ? "30 − 20 = 10" : "30 + 20 = 50")]),
  });
  b.step("Tính thời gian", `Cả khoảng cách {s.u} được thu hẹp dần mỗi ${base.t}.`, {
    board: cue("d", ["r", "m"], ["r"]),
    ask: num(`Sau mấy ${base.t} thì gặp nhau?`, "kq", "Xem khoảng cách chứa mấy lần phần thu hẹp.", "Con tính {s} : {moi}.", [["s * moi", "Con nhân rồi. Muốn biết mấy lần thì chia."]]),
    after: { write: "Thời gian: {s} : {moi} = {kq.u}" },
    help: help(`Cứ mỗi ${base.t} lại gần thêm một đoạn, hết khoảng cách là gặp.`, [mini("Khoảng cách {s.u}."), mini("Mỗi lần thu hẹp {moi.u}.")], [mini("Ví dụ cách 20, mỗi giờ gần 5."), mini("Số giờ:", "20 : 5 = 4")]),
  });
  const n1 = add(v[0].v, q(5)), n2 = add(v[1].v, q(5));
  const closing = chase ? b.v("moi") : add(n1, n2);
  const dist = fmt(mul(closing, q(3)));
  const twin = chase ? `Hai xe cùng xuất phát một lúc, cách nhau ${dist} ${base.s}. Xe đi trước có vận tốc ${fmt(fast === "v1" ? n2 : n1)} ${vu}, xe sau đuổi theo với vận tốc ${fmt(fast === "v1" ? n1 : n2)} ${vu}. Hỏi sau mấy ${base.t} xe sau đuổi kịp xe trước?`
    : `Hai xe cách nhau ${dist} ${base.s}, cùng khởi hành một lúc và đi ngược chiều với vận tốc ${fmt(n1)} ${vu} và ${fmt(n2)} ${vu}. Hỏi sau mấy ${base.t} hai xe gặp nhau?`;
  return lesson(b, { kind: chase ? "chuyen-dong-duoi-kip" : "chuyen-dong-nguoc-chieu", title: chase ? "Đuổi kịp" : "Gặp nhau", problem: r.problem, given: [`Cách nhau {s.u}`, `Vận tốc: {${i1}.u} và {${i2}.u}`], wants: "Sau bao lâu gặp nhau?",
    recap: chase ? "Cùng chiều: khoảng cách chia hiệu vận tốc." : "Ngược chiều: khoảng cách chia tổng vận tốc.", twin });
}

// ---- Tiền -----------------------------------------------------------------------------------------------------------
const NOTES = [100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000, 200000, 500000];
function solveMoney(r: Read): SolveResult {
  const pairs: [number, number][] = [];
  let s = r.s.replace(/#(\d+) (?:to(?: tien)?|dong tien)(?: (?:loai|menh gia))? #(\d+)/g, (_a, i, j) => { pairs.push([+i, +j]); return " "; });
  if (!pairs.length || pairs.length > 3 || pairs.length * 2 !== r.q.length) return null;
  const tail = /(?:hoi|tinh)\b.*(?:tat ca (?:bao nhieu|may) (?:tien|dong|nghin)|(?:bao nhieu|may) (?:tien|dong))/.exec(s);
  if (!tail) return null;
  if (!onlyWords(s, words("me bo ba ong an ban be lan nam mai hoa minh co chu bac tui vi heo dat tien to va tat ca tong cong hoi tinh bao nhieu may dong trong la cua em con lon mot"))) return null;
  if (pairs.some(([i, j]) => r.q[i].unit || !isInt(r.q[i].v) || r.q[i].v.n < 1 || r.q[i].v.n > 100 || r.q[j].unit?.s !== "đồng" || !isInt(r.q[j].v) || !NOTES.includes(r.q[j].v.n))) return null;
  if (new Set(pairs.map(([, j]) => r.q[j].v.n)).size !== pairs.length) return null;
  const b = new Build();
  const ids = pairs.map(([i, j], k) => {
    b.given(`n${k}`, r.q[i]); b.given(`g${k}`, r.q[j], "đồng");
    b.calc(`t${k}`, `n${k} * g${k}`, "đồng");
    return `t${k}`;
  });
  if (pairs.length > 1) b.calc("tong", ids.join(" + "), "đồng");
  b.board({ id: "b", kind: "table", cols: ["Số tờ", "Mỗi tờ", "Thành tiền"], rows: pairs.map((_, k) => ({ id: `r${k}`, cells: [`{n${k}}`, `{g${k}.u}`, `{t${k}.u}`] })), alt: "Bảng đếm tiền theo từng loại tờ." });
  if (pairs.length === 1) b.step("Đề hỏi gì?", "Con đọc câu hỏi cuối của đề nhé.", {
    board: cue("b", ["head", "r0"]),
    ask: choice("Đề muốn con tìm gì?", "Tổng số tiền", [["Số tờ tiền", "Số tờ đề đã cho rồi."], ["Giá trị một tờ", "Giá một tờ đề cũng cho rồi."]], "Tìm chữ \"bao nhiêu\".", "Câu cuối hỏi về tiền của tất cả các tờ.", r.problem.length + 1),
    help: help("Đề cho số tờ và giá mỗi tờ, hỏi tất cả tiền.", [mini("Đọc câu hỏi."), mini("Tìm điều chưa biết.")], [mini("Ví dụ hỏi có bao nhiêu kẹo thì tìm số kẹo.")]),
  });
  b.step("Tính thế nào?", "Mỗi loại tờ tiền mình tính riêng, rồi mới gộp lại.", {
    board: cue("b", ["head", ...pairs.map((_, k) => `r${k}`)]),
    ask: choice("Tiền của một loại tờ tính bằng cách nào?", "Số tờ × giá trị mỗi tờ", [["Số tờ + giá trị mỗi tờ", "Mỗi tờ đều đáng giá như nhau, nên nhân."], ["Giá trị mỗi tờ − số tờ", "Càng nhiều tờ thì tiền càng nhiều."]], "Mỗi tờ cùng loại giá trị giống nhau.", "Nhiều nhóm bằng nhau thì nhân.", r.problem.length),
    help: help("Đếm tiền như đếm nhóm bằng nhau.", [mini("Một tờ bằng một nhóm."), mini("Nhiều nhóm như nhau thì nhân.")], [mini("Ví dụ 4 tờ 1 000 đồng."), mini("Nhân lên.", "4 × 1 000 = 4 000")]),
  });
  pairs.forEach((_, k) => b.step(`Tiền loại ${k + 1}`, `Loại này có {n${k}} tờ, mỗi tờ {g${k}.u}.`, {
    board: cue("b", [`r${k}`], [`r${k}`]),
    ask: num(`Loại này được bao nhiêu tiền?`, `t${k}`, "Nhân số tờ với giá trị một tờ.", `Con tính {n${k}} × {g${k}}.`, [[`n${k} + g${k}`, "Mỗi tờ đều có giá như nhau nên nhân."]]),
    after: { write: `{n${k}} × {g${k}} = {t${k}.u}` },
    help: help("Đếm thêm từng tờ cũng ra, nhân thì nhanh hơn.", [mini(`Một tờ là {g${k}.u}.`), mini(`Có {n${k}} tờ.`)], [mini("Ví dụ 3 tờ 2 000 đồng."), mini("Nhân.", "3 × 2 000 = 6 000")]),
  }));
  if (pairs.length > 1) b.step("Gộp tất cả", "Giờ gộp tiền các loại lại.", {
    board: cue("b", ["head"]),
    ask: num("Tất cả là bao nhiêu tiền?", "tong", "Cộng tiền của từng loại.", `Con tính ${ids.map((i) => `{${i}}`).join(" + ")}.`, [["t0", "Đó mới là một loại tờ tiền."]]),
    after: { write: `${ids.map((i) => `{${i}}`).join(" + ")} = {tong.u}` },
    help: help("Tiền các loại đều là đồng nên cộng được.", [mini("Lấy loại thứ nhất."), mini("Cộng thêm loại tiếp theo.")], [mini("Ví dụ 4 000 đồng và 6 000 đồng."), mini("Cộng.", "4 000 + 6 000 = 10 000")]),
  });
  const twin = `Mẹ có ${pairs.map(([i, j]) => `${r.q[i].v.n + 1} tờ ${fmt(r.q[j].v)} đồng`).join(" và ")}. Hỏi mẹ có tất cả bao nhiêu tiền?`;
  return lesson(b, { kind: "dem-tien", title: "Đếm tiền", problem: r.problem, given: pairs.map((_, k) => `{n${k}} tờ {g${k}.u}`), wants: "Tất cả bao nhiêu tiền?", recap: "Nhân số tờ với giá mỗi tờ, rồi cộng các loại lại.", twin });
}

// ---- Tỉ lệ bản đồ ---------------------------------------------------------------------------------------------------
function solveMap(r: Read): SolveResult {
  if (!/ban do/.test(r.s)) return null;
  let N: Q | null = null, ni = -1, one = -1;
  let s = r.s.replace(/ti le (?:ban do )?(?:la )?#(\d+)(?: ?: ?#(\d+))?/, (_a, i, j) => {
    if (j !== undefined) { one = +i; ni = +j; if (toNumber(r.q[one].v) === 1 && !r.q[one].unit) N = r.q[ni].v; }
    else { one = +i; const v = r.q[one].v; if (v.n === 1 && r.q[one].raw.includes("/")) N = q(v.d); }
    return " ";
  });
  const scale = N as Q | null;
  if (!scale || !isInt(scale) || scale.n < 2 || r.q.length !== (ni >= 0 ? 3 : 2)) return null;
  const x = r.q.find((_, i) => i !== one && i !== ni)!;
  if (x.unit?.dim !== "len" || cmp(x.v, q(0)) <= 0) return null;
  let want: Unit | null = null;
  s = s.replace(/(?:bao nhieu|theo(?: don vi)?|bang) (ki ?lo ?met|km|(?:xang|cen) ?ti ?met|cm|met|mm|m|dm)(?![a-z])/, (_a, u) => { want = readUnit(u)?.unit ?? null; return " bao nhieu "; });
  const w = want as Unit | null;
  if (!w) return null;
  const q_ = /(?:hoi|tinh)\b(.*)$/.exec(s)?.[1] ?? "";
  const askReal = /that|thuc te|ngoai thuc/.test(q_) && !/tren ban do/.test(q_), askMap = /tren ban do/.test(q_) && !/that|thuc/.test(q_);
  if (askReal === askMap) return null;
  s = s.replace(/#\d+/g, " ");
  if (!onlyWords(s, words("hoi tinh tren ban do ti le quang duong khoang cach do duoc dai rong that thuc te ngoai tu a b den la bao nhieu cua mot chieu san truong khu dat manh vuon thanh pho giua hai ab"))) return null;
  // Đề cho phải đúng phía còn lại.
  if (askReal && !/tren ban do|do duoc/.test(r.s)) return null;
  if (askMap && !/that|thuc/.test(r.s.replace(/(?:hoi|tinh)\b.*$/, ""))) return null;
  const b = new Build();
  if (ni >= 0) b.given("tl", r.q[ni]);
  else b.constant("tl", r.q[one].raw.split("/")[1].trim(), String(scale.n));
  b.given("d", x, x.unit!.s);
  const U = x.unit!;
  if (askReal) {
    b.calc("cung", "d * tl", U.s);
    const k = w.f / U.f;
    b.calc("k", String(k >= 1 ? k : 1 / k));
    b.calc("kq", k >= 1 ? "cung / k" : "cung * k", w.s);
  } else {
    const k = U.f / w.f;
    b.calc("k", String(k >= 1 ? k : 1 / k));
    b.calc("cung", k >= 1 ? "d * k" : "d / k", w.s);
    b.calc("kq", "cung / tl", w.s);
  }
  if (!tidy(b.v("kq")) || !tidy(b.v("cung"))) return null;
  b.board({ id: "b", kind: "table", cols: ["", "Trên bản đồ", "Ngoài thật"], rows: [{ id: "r", cells: ["Tỉ lệ", "1", "{tl}"] }, { id: "v", cells: ["Độ dài", askReal ? "{d.u}" : "{kq.u}", askReal ? "{kq.u}" : "{d.u}"] }], alt: "Bảng so độ dài trên bản đồ và ngoài thật." });
  b.step("Tỉ lệ nói gì?", "Tỉ lệ cho biết độ dài thật gấp bao nhiêu lần trên bản đồ.", {
    board: cue("b", ["head", "r"]),
    ask: choice("Đường ngoài thật so với trên bản đồ thế nào?", "Dài hơn, gấp {tl} lần", [["Ngắn hơn", "Bản đồ thu nhỏ đường thật lại."], ["Dài bằng nhau", "Nếu bằng nhau thì bản đồ to như đất thật."]], "Bản đồ là hình thu nhỏ.", "Số sau dấu hai chấm cho biết thu nhỏ mấy lần.", r.problem.length),
    help: help("Bản đồ là ảnh thu nhỏ của đất thật.", [mini("1 đơn vị trên giấy ứng với nhiều đơn vị ngoài thật."), mini("Số lần là số ghi trong tỉ lệ.")], [mini("Ví dụ tỉ lệ 1 : 100 thì 1 cm ứng với 100 cm.")]),
  });
  const first = () => b.step(askReal ? "Phóng to độ dài" : "Đổi đơn vị", askReal ? `Độ dài thật tính theo ${U.s} thì lấy số đo nhân với {tl}.` : `Đổi đường thật ra ${w.s} cho dễ tính.`, {
    board: cue("b", ["v"]),
    ask: num(askReal ? `Độ dài thật là bao nhiêu ${U.s}?` : `{d.u} bằng bao nhiêu ${w.s}?`, "cung", askReal ? "Lấy độ dài trên bản đồ nhân số lần." : "Nhớ quan hệ giữa hai đơn vị.", askReal ? "Con tính {d} × {tl}." : (U.f >= w.f ? "Con lấy {d} nhân {k}." : "Con lấy {d} chia {k}."), askReal ? [["tl / d", "Đường thật phải dài hơn nên nhân."]] : []),
    after: { write: askReal ? "{d} × {tl} = {cung.u}" : "{d.u} = {cung.u}" },
    help: help(askReal ? "Đường thật dài gấp nhiều lần nên nhân." : "Cùng một đơn vị thì mới chia được.", [mini("Xem số đo đề cho."), mini(askReal ? "Nhân với số trong tỉ lệ." : "Đổi ra đơn vị cần trả lời.")], [mini("Ví dụ 2 cm, tỉ lệ 1 : 100."), mini("Ngoài thật:", "2 × 100 = 200 cm")]),
  });
  first();
  b.step(askReal ? "Đổi ra đơn vị hỏi" : "Thu nhỏ lại", askReal ? `Đề hỏi theo ${w.s} nên con đổi nhé.` : "Trên bản đồ thu nhỏ {tl} lần.", {
    board: cue("b", ["v"]),
    ask: num(askReal ? `Độ dài thật là bao nhiêu ${w.s}?` : `Trên bản đồ dài bao nhiêu ${w.s}?`, "kq", askReal ? "Sang đơn vị lớn thì chia, sang đơn vị bé thì nhân." : "Thu nhỏ nhiều lần thì chia.", askReal ? (w.f >= U.f ? "Con lấy {cung} chia {k}." : "Con lấy {cung} nhân {k}.") : "Con tính {cung} : {tl}.", askReal ? [] : [["cung * tl", "Trên bản đồ phải nhỏ hơn nên chia."]]),
    after: { write: askReal ? "Độ dài thật: {kq.u}" : "{cung} : {tl} = {kq.u}" },
    help: help(askReal ? "Đổi đơn vị không làm đường dài ra, chỉ đổi cách viết." : "Bản đồ nhỏ hơn thật nên chia.", [mini(askReal ? "Đang có {cung.u}." : "Đường thật là {cung.u}."), mini(askReal ? "Đổi sang đơn vị đề hỏi." : "Chia cho số trong tỉ lệ.")], [mini("Ví dụ 500 cm là 5 m.")]),
  });
  const twin = askReal
    ? `Trên bản đồ tỉ lệ 1 : ${fmt(scale)}, quãng đường đo được ${fmt(add(x.v, q(2)))} ${U.s}. Hỏi độ dài thật là bao nhiêu ${w.s}?`
    : `Trên bản đồ tỉ lệ 1 : ${fmt(scale)}, một quãng đường thật dài ${fmt(mul(x.v, q(2)))} ${U.s}. Hỏi trên bản đồ quãng đường đó dài bao nhiêu ${w.s}?`;
  return lesson(b, { kind: askReal ? "ban-do-that" : "ban-do-thu", title: "Tỉ lệ bản đồ", problem: r.problem, given: ["Tỉ lệ 1 : {tl}", askReal ? "Trên bản đồ: {d.u}" : "Ngoài thật: {d.u}"], wants: askReal ? "Độ dài thật là bao nhiêu?" : "Trên bản đồ dài bao nhiêu?",
    recap: askReal ? "Độ dài thật bằng độ dài trên bản đồ nhân số lần thu nhỏ." : "Độ dài trên bản đồ bằng độ dài thật chia số lần thu nhỏ.", twin });
}

function solveMeasure(problem: string): SolveResult {
  const p = problem.normalize("NFC").trim();
  const time = solveElapsed(p) ?? solveShift(p);
  if (time) return time;
  const r = read(p);
  if (!r || !r.q.length) return null;
  return solveClock(r) ?? solveMoney(r) ?? solveMap(r) ?? solveConvert(r) ?? solveCompare(r) ?? solveSum(r) ?? solveMotion(r);
}

export const solvers: Solver[] = [{
  id: "measure",
  solve(problem) { try { return solveMeasure(problem); } catch { return null; } },
}];

export const samples: { text: string; answer: string; kind: string }[] = [
  { text: "3 m 5 cm = ... cm", answer: "305", kind: "doi-don-vi-ghep" },
  { text: "Đổi 5,2 km ra m", answer: "5 200", kind: "doi-don-vi" },
  { text: "135 phút = ... giờ ... phút", answer: "15", kind: "doi-don-vi-hai-phan" },
  { text: "Từ 7 giờ 15 phút đến 8 giờ 5 phút là bao lâu?", answer: "50", kind: "thoi-gian-troi" },
  { text: "8 giờ kém 15 phút là mấy giờ mấy phút?", answer: "45", kind: "gio-kem" },
  { text: "Một ô tô đi với vận tốc 45 km/giờ trong 3 giờ. Tính quãng đường ô tô đi được.", answer: "135", kind: "chuyen-dong-quang-duong" },
  { text: "Quãng đường AB dài 180 km. Cùng lúc, một ô tô đi từ A đến B với vận tốc 50 km/giờ và một xe máy đi từ B đến A với vận tốc 40 km/giờ. Hỏi sau mấy giờ hai xe gặp nhau?", answer: "2", kind: "chuyen-dong-nguoc-chieu" },
  { text: "Mẹ có 2 tờ 10000 đồng và 3 tờ 5000 đồng. Hỏi mẹ có tất cả bao nhiêu tiền?", answer: "35 000", kind: "dem-tien" },
  { text: "Trên bản đồ tỉ lệ 1 : 1000, quãng đường đo được 5 cm. Hỏi độ dài thật là bao nhiêu mét?", answer: "50", kind: "ban-do-that" },
];
