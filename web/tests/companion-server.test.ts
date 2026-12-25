// docs/33: trí nhớ "Chơi với Lạc" ở máy chủ. Quyền, từ chối, thu hồi, xóa. Kịch bản giả ở đây nên không phụ thuộc nội dung đang soạn. Dữ liệu giả.
import test from "node:test";
import assert from "node:assert/strict";
import { childCookie, ctx, errCode, fullSetup, getDb, mkReq, parentLogin, requirePrincipal } from "./helpers-a.ts";
import { begin, step } from "../lib/companion/engine.ts";
import type { Script } from "../lib/companion/types.ts";

const db = getDb();
const { get, all, run, openDb, migrate, loadMigrations } = await import("../server/db/index.ts");
const { setClock } = await import("../server/clock.ts");
const svc = await import("../server/companion/service.ts");
const { COMPANION_TABLES } = await import("../server/companion/purge.ts");
const del = await import("../server/consent/service.ts");
const root = await import("../app/api/companion/route.ts");
const runsRoute = await import("../app/api/companion/runs/route.ts");
const gamesRoute = await import("../app/api/companion/games/route.ts");
const memoryRoute = await import("../app/api/companion/memory/route.ts");
const followRoute = await import("../app/api/companion/follow-up/route.ts");
const consentRoute = await import("../app/api/consent/[childId]/route.ts");

const story = (id: string, activity: Script["activity"]): Script => ({
  id, activity, title: "Thử", invite: "Thử nhé", cover: "x", minutes: 1, start: "a",
  nodes: [
    { id: "a", say: "Tên gì?", ask: { slot: "ban", placeholder: "Tên", ideas: ["Mực"], to: "b" } },
    { id: "b", say: "Chào {ban}", set: ["co_den"], end: { title: "Xong" } },
  ],
});
const SCRIPTS = [story("truyen", "phieu-luu"), story("buon", "noi-voi-lac"), story("tap", "tap-noi"), story("ai-moi", "phieu-luu")];
const lookup = (id: string) => SCRIPTS.find((s) => s.id === id);
const said = (id: string, text: string) => step(lookup(id)!, begin(lookup(id)!), { type: "say", text });
const YES = ["companion"];
const setup = async (purposes = YES) => { svc.resetCompanionRate(); return fullSetup(purposes); };
const who = (cookie: string) => requirePrincipal(mkReq("GET", undefined, cookie), { role: "child" });
const view = (cookie: string) => svc.getCompanion(db, who(cookie), lookup);
const rows = (childId: string) => COMPANION_TABLES.reduce((n, t) => n + get<{ n: number }>(db, `SELECT COUNT(*) AS n FROM ${t} WHERE child_id = ?`, childId)!.n, 0);
const fails = (fn: () => unknown, status: number, code: string) => assert.throws(fn, (e: { status?: number; code?: string }) => e.status === status && e.code === code, `${status} ${code}`);
const fill = (cookie: string) => {
  const p = who(cookie);
  svc.saveRun(db, p, { script: "truyen", state: said("truyen", "Mực") }, lookup);
  svc.saveGame(db, p, { game: "cau-do", state: { level: 2, seen: ["cd-1"], rounds: 1 } });
  svc.setMemory(db, p, { key: "con_vat", value: "  mèo  " });
  svc.setFollowUp(db, p, { code: "lam_thu" });
};

test("lưu và đọc lại; bé khác, nhà khác không thấy; ba mẹ và khách không vào được", async () => {
  const a = await setup(), b = await setup();
  fill(a.child);
  const v = view(a.child);
  assert.equal(v.remember, true);
  assert.deepEqual([v.runs[0].script, v.runs[0].done, v.runs[0].state.slots.ban], ["truyen", true, "Mực"]);
  assert.deepEqual(v.games["cau-do"], { level: 2, seen: ["cd-1"], rounds: 1 });
  assert.deepEqual(v.memory, [{ key: "con_vat", value: "mèo" }]);
  assert.deepEqual([view(b.child).runs, view(b.child).memory, view(b.child).games], [[], [], {}]);
  svc.dropRun(db, who(b.child), "truyen");
  assert.equal(view(a.child).runs.length, 1, "xóa của bé khác không đụng");
  assert.equal((await root.GET(mkReq("GET"), undefined)).status, 401);
  assert.equal((await root.GET(mkReq("GET", undefined, await a.parentCookie()), undefined)).status, 403);
  const fam = get<{ family_id: string }>(db, "SELECT family_id FROM children WHERE id = ?", b.childId)!.family_id;
  assert.throws(() => run(db, "INSERT INTO companion_memory (family_id, child_id, key, value, updated_at) VALUES (?, ?, 'mau', 'đỏ', 1)", fam, a.childId), /child_family_mismatch/);
});

test("chưa đồng ý: GET trả rỗng, mọi lệnh ghi 403 và không có gì được lưu", async () => {
  const s = await setup([]);
  const res = await root.GET(mkReq("GET", undefined, s.child), undefined);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { remember: false, ai: false, runs: [], games: {}, memory: [], followUp: null });
  const calls: Response[] = [
    await runsRoute.PUT(mkReq("PUT", { script: "truyen", state: said("truyen", "Mực") }, s.child), undefined),
    await runsRoute.DELETE(mkReq("DELETE", undefined, s.child), undefined),
    await gamesRoute.PUT(mkReq("PUT", { game: "cau-do", state: { level: 1, seen: [], rounds: 0 } }, s.child), undefined),
    await memoryRoute.PUT(mkReq("PUT", { key: "mau", value: "đỏ" }, s.child), undefined),
    await memoryRoute.DELETE(mkReq("DELETE", undefined, s.child), undefined),
    await followRoute.PUT(mkReq("PUT", { code: "lam_thu" }, s.child), undefined),
  ];
  for (const r of calls) assert.deepEqual([r.status, await errCode(r)], [403, "purpose_denied"]);
  fails(() => svc.saveRun(db, who(s.child), { script: "truyen", state: said("truyen", "Mực") }, lookup), 403, "purpose_denied");
  assert.equal(rows(s.childId), 0);
});

test("từ chối tâm sự, truyện AI, kịch bản lạ, trạng thái giả; cờ và ô lạ bị bỏ", async () => {
  const s = await setup();
  const p = who(s.child);
  const put = (script: unknown, state: unknown) => svc.saveRun(db, p, { script, state }, lookup);
  for (const id of ["buon", "tap"]) fails(() => put(id, said(id, "Mực")), 422, "not_storable");
  fails(() => put("ai-moi", said("ai-moi", "Mực")), 422, "validation_failed");
  fails(() => put("khong-co", said("truyen", "Mực")), 422, "validation_failed");
  const good = said("truyen", "Mực");
  for (const bad of [null, "x", { ...good, node: "z" }, { ...good, script: "buon" }, { ...good, path: ["a"] }, { ...good, slots: { ban: 1 } }, { ...good, flags: "co_den" }]) fails(() => put("truyen", bad), 422, "validation_failed");
  assert.equal(rows(s.childId), 0);
  put("truyen", { ...good, flags: [...good.flags, "chữ tự do"], slots: { ...good.slots, tam_su: "chuyện riêng" } });
  const kept = view(s.child).runs[0].state;
  assert.deepEqual([kept.flags, kept.slots], [["co_den"], { ban: "Mực" }]);
  for (const state of [{ level: 4, seen: [], rounds: 0 }, { level: 1, seen: Array(201).fill("a"), rounds: 0 }, { level: 1, seen: ["a".repeat(61)], rounds: 0 }, { level: 1, seen: [], rounds: -1 }]) fails(() => svc.saveGame(db, p, { game: "cau-do", state }), 422, "validation_failed");
  fails(() => svc.saveGame(db, p, { game: "co-vua", state: { level: 1, seen: [], rounds: 0 } }), 422, "validation_failed");
  fails(() => svc.setMemory(db, p, { key: "truong", value: "A" }), 422, "validation_failed");
  fails(() => svc.setMemory(db, p, { key: "mau", value: "   " }), 422, "validation_failed");
  fails(() => svc.setMemory(db, p, { key: "mau", value: "x".repeat(41) }), 422, "validation_failed");
  fails(() => svc.setFollowUp(db, p, { code: "chuyen_rieng" }), 422, "validation_failed");
});

test("câu nguy hiểm, số điện thoại trong ô nhớ và trí nhớ: 422, không lưu, không vào log", async (t) => {
  const s = await setup();
  const p = who(s.child);
  const logs = ["log", "warn", "error"].map((m) => t.mock.method(console, m as "log", () => {}));
  for (const [text, code] of [["chú ấy sờ vào người con", "danger_text"], ["gọi 0912345678", "private_text"]]) {
    fails(() => svc.saveRun(db, p, { script: "truyen", state: said("truyen", text) }, lookup), 422, code);
    fails(() => svc.setMemory(db, p, { key: "ten_nhan_vat", value: text }), 422, code);
    const r = await memoryRoute.PUT(mkReq("PUT", { key: "mau", value: text }, s.child), undefined);
    assert.deepEqual([r.status, await errCode(r)], [422, code]);
  }
  assert.equal(rows(s.childId), 0);
  assert.equal(logs.reduce((n, m) => n + m.mock.callCount(), 0), 0);
});

test("lời hẹn chỉ hiện từ ngày hôm sau theo giờ gia đình; null thì thôi", async () => {
  const day1 = Date.parse("2026-12-24T16:50:00Z"); // 23:50 giờ Việt Nam
  setClock(() => day1);
  const s = await setup();
  svc.setFollowUp(db, who(s.child), { code: "lam_thu" });
  assert.equal(view(s.child).followUp, null);
  setClock(() => day1 + 15 * 60_000); // qua nửa đêm giờ gia đình, phiên còn sống
  assert.equal(view(s.child).followUp, "lam_thu");
  svc.setFollowUp(db, who(s.child), { code: null });
  assert.equal(view(s.child).followUp, null);
  setClock();
});

test("chơi lại truyện đã xong: cuốn cũ ở lại cho tới khi có kết mới", async () => {
  const s = await setup(), p = who(s.child);
  svc.saveRun(db, p, { script: "truyen", state: said("truyen", "Mực") }, lookup);
  svc.saveRun(db, p, { script: "truyen", state: begin(lookup("truyen")!) }, lookup);
  assert.deepEqual([view(s.child).runs[0].done, view(s.child).runs[0].state.slots.ban], [true, "Mực"], "lượt dở không đè cuốn đã xong");
  svc.saveRun(db, p, { script: "truyen", state: said("truyen", "Bống") }, lookup);
  assert.equal(view(s.child).runs[0].state.slots.ban, "Bống", "kết mới thay kết cũ");
});

test("quên hết, thu hồi và bật lại: dữ liệu mất hẳn, bé khác còn nguyên", async () => {
  const a = await setup(), b = await setup();
  fill(a.child);
  fill(b.child);
  svc.forgetAll(db, who(a.child));
  assert.equal(rows(a.childId), 0);
  fill(a.child);
  const patch = async (status: string) => consentRoute.PATCH(mkReq("PATCH", { purpose: "companion", status, policy_version: "p0.1" }, await parentLogin(a.login)), ctx({ childId: a.childId }));
  const parent = await a.parentCookie();
  const state = (await (await consentRoute.GET(mkReq("GET", undefined, parent), ctx({ childId: a.childId }))).json()) as { ai_available: boolean; purposes: unknown[] };
  assert.deepEqual([state.ai_available, state.purposes.length], [false, 7]);
  const p = who(a.child);
  assert.equal((await patch("revoked")).status, 200);
  assert.equal(rows(a.childId), 0);
  assert.ok(rows(b.childId) > 0);
  assert.throws(() => svc.setMemory(db, p, { key: "mau", value: "đỏ" }), "phiên cũ không ghi được nữa");
  assert.equal((await patch("granted")).status, 200);
  const again = view(await childCookie(await parentLogin(a.login), a.childId));
  assert.deepEqual([again.remember, again.runs, again.memory, again.followUp], [true, [], [], null]);
});

test("xóa toàn bộ hồ sơ xóa cả trí nhớ khi chơi", async () => {
  const s = await setup();
  fill(s.child);
  const parent = requirePrincipal(mkReq("GET", undefined, await s.parentCookie()), { role: "parent" });
  const req = del.createDeletionRequest(db, parent, s.childId, { scope: "child_all" });
  const done = await del.processDeletion(db, req.id);
  assert.equal(done.status, "done");
  assert.equal(rows(s.childId), 0);
});

test("ai chỉ bật khi đủ cờ máy chủ VÀ quyền companion_ai", async (t) => {
  const yes = await setup(["companion", "companion_ai"]), no = await setup();
  assert.equal(view(yes.child).ai, false, "máy chủ chưa bật");
  Object.assign(process.env, { LAC_AI_MODE: "live", LAC_AI_KEY: "khoa-gia", LAC_AI_PROVIDER: "anthropic" });
  t.after(() => { for (const k of ["LAC_AI_MODE", "LAC_AI_KEY", "LAC_AI_PROVIDER"]) delete process.env[k]; });
  assert.equal(view(yes.child).ai, true);
  assert.equal(view(no.child).ai, false);
});

test("giới hạn tần suất ghi", async () => {
  const s = await setup();
  const p = who(s.child);
  for (let i = 0; i < svc.WRITE_LIMIT; i++) svc.dropRun(db, p, "truyen");
  fails(() => svc.dropRun(db, p, "truyen"), 429, "rate_limited");
  svc.resetCompanionRate();
});

test("migration 980: hồ sơ cũ có hai mục đích mới đang TẮT, đồng ý cũ giữ nguyên", () => {
  const old = openDb(":memory:");
  migrate(old, loadMigrations().filter((m) => m.version <= 970));
  run(old, "INSERT INTO families (id, name, created_at) VALUES ('f1', 'Nhà thử', 1)");
  run(old, "INSERT INTO children (id, family_id, nickname, age, created_at) VALUES ('c1', 'f1', 'Bé', 9, 7)");
  run(old, "INSERT INTO consents (child_id, purpose, granted, version, updated_at, updated_by) VALUES ('c1', 'guidance', 1, 3, 9, 'p1')");
  assert.deepEqual(migrate(old), ["980_companion.sql", "990_room.sql", "991_tutor_ai.sql"]);
  assert.deepEqual(all(old, "SELECT purpose, granted, version FROM consents ORDER BY purpose").map((r) => ({ ...(r as object) })), [
    { purpose: "companion", granted: 0, version: 1 }, { purpose: "companion_ai", granted: 0, version: 1 }, { purpose: "guidance", granted: 1, version: 3 }, { purpose: "tutor_ai", granted: 0, version: 1 },
  ]);
  old.close();
});
