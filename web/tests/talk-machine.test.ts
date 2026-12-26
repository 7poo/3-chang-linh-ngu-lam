// Màn nói chuyện với Lạc (docs/40): máy trạng thái thuần.
import { test } from "node:test";
import assert from "node:assert/strict";
import { hearsChoice, hearsNumber, start, talk, wantsMic, WHY, yesNo, type Ev, type Talk } from "../components/voice/machine.ts";

const run = (s: Talk, ...events: (Ev | ((s: Talk) => Ev))[]) => events.reduce((x, e) => talk(x, typeof e === "function" ? e(x) : e), s);
const heard = (text: string) => (s: Talk): Ev => ({ type: "heard", turn: s.turn, text });
const silence = (s: Talk): Ev => ({ type: "silence", turn: s.turn });
const work = (busy: boolean, speaking: boolean): Ev => ({ type: "work", busy, speaking });

test("một lần bấm đi trọn ba lượt: nghe, nghĩ, nói, nghe lại", () => {
  let s = start();
  for (let i = 0; i < 3; i++) {
    assert.equal(s.phase, "listening");
    s = run(s, heard(`câu ${i}`));
    assert.equal(s.phase, "thinking");
    assert.equal(run(s, work(false, false)).phase, "thinking"); // chưa bắt đầu thì chưa phải xong
    s = run(s, work(true, false), work(true, true));
    assert.equal(s.phase, "speaking");
    assert.equal(wantsMic(s), false);
    s = run(s, work(false, false));
  }
  assert.equal(s.phase, "listening");
});

test("trả lời chưa xong mà hàng đọc đã hết thì quay lại nghĩ, xong mới nghe", () => {
  const s = run(start(), heard("vì sao mưa"), work(true, false), work(true, true), work(true, false));
  assert.equal(s.phase, "thinking");
  assert.equal(run(s, work(false, false)).phase, "listening");
});

test("hai lần không nghe thấy gì thì nghỉ; bấm mic thì nghe lại", () => {
  const once = run(start(), silence);
  assert.equal(once.phase, "listening");
  const twice = run(once, silence);
  assert.equal(twice.phase, "resting");
  assert.equal(wantsMic(twice), false);
  assert.equal(run(twice, work(false, true)).phase, "resting"); // "Nhắc lại" lúc nghỉ không tự mở mic
  assert.deepEqual([run(twice, { type: "listen" }).phase, run(twice, { type: "listen" }).misses], ["listening", 0]);
});

test("kết quả của lượt cũ về muộn thì bỏ; ngắt lời là nghe ngay", () => {
  const s = start(), cut = run(run(s, heard("a"), work(false, true)), { type: "listen" });
  assert.equal(cut.phase, "listening");
  assert.equal(talk(cut, { type: "heard", turn: s.turn, text: "tiếng cũ" }), cut);
  assert.equal(talk(cut, { type: "silence", turn: s.turn }), cut);
});

test("đang nói thì mọi thứ mic đưa về đều bỏ", () => {
  const s = run(start(), heard("a"), work(false, true));
  assert.equal(run(s, heard("Lạc tự nghe mình")), s);
});

test("đáp số phải xác nhận: đọc câu hỏi (mic tắt), rồi nghe đúng hay không", () => {
  let s = run(start(), heard("chín"), { type: "confirm", value: "9" });
  assert.deepEqual([s.phase, s.value, s.mic, wantsMic(s)], ["confirm", "9", "wait", false]);
  assert.equal(run(s, work(false, true)).phase, "confirm"); // đang đọc câu hỏi lại
  s = run(s, (x) => ({ type: "asked", turn: x.turn }));
  assert.equal(wantsMic(s), true);
  assert.equal(run(s, { type: "yes" }).phase, "thinking");
  assert.equal(run(s, { type: "no" }).phase, "listening");
  const quiet = run(s, silence, silence);
  assert.deepEqual([quiet.phase, quiet.mic, wantsMic(quiet)], ["confirm", "off", false]);
});

test("không nghe được thì nói vì sao; mạng hỏng thì nghỉ; đợi mãi thì nghe lại", () => {
  const s = start();
  assert.deepEqual([talk(s, { type: "fail", turn: s.turn, why: "denied" }).phase, talk(s, { type: "fail", turn: s.turn, why: "denied" }).why], ["cant", "denied"]);
  assert.equal(talk(s, { type: "fail", turn: s.turn, why: "network" }).phase, "resting");
  const thinking = run(s, heard("a"));
  assert.equal(talk(thinking, { type: "idle", turn: thinking.turn }).phase, "listening");
  for (const why of Object.values(WHY)) assert.ok(why.child.includes("gõ") && why.parent.startsWith("Ba mẹ:"));
});

test("đúng và không", () => {
  for (const t of ["đúng", "Đúng rồi ạ.", "ừ", "vâng", "dạ đúng"]) assert.equal(yesNo(t), true, t);
  for (const t of ["không", "không phải", "sai rồi", "chưa đúng", "con không"]) assert.equal(yesNo(t), false, t);
  for (const t of ["chín", "con không biết", "đúng là khó quá"]) assert.equal(yesNo(t), null, t);
});

test("đáp số và lựa chọn nghe được", () => {
  assert.deepEqual(["chín", "bằng 9 ạ", "con nghĩ là chín", "ba phần bốn", "1.5", "hai mươi tư"].map(hearsNumber), ["9", "9", "9", "3/4", "1,5", "24"]);
  assert.equal(hearsNumber("ba mươi sáu chia bốn là gì"), null);
  assert.deepEqual(["hay mười bốn", "hai mười bốn", "con nghĩ là hai mươi bốn"].map(hearsNumber), ["24", "24", "24"]);
  const ways = [{ label: "Cộng hai số lại" }, { label: "Nhân lần lượt từ hàng phải sang" }];
  assert.equal(hearsChoice("nhìn lần lượt từ hàng phải sáng", ways)?.label, ways[1].label);
  assert.equal(hearsChoice("vì sao phải cộng", ways), null);
  const options = [{ label: "Lớn hơn" }, { label: "Bé hơn" }, { label: "Bằng nhau" }];
  assert.equal(hearsChoice("con chọn bé hơn", options)?.label, "Bé hơn");
  assert.equal(hearsChoice("lớn hơn hay bé hơn", options), null);
});
