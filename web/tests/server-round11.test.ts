// Vòng 11 (máy chủ): R11-01..R11-03. Dữ liệu giả.
import test from "node:test";
import assert from "node:assert/strict";
import { getDb, mkReq, fullSetup, requirePrincipal } from "./helpers-a.ts";

const { get, all, run, openDb, migrate, loadMigrations } = await import("../server/db/index.ts");
const { setClock } = await import("../server/clock.ts");
const media = await import("../server/media/service.ts");
const { buildProfile } = await import("../server/learning/profile.ts");
const { bank } = await import("../lib/math.ts");
const eventsRoute = await import("../app/api/learning/events/route.ts");
const db = getDb();
const item = bank.find((b) => b.id === "1")!;

let tick = Date.now();
setClock(() => tick);

async function lessonSetup() {
  tick += 5000;
  const s = await fullSetup();
  const p = s.principal();
  const prob = media.confirmTextProblem(db, p, { text: item.question, quantities: [{ role: "a", value: 13, unit: "" }, { role: "b", value: 4, unit: "" }], bankItemId: item.id });
  const ss = media.startStudySession(db, p, prob.problem_key);
  let n = 0;
  const post = async (over: Record<string, unknown> = {}, ver = "v1") =>
    eventsRoute.POST(mkReq("POST", {
      clientActionId: `act_r11_${Math.random().toString(36).slice(2)}_${++n}`, sessionId: ss.id, problemVersionId: `${prob.problem_key}:${ver}`, source: "bank", itemKey: `bank-${item.id}`,
      stepKey: "calc", indicator: "CALC.ADD", trackId: "CALC.ADD.D1", stepD: "D1", outcome: "correct", supportBefore: "none", ...over,
    }, s.child), undefined);
  const parent = async () => requirePrincipal(mkReq("GET", undefined, await s.parentCookie()), { role: "parent" });
  return { s, p, prob, ss, post, parent };
}
const att = (p: ReturnType<typeof requirePrincipal>, ss: { id: string }, answer: string) => media.appendEvent(db, p, ss.id, { type: "attempt", problemVersion: 1, detail: answer === "17" ? "ok" : "wrong", answer, stepKey: "calc" });
const cnt = (sql: string, ...a: (string | number)[]) => get<{ n: number }>(db, sql, ...a)!.n;
const nOf = async (L: Awaited<ReturnType<typeof lessonSetup>>) => buildProfile(db, await L.parent(), L.s.childId, { persist: false }).tracks.find((x) => x.track_id === "CALC.ADD.D1")?.counts.n ?? 0;
const edit = (L: Awaited<ReturnType<typeof lessonSetup>>) => media.confirmTextProblem(db, L.p, { text: item.question, quantities: [{ role: "a", value: 14, unit: "" }, { role: "b", value: 4, unit: "" }], problemKey: L.prob.problem_key, expectedVersion: 1, bankItemId: item.id });

// ---------------------------------------------------------------- R11-01
test("R11-01: dữ liệu lịch sử lưu dạng `:v01` (gốc và #support:) vẫn bị loại khi sửa đề", async () => {
  const L = await lessonSetup();
  const a = att(L.p, L.ss, "17");
  assert.equal((await L.post({ eventSeq: a.seq, answer: "17" })).status, 201);
  assert.equal((await L.post({ answer: "17" })).status, 201); // dạng hỗ trợ
  assert.equal(await nOf(L), 1);
  // Mô phỏng dữ liệu lịch sử trước khi chuẩn hóa: `<khóa>:v1` -> `<khóa>:v01`.
  run(db, "UPDATE lrn_problem_versions SET problem_version_id = REPLACE(problem_version_id, ?, ?) WHERE child_id = ?", `${L.prob.problem_key}:v1`, `${L.prob.problem_key}:v01`, L.s.childId);
  assert.ok(cnt("SELECT COUNT(*) AS n FROM lrn_problem_versions WHERE child_id = ? AND problem_version_id LIKE '%:v01%'", L.s.childId) >= 2);
  edit(L);
  assert.equal(await nOf(L), 0, "hồ sơ về n=0");
  assert.equal(cnt("SELECT COUNT(*) AS n FROM lrn_problem_versions WHERE child_id = ? AND status = 'active'", L.s.childId), 0, "không còn dòng active nào");
  assert.equal(cnt("SELECT COUNT(*) AS n FROM lrn_observations WHERE child_id = ? AND is_current = 1 AND validity_status = 'valid'", L.s.childId), 0);
});

// ---------------------------------------------------------------- R11-02
test("R11-02: phiên bản đề không tồn tại (v99, v98) bị 404 và không tạo bản ghi nào", async () => {
  const L = await lessonSetup();
  const a = att(L.p, L.ss, "17");
  const before = [cnt("SELECT COUNT(*) AS n FROM lrn_problem_versions WHERE child_id = ?", L.s.childId), cnt("SELECT COUNT(*) AS n FROM lrn_attempts WHERE child_id = ?", L.s.childId), cnt("SELECT COUNT(*) AS n FROM lrn_observations WHERE child_id = ?", L.s.childId)];
  for (const ver of ["v99", "v98"]) {
    assert.equal((await L.post({ eventSeq: a.seq, answer: "17" }, ver)).status, 404, ver);
    assert.equal((await L.post({ answer: "17" }, ver)).status, 404, `${ver} (nhánh hỗ trợ)`);
  }
  const after = [cnt("SELECT COUNT(*) AS n FROM lrn_problem_versions WHERE child_id = ?", L.s.childId), cnt("SELECT COUNT(*) AS n FROM lrn_attempts WHERE child_id = ?", L.s.childId), cnt("SELECT COUNT(*) AS n FROM lrn_observations WHERE child_id = ?", L.s.childId)];
  assert.deepEqual(after, before);
  assert.equal((await L.post({ eventSeq: a.seq, answer: "17" })).status, 201, "phiên bản thật vẫn ghi được");
  assert.equal(await nOf(L), 1);
});

// ---------------------------------------------------------------- R11-03
/** DB 870 với nhiều phiên, mỗi cơ hội có hai lần thử trùng event_seq (dữ liệu lịch sử trùng). */
function dupDb() {
  const old = openDb(":memory:");
  migrate(old, loadMigrations().filter((m) => m.version <= 870));
  run(old, "INSERT INTO families (id, name, created_at) VALUES ('f1', 'Nhà', 1)");
  run(old, "INSERT INTO children (id, family_id, nickname, age, created_at) VALUES ('c1', 'f1', 'Bé', 9, 1)");
  run(old, "INSERT INTO learning_grants (id, child_id, family_id, generation, granted_at) VALUES ('G1', 'c1', 'f1', 0, 1)");
  const exp = Date.now() + 86_400_000;
  for (const k of ["1", "2", "3"]) {
    run(old, "INSERT INTO study_sessions (id, family_id, child_id, problem_key, problem_version, status, next_seq, access_epoch, started_at, expires_at) VALUES (?, 'f1', 'c1', ?, 1, 'active', 5, 0, 1, ?)", `s${k}`, `pk${k}`, exp);
    run(old, "INSERT INTO lrn_problem_versions (id, family_id, child_id, problem_version_id, session_id, source, item_key, variant_group, created_at, expires_at) VALUES (?, 'f1', 'c1', ?, ?, 'bank', 'bank-1', 'bank-1', 1, ?)", `pv${k}`, `pk${k}:v1`, `s${k}`, exp);
    run(old, "INSERT INTO lrn_opportunities (id, family_id, child_id, pv_id, step_key, indicator, track_id, presented_at) VALUES (?, 'f1', 'c1', ?, 'calc', 'CALC.ADD', 'CALC.ADD.D1', 1)", `op${k}`, `pv${k}`);
    for (const no of [1, 2]) {
      run(old, "INSERT INTO lrn_attempts (id, family_id, child_id, opportunity_id, attempt_no, client_action_id, payload_hash, event_seq, outcome, support_before, scored_at, grant_id, generation) VALUES (?, 'f1', 'c1', ?, ?, ?, 'h', 2, 'correct', 'none', 1, 'G1', 0)", `at${k}_${no}`, `op${k}`, no, `a${k}_${no}`);
    }
  }
  return old;
}
test("R11-03: bản ghi trùng khi nâng cấp 880 giữ truy vết phiên nguồn (nhiều phiên), chọn dòng giữ tất định", () => {
  const old = dupDb();
  migrate(old);
  const rows = all<{ id: string; session_id: string | null; hint: string | null }>(old, "SELECT id, session_id, source_session_hint AS hint FROM lrn_attempts ORDER BY id");
  assert.equal(rows.length, 6);
  for (const r of rows) {
    const k = r.id[2];
    assert.equal(r.hint, `s${k}`, `${r.id}: phiên nguồn suy ra được ghi lại`);
    assert.equal(r.session_id, r.id.endsWith("_1") ? `s${k}` : null, `${r.id}: dòng đầu giữ nhãn, dòng trùng không`);
  }
  old.close();
});
