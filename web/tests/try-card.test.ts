// "Thử số khác": đề mới cùng dạng, số mới, giải lại được.
import { test } from "node:test";
import assert from "node:assert/strict";
import { openText } from "../lib/tutor/open.ts";
import { finalAsk, picture, shown, similar } from "../lib/tutor/similar.ts";

const FORMS = [
  "có 24 cái kẹo chia đều cho 6 bạn mỗi bạn được mấy cái", "7 nhân 8", "36 chia 4", "1/2 + 1/3", "1/2 x 3/4", "125 + 378", "456 - 198", "34 x 6",
  "lan có 12 cái kẹo cho nam 5 cái hỏi lan còn mấy cái", "an có 15 viên bi bình cho thêm 8 viên hỏi an có tất cả bao nhiêu viên",
  "mỗi hộp có 6 bút 4 hộp có bao nhiêu bút", "hình chữ nhật dài 8cm rộng 5cm tính chu vi", "tính diện tích hình vuông cạnh 6 cm",
];

test("mỗi dạng sinh được đề mới cùng dạng, đáp số khác, có hình", () => {
  for (const text of FORMS) {
    const r = openText(text);
    assert.equal(r?.kind, "lesson", text);
    if (r?.kind !== "lesson") continue;
    for (let i = 0; i < 25; i++) {
      const made = similar(r.lesson);
      assert.ok(made, text);
      assert.equal(made.kind, r.lesson.kind, made.problem);
      assert.notEqual(made.problem, r.lesson.problem);
      assert.ok(finalAsk(made)!.value.n > 0, made.problem);
      assert.ok(picture(made), made.problem);
    }
  }
});

test("đề mới khó ngang đề cũ: giữ số chữ số, đề cũ có nhớ thì đề mới cũng có", () => {
  const carried = (text: string, take: boolean) => {
    const [a, b] = text.match(/\d+/g)!.map(Number);
    let n = 0;
    for (let x = a, y = b, c = 0; x > 0 || y > 0; x = Math.floor(x / 10), y = Math.floor(y / 10)) { c = (take ? (x % 10) - (y % 10) - c < 0 : (x % 10) + (y % 10) + c > 9) ? 1 : 0; n += c; }
    return n;
  };
  for (const [text, take] of [["8206 - 3068", true], ["4578 + 2746", false]] as const) {
    const r = openText(text);
    assert.equal(r?.kind, "lesson");
    if (r?.kind !== "lesson") continue;
    for (let i = 0; i < 40; i++) {
      const made: { problem: string } = similar(r.lesson)!;
      assert.deepEqual(made.problem.match(/\d+/g)!.map((x) => x.length), [4, 4], made.problem);
      assert.ok(carried(made.problem, take) >= 2, made.problem);
    }
  }
});

test("đề hiện ra có dấu đàng hoàng, không chép chữ không dấu của bé, không chồng lời mời", () => {
  assert.equal(shown("1/5 + 1/2 bang may"), "1/5 + 1/2 = ?");
  assert.equal(shown("Đố con bài tương tự: Đố con bài tương tự: 24 : 6"), "24 : 6 = ?");
  assert.equal(shown("lan co 12 cai keo cho nam 5 cai hoi lan con may cai"), "Lan có 12 cái kẹo, cho nam 5 cái. Hỏi lan còn mấy cái?");
  assert.equal(shown("hinh chu nhat dai 8cm rong 5cm tinh chu vi"), null);
  const r = openText("hinh chu nhat dai 8cm rong 5cm tinh chu vi");
  if (r?.kind === "lesson") assert.match(similar(r.lesson)!.problem, /hình chữ nhật/i);
});
