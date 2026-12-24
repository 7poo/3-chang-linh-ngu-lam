import test from "node:test";
import assert from "node:assert/strict";
import { activityChart, activityEntries, dayEntries, growthPath, opOf, operationTally, supportOf } from "../lib/activity-series.ts";
import { gardenDayName, gardenDays, OP_NAME, OP_SYMBOL } from "../components/visual/progressLogic.ts";
import type { Task } from "../lib/tasks.ts";
import type { ApiProfile, ProfileHistory, ProfileTrack } from "../lib/api.ts";

const NOW = new Date("2026-12-22T09:00:00");
let n = 0;
const h = (day: string, over: Partial<ProfileHistory> = {}): ProfileHistory => ({
  observation_id: `o${++n}`, local_day: day, indicator: "x", first_try: "correct", after_help: "unobserved", support_level: "none",
  source: "valid_bank", counted: true, ...over,
});
const track = (id: string, history: ProfileHistory[]): ProfileTrack => ({
  track_id: id, status: "insufficient_evidence", reason_code: "not_validated", counts: { n: 0, c: 0, r: 0, a: 0 }, distinct_items: 0, distinct_days: 0,
  due_day: null, open_disputes: 0, history, excluded: [],
});
const prof = (tracks: ProfileTrack[]): ApiProfile => ({ child_id: "c", domain: "math", as_of: 0, rule: { version: "v", enabled: false, approved: false }, tracks, limitations: [] });
const ON = { allowed: true, range: 7 as const, now: NOW };

test("phân loại hỗ trợ: tự làm / có hỗ trợ / chưa rõ, không đoán", () => {
  assert.equal(supportOf(h("2026-12-22")), "independent");
  assert.equal(supportOf(h("2026-12-22", { support_level: "concrete_hint" })), "supported");
  assert.equal(supportOf(h("2026-12-22", { first_try: "unobserved", support_level: "none" })), "supported");
  assert.equal(supportOf(h("2026-12-22", { support_level: "weird" })), "unknown");
});
test("chưa đồng ý hoặc chưa tải: không có cột nào, và khác nhau", () => {
  const p = prof([track("CALC.ADD.D1", [h("2026-12-22")])]);
  assert.deepEqual(activityChart(p, { ...ON, allowed: false }), { state: "off", range: 7, days: [], total: 0, counted: 0, max: 0, ticks: [] });
  assert.equal(activityChart(null, ON).state, "loading");
  assert.equal(activityChart(undefined, ON).days.length, 0);
});
test("chưa có hoạt động: rỗng, không phải bảy cột 0", () => {
  const c = activityChart(prof([]), ON);
  assert.equal(c.state, "empty"); assert.deepEqual(c.days, []);
  const old = activityChart(prof([track("CALC.ADD.D1", [h("2026-10-01")])]), ON);
  assert.equal(old.state, "empty");
});
test("biểu đồ 7 ngày: đủ ngày, tổng cột bằng số bản ghi, loại trùng observation_id", () => {
  const dup = h("2026-12-22");
  const p = prof([
    track("PLAN.ADD.D1", [dup, h("2026-12-22", { support_level: "orientation" }), h("2026-12-20"), h("2026-12-01")]),
    track("CALC.ADD.D1", [dup, h("2026-12-22", { counted: false, drop_reason: "repeat_item" })]),
  ]);
  const c = activityChart(p, ON);
  assert.equal(c.state, "ready"); assert.equal(c.days.length, 7);
  assert.equal(c.days.at(-1)?.day, "2026-12-22"); assert.equal(c.days.at(-1)?.isToday, true);
  const today = c.days.at(-1)!;
  assert.deepEqual([today.total, today.independent, today.supported, today.unknown], [3, 2, 1, 0]);
  assert.equal(c.total, 4); // 3 hôm nay + 1 ngày 20; ngày 01 ngoài khung
  assert.equal(c.days.reduce((a, d) => a + d.total, 0), c.total);
  assert.equal(c.counted, 3); // lượt được tính tách riêng, không cộng chung
  assert.equal(c.max, 3); assert.deepEqual(c.ticks, [0, 1, 2, 3]);
  assert.equal(activityEntries(p).length, 5);
});
test("28 ngày gồm ngày cũ hơn; ít lượt thì báo ít dữ liệu nhưng vẫn có cột thật", () => {
  const p = prof([track("PLAN.SUB.D1", [h("2026-12-02"), h("2026-12-22")])]);
  assert.equal(activityChart(p, { ...ON, range: 7 }).total, 1);
  const c = activityChart(p, { ...ON, range: 28 });
  assert.equal(c.days.length, 28); assert.equal(c.total, 2); assert.equal(c.state, "sparse");
});
test("danh sách của một ngày: mới nhất trước, có giới hạn", () => {
  const p = prof([track("PLAN.ADD.D1", [h("2026-12-22"), h("2026-12-22"), h("2026-12-22"), h("2026-12-22"), h("2026-12-21")])]);
  assert.equal(dayEntries(p, "2026-12-22", true, 3).length, 3);
  assert.deepEqual(dayEntries(p, "2026-12-22", false), []);
  assert.deepEqual(dayEntries(null, "2026-12-22", true), []);
});
test("đường mầm của bé: bảy ngày, chỉ có/không, không điểm", () => {
  const p = prof([track("PLAN.ADD.D1", [h("2026-12-22"), h("2026-12-22"), h("2026-12-19")])]);
  const g = growthPath(p, { allowed: true, now: NOW });
  assert.equal(g.state, "ready"); assert.equal(g.nodes.length, 7);
  assert.deepEqual(g.nodes.filter((x) => x.active).map((x) => x.day), ["2026-12-19", "2026-12-22"]);
  assert.equal(g.nodes.at(-1)?.isToday, true);
  assert.deepEqual(Object.keys(g.nodes[0]).sort(), ["active", "day", "isToday"]);
  assert.deepEqual(growthPath(p, { allowed: false, now: NOW }), { state: "off", nodes: [] });
  assert.deepEqual(growthPath(prof([]), { allowed: true, now: NOW }), { state: "empty", nodes: [] });
  assert.equal(growthPath(null, { allowed: true, now: NOW }).state, "loading");
});
test("phép toán đã luyện: gom theo cộng/trừ/nhân/chia, không xếp hạng", () => {
  const p = prof([track("PLAN.ADD.D1", [h("2026-12-22")]), track("CALC.ADD.D2", [h("2026-12-22")]), track("CALC.MUL.D1", [h("2026-12-21")]), track("PLAN.DIV.D1", [h("2026-12-21")]), track("CALC.DIV.D1", [h("2026-12-20")])]);
  assert.deepEqual(operationTally(p, true), [{ op: "add", total: 2 }, { op: "sub", total: 0 }, { op: "mul", total: 1 }, { op: "div", total: 2 }]);
  assert.deepEqual(["PLAN.ADD.D1", "CALC.SUB_REGROUP.D2", "CALC.MUL.D1", "PLAN.DIV.D1", "PLAN.XYZ.D1"].map(opOf), ["add", "sub", "mul", "div", null]);
  assert.equal(OP_SYMBOL.div, ":");
  assert.equal(OP_NAME.div, "Chia");
  assert.deepEqual(operationTally(p, false), []);
  assert.deepEqual(operationTally(null, true), []);
});

const task = (id: string, over: Partial<Task> = {}): Task => ({
  id, title: `Việc ${id}`, kind: "hoc", status: "parent_confirmed", needsHelp: false, paused: false, steps: [], dueDate: "2026-12-22", version: 1, feedback: [], events: [], ...over,
});
test("vườn của bé: mỗi việc đã làm và mỗi bài đã thử một hình, ngày trống không hiện", () => {
  const p = prof([
    track("PLAN.DIV.D1", [h("2026-12-20", { item_key: "bank-12" })]),
    track("CALC.DIV.D1", [h("2026-12-20", { item_key: "bank-12" })]),
  ]);
  const tasks = [
    task("a", { category: "viec_nha", feedback: [{ at: "2026-12-22T01:00:00Z", text: "Cảm ơn con" }] }),
    task("b", { category: "doc", status: "child_reported_done", events: [{ at: "2026-12-21T03:00:00", actor: "child", type: "child_report_done" }] }),
    task("c", { kind: "cap" }),
    task("d", { status: "assigned" }),
    task("e", { dueDate: "2026-11-01" }),
  ];
  const on = gardenDays(tasks, p, { learning: true, now: NOW });
  assert.deepEqual(on.map((d) => d.day), ["2026-12-22", "2026-12-21", "2026-12-20"]);
  assert.deepEqual(on[0].items.map((i) => i.art), ["broom", "bag"]);
  assert.equal(on[0].items[0].say, "Tớ đã làm: Việc a");
  assert.equal(on[0].items[0].note, "Cảm ơn con");
  assert.deepEqual(on[2].items.map((i) => [i.type, i.op, i.say]), [["lesson", "div", "Tớ đã thử một bài toán chia."]]);
  // Bé không nhận mã bài: hai bài cùng phép trong một ngày vẫn là hai hình, không phải bốn.
  const two = prof([track("PLAN.ADD.D1", [h("2026-12-22"), h("2026-12-22")]), track("CALC.ADD.D1", [h("2026-12-22"), h("2026-12-22")])]);
  assert.equal(gardenDays([], two, { learning: true, now: NOW })[0].items.length, 2);
  const off = gardenDays(tasks, p, { learning: false, now: NOW });
  assert.deepEqual(off.flatMap((d) => d.items.map((i) => i.id)), ["task-a", "task-c"]);
  assert.deepEqual(gardenDays([], null, { learning: true, now: NOW }), []);
  assert.equal(gardenDayName("2026-12-22", NOW), "Hôm nay");
  assert.equal(gardenDayName("2026-12-21", NOW), "Hôm qua");
  assert.equal(gardenDayName("2026-12-19", NOW), "T7 19/12");
});
