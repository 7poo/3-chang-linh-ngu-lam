// Máy chạy lời giảng trên màn (lib/tutor/player.ts): thứ tự bước, dừng/chờ/hỏi lại, đọc khi tắt tiếng, hình gộp theo bước.
import test from "node:test";
import assert from "node:assert/strict";
import { BREATH_MS, START, lineOf, readMs, runLine, sceneAt, splitBlank, step, type Ev, type Io, type Player } from "../lib/tutor/player.ts";
import type { LessonView, StepView } from "../lib/tutor/contract.ts";

const s = (id: string, extra: Partial<StepView> = {}): StepView => ({ id, title: id, say: `lời ${id}`, can: ["again"], ...extra });
const ask = { kind: "number" as const, prompt: "?" };
const lesson = (steps: StepView[], end?: boolean): LessonView => ({
  id: "l", kind: "k", source: "solver", subject: "toan", title: "t", problem: "p", given: [], vouch: "code", total: 3, steps,
  boards: [{ id: "b1", alt: "a", kind: "flow", layout: "chain", nodes: [] }, { id: "b2", alt: "b", kind: "flow", layout: "chain", nodes: [] }],
  ...(end ? { end: { recap: "r", alone: 1, asks: 1 } } : {}),
});
const run = (p: Player, l: LessonView, ...evs: Ev[]) => evs.reduce((a, e) => step(a, e, l), p);
const spoken = (p: Player, l: LessonView) => step(p, { type: "spoken", run: p.run }, l);

test("bước không hỏi tự sang bước sau; bước hỏi thì dừng chờ", () => {
  const l = lesson([s("a"), s("b", { ask })]);
  let p = run(START, l, { type: "start" });
  assert.equal(lineOf(p), "lời a");
  p = spoken(p, l);
  assert.equal(p.i, 1);
  assert.equal(lineOf(p), "lời b");
  p = spoken(p, l);
  assert.equal(p.status, "waiting");
  assert.equal(lineOf(p), null);
});

test("kết quả đọc của câu cũ bị bỏ qua", () => {
  const l = lesson([s("a"), s("b")]);
  const p = run(START, l, { type: "start" });
  assert.equal(step(p, { type: "spoken", run: p.run - 1 }, l), p);
});

test("gợi ý được nói rồi lại chờ; trả lời đúng thì nói lời sau rồi đi tiếp", () => {
  const before = lesson([s("a", { ask }), ]);
  let p = spoken(run(START, before, { type: "start" }), before);
  p = step(p, { type: "hint", say: "gợi ý 1" }, before);
  assert.equal(lineOf(p), "gợi ý 1");
  p = spoken(p, before);
  assert.equal(p.status, "waiting");
  const after = lesson([s("a", { ask, done: "alone", after: { say: "giỏi" } }), s("b")], true);
  p = step(p, { type: "answered", say: "đúng rồi" }, after);
  assert.equal(lineOf(p), "đúng rồi");
  p = spoken(p, after);
  assert.equal(lineOf(p), "giỏi");
  p = spoken(p, after);
  assert.equal(p.i, 1);
  p = spoken(p, after);
  assert.equal(p.status, "done");
});

test("trả lời xong mà không có lời nào thì sang bước ngay", () => {
  const l = lesson([s("a", { ask, done: "alone" })], true);
  const p = step({ ...START, status: "waiting", i: 0 }, { type: "answered" }, l);
  assert.equal(p.status, "done");
});

test("bị chạm làm im: bước đang chảy thì tạm dừng, bước hỏi thì chờ; nghe tiếp đọc lại từ đầu", () => {
  const l = lesson([s("a"), s("b", { ask })]);
  let p = run(START, l, { type: "start" });
  p = step(p, { type: "cut", run: p.run }, l);
  assert.equal(p.status, "paused");
  p = step(p, { type: "resume" }, l);
  assert.equal(lineOf(p), "lời a");
  p = spoken(p, l);
  assert.equal(step(p, { type: "cut", run: p.run }, l).status, "waiting");
});

test("Chưa hiểu bước cũ rồi Học tiếp: quay về đúng bước đang dở", () => {
  const l = lesson([s("a"), s("b"), s("c", { ask })]);
  let p = spoken(spoken(spoken(run(START, l, { type: "start" }), l), l), l);
  p = step(p, { type: "help", i: 0 }, l);
  assert.equal(p.status, "aside");
  assert.equal(p.help, 0);
  assert.equal(lineOf(p), null);
  p = step(p, { type: "back" }, l);
  assert.equal(p.help, null);
  assert.equal(p.i, 2);
  assert.equal(lineOf(p), "lời c");
});

test("hỏi lại khi bài đã xong thì Học tiếp về màn xong", () => {
  const l = lesson([s("a")], true);
  let p = spoken(run(START, l, { type: "start" }), l);
  assert.equal(p.status, "done");
  p = run(p, l, { type: "help", i: 0 }, { type: "back" });
  assert.equal(p.status, "done");
});

test("thời gian đọc khi tắt tiếng: max(2200, 330 × số tiếng)", () => {
  assert.equal(readMs("một hai"), 2200);
  assert.equal(readMs("một hai ba bốn năm sáu bảy tám chín mười"), 3300);
});

test("runLine: tắt tiếng dùng đồng hồ; bị ngắt gọi cut; hủy rồi thì im", async () => {
  const timers: { fn: () => void; ms: number; off?: boolean }[] = [];
  let answer: "ended" | "stopped" | "failed" = "ended";
  const spokenTexts: string[] = [];
  const io: Io = {
    speak: async (t) => { spokenTexts.push(t); return answer; },
    setTimer: (fn, ms) => timers.push({ fn, ms }) - 1,
    clearTimer: (t) => { timers[t as number].off = true; },
  };
  let done = 0, cut = 0;
  const go = (muted: boolean) => runLine("a b c", muted, io, () => done++, () => cut++);
  go(true);
  assert.equal(timers[0].ms, 2200);
  assert.equal(spokenTexts.length, 0);
  timers[0].fn();
  assert.equal(done, 1);
  go(false); await Promise.resolve();
  assert.equal(timers[1].ms, BREATH_MS);
  answer = "stopped"; go(false); await Promise.resolve();
  assert.equal(cut, 1);
  answer = "failed"; const cancel = go(false); await Promise.resolve();
  assert.equal(timers[2].ms, 2200);
  cancel();
  timers[2].fn();
  assert.equal(done, 1);
  assert.equal(timers[2].off, true);
});

test("hình gộp dần theo bước; quay về bước cũ thì chỉ còn phần đã hiện lúc đó", () => {
  const l = lesson([
    s("a", { board: { use: "b1", reveal: ["x"] } }),
    s("b", { board: { use: "b1", reveal: ["y"], focus: ["y"] } }),
    s("c", { board: { use: "b2", reveal: ["z"] } }),
    s("d"),
  ]);
  assert.deepEqual(sceneAt(l, 1).shown, ["x", "y"]);
  assert.deepEqual(sceneAt(l, 1).fresh, ["y"]);
  assert.deepEqual(sceneAt(l, 1).focus, ["y"]);
  assert.deepEqual(sceneAt(l, 0).shown, ["x"]);
  assert.equal(sceneAt(l, 3).board?.id, "b2"); // bước không chỉ hình: giữ hình trước đó
  assert.equal(sceneAt(lesson([s("a")]), 0).board, undefined);
});

test("phần sau câu hỏi chỉ hiện khi đã xong; câu hỏi chạm luôn đưa hình ra", () => {
  const open = s("a", { ask: { kind: "tap", prompt: "?", use: "b1", targets: ["t"], need: 1 }, after: { board: { use: "b1", reveal: ["kq"] } } });
  assert.deepEqual(sceneAt(lesson([open]), 0).shown, ["t"]);
  assert.deepEqual(sceneAt(lesson([{ ...open, done: "shown" }]), 0).shown, ["t", "kq"]);
});

test("câu trả lời thêm có hình riêng", () => {
  const l = lesson([s("a", { board: { use: "b1", reveal: ["x"] } })]);
  const sc = sceneAt(l, 0, { board: { use: "n", reveal: ["m"] }, boards: [{ id: "n", alt: "n", kind: "flow", layout: "web", nodes: [] }] });
  assert.equal(sc.board?.id, "n");
  assert.deepEqual(sc.shown, ["m"]);
});

test("tách chỗ trống trong dòng viết vở", () => {
  assert.deepEqual(splitBlank("8 + 5 = ?"), ["8 + 5 = ", ""]);
  assert.deepEqual(splitBlank("? m"), ["", " m"]);
  assert.equal(splitBlank("8 + 5"), null);
});

test("mọi gợi ý ở màn hỏi đều mở được một bài thật", async () => {
  const { openText } = await import("../lib/tutor/open.ts");
  const { GROUPS } = await import("../components/tutor/suggestions.ts");
  assert.ok(GROUPS.flat().length >= 16);
  const fail = GROUPS.flat().filter((s) => openText(s.text)?.kind !== "lesson").map((s) => s.text);
  assert.deepEqual(fail, []);
});
