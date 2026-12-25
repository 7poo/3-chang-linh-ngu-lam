import test from "node:test";
import assert from "node:assert/strict";
import {
  parseMathProblem, gradeStep, gradeSteps, checkFinalAnswer, hintFor, matchCurriculum, scopeOf,
  foldMathText, parseSafeExpr, type MathProblem,
} from "../lib/math.ts";
import { lessons } from "../lib/curriculum.ts";

const ok = (q: string, max?: "100" | "1000"): MathProblem => {
  const r = parseMathProblem(q, max ? { maxScope: max } : {});
  assert.equal(r.status, "ok", `${q} -> ${JSON.stringify(r)}`);
  return (r as { problem: MathProblem }).problem;
};
const askReason = (q: string, max?: "100" | "1000") => {
  const r = parseMathProblem(q, max ? { maxScope: max } : {});
  assert.equal(r.status, "ask_again", q);
  return r.status === "ask_again" ? r.reason : "";
};
const hasToken = (text: string, n: number) => new RegExp(`(^|\\D)${n}(\\D|$)`).test(text);

test("chia hết: đúng, sai, biến thể câu chữ, ngưỡng 100/1000", () => {
  for (const q of ["Tính 32 : 4.", "32 chia 4 bằng bao nhiêu?", "Chia 32 cho 4.", "tinh 32 ÷ 4", "TÍNH 32 : 4 ="]) {
    const p = ok(q); assert.equal(p.form, "DIV"); assert.equal(p.result, 8); assert.equal(p.scope, "100");
    assert.equal(gradeStep(p, "c1", "8"), "correct");
    assert.equal(gradeStep(p, "c1", "8 cái"), "correct");
    assert.equal(gradeStep(p, "c1", "7"), "incorrect");
    assert.equal(gradeStep(p, "c1", "không biết"), "unreadable");
    assert.equal(gradeStep(p, "c1", "8 hoặc 9"), "unreadable"); // hai số: không đoán
    assert.equal(checkFinalAnswer(p, "8"), "correct");
  }
  assert.equal(ok("Tính 648 : 3.").scope, "1000");
  assert.equal(ok("Tính 648 : 3.").result, 216);
  assert.equal(askReason("Tính 648 : 3.", "100"), "out_of_range");
  assert.equal(askReason("Tính 4 800 : 4."), "out_of_range");
  assert.equal(askReason("Tính 36 :"), "missing_number");
  assert.equal(askReason("Chia 36 cho 0"), "invalid");
  assert.equal(scopeOf([99, 100]), "100"); assert.equal(scopeOf([101]), "1000"); assert.equal(scopeOf([1001]), null);
});

test("chia nhóm trong lời văn (bài 15)", () => {
  const p = ok("Xếp 36 bút vào các hộp, mỗi hộp 6 bút. Cần mấy hộp?");
  assert.equal(p.form, "DIV_GROUP"); assert.equal(p.result, 6);
  assert.equal(gradeStep(p, "p1", "36 : 6"), "correct");
  assert.equal(gradeStep(p, "p1", "36 x 6"), "incorrect");
  assert.equal(gradeStep(p, "p1", ":"), "correct");
  assert.equal(gradeStep(p, "p1", "6 : 36"), "incorrect");
  assert.equal(askReason("Xếp 37 bút vào các hộp, mỗi hộp 6 bút. Cần mấy hộp?"), "not_exact");
});

test("chia có dư: ba quan sát riêng (thương, số dư, dư nhỏ hơn số chia)", () => {
  const p = ok("Chia 26 cho 4 được thương và số dư nào?");
  assert.equal(p.form, "DIV_REM");
  assert.deepEqual(p.steps.map((s) => [s.id, s.value]), [["q", 6], ["r", 2], ["check", 4]]);
  assert.equal(checkFinalAnswer(p, "Thương 6 dư 2"), "correct");
  assert.equal(checkFinalAnswer(p, "6 dư 2"), "correct");
  assert.equal(checkFinalAnswer(p, "6"), "unreadable");
  assert.equal(checkFinalAnswer(p, "5 dư 6"), "incorrect");
  assert.equal(gradeStep(p, "q", "thương 6 dư 2"), "correct");
  assert.equal(gradeStep(p, "r", "6 dư 2"), "correct");
  // 5 dư 6: thương sai, số dư sai, nhưng quan sát "dư < số chia" tách riêng và sai
  assert.equal(gradeStep(p, "check", "5 dư 6"), "incorrect");
  // 7 dư 2? số dư nhỏ hơn số chia dù thương sai: quan sát check vẫn đúng, không suy lỗi từ thương
  assert.equal(gradeStep(p, "check", "7 dư 2"), "correct");
  assert.equal(gradeStep(p, "q", "7 dư 2"), "incorrect");
  assert.equal(ok("Tính 26 : 4").form, "DIV_REM");
  assert.equal(askReason("Chia 26 cho"), "missing_number");
});

test("so sánh theo số lần: gấp lên, giảm đi, gấp mấy lần", () => {
  const up = ok("Lan có 6 hạt, An có số hạt gấp 4 lần Lan. An có mấy hạt?");
  assert.equal(up.form, "SCALE_UP"); assert.equal(up.result, 24);
  assert.equal(gradeStep(up, "p1", "6 × 4"), "correct");
  assert.equal(gradeStep(up, "p1", "4 x 6"), "correct");
  assert.equal(gradeStep(up, "p1", "6 + 4"), "incorrect");
  assert.equal(gradeStep(up, "c1", "10"), "incorrect");
  assert.equal(gradeStep(up, "c1", "24 hạt"), "correct");
  assert.equal(ok("An có số hạt gấp 4 lần Lan. Lan có 6 hạt. An có bao nhiêu hạt?").result, 24); // đổi thứ tự câu
  assert.equal(askReason("An có số hạt gấp 4 lần Lan. An có mấy hạt?"), "missing_number");

  const down = ok("Giảm 36 đi 4 lần thì được bao nhiêu?");
  assert.equal(down.form, "SCALE_DOWN"); assert.equal(down.result, 9);
  assert.equal(gradeStep(down, "p1", "36 : 4"), "correct");
  assert.equal(gradeStep(down, "p1", "36 − 4"), "incorrect");
  assert.equal(askReason("Giảm 36 đi 4 thì được bao nhiêu?"), "ambiguous");
  assert.equal(askReason("Giảm 37 đi 4 lần thì được bao nhiêu?"), "not_exact");

  const times = ok("Một dây dài 35 cm, dây kia dài 7 cm. Dây dài gấp mấy lần dây ngắn?");
  assert.equal(times.form, "SCALE_TIMES"); assert.equal(times.result, 5);
  assert.equal(gradeStep(times, "p1", "35 : 7"), "correct");
  assert.equal(gradeStep(times, "p1", "35 − 7"), "incorrect");
  assert.equal(checkFinalAnswer(times, "5 lần"), "correct");
  assert.equal(askReason("Một dây dài 35 cm. Dây dài gấp mấy lần dây ngắn?"), "missing_number");
  assert.equal(askReason("Dây dài 36 cm và 7 cm. Dây dài gấp mấy lần dây ngắn?"), "not_exact");
});

test("bài hai bước: chấm từng bước và chặn bước sau khi bước 1 sai", () => {
  const more = ok("An có 8 bút, Hà nhiều hơn An 3 bút. Hai bạn có tất cả bao nhiêu bút?");
  assert.equal(more.form, "MORE_TOTAL"); assert.equal(more.result, 19);
  assert.deepEqual(more.steps.map((s) => s.value), [11, 11, 19, 19]);
  assert.deepEqual(gradeSteps(more, { p1: "8 + 3", c1: "11", p2: "11 + 8", c2: "19" }), { p1: "correct", c1: "correct", p2: "correct", c2: "correct" });
  const wrong = gradeSteps(more, { p1: "8 + 3", c1: "10", p2: "10 + 8", c2: "18" });
  assert.equal(wrong.c1, "incorrect"); assert.equal(wrong.p2, "blocked"); assert.equal(wrong.c2, "blocked");
  assert.equal(gradeSteps(more, { c1: "11" }).p1, "unanswered");
  assert.equal(gradeStep(more, "p1", "8 + 3 + 8"), "incorrect"); // gộp bước, chưa tách

  const less = ok("Hà có 9 bút, Nam ít hơn Hà 4 bút. Hai bạn có tất cả bao nhiêu bút?");
  assert.equal(less.result, 14);
  assert.equal(askReason("Hà có 3 bút, Nam ít hơn Hà 4 bút. Hai bạn có tất cả bao nhiêu bút?"), "invalid");
  assert.equal(askReason("Hà có bút, Nam nhiều hơn Hà 4 bút. Hai bạn có tất cả bao nhiêu bút?"), "missing_number");

  const tt = ok("Có 4 túi, mỗi túi 7 viên bi. Cho bạn 5 viên. Còn lại mấy viên?");
  assert.equal(tt.form, "TOTAL_TAKE"); assert.equal(tt.result, 23);
  assert.deepEqual(gradeSteps(tt, { p1: "4 × 7", c1: "28", p2: "28 - 5", c2: "23" }), { p1: "correct", c1: "correct", p2: "correct", c2: "correct" });
  assert.equal(gradeStep(tt, "p1", "7 + 4"), "incorrect");
  assert.equal(ok("Bạn Lan có 4 túi bi, mỗi túi có 7 viên. Lan cho Hà 5 viên. Lan còn lại bao nhiêu viên?").result, 23);
  assert.equal(askReason("Có 4 túi, mỗi túi 7 viên bi. Cho bạn 40 viên. Còn lại mấy viên?"), "invalid");

  const ms = ok("Tổ A có 12 quyển vở. Số vở tổ B gấp 3 lần tổ A. Hai tổ có tất cả mấy quyển?");
  assert.equal(ms.form, "MUL_SUM"); assert.equal(ms.result, 48); assert.equal(ms.scope, "100");
  assert.equal(ok("Tổ A có 120 quyển vở. Số vở tổ B gấp 3 lần tổ A. Hai tổ có tất cả mấy quyển?").result, 480);
  assert.equal(ok("Tổ A có 120 quyển vở. Số vở tổ B gấp 3 lần tổ A. Hai tổ có tất cả mấy quyển?").scope, "1000");
  assert.equal(askReason("Tổ A có 120 quyển vở. Số vở tổ B gấp 3 lần tổ A. Hai tổ có tất cả mấy quyển?", "100"), "out_of_range");
  assert.equal(askReason("Tổ A có 400 quyển vở. Số vở tổ B gấp 3 lần tổ A. Hai tổ có tất cả mấy quyển?"), "out_of_range");

  const sr = ok("Có 45 quả, để riêng 9 quả, số còn lại chia đều vào 6 rổ. Mỗi rổ mấy quả?");
  assert.equal(sr.form, "SHARE_REMAINING"); assert.equal(sr.result, 6);
  assert.equal(gradeStep(sr, "p1", "45 - 9"), "correct");
  assert.equal(gradeStep(sr, "p1", "45 : 6"), "incorrect");
  assert.equal(askReason("Có 46 quả, để riêng 9 quả, số còn lại chia đều vào 6 rổ. Mỗi rổ mấy quả?"), "not_exact");
});

test("dạng chưa hỗ trợ: hỏi lại, không đoán", () => {
  assert.equal(askReason("M là trung điểm AB dài 18 cm. AM dài bao nhiêu?"), "needs_figure");
  assert.equal(askReason("Hai kim đồng hồ lúc đúng 3 giờ tạo góc gì?"), "needs_figure");
  assert.equal(askReason("Nhiệt độ nào cao hơn, 27 °C hay 31 °C?"), "needs_figure");
  assert.equal(askReason("3 cm bằng bao nhiêu mm?"), "unit_unsupported");
  assert.equal(askReason("Đoạn 4 cm hay đoạn 38 mm dài hơn?"), "unit_unsupported");
  assert.equal(askReason("Hôm nay trời đẹp quá."), "not_recognized");
  assert.equal(askReason(""), "not_recognized");
  assert.equal(matchCurriculum("Hôm nay trời đẹp quá."), null);
  assert.equal(matchCurriculum("M là trung điểm AB dài 18 cm. AM dài bao nhiêu?"), null);
});

test("gợi ý theo bậc không lộ đáp án và không chứa số của bước", () => {
  const qs = [
    "Tính 32 : 4.", "Lan có 6 hạt, An có số hạt gấp 4 lần Lan. An có mấy hạt?", "Giảm 36 đi 4 lần thì được bao nhiêu?",
    "Một dây dài 35 cm, dây kia dài 7 cm. Dây dài gấp mấy lần dây ngắn?", "Chia 26 cho 4 được thương và số dư nào?",
    "An có 8 bút, Hà nhiều hơn An 3 bút. Hai bạn có tất cả bao nhiêu bút?", "Có 4 túi, mỗi túi 7 viên bi. Cho bạn 5 viên. Còn lại mấy viên?",
    "Có 45 quả, để riêng 9 quả, số còn lại chia đều vào 6 rổ. Mỗi rổ mấy quả?", "Xếp 36 bút vào các hộp, mỗi hộp 6 bút. Cần mấy hộp?",
  ];
  for (const q of qs) {
    const p = ok(q);
    for (const s of p.steps) for (const lv of [1, 2, 3] as const) {
      const h = hintFor(p, s.id, lv);
      assert.ok(h.length > 10);
      assert.ok(!hasToken(h, s.value), `${q} bước ${s.id} bậc ${lv} lộ ${s.value}: ${h}`);
      assert.ok(!hasToken(h, p.result), `${q} lộ kết quả cuối: ${h}`);
    }
  }
  assert.notEqual(hintFor(ok(qs[0]), "c1", 1), hintFor(ok(qs[0]), "c1", 3));
});

test("biểu thức an toàn và chuẩn hóa chữ", () => {
  assert.equal(parseSafeExpr("6 x 4 = 24")?.value, 24);
  assert.equal(parseSafeExpr("(30 + 6) : 4")?.value, 9);
  assert.equal(parseSafeExpr("process.exit()"), null);
  assert.equal(parseSafeExpr("1 +"), null);
  assert.equal(foldMathText("Tính 1.000 − 5 × 2"), "tinh 1000 - 5*2");
});

test("tra cứu bài, dạng, kiến thức nền khớp curriculum", () => {
  const cases: [string, string, string][] = [
    ["Tính 32 : 4.", "k3t1-06", "DIV"], ["Tính 56 : 7.", "k3t1-10", "DIV"], ["Tính 54 : 9", "k3t1-12", "DIV"],
    ["Tính 84 : 4.", "k3t1-26", "DIV"], ["Tính 648 : 3.", "k3t1-37", "DIV"], ["Tính 24 × 3.", "k3t1-23", "MUL"],
    ["Tính 126 × 3", "k3t1-36", "MUL"], ["Tính 6 x 8", "k3t1-09", "MUL"],
    ["Chia 26 cho 4 được thương và số dư nào?", "k3t1-25", "DIV_REM"],
    ["Lan có 6 hạt, An có số hạt gấp 4 lần Lan. An có mấy hạt?", "k3t1-24", "SCALE_UP"],
    ["Giảm 36 đi 4 lần thì được bao nhiêu?", "k3t1-27", "SCALE_DOWN"],
    ["Một dây dài 35 cm, dây kia dài 7 cm. Dây dài gấp mấy lần dây ngắn?", "k3t1-39", "SCALE_TIMES"],
    ["An có 8 bút, Hà nhiều hơn An 3 bút. Hai bạn có tất cả bao nhiêu bút?", "k3t1-28", "MORE_TOTAL"],
    ["Có 4 túi, mỗi túi 7 viên bi. Cho bạn 5 viên. Còn lại mấy viên?", "k3t1-29", "TOTAL_TAKE"],
    ["Tổ A có 12 quyển vở. Số vở tổ B gấp 3 lần tổ A. Hai tổ có tất cả mấy quyển?", "k3t1-40", "MUL_SUM"],
    ["Có 45 quả, để riêng 9 quả, số còn lại chia đều vào 6 rổ. Mỗi rổ mấy quả?", "k3t1-44", "SHARE_REMAINING"],
    ["Xếp 36 bút vào các hộp, mỗi hộp 6 bút. Cần mấy hộp?", "k3t1-15", "DIV_GROUP"],
  ];
  for (const [q, id, form] of cases) {
    const m = matchCurriculum(q);
    assert.ok(m, q); assert.equal(m.lesson.id, id, q); assert.equal(m.form, form, q);
    assert.ok(m.foundation.length > 0);
    assert.deepEqual(m.requires.map((l) => l.id), lessons.find((l) => l.id === id)!.requires);
  }
  // Không chắc: số chia hai chữ số ngoài bảng, chia cho 1
  assert.equal(matchCurriculum("Tính 84 : 12"), null);
  assert.equal(matchCurriculum("Tính 84 : 1"), null);
  // Lọc theo hỏi lại
  assert.equal(matchCurriculum("Tính 4 800 : 4"), null);
});

test("đề hai bước không bị chấm như một bước: đọc đúng hoặc hỏi lại, không ra số sai", () => {
  const right: [string, string, number][] = [
    ["Buổi sáng bán 45 kg, buổi chiều bán được gấp 2 lần buổi sáng. Hỏi cả ngày bán bao nhiêu kg?", "MUL_SUM", 135],
    ["An có 5 viên bi, Bình có số bi gấp 3 lần An. Hỏi hai bạn có bao nhiêu viên bi?", "MUL_SUM", 20],
    ["An có 12 viên bi, Bình có nhiều hơn An 5 viên. Hỏi hai bạn có bao nhiêu viên bi?", "MORE_TOTAL", 29],
    ["Mẹ mua 3 túi, mỗi túi 5 quả cam. Mẹ cho bà 4 quả. Hỏi mẹ còn bao nhiêu quả?", "TOTAL_TAKE", 11],
  ];
  for (const [q, form, result] of right) { const p = ok(q); assert.equal(p.form, form, q); assert.equal(p.result, result, q); }
  for (const q of [
    "Truyện dày 96 trang, Hà đã đọc được số trang đó giảm đi 3 lần. Hỏi Hà còn phải đọc bao nhiêu trang?",
    "An có 5 viên bi, Bình có số bi gấp 3 lần An. Hỏi Bình nhiều hơn An bao nhiêu viên bi?",
    "Bình có 18 viên bi, An có số bi giảm đi 3 lần so với Bình. Hỏi cả hai bạn có bao nhiêu viên bi?",
    "Thùng to có 24 lít, thùng nhỏ có số lít giảm đi 4 lần. Hỏi thùng to nhiều hơn thùng nhỏ bao nhiêu lít?",
    "Có 24 kẹo, chia đều cho 4 bạn. Mỗi bạn ăn 2 cái. Hỏi mỗi bạn còn mấy cái?",
    "Tổng hai số là 50, hiệu là 10. Tìm hai số.",
    "Tổng của hai số là 50, hiệu của hai số là 10. Tìm số lớn.",
    // Số đã cho là của bên nhiều hơn.
    "An có 12 viên bi, nhiều hơn Bình 5 viên. Hỏi cả hai bạn có bao nhiêu viên bi?",
    "Lan có 12 viên bi, Lan có nhiều hơn Mai 5 viên. Hỏi cả hai bạn có bao nhiêu viên bi?",
    "Lan có 12 viên bi, gấp 3 lần Mai. Hỏi Mai có bao nhiêu viên bi?",
    "Lan có 12 viên bi, gấp 3 lần số bi của Mai. Hỏi cả hai bạn có bao nhiêu viên bi?",
  ]) askReason(q);
});
