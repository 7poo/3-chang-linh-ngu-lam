// Vòng 10 (máy chủ + logic tab): R10-01..R10-04. Dữ liệu giả.
import test from "node:test";
import assert from "node:assert/strict";
import { getDb, mkReq, fullSetup, requirePrincipal } from "./helpers-a.ts";

const { get, all, run, openDb, migrate, loadMigrations } = await import("../server/db/index.ts");
const { setClock } = await import("../server/clock.ts");
const media = await import("../server/media/service.ts");
const { buildProfile } = await import("../server/learning/profile.ts");
const { bank } = await import("../lib/math.ts");
const eventsRoute = await import("../app/api/learning/events/route.ts");
const { adoptCookie, refreshDecision } = await import("../lib/tab-identity.ts");
const db = getDb();
const item = bank.find((b) => b.id === "1")!;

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
  const post = async (over: Record<string, unknown> = {}, o: { ss?: { id: string }; ver?: string } = {}) =>
    eventsRoute.POST(mkReq("POST", {
      clientActionId: `act_r10_${Math.random().toString(36).slice(2)}_${++n}`, sessionId: (o.ss ?? ss).id, problemVersionId: `${prob.problem_key}:${o.ver ?? "v1"}`, source: "bank", itemKey: `bank-${item.id}`,
      stepKey: "calc", indicator: "CALC.ADD", trackId: "CALC.ADD.D1", stepD: "D1", outcome: "correct", supportBefore: "none", ...over,
    }, s.child), undefined);
  const parent = async () => requirePrincipal(mkReq("GET", undefined, await s.parentCookie()), { role: "parent" });
  return { s, p, prob, ss, post, parent };
}
const att = (p: ReturnType<typeof requirePrincipal>, ss: { id: string }, answer: string, version = 1) => media.appendEvent(db, p, ss.id, { type: "attempt", problemVersion: version, detail: answer === "17" ? "ok" : "wrong", answer, stepKey: "calc" });
const cnt = (sql: string, ...a: (string | number)[]) => get<{ n: number }>(db, sql, ...a)!.n;
const ids = (d: ReturnType<typeof openDb>, sql: string) => all<{ id: string }>(d, sql).map((r) => r.id);
const edit = (L: Awaited<ReturnType<typeof lessonSetup>>, expected = 1) => media.confirmTextProblem(db, L.p, { text: item.question, quantities: [{ role: "a", value: 14, unit: "" }, { role: "b", value: 4, unit: "" }], problemKey: L.prob.problem_key, expectedVersion: expected, bankItemId: item.id });
const nOf = async (L: Awaited<ReturnType<typeof lessonSetup>>) => buildProfile(db, await L.parent(), L.s.childId, { persist: false }).tracks.find((x) => x.track_id === "CALC.ADD.D1")?.counts.n ?? 0;

// ---------------------------------------------------------------- R10-01
/** Như vòng 9: DB 870, cơ hội op1, at1 (G1 đã thu hồi, sai) và at2 (G2, đúng); quan sát G2 với kết quả/nguồn do `o` quyết định. */
function obsDb(o: { initial: string | null; post?: string | null; initialOutcome: string; postOutcome?: string }) {
  const old = openDb(":memory:");
  migrate(old, loadMigrations().filter((m) => m.version <= 870));
  run(old, "INSERT INTO families (id, name, created_at) VALUES ('f1', 'Nhà', 1)");
  run(old, "INSERT INTO children (id, family_id, nickname, age, created_at) VALUES ('c1', 'f1', 'Bé', 9, 1)");
  run(old, "INSERT INTO learning_grants (id, child_id, family_id, generation, granted_at, closed_at, closed_reason) VALUES ('G1', 'c1', 'f1', 0, 1, 2, 'revoked')");
  run(old, "INSERT INTO learning_grants (id, child_id, family_id, generation, granted_at) VALUES ('G2', 'c1', 'f1', 0, 3)");
  const exp = Date.now() + 86_400_000;
  run(old, "INSERT INTO study_sessions (id, family_id, child_id, problem_key, problem_version, status, next_seq, access_epoch, started_at, expires_at) VALUES ('s1', 'f1', 'c1', 'pk1', 1, 'active', 2, 0, 1, ?)", exp);
  run(old, "INSERT INTO lrn_problem_versions (id, family_id, child_id, problem_version_id, session_id, source, item_key, variant_group, created_at, expires_at) VALUES ('pvx', 'f1', 'c1', 'pk1:v1', 's1', 'bank', 'bank-1', 'bank-1', 1, ?)", exp);
  run(old, "INSERT INTO lrn_opportunities (id, family_id, child_id, pv_id, step_key, indicator, track_id, presented_at) VALUES ('op1', 'f1', 'c1', 'pvx', 'calc', 'CALC.ADD', 'CALC.ADD.D1', 1)");
  for (const [id, no, out, gr] of [["at1", 1, "incorrect", "G1"], ["at2", 2, "correct", "G2"]] as const) {
    run(old, "INSERT INTO lrn_attempts (id, family_id, child_id, opportunity_id, attempt_no, client_action_id, payload_hash, outcome, support_before, scored_at, grant_id, generation) VALUES (?, 'f1', 'c1', 'op1', ?, ?, 'h', ?, 'none', 1, ?, 0)", id, no, `a_${id}`, out, gr);
  }
  run(old, `INSERT INTO lrn_observations (id, family_id, child_id, opportunity_id, revision, source, validity_status, indicator, track_id, item_key, variant_group, initial_attempt_id, post_attempt_id, initial_outcome, post_outcome, support_level, observed_at, local_day, timezone, expires_at, grant_id, generation)
    VALUES ('ob1', 'f1', 'c1', 'op1', 1, 'valid_bank', 'valid', 'CALC.ADD', 'CALC.ADD.D1', 'bank-1', 'bank-1', ?, ?, ?, ?, 'none', 1, '2026-01-01', 'Asia/Ho_Chi_Minh', ?, 'G2', 0)`, o.initial, o.post ?? null, o.initialOutcome, o.postOutcome ?? "unobserved", exp);
  return old;
}

test("R10-01: quan sát có initial_outcome nhưng KHÔNG có initial_attempt_id bị loại khỏi phạm vi", () => {
  const old = obsDb({ initial: null, initialOutcome: "incorrect" });
  migrate(old);
  assert.deepEqual(ids(old, "SELECT id FROM evidence_in_scope"), []);
  old.close();
});
test("R10-01: initial_outcome trái kết quả của lần thử nguồn (at2 đúng nhưng ghi sai) bị loại; khớp thì giữ", () => {
  let old = obsDb({ initial: "at2", initialOutcome: "incorrect" });
  migrate(old);
  assert.deepEqual(ids(old, "SELECT id FROM evidence_in_scope"), [], "kết quả trái nguồn");
  old.close();
  old = obsDb({ initial: "at2", initialOutcome: "correct" });
  migrate(old);
  assert.deepEqual(ids(old, "SELECT id FROM evidence_in_scope"), ["ob1"]);
  old.close();
});
test("R10-01: post_outcome khác 'unobserved' mà thiếu hoặc trái post_attempt_id cũng bị loại", () => {
  let old = obsDb({ initial: "at2", initialOutcome: "correct", post: null, postOutcome: "correct" });
  migrate(old);
  assert.deepEqual(ids(old, "SELECT id FROM evidence_in_scope"), [], "post không có nguồn");
  old.close();
  old = obsDb({ initial: "at2", initialOutcome: "correct", post: "at2", postOutcome: "incorrect" });
  migrate(old);
  assert.deepEqual(ids(old, "SELECT id FROM evidence_in_scope"), [], "post trái nguồn");
  old.close();
});
test("R10-01: ghi mới qua API luôn nhất quán với lần thử nguồn (view giữ lại quan sát)", async () => {
  const L = await lessonSetup();
  const a = att(L.p, L.ss, "99");
  assert.equal((await L.post({ eventSeq: a.seq, answer: "99", outcome: "correct" })).status, 201);
  const row = get<{ initial_outcome: string; o: string }>(db, "SELECT ob.initial_outcome, a.outcome AS o FROM evidence_in_scope ob JOIN lrn_attempts a ON a.id = ob.initial_attempt_id WHERE ob.child_id = ?", L.s.childId);
  assert.ok(row);
  assert.equal(row.initial_outcome, row.o);
  assert.equal(row.o, "incorrect", "máy chủ tự chấm, không tin outcome do client khai");
});

// ---------------------------------------------------------------- R10-02
test("R10-02: `:v01` được chuẩn hóa thành `:v1` và bị vô hiệu hóa khi sửa đề", async () => {
  const L = await lessonSetup();
  const a = att(L.p, L.ss, "17");
  assert.equal((await L.post({ eventSeq: a.seq, answer: "17" }, { ver: "v01" })).status, 201);
  assert.equal(await nOf(L), 1);
  assert.equal(cnt("SELECT COUNT(*) AS n FROM lrn_problem_versions WHERE problem_version_id LIKE '%:v01%'"), 0, "không lưu dạng có số 0 đứng trước");
  edit(L);
  assert.equal(await nOf(L), 0, "bằng chứng của đề cũ không còn trong mẫu chuẩn");
  assert.equal(cnt("SELECT COUNT(*) AS n FROM evidence_in_scope ob JOIN lrn_opportunities op ON op.id = ob.opportunity_id JOIN lrn_problem_versions pv ON pv.id = op.pv_id WHERE ob.child_id = ? AND ob.validity_status = 'valid' AND ob.is_current = 1", L.s.childId), 0);
});
test("R10-02: bằng chứng hỗ trợ (#support:) của phiên bản cũ cũng bị vô hiệu hóa khi sửa đề", async () => {
  const L = await lessonSetup();
  assert.equal((await L.post({ answer: "17" })).status, 201); // thiếu eventSeq -> dạng hỗ trợ
  assert.equal(cnt("SELECT COUNT(*) AS n FROM lrn_problem_versions WHERE problem_version_id LIKE '%#support:%' AND status = 'active'"), 1);
  edit(L);
  assert.equal(cnt("SELECT COUNT(*) AS n FROM lrn_problem_versions pv JOIN lrn_observations ob ON ob.child_id = pv.child_id WHERE pv.problem_version_id LIKE ? AND pv.status = 'active'", `${L.prob.problem_key}:v1#support:%`), 0, "hỗ trợ cũ không còn active");
  assert.equal(cnt("SELECT COUNT(*) AS n FROM lrn_problem_versions WHERE problem_version_id LIKE ? AND status = 'active'", `${L.prob.problem_key}:v1%`), 0);
  const valid = cnt("SELECT COUNT(*) AS n FROM lrn_observations ob JOIN lrn_opportunities op ON op.id = ob.opportunity_id JOIN lrn_problem_versions pv ON pv.id = op.pv_id WHERE pv.problem_version_id LIKE ? AND ob.is_current = 1 AND ob.validity_status = 'valid'", `${L.prob.problem_key}:v1%`);
  assert.equal(valid, 0, "không còn quan sát hợp lệ gắn đề cũ");
});
test("R10-02: bằng chứng đến MUỘN cho phiên bản đã bị thay bị 409, không tạo bản ghi hợp lệ", async () => {
  const L = await lessonSetup();
  const a = att(L.p, L.ss, "17");
  edit(L);
  const r = await L.post({ eventSeq: a.seq, answer: "17" });
  assert.equal(r.status, 409);
  assert.equal(cnt("SELECT COUNT(*) AS n FROM lrn_problem_versions WHERE problem_version_id LIKE ? AND status = 'active'", `${L.prob.problem_key}:v1%`), 0);
  const r2 = await L.post({ answer: "17" }); // nhánh hỗ trợ
  assert.equal(r2.status, 409);
});

// ---------------------------------------------------------------- R10-03
test("R10-03: refreshDecision dùng cùng quy tắc với adoptCookie: ba mẹ, cookie mới, mất cờ PIN => lock", () => {
  const cur = { role: "parent" as const, familyId: "f1", childId: "", epoch: 100 };
  const me = (expiresAt: number) => ({ role: "parent", familyId: "f1", expiresAt });
  assert.equal(refreshDecision(cur, me(200), "/phu-huynh", false, false), "lock");
  assert.equal(refreshDecision(cur, me(200), "/phu-huynh", false, true), "refresh", "cờ PIN của chính gia đình");
  assert.equal(refreshDecision(cur, me(200), "/phu-huynh", true, true), "refresh");
  assert.equal(refreshDecision(cur, me(100), "/phu-huynh", false, false), "refresh", "cùng cookie");
  assert.equal(refreshDecision(cur, { role: "parent", familyId: "f2", expiresAt: 200 }, "/phu-huynh", true, true), "lock", "gia đình khác");
  assert.equal(refreshDecision({ role: "child", familyId: "f1", childId: "c1", epoch: 1 }, { role: "child", familyId: "f1", childId: "c1", expiresAt: 5 }, "/viec-hom-nay", false, false), "refresh", "trẻ đăng nhập lại");
  assert.equal(adoptCookie(cur, me(200), "/phu-huynh", false, false), "lock");
});

// ---------------------------------------------------------------- R10-04
test("R10-04: hai phiên học cùng đề: gửi lại sự kiện đã chấm của phiên B bằng clientActionId mới => 409", async () => {
  const L = await lessonSetup();
  const ssB = media.startStudySession(db, L.p, L.prob.problem_key);
  const a1 = att(L.p, L.ss, "99");
  assert.equal((await L.post({ eventSeq: a1.seq, answer: "99" })).status, 201);
  const b1 = att(L.p, ssB, "17");
  assert.equal((await L.post({ eventSeq: b1.seq, answer: "17" }, { ss: ssB })).status, 201);
  const dup = await L.post({ eventSeq: b1.seq, answer: "17" }, { ss: ssB });
  assert.equal(dup.status, 409, "mỗi sự kiện chỉ được chấm một lần cho mỗi bước");
  const dupA = await L.post({ eventSeq: a1.seq, answer: "99" });
  assert.equal(dupA.status, 409);
  const n = cnt("SELECT COUNT(*) AS n FROM lrn_attempts a WHERE a.child_id = ? AND a.event_seq = ?", L.s.childId, b1.seq);
  assert.equal(n, 2, "mỗi phiên đúng một lần thử cho seq này");
});
test("R10-04: CSDL chặn trùng (cơ hội, phiên, event_seq) kể cả khi bỏ qua kiểm tra ứng dụng", async () => {
  const L = await lessonSetup();
  const a = att(L.p, L.ss, "17");
  assert.equal((await L.post({ eventSeq: a.seq, answer: "17" })).status, 201);
  const row = get<{ id: string; opportunity_id: string; family_id: string; child_id: string }>(db, "SELECT * FROM lrn_attempts WHERE child_id = ? AND event_seq = ?", L.s.childId, a.seq)!;
  assert.throws(() => run(db, "INSERT INTO lrn_attempts (id, family_id, child_id, opportunity_id, attempt_no, client_action_id, payload_hash, event_seq, session_id, outcome, support_before, scored_at, grant_id, generation) SELECT 'dupx', family_id, child_id, opportunity_id, 99, 'dup_cid', 'h', event_seq, session_id, outcome, support_before, scored_at, grant_id, generation FROM lrn_attempts WHERE id = ?", row.id), /UNIQUE/);
});

// ---------------------------------------------------------------- B13-1 (phần kiểm được trong máy chủ: summary/cache dẫn xuất sau xóa)
const c = await import("../server/consent/service.ts");
const tasksSvc = await import("../server/tasks/service.ts");
const summary = await import("../server/summary/service.ts");

test("B13-1: xóa learning_profile xóa luôn ảnh chụp hồ sơ (cache dẫn xuất) và hồ sơ dựng lại không hồi sinh dữ liệu đã xóa", async () => {
  const L = await lessonSetup();
  const a = att(L.p, L.ss, "17");
  assert.equal((await L.post({ eventSeq: a.seq, answer: "17" })).status, 201);
  const par = await L.parent();
  buildProfile(db, par, L.s.childId, { persist: true });
  assert.ok(cnt("SELECT COUNT(*) AS n FROM lrn_snapshots WHERE child_id = ?", L.s.childId) >= 1, "có ảnh chụp hồ sơ trước khi xóa");
  advance();
  const req = c.createDeletionRequest(db, await L.parent(), L.s.childId, { scope: "learning_profile" });
  assert.equal((await c.processDeletion(db, req.id)).status, "done");
  assert.equal(cnt("SELECT COUNT(*) AS n FROM lrn_snapshots WHERE child_id = ?", L.s.childId), 0, "ảnh chụp hồ sơ bị xóa");
  assert.equal(cnt("SELECT COUNT(*) AS n FROM lrn_snapshot_sources WHERE child_id = ?", L.s.childId), 0);
  assert.equal(cnt("SELECT COUNT(*) AS n FROM lrn_observations WHERE child_id = ?", L.s.childId), 0);
  assert.equal(cnt("SELECT COUNT(*) AS n FROM lrn_attempts WHERE child_id = ?", L.s.childId), 0);
  assert.equal(await nOf(L), 0, "dựng lại hồ sơ sau xóa không có mẫu nào");
});
test("B13-1: tóm tắt phụ huynh (dựng từ task_events, không lưu cache) rỗng sau khi xóa child_all", async () => {
  const L = await lessonSetup();
  const par = await L.parent();
  const t = tasksSvc.createTask(db, par, "key-r10-create-1", { childId: L.s.childId, title: "Đọc sách R10", kind: "hoc", dueDate: "2026-12-22", steps: [], assign: true }).task;
  tasksSvc.performAction(db, L.s.principal(), t.id, { action: "start", expectedVersion: t.version, clientActionId: "key-r10-start-1" });
  const date = summary.familyDate(tick);
  assert.ok(summary.buildSummary(db, await L.parent(), L.s.childId, date).items.length > 0, "có mục tóm tắt trước khi xóa");
  advance();
  const req = c.createDeletionRequest(db, await L.parent(), L.s.childId, { scope: "child_all" });
  assert.equal((await c.processDeletion(db, req.id)).status, "done");
  const par2 = await L.parent();
  assert.equal(cnt("SELECT COUNT(*) AS n FROM task_events WHERE child_id = ?", L.s.childId), 0);
  assert.throws(() => summary.buildSummary(db, par2, L.s.childId, date), (e: unknown) => (e as { status?: number }).status === 404, "trẻ đã xóa: không dựng được tóm tắt nào");
});
