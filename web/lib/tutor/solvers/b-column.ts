// Bài đặt tính: đi từng hàng như trong vở, chỉ hỏi ở hàng khó (có nhớ, có mượn).
import { column, elementIds, values } from "../check.ts";
import { type Q } from "../num.ts";
import { Bld, cap, SIGN, type Op } from "./b-lesson.ts";
import type { Mini, SolveResult } from "../contract.ts";

const PLACES = ["phần nghìn", "phần trăm", "phần mười", "đơn vị", "chục", "trăm", "nghìn", "chục nghìn", "trăm nghìn", "triệu", "chục triệu", "trăm triệu", "tỉ"];
export const placeName = (col: number, decimals: number) => PLACES[col - decimals + 3] ?? "tiếp theo";
export const decimalsOf = (v: Q) => { for (let k = 0; k <= 3; k++) if ((v.n * 10 ** k) % v.d === 0) return k; return -1; };
const scaled = (v: Q, k: number) => (v.n * 10 ** k) / v.d;
const NAME: Record<Op, string> = { "+": "cộng", "-": "trừ", "*": "nhân", "/": "chia" };
const COL: Record<Op, "+" | "−" | "×" | ":"> = { "+": "+", "-": "−", "*": "×", "/": ":" };
const TITLE: Record<Op, string> = { "+": "Đặt tính cộng", "-": "Đặt tính trừ", "*": "Đặt tính nhân", "/": "Đặt tính chia" };

type Ctx = { b: Bld; op: Op; a: string; bb: string; res: string; line: string; problem: string };

function open(problem: string, op: Op, aq: string, av: Q, bq: string, bv: Q): Ctx {
  const b = new Bld();
  const a = b.given("a", aq, av), bb = b.given("b", bq, bv);
  const res = b.calc("r", `a ${op} b`);
  b.boards.push({ id: "cot", kind: "column", alt: `Đặt tính ${NAME[op]} hai số theo cột`, op: COL[op], a, b: bb });
  return { b, op, a, bb, res, line: `{a} ${SIGN[op]} {b}`, problem };
}

/** Bước đầu: hỏi cách đặt tính (hiểu bài trước khi tính). */
function setup(c: Ctx, decimal: boolean): void {
  const { b, op } = c;
  const addLike = op === "+" || op === "-";
  const good = addLike ? (decimal ? "Dấu phẩy thẳng cột với nhau" : "Đơn vị dưới đơn vị, chục dưới chục")
    : op === "*" ? "Nhân lần lượt từ hàng phải sang" : "Chia lần lượt từ hàng cao nhất";
  const bad = addLike ? "Viết thẳng mép bên trái" : op === "*" ? "Cộng hai số lại" : "Chia từ chữ số cuối cùng";
  b.step({
    title: TITLE[op],
    say: addLike ? "Mình đặt tính nhé. Con nhớ cách xếp hai số không?" : "Mình đặt tính nhé. Con nhớ bắt đầu từ đâu không?",
    write: c.line,
    board: { use: "cot", reveal: ["a", "b", "line"] },
    ask: {
      kind: "choice", prompt: addLike ? "Con xếp hai số thế nào?" : "Con làm theo cách nào?",
      options: [{ id: "sai", label: bad, say: addLike ? "Viết thẳng mép trái thì các hàng bị lệch nhau mất." : op === "*" ? "Đề là phép nhân, không phải phép cộng." : "Phép chia đi từ bên trái sang." }, { id: "dung", label: good }],
      answer: "dung",
      hints: ["Con nhớ lại cách thầy cô viết trên bảng.", addLike ? "Cùng hàng thì đứng cùng một cột." : op === "*" ? "Bắt đầu từ chữ số bên phải của số dưới." : "Lấy các chữ số bên trái ra chia trước."],
    },
    help: {
      again: addLike ? "Mỗi chữ số đứng đúng nhà của nó: đơn vị một cột, chục một cột." : op === "*" ? "Số dưới có chữ số nào, ta lấy chữ số đó nhân với số trên." : "Chia từ trái sang phải, mỗi lượt được một chữ số của thương.",
      split: [{ say: "Viết số thứ nhất ở trên.", write: "{a}" }, { say: "Viết số thứ hai và dấu phép tính.", write: "{b}" }],
      example: addLike ? [{ say: "Ví dụ số hai mươi ba và số năm." }, { say: "Chữ số năm đứng dưới chữ số ba, cùng hàng đơn vị.", write: "23 và 5" }]
        : op === "*" ? [{ say: "Ví dụ mười hai nhân ba: nhân ba với hai trước." }, { say: "Rồi nhân ba với một chục.", write: "12 × 3 = 36" }]
          : [{ say: "Ví dụ sáu mươi ba chia ba: chia sáu chục trước." }, { say: "Rồi mới chia ba đơn vị.", write: "63 : 3 = 21" }],
    },
  });
}

/** Một câu hỏi nhỏ trên cột. */
/** Chỉ giữ phần tử hình thật sự có. */
const legal = (c: Ctx, ids: string[]) => { const ok = elementIds(c.b.boards[0], values({ nums: c.b.nums } as never)); return ids.filter((x) => ok.has(x)); };
function colAsk(c: Ctx, p: { title: string; say: string; prompt: string; answer: string; hints: [string, string]; after: string; cue?: string[]; focus?: string[]; traps?: { calc: string; say: string }[]; again: string; split: Mini[]; example?: Mini[] }): void {
  c.b.step({
    title: p.title,
    say: p.say,
    board: { use: "cot", reveal: ["a", "b", "line"], focus: p.focus ?? ["a", "b"] },
    ask: { kind: "number", prompt: p.prompt, answer: p.answer, hints: p.hints, ...(p.traps?.length ? { traps: p.traps } : {}) },
    after: { write: p.after, ...(p.cue ? { board: { use: "cot", reveal: legal(c, p.cue) } } : {}) },
    help: {
      again: p.again,
      split: p.split,
      ...(p.example ? { example: p.example } : {}),
    },
  });
}

function finalAsk(c: Ctx, traps: { calc: string; say: string }[], label = "Viết kết quả"): void {
  colAsk(c, {
    title: label,
    say: "Con ghép các hàng lại, đọc cả kết quả nhé.",
    prompt: `${c.line} = ?`,
    answer: c.res,
    hints: ["Tính từ hàng bên phải trước, nhớ cả số nhớ.", "Làm lần lượt từng cột rồi đọc từ trái sang phải."],
    after: `${c.line} = {r}`,
    cue: Array.from({ length: 14 }, (_, i) => `r${i}`),
    traps,
    again: "Các chữ số con vừa tìm ghép từ trái sang phải thành kết quả của cả phép tính.",
    split: [{ say: "Đọc các chữ số đã viết, từ hàng cao nhất." }, { say: "Hàng nào chưa viết thì tính nốt, nhớ cộng số nhớ." }],
  });
}

function addSub(c: Ctx, k: number): void {
  const { b, op } = c;
  const x = scaled(b.v("a"), k), y = scaled(b.v("b"), k);
  const len = String(Math.max(x, y)).length;
  const dg = (v: number, i: number) => Math.floor(v / 10 ** i) % 10;
  let carry = 0;
  const cols = Array.from({ length: Math.max(len, k + 1) }, (_, i) => {
    const inC = carry, top = dg(x, i), bot = dg(y, i);
    const raw = op === "+" ? top + bot + inC : top - bot - inC;
    carry = op === "+" ? Math.floor(raw / 10) : raw < 0 ? 1 : 0;
    return { i, inC, out: carry, top, bot, val: op === "+" ? raw : (raw + 10) % 10 };
  });
  const hard = cols.filter((t) => t.inC || t.out);
  setup(c, k > 0);
  for (const t of (hard.length ? hard : cols.slice(0, 1)).slice(0, 3)) {
    const name = placeName(t.i, k);
    const ans = b.lit(t.val);
    const carried = t.inC ? (op === "+" ? `, thêm ${t.inC} nhớ` : `, bớt thêm ${t.inC} đã mượn`) : "";
    const borrow = op === "-" && t.out;
    const top = borrow ? `{${b.lit(t.top + 10)}}` : String(t.top);
    const expr = op === "+" ? `${t.top} + ${t.bot}${t.inC ? ` + ${t.inC}` : ""}` : `${top} − ${t.bot}${t.inC ? ` − ${t.inC}` : ""}`;
    const say = op === "+" ? `Đến hàng ${name}${carried}. Con cộng nhé.`
      : borrow ? `Hàng ${name} không đủ để trừ. Mình mượn 1 ở hàng bên trái.` : `Đến hàng ${name}${carried}. Con trừ nhé.`;
    colAsk(c, {
      title: cap(`Hàng ${name}`),
      say,
      prompt: `${expr} = ?`,
      answer: ans,
      hints: op === "+"
        ? [`Ở hàng ${name} có ${t.top} và ${t.bot}. Gộp lại có quá mười không?`, t.inC ? `Cộng ${t.top} với ${t.bot} trước, rồi thêm số nhớ.` : `Bắt đầu từ ${Math.max(t.top, t.bot)}, đếm thêm ${Math.min(t.top, t.bot)} nấc.`]
        : [borrow ? `Hàng ${name}: ${t.top} bé hơn ${t.bot}, mượn rồi thì còn lại mấy?` : `Hàng ${name}: từ ${t.top} bớt đi ${t.bot}.`, `Đếm lùi từ ${top}, đếm đủ ${t.bot} nấc${t.inC ? " rồi lùi thêm một" : ""}.`],
      after: op === "+" ? (t.out ? `Viết chữ số đơn vị, nhớ 1` : `Viết vào hàng ${name}`) : t.out ? "Viết xuống, nhớ đã mượn 1" : `Viết vào hàng ${name}`,
      cue: [`r${t.i}`, ...(t.out ? [`carry${t.i}`] : [])],
      again: op === "+" ? (t.out ? `Hàng ${name} chỉ chứa được một chữ số. Đủ mười thì đổi mười đó thành một ở hàng bên trái.`
        : t.inC ? `Hàng ${name} có thêm một nhớ từ hàng bên phải, đừng bỏ quên nó.` : `Ở hàng ${name} chỉ gộp hai chữ số cùng cột, không phải nhớ gì.`)
        : borrow ? `Ở hàng ${name}, ${t.top} không đủ để bớt ${t.bot}. Đổi một ở hàng trái thành mười ở hàng này.` : `Ở hàng ${name} chỉ bớt đúng chữ số cùng hàng.`,
      split: [{ say: op === "+" ? `Hàng ${name}: gộp ${t.top} với ${t.bot}.` : `Hàng ${name}: lấy ${top} làm số bị bớt.` }, { say: t.inC ? (op === "+" ? "Đừng quên số nhớ từ hàng bên phải." : "Đừng quên một đã cho hàng bên phải mượn.") : "Viết kết quả đúng cột." }],
    });
  }
  finalAsk(c, [{ calc: op === "+" ? "a - b" : "a + b", say: op === "+" ? "Đề là phép cộng, con đang trừ rồi." : "Đề là phép trừ, con đang cộng rồi." }].filter(() => op === "+" ? x > y : true));
}

function times(c: Ctx, ka: number): void {
  const { b } = c;
  const x = scaled(b.v("a"), ka), y = scaled(b.v("b"), decimalsOf(b.v("b")));
  const ys = String(y);
  // Số bỏ dấu phẩy không có trong đề: viết qua mã.
  const bare = (v: number, ref: "a" | "bb", k: number) => (k ? `{${b.lit(v)}}` : ref === "a" ? "{a}" : "{b}");
  setup(c, ka + decimalsOf(b.v("b")) > 0);
  if (ys.length === 1) {
    let carry = 0, asked = 0;
    for (let i = 0; i < String(x).length && asked < 3; i++) {
      const top = Math.floor(x / 10 ** i) % 10, inC = carry, raw = top * y + inC;
      carry = Math.floor(raw / 10);
      if (!(inC || carry) && !(i === 0)) continue;
      asked++;
      const name = placeName(i, ka);
      colAsk(c, {
        title: cap(`Hàng ${name}`),
        say: inC ? `Đến hàng ${name}. Nhân xong nhớ thêm số nhớ.` : `Bắt đầu nhân ở hàng ${name}.`,
        prompt: `${bare(y, "bb", decimalsOf(b.v("b")))} × ${top}${inC ? ` + ${inC}` : ""} = ?`,
        answer: b.lit(raw),
        hints: [`Nghĩ tới bảng nhân, có chữ số ${top} trong đó.`, inC ? `Lấy ${top} nhiều lần theo số dưới, xong mới thêm ${inC} nhớ.` : `Cộng ${top} liên tiếp, đủ số lần theo số dưới.`],
        after: carry ? "Viết hàng đơn vị, nhớ phần chục" : `Viết vào hàng ${name}`,
        cue: [`r${i}`, ...(carry ? [`carry${i}`] : [])],
        again: `Chữ số ${top} ở hàng ${name} cũng được lấy nhiều lần như các hàng khác.`,
        split: [{ say: `Nhân riêng chữ số ${top} trước.` }, { say: inC ? `Thêm ${inC} nhớ rồi viết hàng đơn vị.` : "Viết hàng đơn vị, phần chục thì nhớ." }],
      });
    }
  } else {
    [...ys].reverse().forEach((d, j) => {
      const part = b.lit(x * Number(d));
      colAsk(c, {
        title: `Tích riêng thứ ${j + 1}`,
        say: j ? "Tích riêng này viết lùi sang trái một cột." : "Lấy chữ số bên phải của số dưới để nhân.",
        prompt: `${bare(x, "a", ka)} × ${d} = ?`,
        answer: part,
        hints: [`Chỉ dùng chữ số ${d} của số dưới để nhân cả số trên.`, `Nhân ${d} với hàng đơn vị trước, rồi sang hàng chục, nhớ cộng số nhớ.`],
        after: `Tích riêng: {${part}}`,
        cue: [`p${j}`],
        again: j ? `Chữ số ${d} đứng ở hàng cao hơn, nên tích của nó viết lùi sang trái.` : `Tách số dưới ra, lần này chỉ lo phần ${d} đơn vị.`,
        split: [{ say: `Nhân ${d} với chữ số bên phải trước.` }, { say: "Rồi nhân tiếp sang trái, nhớ cộng số nhớ." }],
      });
    });
  }
  finalAsk(c, [{ calc: "a + b", say: "Con cộng hai số rồi. Đề là phép nhân." }]);
}

/** Chia theo lối đặt tính. `rem`: null là chia hết. */
function divide(c: Ctx, ka: number): SolveResult {
  const { b } = c;
  const y = b.int("b");
  const x = scaled(b.v("a"), ka);
  const exact = decimalsOf(b.v("r"));
  const decimal = ka > 0;
  if (decimal && exact < 0) return null;
  const qInt = decimal ? 0 : Math.floor(x / y);
  const rest = decimal ? 0 : x - qInt * y;
  const digits = String(x * 10 ** Math.max(0, exact - ka)).padStart(ka + 1, "0");
  const turns: { part: number; q: number; left: number }[] = [];
  let left = 0;
  for (const ch of decimal ? digits : String(x)) {
    const part = left * 10 + Number(ch), d = Math.floor(part / y);
    left = part - d * y;
    if (turns.length || d > 0) turns.push({ part, q: d, left });
  }
  if (!turns.length) return null;
  setup(c, decimal);
  // Thương thập phân bé hơn 1 có chữ số 0 đứng đầu không tính là một lượt.
  const skip = Math.max(0, (column(":", b.v("a"), b.v("b"))?.q.length ?? turns.length) - turns.length);
  const round = y >= 10 ? Math.max(10, Math.round(y / 10) * 10) : 0;
  turns.slice(0, 3).forEach((t, i) => {
    const d = b.lit(t.q), P = `{${b.lit(t.part)}}`;
    const low = t.part % 10, prev = i ? `{${b.lit(turns[i - 1].part)}}` : "";
    // Lượt đầu giảng kĩ; các lượt sau ngắn dần và chỉ nói việc mới.
    const tell = i === 0 ? {
      say: "Lấy phần bên trái đủ lớn để chia trước.",
      hints: [`Lấy {b} mấy lần thì sát ${P} mà không vượt quá?`,
        round && round !== y ? `Ước lượng {b} gần bằng {${b.lit(round)}}. Đếm theo số tròn đó cho tới sát ${P}, rồi nhân thử.` : `Đọc bảng nhân {b}, dừng ở số lớn nhất không vượt quá ${P}.`] as [string, string],
      again: `Lượt này chỉ chia ${P}. Nhân thử mà quá ${P} là chọn to, còn dư từ {b} trở lên là chọn bé.`,
      split: [{ say: `Thử nhân {b} với một số.`, write: `{b} × ?` }, { say: `So tích đó với ${P}.` }],
      example: [{ say: "Ví dụ hai mươi sáu chia mười hai: mười hai lấy hai lần là hai mươi bốn." }, { say: "Còn dư hai, bé hơn mười hai là được.", write: "26 : 12 = 2 (dư 2)" }],
    } : i === 1 ? {
      say: `Hạ ${low} xuống, được ${P}. Con chia tiếp.`,
      hints: [`Giờ số cần chia là ${P}, không còn là ${prev}.`, `Đoán xem ${P} chứa {b} nhiều lần hơn hay ít lần hơn ${prev}, rồi nhân thử.`] as [string, string],
      again: `Hạ thêm một chữ số là có số mới để chia: lần này là ${P}.`,
      split: [{ say: `Nhìn số mới ${P}.` }, { say: "Nhân thử rồi trừ." }],
    } : {
      say: `Hạ ${low}, được ${P}.`,
      hints: [`Làm như hai lượt trước với ${P}.`, `Tích của {b} phải sát ${P} nhất mà không quá.`] as [string, string],
      again: `Số dư cũ đứng trước, chữ số mới hạ đứng sau, thành ${P}.`,
      split: [{ say: `Chia ${P}.` }, { say: "Trừ để xem còn dư không." }],
    };
    colAsk(c, {
      title: `Lượt chia thứ ${i + 1}`,
      prompt: `${P} : {b} được mấy?`,
      answer: d,
      after: `Viết vào thương, nhân ngược rồi trừ`,
      cue: [`q${i + skip}`, `m${i + skip}`],
      ...(i ? { focus: [`m${i - 1 + skip}`, "b"] } : {}), // chiếu đúng phần đang chia
      ...tell,
    });
  });
  const qCue = turns.flatMap((_, i) => [`q${i + skip}`, `m${i + skip}`]);
  if (rest) {
    // Thương và số dư hỏi riêng: ô trả lời chỉ nhận một số.
    b.nums = b.nums.filter((n) => n.id !== "r");
    b.vals.delete("r");
    const t = b.lit(qInt), du = b.calc("du", `a - b * ${t}`);
    colAsk(c, { title: "Viết thương", say: "Con đọc thương vừa tìm được nhé.", prompt: `{a} : {b} được thương là mấy?`, answer: t, hints: ["Đọc các chữ số thương từ trái sang phải.", "Mỗi lượt chia cho một chữ số."], after: `Thương là {${t}}`, cue: qCue, traps: [{ calc: `${t} + 1`, say: "Thử nhân lại: lớn quá số bị chia mất rồi." }], again: "Mỗi lượt chia cho một chữ số, ghép lại là số lần lấy được {b} từ {a}.", split: [{ say: "Đọc chữ số của lượt đầu." }, { say: "Ghép tiếp chữ số các lượt sau." }] });
    colAsk(c, { title: "Tìm số dư", say: "Còn thừa lại bao nhiêu? Số dư phải bé hơn số chia.", prompt: "Số dư là mấy?", answer: du, hints: [`Lấy {b} nhân thương.`, "Lấy số bị chia trừ đi tích đó."], after: `{a} : {b} = {${t}} (dư {du})`, cue: ["rest"], again: "Phần còn thừa của {a} không đủ để lấy thêm một lần {b}.", split: [{ say: "Tính thương nhân số chia." }, { say: "Lấy số bị chia trừ tích đó." }] });
  } else {
    colAsk(c, { title: "Viết kết quả", say: decimal ? "Nhớ đặt dấu phẩy ở thương đúng chỗ nhé." : "Con đọc cả thương nhé.", prompt: `${c.line} = ?`, answer: c.res, hints: [decimal ? "Hạ đến phần mười thì viết dấu phẩy vào thương trước." : "Đọc các chữ số thương từ trái sang phải.", "Thử lại: thương nhân số chia phải bằng số bị chia."], after: `${c.line} = {r}`, cue: qCue, traps: [{ calc: "a * b", say: "Con nhân rồi. Đề là phép chia." }], again: "Chia xong hết các chữ số của {a} thì thương đã đầy đủ.", split: [{ say: "Đọc thương từ trái sang phải." }, { say: "Nhân thử thương với {b} xem có ra {a} không." }] });
  }
  return null;
}

/** a, b không âm. Trả null khi ngoài tầm: không đoán. */
export function columnLesson(problem: string, op: Op, aq: string, av: Q, bq: string, bv: Q): SolveResult {
  const ka = decimalsOf(av), kb = decimalsOf(bv);
  if (ka < 0 || kb < 0 || av.n < 0 || bv.n < 0) return null;
  const big = Math.max(av.n / av.d, bv.n / bv.d);
  if (big > 1e9) return null;
  if (op === "*" && (av.n * bv.n / (av.d * bv.d) > 1e9 || String(scaled(bv, kb)).length > 3 || !av.n || !bv.n)) return null;
  // Chia cho số thập phân cần đổi trước: để AI hoặc bài soạn sẵn lo.
  if (op === "/" && (kb > 0 || bv.n === 0 || bv.n > 999 || av.n === 0)) return null;
  const c = open(problem, op, aq, av, bq, bv);
  if (op === "+" || op === "-") addSub(c, Math.max(ka, kb));
  else if (op === "*") times(c, ka);
  else { if (divide(c, ka) === null && !c.b.steps.length) return null; }
  const word = NAME[op];
  return c.b.lesson({
    kind: `${{ "+": "cong", "-": "tru", "*": "nhan", "/": "chia" }[op]}-cot`,
    title: TITLE[op],
    problem,
    given: ["Hai số: {a} và {b}"],
    wants: `Kết quả phép ${word}`,
    recap: op === "/" ? "Chia từ trái sang phải, mỗi lượt nhân lại rồi trừ." : "Đặt thẳng cột, tính từ phải sang trái, nhớ số nhớ.",
  });
}
