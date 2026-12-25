import test from "node:test";
import assert from "node:assert/strict";
import { ITEMS, VARIANTS, fitNumbers, ranges, readStory, startNumbers, storyText, type Range, type Story } from "../lib/math-story.ts";
import { STORIES, pictureFrom, type StoryKind } from "../lib/math-act.ts";
import { oneStepOf, parseMathProblem } from "../lib/math-eval.ts";
import { pictureOf } from "../server/learning/tutor.ts";
import { resolveProblemSpec } from "../server/learning/lesson-core.ts";
import { hasDangerWords } from "../lib/growth-catalog.ts";

const KINDS: StoryKind[] = [...STORIES, "fit"];
const OP: Record<StoryKind, string> = { join: "+", rest: "−", groups: "×", share: ":", fit: ":", more: "+", less: "−" };

/** Vài giá trị trải khắp khoảng, gồm hai đầu. */
function some({ min, max, step }: Range): number[] {
  const all: number[] = [];
  for (let n = min; n <= max; n += step) all.push(n);
  if (all.length <= 12) return all;
  return [...new Set([0, 1, 2, 3, 4, 7, 11, 29].map((i) => all[i % all.length]).concat(all[Math.floor(all.length / 2)], all.at(-2)!, all.at(-1)!))];
}
/** Mọi cặp số mẫu mà giao diện cho chọn (đi qua fitNumbers). */
function pairs(kind: StoryKind): [number, number][] {
  const out: [number, number][] = [];
  if (kind === "share" || kind === "fit") { for (const b of some(ranges(kind, 4, 2)[1])) for (const a of some(ranges(kind, 4, b)[0])) out.push([a, b]); return out; }
  for (const a of some(ranges(kind, 10, 2)[0])) for (const b of some(ranges(kind, a, 1)[1])) out.push([a, b]);
  return out;
}

function check(s: Story) {
  const text = storyText(s), where = `${s.kind}/${s.item}/${s.variant}: ${text}`;
  const r = parseMathProblem(text);
  assert.equal(r.status, "ok", `${where} -> ${JSON.stringify(r)}`);
  const step = r.status === "ok" ? oneStepOf(r.problem) : null;
  assert.ok(step, where);
  assert.equal(step.op, OP[s.kind], where);
  assert.deepEqual([step.a, step.b].sort((x, y) => x - y), [s.a, s.b].sort((x, y) => x - y), where);
  // Máy chủ vẽ đúng kiểu bé đã chọn, và bàn diễn dựng được.
  assert.equal(pictureOf({ a: step.a, b: step.b, op: step.op } as never, text).kind, s.kind, where);
  assert.ok(pictureFrom(s.kind, s.a, s.b), where);
  assert.deepEqual(readStory(text) && { ...readStory(text)!, item: s.item, variant: s.variant }, s, where);
}

test("mọi kiểu × mọi món × mọi bối cảnh × dải số: máy đọc ra đúng một bước, đúng phép", () => {
  assert.ok(ITEMS.length >= 10);
  for (const kind of KINDS) for (const [a, b] of pairs(kind)) for (const { id } of ITEMS) for (let variant = 0; variant < VARIANTS; variant++) check({ kind, item: id, a, b, variant });
});

test("số hai đầu khoảng của từng kiểu vẫn nằm trong phạm vi chấm", () => {
  for (const kind of KINDS) for (let variant = 0; variant < VARIANTS; variant++) {
    const [a, b] = startNumbers(kind, variant);
    assert.deepEqual(fitNumbers(kind, a, b), [a, b]);
    check({ kind, item: "keo", a, b, variant });
    for (const [x, y] of [fitNumbers(kind, 9999, 9999), fitNumbers(kind, 0, 0), fitNumbers(kind, 9999, 9999)]) {
      check({ kind, item: "ca", a: x, b: y, variant });
      assert.equal(resolveProblemSpec(storyText({ kind, item: "ca", a: x, b: y, variant })).ok, true);
      assert.equal(hasDangerWords(storyText({ kind, item: "ca", a: x, b: y, variant })), false);
    }
  }
});

test("giao diện tự giới hạn số: chia luôn hết, bớt không quá số có", () => {
  assert.deepEqual(fitNumbers("share", 25, 4), [24, 4]);
  assert.deepEqual(fitNumbers("fit", 24, 5), [25, 5]);
  assert.deepEqual(fitNumbers("rest", 5, 9), [5, 5]);
  assert.deepEqual(fitNumbers("rest", 3, 5), [3, 3]);
  assert.deepEqual(fitNumbers("less", 4, 9), [4, 3]);
});

test("đúng loại từ và đề lạ thì không đọc ngược", () => {
  assert.match(storyText({ kind: "join", item: "bi", a: 3, b: 4, variant: 0 }), /3 viên bi/);
  assert.match(storyText({ kind: "share", item: "but", a: 12, b: 3, variant: 0 }), /12 cây bút/);
  assert.equal(readStory("Có 24 quả cam, chia đều vào 4 hộp. Mỗi hộp có bao nhiêu quả?"), null);
  assert.equal(readStory("Tính 3 + 4"), null);
});
