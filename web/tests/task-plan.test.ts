// docs/31 B: kế hoạch "Khi… thì…" và loại con thích đi trước, qua route thật. Dữ liệu giả.
import test from "node:test";
import assert from "node:assert/strict";
import { childCookie, ctx, errCode, fullSetup, getDb, mkReq, newChild, parentLogin } from "./helpers-a.ts";

const db = getDb();
const { all, get, run } = await import("../server/db/index.ts");
const tasksRoute = await import("../app/api/tasks/route.ts");
const taskOne = await import("../app/api/tasks/[taskId]/route.ts");
const selfRoute = await import("../app/api/tasks/self/route.ts");
const actions = await import("../app/api/tasks/[taskId]/actions/route.ts");
const steps = await import("../app/api/tasks/[taskId]/steps/[stepId]/actions/route.ts");
const { purgeChild } = await import("../server/tasks/purge.ts");
const { familyDate } = await import("../server/summary/service.ts");
const { likedCategories, lapsedSelfPick, openSelfPick, pickFour, selfPickCategory, weekEnd } = await import("../lib/self-pick.ts");
const { PLAN_TIMES, inLog, planSentence } = await import("../lib/tasks.ts");
const { groupTasks, groupOf } = await import("../app/(child)/viec-hom-nay/groups.ts");
const { actionBody, toTask } = await import("../lib/api.ts");
type Task = import("../lib/tasks.ts").Task;

const today = () => familyDate(Date.now());
let k = 0;
const newKey = () => `taskplan-key-${++k}-0000`;
const send = (method: string, cookie: string, body?: unknown, key?: string) => {
  const r = mkReq(method, body, cookie);
  if (key) r.headers.set("idempotency-key", key);
  return r;
};
type Api = { id: string; version: number; status: string; plan?: string; steps: { id: string }[] };
const ok = async (r: Response) => { assert.ok(r.status < 300, await r.clone().text()); return (await r.json()) as Api; };
const setup = async () => { const s = await fullSetup(["guidance"]); const parent = await s.parentCookie(); return { ...s, parent, familyId: (await s.principal()).familyId }; };
const taskCount = (childId: string) => all(db, "SELECT id FROM tasks WHERE child_id = ?", childId).length;
const give = (cookie: string, childId: string, assign = true) =>
  tasksRoute.POST(send("POST", cookie, { child_id: childId, title: "Ôn bảng nhân", due_date: today(), steps: ["Đọc"], assign }, newKey()), undefined).then(ok);
const act = (cookie: string, id: string, body: Record<string, unknown>) =>
  actions.POST(send("POST", cookie, { client_action_id: newKey(), ...body }), ctx({ taskId: id }));
const setPlan = (cookie: string, t: Api, plan: unknown) => act(cookie, t.id, { action: "set_plan", expected_version: t.version, plan });
const read = async (cookie: string, id: string) => ok(await taskOne.GET(send("GET", cookie), ctx({ taskId: id })));

test("con chọn, đổi, bỏ kế hoạch; ba mẹ đọc được; câu ghép đúng", async () => {
  const s = await setup();
  let t = await give(s.parent, s.childId);
  assert.equal("plan" in t, false);
  for (const { id } of PLAN_TIMES) {
    t = await ok(await setPlan(s.child, t, id));
    assert.equal(t.plan, id);
  }
  assert.equal((await read(s.parent, t.id)).plan, "weekend");
  t = await ok(await setPlan(s.child, t, null));
  assert.equal("plan" in t, false);
  assert.equal(get<{ plan: string | null }>(db, "SELECT plan FROM tasks WHERE id = ?", t.id)!.plan, null);
  assert.equal(planSentence("after_dinner", "Ôn bảng nhân"), "Khi ăn tối xong, thì tớ ôn bảng nhân.");
  assert.equal(planSentence("before_bed", "TV tắt"), "Trước khi đi ngủ, thì tớ TV tắt.");
  assert.equal(inLog({ actor: "child", type: "set_plan" }), false);
});

test("mã lạ, thiếu mã, chữ tự do, plan đi nhầm thao tác đều bị từ chối, không ghi gì", async () => {
  const s = await setup();
  const t = await give(s.parent, s.childId);
  for (const bad of ["luc_nao_cung_duoc", "Khi tớ rảnh", "", 5, ["weekend"], { id: "weekend" }]) {
    const r = await setPlan(s.child, t, bad);
    assert.equal(r.status, 422, JSON.stringify(bad));
    assert.equal(await errCode(r), "invalid_plan");
  }
  assert.equal((await act(s.child, t.id, { action: "set_plan", expected_version: t.version })).status, 400);
  assert.equal((await act(s.child, t.id, { action: "start", expected_version: t.version, plan: "weekend" })).status, 400);
  assert.equal((await steps.POST(send("POST", s.child, { action: "set_plan", expected_version: t.version, client_action_id: newKey() }), ctx({ taskId: t.id, stepId: t.steps[0].id }))).status, 400);
  assert.deepEqual(await read(s.child, t.id), await read(s.child, t.id));
  assert.equal((await read(s.child, t.id)).version, t.version);
});

test("quyền: chỉ đúng bé của việc; ba mẹ, bé khác, gia đình khác, việc nháp", async () => {
  const s = await setup();
  const t = await give(s.parent, s.childId);
  assert.equal((await setPlan(s.parent, t, "weekend")).status, 403);
  const pc = await parentLogin(s.login);
  const sibling = await childCookie(pc, await newChild(pc, ["guidance"]));
  assert.equal((await setPlan(sibling, t, "weekend")).status, 404);
  const other = await setup();
  assert.equal((await setPlan(other.child, t, "weekend")).status, 404);
  assert.equal((await setPlan("", t, "weekend")).status, 401);
  const draft = await give(s.parent, s.childId, false);
  assert.equal((await setPlan(s.child, draft, "weekend")).status, 404);
  assert.equal((await read(s.parent, t.id)).plan, undefined);
});

test("version cũ, gửi lại, việc đã xong hoặc đã hủy không đổi kế hoạch", async () => {
  const s = await setup();
  let t = await give(s.parent, s.childId);
  const body = { action: "set_plan", expected_version: t.version, plan: "after_bath", client_action_id: newKey() };
  const first = await ok(await act(s.child, t.id, body));
  const again = await ok(await act(s.child, t.id, body));
  assert.deepEqual(again, first);
  assert.equal((await read(s.child, t.id)).version, first.version);
  assert.equal(await errCode(await act(s.child, t.id, { ...body, plan: "weekend" })), "idempotency_conflict");
  assert.equal(await errCode(await setPlan(s.child, t, "weekend")), "version_conflict");
  t = await ok(await act(s.child, t.id, { action: "start", expected_version: first.version }));
  assert.equal(t.plan, "after_bath");
  t = await ok(await setPlan(s.child, t, "weekend")); // đang làm vẫn đổi được
  t = await ok(await steps.POST(send("POST", s.child, { action: "mark_step_done", expected_version: t.version, client_action_id: newKey() }), ctx({ taskId: t.id, stepId: t.steps[0].id })));
  t = await ok(await act(s.child, t.id, { action: "child_report_done", expected_version: t.version }));
  assert.equal(await errCode(await setPlan(s.child, t, null)), "invalid_transition");
  t = await ok(await act(s.parent, t.id, { action: "parent_confirm", expected_version: t.version }));
  assert.equal(await errCode(await setPlan(s.child, t, null)), "invalid_transition");
  assert.equal((await read(s.parent, t.id)).plan, "weekend");
  let gone = await give(s.parent, s.childId);
  gone = await ok(await act(s.parent, gone.id, { action: "cancel", expected_version: gone.version }));
  assert.equal(await errCode(await setPlan(s.child, gone, "weekend")), "invalid_transition");
});

test("tự chọn kèm thời điểm; mã lạ không tạo việc; hẹn cuối tuần thì việc còn mở đến Chủ nhật; xóa dữ liệu xóa luôn", async () => {
  const s = await setup();
  const pick = (template_id: string, plan?: unknown, key = newKey()) =>
    selfRoute.POST(send("POST", s.child, { template_id, ...(plan === undefined ? {} : { plan }) }, key), undefined);
  const bad = await pick("lego", "mai");
  assert.equal(bad.status, 422);
  assert.equal(await errCode(bad), "invalid_plan");
  assert.equal(taskCount(s.childId), 0);
  const key = newKey();
  const t = await ok(await pick("lego", "weekend", key));
  assert.equal(t.plan, "weekend");
  assert.equal((await ok(await pick("lego", "weekend", key))).id, t.id);
  assert.equal(await errCode(await pick("lego", "morning", key)), "idempotency_conflict");
  assert.equal("plan" in (await ok(await pick("ve-tranh", null))), false);
  // Hôm qua: việc không hẹn đã hết hạn, việc hẹn cuối tuần vẫn tính (nếu hôm qua cùng tuần với hôm nay).
  const yesterday = familyDate(Date.now() - 86_400_000);
  run(db, "UPDATE tasks SET due_date = ? WHERE child_id = ?", yesterday, s.childId);
  if (weekEnd(yesterday) >= today()) {
    assert.equal(await errCode(await pick("lego")), "self_pick_duplicate");
    await ok(await pick("ve-tranh"));
  }
  assert.equal(weekEnd("2026-12-24"), "2026-12-27");
  assert.equal(weekEnd("2026-12-27"), "2026-12-27");
  assert.equal(weekEnd("2026-12-28"), "2027-01-03");
  purgeChild(db, { childId: s.childId, familyId: s.familyId });
  assert.equal(taskCount(s.childId), 0);
});

const task = (id: string, over: Partial<Task> = {}): Task =>
  ({ id, title: id, kind: "hoc", status: "assigned", needsHelp: false, paused: false, steps: [], dueDate: "2026-12-24", version: 1, feedback: [], events: [], origin: "parent", ...over });

test("màn Việc: việc kế tiếp đứng đầu, còn lại theo giờ hẹn sáng tới tối, chưa hẹn ở sau", () => {
  const list = [task("khong"), task("toi", { plan: "after_dinner" }), task("sang", { plan: "morning" }), task("chieu", { plan: "after_school" })];
  assert.deepEqual(groupTasks(list, "2026-12-24").today.map((t) => t.id), ["sang", "chieu", "toi", "khong"]);
  const working = [...list, task("dang", { status: "in_progress", plan: "before_bed" })];
  assert.deepEqual(groupTasks(working, "2026-12-24").today.map((t) => t.id), ["dang", "sang", "chieu", "toi", "khong"]);
  const weekend = task("cuoi-tuan", { origin: "child", plan: "weekend" });
  assert.equal(groupOf(weekend, "2026-12-26"), "today");
  assert.equal(groupOf(weekend, "2026-12-28"), null);
  assert.equal(lapsedSelfPick(weekend, "2026-12-27"), false);
  assert.equal(openSelfPick(weekend, "2026-12-28"), false);
});

test("loại con thích lên trước trong bốn thẻ, vẫn còn loại khác; giá trị URL lạ bị bỏ qua", () => {
  const liked = likedCategories([
    { liked: true, category: "sang_tao", kind: "hoc", dueDate: "2026-12-01" },
    { liked: true, category: "viec_nha", kind: "hoc", dueDate: "2026-12-02" },
    { liked: true, category: "viec_nha", kind: "hoc", dueDate: "2026-12-03" },
    { liked: false, category: "doc", kind: "hoc", dueDate: "2026-12-04" },
  ]);
  assert.deepEqual(liked, ["viec_nha", "sang_tao"]);
  for (let seed = 0; seed < 12; seed++) {
    const four = pickFour(seed, undefined, liked);
    assert.equal(four.length, 4);
    assert.deepEqual(four.slice(0, 2).map((c) => c.category), liked);
    assert.equal(new Set(four.map((c) => c.category)).size, 4);
  }
  assert.equal(new Set(pickFour(0, undefined, ["hoc", "doc", "cap", "viec_nha", "sang_tao"]).map((c) => c.category)).size, 4);
  assert.notDeepEqual(pickFour(0, undefined, liked).map((c) => c.id), pickFour(1, undefined, liked).map((c) => c.id));
  assert.deepEqual(pickFour(2, undefined, ["khac"]), pickFour(2));
  assert.equal(selfPickCategory("viec_nha"), "viec_nha");
  for (const v of ["khac", "x", "", null, undefined, "constructor"]) assert.equal(selfPickCategory(v), undefined, String(v));
});

test("client: thân yêu cầu set_plan và chuyển plan từ máy chủ", () => {
  assert.deepEqual(actionBody({ type: "set_plan", plan: null }, 3, "k"), { action: "set_plan", expected_version: 3, client_action_id: "k", plan: null });
  assert.equal("plan" in actionBody({ type: "start" }, 3, "k"), false);
  assert.equal(toTask({ id: "a", child_id: "c", title: "t", kind: "hoc", status: "assigned", version: 1, plan: "morning", needs_help: false, paused: false, due_date: "2026-12-24", steps: [], feedback: [] }).plan, "morning");
});
