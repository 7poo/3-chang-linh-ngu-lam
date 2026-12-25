// Bộ giải số và lời văn (docs/36): đề số bất kỳ phải ra đúng đáp số viết tay, đề mập mờ phải bỏ hoặc hỏi lại.
import test from "node:test";
import assert from "node:assert/strict";
import { solvers as calcSolvers, samples as calcSamples } from "../lib/tutor/solvers/calc.ts";
import { solvers as wordSolvers, samples as wordSamples } from "../lib/tutor/solvers/words.ts";
import { checkLesson, values } from "../lib/tutor/check.ts";
import type { Lesson, SolveResult } from "../lib/tutor/contract.ts";
import { eq, fmt, parseQ } from "../lib/tutor/num.ts";

const all = [...calcSolvers, ...wordSolvers];
const run = (t: string): SolveResult => { for (const s of all) { const r = s.solve(t); if (r) return r; } return null; };

/** Đáp án của câu hỏi cuối: số (chuỗi) hoặc mã lựa chọn. */
function finalOf(l: Lesson): string {
  const a = l.steps.filter((s) => s.ask).at(-1)!.ask!;
  if (a.kind === "number") { const v = values(l).get(a.answer)!; return fmt(v, l.nums.find((n) => n.id === a.answer)?.as).replace(/ /g, ""); }
  return a.kind === "choice" ? a.answer : a.answer.join(",");
}
const numbersAsked = (l: Lesson) => l.steps.flatMap((s) => (s.ask?.kind === "number" ? [fmt(values(l).get(s.ask.answer)!).replace(/ /g, "")] : []));

function lessonOf(text: string): Lesson {
  const r = run(text);
  assert.ok(r && "lesson" in r, `không giải được: ${text} -> ${JSON.stringify(r)}`);
  assert.deepEqual(checkLesson(r.lesson), [], text);
  assert.ok(r.lesson.steps.length >= 2 && r.lesson.steps.length <= 7, `số bước ${r.lesson.steps.length}: ${text}`);
  return r.lesson;
}
const same = (got: string, want: string) => { const a = parseQ(got), b = parseQ(want); return a && b ? eq(a, b) : got === want; };

// [đề, đáp án cuối viết tay]
const CASES: [string, string][] = [
  // cộng trừ đặt tính
  ["347 + 285", "632"], ["1 000 - 268", "732"], ["456 + 327", "783"], ["đặt tính rồi tính 508 + 397", "905"], ["1234 + 5678", "6912"], ["9000 - 1", "8999"],
  ["40 000 - 12 345", "27655"], ["Tính: 652 - 418 = ?", "234"], ["3,5 + 2,75", "6,25"], ["10 - 3,4", "6,6"], ["99 + 99", "198"], ["72 - 39", "33"],
  // nhân chia
  ["46 x 7", "322"], ["125 × 34", "4250"], ["2 415 x 3", "7245"], ["12,5 × 4", "50"], ["3,25 x 1,5", "4,875"], ["209 × 48", "10032"],
  ["736 : 23", "32"], ["7,2 : 3", "2,4"], ["1 575 : 5", "315"], ["100 : 4", "25"], ["9 : 2,5 ", ""], ["85 : 4", "1"], ["47 : 5", "2"], ["12,6 : 6", "2,1"],
  // số nhỏ
  ["8 + 7", "15"], ["15 - 8", "7"], ["7 x 8", "56"], ["56 : 8", "7"], ["9 + 6 = ?", "15"], ["3 × 4 bằng bao nhiêu", "12"],
  // thứ tự phép tính
  ["12 + 8 × 5", "52"], ["100 - (20 + 30) : 5", "90"], ["(15 + 25) × 3", "120"], ["120 : 4 - 5 × 2", "20"], ["7 + 9 - 4", "12"], ["2,5 × 4 + 1,5", "11,5"],
  // tìm x
  ["x + 15 = 40", "25"], ["15 + x = 42", "27"], ["x - 27 = 35", "62"], ["90 - x = 36", "54"], ["x × 6 = 54", "9"], ["8 x x = 96", "12"],
  ["72 : x = 8", "9"], ["x : 7 = 12", "84"], ["Tìm x: x + 2,5 = 7", "4,5"], ["Tìm y biết y × 4 = 100", "25"],
  // phân số
  ["1/2 + 1/3", "5/6"], ["2/7 + 3/7", "5/7"], ["5/6 - 1/4", "7/12"], ["3/4 - 1/4", "1/2"], ["2/3 x 4/5", "8/15"], ["2/3 : 4/5", "5/6"],
  ["so sánh 3/4 và 5/6", "be"], ["so sánh 5/8 và 3/8", "lon"], ["Rút gọn 12/18", "2/3"], ["rút gọn phân số 45/60", "3/4"], ["3/4 của 20", "15"], ["2/5 của 100", "40"],
  // làm tròn, so sánh, phần trăm
  ["Làm tròn 3 467 đến hàng trăm", "3500"], ["Làm tròn 3 467 đến hàng chục", "3470"], ["làm tròn 3,456 đến phần mười", "3,5"], ["làm tròn 12 499 đến hàng nghìn", "12000"],
  ["so sánh 345 và 354", "be"], ["3 456 ... 3 465", "be"], ["so sánh 1000 và 999", "lon"], ["15% của 240", "36"], ["25 % của 80", "20"], ["12 là bao nhiêu phần trăm của 48", "25"],
  // hơn kém, gấp, giảm
  ["Lan có 12 cái kẹo, Mai có nhiều hơn Lan 5 cái kẹo. Hỏi Mai có bao nhiêu cái kẹo?", "17"],
  ["Lan có 12 bút, nhiều hơn Mai 5 bút. Mai có mấy bút?", "7"],
  ["An có 20 viên bi, Bình có ít hơn An 6 viên bi. Hỏi Bình có bao nhiêu viên bi?", "14"],
  ["An có 20 viên bi, ít hơn Bình 6 viên bi. Hỏi Bình có bao nhiêu viên bi?", "26"],
  ["Lan co 15 cai keo, Mai co nhieu hon Lan 8 cai keo. Hoi Mai co bao nhieu cai keo?", "23"],
  ["Lan co 15 cai keo, nhieu hon Mai 8 cai keo. Hoi Mai co bao nhieu cai keo?", "7"],
  ["Lan có 6 quyển vở, Mai có số vở gấp 3 lần Lan. Hỏi Mai có bao nhiêu quyển vở?", "18"],
  ["Lan có 24 quyển vở, gấp 3 lần Mai. Hỏi Mai có bao nhiêu quyển vở?", "8"],
  ["Thùng thứ nhất có 45 lít dầu, thùng thứ hai có ít hơn thùng thứ nhất 18 lít dầu. Hỏi thùng thứ hai có bao nhiêu lít dầu?", "27"],
  ["Lớp 4A trồng được 120 cây, lớp 4B trồng được nhiều hơn lớp 4A 35 cây. Hỏi lớp 4B trồng được bao nhiêu cây?", "155"],
  ["Lan có 12 cái kẹo, Mai có nhiều hơn Lan 5 cái kẹo. Hỏi cả hai bạn có bao nhiêu cái kẹo?", "29"],
  ["Nam có 30 viên bi, Việt có ít hơn Nam 8 viên bi. Hỏi cả hai bạn có tất cả bao nhiêu viên bi?", "52"],
  ["Hoa gấp được 8 cái thuyền, Hồng gấp được số thuyền gấp 4 lần Hoa. Hỏi cả hai bạn gấp được bao nhiêu cái thuyền?", "40"],
  ["Mai có 9 nhãn vở, Lan có nhiều hơn Mai 4 nhãn vở. Hỏi Lan có bao nhiêu nhãn vở?", "13"],
  ["Con ngỗng cân nặng 9 kg, con gà ít hơn con ngỗng 6 kg. Hỏi con gà cân nặng bao nhiêu kg?", "3"],
  ["Buổi sáng bán được 35 kg gạo, buổi chiều bán được 40 kg gạo. Hỏi cả hai buổi bán được bao nhiêu kg gạo?", "75"],
  ["Ngày đầu đọc 25 trang, ngày sau đọc 30 trang. Hỏi cả hai ngày đọc bao nhiêu trang?", "55"],
  ["An có 18 quả bóng, Bình có 25 quả bóng. Hỏi Bình nhiều hơn An bao nhiêu quả bóng?", "7"],
  ["Anh có 24 cái tem, em có 6 cái tem. Hỏi anh gấp mấy lần em?", "4"],
  ["Lan có 40 cái kẹo, số kẹo của Mai bằng 1/4 số kẹo của Lan. Hỏi Mai có bao nhiêu cái kẹo?", "10"],
  ["Tuổi con kém tuổi mẹ 24 tuổi, con 8 tuổi. Hỏi mẹ bao nhiêu tuổi?", "32"],
  ["An có 5 viên bi, Bình gấp 3 lần An, Chi gấp 2 lần Bình. Hỏi cả ba bạn có bao nhiêu viên bi?", "50"],
  ["Có 36 học sinh xếp đều thành 4 hàng. Hỏi mỗi hàng có bao nhiêu học sinh?", "9"],
  ["Có 12 quả cam và 5 quả táo. Hỏi có tất cả bao nhiêu quả?", "17"],
  // thêm bớt
  ["Trong rổ có 24 quả cam, mẹ lấy ra 9 quả. Hỏi trong rổ còn lại bao nhiêu quả?", "15"],
  ["Lan có 15 cái kẹo, Lan cho bạn 6 cái kẹo. Hỏi Lan còn lại bao nhiêu cái kẹo?", "9"],
  ["Trên cành có 15 con chim, 6 con bay đi. Hỏi trên cành còn lại bao nhiêu con chim?", "9"],
  ["Cửa hàng có 250 kg gạo, buổi sáng bán 75 kg, buổi chiều bán 90 kg. Hỏi cửa hàng còn lại bao nhiêu kg gạo?", "85"],
  ["Trên xe có 30 người, xuống 8 người, lên 5 người. Hỏi trên xe bây giờ có bao nhiêu người?", "27"],
  ["Mai có 25 nhãn vở, mẹ cho thêm 14 nhãn vở. Hỏi Mai có tất cả bao nhiêu nhãn vở?", "39"],
  ["Bố có 200 000 đồng, bố đã tiêu 75 000 đồng. Hỏi bố còn lại bao nhiêu đồng?", "125000"],
  ["Lan co 30 cai but, Lan cho Mai 12 cai but. Hoi Lan con lai bao nhieu cai but?", "18"],
  ["Lan cho bạn 6 cái kẹo, còn lại 9 cái kẹo. Hỏi lúc đầu Lan có bao nhiêu cái kẹo?", "15"],
  ["Lan có 12 cái kẹo, Mai có số kẹo gấp đôi Lan. Mai có mấy cái kẹo?", "24"],
  // nhóm bằng nhau
  ["Mỗi hộp có 6 cái bút. Có 4 hộp như thế. Hỏi có tất cả bao nhiêu cái bút?", "24"],
  ["Có 5 túi, mỗi túi đựng 8 quả cam. Hỏi có tất cả bao nhiêu quả cam?", "40"],
  ["Mỗi bạn trồng 3 cây. Có 9 bạn. Hỏi trồng được bao nhiêu cây?", "27"],
  ["Có 3 hộp, mỗi hộp 8 cái bút, cho đi 5 cái bút. Hỏi còn lại bao nhiêu cái bút?", "19"],
  ["Mỗi hộp có 12 cái bánh, có 4 hộp và 5 cái bánh rời. Hỏi có tất cả bao nhiêu cái bánh?", "53"],
  ["Có 36 cái bút, xếp vào các hộp, mỗi hộp 6 cái bút. Hỏi được bao nhiêu hộp?", "6"],
  ["Có 50 quả trứng, mỗi khay đựng 8 quả. Hỏi cần ít nhất bao nhiêu khay?", "7"],
  ["Có 50 quả trứng, mỗi khay đựng 8 quả. Hỏi đựng được nhiều nhất bao nhiêu khay?", "6"],
  ["Có 50 quả trứng, mỗi khay đựng 8 quả. Hỏi được mấy khay và còn thừa mấy quả?", "2"],
  ["Chia đều 24 cái kẹo cho 4 bạn. Hỏi mỗi bạn được mấy cái kẹo?", "6"],
  ["Cô có 45 quyển vở chia đều cho 9 bạn. Hỏi mỗi bạn được bao nhiêu quyển vở?", "5"],
  ["Có 40 cái kẹo, cho đi 4 cái kẹo, còn lại chia đều cho 6 bạn. Hỏi mỗi bạn được mấy cái kẹo?", "6"],
  ["Có 29 cái kẹo, chia đều cho 4 bạn. Hỏi mỗi bạn được mấy cái và còn thừa mấy cái?", "1"],
  // rút về đơn vị
  ["5 hộp có 40 cái bút. Hỏi 3 hộp như thế có bao nhiêu cái bút?", "24"],
  ["7 bao có 210 kg gạo. Hỏi 4 bao như thế có bao nhiêu kg gạo?", "120"],
  ["Mua 5 quyển vở hết 40 000 đồng. Hỏi mua 3 quyển vở như thế hết bao nhiêu tiền?", "24000"],
  ["4 túi đựng 36 quả cam. Hỏi 45 quả cam thì đựng trong mấy túi như thế?", "5"],
  // tổng hiệu, tổng tỉ, hiệu tỉ
  ["Tổng hai số là 70, hiệu hai số là 16. Tìm số lớn.", "43"],
  ["Tổng hai số là 70, hiệu hai số là 16. Tìm số bé.", "27"],
  ["Hai lớp trồng được tất cả 600 cây, lớp 4A trồng nhiều hơn lớp 4B 50 cây. Hỏi mỗi lớp trồng được bao nhiêu cây?", "325"],
  ["Tổng hai số là 45. Số bé bằng 2/3 số lớn. Tìm số lớn.", "27"],
  ["Lan và Mai có 36 cái kẹo, Lan có số kẹo gấp 3 lần Mai. Hỏi mỗi bạn có bao nhiêu cái kẹo?", "27"],
  ["Tổng hai số là 96, số lớn gấp 5 lần số bé. Tìm số bé.", "16"],
  ["Hiệu hai số là 24, số lớn gấp 3 lần số bé. Tìm số lớn.", "36"],
  ["Mẹ hơn con 24 tuổi. Tuổi mẹ gấp 4 lần tuổi con. Hỏi con bao nhiêu tuổi?", "8"],
  ["Mẹ hơn con 24 tuổi. Tuổi mẹ gấp 4 lần tuổi con. Hỏi mẹ bao nhiêu tuổi?", "32"],
  ["Tỉ số của hai số là 3/5, tổng hai số là 64. Tìm hai số đó.", "40"],
  ["Hiệu hai số là 15. Tỉ số của hai số là 2/5. Tìm số bé.", "10"],
  // trung bình, phần trăm, phân số lời văn
  ["Trung bình cộng của 12, 15 và 21 là bao nhiêu?", "16"],
  ["Tìm trung bình cộng của 10, 20, 30 và 40", "25"],
  ["Lớp 4A trồng 25 cây, lớp 4B trồng 30 cây, lớp 4C trồng 35 cây. Hỏi trung bình mỗi lớp trồng được bao nhiêu cây?", "30"],
  ["Một cái áo giá 200 000 đồng, giảm giá 20%. Hỏi giá sau khi giảm là bao nhiêu?", "160000"],
  ["Một đôi giày giá 350 000 đồng, giảm 10%. Hỏi được giảm bao nhiêu tiền?", "35000"],
  ["Lớp có 40 học sinh, trong đó 25% là nữ. Hỏi lớp có bao nhiêu nữ?", "10"],
  ["Lớp có 40 bạn, trong đó có 10 bạn thích Toán. Hỏi số bạn thích Toán chiếm bao nhiêu phần trăm?", "25"],
  ["Cửa hàng có 24 quả cam, đã bán 3/4 số cam. Hỏi cửa hàng còn lại bao nhiêu quả cam?", "6"],
  ["Cửa hàng có 24 quả cam, đã bán 3/4 số cam. Hỏi cửa hàng đã bán bao nhiêu quả cam?", "18"],
  ["Một đàn gà có 36 con, bán đi 1/3 số gà. Hỏi còn lại bao nhiêu con gà?", "24"],
];

test("đề đúng: đáp số viết tay, bài qua cổng kiểm, có đề cùng dạng giải được", () => {
  const bad: string[] = [];
  let n = 0;
  for (const [text, want] of CASES) {
    if (!want) { assert.equal(run(text), null, text); continue; }
    n++;
    try {
      const l = lessonOf(text);
      if (!same(finalOf(l), want)) bad.push(`${text} => ${finalOf(l)} (muốn ${want}) [${l.kind}]`);
      if (l.twin) lessonOf(l.twin);
    } catch (e) { bad.push(`${text}: ${(e as Error).message.slice(0, 400)}`); }
  }
  assert.deepEqual(bad, []);
  assert.ok(n >= 120, `mới có ${n} đề`);
});

test("mẫu dùng cho phần khác: đúng loại, đúng đáp số, đề cùng dạng", () => {
  for (const s of [...calcSamples, ...wordSamples]) {
    const l = lessonOf(s.text);
    assert.equal(l.kind, s.kind, s.text);
    assert.ok(same(finalOf(l), s.answer) || numbersAsked(l).includes(s.answer), `${s.text}: ${finalOf(l)}`);
    assert.ok(l.twin, `không có đề cùng dạng: ${s.text}`);
    assert.equal(lessonOf(l.twin!).kind, s.kind);
  }
});

test("đề mập mờ, thiếu, thừa: không đoán", () => {
  // null hoặc hỏi lại
  const refuse = [
    "Lan có 12 bút, Mai có 5 bút.", "Lan có 12 bút, Mai có nhiều hơn 5 bút. Mai có mấy bút?",
    "Lan có 12 bút, nhiều hơn Mai 5 bút. Lan có mấy bút?", "Lan có 12 bút, nhiều hơn Mai 5 bút. Hoa có mấy bút?",
    "Lan có 3 bút, nhiều hơn Mai 5 bút. Mai có mấy bút?", "An có 4 viên bi, Bình có ít hơn An 9 viên bi. Bình có mấy viên bi?",
    "Lan có 12 cái kẹo, mẹ 35 tuổi, Mai có nhiều hơn Lan 5 cái kẹo. Mai có mấy cái kẹo?",
    "Lan có 12 cái kẹo, Mai có nhiều hơn Lan 5 cái kẹo.", "Lan có 12 cái kẹo, Mai có nhiều hơn Lan 5 cái kẹo. Mai có mấy cái kẹo? Cả hai có mấy cái kẹo?",
    "Lan có 12 bút, Mai có nhiều hơn Lan 5 quyển vở. Mai có mấy bút?", "Lan có 5 kg gạo, Mai có nhiều hơn Lan 200 g gạo. Mai có bao nhiêu kg gạo?",
    "Lan có mười hai cái kẹo, cho bạn ba cái. Còn lại mấy cái?", "Lan có 12 cái kẹo, cho bạn ba cái. Còn lại mấy cái?",
    "Trong rổ có 9 quả cam, mẹ lấy ra 24 quả. Hỏi trong rổ còn lại bao nhiêu quả?",
    "Lan có 15 cái kẹo, Mai cho bạn 6 cái kẹo. Hỏi Lan còn lại bao nhiêu cái kẹo?",
    "Lan có 15 cái kẹo, cho bạn 6 cái kẹo. Hỏi lúc đầu Lan có bao nhiêu cái kẹo?",
    "Lan có 15 cái kẹo. Hỏi Lan cần thêm bao nhiêu cái kẹo để đủ 20 cái?",
    "Có 3 hộp bút, mỗi hộp 8 cái. Hỏi có bao nhiêu hộp?", "Có 36 cái bút, mỗi hộp 6 cái, có 4 hộp. Hỏi được bao nhiêu hộp?",
    "Có 37 cái bút, mỗi hộp 6 cái bút. Hỏi được bao nhiêu hộp?", "Chia đều 25 cái kẹo cho 4 bạn. Mỗi bạn được mấy cái?",
    "Chia đều 3 cái kẹo cho 4 bạn. Mỗi bạn được mấy cái?", "5 hộp có 40 bút. Hỏi 3 bạn có bao nhiêu bút?", "3 hộp có 10 bút. Hỏi 6 hộp như thế có bao nhiêu bút?",
    "Tổng hai số là 45, hiệu hai số là 60. Tìm số lớn.", "Tổng hai số là 45, hiệu hai số là 8. Tìm số lớn.",
    "Hai lớp trồng được 600 cây, lớp 4A trồng nhiều hơn lớp 4B 50 cây. Hỏi lớp 4C trồng được bao nhiêu cây?",
    "Tổng hai số là 45, số lớn gấp 3 lần số bé. Tìm hai số.", "Số lớn gấp 3 lần số bé. Tìm số lớn.",
    "Mẹ hơn con 24 tuổi. Tuổi mẹ gấp 4 lần tuổi con. Hỏi bố bao nhiêu tuổi?",
    "Trung bình cộng của 3 số là 12. Tổng ba số là bao nhiêu?", "Lớp 4A trồng 25 cây, lớp 4B trồng 30 cây. Hỏi trung bình 3 lớp trồng bao nhiêu cây?",
    "Một cái áo giá 200 000 đồng, giảm giá 20%.", "Một cái áo giá 200 000 đồng, tăng giá 20%. Hỏi giá mới là bao nhiêu?",
    "Cửa hàng có 10 quả cam, đã bán 3/4 số cam. Hỏi còn lại bao nhiêu quả cam?", "Lớp có 30 học sinh, trong đó 25% là nữ. Hỏi lớp có bao nhiêu nữ?",
    "Lan đi 3 km hết 1 giờ. Hỏi Lan đi 9 km hết bao lâu?", "Hình chữ nhật dài 8 cm, rộng 5 cm. Tính chu vi.",
    "Lan có 12 cái kẹo, ăn một nửa. Còn lại mấy cái kẹo?",
    "Lan có 20 quả, giảm đi 5 thì còn mấy quả?", "Lan có 2,5 cái kẹo, cho đi 1 cái. Còn lại mấy cái?",
    "12 - 20", "5 : 0", "3 m + 5 cm", "1.5 + 2", "Tính 3 + ", "x + 50 = 40", "x + y = 10", "2x + 3 = 7", "-5 + 3", "1,000 + 2",
    "3 4 + 5", "Năm nay Lan 8 tuổi, mẹ 35 tuổi. Hỏi 5 năm nữa mẹ bao nhiêu tuổi?",
    "Lan có 12k, mua kẹo hết 5 000 đồng và bút. Hỏi còn bao nhiêu?", "Rút gọn 3/4", "1/0 + 1/2", "Làm tròn 45 đến hàng nghìn", "",
    "Lan có 12 bút, ăn 5 bút. Hỏi tất cả có bao nhiêu bút?", "Lan có 12 bút, Mai cho 5 bút. Hỏi cả hai có bao nhiêu bút?",
    "Lớp có 40 bạn, 10 bạn thích Toán. Hỏi có tất cả bao nhiêu bạn?", "Nhà An có 12 con gà, trong đó 5 con gà trống. Hỏi có tất cả bao nhiêu con gà?",
    "Lan có 15 cái kẹo, mẹ cho Mai 5 cái kẹo. Hỏi Lan còn lại mấy cái kẹo?", "Lan có 5 quả cam, mẹ mua 3 quả cam. Hỏi Lan có tất cả mấy quả cam?",
    "Lớp có 40 học sinh, trong đó 25% là nữ. Hỏi lớp có bao nhiêu nam?", "Lan co 12 cai but, Mai co nhieu hon 5 cai but. Hoi Mai co may cai but?",
    "Mỗi hộp có 6 cái bút. Có 4 hộp. Hỏi có bao nhiêu quyển vở?", "Mỗi hộp có 6 cái bút, có 4 hộp. Hỏi mỗi hộp có bao nhiêu cái bút?",
    "Số lớn hơn số bé 8. Tìm số lớn.",
  ];
  assert.ok(refuse.length >= 40);
  const bad = refuse.filter((t) => { const r = run(t); return r && "lesson" in r; }).map((t) => `${t} => ${finalOf((run(t) as { lesson: Lesson }).lesson)}`);
  assert.deepEqual(bad, []);
});

test("cách gõ khác nhau vẫn ra đúng", () => {
  const sure: [string, string][] = [
    ["Lan có 12k, Lan tiêu 5k. Hỏi Lan còn lại bao nhiêu đồng?", "7000"],
    ["Bạn Lan có 12 cái kẹo, bạn Mai có nhiều hơn bạn Lan 5 cái kẹo. Hỏi bạn Mai có bao nhiêu cái kẹo?", "17"],
    ["  Tính   46   x   7 = ?  ", "322"], ["46×7", "322"], ["1.000 - 268", "732"],
  ];
  for (const [t, want] of sure) assert.ok(same(finalOf(lessonOf(t)), want), t);
});

test("số ngẫu nhiên: đúng theo công thức", () => {
  let seed = 7;
  const rnd = (lo: number, hi: number) => { seed = (seed * 48271) % 2147483647; return lo + (seed % (hi - lo + 1)); };
  const kinds: [string, () => [string, number]][] = [
    ["cộng", () => { const a = rnd(21, 99999), b = rnd(21, 99999); return [`${a} + ${b}`, a + b]; }],
    ["trừ", () => { const a = rnd(500, 99999), b = rnd(21, 499); return [`${a} - ${b}`, a - b]; }],
    ["nhân", () => { const a = rnd(11, 999), b = rnd(2, 99); return [`${a} x ${b}`, a * b]; }],
    ["chia", () => { const b = rnd(2, 99), q = rnd(11, 999); return [`${b * q} : ${b}`, q]; }],
    ["chia dư", () => { const b = rnd(3, 9), q = rnd(11, 99), r = rnd(1, b - 1); return [`${b * q + r} : ${b}`, r]; }],
    ["thứ tự", () => { const a = rnd(1, 90), b = rnd(2, 9), c = rnd(2, 9); return [`${a} + ${b} × ${c}`, a + b * c]; }],
    ["tìm x", () => { const a = rnd(2, 12), x = rnd(2, 30); return [`x × ${a} = ${a * x}`, x]; }],
    ["nhiều hơn", () => { const a = rnd(5, 90), d = rnd(1, 40); return [`Lan có ${a} bút, Mai có nhiều hơn Lan ${d} bút. Hỏi Mai có bao nhiêu bút?`, a + d]; }],
    ["đảo nhiều hơn", () => { const d = rnd(1, 40), a = d + rnd(1, 60); return [`Lan có ${a} bút, nhiều hơn Mai ${d} bút. Mai có mấy bút?`, a - d]; }],
    ["đảo ít hơn", () => { const a = rnd(5, 90), d = rnd(1, 40); return [`Lan có ${a} bút, ít hơn Mai ${d} bút. Mai có mấy bút?`, a + d]; }],
    ["đảo gấp", () => { const k = rnd(2, 9), b = rnd(2, 20); return [`Lan có ${k * b} quả cam, gấp ${k} lần Mai. Hỏi Mai có bao nhiêu quả cam?`, b]; }],
    ["còn lại", () => { const a = rnd(20, 200), t = rnd(1, 19); return [`Cửa hàng có ${a} kg gạo, đã bán ${t} kg gạo. Hỏi cửa hàng còn lại bao nhiêu kg gạo?`, a - t]; }],
    ["nhóm", () => { const m = rnd(2, 30), g = rnd(2, 30); return [`Mỗi hộp có ${m} cái bút. Có ${g} hộp. Hỏi có tất cả bao nhiêu cái bút?`, m * g]; }],
    ["ít nhất", () => { const m = rnd(3, 9), n = rnd(2, 30), r = rnd(1, m - 1); return [`Có ${n * m + r} quả trứng, mỗi khay đựng ${m} quả. Hỏi cần ít nhất bao nhiêu khay?`, n + 1]; }],
    ["chia đều", () => { const k = rnd(2, 9), x = rnd(2, 30); return [`Chia đều ${k * x} cái kẹo cho ${k} bạn. Hỏi mỗi bạn được mấy cái kẹo?`, x]; }],
    ["rút về đơn vị", () => { const k = rnd(2, 9), one = rnd(2, 20), m = rnd(2, 9); return [`${k} hộp có ${k * one} cái bút. Hỏi ${m} hộp như thế có bao nhiêu cái bút?`, one * m]; }],
    ["tổng hiệu", () => { const be = rnd(5, 200), h = rnd(1, 100); return [`Tổng hai số là ${2 * be + h}, hiệu hai số là ${h}. Tìm số lớn.`, be + h]; }],
    ["tổng tỉ", () => { const k = rnd(2, 9), x = rnd(3, 50); return [`Tổng hai số là ${x * (k + 1)}, số lớn gấp ${k} lần số bé. Tìm số lớn.`, k * x]; }],
    ["hiệu tỉ", () => { const k = rnd(3, 9), x = rnd(3, 50); return [`Hiệu hai số là ${x * (k - 1)}, số lớn gấp ${k} lần số bé. Tìm số bé.`, x]; }],
    ["trung bình", () => { const a = rnd(10, 90), b = rnd(10, 90), c = 3 * rnd(70, 90) - a - b; return [`Trung bình cộng của ${a}, ${b} và ${c} là bao nhiêu?`, (a + b + c) / 3]; }],
    ["giảm giá", () => { const price = rnd(1, 90) * 1000, p = rnd(1, 9) * 10; return [`Một cái áo giá ${price} đồng, giảm giá ${p}%. Hỏi giá sau khi giảm là bao nhiêu?`, price - (price * p) / 100]; }],
    ["phân số", () => { const d = rnd(3, 8), x = rnd(2, 20); return [`Cửa hàng có ${d * x} quả cam, đã bán 2/${d} số cam. Hỏi cửa hàng còn lại bao nhiêu quả cam?`, d * x - 2 * x]; }],
  ];
  for (const [name, make] of kinds) {
    for (let i = 0; i < 25; i++) {
      const [text, want] = make();
      const r = run(text);
      assert.ok(r && "lesson" in r, `${name}: không giải được ${text} ${JSON.stringify(r)}`);
      assert.deepEqual(checkLesson(r.lesson), [], text);
      assert.ok(same(finalOf(r.lesson), String(want)), `${name}: ${text} => ${finalOf(r.lesson)} muốn ${want}`);
    }
  }
});

// ---- Vòng 2: lớp bài mới (mỗi lớp nhiều cách nói và bẫy gần giống) ---------------------------------------------------------

const MORE: { name: string; ok: [string, string][]; no: string[] }[] = [
  { name: "gấp lần rồi cộng", ok: [
    ["Sáng bán 45 kg gạo, chiều bán gấp 2 lần buổi sáng. Hỏi cả ngày bán bao nhiêu ki-lô-gam gạo?", "135"],
    ["Buổi sáng bán được 30 kg đường, buổi chiều bán được gấp 3 lần buổi sáng. Hỏi cả hai buổi bán được bao nhiêu kg đường?", "120"],
    ["Sáng bán 12 quyển vở, chiều bán gấp 4 lần sáng. Hỏi cả ngày bán bao nhiêu quyển vở?", "60"],
  ], no: ["Sáng bán 45 kg gạo, chiều bán gấp 2 lần hôm qua. Hỏi cả ngày bán bao nhiêu kg gạo?", "Sáng bán 45 kg gạo, chiều gấp 2 lần sáng. Hỏi cả tuần bán bao nhiêu kg đường?"] },
  { name: "xếp hàng", ok: [
    ["36 học sinh xếp hàng, mỗi hàng 4 bạn. Hỏi xếp được mấy hàng?", "9"],
    ["Có 45 bạn xếp thành các hàng, mỗi hàng 5 bạn. Hỏi có bao nhiêu hàng?", "9"],
    ["Có 32 em, mỗi hàng 8 em. Hỏi được mấy hàng?", "4"],
  ], no: ["36 học sinh xếp hàng, mỗi hàng 4 bạn. Hỏi mấy tổ?", "36 học sinh xếp hàng. Hỏi xếp được mấy hàng?"] },
  { name: "nhiều túi rồi bớt", ok: [
    ["Có 3 túi cam, mỗi túi 5 quả, mẹ biếu bà 4 quả. Hỏi còn lại bao nhiêu quả?", "11"],
    ["Có 4 hộp bánh, mỗi hộp 6 cái, đã ăn 7 cái. Hỏi còn lại bao nhiêu cái?", "17"],
    ["Mỗi rổ có 10 quả trứng, có 3 rổ, làm vỡ 2 quả. Hỏi còn lại bao nhiêu quả trứng?", "28"],
  ], no: ["Có 3 túi cam, mỗi túi 5 quả, mẹ biếu bà 40 quả. Hỏi còn lại bao nhiêu quả?", "Có 3 túi cam, mỗi túi 5 quả, biếu 4 quả táo. Hỏi còn lại bao nhiêu quả cam?"] },
  { name: "trung bình của danh sách", ok: [
    ["An được 8, 9, 10 điểm. Hỏi trung bình mỗi bài được mấy điểm?", "9"],
    ["Ba ngày An đọc 12, 15, 18 trang sách. Hỏi trung bình mỗi ngày An đọc được bao nhiêu trang?", "15"],
    ["Trung bình cộng của 8, 9 và 10 là bao nhiêu?", "9"],
  ], no: ["An được 8, 9, 10 điểm. Hỏi tổng kết được mấy điểm?", "An được 8, 9, 10 điểm. Hỏi trung bình 4 bài được mấy điểm?"] },
  { name: "nhiều chuyến", ok: [
    ["Một xe tải chở 4 chuyến, mỗi chuyến 1 250 kg. Hỏi xe chở được bao nhiêu ki-lô-gam?", "5000"],
    ["Xe chở được 3 chuyến, mỗi chuyến 2 000 kg gạo. Hỏi xe chở được tất cả bao nhiêu kg gạo?", "6000"],
    ["Có 6 chuyến xe, mỗi chuyến chở 40 người. Hỏi chở được tất cả bao nhiêu người?", "240"],
  ], no: ["Một xe tải chở 4 chuyến, mỗi chuyến 1 250 kg. Hỏi xe chở được bao nhiêu mét?", "Một xe tải chở 4 chuyến. Hỏi xe chở được bao nhiêu kg?"] },
  { name: "cho một phần rồi cho tiếp", ok: [
    ["Nam có 24 viên bi, cho Bình 1/4 số bi, rồi cho An 5 viên bi. Hỏi Nam còn lại bao nhiêu viên bi?", "13"],
    ["Có 30 quả cam, đã bán 2/5 số cam, sau đó bán 6 quả cam. Hỏi còn lại bao nhiêu quả cam?", "12"],
    ["Lan có 18 cái kẹo, cho em 1/3 số kẹo, rồi ăn 2 cái kẹo. Hỏi Lan còn lại mấy cái kẹo?", "10"],
  ], no: ["Nam có 24 viên bi, cho Bình 5 viên bi, rồi cho An 1/4 số bi còn lại. Hỏi Nam còn lại bao nhiêu viên bi?", "Nam có 24 viên bi, ăn 1/2 quả cam. Hỏi Nam còn lại bao nhiêu viên bi?"] },
  { name: "tìm số lúc đầu", ok: [
    ["Lúc đầu có một số quả trứng, mẹ dùng 5 quả thì còn 12 quả. Hỏi lúc đầu có bao nhiêu quả trứng?", "17"],
    ["Lan ăn 5 cái kẹo thì còn lại 12 cái kẹo. Hỏi lúc đầu Lan có bao nhiêu cái kẹo?", "17"],
    ["Sau khi bán 30 kg gạo, cửa hàng còn lại 45 kg gạo. Hỏi ban đầu cửa hàng có bao nhiêu kg gạo?", "75"],
  ], no: ["Lan ăn 5 cái kẹo. Hỏi lúc đầu Lan có bao nhiêu cái kẹo?", "Lan ăn 5 cái kẹo thì còn lại 12 cái bánh. Hỏi lúc đầu Lan có bao nhiêu cái kẹo?"] },
  { name: "bớt rồi thêm", ok: [
    ["An có 15 nhãn vở, cho bạn 6 nhãn vở, được mẹ cho thêm 10 nhãn vở. Hỏi An có bao nhiêu nhãn vở?", "19"],
    ["Có 40 con vịt, bán đi 15 con, mua thêm 8 con. Hỏi có tất cả bao nhiêu con vịt?", "33"],
    ["Trên xe có 25 người, xuống 7 người, lên 4 người. Hỏi trên xe có bao nhiêu người?", "22"],
  ], no: ["An có 15 nhãn vở, cho bạn 16 nhãn vở, được mẹ cho thêm 10 nhãn vở. Hỏi An có bao nhiêu nhãn vở?", "An có 15 nhãn vở, cho bạn 6 nhãn vở, Bình được thêm 10 nhãn vở. Hỏi Bình có bao nhiêu nhãn vở?"] },
  { name: "số chân", ok: [
    ["Có 3 con gà và 2 con chó. Hỏi có tất cả mấy cái chân?", "14"],
    ["Trong sân có 5 con vịt và 4 con mèo. Hỏi có tất cả bao nhiêu chân?", "26"],
    ["Nhà Nam nuôi 6 con bò. Hỏi đàn bò có bao nhiêu chân?", "24"],
  ], no: ["Có 3 con gà và 2 con cua. Hỏi có tất cả mấy cái chân?", "Có 3 con gà và 2 con chó. Hỏi có tất cả mấy cái tai?"] },
  { name: "tuổi sau vài năm", ok: [
    ["Bố 40 tuổi, con 10 tuổi. Hỏi 5 năm nữa tuổi bố gấp mấy lần tuổi con?", "3"],
    ["Mẹ 36 tuổi, Lan 8 tuổi. Hỏi sau 4 năm nữa tổng số tuổi của mẹ và Lan là bao nhiêu?", "52"],
    ["Năm nay mẹ 35 tuổi. Hỏi 5 năm nữa mẹ bao nhiêu tuổi?", "40"],
  ], no: ["Bố 40 tuổi, con 10 tuổi. Hỏi 7 năm nữa tuổi bố gấp mấy lần tuổi con?", "Bố 40 tuổi, con 10 tuổi. Hỏi 5 năm nữa ông bao nhiêu tuổi?"] },
  { name: "tỉ lệ nghịch", ok: [
    ["12 người làm xong một công việc trong 6 ngày. Hỏi 8 người làm xong công việc đó trong mấy ngày?", "9"],
    ["6 công nhân đắp xong đoạn đường trong 10 ngày. Hỏi muốn làm xong trong 5 ngày thì cần mấy công nhân?", "12"],
    ["4 bạn sơn xong bức tường trong 3 giờ. Hỏi 2 bạn sơn xong trong mấy giờ?", "6"],
  ], no: ["12 người làm xong một công việc trong 6 ngày. Hỏi thêm 8 người thì làm xong trong mấy ngày?", "12 người làm xong một công việc trong 6 ngày. Hỏi 7 người làm xong trong mấy ngày?"] },
  { name: "cắt một phần vải", ok: [
    ["Tấm vải dài 36 m, đã cắt 1/4 tấm vải. Hỏi tấm vải còn lại bao nhiêu mét?", "27"],
    ["Một cuộn dây dài 40 m, đã cắt 2/5 cuộn dây. Hỏi cuộn dây còn lại bao nhiêu mét?", "24"],
    ["Một tấm vải dài 24 m, người ta đã bán 1/3 tấm vải. Hỏi còn lại bao nhiêu mét vải?", "16"],
  ], no: ["Tấm vải dài 36 m, đã cắt 1/4 m. Hỏi tấm vải còn lại bao nhiêu mét?", "Tấm vải dài 36 m, đã cắt 1/4 sợi dây. Hỏi tấm vải còn lại bao nhiêu mét?"] },
  { name: "phần trăm ngược", ok: [
    ["Số học sinh nữ là 18 bạn, chiếm 60% số học sinh cả lớp. Hỏi lớp có bao nhiêu học sinh?", "30"],
    ["Lớp có 12 bạn nam chiếm 40% số học sinh cả lớp. Hỏi cả lớp có bao nhiêu học sinh?", "30"],
    ["15 bạn nữ, chiếm 50% số học sinh cả lớp. Hỏi cả lớp có bao nhiêu học sinh?", "30"],
  ], no: ["Lớp có 18 bạn nữ chiếm 60% số học sinh cả lớp. Hỏi lớp có bao nhiêu bạn nữ?", "Lớp có 18 bạn nữ chiếm 160% số học sinh cả lớp. Hỏi cả lớp có bao nhiêu học sinh?"] },
  { name: "bên kia ít hơn rồi cộng", ok: [
    ["Một thùng có 48 l dầu, thùng kia có ít hơn 12 l. Cả hai thùng có bao nhiêu lít dầu?", "84"],
    ["Thùng thứ nhất đựng 30 lít nước, thùng thứ hai ít hơn 5 lít. Hỏi cả hai thùng đựng bao nhiêu lít nước?", "55"],
    ["Một bao có 50 kg gạo, bao kia nhiều hơn 8 kg. Hỏi cả hai bao có bao nhiêu kg gạo?", "108"],
  ], no: ["Một thùng có 48 l dầu, thùng kia có ít hơn 60 l. Cả hai thùng có bao nhiêu lít dầu?", "Thùng kia có ít hơn 12 l. Cả hai thùng có bao nhiêu lít dầu?"] },
  { name: "mỗi giờ", ok: [
    ["Từ 7 giờ đến 9 giờ An đọc được 30 trang sách. Hỏi trung bình mỗi giờ An đọc được bao nhiêu trang?", "15"],
    ["Từ 8 giờ đến 11 giờ, mẹ may được 12 cái áo. Hỏi mỗi giờ mẹ may được mấy cái áo?", "4"],
    ["Từ 13 giờ đến 17 giờ xe đi được 160 km. Hỏi trung bình mỗi giờ xe đi được bao nhiêu km?", "40"],
  ], no: ["Từ 9 giờ đến 7 giờ An đọc được 30 trang sách. Hỏi mỗi giờ An đọc được mấy trang?", "Từ 7 giờ đến 9 giờ An đọc được 30 trang sách. Hỏi An đọc bao lâu?"] },
  { name: "trứng bán rồi thêm", ok: [
    ["Có 20 quả trứng, bán 8 quả, gà đẻ thêm 5 quả. Hỏi có bao nhiêu quả trứng?", "17"],
    ["Rổ có 20 quả trứng, mẹ lấy ra 8 quả, rồi bỏ thêm 5 quả. Hỏi trong rổ có bao nhiêu quả trứng?", ""],
    ["Cửa hàng có 50 quả trứng, bán 20 quả, nhập thêm 30 quả. Hỏi cửa hàng có bao nhiêu quả trứng?", "60"],
  ], no: ["Có 20 quả trứng, bán 28 quả, thêm 5 quả. Hỏi có bao nhiêu quả trứng?", "Có 20 quả trứng, bán 8 quả, thêm 5 quả cam. Hỏi có bao nhiêu quả trứng?"] },
  { name: "mua hàng trả lại", ok: [
    ["Mẹ mua 5 kg gạo, giá 18 000 đồng một ki-lô-gam. Mẹ đưa 100 000 đồng. Hỏi người bán trả lại bao nhiêu tiền?", "10000"],
    ["Lan mua 4 quyển vở, mỗi quyển giá 7 000 đồng. Lan đưa cô bán hàng 50 000 đồng. Hỏi Lan được trả lại bao nhiêu đồng?", "22000"],
    ["An mua 3 cái bút giá 5 000 đồng một cái. Hỏi An phải trả bao nhiêu tiền?", "15000"],
  ], no: ["Mẹ mua 5 kg gạo, giá 18 000 đồng một ki-lô-gam. Mẹ đưa 50 000 đồng. Hỏi trả lại bao nhiêu tiền?", "Mẹ mua 5 kg gạo, giá 18 000 đồng một quyển. Mẹ đưa 100 000 đồng. Hỏi trả lại bao nhiêu tiền?"] },
  { name: "phần còn lại là nam", ok: [
    ["Có 3 lớp, mỗi lớp 35 học sinh, trong đó có 48 bạn nữ, còn lại là nam. Hỏi có bao nhiêu bạn nam?", "57"],
    ["Một lớp có 32 học sinh, trong đó có 15 bạn nữ. Hỏi lớp đó có bao nhiêu bạn nam?", "17"],
    ["Khối Ba có 2 lớp, mỗi lớp 30 bạn, trong đó có 25 bạn nam. Hỏi có bao nhiêu bạn nữ?", "35"],
  ], no: ["Một lớp có 32 học sinh, trong đó có 15 bạn giỏi. Hỏi lớp đó có bao nhiêu bạn nam?", "Một lớp có 32 học sinh, trong đó có 35 bạn nữ. Hỏi lớp đó có bao nhiêu bạn nam?"] },
];

test("lớp bài mới: đúng đáp số, bẫy gần giống bị từ chối", () => {
  const bad: string[] = [];
  for (const g of MORE) {
    for (const [text, want] of g.ok) {
      if (!want) continue;
      try {
        const l = lessonOf(text);
        if (!same(finalOf(l), want)) bad.push(`${g.name}: ${text} => ${finalOf(l)} (muốn ${want}) [${l.kind}]`);
        if (l.twin) lessonOf(l.twin);
      } catch (e) { bad.push(`${g.name}: ${(e as Error).message.slice(0, 250)}`); }
    }
    for (const text of g.no) { const r = run(text); if (r && "lesson" in r) bad.push(`${g.name} phải từ chối: ${text} => ${finalOf(r.lesson)}`); }
  }
  assert.deepEqual(bad, []);
});

// ---- Vòng 2: luật bài giảng --------------------------------------------------------------------------------------------

const everyLesson = (): [string, Lesson][] =>
  [...CASES.filter(([, w]) => w).map(([t]) => t), ...MORE.flatMap((g) => g.ok.filter(([, w]) => w).map(([t]) => t)), ...calcSamples.map((s) => s.text), ...wordSamples.map((s) => s.text)]
    .flatMap((t) => { const r = run(t); return r && "lesson" in r ? [[t, r.lesson] as [string, Lesson]] : []; });
const cueKey = (c?: { use: string; reveal?: string[]; focus?: string[] }) => (c ? JSON.stringify([c.use, c.reveal ?? [], c.focus ?? []]) : "");

test("bước có câu hỏi số thì hình đổi; không hình nào trống", () => {
  const bad: string[] = [];
  for (const [t, l] of everyLesson()) {
    const shown = new Map<string, number>();
    let before = "";
    l.steps.forEach((s, i) => {
      for (const c of [s.board, s.after?.board, s.help.draw?.board]) {
        if (!c) continue;
        shown.set(c.use, (shown.get(c.use) ?? 0) + (c.reveal?.length ?? 0));
        if (!shown.get(c.use)) bad.push(`${t}: bước ${i} hình ${c.use} trống`);
      }
      // Bài đặt tính: bước chọn cách đặt tính không có gì mới để vẽ.
      if (s.ask?.kind === "number" && !s.after?.board && cueKey(s.board) === before) bad.push(`${t}: bước ${i} ${s.title} không đổi hình`);
      before = cueKey(s.after?.board ?? s.board) || before;
    });
  }
  assert.deepEqual(bad.slice(0, 20), []);
});

test("gợi ý 2 và lời giảng lại không lặp giữa các bước", () => {
  const bad: string[] = [];
  for (const [t, l] of everyLesson()) {
    const h2 = l.steps.flatMap((s) => (s.ask ? [s.ask.hints[1]] : []));
    const again = l.steps.map((s) => s.help.again);
    if (new Set(h2).size !== h2.length) bad.push(`${t}: hint 2 lặp ${h2.join(" | ")}`);
    if (new Set(again).size !== again.length) bad.push(`${t}: again lặp ${again.join(" | ")}`);
  }
  assert.deepEqual(bad.slice(0, 20), []);
});

test("gợi ý và trợ giúp không nói đáp số của bước", () => {
  const bad: string[] = [];
  for (const [t, l] of everyLesson()) {
    const v = values(l);
    const given = [...t.matchAll(/\d+(?:[ .]\d{3})*(?:,\d+)?/g)].map((m) => parseQ(m[0].replace(/[ .]/g, ""))!).filter(Boolean);
    l.steps.forEach((s, i) => {
      if (s.ask?.kind !== "number") return;
      const ans = v.get(s.ask.answer)!;
      if (given.some((g) => eq(g, ans))) return;
      // Số hạng đã nằm trong câu hỏi thì nhắc lại không lộ gì, kể cả khi trùng đáp số (64 : 8 = 8).
      const fill = (x: string) => x.replace(/\{(\w+)(?:\.u)?\}/g, (_, id) => fmt(v.get(id)!).replace(/ /g, ""));
      if ([...fill(s.ask.prompt).matchAll(/\d+(?:,\d+)?/g)].some((m) => eq(parseQ(m[0])!, ans))) return;
      const texts = [...s.ask.hints, s.help.again, ...[...(s.help.split ?? []), ...(s.help.example ?? [])].flatMap((m) => [m.say, m.write ?? ""]), s.help.draw?.say ?? ""];
      for (const x of texts) {
        const filled = x.replace(/\{(\w+)(?:\.u)?\}/g, (_, id) => fmt(v.get(id)!).replace(/ /g, ""));
        // Ví dụ viết bằng số khác: chỉ soát số đến từ mã và chữ số viết thẳng ngoài ví dụ.
        if (/^Ví dụ/.test(x)) continue;
        if ([...filled.matchAll(/\d+(?:,\d+)?/g)].some((m) => eq(parseQ(m[0])!, ans)) && x.includes("{")) bad.push(`${t}: bước ${i} "${x}"`);
      }
    });
  }
  assert.deepEqual(bad.slice(0, 20), []);
});

test("không còn lời dự phòng chung chung; bước chọn phép có chiếu đúng chỗ", () => {
  const bad: string[] = [];
  const extra = ["3,5 + 2,75", "10 - 3,4", "12,5 × 4", "4 + 1", "9 072 : 36", "1 575 : 5"];
  for (const [t, l] of [...everyLesson(), ...extra.map((x) => [x, lessonOf(x)] as [string, Lesson])]) {
    const text = JSON.stringify(l.steps);
    if (/câu hỏi của bước|các số của bước|Ở bước (một|hai|ba|bốn|năm|sáu|bảy)|Câu cần trả lời/.test(text)) bad.push(`${t}: lời dự phòng`);
    for (const s of l.steps) if (s.title === "Chọn phép tính" && !s.board?.focus?.length) bad.push(`${t}: chọn phép không chiếu gì`);
  }
  assert.deepEqual(bad.slice(0, 10), []);
});

// ---- Vòng 3: đề giọng sách giáo khoa lớp 3–5 và đề bẫy ----------------------------------------------------------------
const BOOK: [string, string][] = [
 ["Một trại nuôi 120 con bò, số trâu bằng 1/4 số bò. Hỏi trại đó nuôi tất cả bao nhiêu con trâu và bò?", "150"],
 ["Thư viện có 250 quyển truyện, số sách giáo khoa gấp 3 lần số truyện. Hỏi thư viện có tất cả bao nhiêu quyển?", "1000"],
 ["Tổ Một trồng được 36 cây, tổ Hai trồng được nhiều hơn tổ Một 8 cây. Cả hai tổ trồng được bao nhiêu cây?", "80"],
 ["Vườn nhà bác Năm có 64 cây bưởi, số cây ổi ít hơn số cây bưởi 16 cây. Vườn có tất cả bao nhiêu cây ổi và bưởi?", "112"],
 ["Anh hái được 45 quả táo, em hái được số táo bằng 1/5 của anh. Hỏi cả hai anh em hái được bao nhiêu quả táo?", "54"],
 ["Một cửa hàng có 72 xe đạp, số xe máy bằng 1/6 số xe đạp. Hỏi cửa hàng có bao nhiêu xe máy?", "12"],
 ["Đội Một đào được 85 m mương, đội Hai đào được gấp 2 lần đội Một. Tính số mét mương cả hai đội đào được.", "255"],
 ["Một rổ có 48 quả gồm cam và quýt. Số cam bằng 1/3 số quýt. Hỏi có bao nhiêu quả quýt?", "36"],
 ["Lớp 5A có 35 học sinh, số bạn nam ít hơn số bạn nữ 5 bạn. Tính số bạn nữ.", "20"],
 ["Trong chuồng có 36 con vừa gà vừa thỏ, số gà gấp 3 lần số thỏ. Hỏi có bao nhiêu con gà?", "27"],
 ["Hai kho chứa 180 tấn thóc, kho A chứa nhiều hơn kho B 20 tấn. Hỏi kho B chứa bao nhiêu tấn thóc?", "80"],
 ["Mảnh vải xanh và vải đỏ dài tổng cộng 56 m, vải xanh dài bằng 3/4 vải đỏ. Hỏi vải đỏ dài bao nhiêu mét?", "32"],
 ["Một đàn vịt ngan có 120 con, trong đó 3/4 là vịt. Hỏi có bao nhiêu con ngan?", "30"],
 ["Khối Bốn có 150 học sinh, trong đó có 68 bạn nam. Hỏi có bao nhiêu bạn nữ?", "82"],
 ["Một giỏ hoa quả có 40 quả gồm cam và táo, trong đó có 15 quả cam. Hỏi có bao nhiêu quả táo?", "25"],
 ["Bãi xe có 90 chiếc xe gồm ô tô và xe máy, 1/6 số xe là ô tô. Tính số xe máy.", "75"],
 ["Một cuốn sách dày 200 trang. Thứ Hai Mai đọc 35 trang, thứ Ba đọc 48 trang. Hỏi Mai còn phải đọc bao nhiêu trang nữa?", "117"],
 ["Một bể có 500 lít nước. Buổi sáng dùng 120 lít, buổi chiều dùng 165 lít. Hỏi trong bể còn lại bao nhiêu lít nước?", "215"],
 ["Kho có 900 kg xi măng, lần đầu chở đi 250 kg, lần sau chở đi 300 kg. Kho còn lại bao nhiêu ki-lô-gam xi măng?", "350"],
 ["Đoạn đường dài 750 m, ngày đầu sửa được 280 m, ngày thứ hai sửa được 310 m. Hỏi còn bao nhiêu mét đường chưa sửa?", "160"],
 ["Cô giáo có 60 quyển vở, phát cho tổ Một 18 quyển, phát cho tổ Hai 20 quyển. Cô còn lại mấy quyển vở?", "22"],
 ["Có 46 người muốn qua sông, mỗi thuyền chở được 5 người. Hỏi cần ít nhất bao nhiêu chiếc thuyền?", "10"],
 ["Người ta xếp 96 cái cốc vào các hộp, mỗi hộp xếp 6 cái. Hỏi cần bao nhiêu cái hộp?", "16"],
 ["Trường cần chở 135 học sinh đi tham quan, mỗi xe ngồi được 45 bạn. Hỏi phải dùng mấy xe?", "3"],
 ["Có 75 kg đường, đóng vào các túi 8 kg. Hỏi đóng được nhiều nhất bao nhiêu túi và còn thừa mấy ki-lô-gam?", "3"],
 ["Một thợ may có 38 m vải, may mỗi bộ quần áo hết 3 m. Hỏi may được nhiều nhất mấy bộ và còn thừa mấy mét vải?", "2"],
 ["Mỗi ô tô chở được 7 thùng hàng. Có 58 thùng hàng thì cần ít nhất bao nhiêu ô tô?", "9"],
 ["Một đoàn xe có 6 xe, mỗi xe chở 2 500 kg muối. Hỏi cả đoàn chở được bao nhiêu tấn muối?", "15"],
 ["Có 8 thùng, mỗi thùng đựng 250 quả trứng. Hỏi tất cả có bao nhiêu chục quả trứng?", "200"],
 ["Mỗi vòng sân dài 200 m, Nam chạy 15 vòng. Hỏi Nam chạy được bao nhiêu ki-lô-mét?", "3"],
 ["Một người gửi tiết kiệm 20 000 000 đồng với lãi suất 0,6% một tháng. Tính số tiền lãi sau một tháng.", "120000"],
 ["Lãi suất một tháng là 0,5%. Bác An gửi 8 000 000 đồng. Hỏi sau một tháng bác có tất cả bao nhiêu tiền?", "8040000"],
 ["Một vườn có 25 cây, trong đó có 12 cây cam. Hỏi số cây cam chiếm bao nhiêu phần trăm số cây trong vườn?", "48"],
 ["Tìm tỉ số phần trăm của 18 và 24.", "75"],
 ["Một tổ có 20 người, có 9 người là nữ. Tính tỉ số phần trăm số nữ so với cả tổ.", "45"],
 ["Kế hoạch trồng 80 cây, đã trồng được 60 cây. Hỏi đã thực hiện được bao nhiêu phần trăm kế hoạch?", "75"],
 ["Trong 4 ngày, một đội thợ làm được lần lượt 12, 15, 14 và 19 sản phẩm. Trung bình mỗi ngày đội làm được bao nhiêu sản phẩm?", "15"],
 ["Ba xe lần lượt chở 45 tạ, 53 tạ và 58 tạ gạo. Hỏi trung bình mỗi xe chở bao nhiêu tạ gạo?", "52"],
 ["An cân nặng 34 kg, Bình cân nặng 38 kg, Chi cân nặng 30 kg. Hỏi trung bình mỗi bạn cân nặng bao nhiêu ki-lô-gam?", "34"],
 ["Trung bình cộng của hai số là 36, một trong hai số là 29. Tìm số còn lại.", "43"],
 ["Trung bình cộng của ba số là 20. Số thứ nhất là 18, số thứ hai là 25. Tìm số thứ ba.", "17"],
 ["Mẹ mua 3 kg cam giá 30 000 đồng một ki-lô-gam và 2 kg táo giá 45 000 đồng một ki-lô-gam. Hỏi mẹ phải trả tất cả bao nhiêu tiền?", "180000"],
 ["Lan mua một cái bút giá 12 000 đồng và 5 quyển vở, mỗi quyển 7 000 đồng. Hỏi Lan mua hết bao nhiêu tiền?", "47000"],
 ["Bình có 100 000 đồng, mua 4 quyển truyện, mỗi quyển 18 000 đồng. Hỏi Bình còn lại bao nhiêu tiền?", "28000"],
 ["An mang 50 000 đồng đi chợ, mua rau hết 12 000 đồng và mua đậu hết 9 000 đồng. Hỏi An còn lại bao nhiêu tiền?", "29000"],
 ["Cô bán hàng bán 6 hộp bánh, mỗi hộp giá 35 000 đồng. Khách đưa 300 000 đồng. Hỏi cô phải trả lại bao nhiêu tiền?", "90000"],
 ["Viết số gồm 7 nghìn, 2 trăm và 4 đơn vị.", "7204"],
 ["Số gồm 5 chục nghìn, 3 nghìn, 8 chục là số nào?", "53080"],
 ["Viết số gồm 9 trăm và 6 đơn vị.", "906"],
 ["Một số gồm 4 trăm và 7 chục. Viết số đó.", "470"],
 ["Có 5 hộp bút, mỗi hộp 12 cái, cô chia đều số bút đó cho 4 tổ. Hỏi mỗi tổ được bao nhiêu cái bút?", "15"],
 ["Mỗi ngày nhà máy làm được 250 đôi giày. Hỏi trong 8 ngày làm được bao nhiêu đôi giày?", "2000"],
 ["Một vòi nước mỗi phút chảy được 25 lít. Hỏi sau 12 phút vòi chảy được bao nhiêu lít nước?", "300"],
 ["Một xưởng dệt 420 m vải trong 6 ngày. Hỏi trong 9 ngày xưởng đó dệt được bao nhiêu mét vải?", "630"],
 ["Đổ đều 35 lít mật vào 7 can. Hỏi 4 can như thế có bao nhiêu lít mật?", "20"],
 ["Huệ có 8 cái nhãn vở, Cúc có số nhãn vở gấp đôi Huệ. Hỏi cả hai bạn có bao nhiêu cái nhãn vở?", "24"],
 ["Một cửa hàng ngày đầu bán 40 kg gạo, ngày sau bán được bằng 1/2 ngày đầu. Hỏi cả hai ngày cửa hàng bán được bao nhiêu kg gạo?", "60"],
 ["Hải có 27 viên bi, Hải cho Nam 1/3 số bi. Hỏi Hải còn lại bao nhiêu viên bi?", "18"],
 ["Tuổi của ông là 72 tuổi, tuổi cháu bằng 1/9 tuổi ông. Hỏi ông hơn cháu bao nhiêu tuổi?", "64"],
 ["Một sợi dây dài 2 m, cắt đi 45 cm. Hỏi sợi dây còn lại bao nhiêu xăng-ti-mét?", "155"],
 ["Ba lần kiểm tra Bình được 6, 7 và 8 điểm. Hỏi trung bình mỗi lần được mấy điểm?", "7"]
];
const BOOK_TRAPS: string[] = [
 "Trong vườn có 48 cây cam, số cây chanh bằng 1/3 số cây cam. Hỏi có tất cả bao nhiêu cây bưởi?",
 "Trong vườn có 48 cây cam, số cây chanh bằng 1/3 số cây xoài. Hỏi có tất cả bao nhiêu cây chanh?",
 "Bác Tư nuôi 25 con gà và số vịt gấp 4 lần số ngỗng. Hỏi bác nuôi tất cả bao nhiêu con?",
 "Một hộp có 40 viên bi gồm bi xanh, bi đỏ và bi vàng. Số bi xanh bằng 3/5 số bi đỏ. Hỏi có bao nhiêu viên bi đỏ?",
 "Một hộp có 41 viên bi gồm bi xanh và bi đỏ. Số bi xanh bằng 3/5 số bi đỏ. Hỏi có bao nhiêu viên bi đỏ?",
 "Một đàn trâu bò có 90 con, trong đó 2/5 là trâu. Hỏi có bao nhiêu con dê?",
 "Một đàn có 90 con, trong đó 2/7 là trâu. Hỏi có bao nhiêu con bò?",
 "Một quyển truyện có 180 trang. Ngày đầu Nam đọc 100 trang, ngày thứ hai đọc 90 trang. Hỏi còn bao nhiêu trang chưa đọc?",
 "Một quyển truyện có 180 trang. Ngày đầu Nam đọc 45 trang, ngày thứ hai đọc 60 trang. Hỏi Nam đọc trong bao nhiêu ngày?",
 "Một quyển truyện có 180 trang. Ngày đầu Nam đọc 45 trang, em đọc 60 trang truyện khác. Hỏi Nam còn bao nhiêu trang chưa đọc?",
 "Lớp 3B có 34 bạn, mỗi bàn ngồi 2 bạn. Hỏi cần bao nhiêu cái ghế?",
 "Lớp 3B có 34 bạn, mỗi bàn ngồi 2 bạn, có 3 bạn nghỉ học. Hỏi cần bao nhiêu cái bàn?",
 "Có 50 lít nước mắm, rót vào các can 7 kg. Hỏi rót được nhiều nhất bao nhiêu can?",
 "Một ô tô chở 45 bao gạo, mỗi bao nặng 50 kg. Hỏi ô tô chở được bao nhiêu mét gạo?",
 "Một ô tô chở 45 bao gạo, mỗi bao nặng 50 kg, đã dỡ xuống một ít. Hỏi còn bao nhiêu tạ gạo?",
 "Lãi suất 0,5% một tháng. Gửi 10 000 000 đồng. Hỏi sau một năm được bao nhiêu tiền lãi?",
 "Lớp có 40 học sinh, trong đó có 22 bạn nữ. Tính tỉ số phần trăm của số học sinh giỏi và cả lớp.",
 "Trong 4 ngày một cửa hàng bán được lần lượt 120 kg, 150 kg và 135 kg đường. Hỏi trung bình mỗi ngày bán được bao nhiêu kg?",
 "Trung bình cộng của ba số là 45. Biết một số là 38. Tìm số kia.",
 "Mẹ mua 2 kg thịt giá 120 000 đồng một ki-lô-gam và một bó rau. Hỏi mẹ mua hết bao nhiêu tiền?",
 "Hùng có 20 000 đồng, mua 3 quyển vở, mỗi quyển 9 000 đồng. Hỏi Hùng còn lại bao nhiêu tiền?",
 "Hùng có 50 000 đồng, mua 3 quyển vở, mỗi quyển 9 000 đồng. Hỏi mỗi quyển vở bao nhiêu trang?",
 "Viết số gồm 13 trăm, 5 chục và 7 đơn vị.",
 "Viết số gồm 3 trăm, 5 trăm và 7 đơn vị.",
 "An có 12 quả cam, Bình có 8 quả táo. Hỏi có tất cả bao nhiêu quả cam?",
 "Tổ Một trồng 36 cây, tổ Hai trồng nhiều hơn tổ Ba 8 cây. Cả hai tổ trồng được bao nhiêu cây?",
 "Có 48 cái kẹo chia cho một số bạn, mỗi bạn được 6 cái. Hỏi còn thừa mấy cái bánh?",
 "Một cửa hàng bán 40 kg gạo, ngày sau bán gấp đôi. Hỏi còn lại bao nhiêu kg gạo?",
 "Hải có 27 viên bi, Nam có 9 viên bi. Hỏi Hải cho Nam bao nhiêu viên thì hai bạn bằng nhau?",
 "Một xưởng dệt 420 m vải trong 6 ngày. Hỏi 9 người dệt được bao nhiêu mét vải?",
 "Ngày đầu bán 30 kg, ngày sau bán 40 kg. Hỏi ngày thứ ba bán bao nhiêu kg?",
 "Có 46 người qua sông, mỗi thuyền chở 5 người kể cả người lái. Hỏi cần mấy thuyền?",
 "Lớp có 40 học sinh, trong đó có 22 bạn nữ. Tính tỉ số phần trăm của số học sinh nam và số học sinh cả lớp."
];

test("đề giọng sách giáo khoa: đúng đáp số, qua cổng kiểm", () => {
  const bad: string[] = [];
  for (const [text, want] of BOOK) {
    try { const l = lessonOf(text); if (!same(finalOf(l), want)) bad.push(`${text} => ${finalOf(l)} (muốn ${want})`); }
    catch (e) { bad.push(`${text}: ${(e as Error).message.slice(0, 200)}`); }
  }
  assert.deepEqual(bad, []);
});

test("đề bẫy: không giải", () => {
  assert.deepEqual(BOOK_TRAPS.filter((t) => { const r = run(t); return r && "lesson" in r; }), []);
});

// Đề đối kháng: hỏi một phần, đổi đơn vị, đổi chủ, hỏi thêm một bước… Được phép không giải, không được giải sai.
test("đề đối kháng: hoặc đúng đáp số, hoặc không giải", async () => {
  const { readFileSync } = await import("node:fs");
  const { solve } = await import("../lib/tutor/solvers/index.ts");
  const { values: valuesOf } = await import("../lib/tutor/check.ts");
  const num = await import("../lib/tutor/num.ts");
  const cases: [string, string | null][] = JSON.parse(readFileSync(new URL("./tutor-solvers-words.adversarial.json", import.meta.url), "utf8"));
  const wrong: string[] = [];
  let right = 0;
  for (const [problem, want] of cases) {
    const r = solve(problem);
    if (!r || !("lesson" in r)) continue;
    const ask = r.lesson.steps.flatMap((s) => (s.ask?.kind === "number" ? [s.ask] : [])).at(-1);
    const got = ask && valuesOf(r.lesson).get(ask.answer);
    if (got && want && num.eq(got, num.parseQ(want)!)) right++;
    else wrong.push(`${problem} => ${got ? num.fmt(got) : "?"}`);
  }
  assert.deepEqual(wrong, []);
  // Không để "im hết" cũng qua được bài kiểm.
  assert.ok(right >= 45, `chỉ giải đúng ${right}`);
});
