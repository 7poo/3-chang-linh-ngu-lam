// docs/34 mục 5: "Căn phòng của tớ" ở máy chủ. Quyền, ref giả, tranh quá cỡ, thu hồi, xóa, món biến mất. Dữ liệu giả.
import test from "node:test";
import assert from "node:assert/strict";
import { childCookie, ctx, errCode, fullSetup, getDb, mkReq, parentLogin, requirePrincipal } from "./helpers-a.ts";
import { EMPTY_ROOM, MAX_DRAWINGS, MAX_POINTS, MAX_STROKES, type Ref, type RoomState, type Stroke } from "../lib/companion/room.ts";
import { ALL } from "../lib/companion/content/all.ts";

const db = getDb();
const { get, run, all } = await import("../server/db/index.ts");
const svc = await import("../server/companion/room.ts");
const companion = await import("../server/companion/service.ts");
const del = await import("../server/consent/service.ts");
const roomRoute = await import("../app/api/companion/room/route.ts");
const drawRoute = await import("../app/api/companion/drawings/route.ts");
const memoryRoute = await import("../app/api/companion/memory/route.ts");
const consentRoute = await import("../app/api/consent/[childId]/route.ts");

const ALL_PURPOSES = ["companion", "learning_profile", "growth_journal"];
const setup = async (purposes = ALL_PURPOSES) => { svc.resetRoomRate(); return fullSetup(purposes); };
const who = (cookie: string) => requirePrincipal(mkReq("GET", undefined, cookie), { role: "child" });
const family = (childId: string) => get<{ family_id: string }>(db, "SELECT family_id FROM children WHERE id = ?", childId)!.family_id;
const fails = (fn: () => unknown, status: number, code: string) => assert.throws(fn, (e: { status?: number; code?: string }) => e.status === status && e.code === code, `${status} ${code}`);
const rows = (childId: string) => ["companion_rooms", "companion_drawings"].reduce((n, t) => n + get<{ n: number }>(db, `SELECT COUNT(*) AS n FROM ${t} WHERE child_id = ?`, childId)!.n, 0);
const line: Stroke[] = [{ c: 1, w: 1, p: [0, 0, 1000, 750] }];
const room = (spots: RoomState["spots"]): RoomState => ({ wall: "dem", view: "rung", rug: "sao", wear: "mu", spots });

let n = 0;
function task(childId: string, status: string, category = "viec_nha", title = "Quét nhà") {
  const id = `task-${++n}`;
  run(db, "INSERT INTO tasks (id, family_id, child_id, title, kind, category, status, due_date, version, created_at, updated_at) VALUES (?, ?, ?, ?, 'cap', ?, ?, '2026-12-01', 1, 1, 1)",
    id, family(childId), childId, title, category, status);
  return id;
}
const story = ALL.find((s) => s.activity === "phieu-luu")!;
const talk = ALL.find((s) => s.activity === "noi-voi-lac")!;
function storyRun(childId: string, script: string, done = 1) {
  run(db, "INSERT INTO companion_runs (family_id, child_id, script, state, done, updated_at) VALUES (?, ?, ?, '{}', ?, ?)", family(childId), childId, script, done, Date.now());
}
function letter(childId: string, author: "parent" | "child", visibility: "parents" | "shared") {
  const id = `jrn-${++n}`;
  run(db, "INSERT INTO journal_entries (id, family_id, child_id, author, kind, aspect, text, marker, visibility, happened_on, created_at, updated_at) VALUES (?, ?, ?, ?, 'moment', 'tam_tu', 'Lời thử', 'thuong', ?, '2026-12-02', 1, 1)",
    id, family(childId), childId, author, visibility);
  return id;
}

test("lưu rồi đọc lại đủ năm loại món; tên, hình, ngày tra từ CSDL", async () => {
  const a = await setup();
  const p = who(a.child);
  assert.deepEqual(svc.getRoom(db, p).room, EMPTY_ROOM);
  const { drawing } = svc.addDrawing(db, p, { strokes: line });
  const done = task(a.childId, "child_reported_done"), mail = letter(a.childId, "parent", "shared");
  storyRun(a.childId, story.id);
  const spots: RoomState["spots"] = { "tuong-1": `tranh:${drawing.id}`, "ke-1": `viec:${done}`, "ke-2": `truyen:${story.id}`, "ke-3": `thu:${mail}`, "san-1": "do:globe" };
  svc.saveRoom(db, p, { room: { ...room(spots), la: "khóa lạ", spots: { ...spots, "tran-nha": "do:ball" } } });
  const got = svc.getRoom(db, p);
  assert.deepEqual([got.remember, got.room], [true, room(spots)]);
  assert.deepEqual(got.drawings, [drawing]);
  assert.deepEqual(got.things[`viec:${done}`], { ref: `viec:${done}`, kind: "viec", art: "broom", title: "Quét nhà", day: "2026-12-01" });
  assert.deepEqual([got.things[`truyen:${story.id}`]!.art, got.things[`truyen:${story.id}`]!.title], [story.cover, story.title]);
  assert.deepEqual([got.things[`thu:${mail}`]!.art, got.things[`thu:${mail}`]!.day], ["envelope", "2026-12-02"]);
  assert.deepEqual(got.things[`tranh:${drawing.id}`]!.strokes, line);
  assert.ok(!get<{ state: string }>(db, "SELECT state FROM companion_rooms WHERE child_id = ?", a.childId)!.state.includes("Quét"), "không lưu chữ");
});

test("ref giả, của bé khác, chưa xong, không được xem: 422 và không lưu gì", async () => {
  const a = await setup(), b = await setup();
  const theirs = svc.addDrawing(db, who(b.child), { strokes: line }).drawing;
  storyRun(a.childId, talk.id);
  storyRun(a.childId, story.id, 0);
  storyRun(b.childId, story.id);
  const bad = [
    `tranh:${theirs.id}`, `viec:${task(b.childId, "parent_confirmed")}`, `viec:${task(a.childId, "in_progress")}`, "viec:khong-co",
    `truyen:${talk.id}`, `truyen:${story.id}`, "truyen:khong-co", `thu:${letter(a.childId, "parent", "parents")}`, `thu:${letter(a.childId, "child", "parents")}`,
    `thu:${letter(b.childId, "parent", "shared")}`, "do:may-bay", "do:", "anh:1",
  ];
  for (const ref of bad) {
    const r = await roomRoute.PUT(mkReq("PUT", { room: room({ "ke-1": "do:ball", "ke-2": ref as Ref }) }, a.child), undefined);
    assert.equal(r.status, 422, ref);
  }
  for (const value of [null, "x", { ...EMPTY_ROOM, wall: "vang" }, { ...EMPTY_ROOM, wear: "giay" }, { ...EMPTY_ROOM, spots: [] }, { ...EMPTY_ROOM, spots: { "ke-1": 3 } }])
    fails(() => svc.saveRoom(db, who(a.child), { room: value }), 422, "validation_failed");
  assert.equal(rows(a.childId), 0);
});

test("thiếu quyền hồ sơ học tập hoặc nhật ký: việc học và thư không nhận, không hiện", async () => {
  const s = await setup(["companion"]);
  const p = who(s.child);
  const hoc = task(s.childId, "parent_confirmed", "hoc", "Ôn bảng nhân"), doc = task(s.childId, "parent_confirmed", "doc", "Đọc truyện"), nha = task(s.childId, "parent_confirmed");
  const mail = letter(s.childId, "parent", "shared");
  for (const ref of [`viec:${hoc}`, `viec:${doc}`, `thu:${mail}`]) fails(() => svc.saveRoom(db, p, { room: room({ "ke-1": ref as Ref }) }), 422, "unknown_item");
  svc.saveRoom(db, p, { room: room({ "ke-1": `viec:${nha}` }) });
  assert.deepEqual(Object.keys(svc.getRoom(db, p).things).filter((k) => !k.startsWith("do:")), [`viec:${nha}`]);
});

test("ba mẹ, khách, bé khác, nhà khác, chưa đồng ý", async () => {
  const a = await setup(), b = await setup(), none = await setup([]);
  const mine = svc.addDrawing(db, who(a.child), { strokes: line }).drawing;
  svc.saveRoom(db, who(a.child), { room: room({ "tuong-1": `tranh:${mine.id}` }) });
  const other = svc.getRoom(db, who(b.child));
  assert.deepEqual([other.room, other.drawings, other.things[`tranh:${mine.id}`]], [EMPTY_ROOM, [], undefined]);
  svc.dropDrawing(db, who(b.child), mine.id);
  assert.equal(svc.getRoom(db, who(a.child)).drawings.length, 1, "xóa của bé khác không đụng");
  const parent = await a.parentCookie();
  for (const [cookie, status] of [[undefined, 401], [parent, 403]] as const) {
    assert.equal((await roomRoute.GET(mkReq("GET", undefined, cookie), undefined)).status, status);
    assert.equal((await roomRoute.PUT(mkReq("PUT", { room: EMPTY_ROOM }, cookie), undefined)).status, status);
    assert.equal((await drawRoute.POST(mkReq("POST", { strokes: line }, cookie), undefined)).status, status);
    assert.equal((await drawRoute.DELETE(mkReq("DELETE", undefined, cookie), undefined)).status, status);
  }
  const res = await roomRoute.GET(mkReq("GET", undefined, none.child), undefined);
  assert.deepEqual(await res.json(), { remember: false, room: EMPTY_ROOM, drawings: [], things: {} });
  for (const r of [
    await roomRoute.PUT(mkReq("PUT", { room: EMPTY_ROOM }, none.child), undefined),
    await drawRoute.POST(mkReq("POST", { strokes: line }, none.child), undefined),
    await drawRoute.DELETE(mkReq("DELETE", undefined, none.child), undefined),
  ]) assert.deepEqual([r.status, await errCode(r)], [403, "purpose_denied"]);
  assert.equal(rows(none.childId), 0);
  assert.throws(() => run(db, "INSERT INTO companion_rooms (family_id, child_id, state, updated_at) VALUES (?, ?, '{}', 1)", family(b.childId), a.childId), /child_family_mismatch/);
});

test("tranh quá cỡ hay sai dạng bị từ chối; tranh lớn nhất vẫn lưu được", async () => {
  const s = await setup(), p = who(s.child);
  const stroke = (points: number): Stroke => ({ c: 0, w: 0, p: Array.from({ length: points * 2 }, (_, i) => (i % 2 ? 750 : 1000)) });
  for (const strokes of [
    null, [], "x", Array(MAX_STROKES + 1).fill(stroke(1)), [stroke(MAX_POINTS + 1)], [stroke(MAX_POINTS), stroke(1)],
    [{ c: 8, w: 0, p: [1, 1] }], [{ c: 0, w: 3, p: [1, 1] }], [{ c: 0, w: 0, p: [1] }], [{ c: 0, w: 0, p: [1001, 0] }], [{ c: 0, w: 0, p: [0, 751] }], [{ c: 0, w: 0, p: [1.5, 0] }], [{ c: 0, w: 0, p: [-1, 0] }], [{ c: 0, w: 0, p: ["1", "1"] }],
  ]) fails(() => svc.addDrawing(db, p, { strokes }), 422, "validation_failed");
  assert.equal(rows(s.childId), 0);
  const big = Array.from({ length: MAX_STROKES }, () => stroke(MAX_POINTS / MAX_STROKES));
  const r = await drawRoute.POST(mkReq("POST", { strokes: big.map((x) => ({ ...x, la: 1 })) }, s.child), undefined);
  assert.equal(r.status, 200);
  assert.deepEqual(((await r.json()) as { drawing: { strokes: Stroke[] } }).drawing.strokes, big);
});

test("đầy 12 tranh thì 409; xóa tranh gỡ khỏi phòng và có chỗ lại", async () => {
  const s = await setup(), p = who(s.child);
  const ids = Array.from({ length: MAX_DRAWINGS }, () => svc.addDrawing(db, p, { strokes: line }).drawing.id);
  fails(() => svc.addDrawing(db, p, { strokes: line }), 409, "too_many_drawings");
  svc.saveRoom(db, p, { room: room({ "tuong-1": `tranh:${ids[0]}`, "tuong-2": `tranh:${ids[1]}` }) });
  assert.equal((await drawRoute.DELETE(mkReq("DELETE", undefined, s.child, undefined, `http://x.test/api?id=${ids[0]}`), undefined)).status, 200);
  const state = JSON.parse(get<{ state: string }>(db, "SELECT state FROM companion_rooms WHERE child_id = ?", s.childId)!.state) as RoomState;
  assert.deepEqual(state.spots, { "tuong-2": `tranh:${ids[1]}` });
  svc.addDrawing(db, p, { strokes: line });
});

test("món biến mất thì chỗ đó trống, lần lưu sau vẫn được", async () => {
  const s = await setup(), p = who(s.child);
  const done = task(s.childId, "child_reported_done"), mail = letter(s.childId, "parent", "shared");
  storyRun(s.childId, story.id);
  svc.saveRoom(db, p, { room: room({ "ke-1": `viec:${done}`, "ke-2": `truyen:${story.id}`, "ke-3": `thu:${mail}`, "ke-4": "do:ball" }) });
  run(db, "UPDATE tasks SET status = 'assigned' WHERE id = ?", done);
  run(db, "DELETE FROM journal_entries WHERE id = ?", mail);
  companion.dropRun(db, p, story.id);
  const got = svc.getRoom(db, p);
  assert.deepEqual(got.room.spots, { "ke-4": "do:ball" });
  assert.equal(got.things[`viec:${done}`], undefined);
  svc.saveRoom(db, p, { room: got.room });
});

test("quên hết, thu hồi quyền và xóa hồ sơ xóa sạch phòng và tranh; bé khác còn nguyên", async () => {
  const a = await setup(), b = await setup();
  const fill = (cookie: string) => { svc.addDrawing(db, who(cookie), { strokes: line }); svc.saveRoom(db, who(cookie), { room: EMPTY_ROOM }); };
  fill(a.child);
  fill(b.child);
  assert.equal((await memoryRoute.DELETE(mkReq("DELETE", undefined, a.child), undefined)).status, 200);
  assert.equal(rows(a.childId), 0);
  fill(a.child);
  const stale = who(a.child);
  const patch = async (status: string) => consentRoute.PATCH(mkReq("PATCH", { purpose: "companion", status, policy_version: "p0.1" }, await parentLogin(a.login)), ctx({ childId: a.childId }));
  assert.equal((await patch("revoked")).status, 200);
  assert.equal(rows(a.childId), 0);
  assert.throws(() => svc.addDrawing(db, stale, { strokes: line }), "phiên cũ không ghi được nữa");
  assert.equal((await patch("granted")).status, 200);
  const again = await childCookie(await parentLogin(a.login), a.childId);
  assert.deepEqual(svc.getRoom(db, who(again)).drawings, []);
  fill(again);
  const parent = requirePrincipal(mkReq("GET", undefined, await a.parentCookie()), { role: "parent" });
  const req = del.createDeletionRequest(db, parent, a.childId, { scope: "child_all" });
  assert.equal((await del.processDeletion(db, req.id)).status, "done");
  assert.equal(rows(a.childId), 0);
  assert.equal(rows(b.childId), 2);
  assert.equal(all(db, "PRAGMA foreign_key_check").length, 0);
});

test("giới hạn tần suất ghi", async () => {
  const s = await setup(), p = who(s.child);
  for (let i = 0; i < companion.WRITE_LIMIT; i++) svc.dropDrawing(db, p, "x");
  fails(() => svc.saveRoom(db, p, { room: EMPTY_ROOM }), 429, "rate_limited");
  svc.resetRoomRate();
});
