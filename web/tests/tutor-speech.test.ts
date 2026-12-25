// Chữ trên vở sang lời đọc (docs/36). Mỗi dòng là một cách viết gặp trong bài.
import test from "node:test";
import assert from "node:assert/strict";
import { integerWords, spoken } from "../lib/tutor/speech.ts";

const table = (name: string, rows: [string, string][]) => test(name, () => {
  for (const [input, want] of rows) assert.equal(spoken(input), want, input);
});

table("số tự nhiên: mốt, tư, lăm, linh, không trăm", [
  ["0", "không"], ["5", "năm"], ["10", "mười"], ["11", "mười một"], ["14", "mười bốn"], ["15", "mười lăm"], ["20", "hai mươi"],
  ["21", "hai mươi mốt"], ["24", "hai mươi tư"], ["25", "hai mươi lăm"], ["55", "năm mươi lăm"], ["91", "chín mươi mốt"],
  ["100", "một trăm"], ["101", "một trăm linh một"], ["105", "một trăm linh năm"], ["104", "một trăm linh bốn"], ["115", "một trăm mười lăm"],
  ["121", "một trăm hai mươi mốt"], ["1000", "một nghìn"], ["1005", "một nghìn không trăm linh năm"], ["1050", "một nghìn không trăm năm mươi"],
  ["2024", "hai nghìn không trăm hai mươi tư"], ["100 000", "một trăm nghìn"], ["100000", "một trăm nghìn"], ["1.250.000", "một triệu hai trăm năm mươi nghìn"],
  ["1 000 020", "một triệu không trăm hai mươi"], ["3 000 000 000", "ba tỉ"], ["305 000", "ba trăm linh năm nghìn"], ["0912345678", "không chín một hai ba bốn năm sáu bảy tám"],
]);

table("số thập phân", [
  ["3,14", "ba phẩy mười bốn"], ["12,5", "mười hai phẩy năm"], ["0,05", "không phẩy không năm"], ["0,5 m", "không phẩy năm mét"],
  ["2,75", "hai phẩy bảy mươi lăm"], ["3,1415", "ba phẩy một bốn một năm"], ["3.5", "ba phẩy năm"], ["1,004", "một phẩy không không bốn"],
]);

table("phân số, hỗn số, ngày", [
  ["3/4", "ba phần tư"], ["1/2", "một phần hai"], ["1/4", "một phần tư"], ["5/14", "năm phần mười bốn"], ["7/24", "bảy phần hai mươi tư"],
  ["1 1/2", "một và một phần hai"], ["3/4 cái bánh", "ba phần tư cái bánh"], ["?/4", "mấy phần tư"], ["ngày 20/11", "ngày hai mươi tháng mười một"],
  ["Ngày 30/4/1975", "Ngày ba mươi tháng tư năm một nghìn chín trăm bảy mươi lăm"],
]);

table("đơn vị đo", [
  ["8 m", "tám mét"], ["5cm", "năm xăng-ti-mét"], ["cm²", "xăng-ti-mét vuông"], ["40 cm²", "bốn mươi xăng-ti-mét vuông"], ["6 m2", "sáu mét vuông"],
  ["8 m³", "tám mét khối"], ["2 dm³", "hai đề-xi-mét khối"], ["km/h", "ki-lô-mét trên giờ"], ["45 km/giờ", "bốn mươi lăm ki-lô-mét trên giờ"], ["5 m/s", "năm mét trên giây"],
  ["3 kg", "ba ki-lô-gam"], ["250 g", "hai trăm năm mươi gam"], ["2 l", "hai lít"], ["500 ml", "năm trăm mi-li-lít"], ["4 km", "bốn ki-lô-mét"],
  ["7 mm", "bảy mi-li-mét"], ["2 ha", "hai héc-ta"], ["15 000 đ", "mười lăm nghìn đồng"], ["? cm", "mấy xăng-ti-mét"], ["Đổi ra cm nhé.", "Đổi ra xăng-ti-mét nhé."],
  ["5 sách và 3 góc", "năm sách và ba góc"], ["(cm)", "xăng-ti-mét"],
]);

table("phần trăm, góc, thời gian", [
  ["20%", "hai mươi phần trăm"], ["12,5 %", "mười hai phẩy năm phần trăm"], ["90°", "chín mươi độ"], ["37°C", "ba mươi bảy độ xê"],
  ["7 giờ 15 phút", "bảy giờ mười lăm phút"], ["7h15", "bảy giờ mười lăm phút"], ["lúc 8:05", "lúc tám giờ năm phút"], ["lúc 9:00", "lúc chín giờ"], ["2h", "hai giờ"],
]);

table("phép tính", [
  ["(8 + 5) × 2 = ?", "tám cộng năm, tất cả nhân hai, bằng mấy"], ["85 : 4", "tám mươi lăm chia bốn"], ["8 + 5 = 13", "tám cộng năm bằng mười ba"],
  ["8+5=?", "tám cộng năm bằng mấy"], ["13 − 4", "mười ba trừ bốn"], ["13 - 4 = [ __ ]", "mười ba trừ bốn bằng mấy"], ["6 x 7", "sáu nhân bảy"], ["6×7=42", "sáu nhân bảy bằng bốn mươi hai"],
  ["12 ÷ 3", "mười hai chia ba"], ["8 + ? = 10", "tám cộng mấy bằng mười"], ["? × 4 = 20", "mấy nhân bốn bằng hai mươi"], ["5 + … = 9", "năm cộng mấy bằng chín"],
  ["2 × (8 + 5)", "hai nhân mở ngoặc tám cộng năm đóng ngoặc"], ["(20 − 6) : 2 = ?", "hai mươi trừ sáu, tất cả chia hai, bằng mấy"],
  ["5 < 7", "năm bé hơn bảy"], ["0,5 > 0,25", "không phẩy năm lớn hơn không phẩy hai mươi lăm"], ["3 m + 20 cm", "ba mét cộng hai mươi xăng-ti-mét"],
  ["8 m × 5 m = 40 m²", "tám mét nhân năm mét bằng bốn mươi mét vuông"], ["1/2 + 1/4", "một phần hai cộng một phần tư"], ["nửa chu vi (8 + 5)", "nửa chu vi mở ngoặc tám cộng năm đóng ngoặc"],
]);

table("công thức chữ", [
  ["S = a × h", "ét bằng a nhân hát"], ["P = (a + b) × 2", "pê bằng a cộng bê, tất cả nhân hai"], ["S = a × h : 2", "ét bằng a nhân hát chia hai"],
  ["V = a × b × c", "vê bằng a nhân bê nhân xê"], ["x + 3 = 8", "ích cộng ba bằng tám"], ["C = d × 3,14", "xê bằng đê nhân ba phẩy mười bốn"],
]);

table("chữ thường giữ nguyên, ký hiệu trang trí bỏ đi", [
  ["Chu vi là gì?", "Chu vi là gì?"], ["Con giỏi: thử tiếp nhé!", "Con giỏi: thử tiếp nhé!"], ["Bạn A có 3 quả cam.", "Bạn A có ba quả cam."],
  ["✓ Đúng rồi 🎉", "Đúng rồi"], ["Bước 1\nBước 2", "Bước một. Bước hai"], ["Từ apple là quả táo.", "Từ apple là quả táo."],
  ["Thế kỉ XX", "Thế kỉ hai mươi"], ["thứ 4", "thứ tư"], ["thứ 1", "thứ nhất"], ["8-12 tuổi", "tám đến mười hai tuổi"],
  ["Lớp 4 (khối tiểu học)", "Lớp bốn, khối tiểu học"], ["Hạt → cây non", "Hạt, cây non"], ["", ""],
]);

test("không còn chữ số nào trong lời đọc của một đề đầy đủ", () => {
  const out = spoken("Mảnh vườn dài 8 m, rộng 5 m. Diện tích 40 m², trồng rau 3/4 diện tích, thu 2,5 kg mỗi m².");
  assert.doesNotMatch(out, /[\d²³%/]/);
  assert.match(out, /tám mét/);
});

test("số rất lớn vẫn đọc được", () => {
  assert.equal(integerWords("1000000000000"), "một nghìn tỉ");
  assert.equal(integerWords("2000001"), "hai triệu không trăm linh một");
  assert.equal(integerWords("1234567890123456"), "một hai ba bốn năm sáu bảy tám chín không một hai ba bốn năm sáu");
});
