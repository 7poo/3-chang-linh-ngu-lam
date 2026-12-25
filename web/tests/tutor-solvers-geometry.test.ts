// Bộ giải hình và đo lường: đáp số viết tay độc lập, thử số ngẫu nhiên theo dạng, và các đề bẫy phải trả null/ask.
import assert from "node:assert/strict";
import test from "node:test";
import { solvers as geo, samples as geoSamples } from "../lib/tutor/solvers/geometry.ts";
import { solvers as mea, samples as meaSamples } from "../lib/tutor/solvers/measure.ts";
import { checkLesson, values } from "../lib/tutor/check.ts";
import { answer, type State } from "../lib/tutor/engine.ts";
import { view } from "../lib/tutor/view.ts";
import { fmt } from "../lib/tutor/num.ts";
import type { Lesson, SolveResult } from "../lib/tutor/contract.ts";

/** Đúng như thứ tự ghép: hình trước, đo lường sau. Hai bộ giải không được cùng nhận một đề. */
function solve(text: string): SolveResult {
  const a = geo[0].solve(text), b = mea[0].solve(text);
  assert.ok(!(a && b), `hai bộ giải cùng nhận: ${text}`);
  return a ?? b;
}

const fill = (l: Lesson, s: string) => s.replace(/\{([a-z0-9_]+)(\.u)?\}/g, (_, id: string, u?: string) => fmt(values(l).get(id)!) + (u ? ` ${l.nums.find((n) => n.id === id)!.unit}` : ""));
/** Đáp án của câu hỏi cuối, viết như bé thấy. */
function final(l: Lesson): string {
  const a = [...l.steps].reverse().find((s) => s.ask)!.ask!;
  if (a.kind === "number") return fmt(values(l).get(a.answer)!);
  if (a.kind === "choice") return fill(l, a.options.find((o) => o.id === a.answer)!.label);
  return a.answer.join(",");
}
/** Mọi đáp án số trong bài, theo thứ tự hỏi. */
const answers = (l: Lesson) => l.steps.flatMap((s) => (s.ask?.kind === "number" ? [fmt(values(l).get(s.ask.answer)!)] : []));

/** Chơi hết bài bằng máy chạy thật: mọi đáp án đúng phải được nhận và bài phải kết thúc. */
function play(l: Lesson): void {
  let s: State = { id: "t", lesson: l, results: {} };
  for (const st of l.steps) {
    const a = st.ask;
    if (!a) continue;
    const value = a.kind === "number" ? fmt(values(l).get(a.answer)!) : a.kind === "choice" ? a.answer : a.answer;
    const r = answer(s, st.id, value);
    assert.ok(r.reply.ok, `${l.problem} / ${st.title}: ${JSON.stringify(value)} -> ${JSON.stringify(r.reply).slice(0, 120)}`);
    s = r.state;
  }
  assert.ok(view(s).end, l.problem);
}

/** Bước nào có câu hỏi cũng phải làm hình đổi: hình của bước, hoặc hình hiện kết quả sau khi trả lời. */
function moves(l: Lesson): void {
  let last = "";
  for (const st of l.steps) {
    const key = (c?: typeof st.board) => (c ? JSON.stringify(c) : "");
    if (st.ask) assert.ok(st.after?.board ? key(st.after.board) !== key(st.board) : st.board && key(st.board) !== last, `hình đứng yên: ${l.problem} / ${st.title}`);
    last = key(st.after?.board) || key(st.board) || last;
  }
}
/** Lời đọc to: không ký hiệu phép tính. */
function spoken(l: Lesson): void {
  for (const st of l.steps) {
    const said = [st.say, st.after?.say, st.help.again, st.help.draw?.say, ...(st.ask?.hints ?? []), ...(st.help.split ?? []).map((m) => m.say), ...(st.help.example ?? []).map((m) => m.say)];
    for (const t of said) assert.ok(!t || !/ [×+−=:] /.test(t), `lời đọc có ký hiệu: ${t}`);
  }
}

function good(text: string, twin = true): Lesson {
  const r = solve(text);
  assert.ok(r && "lesson" in r, `không giải được: ${text} -> ${JSON.stringify(r)}`);
  const l = r.lesson;
  assert.deepEqual(checkLesson(l), [], text);
  assert.ok(l.steps.length >= (l.kind === "thoi-gian-troi" ? 2 : 3) && l.steps.length <= 6, `${l.steps.length} bước: ${text}`);
  assert.equal(l.problem, text.normalize("NFC").trim());
  play(l);
  moves(l);
  spoken(l);
  if (twin) {
    assert.ok(l.twin, `thiếu twin: ${text}`);
    const t = solve(l.twin);
    assert.ok(t && "lesson" in t, `twin không giải được: ${l.twin} (từ ${text})`);
    assert.deepEqual(checkLesson(t.lesson), [], l.twin);
    assert.equal(t.lesson.kind, l.kind, `twin khác dạng: ${l.twin}`);
  }
  return l;
}

const CASES: [string, string][] = [
  // chữ nhật
  ["Một mảnh vườn hình chữ nhật có chiều dài 8 m, chiều rộng 5 m. Tính chu vi mảnh vườn đó.", "26"],
  ["Mot manh vuon hinh chu nhat co chieu dai 8m, chieu rong 5m. Tinh chu vi manh vuon do", "26"],
  ["Một cái sân hình chữ nhật dài 25 m, rộng 14 m. Tính diện tích cái sân.", "350"],
  ["Bài 3: Tính diện tích hình chữ nhật có chiều dài 15cm và chiều rộng 9cm.", "135"],
  ["Hình chữ nhật có chiều dài 7 cm, chiều rộng 4 cm. Tính chu vi và diện tích hình đó.", "28"],
  ["Một tờ giấy hình chữ nhật có chiều dài 30 cm, chiều rộng 2 dm. Tính diện tích tờ giấy.", "600"],
  ["Một thửa ruộng hình chữ nhật có chiều dài 1 km, chiều rộng 500 m. Tính chu vi thửa ruộng.", "3000"],
  ["Một hình chữ nhật có chiều dài 2,5 m, chiều rộng 1,2 m. Tính diện tích.", "3"],
  ["Một hình chữ nhật có chiều dài 8 m, chiều rộng 6 m. Tính chu vi theo đơn vị dm.", "280"],
  ["Một hình chữ nhật có chiều dài, chiều rộng lần lượt là 12 cm và 7 cm. Tính chu vi.", "38"],
  ["Nhà bác Nam có mảnh vườn hình chữ nhật dài 12 m, rộng 8 m. Tính diện tích mảnh vườn.", "96"],
  ["Một hình chữ nhật có nửa chu vi 20 cm, chiều dài 12 cm. Tính diện tích.", "96"],
  ["Một hình chữ nhật có chu vi 30 cm, chiều dài 9 cm. Tính chiều rộng.", "6"],
  ["Một hình chữ nhật có chu vi 40 m, chiều rộng 6 m. Tính chiều dài.", "14"],
  ["Một hình chữ nhật có diện tích 48 cm2, chiều rộng 6 cm. Tính chiều dài.", "8"],
  ["Một hình chữ nhật có diện tích 72 m², chiều dài 9 m. Tính chu vi hình đó.", "34"],
  ["Một hình chữ nhật có chu vi 26 cm, chiều dài 8 cm. Tính diện tích.", "40"],
  ["Một hình chữ nhật có chiều rộng 6 cm, chiều dài gấp đôi chiều rộng. Tính diện tích.", "72"],
  ["Một mảnh đất hình chữ nhật có chiều rộng 5 m, chiều dài gấp 3 lần chiều rộng. Tính chu vi mảnh đất.", "40"],
  ["Một hình chữ nhật có chiều dài 12 cm, chiều rộng bằng 1/2 chiều dài. Tính chu vi.", "36"],
  ["Một hình chữ nhật có chiều dài 12 cm, chiều rộng bằng một nửa chiều dài. Tính diện tích.", "72"],
  ["Một hình chữ nhật có chiều dài 12 cm, chiều rộng kém chiều dài 3 cm. Tính diện tích.", "108"],
  ["Một hình chữ nhật có chiều rộng 7 m, chiều dài hơn chiều rộng 4 m. Tính chu vi.", "36"],
  ["Một hình chữ nhật có chu vi 30 m, chiều dài hơn chiều rộng 3 m. Tính diện tích hình đó.", "54"],
  ["Một hình chữ nhật có nửa chu vi 45 cm, chiều rộng bằng 2/3 chiều dài. Tính diện tích.", "486"],
  ["Một hình chữ nhật có chu vi 48 cm, chiều dài gấp 3 lần chiều rộng. Tính diện tích.", "108"],
  ["Một hình chữ nhật có nửa chu vi 25 m, chiều dài gấp rưỡi chiều rộng. Tính diện tích.", "150"],
  // vuông
  ["Tính chu vi hình vuông có cạnh 9 cm.", "36"],
  ["Tính diện tích hình vuông cạnh 5 cm", "25"],
  ["tinh dien tich hinh vuong canh 12m", "144"],
  ["Một viên gạch hình vuông có cạnh 30 cm. Tính diện tích viên gạch.", "900"],
  ["Một hình vuông có chu vi 28 cm. Tính diện tích hình vuông đó.", "49"],
  ["Một hình vuông có chu vi 24 dm. Tính cạnh", "6"],
  ["Tính chu vi và diện tích hình vuông cạnh 4 cm", "16"],
  ["Tính chu vi hình vuông cạnh 2,5 m", "10"],
  // tam giác, thang, bình hành, thoi
  ["Một tam giác có đáy 12 cm và chiều cao 7 cm. Tính diện tích tam giác đó.", "42"],
  ["Tính diện tích hình tam giác có độ dài đáy là 9 cm, chiều cao là 5 cm", "22,5"],
  ["Một tam giác có đáy 2 dm và chiều cao 15 cm. Tính diện tích.", "150"],
  ["Tam giác vuông có hai cạnh góc vuông 6 cm và 8 cm. Tính diện tích", "24"],
  ["Một tam giác có ba cạnh là 3 cm, 4 cm và 5 cm. Tính chu vi", "12"],
  ["Tính chu vi tam giác đều cạnh 6 cm", "18"],
  ["Một hình thang có đáy lớn 14 cm, đáy bé 10 cm, chiều cao 6 cm. Tính diện tích hình thang đó.", "72"],
  ["Hình thang có hai đáy lần lượt là 9 m và 5 m, chiều cao 4 m. Tính diện tích hình thang.", "28"],
  ["Một hình bình hành có đáy 12 cm, chiều cao 5 cm. Tính diện tích", "60"],
  ["Hình thoi có hai đường chéo là 6 cm và 8 cm. Tính diện tích hình thoi", "24"],
  // tròn
  ["Tính diện tích hình tròn có bán kính 5 cm.", "78,5"],
  ["Tính chu vi hình tròn bán kính 5 cm", "31,4"],
  ["Tính chu vi hình tròn có đường kính 10 m", "31,4"],
  ["Hình tròn có đường kính 10 cm. Tính diện tích.", "78,5"],
  // khối
  ["Một hình hộp chữ nhật có chiều dài 8 cm, chiều rộng 5 cm, chiều cao 4 cm. Tính thể tích hình đó.", "160"],
  ["Tính diện tích xung quanh của hình hộp chữ nhật có chiều dài 6 cm, chiều rộng 4 cm, chiều cao 3 cm", "60"],
  ["Tính diện tích toàn phần của hình hộp chữ nhật có chiều dài 6 cm, chiều rộng 4 cm, chiều cao 3 cm", "108"],
  ["Tính thể tích hình lập phương cạnh 4 cm", "64"],
  ["Một hình lập phương cạnh 5 dm. Tính diện tích toàn phần.", "150"],
  ["Tính diện tích xung quanh hình lập phương có cạnh 3 m", "36"],
  // góc, trung điểm
  ["Góc 120 độ là góc gì?", "Góc tù"],
  ["Góc 35° là góc gì?", "Góc nhọn"],
  ["Góc 90 độ là góc gì?", "Góc vuông"],
  ["Góc 180 độ là góc gì?", "Góc bẹt"],
  ["M là trung điểm của đoạn thẳng AB, AB = 8 cm. Tính AM", "4"],
  ["Cho đoạn thẳng CD dài 14 cm. I là trung điểm của đoạn thẳng CD. Tính độ dài đoạn thẳng ID.", "7"],
  ["O là trung điểm đoạn thẳng AB. AO = 6 cm. Tính độ dài đoạn thẳng AB.", "12"],
  // đổi đơn vị
  ["3 m 5 cm = ... cm", "305"],
  ["3m5cm = ? cm", "305"],
  ["Đổi 5,2 km ra m", "5200"],
  ["Đổi 5.2 km sang m", "5200"],
  ["4500 g = ... kg", "4,5"],
  ["Đổi 2 tấn 3 tạ ra kg", "2300"],
  ["4 dm2 5 cm2 = ... cm2", "405"],
  ["3 m² = ... dm²", "300"],
  ["Viết số thích hợp vào chỗ chấm: 7 km 20 m = ... m", "7020"],
  ["2 giờ 15 phút = ... phút", "135"],
  ["2 gio 15 phut = ... phut", "135"],
  ["3 giờ = ... phút", "180"],
  ["2 ngày = ... giờ", "48"],
  ["1 tuần = ... ngày", "7"],
  ["2 l = ... ml", "2000"],
  ["3500 ml = ... l", "3,5"],
  ["3 m 5 cm = ... m", "3,05"],
  ["5 km bằng bao nhiêu mét?", "5000"],
  ["135 phút = ... giờ ... phút", "15"],
  ["350 cm = ... m ... cm", "50"],
  // so sánh, cộng trừ
  ["So sánh 3 m 5 cm và 350 cm", "<"],
  ["So sánh 3 kg và 2900 g", ">"],
  ["Điền dấu >, <, =: 2 giờ ... 120 phút", "="],
  ["2 m 30 cm + 45 cm = ... cm", "275"],
  ["1 kg - 300 g = ... g", "700"],
  ["5 km + 200 m = ... m", "5200"],
  ["1 giờ - 25 phút = ... phút", "35"],
  // thời gian, đồng hồ
  ["Từ 7 giờ 15 phút đến 8 giờ 5 phút là bao lâu?", "50"],
  ["Từ 8 giờ đến 10 giờ 30 phút là bao nhiêu phút?", "150"],
  ["Từ 7h đến 9h là bao lâu?", "2"],
  ["Một bạn đi học từ 7h đến 10h30. Hỏi bạn đi học trong bao lâu?", "30"],
  ["Từ 2 giờ chiều đến 4 giờ 20 phút chiều là bao nhiêu phút?", "140"],
  ["Lan bắt đầu làm bài lúc 7 giờ 30 phút, làm trong 50 phút. Hỏi Lan làm xong lúc mấy giờ?", "20"],
  ["Bé học bài lúc 7 giờ, học trong 45 phút. Hỏi bé học xong lúc mấy giờ?", "45"],
  ["8 giờ kém 15 phút là mấy giờ mấy phút?", "45"],
  ["Đồng hồ kim giờ chỉ số 3, kim phút chỉ số 12. Hỏi đồng hồ chỉ mấy giờ?", "3"],
  // chuyển động
  ["Một ô tô đi với vận tốc 45 km/giờ trong 3 giờ. Tính quãng đường ô tô đi được.", "135"],
  ["Một người đi xe đạp đi quãng đường 24 km trong 2 giờ. Tính vận tốc của người đó", "12"],
  ["Một ô tô đi quãng đường 120 km với vận tốc 40 km/giờ. Hỏi ô tô đi hết bao lâu?", "3"],
  ["Một ô tô đi với vận tốc 60 km/giờ trong 1 giờ 30 phút. Tính quãng đường", "90"],
  ["Một người đi bộ với vận tốc 80 m/phút trong 15 phút. Tính quãng đường người đó đi được.", "1200"],
  ["Một người đi quãng đường 2 km với vận tốc 4 km/h. Hỏi đi hết bao nhiêu phút?", "30"],
  ["Quãng đường AB dài 180 km. Cùng lúc, một ô tô đi từ A đến B với vận tốc 50 km/giờ và một xe máy đi từ B đến A với vận tốc 40 km/giờ. Hỏi sau mấy giờ hai xe gặp nhau?", "2"],
  ["Hai xe cách nhau 150 km, cùng khởi hành một lúc và đi ngược chiều với vận tốc 35 km/giờ và 40 km/giờ. Hỏi sau mấy giờ hai xe gặp nhau?", "2"],
  ["Hai xe cùng xuất phát một lúc cách nhau 30 km. Xe máy đi trước với vận tốc 40 km/giờ, ô tô đuổi theo với vận tốc 55 km/giờ. Hỏi sau mấy giờ ô tô đuổi kịp xe máy?", "2"],
  // tiền, bản đồ
  ["Mẹ có 2 tờ 10000 đồng và 3 tờ 5000 đồng. Hỏi mẹ có tất cả bao nhiêu tiền?", "35 000"],
  ["An có 4 tờ 2 000 đồng. Hỏi An có bao nhiêu tiền?", "8000"],
  ["Trên bản đồ tỉ lệ 1 : 1000, quãng đường đo được 5 cm. Hỏi độ dài thật là bao nhiêu mét?", "50"],
  ["Trên bản đồ tỉ lệ 1:500000, quãng đường AB đo được 4 cm. Hỏi độ dài thật của quãng đường AB là bao nhiêu km?", "20"],
  ["Trên bản đồ tỉ lệ 1/500000, quãng đường thật dài 60 km. Hỏi trên bản đồ quãng đường đó dài bao nhiêu cm?", "12"],
  // vòng 2: cách nói mới, mỗi loại ít nhất ba kiểu
  ["Đổi 3 m 5 cm ra xăng-ti-mét", "305"],
  ["4 cm 2 mm bằng bao nhiêu mi-li-mét?", "42"],
  ["Đổi 2 m² sang đề-xi-mét vuông", "200"],
  ["3 ki-lô-gam 50 gam = ... gam", "3050"],
  ["Đổi 5 mét vuông ra xăng-ti-mét vuông", "50000"],
  ["Bể nước hình hộp chữ nhật dài 2 m, rộng 1,5 m, cao 1 m. Tính thể tích bể.", "3"],
  ["Một bể nước hình hộp chữ nhật có chiều dài 2 m, chiều rộng 1,5 m, chiều cao 1 m. Bể đó chứa được bao nhiêu lít nước?", "3000"],
  ["Một thùng hình lập phương cạnh 4 dm. Hỏi thùng chứa được bao nhiêu lít?", "64"],
  ["Một bể cá hình hộp chữ nhật dài 8 dm, rộng 5 dm, cao 4 dm. Hỏi bể chứa được nhiều nhất bao nhiêu lít nước?", "160"],
  ["Hai xe cách nhau 180 km đi ngược chiều, vận tốc 40 km/giờ và 50 km/giờ. Sau mấy giờ gặp nhau?", "2"],
  ["Hai xe đi ngược chiều nhau trên quãng đường 180 km, vận tốc 40 km/giờ và 50 km/giờ. Hỏi sau bao lâu hai xe gặp nhau?", "2"],
  ["Hai xe cách nhau 100 km, đi ngược chiều với vận tốc 30 km/giờ và 20 km/giờ. Hỏi sau mấy giờ gặp nhau?", "2"],
  ["Bắt đầu lúc 7 giờ 45 phút, tan học lúc 10 giờ 20 phút. Buổi học kéo dài bao lâu?", "35"],
  ["An bắt đầu đi lúc 6 giờ 50 phút, đến trường lúc 7 giờ 15 phút. Hỏi An đi mất bao lâu?", "25"],
  ["Buổi xem phim bắt đầu lúc 8 giờ, kết thúc lúc 9 giờ 45 phút. Hỏi buổi xem phim kéo dài bao lâu?", "45"],
  ["Từ 7 giờ 15 phút đến 10 giờ 50 phút là bao lâu?", "35"],
  ["Một hình vuông có diện tích 36 cm2. Tính cạnh.", "6"],
  ["Hình vuông có diện tích 49 m². Tính chu vi hình vuông đó.", "28"],
  ["Tính cạnh của hình vuông có diện tích 81 dm2", "9"],
  ["Một tam giác có hai góc là 50 độ và 60 độ. Tính góc còn lại.", "70"],
  ["Tam giác ABC có góc A bằng 90°, góc B bằng 35°. Tính số đo góc C.", "55"],
  ["Một tam giác vuông có một góc nhọn 35 độ. Tính góc còn lại.", "55"],
  ["Phòng học dài 8 m, rộng 6 m, lát gạch vuông cạnh 40 cm, cần bao nhiêu viên?", "300"],
  ["Một căn phòng hình chữ nhật có chiều dài 6 m, chiều rộng 4 m. Người ta lát nền bằng gạch hình vuông cạnh 40 cm. Hỏi cần bao nhiêu viên gạch?", "150"],
  ["Nền nhà dài 9 m và rộng 6 m được lát bằng viên gạch vuông có cạnh 3 dm. Hỏi phải dùng bao nhiêu viên gạch? Diện tích mạch vữa không đáng kể.", "600"],
  ["mảnh vườn dài 20 m rộng 15 m, ở giữa đào ao hình vuông cạnh 5 m, diện tích còn lại là bao nhiêu", "275"],
  ["Một mảnh vườn hình chữ nhật dài 20 m, rộng 15 m. Ở giữa vườn người ta đào một cái ao hình vuông cạnh 5 m. Tính diện tích đất còn lại.", "275"],
  ["Một khu đất hình chữ nhật có chiều dài 30 m, chiều rộng 20 m. Bên trong khu đất người ta xây một bể nước hình chữ nhật dài 4 m, rộng 3 m. Tính diện tích còn lại của khu đất.", "588"],
  ["Một hộp hình lập phương cạnh 5 cm. Tính diện tích xung quanh của hộp.", "100"],
  ["Một thùng dạng hình hộp chữ nhật có chiều dài 5 dm, chiều rộng 3 dm, chiều cao 4 dm. Tính diện tích xung quanh cái thùng.", "64"],
];

test(`đáp số đúng cho ${CASES.length} đề viết tay, bài qua cổng kiểm và chơi được`, () => {
  assert.ok(CASES.length >= 100);
  const wrong: string[] = [];
  for (const [text, want] of CASES) {
    try {
      const got = final(good(text));
      if (got.replace(/ /g, "") !== want.replace(/ /g, "")) wrong.push(`${text} -> ${got}, cần ${want}`);
    } catch (e) { wrong.push((e as Error).message.slice(0, 400)); }
  }
  assert.deepEqual(wrong, []);
});

test("mẫu cho agent khác giải đúng như ghi", () => {
  for (const m of [...geoSamples, ...meaSamples]) {
    const l = good(m.text);
    assert.equal(l.kind, m.kind, m.text);
    assert.equal(final(l).replace(/ /g, ""), m.answer.replace(/ /g, ""), m.text);
  }
});

// ---- Số ngẫu nhiên theo dạng ----------------------------------------------------------------------------------------
let seed = 7;
const rnd = (a: number, b: number) => { seed = (seed * 48271) % 2147483647; return a + (seed % (b - a + 1)); };
/** Viết số thập phân kiểu Việt Nam, không nhóm chữ số. */
const vn = (v: number) => String(Math.round(v * 1000) / 1000).replace(".", ",");
const same = (a: string, v: number) => Math.abs(Number(a.replace(/ /g, "").replace(",", ".")) - v) < 1e-9;

const KINDS: [string, () => [string, number]][] = [
  ["chu vi chữ nhật", () => { const w = rnd(2, 40), l = w + rnd(1, 30); return [`Một hình chữ nhật có chiều dài ${l} cm, chiều rộng ${w} cm. Tính chu vi.`, 2 * (l + w)]; }],
  ["diện tích chữ nhật", () => { const w = rnd(2, 20), l = w + rnd(1, 20); return [`Sân hình chữ nhật dài ${l} m, rộng ${w} m. Tính diện tích.`, l * w]; }],
  ["cả hai", () => { const w = rnd(2, 12), l = w + rnd(1, 3); return [`Hình chữ nhật có chiều dài ${l} cm, chiều rộng ${w} cm. Tính chu vi và diện tích.`, l * w]; }],
  ["chiều rộng từ chu vi", () => { const w = rnd(2, 40), l = w + rnd(1, 30); return [`Hình chữ nhật có chu vi ${2 * (l + w)} m, chiều dài ${l} m. Tính chiều rộng.`, w]; }],
  ["diện tích từ chu vi", () => { const w = rnd(2, 40), l = w + rnd(1, 30); return [`Hình chữ nhật có chu vi ${2 * (l + w)} m, chiều rộng ${w} m. Tính diện tích.`, l * w]; }],
  ["cạnh từ diện tích", () => { const w = rnd(2, 20), l = w + rnd(1, 20); return [`Hình chữ nhật có diện tích ${l * w} cm2, chiều dài ${l} cm. Tính chiều rộng.`, w]; }],
  ["hơn kém", () => { const w = rnd(3, 40), d = rnd(1, 20); return [`Hình chữ nhật có chu vi ${2 * (2 * w + d)} cm, chiều dài hơn chiều rộng ${d} cm. Tính diện tích.`, (w + d) * w]; }],
  ["gấp lần", () => { const w = rnd(2, 30), k = rnd(2, 5); return [`Hình chữ nhật có nửa chu vi ${w * (k + 1)} m, chiều dài gấp ${k} lần chiều rộng. Tính diện tích.`, w * w * k]; }],
  ["phân số", () => { const u = rnd(2, 20); return [`Hình chữ nhật có chiều dài ${5 * u} cm, chiều rộng bằng 3/5 chiều dài. Tính chu vi.`, 16 * u]; }],
  ["vuông chu vi", () => { const a = rnd(2, 90); return [`Tính chu vi hình vuông có cạnh ${a} cm`, 4 * a]; }],
  ["vuông diện tích", () => { const a = rnd(2, 40); return [`Tính diện tích hình vuông có cạnh ${a} m`, a * a]; }],
  ["vuông từ chu vi", () => { const a = rnd(2, 40); return [`Hình vuông có chu vi ${4 * a} cm. Tính diện tích.`, a * a]; }],
  ["tam giác", () => { const a = rnd(3, 60), h = rnd(2, 40); return [`Tam giác có đáy ${a} cm, chiều cao ${h} cm. Tính diện tích.`, (a * h) / 2]; }],
  ["hình thang", () => { const b = rnd(2, 30), a = b + rnd(1, 20), h = rnd(2, 20); return [`Hình thang có đáy lớn ${a} m, đáy bé ${b} m, chiều cao ${h} m. Tính diện tích.`, ((a + b) * h) / 2]; }],
  ["bình hành", () => { const a = rnd(3, 60), h = rnd(2, 40); return [`Hình bình hành có đáy ${a} dm, chiều cao ${h} dm. Tính diện tích.`, a * h]; }],
  ["hình thoi", () => { const m = rnd(2, 40), n = rnd(2, 40); return [`Hình thoi có hai đường chéo là ${m} cm và ${n} cm. Tính diện tích.`, (m * n) / 2]; }],
  ["chu vi tam giác", () => { const a = rnd(5, 30), b = a + rnd(0, 4), c = a + rnd(0, 4); return [`Tam giác có ba cạnh là ${a} cm, ${b} cm và ${c} cm. Tính chu vi.`, a + b + c]; }],
  ["chu vi tròn", () => { const r = rnd(2, 50); return [`Tính chu vi hình tròn có bán kính ${r} cm`, Math.round(2 * r * 314) / 100]; }],
  ["diện tích tròn", () => { const r = rnd(2, 50); return [`Tính diện tích hình tròn có đường kính ${2 * r} cm`, Math.round(r * r * 314) / 100]; }],
  ["thể tích hộp", () => { const a = rnd(3, 30), b = rnd(2, a), c = rnd(2, 20); return [`Hình hộp chữ nhật có chiều dài ${a} cm, chiều rộng ${b} cm, chiều cao ${c} cm. Tính thể tích.`, a * b * c]; }],
  ["toàn phần hộp", () => { const a = rnd(3, 30), b = rnd(2, a), c = rnd(2, 20); return [`Hình hộp chữ nhật có chiều dài ${a} cm, chiều rộng ${b} cm, chiều cao ${c} cm. Tính diện tích toàn phần.`, 2 * (a + b) * c + 2 * a * b]; }],
  ["lập phương", () => { const a = rnd(2, 30); return [`Tính thể tích hình lập phương cạnh ${a} cm`, a * a * a]; }],
  ["trung điểm", () => { const a = rnd(2, 99) * 2; return [`M là trung điểm của đoạn thẳng AB, AB = ${a} cm. Tính MB.`, a / 2]; }],
  ["đổi m cm", () => { const m = rnd(1, 90), c = rnd(1, 99); return [`${m} m ${c} cm = ... cm`, m * 100 + c]; }],
  ["đổi kg g", () => { const m = rnd(1, 90), c = rnd(1, 999); return [`${m} kg ${c} g = ... g`, m * 1000 + c]; }],
  ["đổi ngược", () => { const x = rnd(1, 9999); return [`Đổi ${x} m ra km`, x / 1000]; }],
  ["đổi giờ", () => { const h = rnd(1, 20), m = rnd(1, 59); return [`${h} giờ ${m} phút = ... phút`, h * 60 + m]; }],
  ["phút ra giờ phút", () => { const h = rnd(1, 9), m = rnd(1, 59); return [`${h * 60 + m} phút = ... giờ ... phút`, m]; }],
  ["cộng", () => { const a = rnd(1, 20), b = rnd(1, 99); return [`${a} m + ${b} cm = ... cm`, a * 100 + b]; }],
  ["trừ", () => { const a = rnd(2, 20), b = rnd(1, 999); return [`${a} kg - ${b} g = ... g`, a * 1000 - b]; }],
  ["khoảng phút", () => { const s = rnd(1, 11) * 60 + rnd(0, 59), d = rnd(5, 200); const t = (v: number) => `${Math.floor(v / 60)} giờ${v % 60 ? ` ${v % 60} phút` : ""}`; return [`Từ ${t(s)} đến ${t(s + d)} là bao nhiêu phút?`, d]; }],
  ["quãng đường", () => { const v = rnd(5, 80), t = rnd(2, 9); return [`Một ô tô đi với vận tốc ${v} km/giờ trong ${t} giờ. Tính quãng đường ô tô đi được.`, v * t]; }],
  ["vận tốc", () => { const v = rnd(5, 80), t = rnd(2, 9); return [`Một xe máy đi quãng đường ${v * t} km trong ${t} giờ. Tính vận tốc.`, v]; }],
  ["thời gian", () => { const v = rnd(5, 80), t = rnd(2, 9); return [`Một ô tô đi quãng đường ${v * t} km với vận tốc ${v} km/giờ. Hỏi đi hết bao lâu?`, t]; }],
  ["ngược chiều", () => { const a = rnd(5, 60), b = rnd(5, 60), t = rnd(2, 6); return [`Hai xe cách nhau ${(a + b) * t} km, cùng khởi hành một lúc và đi ngược chiều với vận tốc ${a} km/giờ và ${b} km/giờ. Hỏi sau mấy giờ hai xe gặp nhau?`, t]; }],
  ["đuổi kịp", () => { const a = rnd(10, 40), d = rnd(5, 30), t = rnd(2, 6); return [`Hai xe cùng xuất phát một lúc cách nhau ${d * t} km. Xe máy đi trước với vận tốc ${a} km/giờ, ô tô đuổi theo với vận tốc ${a + d} km/giờ. Hỏi sau mấy giờ ô tô đuổi kịp xe máy?`, t]; }],
  ["tiền", () => { const x = rnd(2, 9), y = rnd(2, 9); return [`Mẹ có ${x} tờ 5000 đồng và ${y} tờ 2000 đồng. Hỏi mẹ có tất cả bao nhiêu tiền?`, x * 5000 + y * 2000]; }],
  ["bản đồ", () => { const c = rnd(2, 40); return [`Trên bản đồ tỉ lệ 1 : 200, chiều dài đo được ${c} cm. Hỏi chiều dài thật là bao nhiêu mét?`, c * 2]; }],
];

for (const [name, make] of KINDS) {
  test(`số ngẫu nhiên: ${name}`, () => {
    for (let i = 0; i < 40; i++) {
      const [text, want] = make();
      const got = final(good(text));
      assert.ok(same(got, want), `${text} -> ${got}, cần ${vn(want)}`);
    }
  });
}

// ---- Đề bẫy ---------------------------------------------------------------------------------------------------------
const NULLS = [
  "Một hình chữ nhật có chiều dài 8 cm, chiều rộng 5 cm, người ta tăng chiều dài 2 cm. Tính diện tích mới.",
  "Một sân hình chữ nhật dài 20 m, rộng 15 m. Người ta lát gạch hình vuông cạnh 30 cm. Hỏi cần bao nhiêu viên gạch?",
  "Một mảnh vườn hình chữ nhật dài 12 m, rộng 8 m. Người ta rào xung quanh, chừa cửa 2 m. Tính độ dài hàng rào.",
  "Một mảnh đất hình chữ nhật dài 30 m, rộng 20 m, mỗi mét vuông thu 5 kg rau. Tính số rau.",
  "Tính chu vi hình bên, biết AB = 4 cm và BC = 3 cm.",
  "Cho hình vẽ dưới đây, tính diện tích hình chữ nhật dài 8 cm rộng 5 cm.",
  "Hình chữ nhật có chiều dài 8 cm, rộng 5 cm. Tính chu vi. Chiều cao 3 cm.",
  "Một hình chữ nhật có chiều dài 8 cm, chiều rộng 5 cm, chu vi 26 cm. Tính diện tích.",
  "Lớp 4A có 32 bạn. Một hình chữ nhật dài 8 cm, rộng 5 cm. Tính chu vi.",
  "Tính diện tích hình vuông có diện tích 25 cm2",
  "Một hình chữ nhật có chiều dài 8 m, chiều rộng 5. Tính chu vi.",
  "Một hình chữ nhật dài 5.200 m, rộng 100 m. Tính chu vi.",
  "Một hình chữ nhật có chiều dài 8 kg, chiều rộng 5 kg. Tính chu vi.",
  "Tính diện tích hình tam giác có ba cạnh 3 cm, 4 cm, 5 cm.",
  "Một hình thang có đáy lớn 12 cm, đáy bé 8 cm. Tính diện tích.",
  "Một bể nước hình hộp chữ nhật không có nắp dài 2 m, rộng 1 m, cao 1 m. Tính diện tích kính.",
  "Tính chu vi nửa hình tròn bán kính 5 cm.",
  "Một hình chữ nhật có chiều dài 8 cm, chiều rộng 5 cm. Chu vi hay diện tích lớn hơn?",
  "Góc 270 độ là góc gì?",
  "3 m = ... kg",
  "2 giờ 75 phút = ... phút",
  "3 m 500 cm = ... cm",
  "Đổi 5 m ra cm rồi cộng thêm 3 cm nữa thì được mấy?",
  "Từ 7 giờ 15 phút đến 8 giờ, An đọc được 20 trang. Hỏi mỗi phút đọc mấy trang?",
  "Một ô tô đi với vận tốc 40 km/giờ trong 2 giờ, sau đó đi thêm 30 km. Tính quãng đường.",
  "Một ô tô đi từ A lúc 7 giờ đến B lúc 9 giờ, quãng đường 100 km. Tính vận tốc.",
  "Một người đi quãng đường 12 km, nghỉ 15 phút, tổng cộng 2 giờ. Tính vận tốc.",
  "Hai xe cách nhau 100 km, đi ngược chiều với vận tốc 30 km/giờ và 20 km/giờ. Xe thứ nhất đi trước 1 giờ. Hỏi sau mấy giờ gặp nhau?",
  "Mẹ có 2 tờ 10000 đồng, mua rau hết 5000 đồng. Hỏi mẹ còn bao nhiêu tiền?",
  "Mẹ có 3 tờ 7000 đồng. Hỏi mẹ có bao nhiêu tiền?",
  "Trên bản đồ tỉ lệ 1 : 1000, quãng đường đo được 5 cm. Hỏi đi bộ hết bao lâu?",
  "Một hình chữ nhật có chu vi 30 cm, chiều dài 9 cm. Tính chu vi.",
  "Tính chu vi hình chữ nhật dài -8 cm rộng 5 cm",
  "An có 5 quả táo, Bình có 3 quả. Hỏi cả hai có mấy quả?",
  "Vì sao lá cây màu xanh?",
  "Hình vuông có diện tích 30 cm2. Tính cạnh.",
  "Hình chữ nhật có diện tích 36 cm2. Tính chu vi.",
  "Hai xe cùng xuất phát từ một chỗ đi ngược chiều với vận tốc 30 km/giờ và 20 km/giờ. Hỏi sau 2 giờ cách nhau bao xa?",
  "Hai xe cách nhau 180 km đi ngược chiều, vận tốc 40 km/giờ và 50 km/giờ, xe thứ nhất đi trước. Sau mấy giờ gặp nhau?",
  "Bắt đầu lúc 7 giờ, nghỉ giữa giờ 20 phút, tan học lúc 10 giờ. Buổi học kéo dài bao lâu?",
  "Bắt đầu lúc 7 giờ, tan học lúc 10 giờ, không kể giờ ra chơi thì học bao lâu?",
  "Tam giác có góc A bằng 50 độ. Tính góc còn lại.",
  "Một tam giác cân có một góc 40 độ. Tính góc còn lại.",
  "Tam giác ABC có góc A bằng 50 độ, góc B bằng 60 độ. Tính góc ngoài ở đỉnh C.",
  "Phòng dài 8 m, rộng 6 m, lát gạch vuông cạnh 70 cm, cần bao nhiêu viên?",
  "Phòng dài 8 m, rộng 6 m, lát gạch vuông cạnh 40 cm, mỗi viên giá 20000 đồng. Cần bao nhiêu tiền?",
  "Phòng dài 8 m, rộng 6 m, đã lát một nửa bằng gạch vuông cạnh 40 cm, cần bao nhiêu viên nữa?",
  "Mảnh vườn dài 20 m rộng 15 m, người ta làm lối đi xung quanh rộng 1 m. Tính diện tích còn lại.",
  "Mảnh vườn dài 20 m rộng 15 m, đào ao hình vuông cạnh 5 m. Tính diện tích còn lại.",
  "Mảnh vườn dài 20 m rộng 15 m, ở giữa đào hai cái ao hình vuông cạnh 5 m. Tính diện tích còn lại.",
  "Một bể hình hộp chữ nhật không có nắp dài 2 m, rộng 1,5 m, cao 1 m. Tính diện tích toàn phần.",
  "Bể nước hình hộp chữ nhật dài 2 m, rộng 1,5 m, cao 1 m, đang chứa nước đến một nửa. Tính thể tích nước.",
  "Một ô tô đi quãng đường 120 km với vận tốc 40 km/giờ. Hỏi cả đi và về hết bao lâu?",
  "Quãng đường AB dài 180 km. Cùng lúc hai xe đi ngược chiều với vận tốc 50 km/giờ và 40 km/giờ. Hỏi sau mấy giờ hai xe gặp nhau, chỗ gặp cách A bao nhiêu km?",
  "Hai hình vuông cạnh 5 cm. Tính tổng diện tích.",
  "Có 3 hình chữ nhật dài 8 cm rộng 5 cm. Tính chu vi.",
  "Hình chữ nhật ABCD có AB = 8 cm, BC = 5 cm. Tính chu vi.",
  "Một hình vuông có cạnh 5 cm. Tính chu vi hình chữ nhật.",
  "Một hình chữ nhật có chiều dài 8 cm, chiều rộng 5 cm. Tính chu vi theo đơn vị m.",
  "Mỗi ngày Lan học từ 7 giờ đến 9 giờ. Hỏi 5 ngày Lan học bao lâu?",
  "",
];
const ASKS = [
  "Một hình chữ nhật có chiều dài 8 cm. Tính chu vi.",
  "Một hình chữ nhật có chiều rộng 5 cm. Tính diện tích.",
  "Một hình chữ nhật có chiều dài 5 cm, chiều rộng 8 cm. Tính chu vi.",
  "Một hình chữ nhật có chu vi 16 cm, chiều dài 9 cm. Tính chiều rộng.",
  "Một hình chữ nhật có chu vi 20 cm, chiều dài 3 cm. Tính chiều rộng.",
  "Một tam giác có ba cạnh là 2 cm, 3 cm và 9 cm. Tính chu vi.",
  "Một hình thang có đáy lớn 5 cm, đáy bé 9 cm, chiều cao 4 cm. Tính diện tích.",
  "Từ 9 giờ đến 7 giờ là bao lâu?",
  "Từ 7 giờ đến 9 giờ tối là bao lâu?",
  "1 kg - 2000 g = ... g",
  "Đồng hồ kim giờ chỉ số 3, kim phút chỉ số 6. Hỏi đồng hồ chỉ mấy giờ?",
  "Hai xe cùng xuất phát một lúc cách nhau 30 km, xe máy đi trước với vận tốc 40 km/giờ, ô tô đuổi theo với vận tốc 40 km/giờ. Hỏi sau mấy giờ đuổi kịp?",
];

test(`${NULLS.length} đề không chắc thì trả null`, () => {
  assert.deepEqual(NULLS.filter((t) => solve(t) !== null), []);
});
test(`${ASKS.length} đề vô lý hoặc thiếu thì hỏi lại`, () => {
  assert.ok(NULLS.length + ASKS.length >= 30);
  assert.deepEqual(ASKS.filter((t) => { const r = solve(t); return !(r && "ask" in r); }), []);
});
test("đơn vị trộn và cách viết khác ra đúng đáp số", () => {
  assert.deepEqual(answers(good("Một hình chữ nhật có chiều dài 2 m, chiều rộng 50 cm. Tính chu vi.")).slice(-1), ["500"]);
  assert.equal(final(good("Hình chữ nhật dài 1,5 m rộng 80 cm. Tính diện tích.")), "12 000");
  assert.equal(final(good("tinh chu vi hinh vuong co canh 5 cm")), "20");
  // Cạnh đơn vị m, hỏi diện tích theo cm²: đổi cạnh trước.
  assert.equal(final(good("Hình vuông cạnh 2 m. Diện tích là bao nhiêu cm2?", false)), "40 000");
});
test("đề quá dài và ký tự lạ không làm hỏng bộ giải", () => {
  for (const t of ["x".repeat(500), "Tính chu vi hình vuông cạnh 99999999999999999999 cm", "{a} + {b} = ?", "1/0 m = ... cm"]) assert.equal(solve(t), null, t);
});

test("cách nói thêm: cạnh từ diện tích/chu vi, góc nhọn còn lại, hộp hình chữ nhật", () => {
  const cases: [string, number][] = [
    ["Một hình vuông có diện tích 49 cm2. Cạnh hình vuông dài bao nhiêu?", 7],
    ["Một hình vuông có chu vi bằng 48 dm. Hỏi cạnh dài bao nhiêu?", 12],
    ["Một tam giác vuông có một góc 35 độ. Tính góc nhọn còn lại.", 55],
    ["Một hộp hình chữ nhật dài 8 cm, rộng 5 cm, cao 4 cm. Tính diện tích toàn phần.", 184],
  ];
  for (const [text, want] of cases) assert.ok(same(final(good(text)), want), text);
  for (const text of ["Đáy hộp hình chữ nhật dài 8 cm, rộng 5 cm. Tính thể tích.", "Một hình vuông có diện tích 50 cm2. Cạnh dài bao nhiêu?"]) assert.equal(solve(text), null, text);
});

test("đề giọng sách giáo khoa: số đo trước hay sau tên hình, tìm ngược, vật dạng hộp", () => {
  const ok: [string, string[]][] = [
    ["Chu vi hình chữ nhật là 54 cm, chiều rộng 11 cm. Tính chiều dài.", ["16"]],
    ["Chu vi của một mảnh vườn hình chữ nhật là 48 m, chiều dài là 15 m. Tính chiều rộng.", ["9"]],
    ["Chu vi hình vuông là 64 cm. Tính diện tích hình vuông đó.", ["256"]],
    ["Một sân bóng hình chữ nhật có chiều dài 90 m, chiều rộng bằng 1/2 chiều dài. Tính diện tích sân bóng.", ["4050"]],
    ["Hình tam giác có diện tích 36 cm², đáy 9 cm. Tính chiều cao.", ["8"]],
    ["Hình tam giác có diện tích 45 cm², chiều cao 9 cm. Tính độ dài đáy.", ["10"]],
    ["Hình bình hành có diện tích 120 cm², đáy 15 cm. Tính chiều cao.", ["8"]],
    ["Hình bình hành có diện tích 84 dm², chiều cao 7 dm. Tính độ dài đáy.", ["12"]],
    ["Một hình thang có diện tích 90 cm², đáy lớn 14 cm, đáy bé 6 cm. Tính chiều cao.", ["9"]],
    ["Bể cá dài 80 cm, rộng 40 cm, cao 50 cm. Bể chứa được tối đa bao nhiêu lít nước?", ["160"]],
    ["Một cái bể dài 2 m, rộng 1 m, sâu 1,5 m. Hỏi bể đựng được nhiều nhất bao nhiêu lít nước?", ["3000"]],
    ["Một phòng học dài 9 m, rộng 6 m, cao 4 m. Tính thể tích phòng học.", ["216"]],
    ["Một người đi bộ 4,5 km hết 1,5 giờ. Hỏi mỗi giờ người đó đi được mấy ki-lô-mét?", ["3"]],
    ["Một người đi 600 m trong 8 phút. Hỏi mỗi phút người đó đi được bao nhiêu mét?", ["75"]],
    ["Hai người đi xe đạp ngược chiều nhau từ hai nơi cách nhau 54 km, vận tốc 12 km/giờ và 15 km/giờ. Hỏi bao lâu thì họ gặp nhau?", ["2"]],
    ["Đổi 75 phút ra giờ và phút", ["15"]],
  ];
  for (const [text, [want]] of ok) assert.ok(same(final(good(text)), Number(want)), `${text} -> ${final(good(text))}`);
  const no = [
    "Hình tam giác có diện tích 36 cm². Tính chiều cao.",
    "Hình tam giác vuông có diện tích 36 cm², đáy 9 cm. Tính chiều cao.",
    "Một hình thang có diện tích 90 cm², đáy lớn 14 cm. Tính chiều cao.",
    "Hình bình hành có diện tích 120 cm², đáy 15 m. Tính chiều cao.",
    "Hình thoi có diện tích 36 cm², đáy 9 cm. Tính chiều cao.",
    "Một bể cá dài 80 cm, rộng 40 cm. Bể chứa được bao nhiêu lít nước?",
    "Một bể cá dài 80 cm, rộng 40 cm, cao 50 cm. Mực nước cao 30 cm. Hỏi trong bể có bao nhiêu lít nước?",
    "Một bể dài 2 m, rộng 1 m, cao 1,5 m. Trong bể đang có nước chiếm 2/3 bể. Hỏi có bao nhiêu lít nước?",
    "Một cái thùng không nắp dài 5 dm, rộng 4 dm, cao 6 dm. Tính diện tích tôn để làm thùng.",
    "Một phòng học dài 8 m, rộng 6 m, cao 4 m. Người ta quét vôi tường và trần, trừ cửa 12 m². Tính diện tích quét vôi.",
    "Một bức tường dài 8 m, rộng 2 m, cao 3 m. Tính thể tích.",
    "Một người đi bộ 4,5 km hết 1,5 giờ, nghỉ 15 phút. Hỏi mỗi giờ người đó đi được mấy ki-lô-mét?",
    "Mỗi giờ một người đi được 5 km. Hỏi người đó đi được mấy ngày?",
    "Một xe đi 100 km trong 2 giờ rồi đi 90 km trong 3 giờ. Hỏi mỗi giờ xe đi được bao nhiêu km?",
    "Hai người đi xe đạp từ hai nơi cách nhau 54 km, vận tốc 12 km/giờ và 15 km/giờ. Hỏi bao lâu thì họ gặp nhau?",
    "Hai người đi ngược chiều từ hai nơi cách nhau 54 km, người thứ nhất đi trước 1 giờ, vận tốc 12 km/giờ và 15 km/giờ. Hỏi bao lâu thì họ gặp nhau?",
    "Đổi 45 phút ra giờ và phút",
    "Đổi 75 phút ra giờ và gam",
    "Chu vi hình chữ nhật bằng chu vi hình vuông cạnh 6 cm, chiều rộng 4 cm. Tính chiều dài.",
    "Một hộp bánh hình chữ nhật dài 20 cm, rộng 10 cm. Tính thể tích hộp.",
    "Đáy của bể là hình chữ nhật dài 2 m, rộng 1 m. Tính thể tích bể.",
  ];
  for (const text of no) { const r = solve(text); assert.ok(!r || !("lesson" in r), `đáng lẽ từ chối: ${text}`); }
});
