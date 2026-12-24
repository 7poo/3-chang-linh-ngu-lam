// Vòng 16 P2: lý do mở lại tới được bé qua API (BE16), thân yêu cầu mở lại mang bước cần xem lại (PH3). Dữ liệu giả.
import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

process.env.LAC_DB = ":memory:";
process.env.LAC_SESSION_SECRET = "test-secret-test-secret-test-secret-123";
delete process.env.LAC_ENV;

const reg = await import("../app/api/auth/register/route.ts");
const login = await import("../app/api/auth/login/route.ts");
const children = await import("../app/api/family/children/route.ts");
const session = await import("../app/api/family/children/[childId]/session/route.ts");
const tasksRoute = await import("../app/api/tasks/route.ts");
const taskRoute = await import("../app/api/tasks/[taskId]/route.ts");
const actions = await import("../app/api/tasks/[taskId]/actions/route.ts");
const stepActions = await import("../app/api/tasks/[taskId]/steps/[stepId]/actions/route.ts");
const { actionBody, toTask } = await import("../lib/api.ts");

const req = (method: string, body?: unknown, cookie?: string, headers: Record<string, string> = {}) =>
  new Request("http://x.test/api", { method, headers: { ...(body ? { "content-type": "application/json" } : {}), ...(cookie ? { cookie } : {}), ...headers }, body: body ? JSON.stringify(body) : undefined });
const cookieOf = (r: Response) => (r.headers.get("set-cookie") ?? "").split(";")[0];
const tctx = (taskId: string) => ({ params: Promise.resolve({ taskId }) });
type T = { id: string; version: number; status: string; steps: { id: string; label: string; done: boolean }[]; events: { actor: string; type: string; detail?: string }[] };

async function setup() {
  const lg = `r16t${Math.random().toString(36).slice(2, 8)}`;
  const parent0 = cookieOf(await reg.POST(req("POST", { login: lg, pin: "123456", familyName: "Nhà thử" }), undefined));
  const childId = ((await (await children.POST(req("POST", { nickname: "Bé A", age: 9 }, parent0), undefined)).json()) as { child: { id: string } }).child.id;
  const child = cookieOf(await session.POST(req("POST", {}, parent0), { params: Promise.resolve({ childId }) }));
  const parent = cookieOf(await login.POST(req("POST", { login: lg, pin: "123456" }), undefined));
  return { parent, child, childId };
}
const act = (cookie: string, t: { id: string; version: number }, action: string, extra: object = {}) => actions.POST(req("POST", { action, expected_version: t.version, client_action_id: randomUUID(), ...extra }, cookie), tctx(t.id));
const cur = async (cookie: string, id: string) => (await (await taskRoute.GET(req("GET", undefined, cookie), tctx(id))).json()) as T;

async function reported(f: Awaited<ReturnType<typeof setup>>) {
  const c = await tasksRoute.POST(req("POST", { child_id: f.childId, title: "Chuẩn bị cặp", kind: "cap", due_date: "2026-12-22", assign: true }, f.parent, { "idempotency-key": randomUUID() }), undefined);
  let t = (await c.json()) as T;
  await act(f.child, t, "start");
  t = await cur(f.child, t.id);
  for (const s of t.steps) { const r = await stepActions.POST(req("POST", { action: "mark_step_done", expected_version: t.version, client_action_id: randomUUID() }, f.child), { params: Promise.resolve({ taskId: t.id, stepId: s.id }) }); t = (await r.json()) as T; }
  await act(f.child, t, "child_report_done");
  return cur(f.parent, t.id);
}

test("BE16: ba mẹ nhờ xem lại bước X kèm lý do: bé thấy lý do ngắn qua API, không thấy ghi chú khác", async () => {
  const f = await setup();
  let t = await reported(f);
  const r = await act(f.parent, t, "reopen", { step_id: t.steps[1].id, reason: "Kiểm tra lại cuốn vở nhé" });
  assert.equal(r.status, 200, await r.clone().text());
  t = await cur(f.child, t.id);
  const ev = t.events.find((e) => e.type === "reopen");
  assert.ok(ev, "bé thấy sự kiện mở lại");
  assert.equal(ev.actor, "parent");
  assert.match(ev.detail ?? "", /Kiểm tra lại cuốn vở nhé/);
  assert.match(ev.detail ?? "", new RegExp(t.steps[1].label));
  // các loại khác (xác nhận, báo xong...) không kèm detail nào cho bé
  for (const e of t.events.filter((x) => x.type !== "reopen" && !/step|hint/.test(x.type))) assert.equal(e.detail, undefined, e.type);
  // và qua FE: toTask giữ lại
  assert.ok(toTask(t as never).events.some((e) => e.type === "reopen" && e.detail));
});

test("BE16: lý do dài bị cắt ngắn cho bé; phụ huynh vẫn thấy đủ", async () => {
  const f = await setup();
  let t = await reported(f);
  const long = "x".repeat(270);
  await act(f.parent, t, "reopen", { reason: long });
  const kid = await cur(f.child, t.id), dad = await cur(f.parent, t.id);
  assert.ok((kid.events.find((e) => e.type === "reopen")!.detail ?? "").length <= 140);
  assert.equal(dad.events.find((e) => e.type === "reopen")!.detail, long);
});

test("PH3: thân yêu cầu 'nhờ con kiểm tra lại' mang step_id và lý do; không gửi step cho thao tác khác", () => {
  assert.deepEqual(actionBody({ type: "reopen", stepId: "s2", reason: " xem lại " }, 3, "k1"), { action: "reopen", expected_version: 3, client_action_id: "k1", reason: "xem lại", step_id: "s2" });
  assert.deepEqual(actionBody({ type: "confirm" }, 1, "k2"), { action: "parent_confirm", expected_version: 1, client_action_id: "k2" });
  assert.equal("step_id" in actionBody({ type: "cancel", stepId: "s1" }, 1, "k3"), false);
});
