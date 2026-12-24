import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

process.env.LAC_DB = ":memory:";
process.env.LAC_SESSION_SECRET = "test-secret-test-secret-test-secret-123";
delete process.env.LAC_ENV;

const { getDb, all, get } = await import("../server/db/index.ts");
const reg = await import("../app/api/auth/register/route.ts");
const login = await import("../app/api/auth/login/route.ts");
const children = await import("../app/api/family/children/route.ts");
const session = await import("../app/api/family/children/[childId]/session/route.ts");
const tasksRoute = await import("../app/api/tasks/route.ts");
const taskRoute = await import("../app/api/tasks/[taskId]/route.ts");
const actions = await import("../app/api/tasks/[taskId]/actions/route.ts");
const stepActions = await import("../app/api/tasks/[taskId]/steps/[stepId]/actions/route.ts");
const feedback = await import("../app/api/tasks/[taskId]/feedback/route.ts");
const summaryRoute = await import("../app/api/summary/[childId]/route.ts");
const { purgeChild } = await import("../server/tasks/purge.ts");

const db = getDb();
let n = 0;
const req = (method: string, body?: unknown, cookie?: string, headers: Record<string, string> = {}, url = "http://x.test/api") =>
  new Request(url, { method, headers: { ...(body ? { "content-type": "application/json" } : {}), ...(cookie ? { cookie } : {}), ...headers }, body: body ? JSON.stringify(body) : undefined });
const cookieOf = (r: Response) => (r.headers.get("set-cookie") ?? "").split(";")[0];
const code = async (r: Response) => ((await r.json()) as { error: { code: string } }).error.code;
const tctx = (taskId: string) => ({ params: Promise.resolve({ taskId }) });
const sctx = (taskId: string, stepId: string) => ({ params: Promise.resolve({ taskId, stepId }) });

async function family() {
  const lg = `fam${++n}`;
  const parent = cookieOf(await reg.POST(req("POST", { login: lg, pin: "123456", familyName: "Nhà thử" }), undefined));
  const mk = async (nick: string) => ((await (await children.POST(req("POST", { nickname: nick, age: 9 }, parent), undefined)).json()) as { child: { id: string } }).child.id;
  const childId = await mk("Bé A");
  const child2Id = await mk("Bé B");
  const relogin = async () => cookieOf(await login.POST(req("POST", { login: lg, pin: "123456" }), undefined));
  const issueChild = async (id: string, p: string) => cookieOf(await session.POST(req("POST", {}, p), { params: Promise.resolve({ childId: id }) }));
  const child = await issueChild(childId, parent);
  const child2 = await issueChild(child2Id, await relogin());
  const parentAgain = await relogin();
  return { parent: parentAgain, child, child2, childId, child2Id, login: lg };
}
const DATE = "2026-12-22";
type T = { id: string; version: number; status: string; steps: { id: string; done: boolean }[]; needs_help: boolean; paused: boolean; feedback: { text: string }[]; child_id: string };

async function create(f: { parent: string; childId: string }, over: object = {}, key: string = randomUUID()) {
  const r = await tasksRoute.POST(req("POST", { child_id: f.childId, title: "Chuẩn bị cặp", kind: "cap", due_date: DATE, assign: true, ...over }, f.parent, { "idempotency-key": key }), undefined);
  return { r, key, t: r.status < 300 ? ((await r.json()) as T) : (undefined as unknown as T) };
}
const act = (cookie: string, t: { id: string; version: number }, action: string, extra: object = {}, cid = randomUUID()) =>
  actions.POST(req("POST", { action, expected_version: t.version, client_action_id: cid, ...extra }, cookie), tctx(t.id));
const step = (cookie: string, t: { id: string; version: number }, stepId: string, action = "mark_step_done", cid = randomUUID()) =>
  stepActions.POST(req("POST", { action, expected_version: t.version, client_action_id: cid }, cookie), sctx(t.id, stepId));
const get_ = async (cookie: string, id: string) => taskRoute.GET(req("GET", undefined, cookie), tctx(id));
const cur = async (cookie: string, id: string) => (await (await get_(cookie, id)).json()) as T;

// Đưa task tới child_reported_done.
async function toReported(f: Awaited<ReturnType<typeof family>>) {
  let t = (await create(f)).t;
  t = (await (await act(f.child, t, "start")).json()) as T;
  for (const s of t.steps) t = (await (await step(f.child, t, s.id)).json()) as T;
  t = (await (await act(f.child, t, "child_report_done")).json()) as T;
  assert.equal(t.status, "child_reported_done");
  return t;
}

test("luồng đầy đủ: tạo/giao -> con làm -> con báo xong -> ba mẹ xác nhận", async () => {
  const f = await family();
  const { r, t } = await create(f);
  assert.equal(r.status, 201);
  assert.equal(t.status, "assigned");
  assert.ok(t.steps.length >= 3);
  let x = (await (await act(f.child, t, "start")).json()) as T;
  assert.equal(x.status, "in_progress");
  assert.equal(x.version, t.version + 1);
  x = (await (await act(f.child, x, "request_help")).json()) as T;
  assert.equal(x.needs_help, true);
  x = (await (await act(f.child, x, "pause")).json()) as T;
  assert.equal((await step(f.child, x, x.steps[0].id)).status, 422, "đang tạm dừng: từ chối");
  x = (await (await act(f.child, x, "resume")).json()) as T;
  for (const s of x.steps) x = (await (await step(f.child, x, s.id)).json()) as T;
  x = (await (await act(f.child, x, "child_report_done")).json()) as T;
  assert.equal(x.status, "child_reported_done");
  const ok = await act(f.parent, x, "parent_confirm");
  assert.equal(ok.status, 200);
  assert.equal(((await ok.json()) as T).status, "parent_confirmed");
});

test("chuyển sai: bắt đầu khi chưa giao, báo xong khi còn bước, xác nhận khi chưa báo", async () => {
  const f = await family();
  const draft = (await create(f, { assign: false })).t;
  assert.equal(draft.status, "draft");
  assert.equal(await code(await act(f.child, draft, "start")), "not_found", "trẻ không thấy bản nháp");
  const t = (await create(f)).t;
  assert.equal(await code(await act(f.child, t, "child_report_done")), "invalid_transition");
  const s = (await (await act(f.child, t, "start")).json()) as T;
  const r = await act(f.child, s, "child_report_done");
  assert.equal(r.status, 422);
  assert.equal(await code(await act(f.parent, s, "parent_confirm")), "invalid_transition");
});

test("sai vai trò: trẻ không xác nhận/giao/hủy; phụ huynh không làm bước của trẻ", async () => {
  const f = await family();
  const t = await toReported(f);
  for (const a of ["parent_confirm", "assign", "cancel", "reopen_confirmed"]) {
    const r = await act(f.child, t, a, { reason: "x" });
    assert.equal(r.status, 403, a);
    assert.equal(await code(r), "forbidden");
  }
  assert.equal((await act(f.parent, t, "start")).status, 403);
  assert.equal((await step(f.parent, t, t.steps[0].id)).status, 403);
  assert.equal((await tasksRoute.POST(req("POST", { child_id: f.childId, title: "x", due_date: DATE }, f.child, { "idempotency-key": randomUUID() }), undefined)).status, 403);
  assert.equal((await cur(f.parent, t.id)).status, "child_reported_done");
  // Body không thể tự khai vai trò.
  assert.equal((await actions.POST(req("POST", { action: "parent_confirm", expected_version: t.version, client_action_id: randomUUID(), role: "parent" }, f.child), tctx(t.id))).status, 400);
});

test("không có cookie hoặc cookie giả: 401; không có đường nào ngoài hai vai trò", async () => {
  const f = await family();
  const t = (await create(f)).t;
  assert.equal((await act("", t, "start")).status, 401);
  assert.equal((await act("lac_session=gia", t, "start")).status, 401);
  assert.equal(await code(await act(f.parent, t, "mark_step_done")), "invalid_action", "bước phải đi route bước");
  assert.equal(await code(await act(f.parent, t, "ai_complete")), "invalid_action");
});

test("phiên bản cũ: 409 version_conflict, không ghi", async () => {
  const f = await family();
  const t = (await create(f)).t;
  await act(f.child, t, "start");
  const stale = await act(f.child, t, "pause");
  assert.equal(stale.status, 409);
  assert.equal(await code(stale), "version_conflict");
  assert.equal((await cur(f.parent, t.id)).paused, false);
  const patch = await taskRoute.PATCH(req("PATCH", { expected_version: t.version, title: "Mới" }, f.parent), tctx(t.id));
  assert.equal(patch.status, 409);
});

test("hai yêu cầu đồng thời cùng version: một thắng, một thua", async () => {
  const f = await family();
  const t = (await create(f)).t;
  const rs = await Promise.all([act(f.child, t, "start"), act(f.child, t, "start"), act(f.parent, t, "cancel")]);
  const ok = rs.filter((r) => r.status === 200).length;
  assert.equal(ok, 1);
  assert.ok(rs.filter((r) => r.status === 409).length === 2);
  const events = all<{ type: string }>(db, "SELECT type FROM task_events WHERE task_id = ? AND type IN ('start','cancel')", t.id);
  assert.equal(events.length, 1);
  assert.equal((await cur(f.parent, t.id)).version, t.version + 1);
});

test("gửi lại cùng client_action_id: không ghi trùng, trả kết quả cũ; khác nội dung: 409", async () => {
  const f = await family();
  const t = (await create(f)).t;
  const cid = randomUUID();
  const a = await act(f.child, t, "start", {}, cid);
  const b = await act(f.child, t, "start", {}, cid); // cùng version cũ vẫn trả kết quả cũ
  assert.equal(a.status, 200);
  assert.equal(b.status, 200);
  assert.deepEqual(await a.json(), await b.json());
  assert.equal(all(db, "SELECT 1 FROM task_events WHERE task_id = ? AND type = 'start'", t.id).length, 1);
  assert.equal(await code(await act(f.child, t, "pause", {}, cid)), "idempotency_conflict");
});

test("Idempotency-Key khi tạo: gửi lại không tạo trùng; thiếu khóa 400; dùng khóa cho nội dung khác 409", async () => {
  const f = await family();
  const a = await create(f, {}, "key-create-0001");
  const b = await create(f, {}, "key-create-0001");
  assert.equal(a.r.status, 201);
  assert.equal(b.r.status, 200);
  assert.equal(a.t.id, b.t.id);
  assert.equal(get<{ n: number }>(db, "SELECT COUNT(*) n FROM tasks WHERE family_id = (SELECT family_id FROM children WHERE id = ?)", f.childId)!.n, 1);
  assert.equal((await create(f, { title: "Khác" }, "key-create-0001")).r.status, 409);
  const none = await tasksRoute.POST(req("POST", { child_id: f.childId, title: "x", due_date: DATE }, f.parent), undefined);
  assert.equal(none.status, 400);
});

test("cách ly: gia đình khác và trẻ khác không thấy/không sửa", async () => {
  const f = await family();
  const g = await family();
  const t = (await create(f)).t;
  assert.equal((await get_(g.parent, t.id)).status, 404);
  assert.equal((await get_(g.child, t.id)).status, 404);
  assert.equal((await get_(f.child2, t.id)).status, 404, "trẻ khác cùng nhà");
  assert.equal((await act(g.parent, t, "cancel")).status, 404);
  assert.equal((await act(f.child2, t, "start")).status, 404);
  assert.equal((await create(g, { child_id: f.childId })).r.status, 404, "giao cho trẻ nhà khác");
  const list = (await (await tasksRoute.GET(req("GET", undefined, g.parent, {}, `http://x/api/tasks?date=${DATE}`), undefined)).json()) as { tasks: T[] };
  assert.equal(list.tasks.length, 0);
  const foreign = await tasksRoute.GET(req("GET", undefined, g.parent, {}, `http://x/api/tasks?date=${DATE}&child_id=${f.childId}`), undefined);
  assert.equal(foreign.status, 404);
  const mine = (await (await tasksRoute.GET(req("GET", undefined, f.child, {}, `http://x/api/tasks?date=${DATE}&child_id=${f.child2Id}`), undefined)).json()) as { tasks: T[] };
  assert.ok(mine.tasks.every((x) => x.child_id === f.childId), "trẻ bỏ qua child_id");
  assert.equal((await feedback.POST(req("POST", { text: "hi" }, g.parent, { "idempotency-key": "fb-other-0001" }), tctx(t.id))).status, 404);
});

test("sửa việc, mở lại, hủy, lời nhắn", async () => {
  const f = await family();
  const t = (await create(f, { kind: "hoc", steps: ["A", "B"], title: "Đọc sách" })).t;
  const p = await taskRoute.PATCH(req("PATCH", { expected_version: t.version, title: "Đọc sách 2", steps: ["A", "B", "C"] }, f.parent), tctx(t.id));
  assert.equal(p.status, 200);
  assert.equal(((await p.json()) as T).steps.length, 3);
  assert.equal((await taskRoute.PATCH(req("PATCH", { expected_version: t.version + 1, steps: ["1", "2", "3", "4", "5", "6", "7", "8"] }, f.parent), tctx(t.id))).status, 422);
  assert.equal((await taskRoute.PATCH(req("PATCH", { expected_version: t.version + 1, title: "x" }, f.child), tctx(t.id))).status, 403);
  const rep = await toReported(f);
  const reopen = await act(f.parent, rep, "reopen");
  assert.equal(((await reopen.json()) as T).status, "in_progress");
  const rep2 = await toReported(f);
  const conf = (await (await act(f.parent, rep2, "parent_confirm")).json()) as T;
  assert.equal((await act(f.parent, conf, "reopen_confirmed")).status, 422, "cần lý do");
  const re = await act(f.parent, conf, "reopen_confirmed", { reason: "làm lại", step_id: conf.steps[0].id });
  assert.equal(((await re.json()) as T).status, "in_progress");
  const rep3 = await toReported(f);
  assert.equal(((await (await act(f.parent, rep3, "cancel", { reason: "đổi kế hoạch" })).json()) as T).status, "cancelled");
  const fb = await feedback.POST(req("POST", { text: "  Giỏi lắm\u0007  con  " }, f.parent, { "idempotency-key": "fb-ok-0000001" }), tctx(t.id));
  assert.equal(fb.status, 201);
  assert.equal(((await fb.json()) as T).feedback[0].text, "Giỏi lắm con");
  assert.equal((await feedback.POST(req("POST", { text: "x".repeat(281) }, f.parent, { "idempotency-key": "fb-long-00001" }), tctx(t.id))).status, 422);
  assert.equal((await feedback.POST(req("POST", { text: "hi" }, f.child, { "idempotency-key": "fb-child-0001" }), tctx(t.id))).status, 403);
});

test("sự kiện ghi cùng giao dịch: lỗi giữa chừng không để lại dữ liệu nửa vời", async () => {
  const f = await family();
  const t = (await create(f)).t;
  const before = all(db, "SELECT 1 FROM task_events WHERE task_id = ?", t.id).length;
  await act(f.parent, t, "start"); // sai vai trò
  await act(f.child, { id: t.id, version: 99 }, "start"); // version sai
  assert.equal(all(db, "SELECT 1 FROM task_events WHERE task_id = ?", t.id).length, before);
  const bad = await create(f, { kind: "cap", steps: ["a"] });
  assert.equal(bad.r.status, 422);
  assert.equal(get(db, "SELECT 1 x FROM task_idempotency WHERE key = ?", bad.key), undefined);
});

test("purgeChild xóa task/sự kiện/khóa của trẻ, không đụng trẻ khác", async () => {
  const f = await family();
  const a = (await create(f)).t;
  const b = (await create({ parent: f.parent, childId: f.child2Id })).t;
  await act(f.child, a, "start");
  const r = purgeChild(db, { childId: f.childId, familyId: f.login === "" ? "" : (get<{ family_id: string }>(db, "SELECT family_id FROM children WHERE id = ?", f.childId)!.family_id) });
  assert.ok(r.deleted > 0);
  assert.equal(get(db, "SELECT 1 x FROM tasks WHERE id = ?", a.id), undefined);
  assert.equal(all(db, "SELECT 1 FROM task_events WHERE task_id = ?", a.id).length, 0);
  assert.equal(all(db, "SELECT 1 FROM task_steps WHERE task_id = ?", a.id).length, 0);
  assert.ok(get(db, "SELECT 1 x FROM tasks WHERE id = ?", b.id));
  assert.equal(purgeChild(db, { childId: f.childId, familyId: "fam_khac" }).deleted, 0);
});

test("tóm tắt: tách con tự báo / ba mẹ xác nhận, truy ngược sự kiện, không lộ dữ liệu thừa", async () => {
  const f = await family();
  const rep = await toReported(f);
  await act(f.parent, rep, "reopen", { reason: "BÍ-MẬT-LÝ-DO" });
  await feedback.POST(req("POST", { text: "BÍ-MẬT-NHẮN" }, f.parent, { "idempotency-key": "fb-sum-000001" }), tctx(rep.id));
  const t2 = await toReported(f);
  await act(f.parent, t2, "parent_confirm");
  const today = new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10);
  const r = await summaryRoute.GET(req("GET", undefined, f.parent, {}, `http://x/api/summary/${f.childId}?date=${today}`), { params: Promise.resolve({ childId: f.childId }) });
  assert.equal(r.status, 200);
  const s = (await r.json()) as { items: { sourceEventId: string; group: string; text: string; type: string }[]; child_reported: unknown[]; parent_confirmed: { type: string }[]; generated_from: string };
  assert.equal(s.generated_from, "task_events");
  assert.ok(s.child_reported.length > 0);
  assert.equal(s.parent_confirmed.length, 1);
  assert.equal(s.parent_confirmed[0].type, "confirm");
  for (const it of s.items) {
    const ev = get<{ type: string }>(db, "SELECT type FROM task_events WHERE id = ?", it.sourceEventId);
    assert.ok(ev && ev.type === it.type, "truy ngược sự kiện nguồn");
    assert.ok(it.group !== "child_reported" || /^Con /.test(it.text));
  }
  const raw = JSON.stringify(s);
  assert.ok(!raw.includes("BÍ-MẬT"), "không lộ lý do/lời nhắn tự do");
  assert.ok(!/image|photo|chat|personality|tính cách/i.test(raw.replace(/generated_from|task_events/g, "")));
  assert.ok(s.items.every((i) => Object.keys(i).sort().join() === "at,group,sourceEventId,taskId,taskTitle,text,type"));
});

test("tóm tắt: trẻ 403, gia đình khác 404, ngày sai 400, ngày khác rỗng", async () => {
  const f = await family();
  const g = await family();
  await create(f);
  const call = (cookie: string, id: string, date: string) => summaryRoute.GET(req("GET", undefined, cookie, {}, `http://x/api/summary/${id}?date=${date}`), { params: Promise.resolve({ childId: id }) });
  assert.equal((await call(f.child, f.childId, DATE)).status, 403);
  assert.equal((await call(g.parent, f.childId, DATE)).status, 404);
  assert.equal((await call(f.parent, f.childId, "hôm nay")).status, 400);
  assert.equal((await call("", f.childId, DATE)).status, 401);
  const empty = (await (await call(f.parent, f.childId, "2000-01-01")).json()) as { items: unknown[] };
  assert.equal(empty.items.length, 0);
});
