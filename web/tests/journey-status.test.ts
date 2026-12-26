// docs/40: câu tình trạng và kịch bản "Cùng làm".
import test from "node:test";
import assert from "node:assert/strict";
import { areaStatus, askOne, dayLine, EMPTY_LINE, rung, tripLine } from "../lib/journey/status.ts";
import { dayViewOf, journeyViewOf, type Act } from "../lib/lac/journey.ts";
import { demoActs } from "../lib/lac/journey-client.ts";
import { matchTemplates, numbersIn } from "../lib/task-templates.ts";
import { bagSteps } from "../lib/tasks.ts";
import { ART_IDS, bagGuide, choreGuide, guideFor, nextSchoolDay, SUBJECTS } from "../lib/chores/guides.ts";
import type { Guide } from "../lib/chores/types.ts";

let n = 0;
const act = (day: string, more: Partial<Act>): Act => ({ id: `a${++n}`, kind: "bai", day, at: Date.parse(`${day}T10:00:00+07:00`) + n, label: "Đặt tính nhân", by: "app", skill: "toan.nhan", level: 2, ...more });
const view = (acts: Act[]) => journeyViewOf(acts, "2026-12-01", "2026-12-26");
const hoc = (acts: Act[]) => areaStatus(view(acts), "Bống")[0];
// Thêm một chủ đề khác (không chen vào câu) để còn nhãn; nhãn đầu là chủ đề trong câu.
const other = () => act("2026-12-02", { skill: "toan.cong", ok: false, alone: false });
const marks = (acts: Act[]) => hoc([...acts, other()]).marks.filter((m) => !m.text.startsWith("Phép cộng")).map((m) => `${m.text}/${m.tone}`);

test("chưa có gì: đủ năm mặt đúng thứ tự, dòng trống vẫn hiện", () => {
  const all = areaStatus(view([]), "Bống");
  assert.deepEqual(all.map((a) => a.id), ["hoc", "suy_luan", "tu_lap", "cam_xuc", "thich"]);
  assert.ok(all.every((a) => a.empty && a.line === EMPTY_LINE && !a.marks.length && a.todo));
  assert.equal(askOne(view([]), "Bống"), null);
  assert.match(tripLine(view([]), "Bống"), /chưa ghi được gì/);
  assert.deepEqual(dayLine(dayViewOf([], "2026-12-26"), "Bống"), { minutes: null, line: null });
});

test("một lần thử: chỉ nói mới thử một lần", () => {
  const acts = [act("2026-12-20", { ok: false, alone: false })];
  assert.equal(hoc(acts).line, "Phép nhân: mới thử một lần.");
  assert.deepEqual(hoc(acts).marks, [], "một chủ đề: không lặp lại câu");
  assert.deepEqual(marks(acts), ["Phép nhân: mới thử một lần/thuong"]);
});

test("từng tự làm: giữ điều đã đạt, hai lần gần nhất cần gợi ý mới nói thêm", () => {
  const first = act("2026-11-20", { ok: true, alone: true });
  const one = [first, act("2026-12-10", { ok: true, alone: false })];
  assert.equal(hoc(one).line, "Con đã tự làm được phép nhân.");
  assert.deepEqual(marks(one), ["Phép nhân: tự làm/xanh"]);
  const two = [...one, act("2026-12-12", { ok: false, alone: false })];
  assert.equal(hoc(two).line, "Con từng tự làm được phép nhân. Hai lần gần đây con cần gợi ý.");
  assert.deepEqual(marks(two), ["Phép nhân: đang tập/vang"]);
  // Hai lần cần gợi ý nằm ngoài kỳ thì không nói.
  const old = [first, act("2026-11-21", { ok: false }), act("2026-11-22", { ok: false }), act("2026-12-02", { ok: true, alone: true })];
  assert.equal(hoc(old).line, "Con đã tự làm được phép nhân.");
});

test("không rõ mức hỗ trợ ghi 'làm đúng', không gộp vào 'có gợi ý'; chưa qua thì đang tập, đang thử mức n", () => {
  const unknown = [act("2026-12-10", { ok: true }), act("2026-12-11", { ok: true })];
  assert.deepEqual(marks(unknown), ["Phép nhân: làm đúng/thuong"]);
  assert.equal(hoc(unknown).line, "Con đã làm đúng phép nhân.");
  assert.deepEqual(marks([act("2026-12-10", { ok: true, alone: false }), act("2026-12-11", { ok: true })]), ["Phép nhân: có gợi ý/vang"]);
  const game = (level: number, ok: boolean, day: string) => act(day, { kind: "van", skill: "nghi.suy_luan", label: "Ai ăn vụng bánh", level, ok });
  const notYet = areaStatus(view([game(1, false, "2026-12-10"), game(1, false, "2026-12-11")]), "Bống")[1];
  assert.equal(notYet.line, "Trò Phá án: con đang thử mức 1.");
  const passed = areaStatus(view([game(2, true, "2026-12-10"), game(3, true, "2026-12-11"), game(4, false, "2026-12-12")]), "Bống")[1];
  assert.deepEqual(passed.marks, []);
  assert.equal(passed.topics[0].axis, "muc");
  assert.equal(passed.topics[0].chart, true);
  assert.equal(areaStatus(view([game(1, true, "2026-12-10"), game(2, true, "2026-12-11")]), "Bống")[1].topics[0].chart, false);
});

test("cảm xúc: từng lần có ngày, không tổng hợp, không vẽ; việc nhà chỉ tính đã xác nhận, hay làm cần ba lần", () => {
  const mood = (day: string, m: Act["mood"]) => act(day, { kind: "tam_trang", skill: undefined, level: undefined, label: "Tâm trạng", by: "con", mood: m });
  const feel = areaStatus(view([mood("2026-12-05", "met"), mood("2026-12-06", "met"), mood("2026-12-07", "met"), mood("2026-12-08", "vui")]), "Bống")[3];
  assert.equal(feel.line, "Lần gần nhất, ngày 8/12, con gửi: vui.");
  assert.deepEqual(feel.marks.map((m) => [m.mood, m.day]), [["met", "2026-12-06"], ["met", "2026-12-07"], ["vui", "2026-12-08"]]);
  assert.doesNotMatch(JSON.stringify([feel.line, tripLine(view([mood("2026-12-05", "met")]), "Bống")]), /tháng này|hay buồn|mệt nhiều/);
  const chore = (day: string, ok: boolean) => act(day, { kind: "viec", label: "Tưới cây", level: undefined, ...(ok ? { ok: true, alone: true, skill: "tu_lap.viec_nha" } : { ok: undefined, skill: undefined }) });
  const two = areaStatus(view([chore("2026-12-05", true), chore("2026-12-06", true), chore("2026-12-07", false)]), "Bống")[2];
  assert.deepEqual(two.marks, []);
  assert.doesNotMatch(two.line, /hay/);
  assert.equal(areaStatus(view([chore("2026-12-05", true), chore("2026-12-06", true), chore("2026-12-08", true)]), "Bống")[2].line, "Con hay tưới cây: 3 lần được ba mẹ xác nhận.");
});

test("dữ liệu giả 60 ngày: câu không dùng lời phán xét; câu của ngày chỉ kể việc đã xác nhận", () => {
  const acts = demoActs("2026-12-26"), v = journeyViewOf(acts, "2026-11-27", "2026-12-26");
  const text = JSON.stringify([areaStatus(v, "Bống").map((a) => [a.line, a.marks, a.todo]), tripLine(v, "Bống"), askOne(v, "Bống")]);
  assert.doesNotMatch(text, /(?<!\p{L})(mê|giỏi|yếu|kém)(?!\p{L})|tiến bộ vượt|chưa ghi nhận|chưa qua|%|DEMO/u);
  const day = dayLine({ ...dayViewOf(acts, "2026-12-26"), studySeconds: 720 }, "Bống");
  assert.equal(day.minutes, 12);
  assert.ok(day.line?.startsWith("Bống "));
  assert.doesNotMatch(day.line!, /cho cá ăn/);
});

test("nhãn đầu là chủ đề trong câu; câu cảm xúc hôm nay, hôm qua; Con thích; trục của bài học", () => {
  const game = (skill: string, ok: boolean, day: string, level = 2) => act(day, { kind: "van", skill, label: "Ván", level, ok });
  const nghi = areaStatus(view([game("nghi.suy_luan", true, "2026-12-10"), game("nghi.suy_luan", true, "2026-12-11"), game("nghi.phan_loai", false, "2026-12-20"), game("nghi.phan_loai", false, "2026-12-21")]), "Bống")[1];
  assert.match(nghi.line, /Phá án/);
  assert.match(nghi.marks[0].text, /^Phá án/);

  const study = areaStatus(view([act("2026-12-10", { ok: false }), act("2026-12-11", { ok: true, alone: false }), act("2026-12-12", { ok: true, alone: true })]), "Bống")[0].topics[0];
  assert.deepEqual([study.axis, study.chart, study.tries.map(rung)], ["tu_luc", true, [1, 2, 3]]);
  assert.equal(rung(act("2026-12-12", {})), null);

  const mood = (day: string, m: Act["mood"]) => act(day, { kind: "tam_trang", skill: undefined, level: undefined, label: "Tâm trạng", by: "con", mood: m });
  const felt = view([mood("2026-12-25", "buon"), mood("2026-12-26", "met")]);
  assert.match(tripLine(felt, "Bống", "2026-12-26"), /\. Hôm nay con kể là con mệt\.$/);
  assert.match(tripLine(felt, "Bống", "2026-12-27"), /\. Hôm qua con kể là con mệt\.$/);
  assert.doesNotMatch(tripLine(felt, "Bống", "2026-12-28"), /con kể/);

  const ask = (field: string, label: string) => act("2026-12-10", { kind: "hoi", skill: undefined, level: undefined, field, label });
  const like = (acts: Act[]) => areaStatus(view(acts), "Bống")[4];
  const two = [ask("toan", "Toán"), ask("toan", "Toán")];
  assert.ok(like(two).empty, "toán dưới ba lần không nói tới");
  assert.equal(like([...two, ask("toan", "Toán")]).line, "Con hay hỏi về toán.");
  const both = like([...two, ask("toan", "Toán"), ask("troi_dat", "Vì sao có cầu vồng?")]);
  assert.equal(both.line, "Con hỏi vì sao có cầu vồng.");
  assert.equal(both.marks[0].text, "Hỏi về trời đất và vũ trụ");
  const made = like([act("2026-12-10", { kind: "tro", skill: "lam.tro", label: "Mèo bắt cá", ok: true }), act("2026-12-11", { kind: "tro", skill: "lam.tro", label: "Đua xe", ok: true })]);
  assert.equal(made.line, "Con tự làm 2 trò và đề, trò gần nhất là Đua xe.");
});

const check = (g: Guide) => {
  const ids = new Set(g.screens.map((s) => s.id));
  assert.equal(ids.size, g.screens.length, g.id);
  for (const s of g.screens) {
    assert.ok(s.say.length <= 90, `${g.id}/${s.id}: ${s.say.length}`);
    assert.ok(s.art.length >= 1 && s.art.length <= 3, `${g.id}/${s.id}`);
    assert.ok(s.stuck.length >= 1 && s.stuck.length <= 3);
    assert.ok(s.art.every((a) => (ART_IDS as readonly string[]).includes(a.id)), `${g.id}/${s.id}`);
    assert.ok(!!s.button !== !!s.options);
    for (const o of s.options ?? []) if (o.next) assert.ok(ids.has(o.next), `${g.id}/${s.id} -> ${o.next}`);
    assert.doesNotMatch(JSON.stringify(s), /(?<!\p{L})(tớ|cậu|bạn)(?!\p{L})/u);
  }
};

test("tám việc: 3 đến 5 màn, có ít nhất một câu chọn; việc ba mẹ đặt dùng bước ba mẹ ghi", () => {
  for (const title of ["Gấp quần áo", "Tưới cây", "Dọn bàn ăn", "Cho cá ăn", "Rửa bát", "Quét nhà", "Xếp sách lên kệ", "Đọc sách 15 phút"]) {
    const g = choreGuide({ title });
    check(g);
    assert.notEqual(g.id, "khac", title);
    assert.ok(g.screens.length >= 3 && g.screens.length <= 5, title);
    assert.ok(g.screens.some((s) => s.options), title);
  }
  const own = choreGuide({ title: "Lau xe đạp cho ba", steps: [{ label: "Lấy khăn", hint: "Khăn cũ ở ban công" }, { label: "Lau yên và khung" }] });
  assert.deepEqual(own.screens.map((s) => s.say), ["Lấy khăn", "Lau yên và khung"]);
  check(choreGuide({ title: "Việc chưa biết" }));
});

test("soạn cặp: môn đã nhớ hay chưa, đủ số chạm mục tiêu, ngày đi học kế tiếp", () => {
  const subjects = ["Toán", "Tiếng Việt", "Tiếng Anh", "Khoa học"];
  const first = bagGuide(subjects, { weekday: "2", known: false }), again = bagGuide(subjects, { weekday: "2", known: true });
  check(first);
  check(again);
  assert.equal(first.screens[0].id, "mon");
  assert.equal(again.screens[0].id, "nho");
  // Lần đầu: chọn từng môn + "Chọn xong" + mỗi màn một chạm + báo ba mẹ.
  assert.ok(subjects.length + (first.screens.length) + 1 <= 12);
  // Lần sau: "Đúng" (bỏ màn "mon") + các màn còn lại + báo ba mẹ.
  assert.ok(again.screens.length - 1 + 1 <= 8);
  for (const k of [1, 6, 10]) check(bagGuide(SUBJECTS.slice(0, k).map((s) => s.name), { weekday: "6", known: true }));
  check(bagGuide([], { weekday: "2", known: false }));
  assert.equal(guideFor({ title: "Chuẩn bị cặp đi học" }, { subjects, known: true }).id, "cap");
  // 2026-12-24 là thứ Năm.
  const at = (d: string) => nextSchoolDay(Date.parse(`${d}T19:00:00+07:00`));
  assert.deepEqual(["2026-12-21", "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-27"].map(at), ["3", "6", "2", "2", "2"]);
});

test("ba mẹ ghi bước riêng thì theo bước ba mẹ; trống hay trùng mẫu thì dùng kịch bản", () => {
  const steps = (list: string[]) => list.map((label) => ({ label, hint: "" }));
  for (const title of ["Gấp quần áo", "Tưới cây", "Rửa bát", "Quét nhà"]) {
    const sample = matchTemplates(title)[0]?.sets(numbersIn(title)) ?? [];
    assert.ok(sample.length, title);
    for (const set of sample) assert.notEqual(choreGuide({ title, steps: steps(set.map(([label]) => label)) }).id, "khac", title);
    assert.notEqual(choreGuide({ title, steps: [] }).id, "khac");
    const own = choreGuide({ title, steps: steps(["Hỏi mẹ lấy găng tay", "Làm phần của con"]) });
    assert.equal(own.id, "khac", title);
    assert.deepEqual(own.screens.map((s) => s.say), ["Hỏi mẹ lấy găng tay", "Làm phần của con"]);
    assert.deepEqual(guideFor({ title, steps: steps(["Hỏi mẹ lấy găng tay"]) }).screens.map((s) => s.say), ["Hỏi mẹ lấy găng tay"]);
  }
  const bag = { title: "Chuẩn bị cặp đi học", kind: "cap" };
  assert.equal(guideFor({ ...bag, steps: bagSteps() }).id, "cap");
  assert.equal(guideFor(bag).id, "cap");
  assert.equal(guideFor({ ...bag, steps: steps(["Bỏ áo mưa vào cặp"]) }).id, "khac");
});
