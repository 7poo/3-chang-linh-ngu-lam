// docs/28: logic thuần của "Hành trình lớn lên". Dữ liệu giả.
import test from "node:test";
import assert from "node:assert/strict";
import {
  aspectView, buildEvents, dayView, generatedCopy, highlight, interests, lessonText, monthlyQuestion, monthRange, monthView, rankOf, reflections,
  taskEvents, thenNowPairs, yearView, type EntryInput, type LessonInput, type TaskInput,
} from "../lib/growth.ts";
import * as cat from "../lib/growth-catalog.ts";
import { TASK_CATEGORIES } from "../lib/task-catalog.ts";

let n = 0;
const entry = (o: Partial<EntryInput> & { happenedOn: string }): EntryInput => ({
  id: `e${++n}`, author: "parent", kind: "moment", aspect: "ki_nang", topic: "tu_lap", mood: null, text: `chuyện ${n}`,
  marker: "thuong", visibility: "parents", time: null, answers: { happy: "", hard: "", try: "" }, ...o,
});
const task = (o: Partial<TaskInput> & { date: string }): TaskInput => ({ id: `t${++n}`, title: `việc ${n}`, kind: "hoc", category: "hoc", subject: null, liked: false, time: "19:00", ...o });
const lesson = (date: string, support: LessonInput["support"], op: LessonInput["op"] = "MUL"): LessonInput => ({ id: `l${++n}`, date, time: "18:00", op, support });

test("loại việc vào đúng mảng; đọc sách chỉ vào Sở thích khi con thích", () => {
  const aspect = (category: (typeof TASK_CATEGORIES)[number]) => taskEvents(task({ date: "2026-03-01", category }))[0].aspect;
  assert.deepEqual(TASK_CATEGORIES.map((c) => [c, aspect(c)]).sort(), [
    ["ca_nhan", "suc_khoe"], ["cap", "ki_nang"], ["doc", "hoc_tap"], ["gia_dinh", "quan_he"], ["hoc", "hoc_tap"],
    ["khac", "ki_nang"], ["sang_tao", "so_thich"], ["van_dong", "suc_khoe"], ["viec_nha", "ki_nang"],
  ]);
  assert.equal(taskEvents(task({ date: "2026-03-01", category: "doc" })).length, 1);
  const liked = taskEvents(task({ date: "2026-03-01", category: "doc", liked: true }));
  assert.deepEqual(liked.map((e) => [e.aspect, e.topic]), [["hoc_tap", "tieng_viet"], ["so_thich", "doc_sach"]]);
  assert.equal(taskEvents(task({ date: "2026-03-01", category: "hoc", subject: "khoa_hoc" }))[0].topic, "khoa_hoc");
});

test("bài học nói 'chưa đúng', không nói 'sai'", () => {
  for (const op of ["ADD", "SUB", "MUL", "DIV"] as const) assert.doesNotMatch(lessonText(op, "not_yet"), /(^|\s)sai(\s|$)/i);
  assert.match(lessonText("MUL", "not_yet"), /chưa đúng/);
});

test("monthView: lịch đủ ngày, mảng có dữ liệu mỗi mảng một dòng, mảng im lặng, tâm trạng, cột mốc", () => {
  const ev = buildEvents([
    entry({ happenedOn: "2026-02-03" }),
    entry({ happenedOn: "2026-02-10", marker: "cot_moc", text: "cột mốc" }),
    entry({ happenedOn: "2026-02-20", text: "sau cột mốc" }),
    entry({ happenedOn: "2026-02-10", author: "child", kind: "mood", aspect: "tam_tu", topic: null, mood: "buon", text: "" }),
    entry({ happenedOn: "2026-01-30" }),
  ], [], []);
  const m = monthView(ev, "2026-02");
  assert.equal(m.days.length, 28);
  assert.equal(m.days[9].mood, "buon");
  assert.equal(m.days[9].milestone, true);
  assert.equal(m.days[0].aspects.length, 0);
  assert.deepEqual(m.lines.map((l) => [l.aspect, l.event.text]), [["ki_nang", "cột mốc"]]);
  assert.deepEqual(m.quiet, ["hoc_tap", "so_thich", "quan_he", "suc_khoe"], "tâm tư có tâm trạng nên không tính là im lặng");
  assert.deepEqual(monthRange("2026-02"), { from: "2026-01-01", to: "2026-02-28" });
  assert.equal(dayView(ev, "2026-02-10").length, 2);
});

test("khoảnh khắc nổi bật theo luật cố định: cột mốc > nhìn lại > lời con > ba mẹ > việc thích > bài học > việc", () => {
  const all = buildEvents([
    entry({ happenedOn: "2026-02-01", marker: "cot_moc" }),
    entry({ happenedOn: "2026-02-01", author: "child", kind: "reflection", aspect: "tam_tu", topic: null, answers: { happy: "a", hard: "", try: "b" } }),
    entry({ happenedOn: "2026-02-01", author: "child", kind: "mood", aspect: "tam_tu", topic: null, mood: "vui", text: "con kể" }),
    entry({ happenedOn: "2026-02-01" }),
  ], [task({ date: "2026-02-01", liked: true }), task({ date: "2026-02-01" })], [lesson("2026-02-01", "independent")]);
  assert.deepEqual(all.map(rankOf).sort((a, b) => b - a), [6, 5, 4, 3, 2, 1, 0]);
  assert.equal(highlight(all)!.marker, "cot_moc");
  assert.equal(highlight([]), null);
});

test("nhìn lại: điều muốn thử tháng trước quay lại như một câu chuyện, không đạt hay trượt", () => {
  const ev = buildEvents([
    entry({ happenedOn: "2026-01-28", author: "child", kind: "reflection", aspect: "tam_tu", topic: null, answers: { happy: "", hard: "", try: "Con muốn thử bơi." } }),
  ], [], []);
  const feb = monthView(ev, "2026-02");
  assert.equal(feb.lastTry, "Con muốn thử bơi.");
  assert.equal(feb.reflection, null);
  assert.equal(monthView(ev, "2026-03").lastTry, null);
  assert.equal(reflections(ev)[0].month, "2026-01");
});

test("câu hỏi mở mỗi tháng từ khoảnh khắc thật của người kể; tháng trống thì không có", () => {
  const ev = buildEvents([entry({ happenedOn: "2026-02-03", aspect: "quan_he", topic: "ban_than" }), entry({ happenedOn: "2026-02-04", author: "child", kind: "mood", aspect: "tam_tu", topic: null, mood: "vui", text: "x" })], [task({ date: "2026-02-05" })], []);
  const q = monthlyQuestion(ev, "2026-02")!;
  assert.equal(q.about.aspect, "quan_he");
  assert.match(q.text, /\?$/);
  assert.equal(monthlyQuestion(ev, "2026-05"), null);
});

test("Hồi đó / Bây giờ: cùng mảng và chủ đề, cách ít nhất 30 ngày, giữ cả điều còn khó", () => {
  const close = buildEvents([entry({ happenedOn: "2026-01-01" }), entry({ happenedOn: "2026-01-30" })], [], []);
  assert.deepEqual(thenNowPairs(close), {});
  const ok = buildEvents([entry({ happenedOn: "2026-01-01", text: "Con tập buộc dây giày." }), entry({ happenedOn: "2026-01-31", text: "Buộc dây giày con vẫn thấy khó.", marker: "con_kho" })], [], []);
  assert.equal(thenNowPairs(ok).ki_nang!.now.text, "Buộc dây giày con vẫn thấy khó.");
  assert.equal(thenNowPairs(ok).ki_nang!.then.text, "Con tập buộc dây giày.");
  // Cùng môn nhưng khác chuyện thì không ghép; có chuyện trùng thì chọn đúng chuyện đó dù không phải sớm nhất.
  const math = (happenedOn: string, text: string) => entry({ happenedOn, text, aspect: "hoc_tap", topic: "toan" });
  const nhan = math("2026-01-05", "Con đếm ngón tay khi làm phép nhân."), chia = math("2026-12-17", "Phép chia có dư con vẫn thấy rối.");
  assert.deepEqual(thenNowPairs(buildEvents([nhan, chia], [], [])), {});
  const p = thenNowPairs(buildEvents([nhan, math("2026-11-22", "Con tự làm ba phép nhân mà không đếm ngón tay."), chia], [], [])).hoc_tap!;
  assert.deepEqual([p.then.date, p.now.date], ["2026-01-05", "2026-11-22"]);
  const diffTopic = buildEvents([entry({ happenedOn: "2026-01-01", topic: "tu_lap" }), entry({ happenedOn: "2026-03-01", topic: "giao_tiep" })], [], []);
  assert.deepEqual(thenNowPairs(diffTopic), {});
  const diffOp = buildEvents([], [], [lesson("2026-01-01", "supported", "ADD"), lesson("2026-03-01", "independent", "MUL")]);
  assert.deepEqual(thenNowPairs(diffOp), {});
  const moods = buildEvents([
    entry({ happenedOn: "2026-01-01", author: "child", kind: "mood", aspect: "tam_tu", topic: null, mood: "buon", text: "" }),
    entry({ happenedOn: "2026-03-01", author: "child", kind: "mood", aspect: "tam_tu", topic: null, mood: "vui", text: "" }),
  ], [], []);
  assert.deepEqual(thenNowPairs(moods), {}, "không bao giờ ghép tâm trạng trống lời");
});

test("sở thích: đang thích / từng thích theo 60 ngày; việc đọc được thích không đếm hai lần", () => {
  const ev = buildEvents([entry({ happenedOn: "2026-01-05", aspect: "so_thich", topic: "kham_pha" }), entry({ happenedOn: "2026-05-20", aspect: "so_thich", topic: "bong_da" })],
    [task({ date: "2026-05-21", category: "doc", liked: true })], []);
  const list = interests(ev, "2026-06-01");
  assert.deepEqual(list.map((i) => [i.key, i.current, i.count]), [["doc_sach", true, 1], ["bong_da", true, 1], ["kham_pha", false, 1]]);
  assert.equal(aspectView(ev, "so_thich", "2026-06-01").interests.length, 3);
  assert.equal(aspectView(ev, "quan_he", "2026-06-01").timeline.length, 0);
});

test("yearView: 12 trạm, tháng tương lai, cột mốc, mảng đã có chuyện", () => {
  const ev = buildEvents([entry({ happenedOn: "2025-11-01", text: "Con tập buộc dây giày." }), entry({ happenedOn: "2026-02-10", marker: "cot_moc", text: "Con buộc được dây giày." })], [], []);
  const y = yearView(ev, 2026, "2026-06-15");
  assert.equal(y.stations.length, 12);
  assert.equal(y.stations[1].milestones.length, 1);
  assert.equal(y.stations[5].current, true);
  assert.equal(y.stations[6].future, true);
  assert.deepEqual(y.seen, ["ki_nang"]);
  assert.ok(y.pairs.ki_nang, "cửa sổ 12 tháng gồm cả cuối năm trước");
});

test("mọi câu do mã viết ra không có điểm, xếp hạng, so sánh, nhãn tính cách, gạch ngang dài", () => {
  const copy = [
    ...generatedCopy(),
    ...Object.values(cat.MOOD_LABEL), ...Object.values(cat.MARKER_LABEL), ...Object.values(cat.VISIBILITY_LABEL),
    ...cat.SUBJECTS.map((x) => x.label), ...Object.values(cat.TOPICS).flat().map((x) => x.label),
    ...cat.REFLECT_QUESTIONS.map((x) => x.label), ...cat.HELP_INFO, cat.SAFETY_LINE, cat.EMPTY_ASPECT, cat.NOTE_PROMPT, cat.NOTE_EXAMPLE, cat.SEEN_BY_PARENTS,
  ];
  assert.ok(copy.length > 80);
  // Ranh giới từ theo chữ Việt (\b của JS không hiểu dấu).
  const banned = ["điểm", "xếp hạng", "thứ hạng", "trình độ", "cấp độ", "tài năng", "năng khiếu", "phần trăm", "giỏi hơn", "kém hơn", "so với", "bạn khác", "lười", "nhút nhát", "thông minh", "hướng nội", "hướng ngoại", "rối loạn", "trầm cảm", "tự kỷ", "tăng động", "sai", "thất bại", "bỏ cuộc", "cân nặng"];
  for (const s of copy) {
    assert.doesNotMatch(s, /[%—–]/, s);
    for (const w of banned) assert.doesNotMatch(s, new RegExp(`(?<![\\p{L}])${w}(?![\\p{L}])`, "iu"), `${w}: ${s}`);
  }
});

test("từ khóa nguy hiểm: có dấu, không dấu; câu thường không báo", () => {
  assert.equal(cat.hasDangerWords("Con bị bắt nạt ở lớp"), true);
  assert.equal(cat.hasDangerWords("con muon bien mat"), true);
  assert.equal(cat.hasDangerWords("Hôm nay con đá bóng vui lắm"), false);
  assert.equal(cat.hasDangerWords(""), false);
});

test("câu hỏi gợi chuyện cho điều còn đang khó hỏi con cần gì, không hỏi con làm được bằng cách nào", () => {
  const base = { id: "x", refId: "x", source: "entry" as const, date: "2026-05-04", time: null, aspect: "ki_nang" as const, topic: "tu_lap", teller: "ba_me" as const, text: "Con thử buộc dây giày bốn lần, chưa được.", kind: "moment" as const };
  assert.match(monthlyQuestion([{ ...base, marker: "con_kho" }], "2026-05")!.text, /ba mẹ giúp thế nào/);
  assert.match(monthlyQuestion([{ ...base, marker: "thuong" }], "2026-05")!.text, /bằng cách nào/);
});
