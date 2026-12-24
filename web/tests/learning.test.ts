import test from "node:test";
import assert from "node:assert/strict";

process.env.LAC_DB = ":memory:";
process.env.LAC_SESSION_SECRET = "test-secret-test-secret-test-secret-123";
delete process.env.LAC_ENV;

const { getDb, run, get, all } = await import("../server/db/index.ts");
const { setClock } = await import("../server/clock.ts");
const { resolveSession } = await import("../server/auth/principal.ts");
const { issueChildSession, setConsent } = await import("../server/auth/service.ts");
const svc = await import("../server/learning/service.ts");
const { openLearningGrant } = await import("../server/learning/generation.ts");
const { buildProfile, PROFILE_RULE } = await import("../server/learning/profile.ts");
const { purgeChild } = await import("../server/learning/purge.ts");
const { SB_EVENTS, K_DAYS, kEvents, noonVN } = await import("../server/learning/fixtures.ts");
const reg = await import("../app/api/auth/register/route.ts");
const kids = await import("../app/api/family/children/route.ts");
const consents = await import("../app/api/family/children/[childId]/consents/route.ts");
const sess = await import("../app/api/family/children/[childId]/session/route.ts");
const evRoute = await import("../app/api/learning/events/route.ts");
const profRoute = await import("../app/api/learning/[childId]/profile/route.ts");
const loginRoute = await import("../app/api/auth/login/route.ts");
const disRoute = await import("../app/api/learning/observations/[observationId]/disputes/route.ts");

const db = getDb();
type P = import("../server/auth/principal.ts").Principal;
let seq = 0;

/** Gia đình + trẻ dựng thẳng bằng SQL (dữ liệu giả). */
function family(purposes: string[] = ["learning_profile"]) {
  const n = ++seq, familyId = `fam${n}`, childId = `kid${n}`;
  run(db, "INSERT INTO families (id, name, created_at) VALUES (?, 'Nhà thử', 0)", familyId);
  run(db, "INSERT INTO children (id, family_id, nickname, age, created_at) VALUES (?, ?, 'Bé thử', 9, 0)", childId, familyId);
  for (const p of ["guidance", "photo", "learning_profile"]) run(db, "INSERT INTO consents (child_id, purpose, granted, version, updated_at, updated_by) VALUES (?, ?, ?, 1, 0, 't')", childId, p, purposes.includes(p) ? 1 : 0);
  if (purposes.includes("learning_profile")) openLearningGrant(db, familyId, childId); // như đường cấp đồng ý thật: có grant đang mở
  // Phiên phụ huynh thật trong DB: các thao tác nhạy cảm kiểm lại phiên trong giao dịch (N-02).
  run(db, "INSERT INTO parents (id, family_id, login, pin_hash, created_at) VALUES (?, ?, ?, 'x', 0)", `par${n}`, familyId, `login${n}`);
  run(db, "INSERT INTO parent_sessions (id, parent_id, family_id, access_epoch, created_at, expires_at) VALUES (?, ?, ?, 1, 0, ?)", `ps${n}`, `par${n}`, familyId, Number.MAX_SAFE_INTEGER);
  const parent: P = { familyId, role: "parent", sessionId: `ps${n}`, purposes: [], accessEpoch: 1, expiresAt: Number.MAX_SAFE_INTEGER };
  return { familyId, childId, parent };
}
function childP(f: { parent: P; childId: string }): P {
  const s = issueChildSession(db, f.parent, f.childId, { ttlMinutes: 120 });
  const r = resolveSession(db, "child", s.sessionId);
  assert.ok(r.ok);
  return r.principal;
}
const count = (table: string, childId: string) => get<{ n: number }>(db, `SELECT COUNT(*) AS n FROM ${table} WHERE child_id = ?`, childId)!.n;
const LRN = ["lrn_problem_versions", "lrn_opportunities", "lrn_attempts", "lrn_observations", "lrn_disputes", "lrn_snapshots", "lrn_snapshot_sources", "lrn_state"];
const total = (childId: string) => LRN.reduce((s, t) => s + count(t, childId), 0);
const track = (prof: ReturnType<typeof buildProfile>, id: string) => prof.tracks.find((t) => t.track_id === id);
const K = "CALC.SUB_REGROUP.D2";

function runK(f: ReturnType<typeof family>, days = K_DAYS) {
  for (const k of days) {
    setClock(() => noonVN(k.day));
    const c = childP(f);
    for (const e of kEvents(k)) svc.recordObservation(db, c, e);
  }
}

test("ca ảnh B: hai quan sát hỗ trợ, N chuẩn bằng 0, truy ra A1–A3", () => {
  setClock(() => noonVN("2026-12-01"));
  const f = family();
  const c = childP(f);
  const res = SB_EVENTS.map((e) => svc.recordObservation(db, c, e));
  assert.deepEqual(res.map((r) => r.countsTowardStandard), [false, false, false]);
  assert.equal(res[1].observationId, res[2].observationId, "A2 và A3 cùng cơ hội OC, cùng một quan sát");
  assert.equal(count("lrn_observations", f.childId), 2);
  assert.equal(count("lrn_attempts", f.childId), 3);
  const prof = buildProfile(db, f.parent, f.childId, { asOf: noonVN("2026-12-01") + 1 });
  for (const id of ["PLAN.DECREASE.D1", K]) {
    const t = track(prof, id)!;
    assert.deepEqual(t.counts, { n: 0, c: 0, r: 0, a: 0 }, id);
    assert.equal(t.history.length, 1);
    assert.equal(t.history[0].source, "supporting");
    assert.equal(t.history[0].counted, false);
  }
  // Truy ngược OC -> A2 (initial), A3 (post), E3 là gợi ý.
  const tr = svc.traceObservation(db, f.parent, res[2].observationId!);
  assert.equal(tr.step.step_key, "SC");
  assert.equal(tr.problemVersion.problem_version_id, "B-v1");
  assert.deepEqual(tr.attempts.map((a) => [a.event_seq, a.role, a.outcome, a.support_before]), [[2, "initial", "incorrect", "none"], [4, "post", "correct", "concrete_hint"]]);
  assert.equal(tr.attempts[1].support_event_seq, 3);
  const o2 = tr.observation;
  assert.deepEqual([o2.initial_outcome, o2.post_outcome, o2.support_level], ["incorrect", "correct", "concrete_hint"]);
  // Phép chiếu X3: hai kết quả, đúng hỗ trợ, không tính vào mẫu chuẩn.
  const proj = svc.projectFootprint(db, f.parent, "SB", f.childId);
  assert.equal(proj.length, 2);
  assert.deepEqual(proj.map((x) => [x.step_key, x.first_try, x.after_help, x.support_level, x.counts_toward_standard]), [["SP", "correct", "unobserved", "none", false], ["SC", "incorrect", "correct", "concrete_hint", false]]);
  assert.ok(proj[1].initial_attempt_id && proj[1].post_attempt_id);
  const childView = svc.projectFootprint(db, childP(f), "SB");
  assert.ok(!("initial_attempt_id" in childView[0]), "trẻ không nhận mã nội bộ");
  setClock();
});

test("K1–K4 đúng từng ngày; loại K2 còn N=3, C=2; mặc định không kết luận", () => {
  const f = family();
  const at: Record<string, number> = {};
  for (const k of K_DAYS) {
    runK(f, [k]);
    at[k.id] = noonVN(k.day) + 60_000;
  }
  const expect: Record<string, { n: number; c: number; r: number; streak: number; due: string | null }> = {
    K1: { n: 1, c: 0, r: 1, streak: 0, due: "2026-12-02" },
    K2: { n: 2, c: 1, r: 1, streak: 1, due: "2026-12-04" },
    K3: { n: 3, c: 2, r: 1, streak: 2, due: "2026-12-07" },
    K4: { n: 4, c: 3, r: 1, streak: 3, due: "2026-12-14" },
  };
  for (const id of Object.keys(expect)) {
    const t = track(buildProfile(db, f.parent, f.childId, { asOf: at[id], persist: false }), K)!;
    const e = expect[id];
    assert.deepEqual([t.counts.n, t.counts.c, t.counts.r, t.streak, t.due_day], [e.n, e.c, e.r, e.streak, e.due], id);
    assert.equal(t.status, "insufficient_evidence", "luật kết luận chưa duyệt");
    assert.equal(t.reason_code, "not_validated");
  }
  const day8 = noonVN("2026-12-08");
  setClock(() => day8);
  const before = buildProfile(db, f.parent, f.childId, { asOf: day8 });
  assert.equal(track(before, K)!.counts.n, 4);
  const ex = svc.excludeProblemVersion(db, { familyId: f.familyId, childId: f.childId, problemVersionId: "K2-v1", reason: "problem_error" });
  assert.equal(ex.excluded, 1);
  const after = buildProfile(db, f.parent, f.childId, { asOf: day8 });
  const t = track(after, K)!;
  assert.deepEqual([t.counts.n, t.counts.c, t.counts.r, t.streak, t.due_day], [3, 2, 1, 2, "2026-12-10"]);
  assert.deepEqual(t.excluded.map((x) => x.reason_code), ["problem_error"]);
  assert.ok(after.snapshot_version > before.snapshot_version, "nguồn đổi thì epoch tăng, run cũ không dùng lại");
  // lịch sử không bị ghi đè: K2 có hai revision
  assert.equal(get<{ n: number }>(db, "SELECT COUNT(*) AS n FROM lrn_observations WHERE child_id = ? AND revision = 2", f.childId)!.n, 1);
  // snapshot lưu nguồn counted/context
  const snap = get<{ id: string }>(db, "SELECT id FROM lrn_snapshots WHERE child_id = ? AND evidence_epoch = ? AND track_id = ?", f.childId, after.snapshot_version, K)!;
  assert.equal(get<{ n: number }>(db, "SELECT COUNT(*) AS n FROM lrn_snapshot_sources WHERE snapshot_id = ? AND role = 'counted'", snap.id)!.n, 3);
  // đề đã loại không nhận lượt mới
  assert.throws(() => svc.recordObservation(db, childP(f), { ...kEvents(K_DAYS[1])[0], clientActionId: "late" }), (e: { code?: string }) => e.code === "stale_problem_version");
  setClock();
});

test("luật ứng viên chỉ chạy khi bật; không có điểm tổng", () => {
  const f = family();
  runK(f);
  const asOf = noonVN("2026-12-07") + 60_000;
  const off = buildProfile(db, f.parent, f.childId, { asOf, persist: false });
  assert.equal(track(off, K)!.status, "insufficient_evidence");
  assert.equal(off.rule.approved, false);
  const on = buildProfile(db, f.parent, f.childId, { asOf, persist: false, rule: { ...PROFILE_RULE, enabled: true } });
  assert.equal(track(on, K)!.status, "demonstrated_recently");
  const text = JSON.stringify(off);
  assert.ok(!/score|diem_tong|overall|percent/i.test(text));
  setClock();
});

test("chống lặp biến thể: cùng variant_group chỉ giữ cơ hội đầu, lần lặp vẫn có trong lịch sử", () => {
  const f = family();
  setClock(() => noonVN("2026-12-02"));
  const c = childP(f);
  const mk = (id: string, vg: string, outcome: "correct" | "incorrect") => ({ ...kEvents(K_DAYS[2])[0], itemKey: id, variantGroup: vg, problemVersionId: `${id}-v1`, sessionId: `S${id}`, clientActionId: `${id}-1`, outcome, closes: true });
  svc.recordObservation(db, c, mk("X1", "G1", "correct"));
  svc.recordObservation(db, c, mk("X2", "G1", "incorrect"));
  svc.recordObservation(db, c, mk("X3", "G2", "correct"));
  const t = track(buildProfile(db, f.parent, f.childId, { asOf: noonVN("2026-12-02") + 1, persist: false }), K)!;
  assert.deepEqual([t.counts.n, t.counts.c], [2, 2]);
  assert.deepEqual(t.history.filter((h) => h.drop_reason).map((h) => h.drop_reason), ["repeat_variant"]);
  setClock();
});

test("thiếu quyền learning_profile: không có bản ghi hồ sơ nào", () => {
  setClock(() => noonVN("2026-12-01"));
  const f = family(["guidance"]);
  const c = childP(f);
  assert.ok(!c.purposes.includes("learning_profile"));
  for (const e of SB_EVENTS) assert.throws(() => svc.recordObservation(db, c, e), (x: { code?: string; status?: number }) => x.code === "purpose_denied" && x.status === 403);
  assert.equal(total(f.childId), 0);
  // thu hồi giữa chừng: phiên cũ có purpose nhưng consent đã tắt
  const g = family();
  const old = childP(g);
  svc.recordObservation(db, old, SB_EVENTS[0]);
  assert.ok(count("lrn_observations", g.childId) > 0);
  run(db, "UPDATE consents SET granted = 0 WHERE child_id = ? AND purpose = 'learning_profile'", g.childId);
  const before = total(g.childId);
  assert.throws(() => svc.recordObservation(db, old, SB_EVENTS[1]), (x: { status?: number }) => x.status === 403);
  assert.equal(total(g.childId), before);
  assert.throws(() => buildProfile(db, g.parent, g.childId), (x: { code?: string }) => x.code === "consent_revoked");
  assert.throws(() => buildProfile(db, old, undefined), (x: { code?: string }) => x.code === "consent_revoked");
  // vai phụ huynh không được ghi
  assert.throws(() => svc.recordObservation(db, f.parent, SB_EVENTS[0]), (x: { code?: string }) => x.code === "forbidden_role");
  setClock();
});

test("ghi lặp không trùng; cùng mã lệnh khác nội dung 409; cơ hội đóng 409", () => {
  setClock(() => noonVN("2026-12-01"));
  const f = family();
  const c = childP(f);
  const a = svc.recordObservation(db, c, SB_EVENTS[1]);
  const b = svc.recordObservation(db, c, SB_EVENTS[1]);
  assert.equal(b.replayed, true);
  assert.equal(b.attemptId, a.attemptId);
  assert.equal(count("lrn_attempts", f.childId), 1);
  assert.throws(() => svc.recordObservation(db, c, { ...SB_EVENTS[1], outcome: "correct" }), (x: { status?: number }) => x.status === 409);
  svc.recordObservation(db, c, SB_EVENTS[2]); // đóng OC
  assert.throws(() => svc.recordObservation(db, c, { ...SB_EVENTS[2], clientActionId: "again" }), (x: { code?: string }) => x.code === "opportunity_closed");
  assert.equal(count("lrn_opportunities", f.childId), 1);
  // mức hỗ trợ không giảm: lượt sau khai none vẫn giữ mức đã lộ
  const g = family();
  const cg = childP(g);
  svc.recordObservation(db, cg, { ...SB_EVENTS[1], clientActionId: "h1", eventSeq: 21, outcome: "incorrect", supportBefore: "concrete_hint" });
  svc.recordObservation(db, cg, { ...SB_EVENTS[1], clientActionId: "h2", eventSeq: 22, outcome: "correct", supportBefore: "none", closes: true });
  const ob = get<{ initial_outcome: string; post_outcome: string; support_level: string }>(db, "SELECT initial_outcome, post_outcome, support_level FROM lrn_observations WHERE child_id = ?", g.childId)!;
  assert.deepEqual({ ...ob }, { initial_outcome: "unobserved", post_outcome: "correct", support_level: "concrete_hint" });
  const prof = buildProfile(db, g.parent, g.childId, { asOf: noonVN("2026-12-01") + 1, persist: false });
  assert.equal(track(prof, K)!.counts.n, 0, "chỉ sau gợi ý không thành mẫu độc lập");
  setClock();
});

test("bài bị loại (ảnh lỗi) không vào tính toán; lượt không chấm được không tạo quan sát", () => {
  setClock(() => noonVN("2026-12-01"));
  const f = family();
  const c = childP(f);
  const r = svc.recordObservation(db, c, { ...kEvents(K_DAYS[2])[0], clientActionId: "bad", exclusionReason: "ocr_error" });
  assert.equal(r.countsTowardStandard, false);
  const u = svc.recordObservation(db, c, { ...kEvents(K_DAYS[3])[0], clientActionId: "unscorable", outcome: "unscorable" });
  assert.equal(u.observationId, null);
  const t = track(buildProfile(db, f.parent, f.childId, { asOf: noonVN("2026-12-01") + 1, persist: false }), K)!;
  assert.equal(t.counts.n, 0);
  assert.deepEqual(t.excluded.map((x) => x.reason_code), ["ocr_error"]);
  setClock();
});

test("báo sai chặn ngay và tính lại; xử lý tranh chấp tạo revision mới", () => {
  const f = family();
  runK(f);
  const asOf = noonVN("2026-12-07") + 60_000;
  setClock(() => asOf);
  const c = childP(f);
  const obs = get<{ id: string }>(db, "SELECT id FROM lrn_observations WHERE child_id = ? AND item_key = 'K4'", f.childId)!;
  const d = svc.disputeObservation(db, c, obs.id, { reasonCode: "wrong_context", clientActionId: "d1" });
  assert.equal(d.status, "received");
  assert.equal(svc.disputeObservation(db, c, obs.id, { reasonCode: "wrong_context", clientActionId: "d1" }).replayed, true);
  const t = track(buildProfile(db, f.parent, f.childId, { asOf, persist: false }), K)!;
  assert.equal(t.counts.n, 3);
  assert.equal(t.reason_code, "dispute_pending");
  svc.resolveDispute(db, f.parent, d.disputeId, "reinstate");
  const t2 = track(buildProfile(db, f.parent, f.childId, { asOf, persist: false }), K)!;
  assert.equal(t2.counts.n, 4);
  assert.equal(count("lrn_disputes", f.childId), 1);
  // phụ huynh nhà khác không thấy
  const other = family();
  assert.throws(() => svc.disputeObservation(db, other.parent, d.observationId, { reasonCode: "x", clientActionId: "d9" }), (e: { status?: number }) => e.status === 404);
  setClock();
});

test("hết hạn: ngoài cửa sổ 28 ngày không tính; sweepExpired xóa nguồn hết hạn và tăng epoch", () => {
  const f = family();
  runK(f, [K_DAYS[0]]);
  const late = noonVN("2026-12-02") + 29 * 86_400_000;
  const t = buildProfile(db, f.parent, f.childId, { asOf: late, persist: false });
  assert.equal(t.tracks.length, 0);
  const e0 = svc.evidenceEpoch(db, f.childId);
  const r = svc.sweepExpired(db, noonVN("2026-12-02") + 31 * 86_400_000);
  assert.ok(r.deleted > 0);
  assert.equal(count("lrn_observations", f.childId), 0);
  assert.ok(svc.evidenceEpoch(db, f.childId) > e0);
  setClock();
});

test("khóa ghép: attempt của trẻ khác không gắn được vào cơ hội; trẻ không thuộc nhà bị chặn", () => {
  setClock(() => noonVN("2026-12-01"));
  const a = family(), b = family();
  svc.recordObservation(db, childP(a), SB_EVENTS[0]);
  const opp = get<{ id: string }>(db, "SELECT id FROM lrn_opportunities WHERE child_id = ?", a.childId)!;
  assert.throws(() => run(db, "INSERT INTO lrn_attempts (id, family_id, child_id, opportunity_id, attempt_no, client_action_id, payload_hash, outcome, support_before, scored_at) VALUES ('z', ?, ?, ?, 9, 'zz', 'h', 'correct', 'none', 0)", b.familyId, b.childId, opp.id));
  assert.throws(() => run(db, "INSERT INTO lrn_problem_versions (id, family_id, child_id, problem_version_id, session_id, source, item_key, variant_group, created_at, expires_at) VALUES ('q', ?, ?, 'p', 's', 'bank', 'i', 'v', 0, 1)", b.familyId, a.childId));
  setClock();
});

test("purgeChild: xóa đủ, chạy lại trả 0, không đụng trẻ khác hay sai gia đình", () => {
  setClock(() => noonVN("2026-12-01"));
  const a = family(), b = family();
  for (const e of SB_EVENTS) { svc.recordObservation(db, childP(a), e); svc.recordObservation(db, childP(b), e); }
  buildProfile(db, a.parent, a.childId, { asOf: noonVN("2026-12-01") + 1 });
  assert.ok(total(a.childId) > 8);
  assert.deepEqual(purgeChild(db, { childId: a.childId, familyId: b.familyId }), { deleted: 0 });
  const keep = total(b.childId);
  const r = purgeChild(db, { childId: a.childId, familyId: a.familyId });
  assert.ok(r.deleted > 8);
  assert.equal(total(a.childId), 0);
  assert.equal(total(b.childId), keep);
  assert.deepEqual(purgeChild(db, { childId: a.childId, familyId: a.familyId }), { deleted: 0 });
  setClock();
});

// ---- Route: scope do server suy ra ----
const call = (h: (r: Request, c: any) => Promise<Response>, method: string, url: string, cookie?: string, body?: unknown, ctx?: unknown, headers: Record<string, string> = {}) =>
  h(new Request(`http://x.test${url}`, { method, headers: { ...(body ? { "content-type": "application/json" } : {}), ...(cookie ? { cookie } : {}), ...headers }, body: body ? JSON.stringify(body) : undefined }), ctx);
const cookieOf = (r: Response) => (r.headers.get("set-cookie") ?? "").split(";")[0];

test("route: ghi sự kiện bỏ qua childId/purpose từ client; hồ sơ đúng quyền; thu hồi 403", async () => {
  setClock();
  const r = await call(reg.POST, "POST", "/api/auth/register", undefined, { login: "learner1", pin: "123456", familyName: "Nhà thử" });
  const parent = cookieOf(r);
  const c1 = ((await (await call(kids.POST, "POST", "/api/family/children", parent, { nickname: "Một", age: 9 })).json()) as { child: { id: string } }).child.id;
  const c2 = ((await (await call(kids.POST, "POST", "/api/family/children", parent, { nickname: "Hai", age: 10 })).json()) as { child: { id: string } }).child.id;
  const ctx = (childId: string) => ({ params: Promise.resolve({ childId }) });
  // Nhà khác, chưa đồng ý: phiên trẻ không có purpose nên bị chặn và không có bản ghi.
  const r2 = await call(reg.POST, "POST", "/api/auth/register", undefined, { login: "learner2", pin: "123456", familyName: "Nhà khác" });
  const parent2 = cookieOf(r2);
  const d1 = ((await (await call(kids.POST, "POST", "/api/family/children", parent2, { nickname: "Ba", age: 9 })).json()) as { child: { id: string } }).child.id;
  const sessionNoConsent = cookieOf(await call(sess.POST, "POST", "/x", parent2, {}, ctx(d1)));
  const ev = { ...SB_EVENTS[0], childId: c2, familyId: "other", purpose: "learning_profile" };
  assert.equal((await call(evRoute.POST, "POST", "/api/learning/events", sessionNoConsent, ev)).status, 403);
  assert.equal(total(c1) + total(c2) + total(d1), 0);
  for (const id of [c1, c2]) assert.equal((await call(consents.PUT, "PUT", "/x", parent, { purpose: "learning_profile", granted: true }, ctx(id))).status, 200);
  const child1 = cookieOf(await call(sess.POST, "POST", "/x", parent, {}, ctx(c1)));
  // R13-01: phiên phải là phiên thật của trẻ (máy chủ xác thực): phiên giả "SB" bị 404 và không tạo bản ghi; dựng phiên + đề giả thật cho c1.
  assert.equal((await call(evRoute.POST, "POST", "/api/learning/events", child1, ev)).status, 404);
  assert.equal(total(c1), 0);
  const fam1 = get<{ family_id: string }>(db, "SELECT family_id FROM children WHERE id = ?", c1)!.family_id;
  const g1 = get<{ id: string }>(db, "SELECT id FROM learning_grants WHERE child_id = ? AND closed_at IS NULL", c1)!.id;
  run(db, "INSERT INTO problem_versions (id, family_id, child_id, problem_key, version, source, status, content_json, access_epoch, created_at, expires_at) VALUES ('pvx1', ?, ?, 'pk-route', 1, 'photo', 'current', '{}', 1, 0, ?)", fam1, c1, Number.MAX_SAFE_INTEGER);
  run(db, "INSERT INTO study_sessions (id, family_id, child_id, problem_key, problem_version, status, next_seq, access_epoch, started_at, expires_at, generation, profile_eligible, grant_id) VALUES ('SB', ?, ?, 'pk-route', 1, 'active', 2, 1, 0, ?, 0, 1, ?)", fam1, c1, Number.MAX_SAFE_INTEGER, g1);
  for (let q = 1; q <= 4; q++) run(db, "INSERT INTO study_events (session_id, seq, type, problem_version, detail, created_at, generation, profile_eligible, grant_id) VALUES ('SB', ?, 'attempt', 1, NULL, 0, 0, 1, ?)", q, g1);
  // Astra P0.1: outcome/closes lấy từ bản chấm bất biến của máy chủ trên sự kiện; fixture gán bản chấm khớp (bước SP/SC của bộ SB).
  for (const [q, step, outcome] of [[1, "SP", "correct"], [2, "SC", "incorrect"], [4, "SC", "correct"]] as const) run(db, "UPDATE study_events SET graded_step = ?, graded_outcome = ? WHERE session_id = 'SB' AND seq = ?", step, outcome, q);
  ev.problemVersionId = "pk-route:v1";
  const ok = await call(evRoute.POST, "POST", "/api/learning/events", child1, ev);
  assert.equal(ok.status, 201);
  assert.equal(count("lrn_attempts", c1), 1);
  assert.equal(count("lrn_attempts", c2), 0, "childId trong body bị bỏ qua");
  assert.equal((await call(evRoute.POST, "POST", "/api/learning/events", parent, ev)).status, 401, "phiên phụ huynh đã bị thu hồi khi chuyển sang trẻ");
  const parentAgain = cookieOf(await call(loginRoute.POST, "POST", "/api/auth/login", undefined, { login: "learner1", pin: "123456" }));
  assert.equal((await call(evRoute.POST, "POST", "/api/learning/events", parentAgain, ev)).status, 403);
  assert.equal((await call(evRoute.POST, "POST", "/api/learning/events", child1, { ...ev, outcome: "bogus" })).status, 400);
  assert.equal((await call(evRoute.POST, "POST", "/api/learning/events", child1, { ...SB_EVENTS[1], clientActionId: "SB-A2", problemVersionId: "pk-route:v1" })).status, 201);

  const pr = await call(profRoute.GET, "GET", `/api/learning/${c1}/profile?domain=math`, parentAgain, undefined, ctx(c1));
  assert.equal(pr.status, 200);
  const body = (await pr.json()) as { child_id: string; domain: string; skills: unknown[]; limitations: string[]; tracks: { history: Record<string, unknown>[] }[] };
  assert.equal(body.child_id, c1);
  assert.ok(body.skills.length >= 1 && body.limitations.length >= 1);
  assert.equal((await call(profRoute.GET, "GET", `/api/learning/${c1}/profile`, child1, undefined, ctx(c2))).status, 404);
  const childBody = (await (await call(profRoute.GET, "GET", `/api/learning/${c1}/profile`, child1, undefined, ctx(c1))).json()) as typeof body;
  assert.ok(!("item_key" in childBody.tracks[0].history[0]), "trẻ không nhận mã nội bộ");

  const obsId = get<{ id: string }>(db, "SELECT id FROM lrn_observations WHERE child_id = ? LIMIT 1", c1)!.id;
  const dctx = { params: Promise.resolve({ observationId: obsId }) };
  assert.equal((await call(disRoute.POST, "POST", "/x", parentAgain, { reason_code: "wrong" }, dctx)).status, 400, "thiếu Idempotency-Key");
  assert.equal((await call(disRoute.POST, "POST", "/x", parentAgain, { reason_code: "wrong" }, dctx, { "idempotency-key": "k-1" })).status, 202);

  assert.equal((await call(consents.PUT, "PUT", "/x", parentAgain, { purpose: "learning_profile", granted: false }, ctx(c1))).status, 200);
  const rev = await call(profRoute.GET, "GET", `/api/learning/${c1}/profile`, parentAgain, undefined, ctx(c1));
  assert.equal(rev.status, 403);
  assert.equal(((await rev.json()) as { error: { code: string } }).error.code, "consent_revoked");
});
