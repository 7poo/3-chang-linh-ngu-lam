import test from "node:test";
import assert from "node:assert/strict";
import { applyAction, bagSteps, type Actor, type Task, type TaskAction } from "../lib/tasks.ts";
import { bank, observe, photos, recommend } from "../lib/math.ts";
import { createSessionClient, GUIDE_KEY, parseState, STATE_KEY } from "../lib/api-client.ts";
import { hasNumber, splitQuestions } from "../lib/text.ts";

const task = (): Task => ({ id: "t", title: "Cặp", kind: "cap", status: "assigned", needsHelp: false, paused: false,
  steps: bagSteps(), dueDate: "2026-12-20", version: 1, feedback: [], events: [] });
const must = (t: Task, actor: Actor, action: TaskAction) => {
  const r = applyAction(t, actor, action);
  assert.ok(r.ok, r.ok ? "" : r.error);
  return r.task;
};

test("Trẻ không tự xác nhận; báo xong cần đủ bước và không đang tạm dừng", () => {
  let t = must(task(), "child", { type: "start" });
  assert.equal(applyAction(t, "child", { type: "child_report_done" }).ok, false);
  for (const s of t.steps) t = must(t, "child", { type: "mark_step_done", stepId: s.id });
  t = must(t, "child", { type: "pause" });
  assert.equal(applyAction(t, "child", { type: "child_report_done" }).ok, false);
  t = must(must(t, "child", { type: "resume" }), "child", { type: "child_report_done" });
  assert.equal(t.status, "child_reported_done");
  assert.equal(applyAction(t, "child", { type: "confirm" }).ok, false);
  t = must(t, "parent", { type: "confirm" });
  assert.equal(t.status, "parent_confirmed");
  assert.equal(applyAction(t, "parent", { type: "reopen_confirmed", reason: " " }).ok, false);
  const reopened = must(t, "parent", { type: "reopen_confirmed", reason: "Thiếu thước", stepId: "s3" });
  assert.ok(reopened.events.some((e) => e.type === "confirm"), "giữ lịch sử xác nhận");
  assert.equal(reopened.steps.find((s) => s.id === "s3")?.done, false);
});

test("Xác nhận rồi mở lại: bắt buộc chọn bước, con không nộp lại được ngay", () => {
  let t = must(task(), "child", { type: "start" });
  for (const s of t.steps) t = must(t, "child", { type: "mark_step_done", stepId: s.id });
  t = must(must(t, "child", { type: "child_report_done" }), "parent", { type: "confirm" });
  // Không có bước (state rỗng) bị từ chối, không mở lại âm thầm giữ nguyên các bước đã xong.
  assert.equal(applyAction(t, "parent", { type: "reopen_confirmed", reason: "Thiếu thước" }).ok, false);
  assert.equal(applyAction(t, "parent", { type: "reopen_confirmed", reason: "Thiếu thước", stepId: "zzz" }).ok, false);
  // Bước hiển thị mặc định là bước đầu: gửi đúng giá trị đó.
  const r = must(t, "parent", { type: "reopen_confirmed", reason: "Thiếu thước", stepId: t.steps[0].id });
  assert.equal(r.status, "in_progress");
  assert.equal(r.steps[0].done, false);
  assert.equal(applyAction(r, "child", { type: "child_report_done" }).ok, false);
});

test("Gợi ý ôn: tối đa 3 thẻ, cùng dạng và độ khó", () => {
  assert.deepEqual(recommend([]), []);
  const log = [observe(photos[0], 0, "×", "+"), observe(photos[1], 1, "36", "26"),
    observe(photos[2], 0, "×"), observe(photos[3], 0, "+")];
  const picks = recommend(log);
  assert.equal(picks.length, 3);
  for (const p of picks) {
    assert.ok(bank.some((b) => b.id === p.task.id)); // recommend dùng kho công khai (cùng id/đề)
    assert.equal(p.task.level, p.group[0].task.level);
    assert.equal(p.task.topic, p.group[0].task.topic);
  }
});

test("Chỉ phụ huynh sửa việc; bước giữ nguyên nội dung thì giữ tiến độ", () => {
  let t = must(task(), "child", { type: "start" });
  t = must(t, "child", { type: "mark_step_done", stepId: "s1" });
  const edit: TaskAction = { type: "edit", title: "Cặp thứ hai", dueDate: "2026-12-21",
    stepLabels: [t.steps[0].label, "Bỏ bình nước vào cặp", "Kiểm tra lại"] };
  assert.equal(applyAction(t, "child", edit).ok, false);
  t = must(t, "parent", edit);
  assert.deepEqual(t.steps.map((s) => s.done), [true, false, false]);
  assert.equal(new Set(t.steps.map((s) => s.id)).size, 3);
  assert.equal(applyAction(t, "parent", { ...edit, stepLabels: ["một"] }).ok, false);
});

test("Mở lại sau khi con tự báo: bỏ đánh dấu bước, ghi lý do, chỉ từ trạng thái con báo xong", () => {
  let t = must(task(), "child", { type: "start" });
  assert.equal(applyAction(t, "parent", { type: "reopen" }).ok, false);
  for (const s of t.steps) t = must(t, "child", { type: "mark_step_done", stepId: s.id });
  t = must(t, "child", { type: "child_report_done" });
  assert.equal(applyAction(t, "parent", { type: "reopen", stepId: "zzz" }).ok, false);
  const r = must(t, "parent", { type: "reopen", stepId: "s2", reason: "Kiểm lại sách" });
  assert.equal(r.status, "in_progress");
  assert.equal(r.steps.find((s) => s.id === "s2")?.done, false);
  assert.match(r.events.at(-1)?.detail ?? "", /Kiểm lại sách/);
  assert.equal(applyAction(r, "parent", { type: "reopen" }).ok, false);
});

test("Tách nhiều câu hỏi và phát hiện đề thiếu số", () => {
  assert.deepEqual(splitQuestions("Bạn An có 12 chiếc bút. Chia đều cho 3 bạn thì mỗi bạn mấy chiếc?"), ["Bạn An có 12 chiếc bút. Chia đều cho 3 bạn thì mỗi bạn mấy chiếc?"]);
  assert.equal(splitQuestions("1. Có 5 quả táo, ăn 2 quả. Còn mấy quả?\n2. Có 3 túi, mỗi túi 4 viên bi. Có mấy viên bi?").length, 2);
  assert.equal(splitQuestions("Có 5 quả táo, ăn 2 quả. Còn mấy quả? Có 3 túi bi, mỗi túi 4 viên. Tất cả mấy viên?").length, 2);
  assert.equal(hasNumber("Bạn An có một số bút"), false);
  assert.equal(hasNumber("Có 3 cái bút"), true);
});

const fakeStorage = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) };
};
const base = () => ({
  child: { nickname: "An", ageBand: "8–9" as const, preference: "" },
  consent: { guidance: true, photo: true, learningProfile: true },
  tasks: [], sessions: [], observations: [], disputed: [],
});

test("Lớp dữ liệu sessionStorage: lưu/đọc, thiếu trường thì lấy mặc định, dữ liệu hỏng thì báo lỗi", async () => {
  const st = fakeStorage();
  const client = createSessionClient(() => st, base);
  assert.equal(await client.loadState(), null);
  await client.saveState({ ...base(), child: { nickname: "Bi", ageBand: "10–12", preference: "x" } });
  assert.equal((await client.loadState())?.child.nickname, "Bi");

  const partial = parseState(JSON.stringify({ consent: { photo: false } }), base());
  assert.equal(partial.consent.photo, false);
  assert.equal(partial.consent.guidance, true);
  assert.deepEqual(partial.tasks, []);

  st.setItem(STATE_KEY, "{hỏng");
  await assert.rejects(client.loadState());
  st.setItem(STATE_KEY, JSON.stringify({ tasks: "không phải mảng" }));
  await assert.rejects(client.loadState());

  await client.saveGuide({ id: "g" });
  assert.deepEqual(await client.loadGuide(), { id: "g" });
  await client.saveGuide(null);
  assert.equal(st.getItem(GUIDE_KEY), null);
});

test("readerReady: demo luôn sẵn sàng, api chỉ khi bật NEXT_PUBLIC_LAC_READER=1", async () => {
  const { readerReady } = await import("../lib/reader.ts");
  const old = process.env.NEXT_PUBLIC_LAC_READER;
  try {
    delete process.env.NEXT_PUBLIC_LAC_READER;
    assert.equal(readerReady("demo"), true);
    assert.equal(readerReady("api"), false);
    process.env.NEXT_PUBLIC_LAC_READER = "0";
    assert.equal(readerReady("api"), false);
    process.env.NEXT_PUBLIC_LAC_READER = "1";
    assert.equal(readerReady("api"), true);
  } finally {
    if (old === undefined) delete process.env.NEXT_PUBLIC_LAC_READER; else process.env.NEXT_PUBLIC_LAC_READER = old;
  }
});
