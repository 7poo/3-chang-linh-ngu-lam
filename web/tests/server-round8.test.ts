// Vòng 8 (máy chủ): R8-01..R8-04. Dữ liệu giả.
import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { getDb, mkReq, fullSetup, requirePrincipal, childCookie, ctx } from "./helpers-a.ts";

const { get, all, run, openDb, migrate, loadMigrations } = await import("../server/db/index.ts");
const { setClock } = await import("../server/clock.ts");
const c = await import("../server/consent/service.ts");
const media = await import("../server/media/service.ts");
const { openGrant } = await import("../server/learning/generation.ts");
const { verifyClientObservation } = await import("../server/learning/verify.ts");
const { buildProfile } = await import("../server/learning/profile.ts");
const { disputeObservation, resolveDispute, traceObservation } = await import("../server/learning/service.ts");
const { defaultRegistry } = await import("../server/consent/purge.ts");
const { bank } = await import("../lib/math.ts");
const eventsRoute = await import("../app/api/learning/events/route.ts");
const consents = await import("../app/api/family/children/[childId]/consents/route.ts");
const db = getDb();
const item = bank.find((b) => b.id === "1")!;
const errOf = async (r: Response) => ((await r.json()) as { error: { code: string } }).error.code;

let tick = Date.now();
const advance = (ms = 5000) => { tick += ms; };
setClock(() => tick);

async function lessonSetup() {
  advance();
  const s = await fullSetup();
  const p = s.principal();
  const prob = media.confirmTextProblem(db, p, { text: item.question, quantities: [{ role: "a", value: 13, unit: "" }, { role: "b", value: 4, unit: "" }], bankItemId: item.id });
  const ss = media.startStudySession(db, p, prob.problem_key);
  let n = 0;
  const post = async (over: Record<string, unknown> = {}, cookie = s.child, session = ss.id) =>
    eventsRoute.POST(mkReq("POST", {
      clientActionId: `act_r7_${Math.random().toString(36).slice(2)}_${++n}`, sessionId: session, problemVersionId: `${prob.problem_key}:v1`, source: "bank", itemKey: `bank-${item.id}`,
      stepKey: "calc", indicator: "CALC.ADD", trackId: "CALC.ADD.D1", stepD: "D1", outcome: "correct", supportBefore: "none", ...over,
    }, cookie), undefined);
  const setConsent = async (purpose: string, granted: boolean) => {
    advance();
    const r = await consents.PUT(mkReq("PUT", { purpose, granted }, await s.parentCookie()), ctx({ childId: s.childId }));
    assert.equal(r.status, 200);
  };
  const pr = (cookie: string) => requirePrincipal(mkReq("GET", undefined, cookie), { role: "child" });
  const parent = async () => requirePrincipal(mkReq("GET", undefined, await s.parentCookie()), { role: "parent" });
  return { s, p, prob, ss, post, setConsent, pr, parent };
}
const cnt = (sql: string, ...a: (string | number)[]) => get<{ n: number }>(db, sql, ...a)!.n;
const att = (p: ReturnType<typeof requirePrincipal>, ss: { id: string }, answer: string) => media.appendEvent(db, p, ss.id, { type: "attempt", problemVersion: 1, detail: answer === "17" ? "ok" : "wrong", answer, stepKey: "calc" });
const status = (e: unknown) => (e as { status?: number }).status;

// ---------------------------------------------------------------- R8-01
/** DB ở 870 với MỘT phiên bản đề chứa hai cơ hội: op1 của G1 (đã đóng) và op2 của G2 (đang mở). */
function mixedDb(opts: { sessionLost: boolean; g2Open?: boolean }) {
  const old = openDb(":memory:");
  migrate(old, loadMigrations().filter((m) => m.version <= 870));
  run(old, "INSERT INTO families (id, name, created_at) VALUES ('f1', 'Nhà', 1)");
  run(old, "INSERT INTO children (id, family_id, nickname, age, created_at) VALUES ('c1', 'f1', 'Bé', 9, 1)");
  run(old, "INSERT INTO learning_grants (id, child_id, family_id, generation, granted_at, closed_at, closed_reason) VALUES ('G1', 'c1', 'f1', 0, 1, 2, 'revoked')");
  run(old, "INSERT INTO learning_grants (id, child_id, family_id, generation, granted_at, closed_at) VALUES ('G2', 'c1', 'f1', 0, 3, ?)", opts.g2Open === false ? 4 : null);
  const exp = Date.now() + 86_400_000;
  if (!opts.sessionLost) {
    run(old, "INSERT INTO study_sessions (id, family_id, child_id, problem_key, problem_version, status, next_seq, access_epoch, started_at, expires_at) VALUES ('s1', 'f1', 'c1', 'pk1', 1, 'active', 2, 0, 1, ?)", exp);
  }
  run(old, "INSERT INTO lrn_problem_versions (id, family_id, child_id, problem_version_id, session_id, source, item_key, variant_group, created_at, expires_at) VALUES ('pvx', 'f1', 'c1', 'pk1:v1', 's1', 'bank', 'bank-1', 'bank-1', 1, ?)", exp);
  for (const [op, step, gr] of [["op1", "plan", "G1"], ["op2", "calc", "G2"]] as const) {
    run(old, "INSERT INTO lrn_opportunities (id, family_id, child_id, pv_id, step_key, indicator, track_id, presented_at) VALUES (?, 'f1', 'c1', 'pvx', ?, 'CALC.ADD', 'CALC.ADD.D1', 1)", op, step);
    run(old, "INSERT INTO lrn_attempts (id, family_id, child_id, opportunity_id, attempt_no, client_action_id, payload_hash, outcome, support_before, scored_at, grant_id, generation) VALUES (?, 'f1', 'c1', ?, 1, ?, 'h', 'correct', 'none', 1, ?, 0)", `at_${op}`, op, `a_${op}`, gr);
    run(old, `INSERT INTO lrn_observations (id, family_id, child_id, opportunity_id, revision, source, validity_status, indicator, track_id, item_key, variant_group, initial_attempt_id, initial_outcome, post_outcome, support_level, observed_at, local_day, timezone, expires_at, grant_id, generation)
      VALUES (?, 'f1', 'c1', ?, 1, 'valid_bank', 'valid', 'CALC.ADD', 'CALC.ADD.D1', 'bank-1', 'bank-1', ?, 'correct', 'unobserved', 'none', 1, '2026-01-01', 'Asia/Ho_Chi_Minh', ?, ?, 0)`, `ob_${op}`, op, `at_${op}`, exp, gr);
  }
  return old;
}
const rows = (d: ReturnType<typeof openDb>, sql: string) => all<Record<string, string>>(d, sql).map((r) => ({ ...r }));

test("R8-01: một phiên bản đề có cơ hội của G1 (đóng) và G2 (mở), MẤT phiên nguồn: giữ bằng chứng G2, chỉ xóa G1", () => {
  const old = mixedDb({ sessionLost: true });
  migrate(old);
  assert.deepEqual(rows(old, "SELECT id FROM lrn_observations ORDER BY id").map((r) => r.id), ["ob_op2"], "quan sát G2 đang mở phải còn");
  assert.deepEqual(rows(old, "SELECT id FROM evidence_in_scope ORDER BY id").map((r) => r.id), ["ob_op2"]);
  assert.deepEqual(rows(old, "SELECT id FROM evidence_in_scope_opportunities").map((r) => r.id), ["op2"]);
  assert.equal(rows(old, "SELECT 1 FROM lrn_opportunities WHERE id = 'op1'").length, 0, "cơ hội G1 (đã đóng, mồ côi) bị dọn");
  assert.equal(rows(old, "SELECT id FROM evidence_in_scope_problem_versions").length, 1, "G2 có phiên bản đề cha trong phạm vi");
  old.close();
});

test("R8-01: cùng dữ liệu nhưng CÒN phiên nguồn: G2 vào phạm vi cùng phiên bản đề cùng grant; cơ hội G1 chuyển sang bản sao nghỉ hưu", () => {
  const old = mixedDb({ sessionLost: false });
  migrate(old);
  assert.deepEqual(rows(old, "SELECT id FROM evidence_in_scope ORDER BY id").map((r) => r.id), ["ob_op2"]);
  assert.deepEqual(rows(old, "SELECT id FROM evidence_in_scope_opportunities").map((r) => r.id), ["op2"]);
  // bảo toàn quan hệ cha-con: mọi cơ hội có grant đều trỏ tới phiên bản đề CÙNG grant
  assert.deepEqual(rows(old, "SELECT op.id FROM lrn_opportunities op JOIN lrn_problem_versions pv ON pv.id = op.pv_id WHERE op.grant_id IS NOT pv.grant_id"), []);
  const pv2 = rows(old, "SELECT problem_version_id AS v, grant_id AS g FROM lrn_problem_versions WHERE grant_id = 'G2'");
  assert.deepEqual(pv2, [{ v: "pk1:v1", g: "G2" }], "phiên bản đề của grant đang mở giữ nguyên mã để verify tìm thấy");
  const pv1 = rows(old, "SELECT problem_version_id AS v FROM lrn_problem_versions WHERE grant_id = 'G1'");
  assert.equal(pv1.length, 1);
  assert.match(pv1[0].v, /^pk1:v1#retired:/);
  assert.equal(get<{ n: number }>(old, "SELECT COUNT(*) AS n FROM lrn_observations")!.n, 2, "không mất bằng chứng nào (G1 còn trong DB nhưng ngoài phạm vi)");
  old.close();
});

test("R8-01: view cơ hội bắt buộc phiên bản đề cha cùng grant (dữ liệu lệch bị loại khỏi phạm vi)", () => {
  const old = mixedDb({ sessionLost: false });
  migrate(old);
  run(old, "UPDATE lrn_opportunities SET pv_id = (SELECT id FROM lrn_problem_versions WHERE grant_id = 'G1') WHERE id = 'op2'");
  assert.deepEqual(rows(old, "SELECT id FROM evidence_in_scope_opportunities"), [], "pv cha thuộc G1 nên cơ hội G2 không vào phạm vi");
  assert.deepEqual(rows(old, "SELECT id FROM evidence_in_scope"), []);
  old.close();
});

test("R8-01: không grant nào mở: không còn bằng chứng nào trong phạm vi nhưng vẫn không mất dòng khi còn phiên nguồn; mỗi grant một phiên bản đề", () => {
  const old = mixedDb({ sessionLost: false, g2Open: false });
  migrate(old);
  assert.equal(rows(old, "SELECT id FROM evidence_in_scope").length, 0);
  assert.equal(get<{ n: number }>(old, "SELECT COUNT(*) AS n FROM lrn_problem_versions")!.n, 2);
  old.close();
});

// ---------------------------------------------------------------- R8-02
test("R8-02: detail ngoài tập mã của từng loại sự kiện bị 422 (có grant)", async () => {
  const L = await lessonSetup();
  const bad: [string, string][] = [["attempt", "correct"], ["attempt", "answer:17"], ["attempt", "l1"], ["hint", "ok"], ["hint", "l9"], ["solution_viewed", "l1"], ["stopped", "wrong"], ["stopped", "x"]];
  for (const [type, detail] of bad) assert.throws(() => media.appendEvent(db, L.p, L.ss.id, { type, problemVersion: 1, detail }), (e) => status(e) === 422, `${type}/${detail}`);
  for (const [type, detail] of [["attempt", "ok"], ["attempt", "wrong"], ["attempt", "after_solution"], ["hint", "l3"], ["solution_viewed", "l4"]] as const) {
    assert.doesNotThrow(() => media.appendEvent(db, L.p, L.ss.id, { type, problemVersion: 1, detail }), `${type}/${detail}`);
  }
});

test("R8-02: không có grant: không lưu BẤT KỲ mã kết quả nào; mã lạ vẫn 422; xóa hồ sơ kiểm hậu điều kiện cho mọi giá trị còn lại", async () => {
  const L = await lessonSetup();
  await L.setConsent("learning_profile", false);
  const p2 = L.pr(await childCookie(await L.s.parentCookie(), L.s.childId)); // đổi quyền thu hồi phiên cũ
  for (const d of ["ok", "wrong", "after_solution"]) media.appendEvent(db, p2, L.ss.id, { type: "attempt", problemVersion: 1, detail: d });
  for (const d of ["correct", "answer:17"]) assert.throws(() => media.appendEvent(db, p2, L.ss.id, { type: "attempt", problemVersion: 1, detail: d }), (e) => status(e) === 422);
  assert.equal(cnt("SELECT COUNT(*) AS n FROM study_events WHERE session_id = ? AND type = 'attempt' AND detail IS NOT NULL", L.ss.id), 0);
  assert.equal(cnt("SELECT COUNT(*) AS n FROM study_events WHERE session_id = ? AND type = 'attempt'", L.ss.id), 3, "sự kiện vẫn có cho hướng dẫn");
});

test("R8-02: xóa learning_profile đặt NULL mọi detail của attempt (kể cả mã lạ cũ) và hậu điều kiện không cho báo done khi còn sót", async () => {
  const L = await lessonSetup();
  att(L.p, L.ss, "17"); att(L.p, L.ss, "5");
  media.appendEvent(db, L.p, L.ss.id, { type: "attempt", problemVersion: 1, detail: "after_solution" });
  run(db, "UPDATE study_events SET detail = 'answer:17' WHERE session_id = ? AND seq = 2", L.ss.id); // dữ liệu lệch/cũ: mã ngoài tập
  advance();
  const parent = await L.parent();
  const stub = { ...defaultRegistry(), learning: async () => ({ deleted: 1 }) }; // bước giả không xóa gì
  const bad = c.createDeletionRequest(db, parent, L.s.childId, { scope: "learning_profile" });
  assert.notEqual((await c.processDeletion(db, bad.id, stub)).status, "done", "còn detail của attempt thì không báo done");
  assert.equal((await c.processDeletion(db, bad.id)).status, "done");
  assert.equal(cnt("SELECT COUNT(*) AS n FROM study_events WHERE session_id = ? AND type = 'attempt' AND detail IS NOT NULL", L.ss.id), 0);
  assert.equal(cnt("SELECT COUNT(*) AS n FROM study_events WHERE session_id = ? AND type = 'attempt'", L.ss.id), 3);
});

// ---------------------------------------------------------------- R8-03
test("R8-03: quan sát ngoài phạm vi (grant NULL) chiếm khóa duy nhất: học tiếp KHÔNG 500, bằng chứng mới vào hồ sơ", async () => {
  const L = await lessonSetup();
  const a = att(L.p, L.ss, "5");
  assert.equal((await L.post({ eventSeq: a.seq, answer: "5", outcome: "incorrect" })).status, 201);
  run(db, "UPDATE lrn_observations SET grant_id = NULL WHERE child_id = ?", L.s.childId);
  const b = att(L.p, L.ss, "17");
  const r = await L.post({ eventSeq: b.seq, answer: "17" });
  assert.equal(r.status, 201, "trước đây 500 internal (UNIQUE lrn_obs_one_current)");
  assert.equal(((await r.json()) as { counts_toward_standard: boolean }).counts_toward_standard, true);
  assert.equal(cnt("SELECT COUNT(*) AS n FROM evidence_in_scope WHERE child_id = ? AND is_current = 1", L.s.childId), 1);
  assert.equal(cnt("SELECT COUNT(*) AS n FROM lrn_observations WHERE child_id = ? AND is_current = 1", L.s.childId), 2, "bản cũ ngoài phạm vi còn đó nhưng không còn đọc được");
});

test("R8-03: lần thử và cơ hội ngoài phạm vi (grant NULL) cũng không gây 500", async () => {
  const L = await lessonSetup();
  const a = att(L.p, L.ss, "5");
  assert.equal((await L.post({ eventSeq: a.seq, answer: "5", outcome: "incorrect" })).status, 201);
  run(db, "UPDATE lrn_attempts SET grant_id = NULL WHERE child_id = ?", L.s.childId);
  run(db, "UPDATE lrn_opportunities SET grant_id = NULL WHERE child_id = ?", L.s.childId);
  const b = att(L.p, L.ss, "17");
  assert.equal((await L.post({ eventSeq: b.seq, answer: "17" })).status, 201);
});

// ---------------------------------------------------------------- R8-04
test("R8-04: eventSeq không tồn tại bị 404 TRƯỚC khi tạo bản ghi; attempt đúng thật sau đó vẫn 201 và vào mẫu chuẩn", async () => {
  const L = await lessonSetup();
  const r = await L.post({ eventSeq: 999, answer: "17" });
  assert.equal(r.status, 404, "trước đây 201 và chiếm phiên bản đề");
  for (const t of ["lrn_problem_versions", "lrn_opportunities", "lrn_attempts", "lrn_observations"]) assert.equal(cnt(`SELECT COUNT(*) AS n FROM ${t} WHERE child_id = ?`, L.s.childId), 0, t);
  const b = att(L.p, L.ss, "17");
  const r2 = await L.post({ eventSeq: b.seq, answer: "17" });
  assert.equal(r2.status, 201, "không còn 409 problem_mismatch");
  assert.equal(((await r2.json()) as { counts_toward_standard: boolean }).counts_toward_standard, true);
});

test("R8-04: eventSeq trỏ tới sự kiện không phải attempt: 409 event_mismatch, không tạo bản ghi", async () => {
  const L = await lessonSetup();
  const h = media.appendEvent(db, L.p, L.ss.id, { type: "hint", problemVersion: 1, detail: "l1" });
  const r = await L.post({ eventSeq: h.seq, answer: "17" });
  assert.equal(r.status, 409);
  assert.equal(await errOf(r), "event_mismatch");
  assert.equal(cnt("SELECT COUNT(*) AS n FROM lrn_problem_versions WHERE child_id = ?", L.s.childId), 0);
});

// ---------------------------------------------------------------- R8-06
test("R8-06: khóa ngoại con của quan sát/tranh chấp/nguồn ảnh chụp có chỉ mục (xóa lần thử không quét toàn bảng); migration không còn truy vấn con tương quan", () => {
  const plan = (sql: string) => all<{ detail: string }>(db, `EXPLAIN QUERY PLAN ${sql}`).map((r) => r.detail).join(" | ");
  assert.match(plan("SELECT 1 FROM lrn_observations WHERE family_id = 'f' AND child_id = 'c' AND initial_attempt_id = 'a'"), /USING (COVERING )?INDEX lrn_obs_initial_att/);
  assert.match(plan("SELECT 1 FROM lrn_observations WHERE family_id = 'f' AND child_id = 'c' AND post_attempt_id = 'a'"), /USING (COVERING )?INDEX lrn_obs_post_att/);
  assert.match(plan("SELECT 1 FROM lrn_disputes WHERE family_id = 'f' AND child_id = 'c' AND observation_id = 'o'"), /USING (COVERING )?INDEX lrn_disputes_obs/);
  assert.match(plan("SELECT 1 FROM lrn_snapshot_sources WHERE family_id = 'f' AND child_id = 'c' AND observation_id = 'o'"), /USING (COVERING )?INDEX (lrn_sources_obs|sqlite_autoindex)/);
  const sql = loadMigrations().find((m) => m.version === 880)!.sql;
  assert.doesNotMatch(sql, /SET grant_id = (COALESCE\()?\s*\(SELECT/, "gán grant bằng truy vấn con tương quan");
});

test("R8-06: nâng cấp 880 trên DB giả 6000 cơ hội xong trong thời gian hợp lý (đo thật 50 000 quan sát: xem báo cáo)", () => {
  const old = openDb(":memory:");
  migrate(old, loadMigrations().filter((m) => m.version <= 870));
  run(old, "INSERT INTO families (id, name, created_at) VALUES ('f1','Nhà',1)");
  run(old, "INSERT INTO children (id, family_id, nickname, age, created_at) VALUES ('c1','f1','Bé',9,1)");
  run(old, "INSERT INTO learning_grants (id, child_id, family_id, generation, granted_at, closed_at) VALUES ('G1','c1','f1',0,1,2)");
  run(old, "INSERT INTO learning_grants (id, child_id, family_id, generation, granted_at) VALUES ('G2','c1','f1',0,3)");
  const N = 6000, exp = Date.now() + 86_400_000;
  old.exec(`WITH RECURSIVE s(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM s WHERE i < ${N / 2}) INSERT INTO lrn_problem_versions (id, family_id, child_id, problem_version_id, session_id, source, item_key, variant_group, created_at, expires_at) SELECT 'pv'||i,'f1','c1','pk'||i||':v1','gone','bank','bank-1','bank-1',1,${exp} FROM s`);
  old.exec(`WITH RECURSIVE s(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM s WHERE i < ${N}) INSERT INTO lrn_opportunities (id, family_id, child_id, pv_id, step_key, indicator, track_id, presented_at) SELECT 'op'||i,'f1','c1','pv'||((i+1)/2),'step'||(i%2),'CALC.ADD','CALC.ADD.D1',1 FROM s`);
  old.exec(`WITH RECURSIVE s(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM s WHERE i < ${N}) INSERT INTO lrn_attempts (id, family_id, child_id, opportunity_id, attempt_no, client_action_id, payload_hash, outcome, support_before, scored_at, grant_id, generation) SELECT 'at'||i,'f1','c1','op'||i,1,'a'||i,'h','correct','none',1,CASE WHEN i%2=1 THEN 'G1' ELSE 'G2' END,0 FROM s`);
  old.exec(`WITH RECURSIVE s(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM s WHERE i < ${N}) INSERT INTO lrn_observations (id, family_id, child_id, opportunity_id, revision, source, validity_status, indicator, track_id, item_key, variant_group, initial_attempt_id, initial_outcome, post_outcome, support_level, observed_at, local_day, timezone, expires_at, grant_id, generation) SELECT 'ob'||i,'f1','c1','op'||i,1,'valid_bank','valid','CALC.ADD','CALC.ADD.D1','bank-1','bank-1','at'||i,'correct','unobserved','none',1,'2026-01-01','Asia/Ho_Chi_Minh',${exp},CASE WHEN i%2=1 THEN 'G1' ELSE 'G2' END,0 FROM s`);
  const t0 = performance.now();
  migrate(old);
  const ms = performance.now() - t0;
  assert.ok(ms < 5000, `migration 880 mất ${Math.round(ms)}ms trên ${N} quan sát`);
  assert.equal(get<{ n: number }>(old, "SELECT COUNT(*) AS n FROM evidence_in_scope")!.n, N / 2, "chỉ quan sát G2 (đang mở) còn; G1 mồ côi bị dọn");
  old.close();
});
