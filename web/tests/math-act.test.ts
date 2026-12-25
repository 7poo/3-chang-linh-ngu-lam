import test from "node:test";
import assert from "node:assert/strict";
import { STORIES, act, boxName, isDone, pictureFrom, startAct, storyOrder, tierOf, undo, valueOf, type ActState, type Move, type StoryKind } from "../lib/math-act.ts";
import type { LessonPicture } from "../lib/api.ts";

const KINDS: StoryKind[] = [...STORIES, "fit"];
const SAMPLES: [number, number][] = [[1, 1], [3, 2], [12, 4], [24, 4], [24, 6], [30, 2], [30, 30], [45, 9], [42, 7], [64, 8], [99, 3], [100, 10], [8, 56], [240, 6], [1000, 10]];
const pictures = (): LessonPicture[] => KINDS.flatMap((k) => SAMPLES.flatMap(([a, b]) => pictureFrom(k, a, b) ?? []));
const at = (s: ActState, key: string) => valueOf(s.pieces.filter((x) => x.at === key));
const boxes = (s: ActState, n: number) => Array.from({ length: n }, (_, i) => at(s, `box:${boxName(i)}`));

/** Mọi nước đi có thể thử ở một trạng thái. */
function moves(p: LessonPicture, s: ActState): Move[] {
  const out: Move[] = [{ t: "step" }, { t: "all" }, { t: "push", from: "a" }, { t: "push", from: "b" }];
  for (const x of [s.pieces[0], s.pieces.find((y) => y.at === "pile"), s.pieces.at(-1)]) if (x) out.push({ t: "take", id: x.id });
  if (p.kind === "share") for (let i = 0; i < Math.min(p.parts, 4); i++) out.push({ t: "deal", box: boxName(i) });
  return out;
}

test("pictureFrom: bảy kiểu, số không hợp thì null", () => {
  assert.deepEqual(pictureFrom("join", 3, 5), { kind: "join", parts: [3, 5] });
  assert.deepEqual(pictureFrom("rest", 9, 24), { kind: "rest", whole: 24, part: 9 });
  assert.deepEqual(pictureFrom("share", 4, 24), { kind: "share", whole: 24, parts: 4 });
  assert.deepEqual(pictureFrom("fit", 24, 6), { kind: "fit", whole: 24, each: 6 });
  assert.deepEqual(pictureFrom("groups", 3, 5), { kind: "groups", groups: 3, each: 5 });
  assert.equal(pictureFrom("share", 25, 4), null);
  assert.equal(pictureFrom("fit", 4, 0), null);
  assert.equal(pictureFrom("join", 2.5, 1), null);
  assert.equal(pictureFrom("join", 1001, 1), null);
});

test("cách bày: tới 30 từng hạt, 31–100 thanh chục, lớn hơn hoặc quá nhiều ô thì thanh dài", () => {
  assert.equal(tierOf({ kind: "join", parts: [15, 15] }), "beads");
  assert.equal(tierOf({ kind: "join", parts: [15, 16] }), "tens");
  assert.equal(tierOf({ kind: "share", whole: 100, parts: 4 }), "tens");
  assert.equal(tierOf({ kind: "groups", groups: 10, each: 11 }), "bar");
  assert.equal(tierOf({ kind: "fit", whole: 90, each: 2 }), "bar");
  assert.equal(tierOf({ kind: "more", base: 90, diff: 20 }), "bar");
  const s = startAct({ kind: "rest", whole: 42, part: 7 });
  assert.equal(s.pieces.filter((x) => x.ten).length, 4);
  assert.equal(s.pieces.filter((x) => !x.ten).length, 2);
  assert.equal(startAct({ kind: "rest", whole: 500, part: 7 }).pieces.length, 0);
});

test("đi ngẫu nhiên: tổng hạt bảo toàn, trạng thái không có số, làm nốt thì xong, hoàn tác lùi một bước", () => {
  let seed = 7;
  const rnd = (n: number) => (seed = (seed * 48271) % 2147483647) % n;
  for (const p of pictures()) {
    let s = startAct(p);
    const total = valueOf(s.pieces);
    for (let i = 0; i < 80 && !isDone(p, s); i++) {
      const m = moves(p, s).filter((x) => x.t !== "all");
      const next = act(p, s, m[rnd(m.length)]);
      if (next === s) continue;
      assert.equal(undo(next), s);
      assert.equal(valueOf(next.pieces), total, JSON.stringify(p));
      assert.equal(new Set(next.pieces.map((x) => x.id)).size, next.pieces.length);
      s = next;
    }
    s = act(p, s, { t: "all" });
    assert.ok(isDone(p, s), JSON.stringify(p));
    assert.equal(valueOf(s.pieces), total);
    assert.equal(act(p, s, { t: "step" }), s, "xong rồi thì không đi nữa");
    // Không số, không chữ số ở bất cứ đâu trong trạng thái: kết quả chỉ đếm được từ hạt.
    for (let x: ActState | null = s; x; x = x.prev) {
      JSON.stringify(x.pieces, (_k, v) => { assert.notEqual(typeof v, "number"); if (typeof v === "string") assert.doesNotMatch(v, /\d/); return v; });
      assert.deepEqual(Object.keys(x).sort(), ["moved", "pieces", "prev"]);
    }
  }
});

test("kết quả cuối đúng hình của từng kiểu", () => {
  const end = (p: LessonPicture) => act(p, startAct(p), { t: "all" });
  assert.equal(at(end({ kind: "join", parts: [8, 5] }), "tray"), 13);
  const r = end({ kind: "rest", whole: 42, part: 7 });
  assert.equal(at(r, "gone"), 7); assert.equal(at(r, "pile"), 35);
  assert.deepEqual(boxes(end({ kind: "share", whole: 72, parts: 4 }), 4), [18, 18, 18, 18]);
  assert.deepEqual(boxes(end({ kind: "fit", whole: 56, each: 8 }), 7), [8, 8, 8, 8, 8, 8, 8]);
  assert.deepEqual(boxes(end({ kind: "groups", groups: 3, each: 12 }), 3), [12, 12, 12]);
  const m = end({ kind: "more", base: 5, diff: 3 });
  assert.equal(at(m, "pair-top"), 5); assert.equal(at(m, "pair-bot"), 5); assert.equal(at(m, "bot"), 3);
  const l = end({ kind: "less", base: 42, diff: 7 });
  assert.equal(at(l, "pair-bot"), 35); assert.equal(at(l, "top"), 7);
});

test("chia đều: đĩa đang nhiều hơn phải chờ, nên lúc xong luôn đều", () => {
  const p: LessonPicture = { kind: "share", whole: 12, parts: 3 };
  let s = act(p, startAct(p), { t: "deal", box: "A" });
  assert.equal(act(p, s, { t: "deal", box: "A" }), s);
  s = act(p, s, { t: "deal", box: "C" });
  s = act(p, s, { t: "step" }); // một vòng: chỉ đĩa còn thiếu nhận
  assert.deepEqual(boxes(s, 3), [1, 1, 1]);
  for (const q of pictures()) if (q.kind === "share" && tierOf(q) !== "bar") {
    let x = startAct(q);
    for (let i = 0; !isDone(q, x); i++) { assert.ok(i < 2000); x = act(q, x, { t: "deal", box: boxName((i % (q.parts + 1)) % q.parts) }); }
    assert.equal(new Set(boxes(x, q.parts)).size, 1, JSON.stringify(q));
  }
});

test("bớt: không cho đi quá số của đề, thanh chục được đổi ra hạt lẻ", () => {
  const p: LessonPicture = { kind: "rest", whole: 40, part: 3 };
  let s = startAct(p);
  s = act(p, s, { t: "take", id: s.pieces[0].id });
  assert.equal(at(s, "gone"), 0);
  assert.equal(s.pieces.filter((x) => !x.ten).length, 10);
  s = act(p, s, { t: "all" });
  assert.equal(at(s, "gone"), 3);
});

test("thanh dài: một thao tác là xong", () => {
  const p: LessonPicture = { kind: "share", whole: 600, parts: 3 };
  assert.ok(isDone(p, act(p, startAct(p), { t: "step" })));
});

test("storyOrder: số nhóm đọc theo chữ của đề, không theo thứ tự số; không chắc thì null", () => {
  const groups = (t: string, a: number, b: number) => storyOrder("groups", t, a, b);
  assert.deepEqual(groups("Mỗi hộp 5 cái bánh, có 3 hộp. Có tất cả bao nhiêu cái?", 5, 3), [3, 5]);
  assert.deepEqual(groups("Có 3 hộp, mỗi hộp có 5 viên bi. Có tất cả bao nhiêu viên bi?", 3, 5), [3, 5]);
  assert.deepEqual(groups("Mỗi hộp đựng được 6 bút. Hỏi 4 hộp có bao nhiêu bút?", 6, 4), [4, 6]);
  assert.deepEqual(groups("An có 5 bút, Bình có gấp 3 lần. Bình có mấy bút?", 5, 3), [3, 5]);
  assert.equal(groups("Xếp 5 cái bánh vào mỗi hộp, có 3 hộp. Hỏi có mấy cái?", 5, 3), null);
  assert.equal(groups("5 cái mỗi hộp có 3 hộp thì có mấy cái?", 5, 3), null);
  assert.equal(groups("Có 3 đĩa và 5 quả cam trên mỗi đĩa.", 3, 5), null);
  assert.deepEqual(pictureFrom("groups", ...groups("Mỗi hộp 5, có 3 hộp. Tất cả mấy cái?", 5, 3)!), { kind: "groups", groups: 3, each: 5 });
});

test("storyOrder: số sau chữ 'hơn' là phần chênh; kiểu khác giữ thứ tự", () => {
  assert.deepEqual(storyOrder("more", "Mai có nhiều hơn Lan 5 bút, Lan có 12 bút.", 5, 12), [12, 5]);
  assert.deepEqual(storyOrder("less", "Lan có 12 bút, Mai có ít hơn Lan 5 bút.", 12, 5), [12, 5]);
  assert.deepEqual(storyOrder("share", "Chia 24 cái kẹo cho 4 bạn.", 24, 4), [24, 4]);
});
