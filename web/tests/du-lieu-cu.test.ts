// docs/38: nhật ký, trí nhớ khi chơi, cặp sách không còn màn hình, nhưng dữ liệu cũ vẫn phải xóa đúng khi thu hồi đồng ý và khi xóa hồ sơ.
// Chèn thẳng vào bảng (đường ghi cũ đã bỏ) rồi đi qua route/dịch vụ thật để thu hồi và xóa. Dữ liệu giả.
import test from "node:test";
import assert from "node:assert/strict";
import { ctx, fullSetup, getDb, mkReq, parentLogin, requirePrincipal } from "./helpers-a.ts";

const db = getDb();
const { openDb, migrate, loadMigrations, get, all, run } = await import("../server/db/index.ts");
const { COMPANION_TABLES } = await import("../server/companion/purge.ts");
const del = await import("../server/consent/service.ts");
const consentRoute = await import("../app/api/consent/[childId]/route.ts");

const ALL = ["guidance", "growth_journal", "companion"];
const JOURNAL = ["journal_entries", "journal_idempotency"];
const BAG = ["bag_days", "bag_packed"];
let k = 0;

function fill(childId: string) {
  const { family_id: f } = get<{ family_id: string }>(db, "SELECT family_id FROM children WHERE id = ?", childId)!;
  const id = `cu-${++k}`;
  run(db, "INSERT INTO journal_entries (id, family_id, child_id, author, kind, aspect, happened_on, created_at, updated_at) VALUES (?, ?, ?, 'parent', 'moment', 'ki_nang', '2026-01-01', 1, 1)", id, f, childId);
  run(db, "INSERT INTO journal_idempotency (family_id, key, child_id, request_hash, entry_id, created_at) VALUES (?, ?, ?, 'h', ?, 1)", f, id, childId, id);
  run(db, "INSERT INTO tasks (id, family_id, child_id, kind, title, status, needs_help, paused, due_date, version, created_at, updated_at, liked_at) VALUES (?, ?, ?, 'hoc', 'Việc cũ', 'parent_confirmed', 0, 0, '2026-01-01', 1, 1, 1, 1)", id, f, childId);
  run(db, "INSERT INTO companion_runs (family_id, child_id, script, state, done, updated_at) VALUES (?, ?, 's', '{}', 0, 1)", f, childId);
  run(db, "INSERT INTO companion_games (family_id, child_id, game, state, updated_at) VALUES (?, ?, 'cau-do', '{}', 1)", f, childId);
  run(db, "INSERT INTO companion_memory (family_id, child_id, key, value, updated_at) VALUES (?, ?, 'mau', 'đỏ', 1)", f, childId);
  run(db, "INSERT INTO companion_follow_up (family_id, child_id, code, due_on) VALUES (?, ?, 'lam_thu', '2026-01-02')", f, childId);
  run(db, "INSERT INTO companion_rooms (family_id, child_id, state, updated_at) VALUES (?, ?, '{}', 1)", f, childId);
  run(db, "INSERT INTO companion_drawings (id, family_id, child_id, strokes, created_at) VALUES (?, ?, ?, '[]', 1)", id, f, childId);
  run(db, "INSERT INTO lac_games (id, family_id, child_id, spec, sprites, best, plays, updated_at) VALUES (?, ?, ?, '{}', '{}', 0, 0, 1)", id, f, childId);
  run(db, "INSERT INTO bag_days (family_id, child_id, weekday, subjects, updated_at) VALUES (?, ?, 1, '[]', 1)", f, childId);
  run(db, "INSERT INTO bag_packed (family_id, child_id, for_date, items, updated_at) VALUES (?, ?, '2026-01-02', '[]', 1)", f, childId);
}
const count = (tables: readonly string[], childId: string) => tables.reduce((n, t) => n + get<{ n: number }>(db, `SELECT COUNT(*) AS n FROM ${t} WHERE child_id = ?`, childId)!.n, 0);
const liked = (childId: string) => get<{ n: number }>(db, "SELECT COUNT(*) AS n FROM tasks WHERE child_id = ? AND liked_at IS NOT NULL", childId)!.n;
const revoke = async (login: string, childId: string, purpose: string, status = "revoked") =>
  consentRoute.PATCH(mkReq("PATCH", { purpose, status, policy_version: "p0.1" }, await parentLogin(login)), ctx({ childId }));

test("thu hồi growth_journal xóa mục đã ghi và dấu thích của đúng bé; bật lại không hồi sinh", async () => {
  const a = await fullSetup(ALL), b = await fullSetup(ALL);
  fill(a.childId); fill(b.childId);
  assert.equal((await revoke(a.login, a.childId, "growth_journal")).status, 200);
  assert.deepEqual([count(JOURNAL, a.childId), liked(a.childId)], [0, 0]);
  assert.equal(count(COMPANION_TABLES, a.childId), COMPANION_TABLES.length, "thu hồi mục này không xóa mục khác");
  assert.deepEqual([count(JOURNAL, b.childId), liked(b.childId)], [2, 1]);
  assert.equal((await revoke(a.login, a.childId, "growth_journal", "granted")).status, 200);
  assert.equal(count(JOURNAL, a.childId), 0);
});

test("thu hồi companion xóa mọi bảng khi chơi, kể cả trò đã lưu; bé khác còn nguyên", async () => {
  const a = await fullSetup(ALL), b = await fullSetup(ALL);
  fill(a.childId); fill(b.childId);
  assert.equal((await revoke(a.login, a.childId, "companion")).status, 200);
  assert.equal(count(COMPANION_TABLES, a.childId), 0);
  assert.equal(count(COMPANION_TABLES, b.childId), COMPANION_TABLES.length);
  assert.equal((await revoke(a.login, a.childId, "companion", "granted")).status, 200);
  assert.equal(count(COMPANION_TABLES, a.childId), 0, "bật lại không hồi sinh");
});

test("xóa toàn bộ hồ sơ xóa sạch bảng cũ; chỉ ba mẹ đúng nhà", async () => {
  const a = await fullSetup(ALL), b = await fullSetup(ALL);
  fill(a.childId); fill(b.childId);
  const tables = [...JOURNAL, ...COMPANION_TABLES, ...BAG, "tasks"];
  const parent = requirePrincipal(mkReq("GET", undefined, await a.parentCookie()), { role: "parent" });
  assert.throws(() => del.createDeletionRequest(db, parent, b.childId, { scope: "child_all" }), (e: { status?: number }) => e.status === 404);
  const req = del.createDeletionRequest(db, parent, a.childId, { scope: "child_all" });
  assert.equal((await del.processDeletion(db, req.id)).status, "done");
  assert.equal(count(tables, a.childId), 0);
  assert.equal(count(tables, b.childId), tables.length);
});

const purposes = (old: ReturnType<typeof openDb>) => all(old, "SELECT purpose, granted, version FROM consents WHERE child_id = 'c1' ORDER BY purpose").map((r) => ({ ...(r as object) }));
for (const [name, upto, added] of [["940", 930, ["companion", "companion_ai", "growth_journal", "tutor_ai"]], ["980", 970, ["companion", "companion_ai", "tutor_ai"]]] as const) {
  test(`migration ${name}: hồ sơ cũ có mục đích mới đang TẮT, đồng ý cũ giữ nguyên, sai nhà bị chặn`, () => {
    const old = openDb(":memory:");
    migrate(old, loadMigrations().filter((m) => m.version <= upto));
    run(old, "INSERT INTO families (id, name, created_at) VALUES ('f1', 'Nhà thử', 1)");
    run(old, "INSERT INTO children (id, family_id, nickname, age, created_at) VALUES ('c1', 'f1', 'Bé', 9, 7)");
    run(old, "INSERT INTO consents (child_id, purpose, granted, version, updated_at, updated_by) VALUES ('c1', 'guidance', 1, 3, 9, 'p1')");
    migrate(old);
    const expected = [...added.map((purpose) => ({ purpose: purpose as string, granted: 0, version: 1 })), { purpose: "guidance", granted: 1, version: 3 }].sort((x, y) => x.purpose.localeCompare(y.purpose));
    assert.deepEqual(purposes(old), expected);
    assert.throws(() => run(old, "INSERT INTO consents (child_id, purpose, updated_at, updated_by) VALUES ('c1', 'la', 1, 'x')"), /CHECK/);
    run(old, "INSERT INTO families (id, name, created_at) VALUES ('f2', 'Nhà khác', 1)");
    assert.throws(() => run(old, "INSERT INTO journal_entries (id, family_id, child_id, author, kind, aspect, happened_on, created_at, updated_at) VALUES ('j', 'f2', 'c1', 'parent', 'moment', 'ki_nang', '2026-01-01', 1, 1)"), /child_family_mismatch/);
    old.close();
  });
}
