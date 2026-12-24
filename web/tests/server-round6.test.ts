// Vòng 6: bằng chứng học tập gắn chặt vào LẦN CẤP QUYỀN (grant). R6-01..R6-05, R6-07. Mỗi test tái hiện lỗi trước khi sửa (đỏ) rồi giữ làm hồi quy.
import test from "node:test";
import assert from "node:assert/strict";
import { getDb, mkReq, fullSetup, requirePrincipal, childCookie, cookieOf, ctx } from "./helpers-a.ts";

const { get, all, run, openDb, migrate, loadMigrations } = await import("../server/db/index.ts");
const { setClock } = await import("../server/clock.ts");
const c = await import("../server/consent/service.ts");
const media = await import("../server/media/service.ts");
const { currentGeneration, openGrant } = await import("../server/learning/generation.ts");
const { verifyClientObservation } = await import("../server/learning/verify.ts");
const { bank } = await import("../lib/math.ts");
const eventsRoute = await import("../app/api/learning/events/route.ts");
const consents = await import("../app/api/family/children/[childId]/consents/route.ts");
const sessionRoute = await import("../app/api/family/children/[childId]/session/route.ts");
const db = getDb();
const item = bank.find((b) => b.id === "1")!; // 13 + 4 = 17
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
      clientActionId: `act_r6_${Math.random().toString(36).slice(2)}_${++n}`, sessionId: session, problemVersionId: `${prob.problem_key}:v1`, source: "bank", itemKey: `bank-${item.id}`,
      stepKey: "calc", indicator: "CALC.ADD", trackId: "CALC.ADD.D1", stepD: "D1", outcome: "correct", supportBefore: "none", ...over,
    }, cookie), undefined);
  const setConsent = async (purpose: string, granted: boolean) => {
    advance();
    const r = await consents.PUT(mkReq("PUT", { purpose, granted }, await s.parentCookie()), ctx({ childId: s.childId }));
    assert.equal(r.status, 200);
  };
  const pr = (cookie: string) => requirePrincipal(mkReq("GET", undefined, cookie), { role: "child" });
  return { s, p, prob, ss, post, setConsent, pr };
}
const cnt = (sql: string, ...a: (string | number)[]) => get<{ n: number }>(db, sql, ...a)!.n;
const obs = (childId: string) => get<{ initial_outcome: string; post_outcome: string; source: string; grant_id: string | null; generation: number | null }>(db, "SELECT initial_outcome, post_outcome, source, grant_id, generation FROM lrn_observations WHERE child_id = ? AND is_current = 1", childId);
const att = (p: ReturnType<typeof requirePrincipal>, ss: { id: string }, answer: string) => media.appendEvent(db, p, ss.id, { type: "attempt", problemVersion: 1, detail: answer === "17" ? "ok" : "wrong", answer, stepKey: "calc" });

test("R6-01: thu hồi tăng thế hệ và đóng grant cùng giao dịch; cấp lại sinh grant mới; attempt cũ gửi sau cấp lại → 409 evidence_revoked", async () => {
  const { s, p, ss, post, setConsent } = await lessonSetup();
  const g1 = openGrant(db, s.childId)!;
  const gen0 = currentGeneration(db, s.childId);
  const a = att(p, ss, "17");
  assert.equal(get<{ grant_id: string }>(db, "SELECT grant_id FROM study_events WHERE session_id = ? AND seq = ?", ss.id, a.seq)!.grant_id, g1.id);
  await setConsent("learning_profile", false);
  assert.equal(currentGeneration(db, s.childId), gen0 + 1, "thu hồi tăng thế hệ");
  assert.equal(openGrant(db, s.childId), null, "thu hồi đóng grant");
  await setConsent("learning_profile", true);
  const g2 = openGrant(db, s.childId)!;
  assert.notEqual(g2.id, g1.id, "cấp lại sinh grant mới");
  const fresh = await childCookie(await s.parentCookie(), s.childId);
  const r = await post({ eventSeq: a.seq, answer: "17" }, fresh);
  assert.equal(r.status, 409);
  assert.equal(await errOf(r), "evidence_revoked");
  assert.equal(cnt("SELECT COUNT(*) AS n FROM lrn_observations WHERE child_id = ?", s.childId), 0);
  assert.equal(cnt("SELECT COUNT(*) AS n FROM lrn_attempts WHERE child_id = ?", s.childId), 0);
});

test("R6-01: quan sát và lần thử ghi grant_id và thế hệ lúc tạo", async () => {
  const { s, p, ss, post } = await lessonSetup();
  const a = att(p, ss, "17");
  assert.equal((await post({ eventSeq: a.seq, answer: "17" })).status, 201);
  const g = openGrant(db, s.childId)!;
  const o = obs(s.childId)!;
  assert.equal(o.grant_id, g.id);
  assert.equal(o.generation, g.generation);
  assert.equal(get<{ grant_id: string }>(db, "SELECT grant_id FROM lrn_attempts WHERE child_id = ?", s.childId)!.grant_id, g.id);
});

test("R6-02: phiên chỉ có purpose guidance (dù trẻ đã đồng ý hồ sơ) không tạo bằng chứng hồ sơ; gửi lại bằng phiên đầy đủ → ineligible", async () => {
  const { s, prob, ss, post } = await lessonSetup();
  advance();
  const gr = await sessionRoute.POST(mkReq("POST", { purposes: ["guidance"] }, await s.parentCookie()), ctx({ childId: s.childId }));
  assert.equal(gr.status, 201);
  const gp = requirePrincipal(mkReq("GET", undefined, cookieOf(gr)), { role: "child" });
  assert.deepEqual(gp.purposes, ["guidance"]);
  const ss2 = media.startStudySession(db, gp, prob.problem_key);
  assert.equal(get<{ profile_eligible: number; grant_id: string | null }>(db, "SELECT profile_eligible, grant_id FROM study_sessions WHERE id = ?", ss2.id)!.profile_eligible, 0);
  const a = media.appendEvent(db, gp, ss2.id, { type: "attempt", problemVersion: 1, detail: "ok", answer: "17", stepKey: "calc" });
  const ev = get<{ graded_outcome: string | null; graded_hash: string | null; req_hash: string | null; detail: string | null; profile_eligible: number; grant_id: string | null }>(db, "SELECT graded_outcome, graded_hash, req_hash, detail, profile_eligible, grant_id FROM study_events WHERE session_id = ? AND seq = ?", ss2.id, a.seq)!;
  assert.deepEqual({ ...ev }, { graded_outcome: null, graded_hash: null, req_hash: null, detail: null, profile_eligible: 0, grant_id: null }, "R6-04: không lưu chấm, băm đáp án, đúng/sai");
  void ss;
  const full = await childCookie(await s.parentCookie(), s.childId);
  const r = await post({ eventSeq: a.seq, answer: "17" }, full, ss2.id);
  assert.equal(r.status, 409);
  assert.equal(await errOf(r), "evidence_ineligible");
  assert.equal(cnt("SELECT COUNT(*) AS n FROM lrn_observations WHERE child_id = ?", s.childId), 0);
});

test("R6-04: gợi ý phát sinh lúc tắt quyền không đổi mức hỗ trợ của bằng chứng sau khi cấp lại; gửi lại cùng Idempotency-Key lúc tắt quyền vẫn an toàn", async () => {
  const { s, prob, ss, post, setConsent, pr } = await lessonSetup();
  await setConsent("learning_profile", false);
  const off = pr(await childCookie(await s.parentCookie(), s.childId));
  const h = media.appendEvent(db, off, ss.id, { type: "hint", problemVersion: 1, detail: "l2", idempotencyKey: "k_hint" });
  const w1 = media.appendEvent(db, off, ss.id, { type: "attempt", problemVersion: 1, detail: "wrong", answer: "5", stepKey: "calc", idempotencyKey: "k_att" });
  const w2 = media.appendEvent(db, off, ss.id, { type: "attempt", problemVersion: 1, detail: "wrong", answer: "5", stepKey: "calc", idempotencyKey: "k_att" });
  assert.equal(w1.seq, w2.seq, "gửi lại cùng khóa trả seq cũ");
  assert.throws(() => media.appendEvent(db, off, ss.id, { type: "hint", problemVersion: 1, detail: "l1", idempotencyKey: "k_att" }), (e) => (e as { code?: string }).code === "idempotency_conflict");
  assert.ok(h.seq > 0);
  assert.equal(cnt("SELECT COUNT(*) AS n FROM study_events WHERE session_id = ? AND (req_hash IS NOT NULL AND seq > 1) ", ss.id), 0);
  assert.equal(cnt("SELECT COUNT(*) AS n FROM study_events WHERE session_id = ? AND detail IN ('ok','wrong')", ss.id), 0);
  await setConsent("learning_profile", true);
  const on = await childCookie(await s.parentCookie(), s.childId);
  const a = att(pr(on), ss, "17");
  const r = await post({ eventSeq: a.seq, answer: "17" }, on);
  assert.equal(r.status, 201);
  const o = obs(s.childId)!;
  assert.equal(o.initial_outcome, "correct", "gợi ý lúc tắt quyền không biến lần đầu thành 'unobserved'");
  void prob;
});

test("R6-05: allowAfterClose không đổi quan sát đã đóng (đúng → xem gợi ý → sai): initial/post bất biến, lần ôn vẫn ghi như lần thử", async () => {
  const { s, p, ss, post } = await lessonSetup();
  const a = att(p, ss, "17");
  assert.equal((await post({ eventSeq: a.seq, answer: "17" })).status, 201);
  assert.equal(obs(s.childId)!.initial_outcome, "correct");
  media.appendEvent(db, p, ss.id, { type: "hint", problemVersion: 1, detail: "l1" });
  const b = att(p, ss, "99");
  const r = await post({ eventSeq: b.seq, answer: "99", supportBefore: "orientation" });
  assert.equal(r.status, 201);
  const o = obs(s.childId)!;
  assert.equal(o.initial_outcome, "correct");
  assert.equal(o.post_outcome, "unobserved", "quan sát đã đóng không bị đổi bởi lần ôn sau đó");
  assert.equal(cnt("SELECT COUNT(*) AS n FROM lrn_attempts WHERE child_id = ?", s.childId), 2);
  assert.equal(cnt("SELECT COUNT(*) AS n FROM lrn_observations WHERE child_id = ?", s.childId), 1);
});

test("R6-07: xóa media xóa luôn quan sát/lần thử dẫn xuất từ các phiên bị xóa (không giữ valid_bank mồ côi) và chặn bằng chứng cũ", async () => {
  const { s, p, ss, post } = await lessonSetup();
  const a = att(p, ss, "17");
  const payload = { clientActionId: "act_r6_07", eventSeq: a.seq, answer: "17" };
  assert.equal((await post(payload)).status, 201);
  assert.equal(cnt("SELECT COUNT(*) AS n FROM lrn_observations WHERE child_id = ?", s.childId), 1);
  advance();
  const parent = requirePrincipal(mkReq("GET", undefined, await s.parentCookie()), { role: "parent" });
  const req = c.createDeletionRequest(db, parent, s.childId, { scope: "media" });
  assert.equal((await c.processDeletion(db, req.id)).status, "done");
  for (const t of ["lrn_observations", "lrn_attempts", "lrn_opportunities", "lrn_problem_versions", "lrn_snapshots"]) assert.equal(cnt(`SELECT COUNT(*) AS n FROM ${t} WHERE child_id = ?`, s.childId), 0, t);
  const fresh = await childCookie(await s.parentCookie(), s.childId);
  assert.equal(await errOf(await post(payload, fresh)), "evidence_revoked");
});

test("R6-01: xóa child_all đóng grant và tăng thế hệ", async () => {
  const { s } = await lessonSetup();
  const gen0 = currentGeneration(db, s.childId);
  advance();
  const parent = requirePrincipal(mkReq("GET", undefined, await s.parentCookie()), { role: "parent" });
  const req = c.createDeletionRequest(db, parent, s.childId, { scope: "child_all" });
  assert.equal((await c.processDeletion(db, req.id)).status, "done");
  assert.ok(currentGeneration(db, s.childId) > gen0);
  assert.equal(openGrant(db, s.childId), null);
});

// ---- R6-03: nâng cấp từ DB ở 850 có dữ liệu thật; kiểm HÀNH VI của verify, không chỉ sự tồn tại của bảng.
function legacyDb(consentOn: boolean) {
  const old = openDb(":memory:");
  migrate(old, loadMigrations().filter((m) => m.version <= 850));
  run(old, "INSERT INTO families (id, name, created_at) VALUES ('f1', 'Nhà', 1)");
  run(old, "INSERT INTO children (id, family_id, nickname, age, created_at) VALUES ('c1', 'f1', 'Bé', 9, 1)");
  for (const pu of ["guidance", "photo", "learning_profile"]) run(old, "INSERT INTO consents (child_id, purpose, granted, version, updated_at, updated_by) VALUES ('c1', ?, ?, 1, 1, 'x')", pu, pu === "learning_profile" && !consentOn ? 0 : 1);
  const exp = Date.now() + 86_400_000;
  run(old, "INSERT INTO problem_versions (id, family_id, child_id, problem_key, version, source, status, content_json, access_epoch, created_at, expires_at, bank_item_id) VALUES ('pv1', 'f1', 'c1', 'pk1', 1, 'text', 'current', ?, 0, 1, ?, ?)", JSON.stringify({ text: item.question }), exp, item.id);
  run(old, "INSERT INTO study_sessions (id, family_id, child_id, problem_key, problem_version, status, next_seq, access_epoch, started_at, expires_at) VALUES ('s1', 'f1', 'c1', 'pk1', 1, 'active', 3, 0, 1, ?)", exp);
  run(old, "INSERT INTO study_events (session_id, seq, type, problem_version, detail, created_at) VALUES ('s1', 1, 'started', 1, NULL, 1)");
  // attempt tạo lúc tắt quyền, theo phiên bản cũ: vẫn có bản chấm (graded_*)
  const { answerHash } = { answerHash: (await_import_grade()).answerHash };
  run(old, "INSERT INTO study_events (session_id, seq, type, problem_version, detail, created_at, graded_step, graded_outcome, graded_hash) VALUES ('s1', 2, 'attempt', 1, 'ok', 2, 'calc', 'correct', ?)", answerHash("s1#2", "calc", "17"));
  return old;
}
let gradeMod: typeof import("../server/learning/grade.ts");
gradeMod = await import("../server/learning/grade.ts");
function await_import_grade() { return gradeMod; }
const body = (seq: number) => ({ clientActionId: `act_leg_${seq}`, sessionId: "s1", problemVersionId: "pk1:v1", source: "bank", itemKey: `bank-${item.id}`, stepKey: "calc", indicator: "CALC.ADD", trackId: "CALC.ADD.D1", stepD: "D1", outcome: "correct", supportBefore: "none", eventSeq: seq, answer: "17" });
const childP = { familyId: "f1", role: "child" as const, childId: "c1", sessionId: "sx", purposes: ["guidance", "photo", "learning_profile"] as ("guidance" | "photo" | "learning_profile")[], accessEpoch: 0, expiresAt: Date.now() + 1e6 };

test("R6-03: nâng cấp DB 850 (đồng ý hồ sơ đang bật, attempt cũ CÓ bản chấm): bằng chứng lịch sử KHÔNG vào mẫu chuẩn; migration không sửa file cũ", () => {
  const old = legacyDb(true);
  migrate(old);
  assert.ok(get(old, "SELECT 1 AS x FROM learning_grants WHERE child_id = 'c1' AND closed_at IS NULL"), "trẻ đang có đồng ý được mở grant cho bằng chứng mới");
  assert.equal(get<{ grant_id: string | null }>(old, "SELECT grant_id FROM study_events WHERE session_id = 's1' AND seq = 2")!.grant_id, null, "lịch sử không có grant_id");
  // R7-02: bằng chứng lịch sử không còn được ghi dạng 'supporting' mà bị từ chối rõ ràng (không tạo bản ghi nào)
  assert.throws(() => verifyClientObservation(old, childP, body(2)), (e) => (e as { code?: string }).code === "evidence_legacy");
  old.close();
});

test("R6-03: nâng cấp DB 850 (đang TẮT quyền hồ sơ, attempt cũ có bản chấm), sau đó cấp lại quyền: vẫn không vào mẫu chuẩn", async () => {
  const old = legacyDb(false);
  migrate(old);
  const { openLearningGrant } = await import("../server/learning/generation.ts");
  openLearningGrant(old, "f1", "c1"); // cấp lại
  assert.throws(() => verifyClientObservation(old, childP, body(2)), (e) => (e as { code?: string }).code === "evidence_legacy");
  // bằng chứng MỚI sinh sau nâng cấp (có grant) thì vào mẫu chuẩn
  const g = openGrant(old, "c1")!;
  run(old, "INSERT INTO study_events (session_id, seq, type, problem_version, detail, created_at, graded_step, graded_outcome, graded_hash, generation, profile_eligible, grant_id) VALUES ('s1', 3, 'attempt', 1, NULL, 3, 'calc', 'correct', ?, ?, 1, ?)", gradeMod.answerHash("s1#3", "calc", "17"), g.generation, g.id);
  const v2 = verifyClientObservation(old, childP, body(3));
  assert.equal(v2.verifiedBank, true);
  assert.equal(v2.grantId, g.id);
  old.close();
  void all;
});
