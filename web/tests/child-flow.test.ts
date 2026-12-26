// docs/30: luật việc qua route thật: việc tự chọn, "làm cùng người lớn", xóa và migration. Dữ liệu giả.
import test from "node:test";
import assert from "node:assert/strict";
import { childCookie, ctx, errCode, fullSetup, getDb, mkReq, newChild, parentLogin } from "./helpers-a.ts";

const db = getDb();
const { openDb, migrate, loadMigrations, get, all, run } = await import("../server/db/index.ts");
const tasksRoute = await import("../app/api/tasks/route.ts");
const taskOne = await import("../app/api/tasks/[taskId]/route.ts");
const selfRoute = await import("../app/api/tasks/self/route.ts");
const actions = await import("../app/api/tasks/[taskId]/actions/route.ts");
const steps = await import("../app/api/tasks/[taskId]/steps/[stepId]/actions/route.ts");
const summaryRoute = await import("../app/api/summary/[childId]/route.ts");
const { purgeChild } = await import("../server/tasks/purge.ts");
const { familyDate } = await import("../server/summary/service.ts");
const { selfPickCards, pickFour, lapsedSelfPick } = await import("../lib/self-pick.ts");
const { taskNeedsAdult } = await import("../lib/task-templates.ts");
const { toTask } = await import("../lib/api.ts");

const ALL = ["guidance", "photo", "learning_profile", "growth_journal"];
const today = () => familyDate(Date.now());
const daysAgo = (d: number) => familyDate(Date.now() - d * 86_400_000);
let k = 0;
const newKey = () => `childflow-key-${++k}-0000`;
const send = (method: string, cookie: string, body?: unknown, key?: string, url?: string) => {
  const r = mkReq(method, body, cookie, undefined, url);
  if (key) r.headers.set("idempotency-key", key);
  return r;
};
type Task = { id: string; title: string; status: string; version: number; origin: string; needs_adult: boolean; steps: { id: string }[]; events: { actor: string; type: string }[] };

const setup = async (purposes = ALL) => { const s = await fullSetup(purposes); return { ...s, parent: await s.parentCookie() }; };
const pick = (cookie: string, templateId: unknown, key = newKey(), extra: Record<string, unknown> = {}) => selfRoute.POST(send("POST", cookie, { template_id: templateId, ...extra }, key), undefined);
const picked = async (cookie: string, templateId: string, key = newKey()) => {
  const r = await pick(cookie, templateId, key);
  assert.equal(r.status, 201, await r.clone().text());
  return (await r.json()) as Task;
};
const act = (cookie: string, t: { id: string; version: number }, action: string, reason?: string) =>
  actions.POST(send("POST", cookie, { action, expected_version: t.version, client_action_id: newKey(), ...(reason ? { reason } : {}) }), ctx({ taskId: t.id }));
const ok = async (r: Response) => { assert.ok(r.status < 300, await r.clone().text()); return (await r.json()) as Task; };
const parentTask = async (cookie: string, childId: string, title = "Đọc sách", stepLabels = ["Mở sách"]) =>
  ok(await tasksRoute.POST(send("POST", cookie, { child_id: childId, title, due_date: today(), steps: stepLabels, assign: true }, newKey()), undefined));
const childList = async (cookie: string, date = today()) => ((await (await tasksRoute.GET(send("GET", cookie, undefined, undefined, `http://x.test/api?date=${date}`), undefined)).json()) as { tasks: Task[] }).tasks;

// ---------- việc tự chọn ----------

test("thẻ tự chọn: đúng danh sách đã duyệt, không thẻ nào cần người lớn, đủ loại", () => {
  const cards = selfPickCards();
  assert.deepEqual(cards.map((c) => c.id), [
    "bang-nhan", "bang-chia", "bai-toan-loi-van", "bai-tap-toan", "chinh-ta", "tieng-anh", "bai-ve-nha", "on-kiem-tra", "hoc-thuoc-tho", "tap-lam-van", "luyen-chu",
    "doc-sach", "doc-thanh-tieng",
    "chuan-bi-cap", "do-the-duc", "do-di-choi",
    "don-phong", "don-ban-hoc", "cat-do-choi", "gap-quan-ao", "gap-chan", "quet-nha", "don-com", "cham-cay", "don-phong-khach",
    "danh-rang", "rua-tay", "di-ngu", "buoi-sang", "uong-nuoc",
    "tap-the-duc",
    "ve-tranh", "tap-dan", "viet-truyen", "lam-thiep", "tap-hat", "lego",
    "ong-ba", "cung-gia-dinh", "viet-thu", "sinh-nhat", "nhat-rau",
  ]);
  for (const c of cards) {
    assert.equal(taskNeedsAdult(c.title, c.steps), false, c.id);
    assert.ok(c.steps.length >= 3 && c.steps.length <= 7, c.id);
    assert.ok(!/\d|undefined/.test(c.title), c.title);
  }
  assert.equal(new Set(cards.map((c) => c.title)).size, cards.length, "tên không trùng (dùng để chặn chọn trùng)");
  const by = new Map<string, number>();
  for (const c of cards) by.set(c.category, (by.get(c.category) ?? 0) + 1);
  assert.ok([...by.values()].filter((n) => n >= 2).length >= 7);
  for (let seed = 0; seed < 20; seed++) {
    const four = pickFour(seed);
    assert.equal(new Set(four.map((c) => c.category)).size, 4);
    assert.deepEqual(four, pickFour(seed));
    assert.ok(pickFour(seed, "viec_nha").every((c) => c.category === "viec_nha"));
  }
  assert.notDeepEqual(pickFour(0), pickFour(1));
  assert.equal(pickFour(3, "van_dong").length, 1);
});

test("con tự chọn: tên và bước do máy chủ, trùng và trần 3, gửi lại không tạo thêm, mã lạ bị từ chối", async () => {
  const s = await setup(["guidance"]); // không cần đồng ý nhật ký: cùng luật như thao tác việc của con
  const key = newKey();
  const first = await ok(await pick(s.child, "doc-sach", key, { title: "Đi mua đồ một mình", steps: ["x"] }));
  assert.deepEqual([first.title, first.origin, first.status, first.version, first.needs_adult], ["Đọc sách", "child", "assigned", 2, false]);
  assert.deepEqual(first.events.map((e) => `${e.actor}:${e.type}`), ["child:create", "child:assign"]);
  const again = await pick(s.child, "doc-sach", key);
  assert.equal(again.status, 200);
  assert.equal(((await again.json()) as Task).id, first.id);
  assert.equal(await errCode(await pick(s.child, "lego", key)), "idempotency_conflict");
  assert.equal(await errCode(await pick(s.child, "doc-sach")), "self_pick_duplicate");
  for (const bad of ["luoc-trung", "quet", "di-mua-do", "", null, 5]) assert.equal((await pick(s.child, bad)).status, 422, String(bad));
  await picked(s.child, "lego");
  await picked(s.child, "quet-nha");
  const fourth = await pick(s.child, "ve-tranh");
  assert.equal(fourth.status, 409);
  const err = ((await fourth.json()) as { error: { code: string; message: string } }).error;
  assert.deepEqual(err, { code: "self_pick_limit", message: "Con đang có 3 việc tự chọn rồi" });
  // việc ba mẹ giao không tính vào trần, việc tự chọn quá ngày cũng không
  run(db, "UPDATE tasks SET due_date = ? WHERE id = ?", daysAgo(2), first.id);
  const freed = await picked(s.child, "ve-tranh");
  assert.equal(freed.origin, "child");
  await ok(await act(s.child, freed, "cancel"));
  await picked(s.child, "doc-sach");
});

test("bỏ việc: con chỉ bỏ việc tự chọn chưa báo xong; ba mẹ vẫn xác nhận, mở lại, hủy", async () => {
  const s = await setup();
  const mineTask = await picked(s.child, "lego");
  const given = await parentTask(s.parent, s.childId);
  assert.equal(given.origin, "parent");
  assert.equal((await act(s.child, given, "cancel")).status, 403);
  let t = await ok(await act(s.child, mineTask, "start"));
  const cancelled = await ok(await act(s.child, t, "cancel", "chữ con gõ"));
  assert.equal(cancelled.status, "cancelled");
  assert.equal(get<{ detail: string | null }>(db, "SELECT detail FROM task_events WHERE task_id = ? AND type = 'cancel'", t.id)!.detail, null);

  t = await ok(await act(s.child, await picked(s.child, "uong-nuoc"), "start"));
  for (const st of t.steps) t = await ok(await steps.POST(send("POST", s.child, { action: "mark_step_done", expected_version: t.version, client_action_id: newKey() }), ctx({ taskId: t.id, stepId: st.id })));
  t = await ok(await act(s.child, t, "child_report_done"));
  assert.equal((await act(s.child, t, "cancel")).status, 409);
  assert.equal((await act(s.child, t, "parent_confirm")).status, 403);
  t = await ok(await act(s.parent, t, "reopen"));
  t = await ok(await act(s.child, t, "child_report_done"));
  const other = await ok(await act(s.parent, await picked(s.child, "rua-tay"), "cancel", "để mai"));
  assert.equal(other.status, "cancelled");

  const b = await setup();
  assert.equal((await act(b.child, mineTask, "cancel")).status, 404);
  const text = JSON.stringify(await (await summaryRoute.GET(send("GET", s.parent, undefined, undefined, `http://x.test/api?date=${today()}`), ctx({ childId: s.childId }))).json());
  assert.ok(text.includes("Con tự chọn “Xếp lego”") && text.includes("Con bỏ việc tự chọn “Xếp lego”") && !text.includes("Ba mẹ đã giao “Xếp lego”"));
});

test("Làm cùng người lớn: tính khi đọc cho cả việc cũ và phản hồi gửi lại cũ", async () => {
  const s = await setup();
  const risky = await parentTask(s.parent, s.childId, "Nấu cơm", ["Vo gạo", "Cắm nồi cơm"]);
  const calm = await parentTask(s.parent, s.childId);
  assert.deepEqual([risky.needs_adult, calm.needs_adult], [true, false]);
  const list = await childList(s.child);
  assert.equal(list.find((t) => t.id === risky.id)!.needs_adult, true);
  assert.equal(((await (await taskOne.GET(send("GET", s.parent), ctx({ taskId: risky.id }))).json()) as Task).needs_adult, true);
  // phản hồi lưu trước migration 950
  const key = newKey();
  const body = { child_id: s.childId, title: "Rán trứng", due_date: today(), assign: true };
  await ok(await tasksRoute.POST(send("POST", s.parent, body, key), undefined));
  run(db, "UPDATE task_idempotency SET response = json_remove(response, '$.task.needs_adult', '$.task.origin') WHERE key = ?", key);
  const replay = await ok(await tasksRoute.POST(send("POST", s.parent, body, key), undefined));
  assert.deepEqual([replay.needs_adult, replay.origin], [true, "parent"]);
  assert.equal(toTask(replay as never).needsAdult, true);
});

test("việc tự chọn quá ngày: tính là quá ngày, không xóa, không nhắc nợ; đã mở lại thì vẫn hiện", () => {
  const T = "2026-12-24";
  const mk = (origin: "child" | "parent", events: { at: string; actor: "parent" | "child"; type: string }[] = []) =>
    ({ id: origin, title: "v", kind: "hoc" as const, status: "assigned" as const, origin, needsHelp: true, paused: false, steps: [], dueDate: "2026-12-20", version: 1, feedback: [], events });
  const lapsed = mk("child");
  assert.equal(lapsedSelfPick(lapsed, T), true);
  assert.equal(lapsedSelfPick(mk("child", [{ at: "x", actor: "parent", type: "reopen" }]), T), false);
  assert.equal(lapsedSelfPick(mk("parent"), T), false);
});

test("xóa dữ liệu việc và hồ sơ xóa cả việc tự chọn", async () => {
  const s = await setup();
  await picked(s.child, "lego");
  const fam = get<{ family_id: string }>(db, "SELECT family_id FROM children WHERE id = ?", s.childId)!.family_id;
  purgeChild(db, { childId: s.childId, familyId: fam });
  assert.equal(all(db, "SELECT id FROM tasks WHERE child_id = ?", s.childId).length, 0);
});

test("migration 950 trên CSDL 940 có dữ liệu: giữ nguyên, mặc định đúng, CHECK chặn giá trị lạ", () => {
  const old = openDb(":memory:");
  migrate(old, loadMigrations().filter((m) => m.version <= 940));
  run(old, "INSERT INTO families (id, name, created_at) VALUES ('f1', 'Nhà thử', 1)");
  run(old, "INSERT INTO children (id, family_id, nickname, age, created_at) VALUES ('c1', 'f1', 'Bé', 9, 1)");
  run(old, "INSERT INTO tasks (id, family_id, child_id, title, kind, status, due_date, created_at, updated_at) VALUES ('t1', 'f1', 'c1', 'Việc cũ', 'hoc', 'assigned', '2026-12-01', 1, 1)");
  run(old, "INSERT INTO journal_entries (id, family_id, child_id, author, kind, aspect, text, visibility, happened_on, created_at, updated_at) VALUES ('j1', 'f1', 'c1', 'parent', 'moment', 'ki_nang', 'cũ', 'shared', '2026-12-01', 1, 1)");
  assert.deepEqual(migrate(old), ["950_child_flow.sql", "960_task_plan.sql", "970_bag.sql", "980_companion.sql", "990_room.sql", "991_tutor_ai.sql", "992_lac_games.sql", "993_lac_activity.sql", "994_lac_activity_variant.sql", "995_lac_play.sql", "996_study_time.sql", "997_private_diary.sql", "998_diary_page.sql"]);
  assert.deepEqual({ ...get(old, "SELECT title, origin FROM tasks WHERE id = 't1'") as object }, { title: "Việc cũ", origin: "parent" });
  assert.deepEqual({ ...get(old, "SELECT text, parent_reply, child_unread FROM journal_entries WHERE id = 'j1'") as object }, { text: "cũ", parent_reply: null, child_unread: 0 });
  assert.throws(() => run(old, "UPDATE tasks SET origin = 'ai' WHERE id = 't1'"));
  assert.throws(() => run(old, "UPDATE journal_entries SET parent_reply = 'ghet' WHERE id = 'j1'"));
  old.close();
});

test("trần 20 việc tự chọn tạo trong một ngày: chọn rồi bỏ mãi thì 429; gửi lại khóa cũ vẫn trả kết quả cũ; việc ngày trước không tính", async () => {
  const s = await setup(["guidance"]);
  const firstKey = newKey();
  await ok(await act(s.child, await picked(s.child, "lego", firstKey), "cancel"));
  for (let i = 1; i < 20; i++) await ok(await act(s.child, await picked(s.child, "lego"), "cancel"));
  const over = await pick(s.child, "lego");
  assert.equal(over.status, 429);
  assert.equal(await errCode(over), "self_pick_daily");
  assert.equal((await pick(s.child, "lego", firstKey)).status, 200);
  assert.equal(get<{ n: number }>(db, "SELECT COUNT(*) AS n FROM tasks WHERE child_id = ? AND origin = 'child'", s.childId)!.n, 20);
  run(db, "UPDATE tasks SET created_at = created_at - 172800000 WHERE child_id = ?", s.childId);
  assert.equal((await pick(s.child, "lego")).status, 201);
});
