// Phép tính gõ thẳng: đặt tính, thứ tự phép tính, tìm x, phân số, làm tròn, so sánh, phần trăm.
// Đọc rất chặt: cả đề phải đúng khuôn, thừa một chữ lạ là trả null.
import type { Board, Solver, SolveResult } from "../contract.ts";
import { cmp, fmt, parseQ, q, type Q } from "../num.ts";
import { Bld, cap, computeStep, introStep, itemsBoard, makeTwin, pickStep, SIGN, chain, type Op, type Stage } from "./b-lesson.ts";
import { picture, type Row } from "./b-common.ts";
import type { BoardCue } from "../contract.ts";
import { columnLesson, decimalsOf } from "./b-column.ts";

const NUM = String.raw`\d{1,3}(?:[ .]\d{3})+(?:,\d{1,3})?|\d+(?:,\d{1,3})?`;
const FRAC = String.raw`\d+\s*/\s*\d+`;

function num(raw: string): Q | null {
  if (/^0\d/.test(raw) || /,000$/.test(raw)) return null;
  if (raw.includes("/")) { const v = parseQ(raw); return v; }
  return parseQ(raw.replace(/[ .](?=\d{3})/g, ""));
}

type Read = { text: string; body: string; lead: string };
/** Bỏ lời dẫn ("Tính:", "= ?"), giữ phần toán. */
function read(problem: string): Read {
  const text = problem.normalize("NFC").replace(/[\u00a0\u202f]/g, " ").replace(/\s+/g, " ").trim();
  let body = text.toLocaleLowerCase("vi");
  let lead = "";
  const m = /^((?:(?:con|em|bạn)? ?(?:hãy|giúp mình|giúp con|giúp em)? ?)?(?:đặt tính rồi tính|dat tinh roi tinh|tính giá trị(?: của)? biểu thức|tinh gia tri(?: cua)? bieu thuc|tính nhẩm|tinh nham|tính nhanh|tính|tinh|tìm x(?: biết)?|tim x(?: biet)?|tìm y(?: biết)?|tim y(?: biet)?)\s*:?\s*)/.exec(body);
  if (m) { lead = m[1].trim(); body = body.slice(m[0].length); }
  body = body.replace(/\s*(?:(?:=\s*(?:\?|\.{2,}|…|_+)?)|(?:bằng|bang) (?:bao nhiêu|bao nhieu|mấy|may))?\s*[?.]*\s*$/, "").trim();
  return { text, body, lead };
}

type Tok = { t: "n"; raw: string; v: Q } | { t: "op"; op: Op } | { t: "(" | ")" } | { t: "x"; name: string } | { t: "=" };

function tokens(body: string): Tok[] | null {
  const re = new RegExp(String.raw`\s*(?:(?<f>${FRAC})|(?<n>${NUM})|(?<p>[()])|(?<e>=)|(?<o>[+\-−–×*·:÷x])|(?<u>[y?□]))`, "uy");
  const out: Tok[] = [];
  let at = 0;
  while (at < body.length) {
    re.lastIndex = at;
    const m = re.exec(body);
    if (!m) return null;
    const g = m.groups!;
    at = re.lastIndex;
    if (g.f || g.n) { const raw = g.f ?? g.n, v = num(raw); if (!v) return null; out.push({ t: "n", raw, v }); }
    else if (g.p) out.push({ t: g.p as "(" });
    else if (g.e) out.push({ t: "=" });
    else if (g.u) out.push({ t: "x", name: g.u });
    else {
      const prev = out[out.length - 1];
      // "x" là dấu nhân khi đứng sau một số hoặc ẩn; còn lại là số cần tìm.
      if (g.o === "x" && !(prev && (prev.t === "n" || prev.t === "x" || prev.t === ")"))) out.push({ t: "x", name: "x" });
      else out.push({ t: "op", op: "+" === g.o ? "+" : "-−–".includes(g.o) ? "-" : ":÷".includes(g.o) ? "/" : "*" });
    }
  }
  return out;
}

const WRONG = { say: "Con xem lại số của đề nhé: hình như chưa đúng." };

// ---- Một phép tính ------------------------------------------------------------------------------------------------

function binary(problem: string, op: Op, a: Tok & { t: "n" }, c: Tok & { t: "n" }): SolveResult {
  const x = a.v, y = c.v;
  if (op === "/" && y.n === 0) return { ask: { say: "Không chia được cho 0. Con xem lại đề giúp mình nhé." } };
  if (op === "-" && cmp(x, y) < 0) return { ask: { say: "Số trừ đang lớn hơn số bị trừ. Con xem lại đề nhé." } };
  const ints = x.d === 1 && y.d === 1;
  const [i, j] = [x.n, y.n];
  if (ints && (((op === "+" && i + j <= 20) || (op === "-" && i <= 20)) && i > 0 && j > 0)) return small(problem, op, a, c);
  if (ints && op === "*" && i >= 1 && j >= 1 && i <= 10 && j <= 10) return small(problem, op, a, c);
  if (ints && op === "/" && j >= 2 && j <= 9 && i <= 60 && i >= j && i % j === 0 && i / j <= 9) return small(problem, op, a, c);
  // Số bị chia bé hơn số chia (thương là phân số hay số thập phân): không đoán cách viết.
  if (ints && op === "/" && i < j) return null;
  return columnLesson(problem, op, a.raw, x, c.raw, y);
}

/** Qua mười: tách một số để làm tròn mười trước, nhìn trên chấm. */
function overTen(problem: string, op: "+" | "-", a: Tok & { t: "n" }, c: Tok & { t: "n" }): SolveResult {
  const b = new Bld();
  b.given("a", a.raw, a.v); b.given("b", c.raw, c.v);
  b.calc("r", `a ${op} b`);
  const i = b.int("a"), j = b.int("b"), ten = b.lit(10);
  const line = `{a} ${SIGN[op]} {b}`;
  const add = op === "+";
  const [big, small] = add && j > i ? ["b", "a"] : ["a", "b"];
  const step1 = b.lit(add ? 10 - b.int(big) : i % 10);
  const left = b.calc("conlai", `${small === "a" ? "a" : "b"} - ${step1}`);
  b.boards.push(add
    ? itemsBoard("dv", "Hai nhóm chấm tròn", [{ id: "g1", count: big }, { id: "g2", count: small }])
    : itemsBoard("dv", "Một nhóm chấm tròn", [{ id: "g1", count: "a" }]));
  b.boards.push(add
    ? itemsBoard("sau", "Một nhóm đã đủ mười và phần còn lại", [{ id: "muoi", count: ten }, { id: "du", count: left }])
    : itemsBoard("sau", "Còn mười chấm, gạch tiếp phần còn phải bớt", [{ id: "muoi", count: ten, crossed: left }]));
  const first: BoardCue = { use: "dv", reveal: add ? ["g1", "g2"] : ["g1"] };
  b.step({
    title: add ? "Làm cho tròn mười" : "Bớt cho về mười",
    say: add ? `Mình gộp cho đủ mười trước. {${big}} còn thiếu mấy?` : `Mình bớt làm hai lần, lần đầu cho về mười.`,
    write: line,
    board: first,
    ask: {
      kind: "number", prompt: add ? `{${big}} thêm mấy thì được {${ten}}?` : `{a} bớt mấy thì còn {${ten}}?`, answer: step1,
      hints: add ? [`Đếm tiếp từ {${big}} cho tới mười.`, `Xoè mười ngón, gập {${big}} ngón. Đếm ngón còn lại.`] : [`Nhìn phần lẻ của {a}, ngoài một chục.`, `Tách {a} thành một chục và phần lẻ. Bớt đúng phần lẻ.`],
    },
    after: { write: add ? `{${big}} + {${step1}} = {${ten}}` : `{a} − {${step1}} = {${ten}}`, board: { use: "sau", reveal: ["muoi"], focus: ["muoi"] } },
    help: {
      again: add ? "Mười là mốc dễ cộng nhất, nên mình lấp cho đầy mười trước." : "Về đúng mười rồi thì bớt tiếp rất dễ.",
      split: [{ say: add ? `Bắt đầu từ {${big}}.` : "Bắt đầu từ số chấm đang có." }, { say: "Đếm từng cái cho tới mười." }],
    },
  });
  b.step({
    title: add ? "Cộng phần còn lại" : "Bớt nốt phần còn lại",
    say: add ? `{${small}} đã cho đi {${step1}}. Con xem còn lại mấy rồi cộng vào mười.` : `Cần bớt {b}, đã bớt {${step1}}. Con bớt nốt từ mười.`,
    board: { use: "sau", reveal: add ? ["muoi", "du"] : ["muoi"], focus: add ? ["du"] : ["muoi"] },
    ask: {
      kind: "number", prompt: `${line} = ?`, answer: "r",
      hints: add ? [`Mười chấm rồi, thêm mấy chấm ở nhóm bên cạnh?`, `Đọc: mười, rồi đếm tiếp từng chấm của nhóm nhỏ.`] : [`Mười chấm, gạch đi mấy chấm nữa?`, `Đếm những chấm chưa bị gạch.`],
      traps: [{ calc: add ? "a - b" : "a + b", say: add ? "Con vừa trừ. Đề là phép cộng." : "Con vừa cộng. Đề là phép trừ." }].filter(() => !add || i > j),
    },
    after: { write: `${line} = {r}`, board: { use: "sau", focus: add ? ["muoi", "du"] : ["muoi"] } },
    help: {
      again: add ? "Số chấm không đổi, mình chỉ chuyển vài chấm sang cho tròn." : "Bớt hai lần nhỏ cũng bằng bớt một lần lớn.",
      split: [{ say: add ? "Nhìn nhóm mười." : "Nhìn mười chấm." }, { say: add ? "Đếm tiếp nhóm còn lại." : "Gạch tiếp rồi đếm chấm còn." }],
    },
  });
  return b.lesson({ kind: `${add ? "cong" : "tru"}-nho`, title: add ? "Cộng qua mười" : "Trừ qua mười", problem, given: [line], wants: "Kết quả phép tính", recap: add ? "Lấp đầy mười trước, rồi cộng phần còn lại." : "Bớt cho về mười trước, rồi bớt phần còn lại." });
}

/** Số nhỏ: đếm bằng đồ vật. */
function small(problem: string, op: Op, a: Tok & { t: "n" }, c: Tok & { t: "n" }): SolveResult {
  const [i, j] = [a.v.n, c.v.n];
  if (op === "+" && i < 10 && j < 10 && i + j > 10) return overTen(problem, op, a, c);
  if (op === "-" && i > 10 && i < 20 && j < 10 && i % 10 > 0 && j > i % 10) return overTen(problem, op, a, c);
  const b = new Bld();
  b.given("a", a.raw, a.v); b.given("b", c.raw, c.v);
  b.calc("r", `a ${op} b`);
  const line = `{a} ${SIGN[op]} {b}`;
  let groups = ["g1"];
  if (op === "+") { b.boards.push(itemsBoard("dv", "Hai nhóm chấm tròn", [{ id: "g1", count: "a", label: "Số đầu" }, { id: "g2", count: "b", label: "Thêm" }])); groups = ["g1", "g2"]; }
  else if (op === "-") b.boards.push(itemsBoard("dv", "Chấm tròn, gạch bớt đi", [{ id: "g1", count: "a", crossed: "b" }]));
  else if (op === "*") {
    const all = i * j <= 60;
    groups = Array.from({ length: all ? j : 1 }, (_, k) => `g${k + 1}`);
    b.boards.push(itemsBoard("dv", all ? "Các nhóm chấm tròn bằng nhau" : "Một nhóm chấm tròn", groups.map((id) => ({ id, count: "a" }))));
  } else b.boards.push(itemsBoard("dv", "Đống chấm cần chia", [{ id: "g1", count: "a" }]));
  const say: Record<Op, string> = {
    "+": "Mình xếp hai nhóm chấm. Gộp lại rồi đếm nhé.",
    "-": "Mình bày chấm ra, rồi gạch bớt đi.",
    "*": "Mỗi nhóm có số chấm bằng nhau. Con nhìn các nhóm nhé.",
    "/": "Mình bày chấm ra, rồi chia thành các phần bằng nhau.",
  };
  let after: BoardCue = { use: "dv", focus: groups };
  if (op === "/") {
    const parts = Array.from({ length: j }, (_, k) => `p${k + 1}`);
    b.boards.push(itemsBoard("chia", "Chấm đã chia thành các phần bằng nhau", parts.map((id) => ({ id, count: "r" }))));
    after = { use: "chia", reveal: parts };
  }
  const st: Stage = { title: "Tìm kết quả", op, x: "a", y: "b", out: "r", what: "kết quả", why: "", cue: { use: "dv", focus: groups }, after };
  chain(b, [st], { say: say[op], cue: { use: "dv", reveal: groups }, write: line, given: [line], wants: "kết quả phép tính" });
  return b.lesson({ kind: `${{ "+": "cong", "-": "tru", "*": "nhan", "/": "chia" }[op]}-nho`, title: "Tính số nhỏ", problem, given: [line], wants: "Kết quả phép tính", recap: { "+": "Gộp hai nhóm lại rồi đếm.", "-": "Gạch phần bớt đi rồi đếm phần còn.", "*": "Lấy một nhóm nhiều lần.", "/": "Chia đều rồi đếm một phần." }[op] });
}

// ---- Nhiều phép tính: nhân chia trước, cộng trừ sau -----------------------------------------------------------------

type Node = { id: string } | { op: Op; l: Node; r: Node; lit: [string, string] };

function expression(problem: string, toks: Tok[]): SolveResult {
  const b = new Bld();
  let at = 0, count = 0;
  const atom = (): Node | null => {
    const t = toks[at++];
    if (t?.t === "(") { const v = sum(); return v && toks[at++]?.t === ")" ? v : null; }
    if (t?.t !== "n" || t.raw.includes("/")) return null;
    return { id: b.given(`n${++count}`, t.raw, t.v) };
  };
  const level = (ops: Op[], next: () => Node | null) => (): Node | null => {
    let l = next();
    while (l) {
      const t = toks[at];
      if (t?.t !== "op" || !ops.includes(t.op)) break;
      at++;
      const lit: [string, string] = [lastId(l), ""];
      const r = next();
      if (!r) return null;
      lit[1] = firstId(r);
      l = { op: t.op, l, r, lit };
    }
    return l;
  };
  const lastId = (n: Node): string => ("id" in n ? n.id : lastId(n.r));
  const firstId = (n: Node): string => ("id" in n ? n.id : firstId(n.l));
  const prod = level(["*", "/"], atom);
  const sum = level(["+", "-"], prod);
  const root = sum();
  if (!root || at !== toks.length || "id" in root || count < 3 || count > 4) return null;
  const order: { op: Op; x: string; y: string; out: string; lit: [string, string] }[] = [];
  let bad: SolveResult = null, failed = false;
  const walk = (n: Node): string => {
    if ("id" in n) return n.id;
    const x = walk(n.l), y = walk(n.r);
    if (failed) return x;
    const out = `t${order.length + 1}`;
    try { b.calc(out, `${x} ${n.op} ${y}`); } catch { failed = true; return x; }
    const v = b.v(out);
    if (v.n < 0) { failed = true; bad = { ask: WRONG }; }
    else if (decimalsOf(v) < 0 || (v.d !== 1 && !toks.some((t) => t.t === "n" && t.v.d !== 1))) failed = true;
    order.push({ op: n.op, x, y, out, lit: n.lit });
    return out;
  };
  walk(root);
  if (failed) return bad;
  const shown = toks.map((t) => (t.t === "n" ? "" : t.t === "op" ? SIGN[t.op] : t.t));
  let k = 0;
  const line = toks.map((t, i) => (t.t === "n" ? `{n${++k}}` : shown[i])).join(" ").replace(/\( /g, "(").replace(/ \)/g, ")");
  b.boards.push({ id: "bang", kind: "table", alt: "Thứ tự làm phép tính", cols: ["Lượt", "Phép tính", "Kết quả"], rows: order.map((o, i) => ({ id: `h${i}`, cells: [`Lượt ${i + 1}`, `{${o.x}} ${SIGN[o.op]} {${o.y}}`, `{${o.out}}`] })) });
  const label = (o: { op: Op; lit: [string, string] }) => `{${o.lit[0]}} ${SIGN[o.op]} {${o.lit[1]}}`;
  const first = order[0];
  b.step({
    title: "Làm phép nào trước",
    say: "Có nhiều phép tính. Con chọn phép làm trước nhé.",
    write: line,
    board: { use: "bang", reveal: ["head"] },
    ask: {
      kind: "choice", prompt: "Phép nào làm trước?",
      options: order.map((o, i) => ({ id: `o${i}`, label: label(o), ...(i ? { say: o.op === "+" || o.op === "-" ? "Cộng trừ làm sau nhân chia và ngoặc." : "Phép này chưa đến lượt. Xét ngoặc trước, rồi từ trái sang." } : {}) })).sort((p, r) => p.label.localeCompare(r.label)),
      answer: "o0",
      hints: ["Tìm dấu ngoặc trước đã.", "Không có ngoặc thì nhân chia làm trước, từ trái sang phải."],
    },
    after: { write: label(first), board: { use: "bang", reveal: ["head", "h0"], focus: ["h0"] } },
    help: {
      again: "Trong ngoặc làm trước, rồi nhân chia, cuối cùng mới cộng trừ.",
      split: [{ say: "Có ngoặc không?" }, { say: "Có dấu nhân hoặc chia không?" }],
      example: [{ say: "Ví dụ hai cộng ba nhân bốn: nhân làm trước." }, { say: "Rồi mới cộng hai.", write: "2 + 3 × 4 = 14" }],
    },
  });
  order.forEach((o, i) => {
    const last = i === order.length - 1;
    const seen = ["head", ...order.slice(0, i + 1).map((_, k) => `h${k}`)];
    computeStep(b, { title: last ? "Ra kết quả" : `Tính lượt ${i + 1}`, op: o.op, x: o.x, y: o.y, out: o.out, what: last ? "kết quả cuối" : `kết quả lượt ${i + 1}`, why: "", cue: { use: "bang", reveal: seen, focus: [`h${i}`] }, after: { use: "bang", focus: [`h${i}`] }, again: last ? "Chỉ còn một phép cuối, dùng kết quả của các lượt trước." : `Lượt ${i + 1} làm xong thì thay cả cụm đó bằng một số.` });
  });
  return b.lesson({ kind: "thu-tu-phep-tinh", title: "Thứ tự phép tính", problem, given: [line], wants: "Giá trị của biểu thức", recap: "Trong ngoặc trước, rồi nhân chia, sau cùng cộng trừ, đi từ trái sang." });
}

// ---- Tìm x -----------------------------------------------------------------------------------------------------------

function findX(problem: string, toks: Tok[]): SolveResult {
  if (toks.length !== 5 || toks[3].t !== "=" || toks[4].t !== "n" || toks[1].t !== "op") return null;
  const [l, o, r, , t] = toks;
  const left = l.t === "x";
  const known = (left ? r : l) as Tok;
  if (left === (r.t === "x") || known.t !== "n") return null;
  const name = (left ? l : r) as Tok & { t: "x" };
  const X = name.name;
  const op = (o as Tok & { t: "op" }).op;
  if ([known.raw, t.raw].some((s) => s.includes("/"))) return null;
  const b = new Bld();
  b.given("a", known.raw, known.v); b.given("c", t.raw, t.v);
  // Phép ngược lại và tên gọi của x.
  const [inv, x, y, role]: [Op, string, string, string] =
    op === "+" ? ["-", "c", "a", "Số hạng"] : op === "*" ? ["/", "c", "a", "Thừa số"]
      : op === "-" ? (left ? ["+", "c", "a", "Số bị trừ"] : ["-", "a", "c", "Số trừ"])
        : left ? ["*", "c", "a", "Số bị chia"] : ["/", "a", "c", "Số chia"];
  if (inv === "/" && b.v(y).n === 0) return { ask: WRONG };
  try { b.calc("r", `${x} ${inv} ${y}`); } catch { return null; }
  const v = b.v("r");
  if (v.n < 0 || (op === "/" && !left && v.n === 0)) return { ask: WRONG };
  if (v.d !== 1 && (decimalsOf(v) < 0 || (known.v.d === 1 && t.v.d === 1))) return null;
  const shownLine = left ? `${X} ${SIGN[op]} {a} = {c}` : `{a} ${SIGN[op]} ${X} = {c}`;
  const whole = op === "+" || op === "*" ? ["Số hạng", "Thừa số", "Số bị trừ", "Số chia"] : ["Số bị trừ", "Số trừ", "Số bị chia", "Số chia"];
  const roles = [...new Set([role, ...whole])].slice(0, 3).sort();
  b.boards.push({ id: "tx", kind: "table", alt: "Các bước tìm số chưa biết", cols: ["Việc", "Phép tính"], rows: [
    { id: "de", cells: ["Đề cho", shownLine] },
    { id: "nguoc", cells: ["Phép ngược", `${X} = {${x}} ${SIGN[inv]} {${y}}`] },
    { id: "thu", cells: ["Thử lại", left ? `{r} ${SIGN[op]} {a} = {c}` : `{a} ${SIGN[op]} {r} = {c}`] },
  ] });
  const unknownKind = op === "+" ? "số hạng chưa biết thì lấy tổng trừ số hạng kia" : op === "*" ? "thừa số chưa biết thì lấy tích chia thừa số kia"
    : op === "-" ? (left ? "số bị trừ thì lấy hiệu cộng số trừ" : "số trừ thì lấy số bị trừ trừ đi hiệu") : left ? "số bị chia thì lấy thương nhân số chia" : "số chia thì lấy số bị chia chia cho thương";
  b.step({
    title: `${X} là gì`,
    say: `Trước hết con gọi tên ${X} trong phép tính này.`,
    write: shownLine,
    board: { use: "tx", reveal: ["de"] },
    ask: {
      kind: "choice", prompt: `Trong phép tính này, ${X} là gì?`,
      options: roles.map((n, i) => ({ id: n === role ? "dung" : `v${i}`, label: n, ...(n === role ? {} : { say: "Con nhìn dấu phép tính và vị trí của số cần tìm." }) })),
      answer: "dung", hints: ["Nhìn dấu phép tính trước.", `Xem ${X} đứng trước hay sau dấu đó.`],
    },
    help: {
      again: "Mỗi số trong phép tính có một tên, tùy vị trí và dấu phép tính.",
      split: [{ say: "Dấu gì ở giữa?" }, { say: `${X} đứng bên nào của dấu?` }],
      example: [{ say: "Trong phép cộng, hai số đem cộng gọi là số hạng.", write: "1 + 2" }],
    },
  });
  const st: Stage = { title: `Tính ${X}`, op: inv, x, y, out: "r", what: X, why: `Muốn tìm ${X}, con nghĩ đến phép ngược lại nhé.`, again: cap(`Muốn tìm ${unknownKind}.`), traps: [{ calc: `${x} ${op} ${y}`, say: "Con làm đúng dấu trong đề. Tìm x phải làm phép ngược lại." }] };
  st.cue = { use: "tx", focus: ["de"] };
  pickStep(b, st);
  st.cue = { use: "tx", reveal: ["de", "nguoc"], focus: ["nguoc"] };
  st.after = { use: "tx", reveal: ["thu"], focus: ["thu"] };
  st.check = { say: "Thử lại: thay số vừa tìm vào đề xem hai vế có bằng nhau không.", write: left ? `{r} ${SIGN[op]} {a} = {c}` : `{a} ${SIGN[op]} {r} = {c}` };
  computeStep(b, st);
  return b.lesson({ kind: "tim-x", title: `Tìm ${X}`, problem, given: [shownLine], wants: `Tìm ${X}`, recap: cap(`Muốn tìm ${unknownKind}.`) });
}

export const solveCalc = (problem: string): SolveResult => {
  const { body, lead } = read(problem);
  const toks = tokens(body);
  if (!toks || toks.length < 3 || toks.length > 13) return null;
  const xs = toks.filter((t) => t.t === "x").length, eqs = toks.filter((t) => t.t === "=").length;
  if (xs === 1 && eqs === 1) return findX(problem, toks);
  if (xs || eqs || /^(tìm|tim) /.test(lead)) return null;
  const hasFrac = toks.some((t) => t.t === "n" && t.raw.includes("/"));
  if (hasFrac) return null;
  if (toks.length === 3 && toks[0].t === "n" && toks[1].t === "op" && toks[2].t === "n") return binary(problem, toks[1].op, toks[0], toks[2]);
  return expression(problem, toks);
};

// ---- Phân số ---------------------------------------------------------------------------------------------------------

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
type F = { raw: string; n: number; d: number };
const frac = (raw: string): F | null => {
  const m = /^(\d+)\s*\/\s*(\d+)$/.exec(raw.trim());
  return m && +m[2] > 0 && +m[1] <= 10000 && +m[2] <= 10000 ? { raw: raw.trim(), n: +m[1], d: +m[2] } : null;
};
const half = (x: F) => `${x.n}/${x.d}`;

/** Đưa tử và mẫu vào bài: trích đúng chữ số trong đề. */
function parts(b: Bld, p: string, f: F): void {
  const [n, d] = f.raw.split("/");
  b.given(`${p}n`, n.trim(), q(f.n)); b.given(`${p}d`, d.trim(), q(f.d));
}
const fracBoard = (b: Bld, ids: string[], sign?: string) =>
  b.boards.push({ id: "ps", kind: "fraction", shape: "bar", alt: "Hình chia phần biểu diễn phân số", items: ids.map((p) => ({ id: p, num: `${p}n`, den: `${p}d` })), ...(sign ? { sign } : {}) });

/** Câu hỏi số trong bài phân số. */
function ask1(b: Bld, o: { title: string; say: string; prompt: string; answer: string; hints: [string, string]; after: string; again: string; split: [string, string]; cue: string[]; show?: string[]; traps?: { calc: string; say: string }[] }): void {
  const seen = b.boards[0].kind === "fraction" ? b.boards[0].items.map((i) => i.id) : [];
  b.step({
    title: o.title, say: o.say, board: { use: "ps", reveal: o.cue.filter((x) => seen.includes(x)), focus: o.cue },
    ask: { kind: "number", prompt: o.prompt, answer: o.answer, hints: o.hints, ...(o.traps ? { traps: o.traps } : {}) },
    after: { write: o.after, board: o.show ? { use: "ps", reveal: o.show, focus: o.show } : { use: "ps", focus: o.cue.slice(-1) } },
    help: { again: o.again, split: o.split.map((say) => ({ say })) },
  });
}

function fracAddSub(problem: string, op: "+" | "-", a: F, c: F): SolveResult {
  const l = (a.d * c.d) / gcd(a.d, c.d);
  const na = a.n * (l / a.d), nc = c.n * (l / c.d);
  if (op === "-" && na < nc) return { ask: WRONG };
  const b = new Bld();
  parts(b, "a", a); parts(b, "c", c);
  fracBoard(b, ["a", "c"]);
  const line = `{an}/{ad} ${SIGN[op]} {cn}/{cd}`;
  const same = a.d === c.d;
  const items = (b.boards[0] as Extract<Board, { kind: "fraction" }>).items;
  introStep(b, same ? "Hai phân số cùng mẫu số. Các phần to bằng nhau." : "Hai mẫu số khác nhau, các phần to nhỏ khác nhau.", { use: "ps", reveal: ["a", "c"] }, [line], "kết quả của phép tính", line);
  const mc = b.lit(l);
  let xa = "an", xc = "cn";
  if (!same) {
    ask1(b, { title: "Chọn mẫu chung", say: "Muốn tính được thì chia hai hình thành phần bằng nhau.", prompt: "Mẫu số chung nhỏ nhất là mấy?", answer: mc, hints: ["Tìm số chia hết cho cả hai mẫu số.", "Đếm lần lượt các số trong bảng nhân của mẫu số lớn."], after: `Mẫu chung: {${mc}}`, again: "Hai hình đang chia khác cỡ. Cần một cỡ phần mà cả hai đều cắt ra được.", split: ["Đọc hai mẫu số ở hai hình.", "Đếm theo mẫu lớn, gặp số chia được cho mẫu bé thì dừng."], cue: ["a", "c"] });
    const up = (p: "a" | "c", f: F, title: string) => {
      if (f.d === l) return `${p}n`;
      const out = b.calc(`${p}m`, `${p}n * ${mc} / ${p}d`);
      items.push({ id: `${p}q`, num: out, den: mc });
      ask1(b, { title, say: "Mẫu gấp lên mấy lần thì tử cũng gấp lên mấy lần.", prompt: `{${p}n}/{${p}d} = mấy phần {${mc}}? Nhập tử số.`, answer: out, hints: [`Xem {${mc}} gấp {${p}d} mấy lần.`, `Lấy {${p}n} nhân với số lần đó.`], after: `{${p}n}/{${p}d} = {${out}}/{${mc}}`, again: `Cắt mỗi phần của hình {${p}n}/{${p}d} nhỏ ra. Phần tô vẫn rộng như cũ, chỉ nhiều mảnh hơn.`, split: [`Tìm xem {${mc}} gấp {${p}d} mấy lần.`, `Mỗi mảnh tô của {${p}n} mảnh cũng tách ra bấy nhiêu lần.`], cue: [p], show: [`${p}q`], traps: [{ calc: `${p}n`, say: "Tử số cũng phải gấp lên theo mẫu số." }] });
      return out;
    };
    xa = up("a", a, "Quy đồng phân số đầu");
    xc = up("c", c, "Quy đồng phân số sau");
  }
  const top = b.calc("tu", `${xa} ${op} ${xc}`);
  const res = b.calc("r", `${top} / ${mc}`, undefined, "fraction");
  items.push({ id: "kq", num: top, den: mc });
  const pair = [xa === "an" ? "a" : "aq", xc === "cn" ? "c" : "cq"];
  if (same) ask1(b, { title: "Tính tử số", say: op === "+" ? "Cùng mẫu số thì cộng hai tử số, giữ nguyên mẫu." : "Cùng mẫu số thì trừ hai tử số, giữ nguyên mẫu.", prompt: `{${xa}} ${SIGN[op]} {${xc}} = ?`, answer: top, hints: ["Chỉ tính ở hàng trên.", "Đếm số phần được tô trên hai hình."], after: `Tử số là {${top}}`, again: "Các mảnh to bằng nhau nên chỉ cần đếm mảnh.", split: ["Đếm mảnh tô ở hình đầu.", "Đếm mảnh tô ở hình sau rồi gộp hoặc bớt."], cue: pair, show: ["kq"] });
  ask1(b, {
    title: "Viết kết quả", say: "Con viết kết quả thành phân số nhé.", prompt: `${line} = ?`, answer: res,
    hints: [same ? "Tử số vừa tính, mẫu số giữ nguyên." : "Cộng hoặc trừ hai tử số mới, mẫu là mẫu chung.", "Viết dạng tử số, gạch chéo, mẫu số."],
    after: `${line} = {r}`, again: `Mỗi mảnh là một phần {${mc}}. Viết số mảnh ở trên, cỡ mảnh ở dưới.`, split: ["Đọc số mảnh được tô.", "Đọc xem hình chia làm mấy mảnh."], cue: same ? ["kq"] : pair, show: ["kq"], // khác mẫu: hình kết quả chỉ hiện sau khi trả lời
    traps: op === "+" && !same ? [{ calc: "(an + cn) / (ad + cd)", say: "Không cộng hai mẫu số với nhau đâu." }] : undefined,
  });
  return b.lesson({ kind: `phan-so-${op === "+" ? "cong" : "tru"}-${same ? "cung" : "khac"}-mau`, title: `${op === "+" ? "Cộng" : "Trừ"} hai phân số`, problem, given: [line], wants: "Kết quả là phân số", recap: same ? "Cùng mẫu thì tính tử số, giữ nguyên mẫu số." : "Khác mẫu thì quy đồng trước, rồi mới tính tử số." });
}

function fracMulDiv(problem: string, op: "*" | "/", a: F, c: F): SolveResult {
  if (op === "/" && c.n === 0) return { ask: WRONG };
  const b = new Bld();
  parts(b, "a", a); parts(b, "c", c);
  fracBoard(b, ["a", "c"]);
  const line = `{an}/{ad} ${SIGN[op]} {cn}/{cd}`;
  const [y, z] = op === "*" ? ["cn", "cd"] : ["cd", "cn"];
  const items = (b.boards[0] as Extract<Board, { kind: "fraction" }>).items;
  if (op === "/") items.push({ id: "dao", num: "cd", den: "cn" });
  const second = op === "*" ? "c" : "dao";
  introStep(b, op === "*" ? "Nhân phân số: tử nhân tử, mẫu nhân mẫu." : "Chia phân số: nhân với phân số đảo ngược.", { use: "ps", reveal: ["a", "c", ...(op === "/" ? ["dao"] : [])] }, [line], "kết quả của phép tính", op === "*" ? line : `{an}/{ad} × {cd}/{cn}`);
  const t = b.calc("tu", `an * ${y}`), m = b.calc("mau", `ad * ${z}`);
  items.push({ id: "kq", num: t, den: m });
  ask1(b, { title: "Tính tử số", say: "Con nhân hai số ở hàng trên nhé.", prompt: `{an} × {${y}} = ?`, answer: t, hints: ["Nhân hai tử số.", `Lấy {an} đúng {${y}} lần.`], after: `Tử số: {${t}}`, again: `Hàng trên đếm số mảnh được lấy, nên {an} mảnh được lấy {${y}} lần.`, split: [`Đọc tử số {an}.`, `Lấy nó {${y}} lần.`], cue: ["a", second], show: ["kq"] });
  ask1(b, { title: "Tính mẫu số", say: "Giờ con nhân hai số ở hàng dưới.", prompt: `{ad} × {${z}} = ?`, answer: m, hints: ["Nhân hai mẫu số.", `Lấy {ad} đúng {${z}} lần, không phải cộng.`], after: `Mẫu số: {${m}}`, again: `Mỗi phần {ad} lại bị cắt thành {${z}} mảnh, nên mảnh nhỏ đi và nhiều lên.`, split: [`Đọc mẫu số {ad}.`, `Lấy nó {${z}} lần.`], cue: ["a", second, "kq"], traps: [{ calc: `ad + ${z}`, say: "Con cộng rồi. Ở đây phải nhân." }] });
  const res = b.calc("r", `${t} / ${m}`, undefined, "fraction");
  ask1(b, { title: "Viết kết quả", say: "Con ghép tử và mẫu thành kết quả.", prompt: `${line} = ?`, answer: res, hints: ["Số mảnh ở trên, số phần ở dưới.", "Viết tử số, gạch chéo, rồi mẫu số."], after: `${line} = {r}`, again: "Hai phép nhân vừa rồi cho hai tầng của phân số mới.", split: ["Lấy tử số vừa tính.", "Đặt mẫu số vừa tính ở dưới."], cue: ["kq"] });
  return b.lesson({ kind: `phan-so-${op === "*" ? "nhan" : "chia"}`, title: `${op === "*" ? "Nhân" : "Chia"} hai phân số`, problem, given: [line], wants: "Kết quả là phân số", recap: op === "*" ? "Tử nhân tử, mẫu nhân mẫu." : "Chia cho một phân số là nhân với phân số đảo ngược." });
}

/** Ba lựa chọn dấu, đúng theo giá trị. */
function signStep(b: Bld, s: number, left: string, right: string, title: string, say: string, cue: BoardCue, after: BoardCue): void {
  const good = s > 0 ? "lon" : s < 0 ? "be" : "bang";
  b.step({
    title, say, board: cue,
    ask: {
      kind: "choice", prompt: `Điền dấu nào: ${left} ... ${right}?`,
      options: ([["lon", ">"], ["be", "<"], ["bang", "="]] as const).map(([id, label]) => ({ id, label, ...(id === good ? {} : { say: "Con so lại nhé: đầu nhọn chỉ vào số bé hơn." }) })),
      answer: good, hints: ["So từng phần một.", "Dấu mở rộng quay về số lớn hơn."],
    },
    after: { write: `${left} ${s > 0 ? ">" : s < 0 ? "<" : "="} ${right}`, board: after },
    help: { again: `Đặt ${left} và ${right} cạnh nhau. Miệng dấu mở về phía số lớn.`, split: [{ say: "Tìm số lớn hơn." }, { say: "Quay miệng dấu về số đó." }], example: [{ say: "Ba lớn hơn hai.", write: "3 > 2" }] },
  });
}

function fracCompare(problem: string, a: F, c: F): SolveResult {
  const l = (a.d * c.d) / gcd(a.d, c.d);
  const b = new Bld();
  parts(b, "a", a); parts(b, "c", c);
  fracBoard(b, ["a", "c"]);
  const same = a.d === c.d;
  const items = (b.boards[0] as Extract<Board, { kind: "fraction" }>).items;
  introStep(b, same ? "Hai phân số cùng mẫu số. Mình so số phần." : "Mẫu khác nhau nên mình quy đồng trước đã.", { use: "ps", reveal: ["a", "c"] }, ["{an}/{ad} và {cn}/{cd}"], "phân số nào lớn hơn");
  let xa = "an", xc = "cn";
  if (!same) {
    const mc = b.lit(l);
    ask1(b, { title: "Chọn mẫu chung", say: "Tìm mẫu số chung cho hai phân số.", prompt: "Mẫu số chung nhỏ nhất là mấy?", answer: mc, hints: ["Số đó chia hết cho cả hai mẫu.", "Đếm trong bảng nhân của mẫu số lớn."], after: `Mẫu chung: {${mc}}`, again: "Muốn so thì hai hình phải chia cùng một cỡ mảnh.", split: ["Đọc hai mẫu số.", "Đếm theo mẫu lớn, gặp số chia được cho mẫu bé thì dừng."], cue: ["a", "c"] });
    for (const [p, f] of [["a", a], ["c", c]] as const) {
      if (f.d === l) continue;
      const out = b.calc(`${p}m`, `${p}n * ${mc} / ${p}d`);
      items.push({ id: `${p}q`, num: out, den: mc });
      ask1(b, { title: "Đổi tử số", say: "Đổi phân số này sang mẫu chung.", prompt: `{${p}n}/{${p}d} có tử mới là mấy?`, answer: out, hints: [`Xem {${mc}} gấp {${p}d} mấy lần.`, `Nhân {${p}n} với số lần đó.`], after: `{${p}n}/{${p}d} = {${out}}/{${mc}}`, again: `Hình {${p}n}/{${p}d} cắt nhỏ ra thì phần tô không đổi, chỉ thêm mảnh.`, split: [`Tìm xem {${mc}} gấp {${p}d} mấy lần.`, `Tách {${p}n} mảnh tô theo đúng số lần đó.`], cue: [p], show: [`${p}q`] });
      if (p === "a") xa = out; else xc = out;
    }
  }
  const pair = [xa === "an" ? "a" : "aq", xc === "cn" ? "c" : "cq"];
  if (same) {
    b.step({
      title: "So cái gì", say: "Hai phân số cùng mẫu số rồi. Con so phần nào?",
      board: { use: "ps", focus: ["a", "c"] },
      ask: { kind: "choice", prompt: "Cùng mẫu số thì so cái gì?", options: [{ id: "mau", label: "So hai mẫu số", say: "Mẫu số đang giống hệt nhau, so không ra." }, { id: "tu", label: "So hai tử số" }], answer: "tu", hints: ["Số nào đang khác nhau?", "Tử số cho biết lấy bao nhiêu phần."] },
      after: { write: "So {an} với {cn}", board: { use: "ps", focus: ["c"] } },
      help: { again: "Các phần to bằng nhau, ai lấy nhiều phần hơn thì lớn hơn.", split: [{ say: "Nhìn mẫu số của hai phân số." }, { say: "Rồi nhìn tử số." }] },
    });
  }
  signStep(b, Math.sign(a.n * c.d - c.n * a.d), "{an}/{ad}", "{cn}/{cd}", "Điền dấu", `Cùng mẫu rồi, con so {${xa}} với {${xc}}.`, { use: "ps", focus: pair }, { use: "ps", focus: [pair[0]] });
  return b.lesson({ kind: "phan-so-so-sanh", title: "So sánh phân số", problem, given: ["{an}/{ad} và {cn}/{cd}"], wants: "Phân số nào lớn hơn", recap: "Quy đồng cho cùng mẫu rồi so hai tử số." });
}

function fracSimplify(problem: string, a: F): SolveResult {
  const g = gcd(a.n, a.d);
  if (g <= 1 || a.n === 0) return null;
  const b = new Bld();
  parts(b, "a", a);
  fracBoard(b, ["a"]);
  const items = (b.boards[0] as Extract<Board, { kind: "fraction" }>).items;
  introStep(b, "Rút gọn là chia cả tử và mẫu cho cùng một số.", { use: "ps", reveal: ["a"] }, ["{an}/{ad}"], "phân số tối giản", "{an}/{ad}");
  const u = b.lit(g);
  const t = b.calc("tu", `an / ${u}`), m = b.calc("mau", `ad / ${u}`);
  items.push({ id: "kq", num: t, den: m });
  ask1(b, { title: "Tìm số chia", say: "Con tìm số lớn nhất chia được cả hai.", prompt: "Cả tử và mẫu cùng chia hết cho số lớn nhất nào?", answer: u, hints: ["Thử chia cả {an} và {ad} cho 2, 3, 5.", "Kể các số mà {an} chia hết, rồi thử từng số với {ad}."], after: `Chia cả hai cho {${u}}`, again: "Mình muốn gom các mảnh nhỏ thành mảnh to hơn, gom đều cả hình.", split: ["Kể các số chia hết được tử số.", "Chọn số lớn nhất cũng chia hết mẫu số."], cue: ["a"] });
  ask1(b, { title: "Tử số mới", say: "Chia tử số trước nhé.", prompt: `{an} : {${u}} = ?`, answer: t, hints: ["Dùng bảng chia.", `Số nào nhân với {${u}} thì ra {an}?`], after: `Tử mới: {${t}}`, again: `Gom cứ {${u}} mảnh tô thành một mảnh to, đếm xem được mấy mảnh.`, split: [`Đọc bảng nhân {${u}}.`, "Dừng khi gặp tử số."], cue: ["a"], show: ["kq"] });
  ask1(b, { title: "Mẫu số mới", say: "Rồi đến mẫu số.", prompt: `{ad} : {${u}} = ?`, answer: m, hints: ["Chia mẫu cho đúng số đó.", `Số nào nhân với {${u}} thì ra {ad}?`], after: `Mẫu mới: {${m}}`, again: `Cả hình cũng gom cứ {${u}} mảnh làm một, nên số phần ít đi.`, split: [`Đọc bảng nhân {${u}}.`, "Dừng khi gặp mẫu số."], cue: ["a", "kq"] });
  const res = b.calc("r", `${t} / ${m}`, undefined, "fraction");
  ask1(b, { title: "Viết phân số", say: "Con viết phân số đã rút gọn nhé.", prompt: "{an}/{ad} rút gọn thành phân số nào?", answer: res, hints: ["Tử mới ở trên, mẫu mới ở dưới.", "Viết tử số, gạch chéo, rồi mẫu số."], after: `{an}/{ad} = {r}`, again: "Hai hình tô rộng bằng nhau, chỉ khác là mảnh to hơn.", split: ["Lấy tử số mới.", "Đặt mẫu số mới ở dưới."], cue: ["kq"], traps: [{ calc: "an - ad", say: "Rút gọn là chia, không phải trừ." }] });
  return b.lesson({ kind: "phan-so-rut-gon", title: "Rút gọn phân số", problem, given: ["{an}/{ad}"], wants: "Phân số tối giản", recap: "Chia cả tử và mẫu cho số chung lớn nhất." });
}

/** "3/4 của 20". */
function fracOf(problem: string, a: F, rawN: string): SolveResult {
  const v = num(rawN);
  if (!v || v.d !== 1 || a.n === 0 || a.n > a.d || v.n % a.d) return v && v.d === 1 ? { ask: { say: "Số này không chia đều được thành số phần đó. Con xem lại đề nhé." } } : null;
  const b = new Bld();
  parts(b, "a", a);
  b.given("s", rawN, v);
  const one = b.calc("mot", "s / ad"), res = b.calc("r", `${one} * an`);
  const stages: Stage[] = [
    { title: "Một phần", op: "/", x: "s", y: "ad", out: one, what: "một phần", why: "Mẫu số cho biết chia cả số thành mấy phần." },
    { title: "Lấy mấy phần", op: "*", x: one, y: "an", out: res, what: "phần cần lấy", why: "Tử số cho biết lấy mấy phần như vậy." },
  ];
  const rows: Row[] = [{ label: "Cả số", segs: [{ size: "s", tag: "{s}", ticks: "ad" }] }];
  const cue = picture(b, stages, rows);
  chain(b, stages, { say: "Mình vẽ cả số thành các phần bằng nhau.", cue, write: "{an}/{ad} của {s}", given: ["số {s}", "lấy {an}/{ad}"], wants: "phần đó là bao nhiêu" });
  return b.lesson({ kind: "phan-so-cua-so", title: "Phân số của một số", problem, given: ["Số: {s}", "Lấy {an}/{ad}"], wants: "Phần đó là bao nhiêu", recap: "Chia số cho mẫu số, rồi nhân với tử số." });
}

export const solveFraction = (problem: string): SolveResult => {
  const { body } = read(problem);
  let m: RegExpExecArray | null;
  if ((m = new RegExp(String.raw`^(?:rút gọn|rut gon)(?: phân số| phan so)?\s*:?\s*(${FRAC})$`).exec(body))) { const a = frac(m[1]); return a && fracSimplify(problem, a); }
  if ((m = new RegExp(String.raw`^(${FRAC}) (?:của|cua) (${NUM})(?: là(?: bao nhiêu)?)?$`).exec(body))) { const a = frac(m[1]); return a && fracOf(problem, a, m[2]); }
  if ((m = new RegExp(String.raw`^(?:(?:so sánh|so sanh|điền dấu|dien dau)(?: hai phân số| phân số)?\s*:?\s*)(${FRAC})\s*(?:và|va|với|voi|\.\.\.|…|,)\s*(${FRAC})$`).exec(body))) { const a = frac(m[1]), c = frac(m[2]); return a && c && fracCompare(problem, a, c); }
  if ((m = new RegExp(String.raw`^(${FRAC})\s*([+\-−×x*:÷])\s*(${FRAC})$`).exec(body))) {
    const a = frac(m[1]), c = frac(m[3]), o = m[2];
    if (!a || !c) return null;
    if (o === "+") return fracAddSub(problem, "+", a, c);
    if (o === "-" || o === "−") return fracAddSub(problem, "-", a, c);
    return fracMulDiv(problem, o === ":" || o === "÷" ? "/" : "*", a, c);
  }
  return null;
};

// ---- Làm tròn, so sánh số, phần trăm ----------------------------------------------------------------------------------

const PLACE_ROUND: [string, number, number][] = [
  ["chục nghìn", 4, 0], ["trăm nghìn", 5, 0], ["chục triệu", 7, 0], ["triệu", 6, 0], ["chục", 1, 0], ["trăm", 2, 0], ["nghìn", 3, 0],
  ["phần mười", -1, 1], ["phần trăm", -2, 2],
];
export const solveRound = (problem: string): SolveResult => {
  const { body } = read(problem);
  const m = new RegExp(String.raw`^(?:làm tròn|lam tron)(?: số)?\s+(${NUM})\s+(?:đến|den|tới|toi)\s+(?:(?:hàng|hang)\s+)?(.+?)(?: gần nhất)?$`).exec(body);
  if (!m) return null;
  const v = num(m[1]);
  const plain = !/[\u00c0-\u1ef9]/.test(m[2]);
  const fold = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
  const whole = plain ? m[2] === "so tu nhien" || m[2] === "don vi" : m[2] === "số tự nhiên" || m[2] === "đơn vị";
  const found = whole ? (["đơn vị", 0, 0] as [string, number, number]) : PLACE_ROUND.find(([n]) => (plain ? fold(n) : n) === m[2]);
  if (!v || !found) return null;
  const [name, e] = found;
  const k = decimalsOf(v);
  if (k < 0 || (e < 0 && k <= -e) || (e === 0 && k === 0)) return null;
  const unit = e >= 0 ? q(10 ** e) : q(1, 10 ** -e);
  const scaledNum = v.n * unit.d, scaledDen = v.d * unit.n;
  const lower = Math.floor(scaledNum / scaledDen);
  const next = Math.floor((scaledNum * 10) / scaledDen) % 10;
  const up = next >= 5;
  const res = q((lower + (up ? 1 : 0)) * unit.n, unit.d);
  if (!res.n) return null;
  const b = new Bld();
  b.given("a", m[1], v);
  const d = b.lit(next);
  const r = b.calc("r", fmtPlain(res));
  const near = e > 0 ? `hàng ${PLACE_ROUND.find((p) => p[1] === e - 1)?.[0] ?? "đơn vị"}` : "hàng liền sau";
  b.boards.push({ id: "bang", kind: "places", alt: "Số cần làm tròn", cols: ["Số"], rows: [{ id: "so", label: "Số", cells: ["{a}"] }, { id: "cs", label: "Chữ số quyết định", cells: ["{" + d + "}"] }, { id: "kq", label: "Đã làm tròn", cells: ["{r}"] }] });
  introStep(b, `Làm tròn đến ${name} thì mình nhìn chữ số ngay bên phải.`, { use: "bang", reveal: ["so"] }, ["số {a}"], `làm tròn đến ${name}`, "{a}");
  b.step({
    title: "Tìm chữ số quyết định",
    say: `Con tìm chữ số ở ${near} nhé.`,
    board: { use: "bang", focus: ["so"] },
    ask: { kind: "number", prompt: `Chữ số ở ${near} là mấy?`, answer: d, hints: ["Đếm hàng từ phải sang trái.", `Nó đứng ngay bên phải hàng ${name}.`] },
    after: { board: { use: "bang", reveal: ["cs"], focus: ["cs"] } },
    help: { again: "Chữ số ngay sau hàng làm tròn quyết định lên hay giữ.", split: [{ say: "Tìm hàng cần làm tròn." }, { say: "Nhìn chữ số bên phải nó." }], example: [{ say: "Trong số này, chữ số hàng đơn vị là bảy.", write: "27" }] },
  });
  b.step({
    title: "Làm tròn lên hay không",
    say: "Từ năm trở lên thì làm tròn lên.",
    board: { use: "bang", focus: ["cs"] },
    ask: {
      kind: "choice", prompt: `Chữ số đó là {${d}}, con làm thế nào?`,
      options: [{ id: "len", label: "Làm tròn lên", ...(up ? {} : { say: "Bé hơn năm thì không tăng lên." }) }, { id: "xuong", label: "Giữ nguyên, bỏ phần sau", ...(up ? { say: "Từ năm trở lên thì phải tăng thêm một." } : {}) }],
      answer: up ? "len" : "xuong", hints: ["So chữ số đó với năm.", "Dưới năm thì giữ, từ năm thì tăng."],
    },
    after: { board: { use: "bang", focus: ["so", "cs"] } },
    help: { again: "Gần số tròn phía trên hơn thì lên, gần phía dưới hơn thì giữ.", split: [{ say: "Đọc lại chữ số quyết định." }, { say: "Chữ số đó lớn hơn hay bé hơn năm?" }], example: [{ say: "Số này làm tròn đến chục thì lên.", write: "17 → 20" }] },
  });
  b.step({
    title: "Viết số đã tròn",
    say: "Giờ con viết số sau khi làm tròn.",
    board: { use: "bang", focus: ["so"] },
    ask: { kind: "number", prompt: `{a} làm tròn đến ${name} là?`, answer: r, hints: [e > 0 ? "Các chữ số phía sau hàng đó thành số không." : "Bỏ các chữ số phía sau đi.", "Giữ nguyên các chữ số phía trước hàng làm tròn, trừ khi phải tăng."], traps: [{ calc: fmtPlain(q((lower + (up ? 0 : 1)) * unit.n, unit.d)), say: "Con xem lại chữ số quyết định: lên hay giữ?" }] },
    after: { write: "{a} → {r}", board: { use: "bang", reveal: ["kq"], focus: ["kq"] } },
    help: { again: "Tìm số tròn gần nhất với số đã cho.", split: [{ say: "Tìm số tròn ngay dưới." }, { say: "Tìm số tròn ngay trên, chọn số gần hơn." }] },
  });
  return b.lesson({ kind: "lam-tron", title: "Làm tròn số", problem, given: ["Số {a}"], wants: `Làm tròn đến ${name}`, recap: "Nhìn chữ số bên phải: từ 5 thì tăng, dưới 5 thì giữ." });
};
const fmtPlain = (v: Q) => fmt(v).replace(/ /g, "").replace(",", ".");

export const solveCompare = (problem: string): SolveResult => {
  const { body } = read(problem);
  const m = new RegExp(String.raw`^(?:(?:so sánh|so sanh)(?: hai số)?|(?:điền dấu|dien dau)(?: >, <, =| thích hợp)?)\s*:?\s*(${NUM})\s*(?:và|va|với|voi|\.\.\.|…|□)\s*(${NUM})$`).exec(body)
    ?? new RegExp(String.raw`^(${NUM})\s*(?:\.\.\.|…|□)\s*(${NUM})$`).exec(body);
  if (!m) return null;
  const x = num(m[1]), y = num(m[2]);
  if (!x || !y) return null;
  const b = new Bld();
  b.given("a", m[1], x); b.given("c", m[2], y);
  b.boards.push({ id: "bang", kind: "places", alt: "Hai số xếp thẳng hàng", cols: ["Số"], rows: [{ id: "h1", label: "Số đầu", cells: ["{a}"] }, { id: "h2", label: "Số sau", cells: ["{c}"] }] });
  const len = (v: Q) => String(Math.floor(v.n / v.d)).length;
  const sameLen = len(x) === len(y);
  introStep(b, "Mình xếp hai số thẳng hàng cho dễ nhìn.", { use: "bang", reveal: ["h1", "h2"] }, ["{a} và {c}"], "số nào lớn hơn");
  b.step({
    title: "Đếm chữ số",
    say: "Trước hết con đếm chữ số phần nguyên của hai số.",
    board: { use: "bang", focus: ["h1", "h2"] },
    ask: { kind: "choice", prompt: "Phần nguyên hai số có bằng số chữ số không?", options: [{ id: "bang", label: "Bằng nhau", ...(sameLen ? {} : { say: "Con đếm lại từng chữ số nhé." }) }, { id: "khac", label: "Khác nhau", ...(sameLen ? { say: "Con đếm lại từng chữ số nhé." } : {}) }], answer: sameLen ? "bang" : "khac", hints: ["Đếm số đầu trước.", "Đếm cả hai rồi so."] },
    after: { board: { use: "bang", focus: ["h1"] } },
    help: { again: "Số có nhiều chữ số hơn ở phần nguyên thì lớn hơn.", split: [{ say: "Đếm số đầu." }, { say: "Đếm số sau." }], example: [{ say: "Ba chữ số lớn hơn hai chữ số.", write: "100 > 99" }] },
  });
  signStep(b, cmp(x, y), "{a}", "{c}", "Điền dấu", sameLen ? "Giờ so từ hàng cao nhất, từ trái sang phải." : "Số nhiều chữ số hơn thì lớn hơn.", { use: "bang", focus: ["h2"] }, { use: "bang", focus: ["h1", "h2"] });
  return b.lesson({ kind: "so-sanh-so", title: "So sánh hai số", problem, given: ["{a} và {c}"], wants: "Số nào lớn hơn", recap: "Nhiều chữ số hơn thì lớn hơn; bằng nhau thì so từ trái sang." });
};

export const solvePercent = (problem: string): SolveResult => {
  const { body } = read(problem);
  let m = new RegExp(String.raw`^(${NUM})\s*% (?:của|cua) (${NUM})(?: là(?: bao nhiêu)?)?$`).exec(body);
  if (m) {
    const p = num(m[1]), v = num(m[2]);
    if (!p || !v || !v.n || !p.n || p.n / p.d > 1000 || v.n / v.d > 1e9) return null;
    const b = new Bld();
    b.given("p", m[1], p); b.given("s", m[2], v);
    const h = b.calc("tram", "100");
    const one = b.calc("mot", `s / ${h}`), r = b.calc("r", `${one} * p`);
    if (decimalsOf(b.v(r)) < 0 || decimalsOf(b.v(one)) < 0) return null;
    const stages: Stage[] = [
      { title: "Tìm 1 phần trăm", op: "/", x: "s", y: h, out: one, what: "1% của số đó", why: "Cả số là 100 phần trăm, chia đều một trăm ô." },
      { title: "Lấy số phần trăm", op: "*", x: one, y: "p", out: r, what: "phần cần lấy", why: "Đề lấy nhiều phần như vậy, con nhẩm xem." },
    ];
    const rows: Row[] = [{ label: "Cả số", segs: [{ size: "s", tag: "{s}" }] }];
    const cue = picture(b, stages, rows);
    chain(b, stages, { say: "Cả số là một trăm phần trăm.", cue, write: "{p}% của {s}", given: ["số {s}", "lấy {p}%"], wants: "phần đó là bao nhiêu" });
    return b.lesson({ kind: "phan-tram-cua-so", title: "Phần trăm của một số", problem, given: ["Số: {s}", "Lấy {p}%"], wants: "Phần đó là bao nhiêu", recap: "Chia số cho 100 rồi nhân với số phần trăm." });
  }
  m = new RegExp(String.raw`^(${NUM}) (?:là|la) (?:bao nhiêu|bao nhieu|mấy|may) (?:phần trăm|phan tram|%) (?:của|cua) (${NUM})$`).exec(body);
  if (m) {
    const a = num(m[1]), v = num(m[2]);
    if (!a || !v || !v.n || !a.n) return null;
    const b = new Bld();
    b.given("a", m[1], a); b.given("s", m[2], v);
    const h = b.calc("tram", "100"), t = b.calc("thuong", "a / s"), r = b.calc("r", `${t} * ${h}`);
    if (decimalsOf(b.v(t)) < 0 || decimalsOf(b.v(r)) < 0) return null;
    const stages: Stage[] = [
      { title: "Tìm thương", op: "/", x: "a", y: "s", out: t, what: "thương của phần và cả số", why: "Con xem phần đó bằng mấy lần cả số." },
      { title: "Đổi ra phần trăm", op: "*", x: t, y: h, out: r, what: "số phần trăm", why: "Phần trăm là tính trên một trăm." },
    ];
    stages[0].row = false; stages[1].row = false;
    const rows: Row[] = [{ label: "Cả số", segs: [{ size: "s", tag: "{s}" }] }, { label: "Phần đang hỏi", segs: [{ size: "a", tag: "{a}" }] }];
    const cue = picture(b, stages, rows);
    stages[1].cue = { use: "sd", focus: ["h1"] };
    stages[1].after = { use: "sd", focus: ["h0", "h1"] };
    chain(b, stages, { say: "Mình so phần với cả số bằng sơ đồ.", cue, write: "{a} và {s}", given: ["phần {a}", "cả số {s}"], wants: "bao nhiêu phần trăm" });
    return b.lesson({ kind: "tim-ti-so-phan-tram", title: "Tìm tỉ số phần trăm", problem, given: ["Phần: {a}", "Cả số: {s}"], wants: "Bao nhiêu phần trăm", recap: "Chia phần cho cả số, rồi nhân với 100 và viết thêm dấu phần trăm." });
  }
  return null;
};

// ---- Cổng ------------------------------------------------------------------------------------------------------------

function withTwin(solve: (p: string) => SolveResult): (p: string) => SolveResult {
  return (p) => {
    const r = solve(p);
    if (r && "lesson" in r) r.lesson.twin = makeTwin(r.lesson.problem, r.lesson.kind, solve);
    return r;
  };
}
export const solvers: Solver[] = [
  { id: "phep-tinh", solve: withTwin(solveCalc) },
  { id: "phan-so", solve: withTwin(solveFraction) },
  { id: "lam-tron", solve: withTwin(solveRound) },
  { id: "so-sanh", solve: withTwin(solveCompare) },
  { id: "phan-tram", solve: withTwin(solvePercent) },
];

export const samples: { text: string; answer: string; kind: string }[] = [
  { text: "347 + 285", answer: "632", kind: "cong-cot" },
  { text: "1 000 - 268", answer: "732", kind: "tru-cot" },
  { text: "125 × 34", answer: "4250", kind: "nhan-cot" },
  { text: "736 : 23", answer: "32", kind: "chia-cot" },
  { text: "7,2 : 3", answer: "2,4", kind: "chia-cot" },
  { text: "8 + 7", answer: "15", kind: "cong-nho" },
  { text: "12 + 8 × 5", answer: "52", kind: "thu-tu-phep-tinh" },
  { text: "x × 6 = 54", answer: "9", kind: "tim-x" },
  { text: "1/2 + 1/3", answer: "5/6", kind: "phan-so-cong-khac-mau" },
  { text: "Rút gọn 12/18", answer: "2/3", kind: "phan-so-rut-gon" },
  { text: "3/4 của 20", answer: "15", kind: "phan-so-cua-so" },
  { text: "Làm tròn 3 467 đến hàng trăm", answer: "3500", kind: "lam-tron" },
  { text: "15% của 240", answer: "36", kind: "phan-tram-cua-so" },
];
