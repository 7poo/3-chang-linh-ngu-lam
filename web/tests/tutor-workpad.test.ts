// "Tính cùng Lạc" (lib/tutor/workpad.ts): đọc số trong đề, kiểm phép tính, và không bao giờ khẳng định đáp số.
import test from "node:test";
import assert from "node:assert/strict";
import { EMPTY, MATHS_STUCK, accept, blocked, canRemain, expression, finish, judge, lineText, numbersIn, pickNum, pickOp, questionSpans, readNum, removeLast, val, type Op, type Pad } from "../lib/tutor/workpad.ts";
import { q } from "../lib/tutor/num.ts";

const BUS = "Trên xe buýt có 27 người. Đến bến, 9 người xuống và 13 người lên. Hỏi trên xe có bao nhiêu người?";
const nums = (t: string) => numbersIn(t).map((n) => n.s);
const pad = (a: string, op: Op, b: string): Pad => pickNum(pickOp(pickNum(EMPTY, val(readNum(a)!, a)), op), val(readNum(b)!, b));

test("câu mời tính cùng khớp với câu của máy nhận đề", async () => {
  const { noneLine } = await import("../lib/tutor/open.ts");
  assert.equal(noneLine(BUS), MATHS_STUCK);
});

test("đọc số trong đề", () => {
  assert.deepEqual(nums("Có 1 500 kg và 1.500 g."), ["1 500", "1 500"]);
  assert.deepEqual(nums("Dài 0,6 m, rộng 3/4 m, bằng 52,5% chiều cao."), ["0,6", "3/4", "52,5"]);
  assert.deepEqual(nums("Giá 20 nghìn đồng."), ["20"]);
  assert.deepEqual(nums("Lớp 4A có 32 bạn, sợi dây 8m."), ["32", "8"]);
  assert.deepEqual(nums(BUS), ["27", "9", "13"]);
  const t = "Có 12 bút.";
  assert.equal(t.slice(numbersIn(t)[0].start, numbersIn(t)[0].end), "12");
});

test("tô câu đang hỏi", () => {
  assert.deepEqual(questionSpans(BUS).map(([a, b]) => BUS.slice(a, b)), ["Hỏi trên xe có bao nhiêu người?"]);
  assert.equal(questionSpans("Mảnh đất dài 1.500 m. Tính chu vi.").length, 1);
});

test("chọn số, phép, số rồi kiểm; kết quả thành số mới", () => {
  let p = pad("27", "−", "9");
  assert.equal(expression(p), "27 − 9");
  assert.equal(judge(p, "17"), null);
  const l = judge(p, "18")!;
  assert.equal(lineText(l), "27 − 9 = 18");
  p = accept(p, l);
  const next = pickNum(pickOp(pickNum(p, l.result), "+"), val(q(13)));
  assert.equal(judge(next, "31")!.written, "31");
});

test("chia không hết: nhận thương kèm số dư, phân số; chia hết thì không đòi số dư", () => {
  const p = pad("23", ":", "3");
  assert.ok(canRemain(p));
  assert.equal(judge(p, "7 dư 2")!.written, "7 dư 2");
  assert.equal(judge(p, "7 dư 1"), null);
  assert.equal(judge(p, "23/3")!.written, "23/3");
  assert.equal(judge(p, "7"), null);
  assert.equal(judge(pad("7", ":", "2"), "3,5")!.written, "3,5");
});

test("số thập phân tính chính xác; phép không làm được thì nói", () => {
  assert.equal(judge(pad("0,1", "+", "0,2"), "0,3")!.written, "0,3");
  assert.match(blocked(pad("3", "−", "5"))!, /không trừ được/);
  assert.match(blocked(pad("3", ":", "0"))!, /không chia được/i);
});

test("xóa: dở dang trước, rồi mới tới dòng cuối", () => {
  const p = accept(EMPTY, judge(pad("2", "+", "3"), "5")!);
  assert.equal(removeLast(pickNum(p, val(q(5)))).lines.length, 1);
  assert.equal(removeLast(p).lines.length, 0);
});

test("chốt đáp số: đọc lại câu hỏi, không bao giờ nói đúng rồi hay đáp số đúng", () => {
  assert.deepEqual(finish(BUS, EMPTY), []);
  for (const wrongWay of [pad("27", "+", "9"), pad("27", "−", "9")]) {
    const lines = finish(BUS, accept(EMPTY, judge(wrongWay, wrongWay.op === "+" ? "36" : "18")!));
    assert.match(lines[0], /bao nhiêu người/);
    assert.match(lines.at(-1)!, /chưa chắc/);
    assert.doesNotMatch(lines.join(" "), /đúng rồi|đáp số đúng|giỏi|chính xác/i);
  }
});
