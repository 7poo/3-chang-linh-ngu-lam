// docs/28: nhật ký hành trình qua route thật. Quyền, đồng ý, xóa, idempotency. Dữ liệu giả.
import test from "node:test";
import assert from "node:assert/strict";
import { childCookie, ctx, errCode, fullSetup, getDb, mkReq, newChild, parentLogin, requirePrincipal } from "./helpers-a.ts";

const db = getDb();
const { openDb, migrate, loadMigrations, get, all, run } = await import("../server/db/index.ts");
const range = await import("../app/api/journal/[childId]/route.ts");
const yearRoute = await import("../app/api/journal/[childId]/year/route.ts");
const one = await import("../app/api/journal/entries/[entryId]/route.ts");
const mine = await import("../app/api/journal/mine/route.ts");
const like = await import("../app/api/tasks/[taskId]/like/route.ts");
const tasksRoute = await import("../app/api/tasks/route.ts");
const actions = await import("../app/api/tasks/[taskId]/actions/route.ts");
const consentRoute = await import("../app/api/consent/[childId]/route.ts");
const del = await import("../server/consent/service.ts");
const { resetJournalRate, WRITE_LIMIT } = await import("../server/journal/service.ts");
const { familyDate } = await import("../server/summary/service.ts");

const ALL = ["guidance", "photo", "learning_profile", "growth_journal"];
const today = () => familyDate(Date.now());
const daysAgo = (d: number) => familyDate(Date.now() - d * 86_400_000);
let k = 0;
const newKey = () => `growth-key-${++k}-000000`;
const send = (method: string, cookie: string, body?: unknown, key?: string, url?: string) => {
  const r = mkReq(method, body, cookie, undefined, url);
  if (key) r.headers.set("idempotency-key", key);
  return r;
};
const note = (cookie: string, childId: string, body: Record<string, unknown> = {}, key = newKey()) =>
  range.POST(send("POST", cookie, { aspect: "ki_nang", topic: "tu_lap", text: "Con tự gấp chăn.", ...body }, key), ctx({ childId }));
const list = (cookie: string, childId: string, from = daysAgo(30), to = today()) =>
  range.GET(send("GET", cookie, undefined, undefined, `http://x.test/api?from=${from}&to=${to}`), ctx({ childId }));
const share = (cookie: string, body: Record<string, unknown>, key = newKey()) => mine.POST(send("POST", cookie, body, key), undefined);
type Entry = { id: string; author: string; text: string; visibility: string };
const made = async (r: Response) => { assert.equal(r.status, 201, await r.clone().text()); return ((await r.json()) as { entry: Entry }).entry; };
const rows = (childId: string) => get<{ n: number }>(db, "SELECT COUNT(*) AS n FROM journal_entries WHERE child_id = ?", childId)!.n;
const setup = async () => { resetJournalRate(); const s = await fullSetup(ALL); return { ...s, parent: await s.parentCookie() }; };

test("ba mẹ ghi, đọc, sửa, xóa; con chỉ thấy điều 'Con cùng xem' và của mình", async () => {
  const s = await setup();
  const hidden = await made(await note(s.parent, s.childId, { text: "Chỉ ba mẹ đọc." }));
  assert.equal(hidden.visibility, "parents", "mặc định Chỉ ba mẹ");
  const shown = await made(await note(s.parent, s.childId, { text: "Con xem được.", visibility: "shared" }));
  const mood = await made(await share(s.child, { kind: "mood", mood: "vui", text: "Con vui." }));

  const childView = (await (await mine.GET(send("GET", s.child), undefined)).json()) as { entries: Entry[] };
  assert.deepEqual(childView.entries.map((e) => e.id).sort(), [shown.id, mood.id].sort());
  assert.ok(!JSON.stringify(childView).includes("Chỉ ba mẹ đọc"));

  const parentView = (await (await list(s.parent, s.childId)).json()) as { journal: boolean; events: { refId: string; teller: string }[] };
  assert.equal(parentView.journal, true);
  assert.equal(parentView.events.length, 3);
  assert.equal(parentView.events.find((e) => e.refId === mood.id)!.teller, "con");

  const patched = await one.PATCH(send("PATCH", s.parent, { text: "Đã sửa." }), ctx({ entryId: hidden.id }));
  assert.equal(patched.status, 200);
  assert.equal(((await patched.json()) as { entry: Entry }).entry.text, "Đã sửa.");
  const cannot = await one.PATCH(send("PATCH", s.parent, { text: "Ba sửa lời con" }), ctx({ entryId: mood.id }));
  assert.equal(cannot.status, 403, "ba mẹ không sửa được lời con");
  assert.equal((await one.PATCH(send("PATCH", s.child, { text: "x" }), ctx({ entryId: shown.id }))).status, 403);
  assert.equal((await one.DELETE(send("DELETE", s.child), ctx({ entryId: shown.id }))).status, 404, "con không xóa được ghi chú của ba mẹ");
  assert.equal((await one.DELETE(send("DELETE", s.child), ctx({ entryId: mood.id }))).status, 200);
  assert.equal((await one.DELETE(send("DELETE", s.parent), ctx({ entryId: hidden.id }))).status, 200);
  assert.equal(rows(s.childId), 1);
});

test("gia đình khác và con khác trong nhà không chạm được (404), phiên con không đọc được màn ba mẹ", async () => {
  const a = await setup();
  const entry = await made(await note(a.parent, a.childId, { visibility: "shared" }));
  const own = await made(await share(a.child, { kind: "mood", mood: "lo", text: "Bí mật của con." }));
  const b = await setup();
  assert.equal((await list(b.parent, a.childId)).status, 404);
  assert.equal((await note(b.parent, a.childId)).status, 404);
  assert.equal((await one.PATCH(send("PATCH", b.parent, { text: "x" }), ctx({ entryId: entry.id }))).status, 404);
  assert.equal((await one.DELETE(send("DELETE", b.parent), ctx({ entryId: entry.id }))).status, 404);
  assert.equal((await one.DELETE(send("DELETE", b.child), ctx({ entryId: own.id }))).status, 404);
  assert.equal((await yearRoute.GET(send("GET", b.parent, undefined, undefined, "http://x.test/api?year=" + today().slice(0, 4)), ctx({ childId: a.childId }))).status, 404);

  // con thứ hai trong cùng nhà
  const sibling = await newChild(a.parent, ALL);
  const sib = await childCookie(a.parent, sibling);
  const seen = (await (await mine.GET(send("GET", sib), undefined)).json()) as { entries: Entry[] };
  assert.deepEqual(seen.entries, []);
  assert.equal((await one.DELETE(send("DELETE", sib), ctx({ entryId: own.id }))).status, 404);
  assert.equal((await list(a.child, a.childId)).status === 200, false, "phiên con không gọi được danh sách của ba mẹ");
  assert.equal(rows(a.childId), 2);
});

test("đồng ý tắt: không ghi, không đọc nhật ký, việc đã xong vẫn hiện", async () => {
  resetJournalRate();
  const s = await fullSetup(["guidance", "photo"]);
  const parent = await s.parentCookie();
  const t = (await (await tasksRoute.POST(send("POST", parent, { child_id: s.childId, title: "Việc đã xong", due_date: today() }, newKey()), undefined)).json()) as { id: string; version: number; status: string };
  const act = async (cookie: string, action: string, version: number) =>
    actions.POST(send("POST", cookie, { action, expected_version: version, client_action_id: newKey() }), ctx({ taskId: t.id }));
  let cur = t;
  if (cur.status === "draft") cur = await (await act(parent, "assign", cur.version)).json();
  cur = await (await act(s.child, "start", cur.version)).json();
  cur = await (await act(s.child, "child_report_done", cur.version)).json();
  assert.equal(cur.status, "child_reported_done");

  const r = await note(parent, s.childId);
  assert.equal(r.status, 403);
  assert.equal(await errCode(r), "purpose_denied");
  assert.equal((await share(s.child, { kind: "mood", mood: "vui" })).status, 403);
  assert.equal((await mine.GET(send("GET", s.child), undefined)).status, 403);
  assert.equal((await like.PUT(send("PUT", s.child, { liked: true }), ctx({ taskId: t.id }))).status, 403);
  const view = (await (await list(parent, s.childId)).json()) as { journal: boolean; learning: boolean; events: { source: string }[] };
  assert.equal(view.journal, false);
  assert.equal(view.learning, false);
  assert.deepEqual(view.events.map((e) => e.source), ["task"]);
  assert.equal(rows(s.childId), 0);
});

test("thu hồi growth_journal xóa mục đã ghi và dấu thích; bật lại không hồi sinh", async () => {
  const s = await setup();
  await made(await note(s.parent, s.childId));
  run(db, "INSERT INTO tasks (id, family_id, child_id, title, kind, status, due_date, created_at, updated_at, liked_at) SELECT 'tsk_liked_1', family_id, id, 'Việc', 'hoc', 'parent_confirmed', ?, 1, 1, 5 FROM children WHERE id = ?", today(), s.childId);
  const off = await consentRoute.PATCH(send("PATCH", s.parent, { purpose: "growth_journal", status: "revoked", policy_version: "p0.1" }), ctx({ childId: s.childId }));
  assert.equal(off.status, 200, await off.clone().text());
  assert.equal(rows(s.childId), 0);
  assert.equal(get<{ n: number }>(db, "SELECT COUNT(*) AS n FROM journal_idempotency WHERE child_id = ?", s.childId)!.n, 0);
  assert.equal(get<{ liked_at: number | null }>(db, "SELECT liked_at FROM tasks WHERE id = 'tsk_liked_1'")!.liked_at, null);
  assert.equal((await mine.GET(send("GET", s.child), undefined)).status, 401, "phiên con cũ hết hiệu lực khi đổi đồng ý");
  const parent = await s.parentCookie();
  await consentRoute.PATCH(send("PATCH", parent, { purpose: "growth_journal", status: "granted", policy_version: "p0.1" }), ctx({ childId: s.childId }));
  const view = (await (await list(parent, s.childId)).json()) as { journal: boolean; events: { source: string }[] };
  assert.equal(view.journal, true);
  assert.equal(view.events.filter((e) => e.source === "entry").length, 0);
});

test("xóa toàn bộ hồ sơ trẻ xóa cả nhật ký và khóa gửi lại", async () => {
  const s = await setup();
  await made(await note(s.parent, s.childId));
  await made(await share(s.child, { kind: "mood", mood: "vui" }));
  const parent = await parentLogin(s.login);
  const p = requirePrincipal(mkReq("GET", undefined, parent), { role: "parent" });
  const req = del.createDeletionRequest(db, p, s.childId, { scope: "child_all" });
  assert.equal((await note(parent, s.childId)).status, 404, "đang xóa thì không ghi thêm");
  const done = await del.processDeletion(db, req.id);
  assert.equal(done.status, "done", JSON.stringify(done.steps));
  assert.ok(done.steps.some((x) => x.step === "journal" && x.status === "done"));
  assert.equal(rows(s.childId), 0);
  assert.equal(get<{ n: number }>(db, "SELECT COUNT(*) AS n FROM journal_idempotency WHERE child_id = ?", s.childId)!.n, 0);
});

test("gửi lại cùng khóa không tạo bản thứ hai; khác nội dung 409; đã xóa thì không sống lại; nhìn lại mỗi tháng một lần", async () => {
  const s = await setup();
  const key = newKey();
  const a = await made(await note(s.parent, s.childId, {}, key));
  const again = await note(s.parent, s.childId, {}, key);
  assert.equal(again.status, 200);
  assert.equal(((await again.json()) as { entry: Entry }).entry.id, a.id);
  const other = await note(s.parent, s.childId, { text: "Khác." }, key);
  assert.equal(other.status, 409);
  assert.equal(await errCode(other), "idempotency_conflict");
  assert.equal(rows(s.childId), 1);
  await one.DELETE(send("DELETE", s.parent), ctx({ entryId: a.id }));
  const gone = await note(s.parent, s.childId, {}, key);
  assert.equal(await errCode(gone), "entry_deleted");
  assert.equal(rows(s.childId), 0);
  await made(await share(s.child, { kind: "reflection", happy: "Đi biển.", try: "Bơi." }));
  const second = await share(s.child, { kind: "reflection", hard: "Còn sợ nước." });
  assert.equal(second.status, 409);
  assert.equal(await errCode(second), "reflection_exists");
});

test("kiểm đầu vào: khoảng tối đa 366 ngày, ngày tương lai, mảng và chủ đề, độ dài, giới hạn tần suất", async () => {
  const s = await setup();
  assert.equal((await list(s.parent, s.childId, daysAgo(365), today())).status, 200);
  assert.equal((await list(s.parent, s.childId, daysAgo(366), today())).status, 400);
  assert.equal((await list(s.parent, s.childId, today(), daysAgo(1))).status, 400);
  for (const bad of [{ aspect: "diem" }, { topic: "toan" }, { happened_on: daysAgo(-2) }, { text: "" }, { text: "a".repeat(281) }, { marker: "gioi" }, { visibility: "public" }])
    assert.equal((await note(s.parent, s.childId, bad)).status, 422, JSON.stringify(bad));
  assert.equal((await share(s.child, { kind: "mood", mood: "gian" })).status, 422);
  assert.equal(rows(s.childId), 0);
  resetJournalRate();
  for (let i = 0; i < WRITE_LIMIT; i++) await made(await note(s.parent, s.childId));
  assert.equal((await note(s.parent, s.childId)).status, 429);
  resetJournalRate();
});

test("câu con viết có từ khóa nguy hiểm trả cờ safety, không lộ vào log", async (t) => {
  const s = await setup();
  const logs: string[] = [];
  for (const m of ["log", "warn", "error", "info"] as const) t.mock.method(console, m, (...a: unknown[]) => { logs.push(a.map(String).join(" ")); });
  const r = await share(s.child, { kind: "mood", mood: "buon", text: "Con bị bắt nạt ở lớp." });
  assert.equal(r.status, 201);
  assert.equal(((await r.json()) as { safety: boolean }).safety, true);
  const calm = await share(s.child, { kind: "mood", mood: "vui", text: "Vui." });
  assert.equal(((await calm.json()) as { safety: boolean }).safety, false);
  assert.ok(!logs.join("\n").includes("bắt nạt"));
});

test("con bấm thích chỉ việc đã xong của mình; ba mẹ thấy dấu thích; môn học chỉ cho việc Học bài", async () => {
  const s = await setup();
  const create = (body: Record<string, unknown>) => tasksRoute.POST(send("POST", s.parent, { child_id: s.childId, title: "Trồng đậu", due_date: today(), ...body }, newKey()), undefined);
  assert.equal((await create({ subject: "vat_ly" })).status >= 400, true);
  assert.equal((await create({ category: "viec_nha", subject: "toan" })).status, 422);
  const made1 = await create({ category: "hoc", subject: "khoa_hoc" });
  assert.equal(made1.status, 201);
  let cur = (await made1.json()) as { id: string; version: number; status: string; subject?: string };
  assert.equal(cur.subject, "khoa_hoc");
  const early = await like.PUT(send("PUT", s.child, { liked: true }), ctx({ taskId: cur.id }));
  assert.ok(early.status === 409 || early.status === 404);
  const act = async (cookie: string, action: string) => {
    const r = await actions.POST(send("POST", cookie, { action, expected_version: cur.version, client_action_id: newKey() }), ctx({ taskId: cur.id }));
    assert.equal(r.status, 200, await r.clone().text());
    cur = await r.json();
  };
  if (cur.status === "draft") await act(s.parent, "assign");
  await act(s.child, "start");
  await act(s.child, "child_report_done");
  assert.equal((await like.PUT(send("PUT", s.parent, { liked: true }), ctx({ taskId: cur.id }))).status, 403, "ba mẹ không bấm thích thay con");
  assert.equal((await like.PUT(send("PUT", s.child, { liked: true }), ctx({ taskId: cur.id }))).status, 200);
  const view = (await (await list(s.parent, s.childId)).json()) as { events: { source: string; liked?: boolean; topic: string | null }[] };
  const ev = view.events.find((e) => e.source === "task")!;
  assert.deepEqual([ev.liked, ev.topic], [true, "khoa_hoc"]);
  const year = await yearRoute.GET(send("GET", s.parent, undefined, undefined, `http://x.test/api?year=${today().slice(0, 4)}&aspect=hoc_tap`), ctx({ childId: s.childId }));
  assert.equal(year.status, 200);
  const y = (await year.json()) as { stations: unknown[]; timeline: unknown[]; seen: string[] };
  assert.equal(y.stations.length, 12);
  assert.equal(y.timeline.length, 1);
  assert.deepEqual(y.seen, ["hoc_tap"]);
});

test("migration 940: hồ sơ cũ có thêm growth_journal đang TẮT, đồng ý cũ giữ nguyên", () => {
  const old = openDb(":memory:");
  migrate(old, loadMigrations().filter((m) => m.version <= 930));
  run(old, "INSERT INTO families (id, name, created_at) VALUES ('f1', 'Nhà thử', 1)");
  run(old, "INSERT INTO children (id, family_id, nickname, age, created_at) VALUES ('c1', 'f1', 'Bé', 9, 7)");
  run(old, "INSERT INTO consents (child_id, purpose, granted, version, updated_at, updated_by) VALUES ('c1', 'guidance', 1, 3, 9, 'p1')");
  assert.deepEqual(migrate(old), ["940_growth_journal.sql", "950_child_flow.sql", "960_task_plan.sql", "970_bag.sql", "980_companion.sql", "990_room.sql", "991_tutor_ai.sql", "992_lac_games.sql", "993_lac_activity.sql", "994_lac_activity_variant.sql", "995_lac_play.sql", "996_study_time.sql", "997_private_diary.sql", "998_diary_page.sql"]);
  assert.deepEqual(all(old, "SELECT purpose, granted, version FROM consents WHERE child_id = 'c1' ORDER BY purpose").map((r) => ({ ...(r as object) })), [
    { purpose: "companion", granted: 0, version: 1 }, { purpose: "companion_ai", granted: 0, version: 1 }, { purpose: "growth_journal", granted: 0, version: 1 }, { purpose: "guidance", granted: 1, version: 3 }, { purpose: "tutor_ai", granted: 0, version: 1 },
  ]);
  assert.throws(() => run(old, "INSERT INTO consents (child_id, purpose, updated_at, updated_by) VALUES ('c1', 'la', 1, 'x')"), /CHECK/);
  run(old, "INSERT INTO families (id, name, created_at) VALUES ('f2', 'Nhà khác', 1)");
  assert.throws(() => run(old, "INSERT INTO journal_entries (id, family_id, child_id, author, kind, aspect, happened_on, created_at, updated_at) VALUES ('j', 'f2', 'c1', 'parent', 'moment', 'ki_nang', '2026-01-01', 1, 1)"), /child_family_mismatch/);
  old.close();
});
