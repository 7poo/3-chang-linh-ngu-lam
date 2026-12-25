// Tách đề hai bước thành hai bài một bước (docs/34 mục 6.6).
import { test } from "node:test";
import assert from "node:assert/strict";

const { resolveProblemSpec, gradingView } = await import("../server/learning/lesson-core.ts");

const nums = (s: string) => (s.match(/\d+/g) ?? []).map(Number);
const splitOf = (text: string) => { const v = gradingView(resolveProblemSpec(text)); return v.gradable ? undefined : v.split; };

/** Làm trọn hai bài: trả kết quả bài hai. Kèm quét: hai lối ngắn, không phép tính, không số ngoài đề. */
function walk(text: string, s1: number): number {
  const v = gradingView(resolveProblemSpec(text));
  assert.ok(!v.gradable && v.reason === "two_step_pending", text);
  const s = v.split;
  assert.ok(s, `không tách được: ${text}`);
  const all = [...s.options, s.start, s.then];
  for (const line of all) {
    assert.ok(!/[+×÷=*−–—]|\d\s*[:x-]\s*\d/.test(line), `lộ phép tính: ${line}`);
    for (const n of nums(line)) assert.ok(nums(text).includes(n), `số ${n} không có trong đề: ${line} <= ${text}`);
  }
  assert.ok(s.options[0] !== s.options[1] && s.options.every((o) => !/\d/.test(o)), text);
  assert.ok(!/^(Cả hai|Còn lại|Mỗi)/.test(s.options[s.first]) || s.options[s.first].startsWith("Còn lại"), `lối đúng sai: ${text}`);
  assert.equal(s.then.split("{x}").length, 2, s.then);
  const a = resolveProblemSpec(s.start);
  assert.ok(a.ok, s.start);
  assert.equal(a.spec.scope, "parsed");
  assert.equal(a.spec.item.result, s1, `${text} => ${s.start}`);
  const b = resolveProblemSpec(s.then.replace("{x}", String(s1)));
  assert.ok(b.ok, s.then);
  return b.spec.item.result;
}

type Row = [string, number, number];
const TABLE: Record<string, Row[]> = {
  MORE_TOTAL: [
    ["Lan có 12 bút, Mai có nhiều hơn Lan 5 bút. Hỏi cả hai bạn có tất cả bao nhiêu bút?", 17, 29],
    ["An có 15 viên bi. Bình có ít hơn An 6 viên bi. Cả hai bạn có bao nhiêu viên bi?", 9, 24],
    ["Tổ Một trồng được 25 cây, tổ Hai trồng được nhiều hơn tổ Một 5 cây. Hỏi cả hai tổ trồng được tất cả bao nhiêu cây?", 30, 55],
    ["Thùng thứ nhất đựng 40 l dầu, thùng thứ hai đựng ít hơn thùng thứ nhất 8 l dầu. Hỏi cả hai thùng đựng bao nhiêu lít dầu?", 32, 72],
    ["Ngày đầu cửa hàng bán 120 kg gạo, ngày sau bán nhiều hơn 30 kg gạo. Hỏi cả hai ngày bán tất cả bao nhiêu ki-lô-gam gạo?", 150, 270],
    ["Mẹ có 30 quả cam. Chị có ít hơn mẹ 12 quả cam. Hỏi cả mẹ và chị có tất cả bao nhiêu quả cam?", 18, 48],
    ["Đàn gà có 27 con, đàn vịt nhiều hơn đàn gà 9 con. Hỏi có tất cả bao nhiêu con?", 36, 63],
    ["Hoa có 8 nhãn vở. Huệ có nhiều hơn Hoa 4 nhãn vở. Hỏi cả hai bạn có mấy nhãn vở?", 12, 20],
    ["Buổi sáng bán 45 quyển vở, buổi chiều bán ít hơn buổi sáng 15 quyển vở. Cả hai buổi bán tổng cộng bao nhiêu quyển vở?", 30, 75],
  ],
  TOTAL_TAKE: [
    ["Có 5 hộp, mỗi hộp có 6 cái bánh. Mẹ cho bà 8 cái bánh. Hỏi còn lại bao nhiêu cái bánh?", 30, 22],
    ["Cô mua 4 túi kẹo, mỗi túi 10 cái kẹo. Cô tặng các bạn 15 cái kẹo. Cô còn bao nhiêu cái kẹo?", 40, 25],
    ["Có 3 thùng, mỗi thùng có 20 quyển sách. Đã lấy ra 25 quyển sách. Còn lại bao nhiêu quyển sách?", 60, 35],
    ["Mỗi rổ có 8 quả trứng, có 6 rổ. Mẹ bán đi 14 quả. Hỏi còn mấy quả trứng?", 48, 34],
    ["Nam có 2 hộp bi, mỗi hộp 25 viên bi. Nam cho em 9 viên bi. Nam còn lại mấy viên bi?", 50, 41],
    ["Có 7 chuồng, mỗi chuồng có 5 con thỏ. Người ta bán đi 12 con thỏ. Còn bao nhiêu con thỏ?", 35, 23],
    ["Trong vườn có 9 hàng, mỗi hàng 9 cây. Bão làm hỏng 11 cây. Vườn còn lại bao nhiêu cây?", 81, 70],
    ["Có 10 khay, mỗi khay có 30 quả trứng, đã bán đi 45 quả trứng. Hỏi còn lại bao nhiêu quả trứng?", 300, 255],
    ["Lớp có 6 tổ, mỗi tổ gấp 7 cái thuyền. Lớp tặng em nhỏ 20 cái thuyền. Còn lại bao nhiêu cái thuyền?", 0, 0],
    ["Có 4 đĩa, mỗi đĩa 3 quả táo. Bé lấy ra 2 quả táo. Còn lại mấy quả táo?", 12, 10],
  ],
  MUL_SUM: [
    ["Lan có 5 cái kẹo, Mai có gấp 3 lần Lan. Hỏi cả hai bạn có tất cả bao nhiêu cái kẹo?", 15, 20],
    ["Nhà An nuôi 8 con gà, số vịt gấp 4 lần số gà. Hỏi nhà An nuôi tất cả bao nhiêu con gà và vịt?", 32, 40],
    ["Thùng bé đựng 9 l nước mắm, thùng to đựng gấp 5 lần thùng bé. Cả hai thùng đựng tất cả bao nhiêu lít?", 45, 54],
    ["Tổ Một trồng 12 cây, tổ Hai trồng gấp 2 lần tổ Một. Hỏi cả hai tổ trồng được bao nhiêu cây?", 24, 36],
    ["Anh có 25 viên bi. Em có số bi gấp 3 lần của anh. Tổng số bi của hai anh em là bao nhiêu?", 75, 100],
    ["Có 7 quả cam, số táo gấp 6 lần số cam. Có tất cả bao nhiêu quả?", 42, 49],
    ["Buổi sáng bán 30 kg gạo, buổi chiều bán gấp 2 lần buổi sáng. Cả hai buổi bán tất cả bao nhiêu kg gạo?", 60, 90],
    ["Con ngỗng nặng 6 kg, con lợn nặng gấp 9 lần con ngỗng. Hỏi cả hai con nặng tất cả bao nhiêu ki-lô-gam?", 54, 60],
    ["Ngăn trên có 14 quyển sách, ngăn dưới gấp 2 lần ngăn trên. Cả hai ngăn có bao nhiêu quyển sách?", 28, 42],
  ],
  SHARE_REMAINING: [
    ["Có 30 quả cam, mẹ để riêng 6 quả, còn lại chia đều vào 4 đĩa. Mỗi đĩa có bao nhiêu quả cam?", 24, 6],
    ["Cô có 50 quyển vở, cô tặng 8 quyển vở, số còn lại chia đều cho 6 bạn. Mỗi bạn được bao nhiêu quyển vở?", 42, 7],
    ["Có 40 cái bánh, bé ăn hết 4 cái, còn lại chia vào 6 hộp. Mỗi hộp có mấy cái bánh?", 36, 6],
    ["Một cửa hàng có 100 kg gạo, đã bán 37 kg gạo, số còn lại chia đều vào 7 túi. Mỗi túi có bao nhiêu kg gạo?", 63, 9],
    ["Có 25 viên bi, Nam lấy ra 5 viên bi, rồi chia đều cho 5 bạn. Mỗi bạn được mấy viên bi?", 20, 4],
    ["Có 62 quả trứng, bị vỡ 2 quả, còn lại chia đều vào 3 rổ. Mỗi rổ có bao nhiêu quả trứng?", 60, 20],
    ["Đàn có 45 con vịt, bán đi 9 con, còn lại chia đều vào 4 chuồng. Mỗi chuồng có bao nhiêu con vịt?", 36, 9],
    ["Lan có 18 bông hoa, Lan cho bạn 3 bông, số còn lại chia đều vào 5 lọ. Mỗi lọ có mấy bông hoa?", 15, 3],
    ["Có 80 bạn, lớp bớt đi 8 bạn, còn lại chia thành 9 nhóm. Mỗi nhóm có bao nhiêu bạn?", 72, 8],
  ],
};

for (const [form, rows] of Object.entries(TABLE)) {
  test(`tách được: ${form}`, () => {
    // Dòng s1 = 0 là cách viết máy KHÔNG được tách (đảo "mỗi", hoặc "gấp" đồ vật): chỉ đòi không sai.
    const usable = rows.filter((r) => r[1] > 0);
    assert.ok(usable.length >= 8);
    for (const [text, s1, result] of usable) assert.equal(walk(text, s1), result, text);
    for (const [text] of rows.filter((r) => r[1] === 0)) assert.equal(splitOf(text), undefined, text);
  });
}

test("quét số: mọi cặp nhỏ và vài số lớn, hai bài con luôn chấm được và ra đúng kết quả cả bài", () => {
  const small = [...Array.from({ length: 12 }, (_, i) => i + 1), 25, 100];
  let n = 0;
  for (const a of small) for (const b of small) {
    n++;
    assert.equal(walk(`Lan có ${a + b} bút, Mai có ít hơn Lan ${b} bút. Cả hai bạn có tất cả bao nhiêu bút?`, a), a + b + a);
    assert.equal(walk(`Tổ Một có ${a} cây, tổ Hai có nhiều hơn tổ Một ${b} cây. Cả hai tổ có bao nhiêu cây? Tính tổng.`.replace(" Tính tổng.", "").replace("có bao nhiêu", "có tất cả bao nhiêu"), a + b), a + a + b);
    if (a * b + a <= 1000) assert.equal(walk(`Lan có ${a} viên bi, Mai có gấp ${b} lần Lan. Cả hai bạn có tất cả bao nhiêu viên bi?`, a * b), a * b + a);
    if (a * b <= 1000) {
      assert.equal(walk(`Có ${a} hộp, mỗi hộp có ${b} cái bánh. Mẹ cho bà 1 cái bánh. Còn lại bao nhiêu cái bánh?`, a * b), a * b - 1);
      if (a * b + b <= 1000) assert.equal(walk(`Có ${a * b + b} quả cam, mẹ để riêng ${b} quả, còn lại chia đều vào ${a} đĩa. Mỗi đĩa có bao nhiêu quả cam?`, a * b), b);
    }
  }
  assert.ok(n > 100);
});

test("thứ tự hai lối ổn định và không phải lúc nào lối đúng cũng đứng đầu", () => {
  const rows = Object.values(TABLE).flat().filter((r) => r[1] > 0);
  const firsts = new Set(rows.map(([t]) => splitOf(t)!.first));
  assert.deepEqual([...firsts].sort(), [0, 1]);
  for (const [t] of rows) assert.deepEqual(splitOf(t), splitOf(t));
});

test("dùng tên và đơn vị khi chắc chắn", () => {
  const s = splitOf("Lan có 12 viên bi, Mai có nhiều hơn Lan 5 viên bi. Cả hai bạn có tất cả bao nhiêu viên bi?")!;
  assert.equal(s.options[s.first], "Mai có mấy viên bi");
  assert.equal(s.start, "Lan có 12 viên bi. Mai có nhiều hơn Lan 5 viên bi. Mai có bao nhiêu viên bi?");
  assert.equal(s.then, "Lan có 12 viên bi, Mai có {x} viên bi. Cả hai có tất cả bao nhiêu viên bi?");
});

test("không chắc thì không tách, vẫn giữ lời nhắn ngắn", () => {
  for (const text of [
    "17 : 5",
    // ai nhiều hơn ai ngược chiều: bộ đọc sẽ cộng nhầm
    "Lan có 12 bút, Lan có nhiều hơn Mai 5 bút. Cả hai bạn có tất cả bao nhiêu bút?",
    "Tổ Hai trồng 25 cây, tổ Hai trồng ít hơn tổ Một 5 cây. Cả hai tổ trồng tất cả bao nhiêu cây?",
    "Lan có 15 kẹo, Lan có số kẹo gấp 3 lần Mai. Cả hai bạn có tất cả bao nhiêu kẹo?",
    // bớt cả thùng, không phải bớt 2 món
    "Có 5 thùng, mỗi thùng 6 l dầu. Đã bán 2 thùng. Còn lại bao nhiêu lít dầu?",
    "Có 5 hộp, mỗi hộp 6 cái bánh. Cho 3 bạn. Còn lại bao nhiêu cái bánh?",
    // chia theo cỡ nhóm, hỏi số nhóm
    "Có 30 quả cam, để riêng 6 quả, còn lại chia thành các túi, mỗi túi 4 quả. Được mấy túi?",
    "Lan có 12 bút, Mai có nhiều hơn Lan 5 bút. Cả ba bạn có tất cả bao nhiêu bút?",
    "Lan có 12 bút, Mai có nhiều hơn Lan 5 bút. Cả hai bạn có tất cả bao nhiêu bút? Hãy giải thích.",
    "Lan có 12 bút, Mai có gấp đôi và nhiều hơn Lan 5 bút. Cả hai có tất cả bao nhiêu bút?",
  ]) {
    const v = gradingView(resolveProblemSpec(text));
    assert.equal(v.gradable, false, text);
    if (!v.gradable) { assert.equal(v.split, undefined, `${text} => ${JSON.stringify(v.split)}`); assert.ok(v.message.split(" ").length <= 8); }
  }
});
