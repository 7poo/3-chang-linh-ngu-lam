// Câu kiểu trẻ gõ (docs/39): liền, viết thường, không dấu câu, không dấu, có lời thừa. Và câu không phải đề toán.
import { test } from "node:test";
import assert from "node:assert/strict";
import { openText } from "../lib/tutor/open.ts";
import { values } from "../lib/tutor/check.ts";
import { fmt } from "../lib/tutor/num.ts";

/** [câu bé gõ, đáp số cuối] */
const PROBLEMS: [string, string][] = [
  ["có 24 cái kẹo chia đều cho 6 bạn mỗi bạn được mấy cái", "4"],
  ["co 24 cai keo chia deu cho 6 ban moi ban duoc may cai", "4"],
  ["có 18 quả cam chia đều vào 3 đĩa mỗi đĩa có mấy quả", "6"],
  ["lớp có 36 bạn chia 4 tổ mỗi tổ mấy bạn", "9"],
  ["lop co 36 ban chia 4 to moi to may ban", "9"],
  ["có 30 cái bánh chia cho 5 bạn mỗi bạn mấy cái", "6"],
  ["lạc ơi có 40 viên bi chia đều cho 8 bạn mỗi bạn được mấy viên", "5"],
  ["7 nhân 8", "56"],
  ["7 nhan 8", "56"],
  ["7 x 8", "56"],
  ["7 nhân 8 bằng mấy", "56"],
  ["7 nhan 8 bang may", "56"],
  ["6*9", "54"],
  ["9 nhân 9 bằng bao nhiêu ạ", "81"],
  ["36 chia 4", "9"],
  ["36 chia 4 bằng mấy", "9"],
  ["45 chia 5 là bao nhiêu", "9"],
  ["125 cộng 378", "503"],
  ["125 cong 378 bang may", "503"],
  ["500 trừ 137", "363"],
  ["23 nhân 4", "92"],
  ["đố lạc 8 nhân 7", "56"],
  ["con không biết làm bài 1/2 + 1/3", "5/6"],
  ["con khong biet lam bai 1/2 + 1/3", "5/6"],
  ["giải giúp con 1/2 - 1/3", "1/6"],
  ["giai giup con 1/2 x 3/4", "3/8"],
  ["tính giúp mình 125 + 378 với", "503"],
  ["bài này khó quá 456 - 198", "258"],
  ["làm sao tính 34 x 6", "204"],
  ["con không hiểu 72 : 8", "9"],
  ["7 x 6 giúp con với", "42"],
  ["cho con hỏi 9 x 4 bằng mấy ạ", "36"],
  ["1/4 cộng 2/4", "3/4"],
  ["lan có 12 cái kẹo cho nam 5 cái hỏi lan còn mấy cái", "7"],
  ["lan co 12 cai keo cho nam 5 cai hoi lan con may cai", "7"],
  ["Lan có 12 cái kẹo cho Nam 5 cái. Hỏi Lan còn mấy cái kẹo?", "7"],
  ["an có 15 viên bi bình cho thêm 8 viên hỏi an có tất cả bao nhiêu viên", "23"],
  ["an co 15 vien bi binh cho them 8 vien hoi an co tat ca bao nhieu vien", "23"],
  ["mỗi hộp có 6 bút 4 hộp có bao nhiêu bút", "24"],
  ["moi hop co 6 but 4 hop co bao nhieu but", "24"],
  ["mỗi túi có 5 quả cam 3 túi có mấy quả cam", "15"],
  ["mẹ mua 3 túi cam mỗi túi 5 quả hỏi mẹ mua tất cả bao nhiêu quả cam", "15"],
  ["me mua 3 tui cam moi tui 5 qua hoi me mua tat ca bao nhieu qua cam", "15"],
  ["có 4 hộp bút mỗi hộp 6 cái hỏi có tất cả bao nhiêu cái bút", "24"],
  ["hình chữ nhật dài 8cm rộng 5cm tính chu vi", "26"],
  ["hinh chu nhat dai 8cm rong 5cm tinh chu vi", "26"],
  ["tính diện tích hình vuông cạnh 6 cm", "36"],
  ["hinh vuong canh 6cm tinh dien tich", "36"],
  ["con không biết làm bài này hình chữ nhật dài 9cm rộng 4cm tính diện tích", "36"],
  ["giúp con với có 20 cái kẹo chia đều cho 4 bạn mỗi bạn được mấy cái", "5"],
];

/** Không phải đề toán (hoặc chưa đủ để giải): không được dựng thành bài tính. */
const NOT_PROBLEMS = [
  "con 9 tuổi học lớp 4",
  "con được 10 điểm 2 môn vui quá",
  "lạc ơi 2 ngày nữa là sinh nhật con 9 tuổi",
  "con có 2 con mèo 1 con chó",
  "hôm nay con dậy lúc 6 giờ 30",
  "vì sao trời mưa",
  "kể cho tớ chuyện 3 chú heo và 7 chú lùn",
  "làm trò chơi bảng nhân 7 và 8",
  "con không biết làm bài",
  "con buồn quá",
  "bảng nhân 7",
  "lớp 4 có khó hơn lớp 3 không",
  "xem phim 2 tiếng mẹ mắng 1 lần",
  "con thích số 7 và số 8",
  "1 2 3 4 5",
  "nhà con số 12 ngõ 34",
  "ngày 20 tháng 11 con tặng hoa cô",
  "trận đấu tỉ số 3 - 1 đội con thắng",
];

test("ít nhất 60 câu kiểu trẻ gõ", () => {
  assert.ok(PROBLEMS.length + NOT_PROBLEMS.length >= 60);
});

test("đề toán gõ liền được nhận và đúng đáp số", () => {
  const wrong: string[] = [];
  for (const [text, expected] of PROBLEMS) {
    const r = openText(text);
    if (r?.kind !== "lesson") { wrong.push(`${text} -> ${r?.kind ?? "null"}`); continue; }
    const last = r.lesson.steps.map((x) => x.ask).filter((x) => x?.kind === "number").at(-1);
    const v = last?.kind === "number" ? values(r.lesson).get(last.answer) : undefined;
    const got = v ? fmt(v, expected.includes("/") ? "fraction" : "decimal") : "không có đáp số";
    if (got !== expected) wrong.push(`${text} -> ${got}`);
  }
  assert.deepEqual(wrong, []);
});

test("câu không phải đề toán không bị nhận nhầm", () => {
  const taken = NOT_PROBLEMS.filter((t) => { const r = openText(t); return r?.kind === "lesson" && r.lesson.subject === "toan"; });
  assert.deepEqual(taken, []);
});

test("gõ nửa dấu nửa không vẫn mở được bài, đúng đáp số", async () => {
  const { finalAsk } = await import("../lib/tutor/similar.ts");
  const cases: [string, number][] = [
    ["Ti có 15 viên bi, cho bạn 6 viên hoi con may vien", 9],
    ["Ti co 15 vien bi cho ban 6 vien hoi con may vien", 9],
    ["An có 12 cái kẹo, cho em 5 cái hoi con may cai", 7],
    ["Lan có 8 bông hoa, me cho them 7 bông hoi co tat ca may bông", 15],
    ["Mẹ co 20 quả cam, biếu bà 8 quả. Hoi me con lại mấy quả", 12],
    ["Có 24 cái bánh chia deu cho 6 bạn, moi ban duoc may cái", 4],
    ["moi hộp có 6 bút, 4 hộp co bao nhieu bút", 24],
    ["Binh có 9 quyển vở, được tặng them 5 quyển hoi binh co may quyển", 14],
    ["Nam co 30 viên bi, an mất 4 viên hoi nam con bao nhiêu viên", 26],
    ["co 36 học sinh xep deu vao 4 hàng, moi hàng co may bạn", 9],
    ["5 đĩa, moi đĩa có 3 quả cam hoi co tat ca may quả cam", 15],
    ["An có 40 cái tem, Bình có it hơn An 12 cái hoi Bình có may cái", 28],
    ["Có 45 quyển sách xep đều vào 5 ngăn hoi moi ngăn co may quyển", 9],
    ["Sợi dây dài 35 cm cắt di 12 cm hoi con lai may cm", 23],
    ["Kho co 120 bao gạo, chở di 45 bao hoi kho con bao nhiêu bao", 75],
    ["Hà co 18 cái kẹo, an mất 5 cái hoi con may cái", 13],
    ["Me mua 24 quả trứng, làm vo 3 quả hoi con may quả", 21],
    ["Lớp co 32 bạn chia deu thanh 4 tổ hoi moi tổ co may bạn", 8],
    ["Có 6 túi, moi túi co 5 viên bi. hoi co tat ca bao nhieu viên bi", 30],
    ["Na co 14 viên kẹo, cho em 5 viên. hoi Na con may viên", 9],
  ];
  for (const [problem, value] of cases) {
    const r = openText(problem);
    assert.equal(r?.kind, "lesson", problem);
    assert.equal(finalAsk((r as { lesson: Parameters<typeof finalAsk>[0] }).lesson)?.value.n, value, problem);
  }
  for (const text of ["con 9 tuổi, nhà con ở số 12", "hôm nay con được 2 điểm 10 vui quá", "con may mắn lắm, con có 2 con mèo và 3 con cá", "hoi con có mấy anh em, con có 1 anh 2 chị",
    "lớp 4 có 2 bạn hay trêu con", "8 giờ tối con đi ngủ, 6 giờ sáng con dậy", "con may áo cho búp bê hết 2 ngày, hoi 5 tối", "mai con thi 3 môn, con lo ca 2 đem rồi"]) assert.notEqual(openText(text)?.kind, "lesson", text);
});
