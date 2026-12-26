// Lời trong bong bóng cho bài máy giải được (docs/39): dựng từ chính các bước của bài, không nhờ mô hình nên không dạy sai.
// Hai, ba câu: ý chính, một bước mẫu kèm lý do, rồi mời con làm tiếp. Không nói đáp số, không nói kết quả bước cuối.
import type { Lesson, Step } from "./contract.ts";
import { values } from "./check.ts";
import { eq, fmt, parseQ, sub, type Q } from "./num.ts";

export type Told = { lines: string[]; chips: string[] };

const OPEN = "Con mở “Xem Lạc vẽ từng bước” để làm cùng mình nha.";
const NUMBER = /\d{1,3}(?: \d{3})+(?:,\d+)?|\d+(?:,\d+)?(?:\/\d+)?/g;

function reader(l: Lesson) {
  const v = values(l), num = new Map(l.nums.map((n) => [n.id, n]));
  return (t: string | undefined): string => (t ?? "").replace(/\{([^{}]*)\}/g, (_, x: string) => {
    const unit = x.endsWith(".u"), id = unit ? x.slice(0, -2) : x, q = v.get(id), n = num.get(id);
    return (q ? fmt(q, n?.as) : "?") + (unit && n?.unit ? ` ${n.unit}` : "");
  });
}
type Read = ReturnType<typeof reader>;
type Ctx = { l: Lesson; t: Read; steps: Step[]; asks: Step[] };

const prompt = (c: Ctx, s: Step) => c.t(s.ask?.prompt);
/** "Đúng: 24 : 6 = 4 cái kẹo" còn lại phép tính "24 : 6". */
const expr = (s: string) => /(\d[\d ,./]*(?:\s*[+−×:]\s*\(?\d[\d ,./]*\)?)+)/.exec(s.replace(/[()]/g, ""))?.[1].trim() ?? "";
const lower = (s: string) => s.charAt(0).toLocaleLowerCase("vi") + s.slice(1);

const PLACE_UP: Record<string, string> = { "phần trăm": "phần mười", "phần mười": "đơn vị", "đơn vị": "chục", "chục": "trăm", "trăm": "nghìn", "nghìn": "chục nghìn", "chục nghìn": "trăm nghìn", "trăm nghìn": "triệu" };
const place = (s: Step) => /^Hàng (.+)$/.exec(s.title)?.[1];

// ---- cộng, trừ, nhân, chia theo cột ---------------------------------------------------------------------------------------

function addition(c: Ctx): string[] {
  const rows = c.asks.filter((s) => place(s));
  const row = rows.find((s) => Number(c.t(`{${(s.ask as { answer: string }).answer}}`).replace(/ /g, "")) >= 10) ?? rows[0];
  if (!row) return [];
  const at = place(row)!, sum = prompt(c, row).replace(/\s*=\s*\?$/, ""), total = Number(c.t(`{${(row.ask as { answer: string }).answer}}`));
  const up = PLACE_UP[at];
  if (total < 10) return ["Mình đặt tính rồi cộng từng hàng, bắt đầu từ bên phải.", `Hàng ${at}: ${sum} = ${total}, con viết ${total} vào đúng hàng đó.`, "Con cộng tiếp hàng bên trái nha."];
  return [
    "Mình cộng từng hàng, bắt đầu từ bên phải.",
    `Hàng ${at}: ${sum} = ${total}. Mỗi hàng chỉ giữ một chữ số, nên con viết ${total % 10} và nhớ 1 sang hàng ${up}.`,
    `Đến hàng ${up}, con nhớ cộng thêm 1 đó nha.`,
  ];
}

function subtraction(c: Ctx): string[] {
  const rows = c.asks.filter((s) => place(s));
  const read = rows.map((s) => {
    const m = /^(\d+) − (\d+)( − 1)? = \?$/.exec(prompt(c, s));
    return m ? { at: place(s)!, top: Number(m[1]), bottom: Number(m[2]), owed: !!m[3], borrows: /mượn/i.test(c.t(s.say)) && /không đủ/i.test(c.t(s.say)) } : null;
  }).filter((x) => !!x);
  if (!read.length) return [];
  const first = read.find((r) => r.borrows);
  if (!first) {
    const r = read[0];
    return ["Mình đặt tính rồi trừ từng hàng, bắt đầu từ bên phải.", `Hàng ${r.at}: ${r.top} − ${r.bottom}${r.owed ? " − 1" : ""} = ${r.top - r.bottom - (r.owed ? 1 : 0)}.`, "Con trừ tiếp hàng bên trái nha."];
  }
  const up = PLACE_UP[first.at], digit = first.top - 10;
  // Chữ số bị trừ đã cho mượn trước đó thì không đọc lại được từ đề: chỉ nói phép tính.
  const why = first.owed
    ? `Hàng ${first.at} không đủ để trừ, con mượn 1 ${up} rồi tính ${first.top} − ${first.bottom} − 1.`
    : `Hàng ${first.at}: ${digit} không bớt được ${first.bottom}, con mượn 1 ${up} rồi tính ${first.top} − ${first.bottom} = ${first.top - first.bottom}.`;
  return ["Mình trừ từng hàng, bắt đầu từ bên phải.", why, `Sang hàng ${up}, con nhớ bớt thêm 1 đã mượn rồi làm tiếp nha.`];
}

function columnTimes(c: Ctx): string[] {
  const rows = c.asks.filter((s) => place(s));
  if (!rows.length) {
    const parts = c.asks.filter((s) => /^Tích riêng/.test(s.title));
    if (!parts.length) return [];
    const first = prompt(c, parts[0]).replace(/\s*=\s*\?$/, "");
    return ["Mình nhân số trên với từng chữ số của số dưới.", `Lượt đầu là ${first}, con tính từ hàng bên phải.`, "Lượt sau viết lùi sang trái một cột, rồi cộng các tích lại nha."];
  }
  const step = prompt(c, rows[0]).replace(/\s*=\s*\?$/, ""), made = Number(c.t(`{${(rows[0].ask as { answer: string }).answer}}`));
  const up = PLACE_UP[place(rows[0])!];
  const lines = ["Mình nhân từng hàng, bắt đầu từ bên phải."];
  lines.push(made >= 10
    ? `Hàng ${place(rows[0])}: ${step} = ${made}, con viết ${made % 10} và nhớ ${Math.floor(made / 10)} sang hàng ${up}.`
    : `Hàng ${place(rows[0])}: ${step} = ${made}, con viết ${made} vào hàng đó.`);
  lines.push(/\d,\d/.test(c.l.problem) ? "Con nhân tiếp rồi nhớ đặt dấu phẩy vào kết quả nha." : made >= 10 ? "Con nhân hàng tiếp theo rồi cộng thêm số nhớ nha." : "Con nhân tiếp hàng bên trái nha.");
  return lines;
}

function columnDivide(c: Ctx): string[] {
  const row = c.asks.find((s) => /^Lượt chia/.test(s.title));
  const m = row && /^([\d ]+) : ([\d ]+) được mấy\?$/.exec(prompt(c, row));
  if (!row || !m) return [];
  const a = Number(m[1].replace(/ /g, "")), b = Number(m[2].replace(/ /g, "")), q = Math.floor(a / b);
  return [
    "Mình chia từ trái sang phải, mỗi lượt một chữ số.",
    `Lượt đầu: ${m[1]} : ${m[2]} được ${q}, vì ${m[2]} × ${q} = ${q * b}${a - q * b ? `, còn dư ${a - q * b}` : ""}.`,
    "Con hạ chữ số tiếp theo xuống rồi chia tiếp nha.",
  ];
}

// ---- số nhỏ, phân số, thứ tự, tìm x, số -----------------------------------------------------------------------------------

function small(c: Ctx): string[] {
  const last = c.asks.at(-1);
  const m = last && /^(\d+) ([+−×:]) (\d+) = \?$/.exec(prompt(c, last));
  if (!m) return [];
  const [, a, op, b] = m;
  if (op === "×") return [`${a} × ${b} nghĩa là lấy ${a} tất cả ${b} lần.`, `Con đếm thêm ${a} từng lần một nha.`];
  if (op === ":") return [`${a} : ${b} là chia ${a} thành ${b} phần bằng nhau.`, `Con nghĩ xem ${b} nhân mấy thì được ${a} nha.`];
  if (op === "+") return [`Mình gộp ${a} với ${b} lại.`, `Con bắt đầu từ ${a} rồi đếm thêm ${b} nha.`];
  return [`Mình bớt ${b} khỏi ${a}.`, `Con đếm lùi từ ${a}, lùi ${b} bước nha.`];
}

function overTen(c: Ctx): string[] | null {
  const s = c.steps.find((x) => /tròn mười|về mười/i.test(x.title));
  if (!s?.after?.write) return null;
  return /tròn mười/i.test(s.title)
    ? ["Mình gộp cho đủ mười trước, vì cộng với mười rất dễ.", `Trước hết là ${c.t(s.after.write)}.`, "Con lấy phần còn lại cộng vào mười nha."]
    : ["Mình bớt làm hai lần, lần đầu cho về mười.", `Trước hết là ${c.t(s.after.write)}.`, "Con bớt nốt phần còn lại từ mười nha."];
}

function fraction(c: Ctx): string[] {
  const kind = c.l.kind, sum = c.t(c.steps[0].write);
  if (kind.endsWith("khac-mau")) {
    const common = c.steps.find((s) => s.title === "Chọn mẫu chung"), one = c.steps.find((s) => s.title === "Quy đồng phân số đầu");
    if (!common?.after || !one?.after) return [];
    return [`Hai mẫu số khác nhau nên mình đổi về cùng mẫu ${/\d+/.exec(c.t(common.after.write))?.[0]}.`, `${c.t(one.after.write)}, vì tử và mẫu cùng nhân một số.`, "Con đổi phân số còn lại như vậy rồi tính tiếp nha."];
  }
  if (kind.endsWith("cung-mau")) {
    const s = c.asks.find((x) => x.title === "Tính tử số");
    return s ? ["Hai phân số cùng mẫu nên các phần to bằng nhau.", `Con giữ nguyên mẫu số, chỉ tính ${prompt(c, s).replace(/\s*=\s*\?$/, "")} ở tử số.`, "Tính xong con viết thành phân số nha."] : [];
  }
  const top = c.asks.find((x) => x.title === "Tính tử số");
  if (!top) return [];
  const step = prompt(c, top).replace(/\s*=\s*\?$/, "");
  return kind === "phan-so-chia"
    ? ["Chia cho một phân số là nhân với phân số đảo ngược.", `Vậy phép tính thành ${sum}.`, "Con nhân tử với tử, mẫu với mẫu nha."]
    : ["Nhân phân số thì tử nhân tử, mẫu nhân mẫu.", `Tử số mới là ${step}.`, "Con nhân hai mẫu số nữa rồi ghép lại nha."];
}

function order(c: Ctx): string[] {
  const s = c.asks.find((x) => x.title === "Tính lượt 1");
  if (!s?.after) return [];
  return ["Trong ngoặc làm trước, rồi nhân chia, sau cùng mới cộng trừ.", `Ở đây con làm ${expr(c.t(s.after.write))} trước.`, "Xong lượt đó, con thay bằng kết quả rồi tính tiếp nha."];
}

function findX(c: Ctx): string[] {
  const s = c.asks.at(-1), pick = c.steps.find((x) => x.title === "Chọn phép tính");
  if (!s || !pick?.after) return [];
  return [c.t(s.help?.again), `Ở đây con tính ${c.t(pick.after.write)}.`, "Tính xong con thay vào đề để thử lại nha."];
}

// ---- bài lời văn và đại lượng ---------------------------------------------------------------------------------------------

const REASON: Record<string, string> = {
  "+": "Gộp lại hay thêm vào thì số nhiều lên, nên mình cộng.",
  "−": "Bớt đi hay tìm phần còn lại thì số ít đi, nên mình trừ.",
  "×": "Các phần bằng nhau và lặp lại nhiều lần, nên mình nhân.",
  ":": "Chia đều nghĩa là phần nào cũng bằng nhau, nên mình chia.",
};

function story(c: Ctx): string[] {
  const stages = c.asks.filter((s) => s.ask?.kind === "number");
  const first = stages[0];
  if (!first?.after) return [];
  const calc = expr(c.t(first.after.write));
  const op = /[+−×:]/.exec(calc)?.[0];
  if (!op) return [];
  const pick = c.steps[c.steps.indexOf(first) - 1];
  const what = pick?.ask ? /^Muốn tìm (.+?), con làm phép gì\?$/.exec(prompt(c, pick))?.[1] : undefined;
  // Lời của bước chọn phép tính là câu kể thì dùng được, là câu hỏi thì thay bằng lý do theo phép tính.
  const said = pick ? c.t(pick.say) : "";
  const own: Record<string, string> = { "trung-binh-cong": "Trung bình cộng là san đều tổng cho từng số.", "mua-ban-tra-lai": "Mình tính tiền mua hàng trước đã." };
  const reason = own[c.l.kind] ?? (said && !/[?]|Con xem/.test(said) ? said : REASON[op]);
  return [
    reason,
    what ? `Muốn tìm ${what}, mình tính ${calc}.` : `Trước hết mình tính ${calc}.`,
    c.l.kind === "chia-co-du" ? "Chia xong, con xem còn thừa ra bao nhiêu nha."
      : c.l.kind === "chia-can-it-nhat" ? "Nếu còn dư thì phần dư đó cũng cần chỗ, con nghĩ xem nha."
      : stages.length > 1 ? "Con tính ra rồi làm tiếp bước sau nha." : "Con tính thử xem được bao nhiêu nha.",
  ];
}

/** Hai số biết tổng/hiệu: nói theo sơ đồ đoạn thẳng. */
function parts(c: Ctx): string[] | null {
  const count = c.steps.find((s) => s.title === "Đếm số phần");
  if (count?.after) {
    const calc = c.t(count.after.write), more = calc.includes("−");
    return [c.t(c.steps[0].say), `${more ? "Đoạn dài hơn đoạn ngắn" : "Gộp cả hai đoạn"}: ${calc} phần.`, "Con tìm giá trị một phần trước nha."];
  }
  const cut = c.steps.find((s) => s.title === "Bớt phần hơn");
  return cut?.after ? [c.t(c.steps[0].say), `Bớt phần hơn đi thì hai đoạn bằng nhau, nên mình tính ${c.t(cut.after.write).split(" = ")[0]}.`, "Con tính ra rồi chia đôi để tìm số bé nha."] : null;
}

function geometry(c: Ctx): string[] {
  const k = c.l.kind;
  const half = c.steps.find((s) => s.title === "Tìm nửa chu vi");
  if (half?.after) return ["Chu vi là độ dài đi hết một vòng quanh hình.", `Gộp một chiều dài và một chiều rộng: ${c.t(half.after.write).replace(/^Nửa chu vi:\s*/, "")}.`, k === "chu-nhat-ca-hai" ? "Con tính chu vi trước, rồi tính diện tích nha." : "Cả vòng gồm hai phần như thế, con tính tiếp nha."];
  if (k === "dien-tich-vuong" || k === "dien-tich-chu-nhat") {
    const s = c.steps.find((x) => x.title === "Chọn cách tính");
    return s ? ["Diện tích là phần nằm bên trong hình.", c.t(s.say), "Con lấy số ô mỗi hàng nhân với số hàng nha."] : [];
  }
  const glue = c.steps.find((s) => s.title === "Tính hình ghép");
  if (glue) return ["Diện tích là phần nằm bên trong hình.", c.t(glue.say), "Hình của đề bằng một nửa hình ghép đó, con tính thử nha."];
  return [];
}

function units(c: Ctx): string[] {
  const rule = c.steps.find((s) => s.title === "Nhớ quan hệ đơn vị"), big = c.steps.find((s) => s.title === "Đổi phần lớn");
  if (!rule?.after) return [];
  return ["Trước khi đổi, mình nhớ quan hệ giữa hai đơn vị.", `Mình có ${c.t(rule.after.write)}.`, big ? `${c.t(big.say)} Rồi cộng phần còn lại nha.` : "Con đổi theo quan hệ đó nha."];
}

function speed(c: Ctx): string[] {
  const s = c.asks.at(-1);
  if (!s?.after) return [];
  const calc = expr(c.t(s.after.write));
  return calc ? [c.t(c.steps[0].say), `Ở đây mình tính ${calc}.`, "Con tính thử nha."] : [];
}

function special(c: Ctx): string[] {
  const k = c.l.kind;
  if (k === "lam-tron") {
    const s = c.steps.find((x) => x.title === "Tìm chữ số quyết định");
    return s ? [c.t(c.steps[0].say), `${c.t(s.say)} Từ 5 trở lên thì làm tròn lên, dưới 5 thì giữ.`, "Con viết số đã làm tròn nha."] : [];
  }
  if (k.startsWith("so-sanh")) return ["Mình so từ hàng cao nhất, từ trái sang phải.", "Số nào có nhiều chữ số hơn ở phần nguyên thì lớn hơn.", "Con thử điền dấu nha."];
  if (k === "phan-tram-cua-so") {
    const s = c.steps.find((x) => x.title === "Tìm 1 phần trăm");
    return s?.after ? ["Cả số là 100 phần trăm, nên mình tìm 1 phần trăm trước.", `1 phần trăm là ${c.t(s.after.write)}.`, "Con nhân kết quả đó với số phần trăm đề hỏi nha."] : [];
  }
  if (k === "thoi-gian-troi") {
    const s = c.asks.at(-1);
    return ["Mình đếm theo các mốc giờ tròn cho dễ.", `Con tự đếm: ${lower(prompt(c, s!)).replace(/\?$/, "")}?`];
  }
  return [];
}

function bySteps(c: Ctx): string[] {
  const s = c.asks.find((x) => x.ask?.kind === "number" || x.ask?.kind === "choice") ?? c.asks[0];
  if (!s || s === c.asks.at(-1)) return [];
  return [c.t(c.steps[0].say), c.t(s.ask?.prompt), "Con làm bước đó trước rồi mình làm tiếp nha."];
}

function compose(c: Ctx): string[] {
  const k = c.l.kind;
  if (k === "cong-cot") return addition(c);
  if (k === "tru-cot") return subtraction(c);
  if (k === "nhan-cot") return columnTimes(c);
  if (k === "chia-cot") return columnDivide(c);
  if (/^(cong|tru|nhan|chia)-nho$/.test(k)) return overTen(c) ?? small(c);
  if (k.startsWith("phan-so-")) return fraction(c);
  if (k === "thu-tu-phep-tinh") return order(c);
  if (k === "tim-x") return findX(c);
  if (/^(chu-vi|dien-tich|chu-nhat)/.test(k)) return geometry(c);
  if (/^(tong|hieu)-/.test(k)) return parts(c) ?? story(c);
  if (k.startsWith("doi-don-vi")) return units(c);
  if (k.startsWith("chuyen-dong")) return speed(c);
  const own = special(c);
  return own.length ? own : story(c);
}

const CHIP_SETS = {
  muon: ["Sao phải mượn vậy?", "Con chưa hiểu chỗ bớt thêm"],
  nho: ["Số nhớ là gì vậy?", "Sao phải làm từ bên phải?"],
  chung: ["Vì sao làm như vậy?", "Con chưa hiểu bước đầu"],
};
/** Mọi chip do mã soạn: bấm vào luôn là hỏi nối về đề vừa nói (server/lac/follow.ts). */
export const FOLLOW_CHIPS: readonly string[] = Object.values(CHIP_SETS).flat();
/** Gợi ý chạm do mã soạn: không có số nào. */
const chips = (kind: string): string[] => CHIP_SETS[kind === "tru-cot" ? "muon" : kind === "cong-cot" || kind === "nhan-cot" ? "nho" : "chung"];

const measure = (l: Lesson, t: Read, s: Step | undefined) => (s?.ask?.kind === "number" ? t(`{${s.ask.answer}${l.nums.find((n) => n.id === (s.ask as { answer: string }).answer)?.unit ? ".u" : ""}}`) : "");

/** Đề hỏi hơn một ý (thương và dư, chu vi và diện tích, hai số) thì đáp số phải đủ. null: chỉ một số. */
export function answerOf(l: Lesson): string | null {
  const t = reader(l), by = (title: RegExp) => l.steps.find((s) => s.ask?.kind === "number" && title.test(s.title));
  const say = (s: Step | undefined) => measure(l, t, s);
  const rest = by(/^(Tìm số dư|Phần còn thừa)$/);
  if (rest && rest === [...l.steps].reverse().find((s) => s.ask)) {
    const whole = by(/^(Viết thương|Mỗi phần)$/);
    return whole ? `${say(whole)}, dư ${say(rest)}` : null;
  }
  const around = by(/^Tính chu vi$/), inside = by(/^Tính diện tích$/);
  if (around && inside) return `Chu vi ${say(around)}, diện tích ${say(inside)}`;
  const big = by(/^Tìm số lớn$/);
  if (!big) return null;
  const small = by(/^Tìm số bé$/);
  if (small) return `Số bé ${say(small)}, số lớn ${say(big)}`;
  // Tổng/hiệu và tỉ số: số bé suy từ tổng (hay hiệu) đem chia ở bước "Tìm một phần".
  const part = by(/^Tìm một phần$/);
  const whole = part?.ask?.kind === "number" ? /^([\d ,]+) : /.exec(t(part.ask.prompt))?.[1] : undefined;
  if (!whole || big.ask?.kind !== "number") return null;
  const total = parseQ(whole.replace(/ /g, "")), large = values(l).get(big.ask.answer);
  if (!total || !large) return null;
  const other = l.kind.startsWith("tong") ? sub(total, large) : l.kind.startsWith("hieu") ? sub(large, total) : null;
  return other ? `Số bé ${fmt(other)}, số lớn ${say(big)}` : null;
}

/** Đáp số cuối của bài: mọi câu nhắc tới nó (mà đề không có) đều bị bỏ. */
function hidden(l: Lesson): (line: string) => boolean {
  const last = [...l.steps].reverse().find((s) => s.ask?.kind === "number")?.ask;
  const answer = last?.kind === "number" ? values(l).get(last.answer) : undefined;
  const read = (s: string): Q[] => (s.match(NUMBER) ?? []).flatMap((x) => { const q = parseQ(x.replace(/ /g, "")); return q ? [q] : []; });
  const given = [...read(l.problem), parseQ("1")!, parseQ("10")!, parseQ("100")!];
  const finals = [...(answer ? [answer] : []), ...read(answerOf(l) ?? "")].filter((a) => !given.some((g) => eq(g, a)));
  return (line) => read(line).some((n) => finals.some((a) => eq(n, a)));
}

export function tell(lesson: Lesson): Told {
  const c: Ctx = { l: lesson, t: reader(lesson), steps: lesson.steps, asks: lesson.steps.filter((s) => s.ask) };
  const leaks = hidden(lesson);
  const ok = (s: string) => !!s && !/[{}?]{2}|[{}]|(^|\s)\?(\s|$)/.test(s) && !leaks(s);
  let lines = compose(c).filter(ok);
  if (lines.length < 2) lines = bySteps(c).filter(ok);
  if (lines.length < 2) lines = ["Bài này mình làm từng bước thì dễ hiểu lắm.", OPEN];
  return { lines: lines.slice(0, 3), chips: chips(lesson.kind) };
}

/** Giảng lại đúng bước bé hỏi, chỉ nêu phép tính của bước, không nói kết quả. Dùng khi lời mô hình không câu nào đứng được. */
export function explain(lesson: Lesson, question: string): string[] {
  const at = /hàng (đơn vị|chục nghìn|trăm nghìn|chục|trăm|nghìn|phần mười|phần trăm)/iu.exec(question.normalize("NFC"))?.[1].toLocaleLowerCase("vi");
  const step = at ? lesson.steps.find((s) => s.title === `Hàng ${at}` && s.ask) : undefined;
  if (!step) return tell(lesson).lines;
  const expr = reader(lesson)(step.ask!.prompt).replace(/\s*=\s*\?$/, "");
  const owed = /[−+] \d+ [−+] \d+$/.test(expr);
  if (lesson.kind === "tru-cot") return [
    ...(owed ? [`Hàng ${at} đã cho hàng bên phải mượn, nên con nhớ bớt thêm 1.`] : []),
    ...(Number(/^\d+/.exec(expr)?.[0]) >= 10 ? [`Hàng ${at} không đủ để trừ, con mượn 1 ở hàng bên trái.`] : []),
    `Hàng ${at} con tính ${expr} nha.`,
  ];
  return [...(owed && lesson.kind === "cong-cot" ? [`Hàng ${at} có thêm số nhớ từ hàng bên phải.`] : []), `Hàng ${at} con tính ${expr} nha.`];
}
