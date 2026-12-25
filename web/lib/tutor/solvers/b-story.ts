// Câu chuyện nhiều bước (trạng thái số lượng + sự kiện), mua bán, và vài tình huống đời sống có luật rõ ràng.
// Mọi số trong đề phải có đúng một vai; thiếu vai hay thừa số thì trả null.
import type { SolveResult } from "../contract.ts";

import { cap, type Op, type Stage } from "./b-lesson.ts";
import { finish, given, mid, nice, sensible, same, unitFor, val, plainCount, word1, WRONG, type Ctx, type Row } from "./b-common.ts";
import type { Rec } from "./b-read.ts";

type Ev = { sign: 1 | -1; v: string; n: number; u: string };
const howMany = (u: string) => (u ? `bao nhiêu ${nice(u)}` : "bao nhiêu");
const of = <T extends Rec["t"]>(c: Ctx, t: T) => c.r.recs.filter((x): x is Extract<Rec, { t: T }> => x.t === t);
const sp = (s: string) => s.replace(/ {2,}/g, " ").trim();

/** Ai làm việc trong từng sự kiện; null nếu là chuyện của người khác. */
function events(c: Ctx, owner: string, rest: Rec[]): Ev[] | null {
  const { r } = c;
  const place = !owner || r.R("^(trong|trên|cửa hàng|kho|rổ|hộp|thùng|đàn|vườn|bến|bãi|sân|xe|nhà|tấm|cuộn|sợi|bể)(?![\\p{L}])").test(owner);
  const out: (Ev | null)[] = rest.map((x) => {
    if (x.t === "event") {
      const e = { sign: x.sign, v: x.v, n: x.n, u: x.u };
      if (x.to && x.to === owner) return null;
      if (!x.s || x.s === owner) return e;
      if (r.R("^(đã )?(cho|tặng|biếu)").test(x.v) && owner && (x.to === owner || (!x.to && r.R("thêm$").test(x.v)))) return { ...e, sign: 1 };
      // "Buổi chiều bán", "gà đẻ thêm": chủ của số đồ vẫn như cũ.
      if (place || r.R("^(đẻ|nở)").test(x.v) || r.R("^(buổi|ngày|sau đó|lần|hôm|đến|rồi|sáng|chiều)").test(x.s)) return e;
      return null;
    }
    if (x.t !== "have" || !r.R("^(mua|hái|bán|được)").test(x.v)) return null;
    if (x.s && x.s !== owner && !r.R("^(buổi|ngày|sau đó|lần|hôm|sáng|chiều)").test(x.s)) return null;
    return { sign: r.R("^bán").test(x.v) ? -1 : 1, v: x.v, n: x.n, u: x.u };
  });
  return out.every(Boolean) ? (out as Ev[]) : null;
}

export function story(c: Ctx): SolveResult {
  const { r, a, b } = c;
  if (a.rem || a.avg || a.pct || a.each || a.gap || a.times || of(c, "per").length) return null;
  const recs = r.recs;
  if (r.tokens.length !== recs.length || r.tokens.some((t) => t.pct)) return null;
  const ends = of(c, "end");
  if (a.initial) {
    if (ends.length !== 1 || recs[recs.length - 1] !== ends[0]) return null;
  } else if (ends.length) return null;
  const head = !a.initial && recs[0]?.t === "have" ? recs[0] : null;
  if (!a.initial && !head) return null;
  const rest = a.initial ? recs.slice(0, -1) : recs.slice(1);
  if (!rest.length || rest.length > 2) return null;
  const owner = head ? head.s : (rest[0].t === "event" ? rest[0].s : "");
  const ev = events(c, owner, rest);
  if (!ev) return null;
  // "Sau lần đầu còn bao nhiêu" hỏi số ở giữa chừng, không phải số cuối.
  if (ev.length > 1 && r.R("(?:lần|ngày|buổi) (?:đầu|một|thứ nhất)").test(a.raw)) return null;
  const fracAt = ev.findIndex((e) => r.tokens[e.n].frac);
  if (ev.some((e, i) => r.tokens[e.n].frac && i !== 0) || (a.initial && fracAt >= 0) || (head && r.tokens[head.n].frac)) return null;
  const startU = head ? head.u : ends[0].u;
  if (fracAt === 0) {
    // "1/4 m" là một lượng đo, không phải một phần của cả tấm: chỉ nhận "số ..." hoặc gọi đúng tên vật.
    const u = ev[0].u, named = u.replace(r.R("^(số|so) "), "");
    const ofAll = named !== u && (named === "đó" || named === "do" || same(named, startU) || startU.endsWith(named) || owner.endsWith(named));
    if (!ofAll && !(u && u === owner)) return null;
  }
  const units = [startU, ...ev.filter((e, i) => i !== fracAt).map((e) => e.u)];
  if (units.some((u) => /^(số|so) /.test(u))) return null;
  const unit = unitFor(a.u, units);
  if (unit === null) return null;
  const hasMinus = ev.some((e) => e.sign < 0), hasPlus = ev.some((e) => e.sign > 0);
  // Câu hỏi phải về số còn lại hoặc số sau cùng.
  if (!a.initial) {
    const asksNow = a.left || r.R("(?<![\\p{L}])(có|trên|trong)(?![\\p{L}])").test(a.raw);
    if (!asksNow || (hasMinus && !hasPlus && !a.left && !r.R("bây giờ|lúc này|giờ").test(a.raw)) || (hasMinus && !hasPlus && a.total)) return null;
    const others = recs.flatMap((x) => (x.t === "event" && x.to ? [x.to] : []));
    if (others.some((o) => r.R(`(?<![\\p{L}])${o}(?![\\p{L}])`).test(a.raw))) return null;
  } else if (a.total || a.left) return null;

  const U = nice(unit);
  const stages: Stage[] = [], rows: Row[] = [], lines: string[] = [];
  const thing = sp(`số ${U}`);
  if (a.initial) {
    let cur = given(c, "e", ends[0].n, "");
    const ids = ev.map((e, i) => given(c, `q${i}`, e.n, ""));
    for (let i = ev.length - 1; i >= 0; i--) {
      const op: Op = ev[i].sign > 0 ? "-" : "+";
      const out = b.calc(`r${i}`, `${cur} ${op} ${ids[i]}`, U || undefined);
      if (!sensible(b.v(out), unit)) return WRONG;
      stages.push({
        title: op === "+" ? "Trả lại phần bớt" : "Bỏ phần thêm", pick: !stages.length, op, x: cur, y: ids[i], out,
        what: i ? `${thing} trước đó` : `${thing} lúc đầu`,
        why: op === "+" ? `Mình đi ngược câu chuyện. Trước khi bớt {${ids[i]}} thì có nhiều hay ít hơn?` : `Mình đi ngược câu chuyện. Trước khi thêm {${ids[i]}} thì có nhiều hay ít hơn?`,
        again: op === "+" ? `{${ids[i]}} đã bị lấy đi. Muốn về lúc trước thì đặt nó trở lại.` : `{${ids[i]}} mới đến sau. Muốn về lúc trước thì bỏ nó ra.`,
        ...(i === 0 && ev.length === 1 ? { check: { say: "Thử lại theo đúng câu chuyện của đề.", write: `{${out}} ${ev[0].sign > 0 ? "+" : "−"} {${ids[0]}} = {${cur}}` } } : {}),
      });
      cur = out;
    }
    rows.push({ label: "Lúc đầu", segs: [{ size: cur, tag: "?" }] });
    ev.forEach((e, i) => rows.push({ label: e.sign > 0 ? "Thêm" : "Bớt", segs: [{ size: ids[i], tag: `{${ids[i]}}`, ...(e.sign < 0 ? { dashed: true } : {}) }] }));
    rows.push({ label: "Sau cùng", segs: [{ size: "e", tag: "{e}" }] });
    lines.push(...ev.map((e, i) => `${e.sign > 0 ? "Thêm" : "Bớt"}: {${ids[i]}}`), `Sau cùng: {e} ${U}`.trim());
    return finish(c, { kind: "tim-luc-dau", title: "Tìm số lúc đầu", stages, rows, given: lines, wants: sp(`Lúc đầu có ${howMany(unit)}`), intro: "Đề cho chuyện đã xảy ra và số còn sau cùng." });
  }
  given(c, "a0", head!.n, "");
  rows.push({ label: "Lúc đầu", segs: [{ size: "a0", tag: "{a0}" }] });
  lines.push(`Lúc đầu: {a0} ${U}`.trim());
  let cur = "a0";
  for (const [i, e] of ev.entries()) {
    let y: string;
    const verb = e.v.replace(r.R("^đã "), "");
    if (i === fracAt) {
      const f = val(c, e.n);
      if (f.n <= 0 || f.n >= f.d) return WRONG;
      const F = given(c, "f", e.n, ""), num = b.lit(f.n), den = b.lit(f.d);
      const one = b.calc("mot", `a0 / ${den}`, U || undefined);
      y = f.n === 1 ? one : b.calc("phan", `${one} * ${num}`, U || undefined);
      if (!sensible(b.v(one), unit)) return WRONG;
      stages.push({ title: "Tìm một phần", pick: true, op: "/", x: "a0", y: den, out: one, what: f.n === 1 ? sp(`${thing} đã ${verb}`) : "một phần", why: "Mẫu số cho biết cả số được chia thành mấy phần." });
      if (f.n !== 1) stages.push({ title: "Lấy mấy phần", op: "*", x: one, y: num, out: y, what: sp(`${thing} đã ${verb}`), why: "Tử số cho biết lấy mấy phần như vậy." });
      lines.push(`${cap(verb)}: {${F}} ${e.u.startsWith("số") ? e.u : ""}`.trim());
      rows.push({ label: cap(verb), segs: [{ size: y, dashed: true }] });
    } else {
      y = given(c, `q${i}`, e.n, "");
      rows.push({ label: e.sign > 0 ? "Thêm" : "Bớt", segs: [{ size: y, tag: `{${y}}`, ...(e.sign < 0 ? { dashed: true } : {}) }] });
      lines.push(`${e.sign > 0 ? "Thêm" : "Bớt"}: {${y}}`);
    }
    const op: Op = e.sign > 0 ? "+" : "-";
    const out = b.calc(`r${i}`, `${cur} ${op} ${y}`, U || undefined);
    if (!sensible(b.v(out), unit)) return WRONG;
    const last = i === ev.length - 1;
    stages.push({
      title: op === "+" ? "Thêm vào" : "Bớt đi", pick: !stages.length, op, x: cur, y, out,
      what: last ? (hasPlus && hasMinus ? sp(`${thing} lúc sau`) : hasMinus ? sp(`${thing} còn lại`) : sp(`${thing} lúc sau`)) : sp(`${thing} sau lần đầu`),
      why: op === "+" ? `Sau đó {${y}} được thêm vào. Số sẽ nhiều lên hay ít đi?` : `Sau đó {${y}} bị bớt ra. Số sẽ nhiều lên hay ít đi?`,
    });
    cur = out;
  }
  return finish(c, {
    kind: fracAt === 0 ? "phan-so-con-lai" : hasMinus && hasPlus ? "them-bot" : hasMinus ? (ev.length > 1 ? "bot-hai-lan" : "bot-di") : ev.length > 1 ? "them-hai-lan" : "them-vao",
    title: hasMinus ? "Tìm số còn lại" : "Tìm số lúc sau", stages, rows, given: lines,
    wants: sp(hasMinus ? `Còn lại ${howMany(unit)}` : `Có tất cả ${howMany(unit)}`),
    intro: "Mình vẽ số lúc đầu, rồi xem chuyện gì xảy ra tiếp.",
  });
}

// ---- Mua bán: số lượng, giá một đơn vị, tiền đưa ---------------------------------------------------------------------------

export function shop(c: Ctx): SolveResult {
  const { r, a, b } = c;
  if (a.gap || a.avg || a.pct || a.times || a.rem || a.initial) return null;
  const qty = of(c, "have"), price = [...of(c, "price"), ...of(c, "per")], pay = of(c, "pay");
  if (qty.length !== 1 || price.length !== 1 || pay.length > 1 || r.recs.length !== 2 + pay.length || r.tokens.length !== r.recs.length || !r.tokens.every(plainCount)) return null;
  const n = qty[0], p = price[0], money = p.t === "per" ? p.u : "đồng";
  const item = word1(n.u);
  if (!r.R("^(đồng|nghìn_đồng)$").test(money) || !item || word1(p.c) !== item) return null;
  const change = r.R("trả lại|thối lại|tiền thừa|còn lại|còn bao nhiêu").test(a.raw);
  const cost = !change && r.R("hết|phải trả|bao nhiêu tiền|giá").test(a.raw);
  if (change !== !!pay.length || (!change && !cost)) return null;
  // "Mua bút hết bao nhiêu" khi đề chỉ nói vở: món được hỏi phải có trong phần cho.
  const bought = r.R("(?<![\\p{L}])(?:mua|tiền) (?:#\\d+ )?(?:(?:quyển|cuốn|cái|chiếc|cây) )?(?<w>\\p{L}+)").exec(a.raw)?.groups!.w;
  if (bought && !/^(hàng|hết|bao|tất|là|phải|trả|được|đó|như|thế|của|cho|thừa|còn|mua)$/u.test(bought) && c.problem.toLocaleLowerCase("vi").split(/[^\p{L}]+/u).filter((w) => w === bought).length < 2) return null;
  const Qn = given(c, "n", n.n, ""), P = given(c, "p", p.n, money);
  const [x, y] = b.v(Qn).n <= b.v(P).n ? [P, Qn] : [Qn, P];
  const T = b.calc("tien", `${x} * ${y}`, nice(money));
  if (!b.v(Qn).n || !b.v(P).n) return null;
  const stages: Stage[] = [{ title: "Tiền mua hàng", pick: true, op: "*", x, y, out: T, what: "số tiền mua hàng", why: `Một ${item} giá {${P}}. Mua {${Qn}} ${item} như thế.`, again: `Cứ thêm một ${item} là trả thêm {${P}} ${nice(money)}.` }];
  const rows: Row[] = [{ label: cap(`một ${item}`), segs: [{ size: P, tag: `{${P}}` }] }, { label: "Tiền hàng", segs: [{ size: T }] }];
  const lines = [`Mua: {${Qn}} ${nice(n.u)}`, `Giá một ${item}: {${P}} ${nice(money)}`];
  if (change) {
    const D = given(c, "d", pay[0].n, money);
    const back = b.calc("thoi", `${D} - ${T}`, nice(money));
    if (b.v(back).n < 0) return WRONG;
    stages.push({ title: "Tiền trả lại", op: "-", x: D, y: T, out: back, what: "tiền được trả lại", why: "Đưa nhiều hơn tiền hàng thì phần dư được trả lại.", again: `Trong {${D}} ${nice(money)} đã đưa, người bán chỉ giữ tiền hàng.` });
    rows.push({ label: "Tiền đưa", segs: [{ size: D, tag: `{${D}}` }] });
    lines.push(`Đưa: {${D}} ${nice(money)}`);
  }
  return finish(c, { kind: change ? "mua-ban-tra-lai" : "mua-ban-tien", title: "Mua hàng", stages, rows, given: lines, wants: change ? "Số tiền được trả lại" : "Số tiền phải trả", intro: "Mình xem giá một phần trước, rồi tính cả số hàng." });
}

// ---- Số chân, tuổi sau vài năm, làm chung, thời gian, phần trăm ngược, phần còn lại của cả nhóm -----------------------------

/** Danh sách đóng: chỉ con vật ai cũng biết số chân. */
const LEGS: Record<string, number> = { gà: 2, vịt: 2, ngan: 2, ngỗng: 2, chim: 2, chó: 4, mèo: 4, trâu: 4, bò: 4, lợn: 4, heo: 4, thỏ: 4, dê: 4, cừu: 4, ngựa: 4 };

function legs(c: Ctx): SolveResult {
  const { r, a, b } = c;
  const haves = of(c, "have");
  if (!r.R("(?<![\\p{L}])chân(?![\\p{L}])").test(a.raw) || haves.length !== r.recs.length || haves.length < 1 || haves.length > 3 || r.tokens.length !== haves.length || !r.tokens.every(plainCount)) return null;
  if (a.gap || a.left || a.each || a.times) return null;
  const animals = haves.map((h) => r.R("^con ([^ ]+)$").exec(h.u)?.[1] ?? "");
  if (animals.some((x) => !LEGS[x]) || new Set(animals).size !== animals.length) return null;
  // Hỏi chân của riêng một loài (hay một nhóm) thì không được đếm cả đàn.
  const named = Object.keys(LEGS).filter((x) => r.R(`(?<![\\p{L}])${x}(?![\\p{L}])`).test(a.raw));
  if ((named.length && animals.some((x) => !named.includes(x))) || named.some((x) => !animals.includes(x)) || r.R("gia súc|gia cầm|loài|đàn (?:lớn|nhỏ)").test(a.raw)) return null;
  const stages: Stage[] = [], rows: Row[] = [], lines: string[] = [], outs: string[] = [];
  for (const [i, h] of haves.entries()) {
    const n = given(c, `a${i}`, h.n, "");
    if (!b.v(n).n) return null;
    const leg = b.lit(LEGS[animals[i]]), out = b.calc(`ch${i}`, `${n} * ${leg}`, "chân");
    stages.push({ title: `Chân ${animals[i]}`, pick: i === 0, op: "*", x: leg, y: n, out, what: `số chân ${animals[i]}`, why: `Con ${animals[i]} nào cũng có {${leg}} chân, và có {${n}} con.`, again: `Đếm chân từng con ${animals[i]}: con nào cũng góp {${leg}} chân.` });
    rows.push({ label: cap(`chân ${animals[i]}`), segs: [{ size: out }] });
    lines.push(`{${n}} con ${animals[i]}, mỗi con {${leg}} chân`);
    outs.push(out);
  }
  if (outs.length > 1) {
    const all = b.calc("tong", outs.join(" + "), "chân");
    stages.push({ title: "Gộp số chân", op: "+", x: outs[0], y: outs[1], ...(outs.length > 2 ? { terms: outs } : {}), out: all, what: "tất cả số chân", why: "Đề hỏi chân của tất cả các con." });
  }
  return finish(c, { kind: "dem-chan", title: "Đếm số chân", stages, rows, given: lines, wants: "Tất cả bao nhiêu chân", intro: "Mình cần nhớ mỗi con vật có mấy chân." });
}

function ages(c: Ctx): SolveResult {
  const { r, a, b } = c;
  const haves = of(c, "have");
  const when = r.R("(?<![\\p{L}])(?:(?:sau )?#(?<m>\\d+) năm (?<d>nữa|trước)|sau #(?<m2>\\d+) năm(?: nữa)?)(?![\\p{L}])").exec(a.raw);
  if (!when || !haves.length || haves.length > 2 || r.recs.length !== haves.length || r.tokens.length !== haves.length + 1 || !r.tokens.every(plainCount) || haves.some((h) => h.u !== "tuổi" || !h.s) || haves[0].s === haves[1]?.s) return null;
  const past = when.groups!.d === r.R("trước").source;
  const [A, B] = haves;
  const q0 = a.raw.replace(when[0], " ");
  const at = (s: string) => q0.search(r.R(`(?<![\\p{L}])${s}(?![\\p{L}])`));
  const times = a.times, sum = !times && a.total, gap = !times && a.gap;
  let big = A, small = B ?? A;
  // Hỏi một người mà đề cho tuổi hai người thì còn số thừa; hỏi hai người thì phải đủ hai.
  if (haves.length !== (times || sum ? 2 : 1)) return null;
  if (times) { if (at(A.s) < 0 || at(B.s) < 0) return null; if (at(B.s) < at(A.s)) [big, small] = [B, A]; }
  else if (!sum && (gap || at(A.s) < 0)) return null;
  const x = given(c, "a", big.n, ""), y = B ? given(c, "c", small.n, "") : "", m = given(c, "m", Number(when.groups!.m ?? when.groups!.m2), "");
  const op: Op = past ? "-" : "+", later = past ? "trước đây" : "sau đó";
  const BIG = mid(c, big.s, "người thứ nhất"), SMALL = mid(c, small.s, "người thứ hai");
  const two = haves.length === 2;
  const stages: Stage[] = [], rows: Row[] = [{ label: cap(BIG), segs: [{ size: x, tag: `{${x}}` }] }, ...(two ? [{ label: cap(SMALL), segs: [{ size: y, tag: `{${y}}` }] }] : [])];
  const grow = (ref: string, id: string, who: string, pick: boolean) => {
    const out = b.calc(id, `${ref} ${op} ${m}`, "tuổi");
    stages.push({ title: `Tuổi ${who} lúc đó`.split(" ").slice(0, 6).join(" "), pick, op, x: ref, y: m, out, what: `tuổi ${who} lúc đó`, why: past ? `{${m}} năm trước, ai cũng trẻ hơn bấy nhiêu tuổi.` : `Qua {${m}} năm, ai cũng thêm bấy nhiêu tuổi.`, again: `Cứ mỗi năm ${who} ${past ? "lùi lại" : "lớn thêm"} một tuổi.` });
    return out;
  };
  const nx = grow(x, "tx", BIG, true);
  if (b.v(nx).n <= 0) return WRONG;
  const lines = [`${cap(BIG)}: {${x}} tuổi`, ...(two ? [`${cap(SMALL)}: {${y}} tuổi`] : []), `Hỏi ${past ? "trước đây" : "sau"}: {${m}} năm`];
  let wants: string;
  if (times || sum) {
    const ny = grow(y, "ty", SMALL, false);
    if (b.v(ny).n <= 0) return WRONG;
    if (times && b.v(nx).n % b.v(ny).n) return null;
    const out = b.calc("kq", `${nx} ${times ? "/" : "+"} ${ny}`, times ? "lần" : "tuổi");
    stages.push(times
      ? { title: "Gấp mấy lần", op: "/", x: nx, y: ny, out, what: "số lần", why: "So tuổi hai người ở cùng một thời điểm." }
      : { title: "Tổng số tuổi", op: "+", x: nx, y: ny, out, what: "tổng số tuổi lúc đó", why: "Gộp tuổi hai người ở cùng một thời điểm." });
    wants = times ? `${cap(BIG)} gấp ${SMALL} mấy lần` : "Tổng số tuổi lúc đó";
  } else wants = `Tuổi ${BIG} ${later}`;
  return finish(c, { kind: "tuoi-theo-nam", title: past ? "Tuổi mấy năm trước" : "Tuổi mấy năm sau", stages, rows, given: lines, wants, intro: "Thời gian trôi thì tuổi của ai cũng đổi như nhau." });
}

/** Cùng một việc, càng đông người càng ít ngày. */
function work(c: Ctx): SolveResult {
  const { r, a, b } = c;
  const w = of(c, "work")[0];
  if (!w || r.recs.length !== 1 || r.tokens.length !== 3 || !r.tokens.every(plainCount) || r.R("thêm|bớt|mỗi").test(a.raw) || a.gap || a.times) return null;
  const nums = a.raw.match(/#(\d+)/g);
  if (nums?.length !== 1) return null;
  const k = Number(nums[0].slice(1));
  const askTime = r.R(`#${k} ${w.pu}`).test(a.raw) && a.u.startsWith(w.tu);
  const askPeople = r.R(`#${k} ${w.tu}`).test(a.raw) && a.u.startsWith(w.pu);
  if (askTime === askPeople) return null;
  const P = given(c, "n", w.a, ""), T = given(c, "t", w.b, ""), K = given(c, "m", k, "");
  if (!b.v(K).n || !b.v(P).n || !b.v(T).n) return WRONG;
  const all = b.calc("cong", `${P} * ${T}`);
  const out = b.calc("kq", `${all} / ${K}`, askTime ? w.tu : w.pu);
  if (b.v(out).d !== 1) return null;
  const one = askTime ? `một mình làm thì mất bao nhiêu ${w.tu}` : `muốn xong trong một ${w.tu} thì cần bao nhiêu ${w.pu}`;
  const stages: Stage[] = [
    { title: askTime ? `Nếu chỉ một ${w.pu}` : `Nếu trong một ${w.tu}`, pick: true, op: "*", x: askTime ? T : P, y: askTime ? P : T, out: all, what: askTime ? `số ${w.tu} cho một ${w.pu}` : `số ${w.pu} cần cho một ${w.tu}`, why: `Nghĩ xem ${one}. Nhiều hơn hay ít đi?`, again: askTime ? `Một ${w.pu} phải gánh phần việc của tất cả, nên lâu hơn nhiều.` : `Dồn việc vào một ${w.tu} thì phải đông người hơn nhiều.` },
    { title: askTime ? "Chia cho số mới" : "Chia cho thời gian mới", op: "/", x: all, y: K, out, what: askTime ? `số ${w.tu}` : `số ${w.pu}`, why: "Việc vẫn thế, giờ được chia ra cho đều.", again: `Càng nhiều ${askTime ? w.pu : w.tu} cùng chia việc thì mỗi phần càng nhỏ.` },
  ];
  const rows: Row[] = [{ label: cap(`${w.pu} và ${w.tu} lúc đầu`), segs: [{ size: all, tag: `{${P}} × {${T}}`, ticks: askTime ? P : T }] }];
  return finish(c, { kind: "ti-le-nghich", title: "Làm chung một việc", stages: stages.map((s, i) => (i ? s : { ...s, row: false })), rows, given: [`{${P}} ${w.pu}: {${T}} ${w.tu}`, `{${K}} ${askTime ? w.pu : w.tu}: chưa biết`], wants: askTime ? `Cần mấy ${w.tu}` : `Cần mấy ${w.pu}`, intro: "Cùng một công việc: càng đông thì càng nhanh xong." });
}

function span(c: Ctx): SolveResult {
  const { r, a, b } = c;
  const s = of(c, "span")[0];
  if (!s || r.recs.length !== 1 || r.tokens.length !== 3 || !r.tokens.every(plainCount) || !r.R("(?:mỗi|một|trong 1) giờ").test(a.raw)) return null;
  if (a.u && !same(a.u, s.u)) return null;
  const x = given(c, "bd", s.a, ""), y = given(c, "kt", s.b, ""), N = given(c, "n", s.n, "");
  if (b.v(y).n * b.v(x).d <= b.v(x).n * b.v(y).d || b.v(y).n > 24) return WRONG;
  const h = b.calc("gio", `${y} - ${x}`, "giờ");
  const out = b.calc("kq", `${N} / ${h}`, nice(s.u));
  if (!sensible(b.v(out), s.u)) return WRONG;
  return finish(c, {
    kind: "moi-gio", title: "Mỗi giờ được bao nhiêu",
    stages: [
      { title: "Đếm số giờ", op: "-", x: y, y: x, out: h, what: "số giờ đã làm", why: `Từ {${x}} giờ đến {${y}} giờ là bao lâu?` },
      { title: "Chia đều mỗi giờ", pick: true, op: "/", x: N, y: h, out, what: sp(`số ${nice(s.u)} mỗi giờ`), why: "Đề muốn biết riêng một giờ." },
    ],
    rows: [{ label: "Cả buổi", segs: [{ size: N, tag: `{${N}}` }] }],
    given: [`Từ {${x}} giờ đến {${y}} giờ`, `Được {${N}} ${nice(s.u)}`], wants: sp(`Mỗi giờ được ${howMany(s.u)}`), intro: "Mình tìm số giờ trước, rồi chia đều.",
  });
}

/** "18 bạn nữ chiếm 60% số học sinh cả lớp": tìm cả lớp. */
function wholeFromPercent(c: Ctx): SolveResult {
  const { r, a, b } = c;
  const part = of(c, "have"), pct = of(c, "pct");
  if (part.length !== 1 || pct.length !== 1 || r.recs.length !== 2 || r.tokens.length !== 2 || pct[0].off || pct[0].what || !r.tokens[pct[0].n].pct || a.gap || a.left || a.pct || a.times) return null;
  const G = r.R("(?<![\\p{L}])(nữ|nam)(?![\\p{L}])").exec(`${part[0].s} ${part[0].u}`)?.[1];
  const name = G && !part[0].u.includes(G) ? `${part[0].u} ${G}` : part[0].u, tag = G ?? name.split(" ").pop()!;
  if (!r.R("cả lớp|cả trường|toàn trường|tất cả|tổng số|^(?:lớp|trường) (?:đó )?có").test(a.raw) || r.R(`(?<![\\p{L}])${tag}(?![\\p{L}])`).test(a.raw)) return null;
  // Hỏi riêng bạn trai, bạn gái thì cả lớp chưa phải đáp án.
  if (r.R("(?<![\\p{L}])(nam|nữ|trai|gái)(?![\\p{L}])").test(a.raw)) return null;
  const x = given(c, "s", part[0].n, ""), P = given(c, "p", pct[0].n, "");
  const p = val(c, pct[0].n);
  if (p.n <= 0 || p.n / p.d > 100) return WRONG;
  const h = b.calc("tram", "100"), one = b.calc("mot", `${x} / ${P}`), U = nice(a.u || name.replace(r.R(" (nữ|nam)$"), ""));
  const out = b.calc("kq", `${one} * ${h}`, U);
  if (!sensible(b.v(out), U) || b.v(one).d > 1000 || 1000 % b.v(one).d) return null;
  return finish(c, {
    kind: "tim-so-biet-phan-tram", title: "Tìm cả lớp từ phần trăm",
    stages: [
      { title: "Tìm một phần trăm", pick: true, op: "/", x, y: P, out: one, what: "một phần trăm", why: `{${x}} ${nice(name)} ứng với {${P}} phần trăm.` },
      { title: "Lấy đủ một trăm", op: "*", x: one, y: h, out, what: sp(`cả số ${U}`), why: "Cả lớp là đủ một trăm phần trăm." },
    ],
    rows: [{ label: cap(nice(name)), segs: [{ size: x, tag: `{${x}}` }] }],
    given: [`{${x}} ${nice(name)}`, `Chiếm {${P}}%`], wants: sp(`Tất cả ${howMany(U)}`), intro: "Phần đã biết chỉ là một phần của trăm phần trăm.",
  });
}

/** Cả nhóm có hai loại nữ và nam: biết một loại, tìm loại kia. */
function other(c: Ctx): SolveResult {
  const { r, a, b } = c;
  const pers = of(c, "per"), haves = of(c, "have");
  if (pers.length > 1 || r.recs.length !== pers.length + haves.length || haves.length !== 2 || r.tokens.length !== r.recs.length || !r.tokens.every(plainCount)) return null;
  if (a.gap || a.times || a.total || a.each || a.pct) return null;
  const G = r.R("(?<![\\p{L}])(nữ|nam)$");
  const part = haves.find((h) => G.test(h.u)), whole = haves.find((h) => h !== part);
  if (!part || !whole || G.test(whole.u)) return null;
  const known = G.exec(part.u)![1], ask = known === r.R("nữ").source ? r.R("nam").source : r.R("nữ").source;
  if (!r.R(`(?<![\\p{L}])${ask}(?![\\p{L}])`).test(a.raw) || r.R(`(?<![\\p{L}])${known}(?![\\p{L}])`).test(a.raw)) return null;
  // "Bạn nam đeo kính" hẹp hơn "bạn nam".
  if (r.R(`(?<![\\p{L}])${ask} (?!(?:trong|của|ở|không)(?![\\p{L}]))\\p{L}`).test(a.raw)) return null;
  const stages: Stage[] = [], rows: Row[] = [], lines: string[] = [];
  let total: string;
  if (pers.length) {
    const p = pers[0];
    if (!r.R("^(học sinh|bạn|em)$").test(p.u) || !same(whole.u, p.c)) return null;
    const n = given(c, "n", whole.n, ""), m = given(c, "m", p.n, "");
    total = b.calc("tong", `${m} * ${n}`, "bạn");
    stages.push({ title: "Số bạn tất cả", pick: true, op: "*", x: m, y: n, out: total, what: "số bạn tất cả", why: `Lớp nào cũng có {${m}} bạn, và có {${n}} lớp.` });
    lines.push(`{${n}} ${p.c}, mỗi ${p.c} {${m}} bạn`);
  } else {
    if (!r.R("(học sinh|bạn|em)").test(whole.u)) return null;
    total = given(c, "s", whole.n, "");
    lines.push(`Tất cả: {${total}} bạn`);
  }
  const k = given(c, "k", part.n, "");
  const out = b.calc("kq", `${total} - ${k}`, "bạn");
  if (b.v(out).n < 0) return WRONG;
  stages.push({ title: `Số bạn ${ask}`, op: "-", x: total, y: k, out, what: `số bạn ${ask}`, why: `Ai không phải bạn ${known} thì là bạn ${ask}.`, again: `Cả nhóm gồm bạn ${known} và bạn ${ask}. Bỏ bạn ${known} ra là còn bạn ${ask}.` });
  rows.push({ label: "Tất cả", segs: [{ size: total, tag: `{${total}}` }] }, { label: `Bạn ${known}`, segs: [{ size: k, tag: `{${k}}` }] });
  lines.push(`Bạn ${known}: {${k}}`);
  return finish(c, { kind: "phan-con-lai-cua-nhom", title: `Tìm số bạn ${ask}`, stages, rows, given: lines, wants: `Có bao nhiêu bạn ${ask}`, intro: "Cả nhóm chỉ gồm bạn nữ và bạn nam." });
}

export function life(c: Ctx): SolveResult {
  if (c.a.initial || c.a.rem) return null;
  // "Trung bình mỗi giờ" chỉ là chia đều theo giờ.
  if (c.a.avg) return span(c);
  return legs(c) ?? ages(c) ?? work(c) ?? span(c) ?? wholeFromPercent(c) ?? other(c);
}

