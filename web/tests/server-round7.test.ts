// Vòng 7: ĐƯỜNG ĐỌC và DỮ LIỆU CŨ phải đi qua cùng một phạm vi bằng chứng (grant hiện hành + thế hệ). R7-01..R7-04.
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
const profileOf = async (L: Awaited<ReturnType<typeof lessonSetup>>) => buildProfile(db, await L.parent(), L.s.childId, { persist: false });

test("R7-01: sai dưới G1, thu hồi, cấp G2: hồ sơ KHÔNG tính bằng chứng của G1", async () => {
  const L = await lessonSetup();
  const a = att(L.p, L.ss, "5");
  assert.equal((await L.post({ eventSeq: a.seq, answer: "5", outcome: "incorrect" })).status, 201);
  assert.equal((await profileOf(L)).tracks[0].counts.n, 1, "đang trong G1 thì tính");
  await L.setConsent("learning_profile", false);
  await L.setConsent("learning_profile", true);
  const pf = await profileOf(L);
  assert.equal(pf.tracks.reduce((m, t) => m + t.counts.n + t.history.length, 0), 0, "bằng chứng G1 không được vào hồ sơ của G2");
});

test("R7-01: cùng bài dưới G2 sinh cơ hội và quan sát MỚI, không dùng lại id của G1; attempt G1 không gộp vào", async () => {
  const L = await lessonSetup();
  const a = att(L.p, L.ss, "5");
  const r1 = (await (await L.post({ eventSeq: a.seq, answer: "5", outcome: "incorrect" })).json()) as { opportunity_id: string; observation_id: string };
  await L.setConsent("learning_profile", false);
  await L.setConsent("learning_profile", true);
  const on = await childCookie(await L.s.parentCookie(), L.s.childId);
  const b = att(L.pr(on), L.ss, "17");
  const res = await L.post({ eventSeq: b.seq, answer: "17" }, on);
  assert.equal(res.status, 201);
  const r2 = (await res.json()) as { opportunity_id: string; observation_id: string; counts_toward_standard: boolean };
  assert.notEqual(r2.opportunity_id, r1.opportunity_id);
  assert.notEqual(r2.observation_id, r1.observation_id);
  assert.equal(r2.counts_toward_standard, true);
  const o = get<{ initial_outcome: string; grant_id: string }>(db, "SELECT initial_outcome, grant_id FROM lrn_observations WHERE id = ?", r2.observation_id)!;
  assert.equal(o.initial_outcome, "correct", "lần đầu của G2 là đúng, không bị lần sai của G1 chiếm");
  assert.equal(o.grant_id, openGrant(db, L.s.childId)!.id);
  assert.equal(cnt("SELECT COUNT(*) AS n FROM lrn_attempts WHERE opportunity_id = ?", r2.opportunity_id), 1);
  const pf = await profileOf(L);
  assert.equal(pf.tracks[0].counts.n, 1);
  assert.equal(pf.tracks[0].counts.c, 1);
});

test("R7-01: quan sát grant_id NULL không vào mẫu chuẩn, không tranh chấp/khôi phục được, không truy vết được", async () => {
  const L = await lessonSetup();
  const a = att(L.p, L.ss, "17");
  const r = (await (await L.post({ eventSeq: a.seq, answer: "17" })).json()) as { observation_id: string };
  const parent = await L.parent();
  // tranh chấp hợp lệ trước, rồi mô phỏng dữ liệu lịch sử bằng cách xóa grant_id
  const d = disputeObservation(db, parent, r.observation_id, { reasonCode: "wrong", clientActionId: "act_dis_r7" });
  const disputeId = d.disputeId;
  run(db, "UPDATE lrn_observations SET grant_id = NULL, generation = NULL WHERE child_id = ?", L.s.childId);
  assert.throws(() => resolveDispute(db, parent, disputeId, "reinstate"), (e) => ["evidence_out_of_scope", "not_found"].includes((e as { code?: string }).code ?? ""));
  assert.equal(cnt("SELECT COUNT(*) AS n FROM lrn_disputes WHERE id = ? AND status = 'reinstated'", disputeId), 0);
  assert.throws(() => disputeObservation(db, parent, d.observationId, { reasonCode: "x", clientActionId: "act_dis_r7b" }));
  assert.throws(() => traceObservation(db, parent, d.observationId));
  assert.equal((await profileOf(L)).tracks.reduce((m, t) => m + t.counts.n + t.history.length, 0), 0, "NULL grant không vào hồ sơ");
});

test("R7-01: mọi truy vấn đọc lrn_* trong server/learning đi qua view evidence_in_scope* (hoặc có chú thích scope-exempt)", () => {
  const dir = new URL("../server/learning/", import.meta.url);
  const bad: string[] = [];
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".ts") && x !== "purge.ts")) {
    const lines = readFileSync(new URL(f, dir), "utf8").split("\n");
    lines.forEach((ln, i) => {
      if (/(?<!DELETE )\b(FROM|JOIN)\s+lrn_(observations|attempts|opportunities|problem_versions|disputes)\b/.test(ln) && !/scope-exempt/.test(ln) && !/scope-exempt/.test(lines[i - 1] ?? "")) bad.push(`${f}:${i + 1}`);
    });
  }
  assert.deepEqual(bad, [], "truy vấn lrn_* chưa qua evidence_in_scope");
  const mig = loadMigrations().map((m) => m.sql).join("\n");
  assert.match(mig, /CREATE VIEW evidence_in_scope\b/);
});

// ---- R7-02
function legacyAttemptSetup() {
  // mô phỏng lịch sử: attempt có bản chấm nhưng không có grant_id (tạo trước 870)
  return async () => {
    const L = await lessonSetup();
    const a = att(L.p, L.ss, "17");
    run(db, "UPDATE study_events SET grant_id = NULL WHERE session_id = ? AND seq = ?", L.ss.id, a.seq);
    return { L, a };
  };
}
test("R7-02 (API): attempt lịch sử bị từ chối rõ ràng, KHÔNG tạo problem_version/hồ sơ; attempt mới hợp lệ cùng đề vào mẫu chuẩn", async () => {
  const { L, a } = await legacyAttemptSetup()();
  const r = await L.post({ eventSeq: a.seq, answer: "17" });
  assert.equal(r.status, 409);
  assert.equal(await errOf(r), "evidence_legacy");
  for (const t of ["lrn_problem_versions", "lrn_opportunities", "lrn_attempts", "lrn_observations"]) assert.equal(cnt(`SELECT COUNT(*) AS n FROM ${t} WHERE child_id = ?`, L.s.childId), 0, t);
  const b = att(L.p, L.ss, "17");
  const r2 = await L.post({ eventSeq: b.seq, answer: "17" });
  assert.equal(r2.status, 201, "không còn 409 problem_mismatch");
  assert.equal(((await r2.json()) as { counts_toward_standard: boolean }).counts_toward_standard, true);
});

test("R7-02 (migration 850 → nâng cấp → cấp lại): attempt cũ bị từ chối, attempt mới hợp lệ trên cùng đề vào mẫu chuẩn", async () => {
  const old = openDb(":memory:");
  migrate(old, loadMigrations().filter((m) => m.version <= 850));
  run(old, "INSERT INTO families (id, name, created_at) VALUES ('f1', 'Nhà', 1)");
  run(old, "INSERT INTO children (id, family_id, nickname, age, created_at) VALUES ('c1', 'f1', 'Bé', 9, 1)");
  for (const pu of ["guidance", "photo", "learning_profile"]) run(old, "INSERT INTO consents (child_id, purpose, granted, version, updated_at, updated_by) VALUES ('c1', ?, ?, 1, 1, 'x')", pu, pu === "learning_profile" ? 0 : 1);
  const exp = Date.now() + 86_400_000;
  run(old, "INSERT INTO problem_versions (id, family_id, child_id, problem_key, version, source, status, content_json, access_epoch, created_at, expires_at, bank_item_id) VALUES ('pv1', 'f1', 'c1', 'pk1', 1, 'text', 'current', ?, 0, 1, ?, ?)", JSON.stringify({ text: item.question }), exp, item.id);
  run(old, "INSERT INTO study_sessions (id, family_id, child_id, problem_key, problem_version, status, next_seq, access_epoch, started_at, expires_at) VALUES ('s1', 'f1', 'c1', 'pk1', 1, 'active', 3, 0, 1, ?)", exp);
  const grade = await import("../server/learning/grade.ts");
  run(old, "INSERT INTO study_events (session_id, seq, type, problem_version, detail, created_at, graded_step, graded_outcome, graded_hash) VALUES ('s1', 2, 'attempt', 1, 'ok', 2, 'calc', 'correct', ?)", grade.answerHash("s1#2", "calc", "17"));
  migrate(old);
  const { openLearningGrant } = await import("../server/learning/generation.ts");
  openLearningGrant(old, "f1", "c1");
  const g = openGrant(old, "c1")!;
  const P = { familyId: "f1", role: "child" as const, childId: "c1", sessionId: "sx", purposes: ["guidance", "photo", "learning_profile"] as ("guidance" | "photo" | "learning_profile")[], accessEpoch: 0, expiresAt: Date.now() + 1e6 };
  const body = (seq: number) => ({ clientActionId: `act_m_${seq}`, sessionId: "s1", problemVersionId: "pk1:v1", source: "bank", itemKey: `bank-${item.id}`, stepKey: "calc", indicator: "CALC.ADD", trackId: "CALC.ADD.D1", stepD: "D1", outcome: "correct", supportBefore: "none", eventSeq: seq, answer: "17" });
  assert.throws(() => verifyClientObservation(old, P, body(2)), (e) => (e as { code?: string }).code === "evidence_legacy");
  assert.equal(get<{ n: number }>(old, "SELECT COUNT(*) AS n FROM lrn_problem_versions")!.n, 0);
  run(old, "INSERT INTO study_events (session_id, seq, type, problem_version, detail, created_at, graded_step, graded_outcome, graded_hash, generation, profile_eligible, grant_id) VALUES ('s1', 3, 'attempt', 1, 'ok', 3, 'calc', 'correct', ?, ?, 1, ?)", grade.answerHash("s1#3", "calc", "17"), g.generation, g.id);
  const v = verifyClientObservation(old, P, body(3));
  assert.equal(v.verifiedBank, true);
  assert.equal(v.grantId, g.id);
  old.close();
});

// ---- R7-03
test("R7-03: xóa media dọn cả quan sát mồ côi (study_session nguồn đã mất) và dữ liệu dẫn xuất khác", async () => {
  const L = await lessonSetup();
  const a = att(L.p, L.ss, "17");
  assert.equal((await L.post({ eventSeq: a.seq, answer: "17" })).status, 201);
  run(db, "UPDATE study_sessions SET status = 'ended' WHERE id = ?", L.ss.id);
  run(db, "PRAGMA foreign_keys = OFF");
  run(db, "DELETE FROM study_events WHERE session_id = ?", L.ss.id);
  run(db, "DELETE FROM study_sessions WHERE id = ?", L.ss.id); // phiên nguồn đã mất (hết hạn/xóa dở)
  run(db, "PRAGMA foreign_keys = ON");
  assert.equal(cnt("SELECT COUNT(*) AS n FROM lrn_observations WHERE child_id = ?", L.s.childId), 1);
  advance();
  const req = c.createDeletionRequest(db, await L.parent(), L.s.childId, { scope: "media" });
  assert.equal((await c.processDeletion(db, req.id)).status, "done");
  for (const t of ["lrn_observations", "lrn_attempts", "lrn_opportunities", "lrn_problem_versions", "lrn_snapshots"]) assert.equal(cnt(`SELECT COUNT(*) AS n FROM ${t} WHERE child_id = ?`, L.s.childId), 0, t);
});

test("R7-03: hậu điều kiện của bước media kiểm cả dữ liệu dẫn xuất: bước giả không xóa gì → không báo done", async () => {
  const L = await lessonSetup();
  const a = att(L.p, L.ss, "17");
  assert.equal((await L.post({ eventSeq: a.seq, answer: "17" })).status, 201);
  advance();
  const req = c.createDeletionRequest(db, await L.parent(), L.s.childId, { scope: "media" });
  // bước giả xóa mọi nguồn media nhưng bỏ sót dữ liệu dẫn xuất lrn_*
  const stub = { ...defaultRegistry(), media: async () => {
    run(db, "DELETE FROM study_sessions WHERE child_id = ?", L.s.childId); run(db, "DELETE FROM problem_versions WHERE child_id = ?", L.s.childId); run(db, "DELETE FROM uploads WHERE child_id = ?", L.s.childId);
    return { deleted: 1 };
  } };
  const v = await c.processDeletion(db, req.id, stub);
  assert.notEqual(v.status, "done");
  assert.ok(v.steps.some((s: { step: string; error_code: string | null }) => s.step === "media" && s.error_code === "residual_data"));
});

test("R7-03 (migration 880): dọn quan sát mồ côi hiện hữu (grant NULL, phiên nguồn mất); giữ bằng chứng hợp lệ còn phiên", () => {
  const old = openDb(":memory:");
  migrate(old, loadMigrations().filter((m) => m.version <= 870));
  run(old, "INSERT INTO families (id, name, created_at) VALUES ('f1', 'Nhà', 1)");
  run(old, "INSERT INTO children (id, family_id, nickname, age, created_at) VALUES ('c1', 'f1', 'Bé', 9, 1)");
  const exp = Date.now() + 86_400_000;
  run(old, "INSERT INTO lrn_problem_versions (id, family_id, child_id, problem_version_id, session_id, source, item_key, variant_group, created_at, expires_at) VALUES ('pvx', 'f1', 'c1', 'pk:v1', 'gone', 'bank', 'bank-1', 'bank-1', 1, ?)", exp);
  run(old, "INSERT INTO lrn_opportunities (id, family_id, child_id, pv_id, step_key, indicator, track_id, presented_at) VALUES ('opx', 'f1', 'c1', 'pvx', 'calc', 'CALC.ADD', 'CALC.ADD.D1', 1)");
  run(old, "INSERT INTO lrn_attempts (id, family_id, child_id, opportunity_id, attempt_no, client_action_id, payload_hash, outcome, support_before, scored_at) VALUES ('atx', 'f1', 'c1', 'opx', 1, 'a1', 'h', 'correct', 'none', 1)");
  run(old, `INSERT INTO lrn_observations (id, family_id, child_id, opportunity_id, revision, source, validity_status, indicator, track_id, item_key, variant_group, initial_attempt_id, initial_outcome, post_outcome, support_level, observed_at, local_day, timezone, expires_at)
    VALUES ('obx', 'f1', 'c1', 'opx', 1, 'valid_bank', 'valid', 'CALC.ADD', 'CALC.ADD.D1', 'bank-1', 'bank-1', 'atx', 'correct', 'unobserved', 'none', 1, '2026-01-01', 'Asia/Ho_Chi_Minh', ?)`, exp);
  migrate(old);
  for (const t of ["lrn_observations", "lrn_attempts", "lrn_opportunities", "lrn_problem_versions"]) assert.equal(get<{ n: number }>(old, `SELECT COUNT(*) AS n FROM ${t}`)!.n, 0, t);
  old.close();
});

// ---- R7-04
test("R7-04: xóa learning_profile đặt NULL study_events.detail ok/wrong và hậu điều kiện kiểm", async () => {
  const L = await lessonSetup();
  const a = att(L.p, L.ss, "17");
  att(L.p, L.ss, "5");
  assert.equal((await L.post({ eventSeq: a.seq, answer: "17" })).status, 201);
  assert.ok(cnt("SELECT COUNT(*) AS n FROM study_events WHERE session_id = ? AND detail IN ('ok','wrong')", L.ss.id) >= 2);
  advance();
  const parent = await L.parent();
  // bước giả xóa mọi dữ liệu chấm nhưng BỎ SÓT detail ok/wrong
  const stub = { ...defaultRegistry(), learning: async () => { run(db, "UPDATE study_events SET graded_step = NULL, graded_outcome = NULL, graded_hash = NULL, req_hash = NULL WHERE session_id = ?", L.ss.id); return { deleted: 1 }; } };
  const bad = c.createDeletionRequest(db, parent, L.s.childId, { scope: "learning_profile" });
  const v0 = await c.processDeletion(db, bad.id, stub);
  assert.notEqual(v0.status, "done", "còn ok/wrong thì không báo done");
  assert.equal((await c.processDeletion(db, bad.id)).status, "done");
  assert.equal(cnt("SELECT COUNT(*) AS n FROM study_events WHERE session_id = ? AND detail IN ('ok','wrong')", L.ss.id), 0);
  assert.equal(cnt("SELECT COUNT(*) AS n FROM study_events WHERE session_id = ? AND type = 'attempt'", L.ss.id), 2, "chỉ xóa kết quả, giữ sự kiện");
});
