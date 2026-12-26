// docs/27 mục 4: loại việc và gợi ý riêng cho từng bước. Dữ liệu giả.
import test from "node:test";
import assert from "node:assert/strict";
import { childCookie, ctx, errCode, fullSetup, getDb, mkReq, parentLogin, newFamily } from "./helpers-a.ts";
import { CATEGORY_INFO, categoryOf, TASK_CATEGORIES } from "../lib/task-catalog.ts";
import { applyAction, bagSteps, GENERIC_HINT, type Task } from "../lib/tasks.ts";
import { toTask, type ApiTask } from "../lib/api.ts";

const db = getDb();
const { openDb, migrate, loadMigrations, get, run } = await import("../server/db/index.ts");
const tasks = await import("../app/api/tasks/route.ts");
const one = await import("../app/api/tasks/[taskId]/route.ts");

const DAY = "2026-12-23";
let n = 0;
const post = (cookie: string, body: Record<string, unknown>, key = `cat-key-${++n}-0000`) => {
  const r = mkReq("POST", body, cookie);
  r.headers.set("idempotency-key", key);
  return tasks.POST(r, undefined);
};
const patch = (cookie: string, id: string, body: Record<string, unknown>) => one.PATCH(mkReq("PATCH", body, cookie), ctx({ taskId: id }));
const made = async (r: Response) => { assert.equal(r.status, 201); return (await r.json()) as ApiTask; };
const setup = async () => { const s = await fullSetup(); return { ...s, parent: await s.parentCookie() }; };

test("migration 930: việc cũ giữ nguyên, category NULL; CHECK khớp danh mục", () => {
  const old = openDb(":memory:");
  migrate(old, loadMigrations().filter((m) => m.version <= 920));
  run(old, "INSERT INTO families (id, name, created_at) VALUES ('f1', 'Nhà thử', 1)");
  run(old, "INSERT INTO children (id, family_id, nickname, age, created_at) VALUES ('c1', 'f1', 'Bé', 9, 1)");
  run(old, "INSERT INTO tasks (id, family_id, child_id, title, kind, status, due_date, created_at, updated_at) VALUES ('t1', 'f1', 'c1', 'Việc cũ', 'cap', 'assigned', ?, 1, 1)", DAY);
  assert.deepEqual(migrate(old), ["930_task_category.sql", "940_growth_journal.sql", "950_child_flow.sql", "960_task_plan.sql", "970_bag.sql", "980_companion.sql", "990_room.sql", "991_tutor_ai.sql", "992_lac_games.sql", "993_lac_activity.sql", "994_lac_activity_variant.sql", "995_lac_play.sql", "996_study_time.sql", "997_private_diary.sql", "998_diary_page.sql"]);
  const row = get<{ title: string; kind: "cap"; category: null }>(old, "SELECT title, kind, category FROM tasks WHERE id = 't1'")!;
  assert.deepEqual({ ...row }, { title: "Việc cũ", kind: "cap", category: null });
  assert.equal(categoryOf(row), "cap");
  for (const c of TASK_CATEGORIES) run(old, "UPDATE tasks SET category = ? WHERE id = 't1'", c);
  assert.throws(() => run(old, "UPDATE tasks SET category = 'la' WHERE id = 't1'"), /CHECK/);
  old.close();
});

test("category quyết định kind; mâu thuẫn là 422; bỏ trống thì lưu NULL và đọc theo kind", async () => {
  const s = await setup();
  const base = { child_id: s.childId, title: "Việc thử", due_date: DAY, steps: ["a", "b", "c"] };
  for (const category of TASK_CATEGORIES) {
    const t = await made(await post(s.parent, { ...base, category }));
    assert.equal(t.category, category);
    assert.equal(t.kind, CATEGORY_INFO[category].kind);
  }
  for (const bad of [{ kind: "hoc", category: "cap" }, { kind: "cap", category: "viec_nha" }]) {
    const r = await post(s.parent, { ...base, ...bad });
    assert.equal(r.status, 422);
    assert.equal(await errCode(r), "invalid_task");
  }
  assert.equal((await post(s.parent, { ...base, category: "lung_tung" })).status, 400);
  assert.equal((await post(s.parent, { ...base, category: "cap", steps: ["a"] })).status, 422, "việc cặp vẫn cần 3–7 bước");
  const t = await made(await post(s.parent, base));
  assert.equal(t.category, "hoc");
  assert.equal(get<{ category: string | null }>(db, "SELECT category FROM tasks WHERE id = ?", t.id)!.category, null);
  const cap = await made(await post(s.parent, { child_id: s.childId, title: "Cặp", due_date: DAY, kind: "cap" }));
  assert.equal(cap.category, "cap");
  assert.deepEqual(cap.steps.map((x) => x.hint), bagSteps().map((x) => x.hint), "bộ bước cặp mặc định giữ gợi ý riêng");
});

test("gợi ý từng bước: trộn chuỗi và {label, hint}; rỗng dùng gợi ý chung; con đọc được; quá dài và sai dạng bị từ chối", async () => {
  const s = await setup();
  const base = { child_id: s.childId, title: "Dọn phòng", due_date: DAY, category: "viec_nha", assign: true };
  const t = await made(await post(s.parent, { ...base, steps: ["Nhặt rác", { label: "Cất đồ chơi", hint: "Cho vào hộp\nmàu xanh nhé." }, { label: "Lau bàn", hint: "   " }, { label: "Gấp chăn" }] }));
  assert.deepEqual(t.steps.map((x) => x.hint), [GENERIC_HINT, "Cho vào hộp màu xanh nhé.", GENERIC_HINT, GENERIC_HINT]);
  const child = await childCookie(s.parent, s.childId);
  const seen = (await (await one.GET(mkReq("GET", undefined, child), ctx({ taskId: t.id }))).json()) as ApiTask;
  assert.equal(seen.steps[1].hint, "Cho vào hộp màu xanh nhé.");
  assert.equal(seen.category, "viec_nha");
  assert.equal(toTask(seen).category, "viec_nha");
  const parent = await parentLogin(s.login);
  assert.equal((await post(parent, { ...base, steps: [{ label: "x", hint: "a".repeat(121) }] })).status, 422);
  assert.equal((await post(parent, { ...base, steps: [{ label: "x".repeat(121) }] })).status, 422);
  assert.equal((await post(parent, { ...base, steps: ["x".repeat(120)] })).status, 201, "giới hạn tên bước cũ không đổi");
  for (const steps of [[{ hint: "thiếu tên" }], [{ label: "a", hint: 5 }], [null], [1], "a"]) assert.equal((await post(parent, { ...base, steps })).status, 400);
});

test("sửa việc: đổi category, gợi ý; giữ bước và gợi ý cũ khi chỉ gửi chuỗi", async () => {
  const s = await setup();
  const t = await made(await post(s.parent, { child_id: s.childId, title: "Đọc", due_date: DAY, steps: [{ label: "A", hint: "gợi ý A" }, "B", "C"] }));
  const a = (await (await patch(s.parent, t.id, { expected_version: t.version, category: "doc", steps: ["A", { label: "B", hint: "gợi ý B" }, "C"] })).json()) as ApiTask;
  assert.equal(a.category, "doc");
  assert.equal(a.kind, "hoc");
  assert.deepEqual(a.steps.map((x) => [x.id, x.hint]), [[t.steps[0].id, "gợi ý A"], [t.steps[1].id, "gợi ý B"], [t.steps[2].id, GENERIC_HINT]]);
  const b = (await (await patch(s.parent, t.id, { expected_version: a.version, category: "cap" })).json()) as ApiTask;
  assert.equal(b.kind, "cap");
  const c = (await (await patch(s.parent, t.id, { expected_version: b.version, title: "Tên mới" })).json()) as ApiTask;
  assert.equal(c.category, "cap", "sửa việc khác không làm mất category");
  assert.equal((await patch(s.parent, t.id, { expected_version: c.version, steps: ["một"] })).status, 422);
  assert.equal((await patch(s.parent, t.id, { expected_version: c.version, steps: [{ label: "A", hint: "a".repeat(121) }] })).status, 422);
});

test("khóa gửi lại tính cả category và gợi ý", async () => {
  const s = await setup();
  const body = { child_id: s.childId, title: "Vẽ", due_date: DAY, category: "sang_tao", steps: [{ label: "A", hint: "một" }] };
  const a = await made(await post(s.parent, body, "cat-idem-0001"));
  const again = await post(s.parent, body, "cat-idem-0001");
  assert.equal(again.status, 200);
  assert.equal(((await again.json()) as ApiTask).id, a.id);
  for (const changed of [{ ...body, category: "gia_dinh" }, { ...body, steps: [{ label: "A", hint: "hai" }] }, { ...body, category: undefined }]) {
    const r = await post(s.parent, changed, "cat-idem-0001");
    assert.equal(r.status, 409);
    assert.equal(await errCode(r), "idempotency_conflict");
  }
});

test("con và ba mẹ nhà khác không tạo hay sửa được", async () => {
  const s = await setup();
  const t = await made(await post(s.parent, { child_id: s.childId, title: "Việc", due_date: DAY, category: "khac" }));
  const other = await newFamily();
  const body = { child_id: s.childId, title: "Lạ", due_date: DAY, category: "khac" };
  assert.equal((await post(other.parent, body)).status, 404);
  assert.equal((await patch(other.parent, t.id, { expected_version: t.version, category: "doc" })).status, 404);
  const child = await childCookie(s.parent, s.childId);
  assert.equal((await post(child, body)).status, 403);
  assert.equal((await patch(child, t.id, { expected_version: t.version, category: "doc" })).status, 403);
});

test("máy trạng thái (dùng cho demo): edit nhận gợi ý và category", () => {
  const task: Task = { id: "t", title: "x", kind: "hoc", status: "assigned", needsHelp: false, paused: false, steps: [], dueDate: DAY, version: 1, feedback: [], events: [] };
  const r = applyAction(task, "parent", { type: "edit", title: "y", dueDate: DAY, category: "cap", stepLabels: [{ label: " A ", hint: "h" }, "B", "C", "  "] });
  assert.ok(r.ok);
  assert.equal(r.task.kind, "cap");
  assert.equal(r.task.category, "cap");
  assert.deepEqual(r.task.steps.map((x) => [x.label, x.hint]), [["A", "h"], ["B", GENERIC_HINT], ["C", GENERIC_HINT]]);
});
