// Khoảng trống API mà FE báo: khoảng ngày, /auth/me của trẻ, reopen của trẻ, ask_hint, events lọc, PATCH hồ sơ trẻ, unprocessable.
import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { mkReq, ctx, errCode, newFamily, newChild, childCookie, parentLogin, getDb } from "./helpers-a.ts";

const { errors, HttpError } = await import("../server/http.ts");
const tasksRoute = await import("../app/api/tasks/route.ts");
const taskRoute = await import("../app/api/tasks/[taskId]/route.ts");
const actions = await import("../app/api/tasks/[taskId]/actions/route.ts");
const stepActions = await import("../app/api/tasks/[taskId]/steps/[stepId]/actions/route.ts");
const feedback = await import("../app/api/tasks/[taskId]/feedback/route.ts");
const me = await import("../app/api/auth/me/route.ts");
const childRoute = await import("../app/api/family/children/[childId]/route.ts");
const childrenRoute = await import("../app/api/family/children/route.ts");

type T = { id: string; version: number; status: string; steps: { id: string; done: boolean }[]; events: { at: string; actor: string; type: string; detail?: string }[]; due_date: string };
const mk = (method: string, body: unknown, cookie: string, headers: Record<string, string> = {}, url = "http://x.test/api") =>
  new Request(url, { method, headers: { ...(body ? { "content-type": "application/json" } : {}), cookie, ...headers }, body: body ? JSON.stringify(body) : undefined });

async function setup() {
  const { parent: p0, login } = await newFamily();
  const childId = await newChild(p0);
  const child = await childCookie(p0, childId);
  const parent = await parentLogin(login);
  return { childId, child, parent };
}
const create = async (f: { parent: string; childId: string }, due: string, extra: object = {}) =>
  (await (await tasksRoute.POST(mk("POST", { child_id: f.childId, title: "Việc " + due, kind: "cap", due_date: due, assign: true, ...extra }, f.parent, { "idempotency-key": randomUUID() }), undefined)).json()) as T;
const act = (c: string, t: T, action: string, extra: object = {}) => actions.POST(mk("POST", { action, expected_version: t.version, client_action_id: randomUUID(), ...extra }, c), ctx({ taskId: t.id }));
const stepAct = (c: string, t: T, stepId: string, action: string) => stepActions.POST(mk("POST", { action, expected_version: t.version, client_action_id: randomUUID() }, c), ctx({ taskId: t.id, stepId }));
const list = (c: string, qs: string) => tasksRoute.GET(mk("GET", undefined, c, {}, "http://x.test/api/tasks?" + qs), undefined);

test("GET /api/tasks hỗ trợ khoảng from..to, kiểm đầu vào, cách ly gia đình", async () => {
  const f = await setup();
  const g = await setup();
  for (const d of ["2026-12-20", "2026-12-22", "2026-12-25"]) await create(f, d);
  await create(g, "2026-12-22");
  const r = await list(f.parent, "from=2026-12-21&to=2026-12-25");
  assert.equal(r.status, 200);
  const b = (await r.json()) as { from: string; to: string; tasks: T[] };
  assert.deepEqual(b.tasks.map((t) => t.due_date), ["2026-12-22", "2026-12-25"]);
  assert.equal(b.from, "2026-12-21");
  assert.equal((((await (await list(f.child, "from=2026-12-20&to=2026-12-20")).json()) as { tasks: T[] }).tasks).length, 1);
  assert.equal((((await (await list(f.parent, "date=2026-12-22")).json()) as { tasks: T[] }).tasks).length, 1, "date vẫn hoạt động");
  for (const q of ["from=2026-12-25&to=2026-12-21", "from=2026-12-21", "from=2026-01-01&to=2026-12-31", "from=2026-12-21&to=2026-12-22&date=2026-12-22", "from=abc&to=2026-12-22"]) {
    const x = await list(f.parent, q);
    assert.equal(x.status, 400, q);
  }
  assert.equal((await list(f.parent, `from=2026-12-01&to=2026-12-31&child_id=${g.childId}`)).status, 404, "trẻ nhà khác");
});

test("/api/auth/me: trẻ nhận nickname và ageBand, phụ huynh không có; không lộ tuổi chính xác", async () => {
  const f = await setup();
  const c = (await (await me.GET(mk("GET", undefined, f.child), undefined)).json()) as Record<string, unknown>;
  assert.equal(c.role, "child");
  assert.equal(c.nickname, "Bé thử");
  assert.equal(c.ageBand, "8–9");
  assert.ok(!("age" in c));
  const p = (await (await me.GET(mk("GET", undefined, f.parent), undefined)).json()) as Record<string, unknown>;
  assert.equal(p.nickname, null);
  assert.equal(p.ageBand, null);
});

test("trẻ mở lại việc đã báo xong (reopen) nhưng không tự xác nhận hay mở việc đã xác nhận", async () => {
  const f = await setup();
  let t = await create(f, "2026-12-22");
  t = (await (await act(f.child, t, "start")).json()) as T;
  assert.equal((await act(f.child, t, "reopen")).status, 409, "chưa báo xong thì không mở lại");
  for (const s of t.steps) t = (await (await stepAct(f.child, t, s.id, "mark_step_done")).json()) as T;
  t = (await (await act(f.child, t, "child_report_done")).json()) as T;
  const r = await act(f.child, t, "reopen", { step_id: t.steps[1].id, reason: "con làm sai" });
  assert.equal(r.status, 200);
  const o = (await r.json()) as T;
  assert.equal(o.status, "in_progress");
  assert.equal(o.steps[1].done, false);
  assert.equal(o.steps[0].done, true);
  // xác nhận xong thì trẻ không mở lại được, và không tự xác nhận
  for (const s of o.steps.filter((x) => !x.done)) await stepAct(f.child, (await cur(f.child, o.id)), s.id, "mark_step_done");
  let d = await cur(f.child, o.id);
  d = (await (await act(f.child, d, "child_report_done")).json()) as T;
  assert.equal(await errCode(await act(f.child, d, "parent_confirm")), "forbidden");
  d = (await (await act(f.parent, d, "parent_confirm")).json()) as T;
  assert.equal(d.status, "parent_confirmed");
  assert.equal((await act(f.child, d, "reopen")).status, 409);
  assert.equal(await errCode(await act(f.child, d, "reopen_confirmed", { reason: "x" })), "forbidden");
  const other = await setup();
  assert.equal((await act(other.child, d, "reopen")).status, 404, "trẻ khác không chạm được");
});
const cur = async (c: string, id: string) => (await (await taskRoute.GET(mk("GET", undefined, c), ctx({ taskId: id }))).json()) as T;

test("ask_hint ghi được qua API, chỉ trẻ khi đang làm, ghi sự kiện, hỗ trợ gửi lại", async () => {
  const f = await setup();
  let t = await create(f, "2026-12-22");
  assert.equal((await stepAct(f.child, t, t.steps[0].id, "ask_hint")).status, 409, "chưa bắt đầu");
  t = (await (await act(f.child, t, "start")).json()) as T;
  const cid = randomUUID();
  const body = { action: "ask_hint", expected_version: t.version, client_action_id: cid };
  const a = await stepActions.POST(mk("POST", body, f.child), ctx({ taskId: t.id, stepId: t.steps[0].id }));
  assert.equal(a.status, 200);
  const after = (await a.json()) as T;
  assert.equal(after.version, t.version + 1);
  assert.deepEqual(after.steps, t.steps, "xem gợi ý không đổi trạng thái bước");
  assert.equal(after.events.at(-1)!.type, "ask_hint");
  const again = await stepActions.POST(mk("POST", body, f.child), ctx({ taskId: t.id, stepId: t.steps[0].id }));
  assert.equal(((await again.json()) as T).version, after.version, "gửi lại không ghi thêm");
  assert.equal((await stepAct(f.child, after, "khong-co", "ask_hint")).status, 422);
  assert.equal((await stepAct(f.parent, after, after.steps[0].id, "ask_hint")).status, 403);
  const n = (getDb().prepare("SELECT COUNT(*) AS n FROM task_events WHERE task_id = ? AND type = 'ask_hint'").get(t.id) as { n: number }).n;
  assert.equal(n, 1);
});

test("task trả events đã lọc: không có lời nhắn; trẻ không thấy lý do/ghi chú của phụ huynh", async () => {
  const f = await setup();
  let t = await create(f, "2026-12-22");
  await feedback.POST(mk("POST", { text: "BÍ-MẬT-NHẮN-RIÊNG" }, f.parent, { "idempotency-key": randomUUID() }), ctx({ taskId: t.id }));
  t = (await (await act(f.child, t, "start")).json()) as T;
  t = (await (await stepAct(f.child, t, t.steps[0].id, "mark_step_done")).json()) as T;
  t = (await (await act(f.parent, t, "cancel", { reason: "LÝ-DO-RIÊNG-TƯ" })).json()) as T;
  const asChild = JSON.stringify(await cur(f.child, t.id));
  assert.ok(!asChild.includes("LÝ-DO-RIÊNG-TƯ"));
  const ce = (JSON.parse(asChild) as T).events;
  assert.ok(ce.some((e) => e.type === "mark_step_done" && e.detail), "chi tiết bước vẫn có");
  assert.ok(ce.every((e) => e.type !== "feedback"));
  assert.ok(ce.some((e) => e.type === "cancel" && e.detail === undefined));
  const pe = (await cur(f.parent, t.id)).events;
  assert.ok(pe.some((e) => e.type === "cancel" && e.detail === "LÝ-DO-RIÊNG-TƯ"));
  assert.ok(pe.every((e) => e.type !== "feedback") && pe[0].type === "create");
  assert.ok(!JSON.stringify(pe).includes("BÍ-MẬT-NHẮN-RIÊNG") , "lời nhắn chỉ ở trường feedback");
});

test("PATCH hồ sơ trẻ: chỉ phụ huynh cùng nhà; kiểm đầu vào; đổi nhóm tuổi", async () => {
  const f = await setup();
  const g = await setup();
  const patch = (c: string, id: string, b: unknown) => childRoute.PATCH(mk("PATCH", b, c), ctx({ childId: id }));
  assert.equal((await patch(f.child, f.childId, { nickname: "X" })).status, 403, "trẻ không sửa");
  assert.equal((await patch(g.parent, f.childId, { nickname: "X" })).status, 404, "phụ huynh nhà khác");
  assert.equal((await patch(f.parent, f.childId, {})).status, 400);
  assert.equal((await patch(f.parent, f.childId, { age: 3 })).status, 400, "trường lạ");
  assert.equal((await patch(f.parent, f.childId, { nickname: "" })).status, 422);
  assert.equal((await patch(f.parent, f.childId, { ageBand: "13+" })).status, 422);
  const ok = await patch(f.parent, f.childId, { nickname: "  Mít   Ướt ", ageBand: "10–12" });
  assert.equal(ok.status, 200);
  const c = ((await ok.json()) as { child: { nickname: string; ageBand: string } }).child;
  assert.equal(c.nickname, "Mít Ướt");
  assert.equal(c.ageBand, "10–12");
  const kids = ((await (await childrenRoute.GET(mk("GET", undefined, f.parent), undefined)).json()) as { children: { id: string; nickname: string; age: number }[] }).children;
  assert.equal(kids.find((k) => k.id === f.childId)!.age, 10);
  const same = await patch(f.parent, f.childId, { ageBand: "10-12" });
  assert.equal(same.status, 200);
  assert.equal(((await childrenRoute.GET(mk("GET", undefined, f.parent), undefined).then((r) => r.json())) as { children: { age: number }[] }).children[0].age, 10, "đã trong nhóm thì giữ tuổi");
});

test("errors.unprocessable tạo HttpError 422", () => {
  const e = errors.unprocessable("x_code", "msg");
  assert.ok(e instanceof HttpError);
  assert.equal(e.status, 422);
  assert.equal(e.code, "x_code");
});
