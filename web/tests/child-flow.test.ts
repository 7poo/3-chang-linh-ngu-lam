// docs/30: luồng của bé qua route thật: chuyện kể, lời đáp, thư chưa mở, việc tự chọn, "làm cùng người lớn". Dữ liệu giả.
import test from "node:test";
import assert from "node:assert/strict";
import { childCookie, ctx, errCode, fullSetup, getDb, mkReq, newChild, parentLogin } from "./helpers-a.ts";

const db = getDb();
const { openDb, migrate, loadMigrations, get, all, run } = await import("../server/db/index.ts");
const range = await import("../app/api/journal/[childId]/route.ts");
const one = await import("../app/api/journal/entries/[entryId]/route.ts");
const replyRoute = await import("../app/api/journal/entries/[entryId]/reply/route.ts");
const mine = await import("../app/api/journal/mine/route.ts");
const seen = await import("../app/api/journal/mine/seen/route.ts");
const tasksRoute = await import("../app/api/tasks/route.ts");
const taskOne = await import("../app/api/tasks/[taskId]/route.ts");
const selfRoute = await import("../app/api/tasks/self/route.ts");
const actions = await import("../app/api/tasks/[taskId]/actions/route.ts");
const steps = await import("../app/api/tasks/[taskId]/steps/[stepId]/actions/route.ts");
const consentRoute = await import("../app/api/consent/[childId]/route.ts");
const summaryRoute = await import("../app/api/summary/[childId]/route.ts");
const { resetJournalRate } = await import("../server/journal/service.ts");
const { purgeChild } = await import("../server/tasks/purge.ts");
const { familyDate } = await import("../server/summary/service.ts");
const { selfPickCards, pickFour, lapsedSelfPick } = await import("../lib/self-pick.ts");
const { taskNeedsAdult } = await import("../lib/task-templates.ts");
const { aspectView, buildEvents, monthView, yearView } = await import("../lib/growth.ts");
const { REPLY_LABEL, PARENT_REPLIES, ASPECTS } = await import("../lib/growth-catalog.ts");
const { homeSummary } = await import("../lib/child-home.ts");
const { groupOf } = await import("../app/(child)/viec-hom-nay/groups.ts");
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
type Entry = { id: string; author: string; kind: string; aspect: string; mood: string | null; text: string; reply?: string | null; unread?: boolean };
type Task = { id: string; title: string; status: string; version: number; origin: string; needs_adult: boolean; steps: { id: string }[]; events: { actor: string; type: string }[] };

const setup = async (purposes = ALL) => { resetJournalRate(); const s = await fullSetup(purposes); return { ...s, parent: await s.parentCookie() }; };
const share = async (cookie: string, body: Record<string, unknown>) => mine.POST(send("POST", cookie, body, newKey()), undefined);
const story = async (cookie: string, body: Record<string, unknown> = {}) => {
  const r = await share(cookie, { kind: "moment", aspect: "quan_he", text: "Tớ làm hòa với bạn.", ...body });
  assert.equal(r.status, 201, await r.clone().text());
  return ((await r.json()) as { entry: Entry; safety: boolean });
};
const note = async (cookie: string, childId: string, visibility = "shared") => {
  const r = await range.POST(send("POST", cookie, { aspect: "ki_nang", topic: "tu_lap", text: "Con tự gấp chăn.", visibility }, newKey()), ctx({ childId }));
  assert.equal(r.status, 201);
  return ((await r.json()) as { entry: Entry }).entry;
};
const listMine = async (cookie: string) => (await (await mine.GET(send("GET", cookie), undefined)).json()) as { entries: Entry[]; hasNewMail: boolean };
const markSeen = (cookie: string) => seen.POST(send("POST", cookie, {}), undefined);
const reply = (cookie: string, entryId: string, value: unknown) => replyRoute.PUT(send("PUT", cookie, { reply: value }), ctx({ entryId }));
const parentList = async (cookie: string, childId: string) => (await (await range.GET(send("GET", cookie, undefined, undefined, `http://x.test/api?from=${daysAgo(30)}&to=${today()}`), ctx({ childId }))).text());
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

// ---------- chuyện con kể ----------

test("con kể một chuyện: đủ sáu mảng, tâm trạng tùy chọn, ba mẹ thấy là lời con; thiếu chữ hoặc mảng lạ thì từ chối", async () => {
  const s = await setup();
  for (const aspect of ASPECTS) {
    const { entry } = await story(s.child, { aspect, ...(aspect === "quan_he" ? { mood: "buon" } : {}) });
    assert.deepEqual([entry.author, entry.kind, entry.aspect], ["child", "moment", aspect]);
  }
  for (const bad of [{ kind: "moment", aspect: "x", text: "a" }, { kind: "moment", aspect: "so_thich", text: "  " }, { kind: "moment", aspect: "so_thich", text: "a", mood: "gian" }, { kind: "moment", text: "a" }]) {
    assert.equal((await share(s.child, bad)).status, 422, JSON.stringify(bad));
  }
  assert.equal((await story(s.child, { text: "Tớ bị bắt nạt" })).safety, true);
  const events = JSON.parse(await parentList(s.parent, s.childId)).events as { teller: string; aspect: string; mood: string | null }[];
  assert.ok(events.every((e) => e.teller === "con"));
  assert.equal(events.find((e) => e.mood === "buon")!.aspect, "quan_he");
  // phiên ba mẹ không gửi được thay con
  assert.equal((await share(s.parent, { kind: "moment", aspect: "so_thich", text: "a" })).status, 403);
});

test("hàm hành trình với chuyện con kể: đúng mảng, giữ tâm trạng, không tính trung bình", () => {
  const entry = (id: string, aspect: "so_thich" | "hoc_tap", mood: "vui" | "lo" | null) => ({
    id, author: "child" as const, kind: "moment" as const, aspect, topic: null, mood, text: "chuyện " + id, marker: "thuong" as const, visibility: "parents" as const,
    happenedOn: "2026-12-10", time: id === "a" ? "08:00" : "09:00", answers: { happy: "", hard: "", try: "" }, reply: id === "a" ? ("tu_hao" as const) : null,
  });
  const events = buildEvents([entry("a", "so_thich", "lo"), entry("b", "hoc_tap", "vui")], [], []);
  assert.deepEqual(events.map((e) => [e.teller, e.aspect, e.mood, e.reply]), [["con", "so_thich", "lo", "tu_hao"], ["con", "hoc_tap", "vui", undefined]]);
  assert.equal(aspectView(events, "so_thich", "2026-12-20").timeline.length, 1);
  assert.equal(aspectView(events, "so_thich", "2026-12-20").interests.length, 1);
  const day = monthView(events, "2026-12").days[9];
  assert.equal(day.mood, "vui", "khuôn mặt gần nhất con chọn, không trộn");
  assert.deepEqual(day.aspects, ["hoc_tap", "so_thich"]);
  assert.deepEqual(yearView(events, 2026, "2026-12-20").seen, ["hoc_tap", "so_thich"]);
});

// ---------- lời đáp và thư ----------

test("ba mẹ đáp điều con kể; thư mới chỉ con thấy; mở rồi thì hết, ba mẹ không bao giờ biết", async () => {
  const s = await setup();
  const { entry } = await story(s.child);
  assert.deepEqual(Object.keys(REPLY_LABEL), [...PARENT_REPLIES]);
  assert.equal((await listMine(s.child)).hasNewMail, false);

  const r = await reply(s.parent, entry.id, "cam_on");
  assert.equal(r.status, 200);
  const body = await r.text();
  assert.ok(body.includes('"reply":"cam_on"') && !body.includes("unread"));
  let m = await listMine(s.child);
  assert.equal(m.hasNewMail, true);
  assert.deepEqual([m.entries[0].reply, m.entries[0].unread], ["cam_on", true]);

  assert.equal((await markSeen(s.child)).status, 200);
  m = await listMine(s.child);
  assert.deepEqual([m.hasNewMail, m.entries[0].unread], [false, false]);
  await reply(s.parent, entry.id, "cam_on");
  assert.equal((await listMine(s.child)).hasNewMail, false, "đáp lại đúng lời cũ không thành thư mới");
  await reply(s.parent, entry.id, "thuong");
  assert.equal((await listMine(s.child)).hasNewMail, true);
  await reply(s.parent, entry.id, null);
  m = await listMine(s.child);
  assert.deepEqual([m.hasNewMail, m.entries[0].reply], [false, null]);

  assert.equal((await reply(s.parent, entry.id, "ghet")).status, 422);
  assert.equal((await reply(s.parent, entry.id, undefined)).status, 422);
  const before = get<{ n: number }>(db, "SELECT COUNT(*) AS n FROM task_events")!.n;
  await markSeen(s.child);
  assert.equal(get<{ n: number }>(db, "SELECT COUNT(*) AS n FROM task_events")!.n, before);
});

test("thư từ ghi chú Con cùng xem: tạo hoặc đổi thành shared là mới, đổi về riêng thì mất; sửa chữ không báo lại", async () => {
  const s = await setup();
  const hidden = await note(s.parent, s.childId, "parents");
  assert.equal((await listMine(s.child)).hasNewMail, false);
  const patch = (body: Record<string, unknown>) => one.PATCH(send("PATCH", s.parent, body), ctx({ entryId: hidden.id }));
  await patch({ visibility: "shared" });
  assert.equal((await listMine(s.child)).hasNewMail, true);
  await markSeen(s.child);
  await patch({ text: "Sửa chữ thôi." });
  assert.equal((await listMine(s.child)).hasNewMail, false);
  await patch({ visibility: "parents" });
  await patch({ visibility: "shared" });
  await patch({ visibility: "parents" });
  assert.equal((await listMine(s.child)).hasNewMail, false);
  await note(s.parent, s.childId);
  assert.equal((await listMine(s.child)).hasNewMail, true);
  const seenByParent = await parentList(s.parent, s.childId);
  assert.ok(!seenByParent.includes("unread") && !seenByParent.includes("hasNewMail"));
});

test("thư chưa mở không rơi khỏi danh sách dù đã cũ", async () => {
  const s = await setup();
  const { entry } = await story(s.child);
  run(db, "UPDATE journal_entries SET happened_on = ? WHERE id = ?", daysAgo(400), entry.id);
  const fam = get<{ family_id: string }>(db, "SELECT family_id FROM journal_entries WHERE id = ?", entry.id)!.family_id;
  for (let i = 0; i < 125; i++) run(db, "INSERT INTO journal_entries (id, family_id, child_id, author, kind, aspect, text, happened_on, created_at, updated_at) VALUES (?, ?, ?, 'child', 'moment', 'so_thich', 'x', ?, 1, 1)", `jrn_fill_${k++}`, fam, s.childId, today());
  assert.equal((await listMine(s.child)).entries.length, 120);
  await reply(s.parent, entry.id, "tu_hao");
  const m = await listMine(s.child);
  assert.equal(m.hasNewMail, true);
  assert.ok(m.entries.some((e) => e.id === entry.id));
});

test("quyền: gia đình khác, con khác, sai vai, chưa đồng ý, thu hồi", async () => {
  const a = await setup();
  const { entry } = await story(a.child);
  const parentNote = await note(a.parent, a.childId);
  const b = await setup();
  assert.equal((await reply(b.parent, entry.id, "thuong")).status, 404);
  assert.equal((await reply(a.child, entry.id, "thuong")).status, 403, "con không tự đáp");
  assert.equal((await reply(a.parent, parentNote.id, "thuong")).status, 403, "chỉ đáp lời con");
  assert.equal((await markSeen(a.parent)).status, 403);
  assert.equal((await pick(a.parent, "doc-sach")).status, 403);
  await reply(a.parent, entry.id, "thuong");
  const sibling = await newChild(a.parent, ALL);
  const sib = await childCookie(a.parent, sibling);
  await markSeen(sib);
  const aChild = await childCookie(await parentLogin(a.login), a.childId);
  assert.equal((await listMine(aChild)).hasNewMail, true, "con khác bấm đã xem không đụng thư của con này");

  const off = await setup(["guidance"]);
  assert.equal((await share(off.child, { kind: "moment", aspect: "so_thich", text: "a" })).status, 403);
  assert.equal((await markSeen(off.child)).status, 403);

  const p = await parentLogin(a.login);
  const revoke = await consentRoute.PATCH(send("PATCH", p, { purpose: "growth_journal", status: "revoked", policy_version: "p0.1" }), ctx({ childId: a.childId }));
  assert.equal(revoke.status, 200, await revoke.clone().text());
  assert.equal(get<{ n: number }>(db, "SELECT COUNT(*) AS n FROM journal_entries WHERE child_id = ?", a.childId)!.n, 0, "lời đáp và dấu chưa mở đi theo dòng");
  assert.equal((await reply(p, entry.id, "thuong")).status, 404);
});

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

test("việc tự chọn quá ngày: ẩn khỏi màn của con, không xóa, không nhắc nợ; đã mở lại thì vẫn hiện", () => {
  const T = "2026-12-24";
  const mk = (origin: "child" | "parent", events: { at: string; actor: "parent" | "child"; type: string }[] = []) =>
    ({ id: origin, title: "v", kind: "hoc" as const, status: "assigned" as const, origin, needsHelp: true, paused: false, steps: [], dueDate: "2026-12-20", version: 1, feedback: [], events });
  const lapsed = mk("child");
  assert.equal(lapsedSelfPick(lapsed, T), true);
  assert.equal(groupOf(lapsed, T), null);
  assert.deepEqual(homeSummary([lapsed], T), { top: undefined, todayOpen: 0, overdue: 0, waiting: 0, needHelp: 0 });
  assert.equal(groupOf(mk("parent"), T), "earlier");
  assert.equal(groupOf(mk("child", [{ at: "x", actor: "parent", type: "reopen" }]), T), "earlier");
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
  assert.deepEqual(migrate(old), ["950_child_flow.sql", "960_task_plan.sql", "970_bag.sql", "980_companion.sql", "990_room.sql", "991_tutor_ai.sql"]);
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
