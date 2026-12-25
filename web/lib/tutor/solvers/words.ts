// Toán lời văn lớp 2–5. Đọc bằng khuôn (b-read.ts), mỗi số phải có đúng một vai, câu hỏi phải nói rõ hỏi gì.
// Không chắc thì trả null. Số vô lý (âm, lẻ người, bớt nhiều hơn có) thì hỏi lại.
import type { BoardCue, Solver, SolveResult } from "../contract.ts";
import { div, mul, q, type Q } from "../num.ts";
import { Bld, cap, groupProduct, makeTwin, type Op, type Stage } from "./b-lesson.ts";
import { given, finish, label, mid, nice, pick, question, same, sensible, unitFor, val, plainCount, whatOf, word1, MEASURE, WRONG, type Ctx, type Row } from "./b-common.ts";
import { life, shop, story } from "./b-story.ts";
import { solvers as graph } from "./b-graph.ts";
import { fold, readProblem, type Read, type Rec } from "./b-read.ts";

// ---- Quan hệ hơn kém, gấp giảm, một phần; tổng và phần còn thiếu -------------------------------------------------------

type Ent = { key: string; u: string; id?: string };
type Rel = Extract<Rec, { t: "cmp" | "times" | "frac" }>;
const isRel = (x: Rec): x is Rel => x.t === "cmp" || x.t === "times" || x.t === "frac";

/** Tên đối tượng của từng mệnh đề; câu thiếu chủ ngữ thì là của người vừa nói. */
function entities(c: Ctx): { facts: (Rec & { t: "have" })[]; rels: Rel[] } | null {
  const { r } = c, recs = r.recs;
  const events = recs.some((x) => x.t === "event");
  // "Buổi sáng bán..., buổi chiều bán...": việc chỉ được coi là đại lượng khi mọi mệnh đề cùng một việc và có chủ riêng.
  const PARALLEL = r.R("^(?:đã )?(?:bán|đọc)");
  const facts: (Rec & { t: "have" })[] = [], rels: Rel[] = [];
  let last = "", lastU = "";
  for (const x of recs) {
    if (x.t === "have" || x.t === "event") {
      if (x.t === "event" && x.to) return null;
      if (events && (!x.s || !PARALLEL.test(x.v))) return null;
      const s = x.s;
      facts.push({ t: "have", s, v: x.v, n: x.n, u: x.u });
      last = s; lastU = x.u;
    } else if (isRel(x)) {
      const rel = { ...x, s: x.s || last };
      if (x.t === "cmp" && !x.o) rel.o = last;
      if (x.t === "times" && !x.o) rel.o = last === rel.s ? "" : last;
      if (x.t === "cmp" && !x.u) (rel as typeof x).u = lastU;
      rels.push(rel);
      last = rel.s;
    } else return null;
  }
  return { facts, rels };
}

/** Khớp tên: đúng chữ, hoặc "số cam" trùng với thứ vừa đếm "quả cam". */
function findEnt(list: Ent[], key: string): Ent | undefined {
  const hit = list.find((e) => e.key === key);
  if (hit) return hit;
  const m = /^(?:số|so) (.+)$/.exec(key);
  if (!m) return undefined;
  const found = list.filter((e) => same(m[1], e.u) && e.u && e.key.startsWith("@"));
  return found.length === 1 ? found[0] : undefined;
}

function relations(c: Ctx): SolveResult {
  const { r, a } = c;
  if (a.rem || a.avg || a.pct || a.each) return null;
  const parsed = entities(c);
  if (!parsed) return null;
  const { facts, rels } = parsed;
  if (!facts.length || facts.length + rels.length < 2 || facts.length > 4 || rels.length > 2) return null;
  if (r.tokens.length !== facts.length + rels.length || r.tokens.some((t, i) => t.pct || (t.frac && !rels.some((x) => x.t === "frac" && x.f === i)))) return null;
  const ents: Ent[] = [];
  for (const [i, f] of facts.entries()) {
    const key = f.s || (facts.length === 1 && !rels.length ? "" : `@${f.u}`);
    if (ents.some((e) => e.key === key)) return null;
    ents.push({ key, u: f.u, id: given(c, `a${i}`, f.n, "") });
  }
  // Mỗi quan hệ nối đúng một đại lượng đã biết với một đại lượng mới.
  type Link = { rel: Rel; known: Ent; unknown: Ent; forward: boolean };
  const links: Link[] = [];
  const pending = [...rels];
  while (pending.length) {
    const i = pending.findIndex((x) => !!findEnt(ents, x.o)?.id !== !!findEnt(ents, x.s)?.id);
    if (i < 0) return null;
    const rel = pending.splice(i, 1)[0];
    if (!rel.s || !rel.o || rel.s === rel.o) return null;
    const s = findEnt(ents, rel.s), o = findEnt(ents, rel.o);
    const forward = !!o?.id;
    const known = (forward ? o : s)!;
    const unknown: Ent = { key: forward ? rel.s : rel.o, u: rel.t === "cmp" ? rel.u || known.u : known.u };
    if (rel.t === "cmp" && !same(rel.u, known.u)) return null;
    links.push({ rel, known, unknown, forward });
    ents.push(unknown);
    unknown.id = `?${links.length}`;
  }
  const allU = ents.map((e) => e.u);
  const unit = unitFor(a.u === "tuổi" || a.u === "tuoi" ? "tuổi" : a.u, a.u === "tuổi" || a.u === "tuoi" ? [] : allU);
  if (unit === null) return null;
  const u = a.u === "tuổi" || a.u === "tuoi" ? a.u : unit;
  if (a.u && MEASURE.test(word1(a.u)) && !allU.some((x) => x && word1(x) === word1(a.u))) return null;

  // Câu hỏi hỏi ai?
  const names = ents.filter((e) => e.key && !e.key.startsWith("@"));
  const clean = (s: string) => s.replace(r.R("(?<![\\p{L}])(?:bạn|có|được|trồng được|trồng|bán được|bán|hái được|hái|nuôi|cân nặng|nặng|cao|dài|con|lại|số|của|thì|là)(?![\\p{L}])"), " ");
  const mentions = (text: string) => names.filter((e) => r.R(`(?<![\\p{L}])${e.key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}])`).test(text));
  const whole = `${a.pre} ${a.post}`.trim();
  let target: Ent | undefined, other: Ent | undefined;
  let mode: "one" | "total" | "gap" | "times";
  if (a.gap) {
    if (a.total || a.times || a.left) return null;
    const m = r.R("^(?<x>.*?) ?(?<d>nhiều hơn|ít hơn|hơn|kém) (?<y>.*)$").exec(a.raw);
    if (!m) return null;
    const x = mentions(m.groups!.x), y = mentions(m.groups!.y);
    if (x.length !== 1 || y.length !== 1 || x[0] === y[0]) return null;
    [target, other, mode] = [x[0], y[0], "gap"];
  } else if (a.times) {
    const m = r.R("^(?<x>.*?) ?gấp (?:mấy|bao nhiêu) lần (?<y>.*)$").exec(a.raw);
    if (!m || a.total || a.left) return null;
    const x = mentions(m.groups!.x), y = mentions(m.groups!.y);
    if (x.length !== 1 || y.length !== 1 || x[0] === y[0]) return null;
    [target, other, mode] = [x[0], y[0], "times"];
  } else if (a.total) {
    const m = mentions(whole);
    // "Cả hai" chỉ rõ khi đề có đúng hai đại lượng.
    if (ents.length > 2 && r.R("cả hai").test(a.raw)) return null;
    if ((m.length === 1 && !r.R("cả hai").test(a.raw)) || a.left || ents.length < 2) return null;
    // Cộng gộp chỉ khi các phần tách nhau: không "trong đó", không phải cái này nằm trong cái kia.
    if (r.R("trong đó").test(c.problem.toLocaleLowerCase("vi"))) return null;
    if (!rels.length && facts.some((f) => !f.s) && facts.some((f, i) => facts.some((g, j) => i !== j && (f.u === g.u || g.u.startsWith(`${f.u} `))))) return null;
    mode = "total";
  } else {
    if (a.left) return null;
    const m = mentions(whole);
    // Hỏi đúng một người chưa biết số.
    if (m.length !== 1 || !m[0].id?.startsWith("?")) return null;
    // Sau tên không được còn chữ lạ ("Mai cho bao nhiêu" là hỏi chuyện khác).
    const rest = clean(clean(whole.replace(m[0].key, " "))).replace(r.R("(?<![\\p{L}])(?:hỏi|bằng|mấy)(?![\\p{L}])"), " ").trim();
    if (rest && !r.R("^(?:thì )?(?:tất cả )?$").test(rest)) return null;
    [target, mode] = [m[0], "one"];
  }

  // Tính lần lượt theo từng quan hệ.
  const b = c.b, stages: Stage[] = [];
  const rows = new Map<Ent, Row>();
  for (const e of ents) if (e.id && !e.id.startsWith("?")) rows.set(e, { label: label(c, e.key.startsWith("@") ? "" : e.key, "Đã biết"), segs: [{ size: e.id, tag: `{${e.id}}` }] });
  const table: [string, string][] = facts.map((f, i) => [label(c, f.s, "Đã biết"), `{a${i}} ${nice(f.u)}`.trim()]);
  const needed = new Set<Ent>();
  const need = (e: Ent) => { const l = links.find((x) => x.unknown === e); if (l && !needed.has(e)) { need(l.known); needed.add(e); } };
  if (mode === "total") ents.forEach(need); else { need(target!); if (other) need(other); }
  // Quan hệ không dùng tới nghĩa là còn số thừa: không đoán.
  if (needed.size !== links.length) return null;
  const relIds = new Map<Rel, string>();
  for (const [i, l] of links.entries()) relIds.set(l.rel, given(c, `q${i}`, l.rel.t === "cmp" ? l.rel.n : l.rel.t === "times" ? l.rel.k : l.rel.f, ""));
  let n = 0;
  for (const l of links) {
    if (!needed.has(l.unknown)) continue;
    const { rel, forward } = l, x = l.known.id!, y = relIds.get(rel)!;
    const K = mid(c, l.known.key.startsWith("@") ? "" : l.known.key, "số đã biết"), U = mid(c, l.unknown.key, "số cần tìm");
    const S = mid(c, rel.s, U), O = mid(c, rel.o, K);
    let op: Op, why: string, again: string;
    if (rel.t === "cmp") {
      const moreS = rel.more; // S = O ± n
      op = forward === moreS ? "+" : "-";
      const dir = moreS ? "nhiều hơn" : "ít hơn";
      why = forward ? `${U} ${dir} ${K}. Con nhìn sơ đồ xem đoạn nào dài hơn.` : `${K} ${dir} ${U}, vậy ${U} là bên ${moreS ? "ít hơn" : "nhiều hơn"}.`;
      again = op === "+" ? `Đoạn của ${U} dài hơn. Nó gồm đoạn bằng ${K} và phần hơn.` : `Đoạn của ${U} ngắn hơn. Bỏ phần hơn khỏi đoạn dài thì ra.`;
      table.push([cap(`${S} ${dir} ${O}`), `{${y}}`]);
    } else if (rel.t === "times") {
      const down = !!rel.down;
      op = forward !== down ? "*" : "/";
      why = down ? `Đề nói ${S} là số của ${O} giảm đi một số lần.` : forward ? `${U} gấp ${K} mấy lần thì có bấy nhiêu đoạn bằng nhau.` : `${K} gấp ${U} mấy lần, vậy ${U} là một phần nhỏ của ${K}.`;
      again = op === "*" ? `Vẽ đoạn của ${K} nhiều lần nối nhau là ra đoạn của ${U}.` : `Chia đoạn của ${K} thành các phần bằng nhau, mỗi phần là ${U}.`;
      table.push([cap(`${S} ${down ? "giảm" : "gấp"} so với ${O}`), `{${y}} lần`]);
    } else {
      const f = val(c, rel.f);
      if (f.n !== 1 && !forward) return null;
      if (f.d === 1 || f.n >= f.d) return null;
      table.push([cap(`${S} so với ${O}`), `{${y}}`]);
      if (f.n !== 1) return null;
      // Một phần mấy: chia cho mẫu số (hoặc nhân nếu biết phần nhỏ).
      const den = b.calc(`d${n}`, String(f.d));
      op = forward ? "/" : "*";
      why = forward ? `${U} bằng một phần của ${K}. Mẫu số cho biết chia mấy phần.` : `${K} chỉ bằng một phần của ${U}, vậy ${U} gồm nhiều phần như thế.`;
      again = why;
      const out = b.calc(`r${n}`, `${x} ${op} ${den}`, nice(l.unknown.u || u));
      if (!sensible(b.v(out), l.unknown.u || u)) return WRONG;
      rows.set(l.unknown, { label: cap(U), segs: [{ size: out }] });
      stages.push({ title: `Tìm số của ${U}`.split(" ").slice(0, 6).join(" "), pick: !stages.length, op, x, y: den, out, what: whatOf(c, l.unknown.key, u), why, again });
      l.unknown.id = out; n++;
      continue;
    }
    if (op === "/" && b.v(y).n === 0) return WRONG;
    const out = b.calc(`r${n}`, `${x} ${op} ${y}`, nice(l.unknown.u || u));
    if (!sensible(b.v(out), l.unknown.u || u)) return WRONG;
    // Đoạn thẳng: phần hơn vẽ riêng, gấp lần vẽ các đoạn bằng nhau.
    if (rel.t === "cmp") {
      if (op === "+") rows.set(l.unknown, { label: cap(U), segs: [{ size: x, tag: `{${x}}` }, { size: y, tag: `{${y}}` }] });
      else rows.set(l.unknown, { label: cap(U), segs: [{ size: out, tag: "?" }, { size: y, tag: `{${y}}`, dashed: true }] });
    } else if (rel.t === "times") {
      const k = b.int(y);
      if (op === "*") rows.set(l.unknown, { label: cap(U), segs: k >= 2 && k <= 10 ? Array.from({ length: k }, () => ({ size: x })) : [{ size: out, tag: "?" }] });
      else { rows.set(l.unknown, { label: cap(U), segs: [{ size: out, tag: "?" }] }); rows.get(l.known)!.segs = [{ size: x, tag: `{${x}}`, ...(k >= 2 && k <= 20 ? { ticks: y } : {}) }]; }
    }
    stages.push({
      title: ["Tìm số của", ...U.split(" ").slice(0, 3)].join(" "), pick: !stages.length, op, x, y, out, what: whatOf(c, l.unknown.key, u), why, again,
      ...(rel.t === "cmp" && !forward ? { traps: [{ calc: `${x} ${op === "+" ? "-" : "+"} ${y}`, say: `Cẩn thận: ${K} ${rel.more ? "nhiều hơn" : "ít hơn"} ${U}, không phải ngược lại.` }] } : {}),
    });
    l.unknown.id = out; n++;
  }
  if (stages.some((s) => !s)) return null;
  let kind: string, title: string, wants: string, brace: { over: number[]; tag: string } | undefined;
  const list = [...rows.keys()];
  const relKind = links.length ? (links[0].rel.t === "cmp" ? (links[0].rel.more ? "nhieu-hon" : "it-hon") : links[0].rel.t === "frac" ? "mot-phan" : links[0].rel.down ? "giam-lan" : "gap-lan") : "";
  if (mode === "total") {
    const ids = ents.map((e) => e.id!);
    if (ids.length > 4) return null;
    const out = b.calc("tong", ids.join(" + "), nice(u));
    stages.push({ title: "Tính tất cả", op: "+", x: ids[0], y: ids[1], ...(ids.length > 2 ? { terms: ids } : {}), out, what: u ? `tất cả số ${nice(u)}` : "tất cả", why: "Đề hỏi tất cả, con nghĩ xem gộp hay bớt." });
    kind = relKind ? `${relKind}-roi-tong` : "tinh-tong";
    title = "Tính tất cả";
    wants = `Tất cả ${howMany(u)}`;
    brace = { over: list.map((_, i) => i), tag: "?" };
  } else if (mode === "gap" || mode === "times") {
    const x = target!.id!, y = other!.id!;
    const [big, small] = b.v(x).n * b.v(y).d >= b.v(y).n * b.v(x).d ? [x, y] : [y, x];
    // Hỏi "A nhiều hơn B" mà A lại ít hơn thì đề sai.
    const asksMore = !r.R("ít hơn|kém").test(a.raw);
    if (mode === "gap" && (asksMore ? big !== x : small !== x) ) return WRONG;
    if (mode === "times") {
      if (big !== x || b.v(y).n === 0) return WRONG;
      const res = div(b.v(x), b.v(y));
      if (res.d !== 1) return WRONG;
    }
    const out = b.calc("kq", `${big} ${mode === "gap" ? "-" : "/"} ${small}`, mode === "gap" ? nice(u) : "lần");
    const X = mid(c, target!.key, "số này"), Y = mid(c, other!.key, "số kia");
    stages.push(mode === "gap"
      ? { title: "So hai số", op: "-", x: big, y: small, out, what: "phần hơn kém", why: `Con nhìn hai đoạn của ${X} và ${Y}. Đoạn nào dài hơn?` }
      : { title: "Tìm số lần", op: "/", x: big, y: small, out, what: "số lần", why: `Muốn biết gấp mấy lần, xem đoạn ${Y} đặt được mấy lần.` });
    kind = `${relKind ? `${relKind}-roi-` : ""}${mode === "gap" ? "hon-kem" : "gap-may-lan"}`;
    title = mode === "gap" ? "So hơn kém" : "Gấp mấy lần";
    wants = mode === "gap" ? `${cap(X)} ${asksMore ? "nhiều hơn" : "ít hơn"} ${Y} bao nhiêu` : `${cap(X)} gấp ${Y} mấy lần`;
  } else {
    if (stages[stages.length - 1].out !== target!.id) return null;
    kind = relKind || "tinh-tong";
    title = ["Tìm số của", ...mid(c, target!.key, "bé").split(" ").slice(0, 3)].join(" ");
    wants = cap(whatOf(c, target!.key, u));
  }
  if (!stages.length || stages.length > 3) return null;
  return finish(c, {
    kind, title, stages, rows: [...rows.values()], brace, given: table.map(([x, y]) => `${x}: ${y}`), wants,
    intro: "Mình vẽ mỗi bên thành một đoạn thẳng cho dễ so.",
  });
}
const howMany = (u: string) => (u ? `bao nhiêu ${nice(u)}` : "bao nhiêu");

// ---- Các nhóm bằng nhau ------------------------------------------------------------------------------------------------

function groups(c: Ctx): SolveResult {
  const { r, a } = c;
  if (a.avg || a.pct || a.gap || a.times) return null;
  const pers = r.recs.filter((x) => x.t === "per"), shares = r.recs.filter((x) => x.t === "share");
  if (pers.length + shares.length !== 1 || !r.tokens.every(plainCount) || r.tokens.length !== r.recs.length) return null;
  const others = r.recs.filter((x) => x.t !== "per" && x.t !== "share");
  if (others.length > 2) return null;
  return shares.length ? sharing(c, shares[0] as Rec & { t: "share" }, others) : grouped(c, pers[0] as Rec & { t: "per" }, others);
}

const isBox = (c: Ctx, w: string, box: string) => !!w && (w === box || w.startsWith(`${box} `) || box.startsWith(`${w} `));
const whole = (v: Q) => v.d === 1 && v.n > 0;

/** "Mỗi hộp 6 bút": có mấy hộp thì nhân; có tất cả bao nhiêu bút thì chia. */
function grouped(c: Ctx, per: Rec & { t: "per" }, others: Rec[]): SolveResult {
  const { r, a, b } = c;
  const box = per.c, item = per.u;
  if (!whole(val(c, per.n))) return null;
  const count = others.find((x) => (x.t === "have" && isBox(c, x.u, box)) || (x.t === "have" && !x.u && false)) as (Rec & { t: "have" }) | undefined;
  const asksBox = !!a.u && isBox(c, a.u, box.split(" ")[0]) && !a.each;
  const P = given(c, "m", per.n, "");
  if (count) {
    // Bài thuận: tính tất cả, rồi có thể thêm bớt một lần.
    if (a.each || a.rem || asksBox) return null;
    const extra = others.filter((x) => x !== count);
    if (extra.length > 1) return null;
    const e = extra[0];
    if (e && e.t !== "event" && !(e.t === "have" && e.v === "")) return null;
    const itemU = unitFor(a.u, [item, ...(e && "u" in e && e.u ? [e.u] : [])]);
    if (itemU === null) return null;
    const G = given(c, "g", count.n, "");
    if (!whole(val(c, count.n))) return null;
    const [x, y] = groupProduct(P, G);
    const all = b.calc("tich", `${x} * ${y}`, nice(itemU || item));
    const k = b.int(G);
    const rows: Row[] = [{ label: "Một " + box, segs: [{ size: P, tag: `{${P}}` }] }, { label: "Tất cả", segs: k >= 2 && k <= 10 ? Array.from({ length: k }, () => ({ size: P })) : [{ size: all, ticks: G }] }];
    const stages: Stage[] = [{ title: "Tính tất cả nhóm", pick: true, op: "*", x, y, out: all, what: `số ${nice(itemU || item)} của các ${box}`, why: `Mỗi ${box} đều như nhau. Cái gì được lặp lại mấy lần?` }];
    const table: [string, string][] = [[`Mỗi ${box}`, `{${P}}`], [`Số ${box}`, `{${G}}`]];
    let kind = "nhom-bang-nhau";
    if (e) {
      const T = given(c, "t", (e as Rec & { t: "have" }).n, "");
      const asks = a.left || a.total;
      const sign = e.t === "event" ? e.sign : 0;
      if (!asks && !r.R("(?<![\\p{L}])có(?![\\p{L}])").test(a.raw)) return null;
      const op: Op = sign < 0 ? "-" : "+";
      // Số lẻ không có động từ chỉ cộng khi đề nói "và ... rời/lẻ".
      if (!sign && !r.R("(?<![\\p{L}])(rời|lẻ|nữa|ngoài)(?![\\p{L}])").test(c.problem.toLocaleLowerCase("vi"))) return null;
      if (op === "-" && !a.left) return null;
      if (op === "+" && a.left) return null;
      const out = b.calc("kq", `${all} ${op} ${T}`, nice(itemU || item));
      if (!sensible(b.v(out), itemU || item)) return WRONG;
      stages.push({ title: op === "-" ? "Bớt đi" : "Thêm vào", op, x: all, y: T, out, what: op === "-" ? `số ${nice(itemU || item)} còn lại`.replace("  ", " ") : "tất cả", why: op === "-" ? "Có bớt đi. Con làm gì với tổng vừa tìm?" : "Còn phần lẻ nữa. Con làm gì với tổng vừa tìm?" });
      rows.push({ label: op === "-" ? "Bớt" : "Thêm", segs: [{ size: T, tag: `{${T}}`, ...(op === "-" ? { dashed: true } : {}) }] });
      table.push([op === "-" ? "Bớt" : "Thêm", `{${T}}`]);
      kind = op === "-" ? "nhom-roi-bot" : "nhom-roi-them";
    } else if (a.left) return null;
    return finish(c, {
      kind, title: "Các nhóm bằng nhau", stages, rows, given: table.map(([x, y]) => `${x}: ${y}`),
      wants: a.left ? `Còn lại ${howMany(itemU || item)}` : `Tất cả ${howMany(itemU || item)}`,
      intro: `Mình vẽ một ${box}, rồi lặp lại cho đủ số ${box}.`,
    });
  }
  // Bài ngược: biết tất cả và một nhóm, hỏi số nhóm.
  const stock = others[0];
  if (!stock || stock.t !== "have" || !same(stock.u, item) || !asksBox && !a.rem) return null;
  let extraStage: Row | undefined;
  const itemU = stock.u || item;
  const S = given(c, "s", stock.n, "");
  const stages: Stage[] = [];
  let total = S;
  if (others.length === 2) {
    const e = others[1];
    if (e.t !== "event" || e.sign > 0 || !same(e.u, item)) return null;
    const T = given(c, "t", e.n, "");
    total = b.calc("conlai", `${S} - ${T}`, nice(itemU));
    if (!sensible(b.v(total), itemU) || b.v(total).n === 0) return WRONG;
    stages.push({ title: "Số còn lại", pick: true, op: "-", x: S, y: T, out: total, what: `số ${nice(itemU)} còn lại`, why: "Trước khi xếp đã bớt đi một ít. Còn bao nhiêu để xếp?" });
    extraStage = { label: "Bớt", segs: [{ size: T, tag: `{${T}}`, dashed: true }] };
  }
  const t = b.int(total), m = b.int(P);
  if (!whole(b.v(total)) || t < m) return WRONG;
  const rem = t % m, qt = Math.floor(t / m);
  const rows: Row[] = [{ label: "Tất cả", segs: [{ size: S, tag: `{${S}}` }] }, { label: "Một " + box, segs: [{ size: P, tag: `{${P}}` }] }, ...(extraStage ? [extraStage] : [])];
  const table: [string, string][] = [["Tất cả", `{${S}}`], [`Mỗi ${box}`, `{${P}}`]];
  const atLeast = r.R("ít nhất").test(a.raw), atMost = r.R("nhiều nhất").test(a.raw);
  let title = "Chia thành nhóm", kind = "chia-nhom", wants = `Được mấy ${box}`;
  if (rem && a.rem && !asksBox) {
    const n = b.lit(qt), d = b.calc("du", `${total} - ${P} * ${n}`, nice(itemU));
    stages.push({ title: `Xếp được mấy ${box}`, pick: true, op: "/", x: total, y: P, out: n, what: `số ${box} xếp đủ`, why: `Mỗi ${box} lấy đúng một số như nhau.`, traps: [], write: `{${total}} : {${P}} được {${n}}, còn dư` });
    const used = b.calc("dung", `${P} * ${n}`);
    stages.push({ title: "Phần còn dư", op: "-", x: total, y: used, out: d, what: "phần còn dư", why: `Các ${box} xếp đủ đã chứa {${used}}. Phần dư tính thế nào?`, write: `{${total}} : {${P}} = {${n}} (dư {${d}})` });
    kind = "chia-co-du"; title = "Phần còn dư"; wants = `Còn dư ${howMany(itemU)}`;
  } else if (rem) {
    if (a.rem) {
      if (!asksBox && !r.R("thừa|dư").test(a.raw)) return null;
      return divRemainder(c, total, P, box, itemU, rows, table, stages);
    }
    if (atLeast === atMost) return { ask: { say: `Số ${nice(itemU)} này xếp không hết vào các ${box}. Con xem lại đề hỏi ít nhất bao nhiêu ${box}, hay còn thừa mấy?` } };
    const n = b.lit(qt), used = b.calc("dung", `${P} * ${n}`), d = b.calc("du", `${total} - ${used}`, nice(itemU));
    const res = atLeast ? b.calc("kq", `${n} + 1`, box) : n;
    if (atMost) b.nums.find((x) => x.id === n)!.unit = box;
    stages.push({ title: `Xếp đủ mấy ${box}`, pick: true, op: "/", x: total, y: P, out: n, what: `số ${box} xếp đủ`, why: `Mỗi ${box} lấy đúng một số như nhau.`, traps: [], write: `{${total}} : {${P}} được {${n}}, còn dư` });
    if (atLeast) {
      stages.push({ title: "Còn dư mấy", op: "-", x: total, y: used, out: d, what: `số ${nice(itemU)} còn dư`, why: `Đã xếp được {${used}}. Xem còn thừa lại bao nhiêu.`, write: `{${total}} : {${P}} = {${n}} (dư {${d}})` });
      stages.push({ title: `Cần mấy ${box}`, op: "+", x: n, y: b.lit(1), out: res, what: `số ${box} cần ít nhất`, why: `{${d}} ${nice(itemU)} còn dư cũng cần chỗ, nên thêm một ${box}.`, say: `{${d}} ${nice(itemU)} còn dư cũng cần một ${box}. Con tính xem tất cả cần mấy ${box}.` });
    }
    kind = atLeast ? "chia-can-it-nhat" : "chia-nhieu-nhat";
    wants = atLeast ? `Cần ít nhất mấy ${box}` : `Được nhiều nhất mấy ${box}`;
  } else {
    if (a.rem) return null;
    const res = b.calc("kq", `${total} / ${P}`, box);
    stages.push({ pick: true, title: "Đếm số nhóm", op: "/", x: total, y: P, out: res, what: `số ${box}`, why: `Cứ mỗi ${box} lấy đi một phần bằng nhau. Con làm phép gì?` });
  }
  return finish(c, {
    kind, title, stages, rows, given: table.map(([x, y]) => `${x}: ${y}`), wants,
    ...(kind === "chia-can-it-nhat" ? { recap: `Chia xem đầy mấy ${box}. Còn dư thì thêm một ${box} nữa.` } : {}),
    intro: `Mình so số tất cả với số của một ${box}.`,
  });
}

/** Hỏi cả thương và số dư: hai câu hỏi số nối nhau. */
function divRemainder(c: Ctx, total: string, per: string, box: string, itemU: string, rows: Row[], table: [string, string][], before: Stage[]): SolveResult {
  const b = c.b;
  const t = b.int(total), m = b.int(per), qt = Math.floor(t / m);
  const n = b.lit(qt, box), used = b.calc("dung", `${per} * ${n}`, nice(itemU)), d = b.calc("du", `${total} - ${used}`, nice(itemU));
  const stages: Stage[] = [...before,
    { title: `Xếp đủ mấy ${box}`, pick: true, op: "/", x: total, y: per, out: n, what: `số ${box} xếp đủ`, why: `Mỗi ${box} lấy đúng một số như nhau.`, traps: [], write: `{${total}} : {${per}} được {${n}}, còn dư` },
    { title: "Phần còn dư", op: "-", x: total, y: used, out: d, what: "phần còn dư", why: `Các ${box} xếp đủ đã chứa {${used}}. Phần dư tính thế nào?`, write: `{${total}} : {${per}} = {${n}} (dư {${d}})` },
  ];
  return finish(c, {
    kind: "chia-co-du", title: "Chia còn dư", stages, rows, given: table.map(([x, y]) => `${x}: ${y}`), wants: `Được mấy ${box}, còn thừa mấy`,
    intro: `Mình xếp lần lượt từng ${box} cho đến khi không đủ nữa.`,
    recap: `Chia để biết xếp đủ mấy ${box}, rồi trừ để biết còn dư mấy.`,
  });
}

/** "Chia đều 24 quả cho 4 bạn". */
function sharing(c: Ctx, sh: Rec & { t: "share" }, others: Rec[]): SolveResult {
  const { r, a, b } = c;
  const box = sh.c;
  const [stock, ...ev] = others;
  if (!stock || stock.t !== "have" || ev.length > 1) return null;
  if (!a.each && !a.rem) return null;
  const item = stock.u;
  const unit = unitFor(a.u, [item]);
  if (unit === null || a.u && isBox(c, a.u, box)) return null;
  if (a.each && !r.R(`mỗi ${box.split(" ")[0]}`).test(a.raw)) return null;
  const S = given(c, "s", stock.n, "");
  const stages: Stage[] = [];
  let total = S;
  const rows: Row[] = [{ label: "Tất cả", segs: [{ size: S, tag: `{${S}}` }] }];
  const table: [string, string][] = [["Tất cả", `{${S}}`]];
  if (ev.length) {
    const e = ev[0];
    if (e.t !== "event" || e.sign > 0 || !same(e.u, item)) return null;
    const T = given(c, "t", e.n, "");
    total = b.calc("conlai", `${S} - ${T}`, nice(item));
    if (!sensible(b.v(total), item) || !b.v(total).n) return WRONG;
    stages.push({ title: "Số còn lại", op: "-", x: S, y: T, out: total, what: `số ${nice(item)} còn lại`.replace("  ", " "), why: "Đã bớt đi một ít trước khi chia. Còn bao nhiêu để chia?" });
    table.push(["Bớt", `{${T}}`]);
  }
  const K = given(c, "k", sh.k, "");
  if (!whole(val(c, sh.k)) || !whole(b.v(total))) return null;
  const k = b.int(K), t = b.int(total);
  if (t < k) return WRONG;
  table.push([`Số ${box}`, `{${K}}`]);
  rows.push({ label: "Chia đều", segs: [{ size: total, ticks: K }] });
  const U = unit || item;
  if (a.rem) {
    if (t % k === 0) return null;
    if (a.each) {
      const n = b.lit(Math.floor(t / k), nice(U)), used = b.calc("dung", `${n} * ${K}`, nice(U)), d = b.calc("du", `${total} - ${used}`, nice(U));
      stages.push({ title: "Mỗi phần", pick: true, op: "/", x: total, y: K, out: n, write: `{${total}} : {${K}} được {${n}}, còn dư`, what: `phần của mỗi ${box}`, why: `Chia đều nghĩa là mỗi ${box} được như nhau.`, traps: [] });
      stages.push({ title: "Phần còn thừa", op: "-", x: total, y: used, out: d, what: "phần còn thừa", why: `Đã chia đi {${used}}. Phần thừa tính thế nào?` });
    } else {
      const n = b.lit(Math.floor(t / k)), used = b.calc("dung", `${n} * ${K}`), d = b.calc("du", `${total} - ${used}`, nice(U));
      stages.push({ title: "Mỗi phần", pick: true, op: "/", x: total, y: K, out: n, write: `{${total}} : {${K}} được {${n}}, còn dư`, what: `phần của mỗi ${box}`, why: `Chia đều nghĩa là mỗi ${box} được như nhau.`, traps: [] });
      stages.push({ title: "Phần còn thừa", op: "-", x: total, y: used, out: d, what: "phần còn thừa", why: `Đã chia đi {${used}}. Phần thừa tính thế nào?` });
    }
  } else {
    const res = b.calc("kq", `${total} / ${K}`, nice(U));
    if (!sensible(b.v(res), U)) return { ask: { say: "Số này không chia đều được. Đề có hỏi còn thừa mấy không, con xem lại nhé." } };
    stages.push({ title: "Chia đều", pick: true, op: "/", x: total, y: K, out: res, what: `phần của mỗi ${box}`, why: `Chia đều nghĩa là mỗi ${box} được như nhau.` });
  }
  return finish(c, {
    kind: a.rem ? "chia-co-du" : ev.length ? "bot-roi-chia" : "chia-deu", title: "Chia đều", stages, rows, given: table.map(([x, y]) => `${x}: ${y}`),
    wants: a.rem ? "Còn thừa mấy" : `Mỗi ${box} được ${howMany(U)}`,
    intro: "Mình vẽ tất cả thành một đoạn, rồi cắt thành các phần bằng nhau.",
  });
}

// ---- Rút về đơn vị -------------------------------------------------------------------------------------------------------

function unitary(c: Ctx): SolveResult {
  const { r, a, b } = c;
  if (a.gap || a.avg || a.pct || a.left || a.total || a.times || a.rem || r.recs.length !== 1 || r.tokens.length !== 3 || !r.tokens.every(plainCount)) return null;
  const rec = r.recs[0];
  if (rec.t !== "rate") return null;
  const { c: box, u: item } = rec;
  if (!item && !rec.u) return null;
  const K = given(c, "k", rec.k, ""), V = given(c, "v", rec.v, "");
  const boxWord = box.split(" ")[0];
  const money = r.R("đồng").test(item);
  if (!whole(b.v(K)) || !b.v(V).n) return null;
  const itemU = money ? item : item || "";
  // Đúng một số còn lại, nằm trong câu hỏi: số nhóm mới hoặc số lượng mới.
  const q3 = a.raw.match(/#(\d+)/g);
  if (!q3 || q3.length !== 1) return null;
  const m = Number(q3[0].slice(1));
  const asked = r.R(`^(?:(?:thì|nếu|mua|có) )*#${m} (?<w>[^#]+?)(?<rest> .*)?$`).exec(a.raw);
  const inverse = !!a.u && isBox(c, a.u, boxWord);
  // "3 con chó" sau "5 con mèo": danh từ đi với số mới phải là thứ đề đã nói.
  const words = problem(c);
  const noun = (a.raw.split(`#${m} `)[1] ?? "").split(/ (?=(?:thì|như|đựng|nặng|có|được|hết|thế|cần|chở|là|bao nhiêu|mấy)(?![\p{L}]))|[,.?]/u)[0].split(" ").filter(Boolean);
  if (noun.some((w) => words.filter((x) => x === w).length < 2)) return null;
  const M = given(c, "m2", m, "");
  if (inverse) {
    if (!r.R(`#${m} ${item.split(" ")[0]}`).test(a.raw) || !same(item, a.raw.match(r.R(`#${m} ([^ ]+(?: [^ ]+)?)`))?.[1]?.replace(r.R(" (thì|cần|đựng|như|phải).*$"), "") ?? "")) return null;
  } else {
    if (!asked || !same(asked.groups!.w.split(" ")[0], boxWord) && !asked.groups!.w.startsWith(boxWord)) return null;
    if (a.u && !money && !same(a.u, item)) return null;
    if (money && !r.R("tiền|đồng").test(a.raw)) return null;
    if (!money && !a.u) return null;
  }
  const one = b.calc("mot", `${V} / ${K}`, nice(itemU));
  if (!sensible(b.v(one), itemU)) return { ask: { say: "Số trong đề không chia đều cho từng nhóm. Con xem lại đề nhé." } };
  const res = inverse ? b.calc("kq", `${M} / ${one}`, box) : b.calc("kq", `${one} * ${M}`, nice(itemU));
  if (!sensible(b.v(res), inverse ? box : itemU) || !b.v(M).n) return WRONG;
  const k = b.int(K);
  const rows: Row[] = [{ label: `Cả ${k <= 10 ? "" : "các "}${box}`.replace("  ", " "), segs: [{ size: V, tag: `{${V}}`, ticks: K }] }, { label: `Một ${box}`, segs: [{ size: one, tag: "?" }] }];
  const what = money ? "số tiền" : `số ${nice(itemU)}`;
  const table: [string, string][] = [[`Số ${box} lúc đầu`, `{${K}}`], [cap(what), `{${V}}`], [inverse ? `${cap(what)} mới` : `Số ${box} mới`, `{${M}}`]];
  return finish(c, {
    kind: inverse ? "rut-ve-don-vi-tim-nhom" : "rut-ve-don-vi", title: "Rút về đơn vị", rows, given: table.slice(0, 2).map(([x, y]) => `${x}: ${y}`),
    stages: [
      { title: `Tìm một ${box}`, pick: true, op: "/", x: V, y: K, out: one, what: `${what} của một ${box}`, why: `Các ${box} như nhau. Trước hết tìm một ${box} đã.` },
      inverse
        ? { title: `Tìm số ${box}`, op: "/", x: M, y: one, out: res, what: `số ${box}`, why: `Biết một ${box} rồi. Số mới chứa được mấy lần như vậy?` }
        : { title: "Tìm số mới", op: "*", x: one, y: M, out: res, what: `${what} của số ${box} mới`, why: `Biết một ${box} rồi. Bây giờ có nhiều ${box} như thế.` },
    ],
    wants: inverse ? `Cần mấy ${box}` : money ? "Hết bao nhiêu tiền" : `Được ${howMany(itemU)}`,
    intro: `Trước hết mình tìm xem một ${box} có bao nhiêu.`,
  });
}

const problem = (c: Ctx) => c.problem.normalize("NFC").toLocaleLowerCase("vi").split(/[^\p{L}]+/u);

/** Tên ngắn cho tên bước: "lớp A", "Mai". */
const short = (s: string) => s.split(" của ").pop()!.split(" ").slice(-2).join(" ");

// ---- Tổng, hiệu, tỉ số ---------------------------------------------------------------------------------------------------

/** Tên hai đại lượng trong câu gộp: "lớp 4a và lớp 4b", "lan và mai". */
function pair(c: Ctx, who: string): [string, string] | null {
  const m = c.r.R("^(?<a>.+?) và (?<b>.+)$").exec(who.replace(c.r.R("^(?:số )?(?:tuổi )(?:của )?"), "").replace(c.r.R("^(?:số [^ ]+ )(?:của )?(?=.+ và )"), ""));
  return m ? [m.groups!.a.replace(c.r.R("^(?:tuổi|số) "), ""), m.groups!.b.replace(c.r.R("^(?:tuổi|số) "), "")] : null;
}

function twoNumbers(c: Ctx): SolveResult {
  const { r, a, b } = c;
  if (a.avg || a.pct || a.rem || a.left || a.times || a.gap) return null;
  const sum = r.recs.filter((x) => x.t === "sum"), diff = r.recs.filter((x) => x.t === "diff"), cmpR = r.recs.filter((x) => x.t === "cmp"),
    ratio = r.recs.filter((x) => x.t === "ratio" || x.t === "times" || x.t === "frac");
  const all = sum.length + diff.length + cmpR.length + ratio.length;
  if (all !== 2 || r.recs.length !== 2 || r.tokens.length !== 2) return null;
  // Tích, thương luôn là việc làm thêm; "tổng", "hiệu" không kèm số là đại lượng đề đang hỏi.
  if (a.raw.split(/[.,;]/).some((x) => r.R("(?<![\\p{L}])(tích|thương|liền)(?![\\p{L}])").test(x) || (!x.includes("#") && r.R("(?<![\\p{L}])(tổng|hiệu)(?![\\p{L}])").test(x)))) return null;
  const s = sum[0] as (Rec & { t: "sum" }) | undefined;
  const d = (diff[0] ?? cmpR[0]) as (Rec & { t: "diff" | "cmp" }) | undefined;
  const t = ratio[0] as (Rec & { t: "ratio" | "times" | "frac" }) | undefined;
  if (sum.length > 1 || diff.length + cmpR.length > 1 || ratio.length > 1) return null;

  // Hai bên: big là bên nhiều hơn.
  const names: (string | null)[] = [null, null];
  let big = "", small = "", ka = 0, kb = 0; // phần của bên lớn, bên bé
  if (d?.t === "cmp") {
    if (!d.s || !d.o || d.s === d.o) return null;
    [big, small] = d.more ? [d.s, d.o] : [d.o, d.s];
  }
  if (t) {
    let x: string, y: string, f: Q;
    if (t.t === "times") { if (t.down) return null; x = t.s; y = t.o; f = val(c, t.k); }
    else if (t.t === "frac") { x = t.s; y = t.o; f = val(c, t.f); }
    else { x = t.a; y = t.b; f = val(c, t.f); if (!c.r.tokens[t.f].frac && f.d !== 1) return null; }
    if (f.n <= 0) return null;
    if (f.n === f.d) return null;
    if (x && y && x === y) return null;
    const xBig = f.n > f.d;
    [ka, kb] = xBig ? [f.n, f.d] : [f.d, f.n];
    const tb = xBig ? x : y, ts = xBig ? y : x;
    if (big && tb && (big !== tb || small !== ts)) return null;
    if (!big) { big = tb; small = ts; }
  }
  // Tên từ câu tổng.
  if (s?.who) {
    const p = pair(c, s.who);
    if (p) {
      const known = [big, small].filter(Boolean);
      if (known.some((k) => !p.includes(k))) return null;
      if (!big && !small) [names[0], names[1]] = p;
      else if (!big) big = p.find((x) => x !== small)!;
      else if (!small) small = p.find((x) => x !== big)!;
    } else if (!r.R("^(hai|số hai|số của hai|cả hai)").test(s.who)) return null;
  }
  if (d && !big && !small && !t) { big = r.R("số").test("số") ? fold0(c, "số lớn") : ""; small = fold0(c, "số bé"); }
  const generic = !big && !small;
  if (generic) { big = fold0(c, "số lớn"); small = fold0(c, "số bé"); }
  if (!big || !small || big === small) return null;
  // Tổng–hiệu không nói ai hơn ai thì không biết bên nào lớn (trừ khi chỉ gọi số lớn, số bé).
  if (!t && d?.t !== "cmp" && !generic && ![big, small].every((x) => r.R("^số (lớn|bé)$").test(x))) return null;

  // Hỏi ai?
  const esc = (x: string) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const said = (x: string) => r.R(`(?<![\\p{L}])${esc(x)}(?![\\p{L}])`).test(a.raw);
  const both = a.each || r.R("hai số|mỗi|từng|hai (?:bạn|lớp|người|tổ|thùng|số)").test(a.raw) || (said(big) && said(small));
  const wantBig = !both && (said(big) || said(fold0(c, "số lớn")));
  const wantSmall = !both && (said(small) || said(fold0(c, "số bé")));
  if (!both && wantBig === wantSmall) return null;
  if (a.total && !both) return null;
  const units = [s?.u ?? "", d && "u" in d ? d.u : ""];
  const unit = a.u === "tuổi" || a.u === "tuoi" ? a.u : unitFor(a.u, units);
  if (unit === null) return null;
  const B = mid(c, big, "số lớn"), S = mid(c, small, "số bé");
  const need: Stage[] = [];
  const rows: Row[] = [];
  const table: [string, string][] = [];
  let kind: string, title: string, intro: string, recap: string, brace: { over: number[]; tag: string } | undefined;
  const U = nice(unit);
  const sm = (out: string) => ({ title: `Tìm ${short(S)}`, out, what: whatOf(c, small, unit) });
  const bg = (out: string) => ({ title: `Tìm ${short(B)}`, out, what: whatOf(c, big, unit) });
  if (s && d && !t) {
    const T = given(c, "tong", s.n, ""), H = given(c, "hieu", d.n, "");
    const two = b.calc("hai", "2");
    const hai = b.calc("haibe", `${T} - ${H}`, U);
    const be = b.calc("be", `${hai} / ${two}`, U);
    const lon = b.calc("lon", `${be} + ${H}`, U);
    if (b.v(hai).n <= 0 || !sensible(b.v(be), unit) || b.v(H).n <= 0) return WRONG;
    need.push({ ...sm(hai), pick: true, title: "Bớt phần hơn", op: "-", x: T, y: H, what: `hai lần ${whatOf(c, small, unit)}`, why: "Cắt bỏ phần hơn thì hai đoạn còn lại bằng nhau." });
    need.push({ ...sm(be), op: "/", x: hai, y: two, why: `Hai đoạn bằng nhau đó, mỗi đoạn là của ${S}.` });
    if (both || wantBig) need.push({ ...bg(lon), op: "+", x: be, y: H, why: `Đoạn của ${B} gồm một đoạn bằng ${S} và phần hơn.` });
    if (both || wantBig) need[need.length - 1].check = { say: `Thử lại: cộng hai số ra tổng, lấy ${B} trừ ${S} ra phần hơn.`, write: `{${lon}} + {${be}} = {${T}}; {${lon}} − {${be}} = {${H}}` };
    rows.push({ label: cap(B), segs: [{ size: be }, { size: H, tag: `{${H}}` }] }, { label: cap(S), segs: [{ size: be }] });
    brace = { over: [0, 1], tag: `{${T}}` };
    table.push(["Tổng", `{${T}}`], ["Hiệu", `{${H}}`]);
    kind = "tong-hieu"; title = "Tổng và hiệu"; intro = `Mình vẽ hai đoạn. Đoạn của ${B} dài hơn một khúc.`;
    recap = `Bỏ phần hơn khỏi tổng, chia 2 ra ${S}. Muốn ra ${B} thì thêm phần hơn.`;
  } else if (t && (s || d)) {
    if (kb < 1 || ka > 20) return null;
    const rid = given(c, "ti", t.t === "times" ? t.k : t.f, "");
    const pa = b.lit(ka), pb = b.lit(kb);
    const whole0 = s ?? d!;
    const T = given(c, s ? "tong" : "hieu", whole0.n, "");
    const nParts = b.calc("sophan", `${pa} ${s ? "+" : "-"} ${pb}`);
    const one = b.calc("motphan", `${T} / ${nParts}`, U);
    if (b.int(nParts) <= 0 || !b.v(T).n) return WRONG;
    if (!sensible(b.v(one), unit)) return WRONG;
    need.push({ title: "Đếm số phần", row: false, count: s ? "Cả hai đoạn có mấy phần bằng nhau?" : "Đoạn dài hơn đoạn ngắn mấy phần?", say: "Con nhìn sơ đồ và đếm số phần nhé.", op: s ? "+" : "-", x: pa, y: pb, out: nParts, what: s ? "tổng số phần bằng nhau" : "số phần hơn nhau", why: s ? "Nhìn sơ đồ, cả hai đoạn gồm mấy phần bằng nhau?" : "Nhìn sơ đồ, đoạn dài hơn đoạn ngắn mấy phần?" });
    need.push({ title: "Tìm một phần", pick: true, op: "/", x: T, y: nParts, out: one, what: "giá trị một phần", why: `{${T}} được chia đều cho các phần đó.` });
    const sid = kb === 1 ? one : b.calc("be", `${one} * ${pb}`, U);
    const bid = b.calc("lon", `${one} * ${pa}`, U);
    if (kb === 1) b.nums.find((x) => x.id === one)!.unit = U || undefined;
    if ((wantSmall || both) && kb > 1) need.push({ ...sm(sid), op: "*", x: one, y: pb, why: `${S} gồm mấy phần, con nhìn sơ đồ.` });
    if (wantBig || both) need.push({ ...bg(bid), op: "*", x: one, y: pa, why: `${B} gồm mấy phần, con nhìn sơ đồ.` });
    // Hỏi riêng số bé mà một phần chính là số bé: dừng ở đó.
    if (kb === 1 && wantSmall) need[need.length - 1] = { ...need[need.length - 1], what: whatOf(c, small, unit) };
    rows.push({ label: cap(B), segs: ka <= 12 ? Array.from({ length: ka }, () => ({ size: one })) : [{ size: bid, ticks: pa }] }, { label: cap(S), segs: Array.from({ length: kb }, () => ({ size: one })) });
    if (both) need[need.length - 1].check = { say: `Thử lại xem hai số có đúng ${s ? "tổng" : "hiệu"} và tỉ số của đề không.`, write: `{${bid}} ${s ? "+" : "−"} {${sid}} = {${T}}; {${sid}}/{${bid}} = {${pb}}/{${pa}}` };
    brace = s ? { over: [0, 1], tag: `{${T}}` } : undefined;
    table.push([s ? "Tổng" : "Hiệu", `{${T}}`], [`${S} so với ${B}`, `{${pb}}/{${pa}}`]);
    if (t.t === "times") table[1] = [`${B} gấp ${S}`, `{${rid}} lần`];
    kind = s ? "tong-ti" : "hieu-ti"; title = s ? "Tổng và tỉ số" : "Hiệu và tỉ số"; intro = "Mình vẽ mỗi số thành các đoạn bằng nhau theo tỉ số.";
    recap = s ? "Tổng chia cho tổng số phần ra một phần, rồi nhân lên." : "Hiệu chia cho hiệu số phần ra một phần, rồi nhân lên.";
  } else return null;
  // Lời dùng số phần đã đổi ra mã, không viết thẳng.
  const given2 = table.map(([x, y]) => `${x}: ${y}`);
  return finish(c, {
    kind, title, stages: need, rows, brace, given: given2, intro, recap,
    wants: both ? "Tìm cả hai số" : `Tìm ${whatOf(c, wantBig ? big : small, unit)}`,
  });
}
const fold0 = (c: Ctx, s: string) => (c.r.plain ? fold(s) : s);

// ---- Trung bình cộng ----------------------------------------------------------------------------------------------------

function average(c: Ctx): SolveResult {
  const { r, a, b } = c;
  if (!a.avg || a.gap || a.times || a.left || a.pct || a.rem) return null;
  let idx: number[], unit: string, names: string[];
  const list = r.R("^(?:trung bình cộng) (?:của )?(?:các số )?(?<l>#\\d+(?:(?: ?,| và) #\\d+)+)(?: (?:là )?(?:bao nhiêu|mấy))?$").exec(a.raw);
  if (list) {
    if (r.recs.length) return null;
    idx = [...list.groups!.l.matchAll(/\d+/g)].map((m) => Number(m[0]));
    unit = "";
    names = idx.map((_, i) => `Số thứ ${["nhất", "hai", "ba", "tư", "năm"][i]}`);
  } else {
    const facts = r.recs.filter((x): x is Rec & { t: "have" } => x.t === "have" || x.t === "event") as (Rec & { t: "have" })[];
    if (facts.length !== r.recs.length || facts.length < 2 || facts.length > 5 || a.raw.includes("#")) return null;
    const u = unitFor(a.u, facts.map((f) => f.u));
    if (u === null) return null;
    if (!r.R("mỗi|trung bình").test(a.raw)) return null;
    // Danh sách "8, 9, 10 điểm": các mục sau không có chủ ngữ riêng.
    const bare = facts.slice(1).every((f) => !f.s && !f.v);
    if (!bare && new Set(facts.map((f) => f.s)).size !== facts.length) return null;
    // Hỏi trung bình mỗi "bạn/ngày/lớp" thì mỗi mệnh đề phải là một bạn, một ngày...
    const per = r.R("mỗi (\\p{L}+)").exec(a.raw)?.[1];
    if (!bare && per && facts.some((f) => f.s && !r.R(`(?<![\\p{L}])${per}(?![\\p{L}])`).test(f.s)) && !["bạn", "ban", "người", "nguoi"].includes(per)) return null;
    names = facts.map((f, i) => (f.s && !bare ? cap(r.show(f.s)) : `Lần ${i + 1}`).slice(0, 40));
    idx = facts.map((f) => f.n);
    unit = u;
  }
  if (idx.length !== r.tokens.length || idx.length < 2 || idx.length > 5 || r.tokens.some((t) => t.pct)) return null;
  const ids = idx.map((i, k) => given(c, `a${k}`, i, ""));
  const U = nice(unit);
  const total = b.calc("tong", ids.join(" + "), U);
  const count = b.calc("soso", String(ids.length));
  const res = b.calc("kq", `${total} / ${count}`, U);
  if (!sensible(b.v(res), unit)) return WRONG;
    return finish(c, {
    kind: "trung-binh-cong", title: "Trung bình cộng", rows: ids.map((id, i) => ({ label: names[i], segs: [{ size: id, tag: `{${id}}` }] })),
    given: [`Các số: ${ids.map((i) => `{${i}}`).join(", ")}`],
    stages: [
      { title: "Tính tổng", op: "+", x: ids[0], y: ids[1], ...(ids.length > 2 ? { terms: ids } : {}), out: total, what: "tổng các số", why: "Muốn chia đều thì trước hết gộp tất cả lại." },
      { title: "Chia đều", op: "/", x: total, y: count, out: res, what: "trung bình cộng", why: "Đếm xem có mấy số, rồi chia đều tổng ra." },
    ],
    wants: "Trung bình cộng",
    intro: "Trung bình cộng là khi san cho các phần bằng nhau.",
  });
}

// ---- Phần trăm và phân số của một lượng ---------------------------------------------------------------------------------

function percent(c: Ctx): SolveResult {
  const { r, a, b } = c;
  if (a.gap || a.avg || a.times || a.rem) return null;
  if (r.tokens.length !== 2) return null;
  const H = () => b.calc("tram", "100");
  // Giảm giá.
  const off = r.recs.find((x) => x.t === "pct" && x.off) as (Rec & { t: "pct" }) | undefined;
  if (off) {
    const price = r.recs.find((x) => x !== off) as (Rec & { t: "have" | "per" }) | undefined;
    if (r.recs.length !== 2 || (price?.t !== "have" && price?.t !== "per") || !r.R("giá").test(c.problem.toLocaleLowerCase("vi")) || !r.R("đồng").test(price.u)) return null;
    const saved = r.R("được giảm|giảm bao nhiêu|bớt bao nhiêu|rẻ hơn").test(a.raw);
    const pay = r.R("giá (?:mới|sau|bán|còn)|phải trả|còn bao nhiêu|bán (?:với )?giá|sau khi giảm").test(a.raw);
    if (saved === pay) return null;
    const S = given(c, "s", price.n, price.u), P = given(c, "p", off.n, "");
    const p = b.v(P);
    if (!r.tokens[off.n].pct || p.n <= 0 || p.n / p.d >= 100) return WRONG;
    const h = H(), one = b.calc("mot", `${S} / ${h}`, nice(price.u)), cut = b.calc("giam", `${one} * ${P}`, nice(price.u)), rest = b.calc("con", `${S} - ${cut}`, nice(price.u));
    if (b.v(cut).d !== 1 || b.v(one).d > 100) return null;
    const stages: Stage[] = [
      { title: "Tìm 1 phần trăm", op: "/", x: S, y: h, out: one, what: "một phần trăm của giá", why: "Muốn biết một phần trăm, con làm gì với giá lúc đầu?" },
      { title: "Tiền được giảm", op: "*", x: one, y: P, out: cut, what: "số tiền được giảm", why: "Được giảm mấy phần trăm thì lấy bấy nhiêu phần." },
    ];
    if (pay) stages.push({ title: "Giá sau giảm", op: "-", x: S, y: cut, out: rest, what: "giá sau khi giảm", why: "Giảm giá thì tiền phải trả ít đi." });
    const table: [string, string][] = [["Giá lúc đầu", `{${S}}`], ["Giảm", `{${P}}%`]];
    return finish(c, {
      kind: pay ? "giam-gia-gia-moi" : "giam-gia-tien-giam", title: "Giảm giá", stages, given: table.map(([x, y]) => `${x}: ${y}`),
      rows: [{ label: "Giá cũ", segs: [{ size: S, tag: `{${S}}` }] }, { label: "Phần giảm", segs: [{ size: cut, tag: `{${P}}%` }] }],
      wants: pay ? "Giá sau khi giảm" : "Số tiền được giảm",
      intro: "Giá lúc đầu là cả trăm phần trăm.",
    });
  }
  // Phần trăm của một nhóm: "trong đó 25% là nữ".
  const part = r.recs.find((x) => x.t === "pct") as (Rec & { t: "pct" }) | undefined;
  if (part) {
    const whole0 = r.recs.find((x) => x !== part) as (Rec & { t: "have" }) | undefined;
    if (r.recs.length !== 2 || whole0?.t !== "have" || !part.what || a.pct || a.total || a.left) return null;
    // Câu hỏi phải gọi đúng nhóm có phần trăm.
    if (!r.R(`(?<![\\p{L}])${part.what}(?![\\p{L}])`).test(a.raw)) return null;
    const unit = a.u && !part.what.includes(a.u) ? unitFor(a.u, [whole0.u]) : whole0.u;
    if (unit === null) return null;
    const S = given(c, "s", whole0.n, whole0.u), P = given(c, "p", part.n, "");
    if (!r.tokens[part.n].pct || b.v(P).n <= 0 || b.v(P).n / b.v(P).d > 100) return WRONG;
    const h = H(), one = b.calc("mot", `${S} / ${h}`, nice(unit)), res = b.calc("kq", `${one} * ${P}`, nice(unit));
    if (!sensible(b.v(res), unit)) return WRONG;
    const what = `số ${part.what}`;
    const table: [string, string][] = [["Tất cả", `{${S}}`], [cap(part.what), `{${P}}%`]];
    return finish(c, {
      kind: "phan-tram-trong-nhom", title: "Phần trăm của cả nhóm", given: table.map(([x, y]) => `${x}: ${y}`),
      stages: [
        { title: "Tìm 1 phần trăm", op: "/", x: S, y: h, out: one, what: "một phần trăm", why: "Tất cả là một trăm phần trăm." },
        { title: "Lấy đủ phần trăm", op: "*", x: one, y: P, out: res, what, why: "Con cần lấy đúng số phần trăm đề cho." },
      ],
      rows: [{ label: "Tất cả", segs: [{ size: S, tag: `{${S}}` }] }, { label: cap(part.what), segs: [{ size: res, tag: `{${P}}%` }] }],
      wants: cap(what), intro: "Cả nhóm là một trăm phần trăm.",
    });
  }
  // Bao nhiêu phần trăm: "trong đó 10 bạn thích toán".
  if (a.pct) {
    const [w, p] = r.recs as (Rec & { t: "have" })[];
    if (r.recs.length !== 2 || w?.t !== "have" || p?.t !== "have" || !r.R("trong đó").test(c.problem.toLocaleLowerCase("vi")) || r.tokens.some((t) => t.pct || t.frac)) return null;
    const what = r.R("^(?:hỏi )?(?:số )?(?<w>.+?) chiếm (?:bao nhiêu|mấy) phần trăm").exec(a.raw)?.groups!.w;
    const extra = `${p.s} ${p.u}`;
    if (!what || !what.split(" ").every((x) => extra.includes(x) || r.R("^(số|bạn|học|sinh|em)$").test(x))) return null;
    const S = given(c, "s", w.n, w.u), P = given(c, "a", p.n, "");
    if (b.v(P).n > b.v(S).n * b.v(P).d || !b.v(S).n) return WRONG;
    const h = H(), t = b.calc("thuong", `${P} / ${S}`), res = b.calc("kq", `${t} * ${h}`);
    if (b.v(t).d > 1000 || 1000 % b.v(t).d) return null;
    const table: [string, string][] = [["Tất cả", `{${S}}`], ["Phần đang hỏi", `{${P}}`]];
    return finish(c, {
      kind: "tim-phan-tram", title: "Tỉ số phần trăm", given: table.map(([x, y]) => `${x}: ${y}`),
      stages: [
        { title: "Tìm thương", op: "/", x: P, y: S, out: t, what: "thương của phần và tất cả", why: "Con xem phần đó bằng mấy phần của tất cả." },
        { title: "Đổi ra phần trăm", op: "*", x: t, y: h, out: res, what: "số phần trăm", why: "Phần trăm là tính trên một trăm." },
      ],
      rows: [{ label: "Tất cả", segs: [{ size: S, tag: `{${S}}` }] }, { label: "Phần hỏi", segs: [{ size: P, tag: `{${P}}` }] }],
      wants: "Bao nhiêu phần trăm", intro: "Mình so phần đang hỏi với tất cả.",
    });
  }
  return null;
}

/** "Có 24 quả cam, đã bán 3/4 số cam". */
function fractionOf(c: Ctx): SolveResult {
  const { r, a, b } = c;
  if (a.gap || a.avg || a.times || a.rem || a.pct || a.total || r.recs.length !== 2 || r.tokens.length !== 2) return null;
  const [w, e] = r.recs;
  if (w.t !== "have" || e.t !== "event" || !r.tokens[e.n].frac || r.tokens[w.n].frac || !/^(số|so) /.test(e.u)) return null;
  const of = e.u.replace(/^(số|so) /, "");
  if (of !== "đó" && of !== "do" && !same(of, w.u) && !w.u.endsWith(of) && !w.s.endsWith(` ${of}`)) return null;
  if (e.s && w.s && e.s !== w.s) return null;
  const f = val(c, e.n);
  if (f.n <= 0 || f.n >= f.d) return WRONG;
  const verb = e.v.replace(r.R("^đã "), "");
  const askLeft = a.left, askPart = !askLeft && r.R(`(?<![\\p{L}])${verb}(?![\\p{L}])`).test(a.raw);
  if (!askLeft && !askPart) return null;
  const unit = unitFor(a.u, [w.u]);
  if (unit === null) return null;
  const U = nice(unit);
  const S = given(c, "s", w.n, ""), F = given(c, "f", e.n, "");
  const num = b.lit(f.n), den = b.lit(f.d);
  const one = b.calc("mot", `${S} / ${den}`, U), part = f.n === 1 ? one : b.calc("phan", `${one} * ${num}`, U);
  const rest = askLeft ? b.calc("con", `${S} - ${part}`, U) : "";
  if (!sensible(mul(b.v(S), f), unit) || (!sensible(b.v(one), unit))) return WRONG;
  const stages: Stage[] = [{ title: "Tìm một phần", op: "/", x: S, y: den, out: one, what: "một phần", why: "Mẫu số cho biết chia cả số thành mấy phần." }];
  if (f.n !== 1) stages.push({ title: "Lấy mấy phần", op: "*", x: one, y: num, out: part, what: `số ${U} đã ${verb}`.replace("  ", " "), why: "Tử số cho biết lấy mấy phần như vậy." });
  if (askLeft) stages.push({ title: "Tìm phần còn", op: "-", x: S, y: part, out: rest, what: `số ${U} còn lại`.replace("  ", " "), why: "Đã bớt một phần. Phần còn lại tính thế nào?" });
  const table: [string, string][] = [["Lúc đầu", `{${S}}`], [cap(e.v), `{${F}}`]];
  return finish(c, {
    kind: askLeft ? "phan-so-con-lai" : "phan-so-cua-luong", title: "Một phần của cả số", stages, given: table.map(([x, y]) => `${x}: ${y}`),
    rows: [{ label: "Lúc đầu", segs: [{ size: S, tag: `{${S}}`, ticks: den }] }],
    wants: askLeft ? `Còn lại ${howMany(unit)}` : `Đã ${verb} ${howMany(unit)}`,
    intro: "Mình cắt cả số thành các phần bằng nhau.",
  });
}

// ---- Cổng ----------------------------------------------------------------------------------------------------------------

function solveWith(kindSolver: (c: Ctx) => SolveResult): (p: string) => SolveResult {
  const run = (problem: string): SolveResult => {
    const r = readProblem(problem);
    if (!r) return null;
    const a = question(r);
    if (!a) return null;
    // "Lúc đầu có mấy" chỉ bộ giải câu chuyện hiểu được.
    if (a.initial && kindSolver !== story) return null;
    // Bộ khuôn không biết "chưa làm" nghĩa là còn lại, cũng không biết đổi đơn vị ở câu hỏi.
    const big = /^(chục|tá|yến|tạ|tấn|km)(?![\p{L}])/u.exec(a.u)?.[1];
    if (/(?<![\p{L}])(chưa)(?![\p{L}])/u.test(a.raw) || (big && !new RegExp(`#\\d+ ${big}(?![\\p{L}])`, "u").test(problem.replace(/\d+/g, "#0")))) return null;
    try { return kindSolver({ r, a, problem, b: new Bld() }); } catch { return null; }
  };
  return (p) => {
    const res = run(p);
    if (res && "lesson" in res) res.lesson.twin = makeTwin(res.lesson.problem, res.lesson.kind, run);
    return res;
  };
}
export const solvers: Solver[] = [
  { id: "quan-he", solve: solveWith(relations) },
  { id: "chuyen", solve: solveWith(story) },
  { id: "mua-ban", solve: solveWith(shop) },
  { id: "doi-song", solve: solveWith(life) },
  { id: "nhom", solve: solveWith(groups) },
  { id: "rut-ve-don-vi", solve: solveWith(unitary) },
  { id: "hai-so", solve: solveWith(twoNumbers) },
  { id: "trung-binh", solve: solveWith(average) },
  { id: "phan-tram-loi", solve: solveWith(percent) },
  { id: "phan-so-loi", solve: solveWith(fractionOf) },
  // Sau cùng: bộ ghép đồ thị đọc thoáng hơn, chỉ nhận đề khuôn chặt đã bỏ qua.
  ...graph,
];
export const samples: { text: string; answer: string; kind: string }[] = [
  { text: "Lan có 12 cái kẹo, Mai có nhiều hơn Lan 5 cái kẹo. Hỏi Mai có bao nhiêu cái kẹo?", answer: "17", kind: "nhieu-hon" },
  { text: "Lan có 12 bút, nhiều hơn Mai 5 bút. Mai có mấy bút?", answer: "7", kind: "nhieu-hon" },
  { text: "Trong rổ có 24 quả cam, mẹ lấy ra 9 quả. Hỏi trong rổ còn lại bao nhiêu quả?", answer: "15", kind: "bot-di" },
  { text: "Mỗi hộp có 6 cái bút. Có 4 hộp như thế. Hỏi có tất cả bao nhiêu cái bút?", answer: "24", kind: "nhom-bang-nhau" },
  { text: "5 hộp có 40 cái bút. Hỏi 3 hộp như thế có bao nhiêu cái bút?", answer: "24", kind: "rut-ve-don-vi" },
  { text: "Tổng hai số là 70, hiệu hai số là 16. Tìm hai số đó, số lớn là bao nhiêu và số bé là bao nhiêu?", answer: "43", kind: "tong-hieu" },
  { text: "Tổng hai số là 45. Số bé bằng 2/3 số lớn. Tìm số lớn.", answer: "27", kind: "tong-ti" },
  { text: "Mẹ hơn con 24 tuổi. Tuổi mẹ gấp 4 lần tuổi con. Hỏi con bao nhiêu tuổi?", answer: "8", kind: "hieu-ti" },
  { text: "Trung bình cộng của 12, 15 và 21 là bao nhiêu?", answer: "16", kind: "trung-binh-cong" },
  { text: "Một cái áo giá 200 000 đồng, giảm giá 20%. Hỏi giá sau khi giảm là bao nhiêu?", answer: "160000", kind: "giam-gia-gia-moi" },
  { text: "Cửa hàng có 24 quả cam, đã bán 3/4 số cam. Hỏi cửa hàng còn lại bao nhiêu quả cam?", answer: "6", kind: "phan-so-con-lai" },
];
