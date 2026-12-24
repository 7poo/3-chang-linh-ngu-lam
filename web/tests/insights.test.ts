// Màn Tiến bộ (docs/27): bốn góc nhìn, câu Lạc kể, việc tối nay. Hàm thuần, dữ liệu GIẢ.
import assert from "node:assert/strict";
import test from "node:test";
import {
  assignHref, balance, balanceLine, balanceSentence, balanceTip, CANNOT_SEE, kindOf, knowledgeLine, knowledgeSentence, knowledgeTip, lacStory, rhythmCalendar,
  rhythmLine, rhythmSentence, rhythmTip, skillStrips, stuckFlow, stuckLine, stuckSentence, STUCK_TIP, tonight, type TaskForInsight,
} from "../lib/insights.ts";
import { FORBIDDEN_IN_COPY, type JourneyEntry, type LivingRef } from "../lib/journey.ts";

let n = 0;
const e = (o: Partial<JourneyEntry> = {}): JourneyEntry => ({
  observation_id: `o${++n}`, local_day: "2026-12-22", indicator: "i", first_try: "correct", after_help: "unobserved", support_level: "none",
  source: "valid_bank", counted: true, item_key: `k${n}`, track_id: "CALC.ADD.D1", pos: n, ...o,
});
const hinted: Partial<JourneyEntry> = { first_try: "incorrect", after_help: "correct", support_level: "concrete_hint" };
const wrong: Partial<JourneyEntry> = { first_try: "incorrect", after_help: "unobserved" };
const SUB = "CALC.SUB_REGROUP.D2";
const dayOf = (iso: string) => iso.slice(0, 10);
const today = new Date("2026-12-23T12:00:00");
const task = (o: Partial<TaskForInsight> & { id: string; day?: string; types?: string[] }): TaskForInsight => {
  const { day = "2026-12-22", types = ["assign", "child_report_done", "confirm"], ...rest } = o;
  return { title: o.id, kind: "hoc", status: "parent_confirmed", events: types.map((type, i) => ({ at: `${day}T0${i + 1}:00:00`, actor: type === "child_report_done" || type === "ask_help" ? "child" : "parent", type })), ...rest };
};
const days = new Set(["2026-12-21", "2026-12-22", "2026-12-23"]);

test("dạng bài suy từ mã bước; mã lạ không xếp vào đâu", () => {
  assert.deepEqual(["CALC.ADD.D1", SUB, "CALC.MUL.D1", "CALC.DIV.D1", "PLAN.DIV.D1", "READ.X"].map(kindOf), ["add", "sub", "mul", "div", "plan", null]);
});

test("đường dấu chân: thứ tự dạng cố định, dấu theo thời gian, chưa rõ tách riêng và không đếm", () => {
  const list = [
    e({ track_id: SUB, local_day: "2026-12-22", ...hinted }), e({ track_id: SUB, local_day: "2026-12-20", ...wrong }), e({ track_id: SUB, local_day: "2026-12-23" }),
    e({ track_id: "PLAN.ADD.D1" }), e({ track_id: "CALC.ADD.D1", first_try: "unobserved", after_help: "unobserved", support_level: "orientation", source: "supporting" }),
  ];
  const s = skillStrips(list);
  assert.deepEqual(s.map((x) => x.kind), ["add", "sub", "plan"]);
  assert.deepEqual(s[1].marks.map((m) => m.outcome), ["not_yet", "supported", "independent"]);
  assert.equal(s[1].line, "3 bài gần đây: 1 tự làm, 1 có gợi ý, 1 chưa đúng");
  assert.equal(s[1].regroup, true);
  assert.deepEqual([s[0].marks.length, s[0].unknown.length, s[0].line, s[0].unknown[0].source], [0, 1, "Còn ít bài", "supporting"]);
});

test("đường dấu chân: chỉ xét ba lần gần nhất; dưới ba thì 'Còn ít bài' và không kết luận", () => {
  const many = [e(wrong), e(), e(), e()].map((x, i) => ({ ...x, local_day: `2026-12-2${i}` }));
  assert.equal(skillStrips(many)[0].line, "3 bài gần đây: 3 tự làm");
  assert.equal(knowledgeLine(skillStrips(many)), "Phép cộng con tự làm được");
  const few = skillStrips([e(wrong), e(wrong)]);
  assert.equal(knowledgeLine(few), "Con mới làm vài bài");
  assert.equal(knowledgeSentence(few), "Còn ít bài, mới xem được từng lần.");
  assert.equal(knowledgeLine([]), "Chưa có bài Toán");
});

test("khi gặp khó: mỗi lần vào đúng một nhánh và giữ đường đi của từng lần", () => {
  const a = e(hinted);
  const b = e({ ...wrong, item_key: "B", pos: 1 }), bLater = e({ item_key: "B", pos: 2 });
  const c = e(wrong);
  const d = e({ ...wrong, item_key: "D", pos: 1 }), dLater = e({ item_key: "D", pos: 2, first_try: "unobserved", after_help: "correct", support_level: "worked_example" });
  const hintFirst = e({ first_try: "unobserved", after_help: "correct", support_level: "concrete_hint" });
  const f = stuckFlow([a, b, bLater, c, d, dLater, hintFirst]);
  assert.equal(f.total, 4, "xem gợi ý trước khi thử không phải 'lần đầu chưa đúng'");
  assert.deepEqual(f.branches.map((x) => [x.key, x.n, x.obsIds]), [["hint", 2, [a.observation_id, d.observation_id]], ["later_alone", 1, [b.observation_id]], ["not_yet", 1, [c.observation_id]]]);
  assert.equal(f.branches.reduce((s, x) => s + x.n, 0), f.total);
  assert.deepEqual(f.events.map((x) => [x.kind, x.at, x.branch, x.helped, x.sourceIds]), [
    ["add", "2026-12-22", "hint", true, [a.observation_id]],
    ["add", "2026-12-22", "later_alone", false, [b.observation_id, bLater.observation_id]],
    ["add", "2026-12-22", "not_yet", false, [c.observation_id]],
    ["add", "2026-12-22", "hint", true, [d.observation_id, dLater.observation_id]],
  ]);
  assert.equal(stuckLine(f, true), "Vướng 4 lần, gỡ được 3");
  assert.equal(stuckSentence(f, true), "Con vướng 4 lần, 3 lần sau đó đã làm đúng.");
  const mixed = stuckFlow([e(hinted), e({ ...wrong, item_key: "M", pos: 1 }), e({ item_key: "M", pos: 2 })]);
  assert.equal(stuckSentence(mixed, true), "Con vướng 2 lần, cả 2 lần đều làm đúng sau đó.");
  const two = stuckFlow([e(hinted), e(hinted)]);
  assert.equal(stuckLine(two, true), "Vướng 2 lần, đều gỡ được");
  assert.equal(stuckSentence(two, true), "Con vướng 2 lần, cả 2 lần đều làm đúng sau khi có gợi ý.");
});

test("khi gặp khó: không có mã bài thì không đoán 'lần sau tự đúng'; khác bước không nối với nhau", () => {
  const f = stuckFlow([e({ ...wrong, item_key: undefined, pos: 1 }), e({ item_key: undefined, pos: 2 })]);
  assert.deepEqual(f.branches.map((x) => [x.key, x.n]), [["hint", 0], ["not_yet", 1]], "nhánh 0 vẫn được vẽ; không có mã bài thì không có nhánh 'lần sau tự đúng'");
  const g = stuckFlow([e({ ...wrong, item_key: "A", pos: 1, track_id: "PLAN.ADD.D1" }), e({ item_key: "A", pos: 2 })]);
  assert.deepEqual(g.branches.map((x) => [x.key, x.n]), [["hint", 0], ["later_alone", 0], ["not_yet", 1]]);
  assert.deepEqual(stuckFlow([e()]), { total: 0, branches: [], events: [] });
  assert.equal(stuckLine(stuckFlow([]), false), "Chưa có bài Toán");
});

test("lịch ô: tuần bắt đầu thứ Hai, phủ 7 và 28 ngày, ngày trước khoảng và tương lai trung tính", () => {
  const tasks = [task({ id: "a" }), task({ id: "b" }), task({ id: "c", day: "2026-12-10" })];
  const c7 = rhythmCalendar(tasks, 7, today, dayOf), c28 = rhythmCalendar(tasks, 28, today, dayOf);
  for (const c of [c7, c28]) {
    assert.ok(c.weeks.every((w) => w.length === 7 && new Date(w[0].day + "T12:00:00").getDay() === 1));
    assert.equal(c.weeks.flat().filter((d) => d.inRange).length, c.range);
    assert.ok(c.weeks.flat().filter((d) => d.future).every((d) => !d.inRange && d.childDone === 0));
  }
  const d22 = c7.weeks.flat().find((d) => d.day === "2026-12-22")!;
  assert.deepEqual([d22.assigned, d22.childDone, d22.confirmed], [2, 2, 2]);
  assert.equal(c7.weeks.flat().find((d) => d.isToday)!.day, "2026-12-23");
  assert.deepEqual([c7.doneDays, c28.doneDays, c7.confirmed, c28.confirmed], [1, 2, 2, 3]);
  assert.equal(rhythmLine(rhythmCalendar([], 7, today, dayOf)), "Chưa có việc xong");
});

test("cân bằng: chỉ việc đã xong trong khoảng, theo thứ tự loại cố định; việc cũ chưa có loại suy từ kind", () => {
  const b = balance([
    task({ id: "t1", category: "viec_nha" }), task({ id: "t2", kind: "cap" }), task({ id: "t3" }), task({ id: "t4", category: "viec_nha", status: "child_reported_done", types: ["assign", "child_report_done"] }),
    task({ id: "open", status: "in_progress" }), task({ id: "old", day: "2026-11-01" }), task({ id: "x", status: "cancelled" }),
  ], days, dayOf);
  assert.deepEqual(b.groups.map((g) => [g.category, g.refs.map((r) => r.taskId)]), [["hoc", ["t3"]], ["cap", ["t2"]], ["viec_nha", ["t1", "t4"]]]);
  assert.deepEqual([b.total, balanceLine(b)], [4, "Đã làm 3 loại việc"]);
});

test("Lạc kể: con tự làm gì VÀ còn cần giúp gì, kèm đúng nguồn; ít dữ liệu thì nói nhẹ; không sự kiện thì không có câu", () => {
  assert.equal(lacStory([]), null);
  const sub = [e({ track_id: SUB }), e({ track_id: SUB }), e({ track_id: SUB })];
  const mul = [e({ track_id: "CALC.MUL.D1", ...hinted }), e({ track_id: "CALC.MUL.D1" }), e({ track_id: "CALC.MUL.D1", ...hinted })];
  const both = lacStory([...sub, ...mul])!;
  assert.equal(both.text, "Mấy hôm nay con tự làm được phép trừ. Phép nhân còn cần gợi ý.");
  assert.deepEqual(both.obsIds, [...sub, ...mul].map((x) => x.observation_id));
  assert.equal(lacStory(sub, [], 28)!.text, "Mấy tuần nay con tự làm được phép trừ.");
  assert.equal(lacStory(mul)!.text, "Phép nhân còn cần gợi ý, ba mẹ làm cùng con nhé.");
  assert.equal(lacStory([e(wrong), e(wrong), e()])!.text, "Phép cộng con còn vướng, ba mẹ làm cùng con nhé.");
  const a = e(hinted);
  assert.deepEqual(lacStory([a]), { text: "Con mới làm vài bài Toán, mình xem thêm dần nhé.", obsIds: [a.observation_id], taskRefs: [] });
  const ref: LivingRef = { taskId: "t", title: "Dọn bàn", type: "ask_help", at: "2026-12-22T09:00:00" };
  assert.deepEqual(lacStory([], [ref]), { text: "Mấy hôm nay con nhờ người lớn giúp 1 lần.", obsIds: [], taskRefs: [ref] });
  assert.equal(lacStory([], [{ ...ref, type: "child_report_done" }])!.text, "Mấy hôm nay con đã báo xong 1 việc.");
});

test("tối nay: đúng một việc theo thứ tự ưu tiên cố định, luôn gọi tên việc hoặc dạng bài", () => {
  const strips = skillStrips([e({ track_id: SUB, ...hinted }), e({ track_id: SUB }), e({ track_id: SUB, ...hinted })]);
  const done = [task({ id: "t" })];
  const bal = balance(done, days, dayOf);
  const help = task({ id: "h", title: "Ôn bảng nhân 2 và 5", status: "in_progress", needsHelp: true }), wait = task({ id: "w", title: "Tưới cây", status: "child_reported_done" });
  assert.deepEqual(tonight({ strips, tasks: [help, wait], balance: bal }), { key: "help", title: "Giúp con:", task: "Ôn bảng nhân 2 và 5", why: "Con đang nhờ giúp việc này.", href: "/phu-huynh/viec/h" });
  assert.deepEqual(tonight({ strips, tasks: [wait], balance: bal }), { key: "confirm", title: "Xác nhận:", task: "Tưới cây", why: "Con đang chờ ba mẹ.", href: "/phu-huynh" });
  assert.equal(tonight({ strips, tasks: [wait, { ...wait, id: "w2" }], balance: bal }).tail, "và 1 việc khác");
  assert.deepEqual(tonight({ strips, tasks: done, balance: bal }), { key: "practice", title: "Cùng làm 2 bài trừ có nhớ", why: "2/3 bài cần gợi ý.", href: assignHref("Làm 2 bài toán trừ có nhớ") });
  assert.equal(assignHref("Làm 2 bài toán trừ"), "/phu-huynh/giao-viec?viec=L%C3%A0m%202%20b%C3%A0i%20to%C3%A1n%20tr%E1%BB%AB");
  const calm = skillStrips([e(), e(), e()]);
  const idea = tonight({ strips: calm, tasks: done, balance: bal });
  assert.deepEqual([idea.title, idea.href], ["Giao thử một việc nhà nhỏ", assignHref("Dọn góc học tập")]);
  const none = tonight({ strips: [], tasks: [], balance: balance([], days, dayOf) });
  assert.deepEqual([none.key, none.href], ["talk", null]);
});

test("mọi câu sinh ra: không nhãn, điểm, so sánh, phần trăm, gạch dài hay chữ 'bước'/'ghi nhận'", () => {
  const all: string[] = [CANNOT_SEE, STUCK_TIP];
  const tasksets: TaskForInsight[][] = [[], [task({ id: "t" })], [task({ id: "w", status: "child_reported_done" })], [task({ id: "h", status: "in_progress", needsHelp: true })],
    (["hoc", "cap", "viec_nha", "ca_nhan", "van_dong", "doc"] as const).map((category) => task({ id: category, category }))];
  const sets = [[], [e()], [e(), e(), e()], [e(wrong), e(wrong), e(wrong)], [e(hinted), e(hinted), e(hinted)], [e(hinted), e(wrong), e()],
    ["CALC.SUB_REGROUP.D2", "CALC.MUL.D1", "CALC.DIV.D1", "PLAN.ADD.D1"].flatMap((t) => [e({ track_id: t, ...hinted }), e({ track_id: t }), e({ track_id: t })]),
    ["support_level", "x"].map(() => e({ first_try: "unobserved", after_help: "correct", support_level: "worked_example" }))];
  for (const list of sets) for (const tasks of tasksets) {
    const strips = skillStrips(list), f = stuckFlow(list), b = balance(tasks, days, dayOf), c = rhythmCalendar(tasks, 7, today, dayOf);
    const t = tonight({ strips, tasks, balance: b });
    all.push(t.title, t.why, t.tail ?? "", ...strips.map((s) => s.line), knowledgeLine(strips), knowledgeSentence(strips), knowledgeTip(strips).text, stuckLine(f, list.length > 0),
      stuckSentence(f, list.length > 0), ...f.branches.map((x) => x.label), rhythmLine(c), rhythmSentence(c), rhythmTip(tasks), balanceLine(b), balanceSentence(b), balanceTip(b).text,
      lacStory(list)?.text ?? "");
  }
  for (const text of all) {
    assert.doesNotMatch(text, FORBIDDEN_IN_COPY, text);
    assert.doesNotMatch(text, /%|—|–|bước|ghi nhận|lượt|bằng chứng|tín hiệu|tiến bộ|thành thạo|cần luyện|tự giác/i, text);
  }
});
