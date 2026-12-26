import { test } from "node:test";
import assert from "node:assert/strict";
import { openText } from "../lib/tutor/open.ts";
import { answerOf, tell } from "../lib/tutor/tell.ts";

const lesson = (problem: string) => (openText(problem) as { lesson: import("../lib/tutor/contract.ts").Lesson }).lesson;
const all = (problem: string) => tell(lesson(problem)).lines.join(" ");

const FORMS: [string, string | null][] = [
  ["8206 - 3068", "5138"], ["4578 + 2746", "7324"], ["245 x 37", "9065"], ["936 : 4", "234"], ["847 : 23", "36"],
  ["7 + 8", "15"], ["36 : 4", "9"], ["1/2 + 1/3", "5/6"], ["2/3 : 1/6", null], ["12 + 4 x 5", "32"], ["x + 25 = 80", "55"],
  ["25% của 200", "50"], ["Có 24 cái kẹo chia đều cho 6 bạn. Mỗi bạn được mấy cái?", null],
  ["Lan có 12 cái kẹo, cho Nam 5 cái. Hỏi Lan còn mấy cái?", "7"], ["Trung bình cộng của 12, 15, 18 là bao nhiêu?", null],
  ["Mẹ mua 3 quyển vở, mỗi quyển 8000 đồng. Mẹ đưa 50000 đồng. Hỏi được trả lại bao nhiêu tiền?", "26000"],
  ["hình chữ nhật dài 8cm rộng 5cm tính chu vi", "26"], ["đổi 3m 5cm ra cm", "305"], ["Một ô tô đi 120 km trong 2 giờ. Tính vận tốc.", "60"],
  ["Tổng hai số là 60, số lớn gấp 3 lần số bé. Tìm hai số.", "45"], ["Tổng hai số là 50, hiệu là 10. Tìm hai số đó.", "30"],
];

test("lời do mã dựng: 2–3 câu trọn ý, không còn chỗ trống, không lộ đáp số", () => {
  for (const [problem, answer] of FORMS) {
    const { lines, chips } = tell(lesson(problem));
    assert.ok(lines.length >= 2 && lines.length <= 3, problem);
    for (const line of lines) assert.match(line, /^[^{}]+[.?!”]$/, `${problem}: ${line}`);
    if (answer) assert.ok(!new RegExp(`(?<![\\d/,])${answer}(?![\\d/,])`).test(lines.join(" ").replace(/(?<=\d) (?=\d{3})/g, "")), `${problem}: ${lines.join(" ")}`);
    assert.equal(chips.length, 2);
    for (const chip of chips) assert.doesNotMatch(chip, /\d/);
  }
});

test("trừ và cộng có nhớ: bước mẫu là hàng có nhớ và nói rõ phần đã mượn", () => {
  assert.match(all("8206 - 3068"), /mượn 1 chục rồi tính 16 − 8 = 8.*bớt thêm 1 đã mượn/);
  assert.match(all("8000 - 1234"), /bớt thêm 1 đã mượn/);
  assert.match(all("4578 + 2746"), /nhớ 1 sang hàng chục/);
});

test("đề hỏi hơn một ý thì đáp số đủ cả hai", () => {
  const cases: [string, string][] = [
    ["Một hình chữ nhật dài 12 cm, rộng 5 cm. Tính chu vi và diện tích.", "Chu vi 34 cm, diện tích 60 cm²"],
    ["Tổng hai số là 60, số lớn gấp 3 lần số bé. Tìm hai số.", "Số bé 15, số lớn 45"],
    ["Hiệu hai số là 24, số lớn gấp 4 lần số bé. Tìm hai số đó.", "Số bé 8, số lớn 32"],
    ["Tổng hai số là 50, hiệu là 10. Tìm hai số đó.", "Số bé 20, số lớn 30"],
    ["Có 25 cái kẹo chia đều cho 4 bạn. Hỏi mỗi bạn được mấy cái và còn thừa mấy cái?", "6 cái kẹo, dư 1 cái kẹo"],
    ["17 : 5", "3, dư 2"],
  ];
  for (const [problem, answer] of cases) assert.equal(answerOf(lesson(problem)), answer, problem);
  assert.equal(answerOf(lesson("8206 - 3068")), null);
});

test("mọi chip hỏi nối do mã soạn đều đi vào đường hỏi nối, với mọi dạng bài", async () => {
  const { earlierSum } = await import("../server/lac/follow.ts");
  const { FOLLOW_CHIPS } = await import("../lib/tutor/tell.ts");
  const more = ["34 x 6", "3/4 - 1/4", "1/2 x 3/4", "làm tròn số 4567 đến hàng trăm", "so sánh 4567 và 4657", "Từ 8 giờ 15 phút đến 9 giờ là bao nhiêu phút?", "tính diện tích hình vuông cạnh 6 cm",
    "tính diện tích hình tam giác đáy 8cm chiều cao 5cm", "Mỗi hộp có 6 bút. Có 4 hộp. Hỏi có tất cả bao nhiêu bút?", "17 : 5", "135 phút bằng mấy giờ mấy phút"];
  for (const problem of [...FORMS.map((f) => f[0]), ...more]) {
    const history = [{ who: "con" as const, text: problem }];
    for (const chip of tell(lesson(problem)).chips) {
      assert.ok(FOLLOW_CHIPS.includes(chip), chip);
      assert.ok(earlierSum(chip, history), `${problem} | ${chip}`);
    }
  }
});
