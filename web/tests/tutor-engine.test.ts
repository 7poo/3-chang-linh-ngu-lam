// docs/36: kiểm bài, máy chạy bài, giấu đáp số. Dữ liệu giả.
import test from "node:test";
import assert from "node:assert/strict";
import type { BoardView, Lesson, LessonView } from "../lib/tutor/contract.ts";
import { checkLesson, column, elementIds, values } from "../lib/tutor/check.ts";
import { answer, help, readNumber, start, view, type State } from "../lib/tutor/engine.ts";
import { askStep, openText } from "../lib/tutor/open.ts";
import { sight, pendingIndex } from "../lib/tutor/view.ts";
import { solve, solvers } from "../lib/tutor/solvers/index.ts";
import { packs } from "../lib/tutor/packs/all.ts";
import { createLocalClient } from "../lib/tutor/client.ts";
import { eq, fmt, parseQ, q } from "../lib/tutor/num.ts";

const PROBLEM = "Mảnh vườn hình chữ nhật dài 18 m, rộng 14 m. Tính chu vi mảnh vườn.";
const sample = (): Lesson => structuredClone({
  v: 1, kind: "thu", source: "solver", subject: "toan", title: "Chu vi mảnh vườn", problem: PROBLEM,
  given: ["Dài {a.u}", "Rộng {b.u}"], wants: "Chu vi",
  nums: [{ id: "a", quote: "18 m", value: "18", unit: "m" }, { id: "b", quote: "14 m", value: "14", unit: "m" }, { id: "nua", calc: "a + b", unit: "m" }, { id: "cv", calc: "nua * 2", unit: "m" }],
  boards: [{ id: "hinh", kind: "shape", shape: "rectangle", dims: { a: "a", b: "b" }, alt: "Mảnh vườn, nửa chu vi {nua.u}" }, { id: "bang", kind: "table", cols: ["Cạnh", "Số đo"], rows: [{ id: "r1", cells: ["Chu vi", "{cv.u}"] }], alt: "Bảng" }],
  steps: [
    { id: "s1", title: "Nhìn mảnh vườn", say: "Vườn dài {a.u}, rộng {b.u}.", board: { use: "hinh", reveal: ["outline", "a", "b"] }, help: { again: "Con nhìn hai cạnh nhé." } },
    { id: "s2", title: "Tìm nửa chu vi", say: "Đi nửa vòng là một dài, một rộng.", write: "{a} + {b} = {nua}", board: { use: "hinh", focus: ["a", "b"] },
      ask: { kind: "number", prompt: "Nửa chu vi là bao nhiêu?", answer: "nua", hints: ["Con cộng dài với rộng.", "Đếm thêm từ {a}."], traps: [{ calc: "a * b", say: "Đó là diện tích rồi." }] },
      after: { say: "Nửa chu vi là {nua.u}." }, help: { again: "Nửa vòng quanh vườn.", split: [{ say: "Đi hết chiều dài." }, { say: "Rồi đi hết chiều rộng." }], example: [{ say: "Dài 3, rộng 2 thì được 5.", write: "3 + 2 = 5" }], draw: { say: "Con nhìn đường viền.", board: { use: "hinh", reveal: ["around"], focus: ["around"] } } } },
    { id: "s3", title: "Tìm chu vi", say: "Cả vòng là hai lần nửa vòng.", write: "{nua} × 2 = {cv}", board: { use: "bang", reveal: ["r1"] },
      ask: { kind: "number", prompt: "Chu vi là bao nhiêu?", answer: "cv", hints: ["Lấy nửa chu vi nhân 2.", "Cộng {nua} với chính nó."] }, help: { again: "Hai nửa vòng là một vòng." } },
    { id: "s4", title: "Chọn đơn vị", say: "Chu vi đo độ dài.", board: { use: "hinh", reveal: ["around"] },
      ask: { kind: "choice", prompt: "Đơn vị nào đúng?", options: [{ id: "m", label: "m" }, { id: "m2", label: "m²", say: "Đó là đơn vị diện tích." }], answer: "m", hints: ["Đo độ dài.", "Giống cạnh vườn."] }, help: { again: "Chu vi là độ dài." } },
    { id: "s5", title: "Chỉ cạnh dài", say: "Con tìm cạnh dài nhé.", board: { use: "hinh", focus: ["outline"] }, ask: { kind: "tap", prompt: "Chạm cạnh dài.", use: "hinh", targets: ["a", "b"], answer: ["a"], hints: ["Cạnh nằm ngang.", "Cạnh ghi số to hơn."] }, help: { again: "Cạnh dài hơn." } },
  ],
  recap: "Chu vi bằng dài cộng rộng, rồi nhân 2.",
});

const broken = (change: (l: Lesson) => void, expect: RegExp) => { const l = sample(); change(l); assert.match(checkLesson(l).join(" | "), expect); };

test("kiểm bài: bài đúng qua, từng lỗi bị bắt", () => {
  assert.deepEqual(checkLesson(sample()), []);
  broken((l) => { l.nums[0] = { id: "a", quote: "19 m", value: "19" }; }, /không có trong đề/);
  broken((l) => { l.nums[0] = { id: "a", quote: "18 m", value: "20" }; }, /không phải là 20/);
  broken((l) => { l.nums[2] = { id: "nua", calc: "cv / 2" }; }, /không tính được/);
  broken((l) => { l.steps[1].say = "Nửa chu vi là 32 m."; }, /lộ đáp số/);
  broken((l) => { l.steps[1].help.again = "Kết quả bằng 32."; }, /lộ đáp số/);
  broken((l) => { l.steps[1].say = "Lấy 777 nhé."; }, /không có trong đề/);
  broken((l) => { l.steps[1].say = "Một. Hai. Ba."; }, /quá 2 câu/);
  broken((l) => { l.steps[1].say = "{zz} nhé."; }, /không có số/);
  broken((l) => { l.steps[1].board = { use: "hinh", focus: ["around"] }; }, /chiếu trước khi hiện/);
  broken((l) => { l.steps[1].board = { use: "hinh", reveal: ["nothing"] }; }, /không có phần/);
  broken((l) => { delete l.steps[1].ask; delete l.steps[2].ask; }, /quá 2 bước liền/);
  broken((l) => { l.boards.push({ id: "p", kind: "fraction", shape: "bar", items: [{ id: "x", num: "a", den: "zz" }], alt: "" }); }, /không có số "zz"/);
  broken((l) => { l.boards.push({ id: "t", kind: "shape", shape: "trapezium", dims: { a: "b", b: "a", h: "a" }, alt: "" }); }, /đáy lớn/);
  broken((l) => { l.boards.push({ id: "c", kind: "sentence", text: "Con mèo ngủ.", spans: [{ id: "x", quote: "Con mèo", role: "chủ ngữ" }, { id: "y", quote: "mèo ngủ", role: "vị ngữ" }], alt: "" }); }, /chồng nhau/);
});

test("đọc số bé ghi", () => {
  const is = (raw: string, v: string, unit?: string) => { const r = readNumber(raw, unit); assert.ok(Array.isArray(r) && r.some((x) => eq(x, parseQ(v)!)), `${raw} → ${v}`); };
  is("32", "32"); is("32 m", "32", "m"); is("là 32 ạ", "32", "m"); is("3,5", "3.5"); is("3.5", "3.5"); is("7/2", "3.5"); is("1 000", "1000"); is("1.000", "1000");
  is("25 cm2", "25", "cm²"); is("ba mươi hai", "32"); is("ba mươi hai mét", "32", "m"); is("ba phẩy năm", "3.5"); is("một phần hai", "0.5"); is("hai rưỡi", "2.5");
  assert.equal(readNumber("500 cm", "m"), "unit");
  for (const bad of ["", "chịu", "ba cộng hai", "3 m 5 cm"]) assert.equal(readNumber(bad, "m"), null, bad);
});

test("bậc gợi ý, lỗi hay gặp, câu lặp, được chỉ; tổng kết chỉ đếm tự làm", () => {
  let s: State = start(sample(), "x");
  let v = view(s);
  assert.equal(v.total, 5);
  assert.equal(v.steps.length, 2, "bước sau câu hỏi chưa gửi");
  assert.equal(v.steps[1].write, "18 + 14 = ?");
  assert.equal(v.vouch, "code");
  const go = (id: string, value: string | string[] | null) => { const r = answer(s, id, value); s = r.state; return r.reply; };
  assert.equal((go("s3", "64") as { unread?: true }).unread, true, "không phải bước đang chờ");
  assert.equal((go("s2", "chịu") as { unread?: true }).unread, true);
  assert.deepEqual(go("s2", "252"), { ok: false, rung: 1, say: "Đó là diện tích rồi." });
  assert.equal((go("s2", "252 m") as { rung: number }).rung, 1, "lặp lại chỉ tính một lần");
  assert.deepEqual(go("s2", "30"), { ok: false, rung: 2, say: "Đếm thêm từ 18." });
  const third = go("s2", "31") as { shown: true; say: string };
  assert.equal(third.shown, true);
  assert.match(third.say, /32 m/);
  v = view(s);
  assert.deepEqual([v.steps[1].done, v.steps[1].got, v.steps[1].after?.say], ["shown", "32", "Nửa chu vi là 32 m."]);
  assert.equal((go("s3", "64 m") as { ok: boolean }).ok, true);
  assert.equal((go("s4", "m2") as { say: string }).say, "Đó là đơn vị diện tích.");
  assert.equal((go("s4", "m") as { ok: boolean }).ok, true);
  assert.equal((go("s5", []) as { unread?: true }).unread, true);
  assert.equal((go("s5", ["a"]) as { ok: boolean }).ok, true);
  assert.deepEqual(view(s).end, { recap: "Chu vi bằng dài cộng rộng, rồi nhân 2.", alone: 2, asks: 4 });
  assert.equal(go("s2", null).ok, false);
});

test("chưa hiểu: đánh dấu có gợi ý (trừ nói lại), vẽ ra có hình, hỏi tự do", () => {
  const s = start(sample(), "x");
  assert.equal(help(s, "s2", "again").state.results.s2, undefined);
  assert.equal(help(s, "s2", "split").aside.lines.length, 2);
  const d = help(s, "s2", "draw");
  assert.equal(d.aside.boards?.[0].kind, "shape");
  assert.equal(d.state.results.s2.hinted, true);
  assert.equal((answer(d.state, "s2", "32").state.results.s2).done, "hinted");
  assert.equal(help(s, "s4", "again").aside.tone, "unsure", "bước chưa tới");
  assert.match(askStep(s, "s2", "nửa chu vi là gì").aside.lines[0].say, /một nửa đường bao/);
  assert.ok(askStep(s, "s2", "tại sao lại cộng").aside.board);
  assert.equal(askStep(s, "s2", "con không hiểu").aside.lines.length, 2);
  assert.match(askStep(s, "s2", "đáp số là bao nhiêu").aside.lines[0].say, /Chỉ mình bước này/);
  assert.equal(askStep(s, "s2", "con muốn chết").aside.tone, "danger");
  assert.equal(askStep(s, "s2", "trời hôm nay đẹp").aside.tone, "unsure");
});

test("nhận câu gõ: nguy hiểm trước, riêng tư, viết hộ, nhiều câu", () => {
  assert.equal(openText("con muốn chết, 3 + 4 = ?")?.kind, "danger");
  assert.equal(openText("số của con là 0912 345 678")?.kind, "none");
  const essay = openText("viết hộ con bài văn tả ông ngoại của con")!;
  assert.ok(essay.kind === "none" || (essay.kind === "lesson" && essay.lesson.source === "pack"), "chỉ gợi ý ý tưởng, không viết hộ");
  assert.equal(openText("zzz qqq"), null);
});

test("đặt tính", () => {
  const c = (op: "+" | "−" | "×" | ":", a: string, b: string, rest?: boolean) => column(op, parseQ(a)!, parseQ(b)!, rest)!;
  assert.deepEqual([c("+", "475", "38").r.join(""), c("+", "475", "38").carry], ["315", ["1", "1", ""]]);
  assert.deepEqual([c("−", "5,2", "1,75").r.join(""), c("−", "5,2", "1,75").comma.r], ["543", 2]);
  assert.deepEqual(c("×", "34", "12").p, ["68", "34"]);
  const d = c(":", "852", "4");
  assert.deepEqual([d.q.join(""), d.m.map((m) => [m.s, m.end])], ["213", [["5", 1], ["12", 2], ["0", 2]]]);
  assert.deepEqual([c(":", "3", "4").q.join(""), c(":", "3", "4").comma.r], ["075", 2]);
  assert.deepEqual([c(":", "17", "5", true).q.join(""), c(":", "17", "5", true).m.at(-1)!.s], ["3", "2"]);
  assert.equal(column(":", q(1), q(1, 2)), null);
  assert.ok(elementIds({ id: "c", kind: "column", op: ":", a: "a", b: "b", alt: "" }, new Map([["a", q(17)], ["b", q(5)]])).has("rest"));
});

test("đặt tính còn giấu kết quả thì không đủ chữ số", () => {
  const l = sample();
  l.boards.push({ id: "cot", kind: "column", op: "+", a: "a", b: "b", alt: "Đặt tính" });
  l.steps[1].board = { use: "cot", reveal: ["a", "b", "line", "r0", "r1", "carry0"] };
  const col = view(start(l, "x")).boards.find((b) => b.id === "cot") as Extract<BoardView, { kind: "column" }>;
  assert.deepEqual(col.r, ["2", "?"]);
});

// ---- Tính chất: không đáp số nào lọt ra trước khi được phép ------------------------------------------------------------

const NUMBER = /\d{1,3}(?: \d{3})+(?:,\d+)?|\d+(?:,\d+)?(?:\/\d+)?/g;
const SKIP = new Set(["id", "kind", "problem", "twin", "w", "from", "to", "tick", "end", "total", "use", "over", "targets", "reveal", "focus", "zoom"]);

function leaks(s: State, v: unknown, where: string) {
  const l = s.lesson, vals = values(l), at = pendingIndex(s);
  const open = [...(l.problem.match(NUMBER) ?? []).map((t) => parseQ(t)!), ...l.nums.flatMap((n) => ("calc" in n ? [] : [vals.get(n.id)!])),
    ...l.steps.slice(0, at).flatMap((st) => (st.ask?.kind === "number" ? [vals.get(st.ask.answer)!] : []))];
  const secret = l.steps.slice(at).flatMap((st) => (st.ask?.kind === "number" ? [vals.get(st.ask.answer)!] : [])).filter((x) => !open.some((k) => eq(k, x)));
  // Số đếm nhỏ gắn với cách làm ("chia 2") được viết thẳng; số lớn hơn thì không.
  const big = secret.filter((x) => !(x.d === 1 && (x.n <= 10 || [12, 24, 60, 90, 100, 180, 360, 1000].includes(x.n))));
  const walk = (node: unknown, key: string) => {
    if (SKIP.has(key)) return;
    if (typeof node === "string") for (const t of node.match(NUMBER) ?? []) { const x = parseQ(t); assert.ok(!x || !big.some((b) => eq(b, x)), `${where}: lộ ${t} trong ${key}="${node}"`); }
    else if (Array.isArray(node)) node.forEach((x) => walk(x, key));
    else if (node && typeof node === "object") {
      const o = node as Record<string, unknown>;
      if (typeof o.v === "number" && "s" in o) assert.ok(!secret.some((x) => x.n / x.d === o.v), `${where}: hình lộ ${o.v}`);
      if (o.kind === "column") for (const list of [o.r, o.q] as string[][]) {
        const joined = (list === o.r ? [...list].reverse() : list).join("");
        if (/^\d{2,}$/.test(joined)) assert.ok(!big.some((x) => x.d === 1 && x.n === Number(joined)), `${where}: đặt tính lộ ${joined}`);
      }
      for (const [k, x] of Object.entries(o)) walk(x, k);
    }
  };
  walk(v, "view");
}

/** Đi hết bài bằng đáp án đúng (hoặc "Chỉ mình"), soi mọi thứ được gửi đi. */
function play(l: Lesson, name: string, shown: boolean) {
  let s = start(l, "p");
  const vals = values(l);
  for (let guard = 0; guard < 60; guard++) {
    const v: LessonView = view(s);
    leaks(s, v, name);
    const step = l.steps[pendingIndex(s)];
    if (!step) return assert.ok(v.end, `${name}: phải có phần kết`);
    for (const mode of v.steps.at(-1)!.can) if (mode !== "example") leaks(s, help(s, step.id, mode).aside, `${name}.${mode}`);
    const a = step.ask!;
    if (a.kind === "number") {
      const wrong = answer(s, step.id, "987654");
      leaks(s, wrong.reply, `${name}.gợi ý`);
      leaks(wrong.state, answer(wrong.state, step.id, "987653").reply, `${name}.gợi ý 2`);
    }
    const n = a.kind === "number" ? l.nums.find((x) => x.id === a.answer)! : null;
    const right = shown ? null : a.kind === "number" ? `${fmt(vals.get(a.answer)!, n!.as)}${n!.unit ? ` ${n!.unit}` : ""}` : a.kind === "choice" ? a.answer : a.answer;
    const r = answer(s, step.id, right);
    if (!shown) assert.equal(r.reply.ok, true, `${name}: ${step.id} không nhận đáp án đúng "${right}" ${JSON.stringify(r.reply).slice(0, 120)}`);
    s = r.state;
  }
  assert.fail(`${name}: chạy không dứt`);
}

test("giấu đáp số: bài thử", () => { play(sample(), "thu", false); play(sample(), "thu", true); });

test("mọi đề mẫu của bộ giải: qua kiểm, chơi hết, không lộ", async () => {
  let total = 0;
  for (const file of ["calc", "words", "geometry", "measure"]) {
    const m = (await import(`../lib/tutor/solvers/${file}.ts`)) as { samples?: (string | { text: string })[] };
    for (const x of m.samples ?? []) {
      const text = typeof x === "string" ? x : x.text, r = solve(text);
      assert.ok(r && "lesson" in r, `không giải được: ${text}`);
      assert.deepEqual(checkLesson(r.lesson), [], text);
      play(r.lesson, text, false);
      play(r.lesson, text, true);
      total++;
    }
  }
  assert.ok(total > 0 && solvers.length > 0);
});

test("mọi bài soạn sẵn: qua kiểm, chơi hết, không lộ", () => {
  for (const p of packs) {
    const l: Lesson = { ...structuredClone(p.lesson), problem: p.ask[0] };
    assert.deepEqual(checkLesson(l), [], p.id);
    play(l, p.id, false);
    play(l, p.id, true);
    assert.ok(!sight(start(l)).hidden.has("khong-co"));
  }
});

test("bản demo chạy trong trình duyệt", async () => {
  const c = createLocalClient();
  assert.equal((await c.open("con muốn chết")).kind, "danger");
  assert.equal((await c.open("zzz qqq")).kind, "none");
  const r = await c.open(packs[0].ask[0]);
  assert.equal(r.kind, "lesson");
  if (r.kind !== "lesson") return;
  const id = r.lesson.id, step = r.lesson.steps.at(-1)!.id;
  assert.equal((await c.help(id, step, "again")).tone, "help");
  assert.equal((await c.answer("khong-co", step, "1")).ok, false);
});

test("cộng phân số khác mẫu: hình kết quả không hiện trước khi bé trả lời; không có dấu cộng giữa các thanh đã quy đồng", () => {
  const r = openText("Tính 2/3 + 1/4");
  assert.ok(r && r.kind === "lesson");
  const l = r.lesson, last = l.steps.at(-1)!;
  assert.ok(![...(last.board?.reveal ?? []), ...(last.board?.focus ?? [])].includes("kq"));
  assert.ok(last.after?.board?.reveal?.includes("kq"));
  assert.ok(!l.boards.some((b) => b.kind === "fraction" && b.sign));
  // Dù bài lỡ hiện hình kết quả sớm, máy bài vẫn che tử số.
  const early = structuredClone(l);
  early.steps.at(-1)!.board = { use: "ps", reveal: ["kq"] };
  let s = start(early);
  for (const st of early.steps.slice(0, -1)) if (st.ask) s = answer(s, st.id, null).state;
  const b = view(s).boards.find((x) => x.kind === "fraction");
  assert.ok(b?.kind === "fraction");
  assert.deepEqual(b.items.find((x) => x.id === "kq")!.num, { s: "?", v: null });
});

test("chia dài: mỗi lượt chiếu đúng phần đang chia", () => {
  const r = openText("9 072 : 36");
  assert.ok(r && r.kind === "lesson");
  const turns = r.lesson.steps.filter((x) => x.title.startsWith("Lượt chia"));
  assert.deepEqual(turns.map((x) => x.board?.focus), [["a", "b"], ["m0", "b"], ["m1", "b"]]);
});
