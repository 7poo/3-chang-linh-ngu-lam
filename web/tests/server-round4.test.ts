// Vòng 4: sửa lỗi phía server theo docs/reports/danh-gia-codex-nguoi-a-vong4.md mục 4 (R4-02..R4-06).
// Mỗi test tái hiện lỗi trước khi sửa (đỏ), rồi giữ làm hồi quy (xanh).
import test from "node:test";
import assert from "node:assert/strict";
import { getDb, mkReq, fullSetup, requirePrincipal, childCookie } from "./helpers-a.ts";

const { get, run, openDb, migrate, loadMigrations } = await import("../server/db/index.ts");
const { setClock } = await import("../server/clock.ts");
const c = await import("../server/consent/service.ts");
const media = await import("../server/media/service.ts");
const { bank } = await import("../lib/math.ts");
const eventsRoute = await import("../app/api/learning/events/route.ts");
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
      clientActionId: `act_r4_${Math.random().toString(36).slice(2)}_${++n}`, sessionId: session, problemVersionId: `${prob.problem_key}:v1`, source: "bank", itemKey: `bank-${item.id}`,
      stepKey: "calc", indicator: "CALC.ADD", trackId: "CALC.ADD.D1", stepD: "D1", outcome: "correct", supportBefore: "none", ...over,
    }, cookie), undefined);
  return { s, p, prob, ss, post };
}
const obs = (childId: string) => get<{ initial_outcome: string; post_outcome: string; source: string }>(db, "SELECT initial_outcome, post_outcome, source FROM lrn_observations WHERE child_id = ? AND is_current = 1", childId);
const cnt = (sql: string, ...a: (string | number)[]) => get<{ n: number }>(db, sql, ...a)!.n;

// ---------------------------------------------------------------- R4-02
test("R4-02: xóa hồ sơ học tập xóa luôn dữ liệu chấm và chặn gửi lại payload cũ, cấp lại phiên vẫn bị từ chối", async () => {
  const { s, p, ss, post } = await lessonSetup();
  const att = media.appendEvent(db, p, ss.id, { type: "attempt", problemVersion: 1, detail: "ok", answer: "17", stepKey: "calc" });
  const payload = { clientActionId: "act_r4_02_old", eventSeq: att.seq, answer: "17" };
  assert.equal((await post(payload)).status, 201);
  assert.equal(cnt("SELECT COUNT(*) AS n FROM study_events WHERE session_id = ? AND graded_hash IS NOT NULL", ss.id), 1);

  advance();
  const parent = requirePrincipal(mkReq("GET", undefined, await s.parentCookie()), { role: "parent" });
  const req = c.createDeletionRequest(db, parent, s.childId, { scope: "learning_profile" });
  assert.equal((await c.processDeletion(db, req.id)).status, "done");
  assert.equal(cnt("SELECT COUNT(*) AS n FROM lrn_attempts WHERE child_id = ?", s.childId), 0);
  assert.equal(cnt("SELECT COUNT(*) AS n FROM study_events WHERE session_id = ? AND (graded_hash IS NOT NULL OR graded_outcome IS NOT NULL OR graded_step IS NOT NULL)", ss.id), 0, "dữ liệu chấm phải bị xóa");

  advance();
  const fresh = await childCookie(await s.parentCookie(), s.childId); // cấp lại phiên trẻ
  const r = await post(payload, fresh);
  assert.equal(r.status, 409, "payload trước thời điểm xóa không được ghi lại");
  assert.equal(await errOf(r), "evidence_revoked");
  assert.equal(cnt("SELECT COUNT(*) AS n FROM lrn_attempts WHERE child_id = ?", s.childId), 0);
  // quan sát hỗ trợ (không có sự kiện chấm) từ phiên cũ cũng không được tạo lại hồ sơ
  const r2 = await post({ source: "photo", itemKey: "photo-x" }, fresh);
  assert.equal(r2.status, 409);
  assert.equal(cnt("SELECT COUNT(*) AS n FROM lrn_observations WHERE child_id = ?", s.childId), 0);

  // bằng chứng MỚI sau thời điểm xóa (phiên mới) vẫn ghi được
  advance();
  const p2 = requirePrincipal(mkReq("GET", undefined, fresh), { role: "child" });
  const prob2 = media.confirmTextProblem(db, p2, { text: item.question, quantities: [{ role: "a", value: 13, unit: "" }, { role: "b", value: 4, unit: "" }], bankItemId: item.id });
  const ss2 = media.startStudySession(db, p2, prob2.problem_key);
  const att2 = media.appendEvent(db, p2, ss2.id, { type: "attempt", problemVersion: 1, detail: "ok", answer: "17", stepKey: "calc" });
  const ok = await eventsRoute.POST(mkReq("POST", { clientActionId: "act_r4_02_new", sessionId: ss2.id, problemVersionId: `${prob2.problem_key}:v1`, source: "bank", itemKey: `bank-${item.id}`, stepKey: "calc", indicator: "CALC.ADD", trackId: "CALC.ADD.D1", stepD: "D1", outcome: "correct", supportBefore: "none", eventSeq: att2.seq, answer: "17" }, fresh), undefined);
  assert.equal(ok.status, 201);
});

// ---------------------------------------------------------------- R4-03
test("R4-03: mất sự kiện attempt sai (không gửi sang learning) thì lần đúng sau không là đúng độc lập", async () => {
  const { s, p, ss, post } = await lessonSetup();
  media.appendEvent(db, p, ss.id, { type: "attempt", problemVersion: 1, detail: "wrong", answer: "99", stepKey: "calc" }); // seq 2: client không gửi
  const ok = media.appendEvent(db, p, ss.id, { type: "attempt", problemVersion: 1, detail: "ok", answer: "17", stepKey: "calc" }); // seq 3
  const r = await post({ eventSeq: ok.seq, answer: "17" });
  assert.equal(r.status, 201);
  const o = obs(s.childId)!;
  assert.equal(o.initial_outcome, "incorrect", "lần đầu thực tế là sai (đã ghi ở máy chủ)");
});

test("R4-03: gửi sai thứ tự (lần đúng trước, lần sai sau) vẫn xác định lần đầu theo seq phía máy chủ", async () => {
  const { s, p, ss, post } = await lessonSetup();
  const wrong = media.appendEvent(db, p, ss.id, { type: "attempt", problemVersion: 1, detail: "wrong", answer: "99", stepKey: "calc" });
  const right = media.appendEvent(db, p, ss.id, { type: "attempt", problemVersion: 1, detail: "ok", answer: "17", stepKey: "calc" });
  assert.equal((await post({ eventSeq: right.seq, answer: "17" })).status, 201);
  const late = await post({ eventSeq: wrong.seq, answer: "99", outcome: "incorrect" });
  assert.equal(late.status, 409, "lần sai đã được tính vào lịch sử khi gửi lần đúng; không ghi trùng");
  assert.equal(obs(s.childId)!.initial_outcome, "incorrect");
  assert.equal(cnt("SELECT COUNT(*) AS n FROM lrn_attempts WHERE child_id = ?", s.childId), 2);
});

test("R4-03: gửi đủ theo thứ tự vẫn đúng như cũ (sai rồi đúng: initial incorrect; đúng ngay: initial correct)", async () => {
  const a = await lessonSetup();
  const w = media.appendEvent(db, a.p, a.ss.id, { type: "attempt", problemVersion: 1, detail: "wrong", answer: "99", stepKey: "calc" });
  assert.equal((await a.post({ eventSeq: w.seq, answer: "99", outcome: "incorrect" })).status, 201);
  const r = media.appendEvent(db, a.p, a.ss.id, { type: "attempt", problemVersion: 1, detail: "ok", answer: "17", stepKey: "calc" });
  assert.equal((await a.post({ eventSeq: r.seq, answer: "17" })).status, 201);
  assert.equal(obs(a.s.childId)!.initial_outcome, "incorrect");
  const b = await lessonSetup();
  const r2 = media.appendEvent(db, b.p, b.ss.id, { type: "attempt", problemVersion: 1, detail: "ok", answer: "17", stepKey: "calc" });
  assert.equal((await b.post({ eventSeq: r2.seq, answer: "17" })).status, 201);
  assert.equal(obs(b.s.childId)!.initial_outcome, "correct");
});

// ---------------------------------------------------------------- R4-04
test("R4-04: cùng Idempotency-Key nhưng đổi đáp án hoặc bước thì 409; gửi lại y hệt trả seq cũ", async () => {
  const { p, ss } = await lessonSetup();
  const a = media.appendEvent(db, p, ss.id, { type: "attempt", problemVersion: 1, detail: "wrong", answer: "99", stepKey: "calc", idempotencyKey: "k-r4-04" });
  const same = media.appendEvent(db, p, ss.id, { type: "attempt", problemVersion: 1, detail: "wrong", answer: "99", stepKey: "calc", idempotencyKey: "k-r4-04" });
  assert.equal(same.seq, a.seq);
  assert.throws(() => media.appendEvent(db, p, ss.id, { type: "attempt", problemVersion: 1, detail: "wrong", answer: "17", stepKey: "calc", idempotencyKey: "k-r4-04" }), (e) => (e as { status?: number }).status === 409);
  assert.throws(() => media.appendEvent(db, p, ss.id, { type: "attempt", problemVersion: 1, detail: "wrong", answer: "99", stepKey: "plan", idempotencyKey: "k-r4-04" }), (e) => (e as { status?: number }).status === 409);
  assert.throws(() => media.appendEvent(db, p, ss.id, { type: "attempt", problemVersion: 1, detail: "wrong", idempotencyKey: "k-r4-04" }), (e) => (e as { status?: number }).status === 409, "bỏ đáp án cũng là nội dung khác");
  // sự kiện không kèm đáp án vẫn gửi lại được
  const h = media.appendEvent(db, p, ss.id, { type: "hint", problemVersion: 1, detail: "l1", idempotencyKey: "k-r4-04-h" });
  assert.equal(media.appendEvent(db, p, ss.id, { type: "hint", problemVersion: 1, detail: "l1", idempotencyKey: "k-r4-04-h" }).seq, h.seq);
});

// ---------------------------------------------------------------- R4-05
test("R4-05: dữ liệu chấm không lộ qua listEvents và nằm trong phạm vi xóa mục đích học tập", async () => {
  const { p, ss } = await lessonSetup();
  media.appendEvent(db, p, ss.id, { type: "attempt", problemVersion: 1, detail: "ok", answer: "17", stepKey: "calc", idempotencyKey: "k-r4-05" });
  const ev = JSON.stringify(media.listEvents(db, p, ss.id));
  assert.ok(!/graded|hash|17/.test(ev.replace(/"detail":"ok"/g, "")), ev);
  const row = get<Record<string, unknown>>(db, "SELECT * FROM study_events WHERE session_id = ? AND type = 'attempt'", ss.id)!;
  assert.ok(row.graded_hash && row.req_hash, "có dữ liệu chấm và dấu vân tay yêu cầu trước khi xóa");
  const { purgeChild } = await import("../server/learning/purge.ts");
  purgeChild(db, { childId: p.childId!, familyId: p.familyId });
  const after = get<Record<string, unknown>>(db, "SELECT * FROM study_events WHERE session_id = ? AND type = 'attempt'", ss.id)!;
  assert.equal(after.graded_hash, null); assert.equal(after.graded_outcome, null); assert.equal(after.graded_step, null); assert.equal(after.req_hash, null);
});

// ---------------------------------------------------------------- R4-06
test("R4-06: nâng cấp với đồng hồ lệch (job legacy có created_at sau thời điểm áp dụng 810) vẫn không sống", () => {
  const old = openDb(":memory:");
  migrate(old, loadMigrations().filter((m) => m.version <= 800));
  run(old, "INSERT INTO families (id, name, created_at) VALUES ('f1', 'Nhà', 1)");
  run(old, "INSERT INTO children (id, family_id, nickname, age, created_at, access_epoch) VALUES ('c1', 'f1', 'Bé', 9, 1, 4)");
  run(old, "INSERT INTO consents (child_id, purpose, granted, version, updated_at, updated_by) VALUES ('c1', 'photo', 1, 4, 1, 'x')");
  const future = Date.now() + 3 * 86_400_000; // đồng hồ lệch: job legacy ghi nhãn thời gian ở tương lai
  run(old, "INSERT INTO purpose_jobs (id, family_id, child_id, purpose, kind, status, access_epoch, created_at, updated_at) VALUES ('j_skew', 'f1', 'c1', 'photo', 'k', 'queued', 4, ?, ?)", future, future);
  migrate(old);
  assert.equal(c.isJobLive(old, "j_skew"), false, "không chứng minh được phiên bản đồng ý ban đầu");
  assert.equal(get<{ status: string }>(old, "SELECT status FROM purpose_jobs WHERE id = 'j_skew'")!.status, "cancelled");
  old.close();
});

test("R4-06: job tạo sau nâng cấp (mã mới) vẫn sống", async () => {
  const s = await fullSetup();
  const p = requirePrincipal(mkReq("GET", undefined, s.child), { role: "child" });
  assert.equal(c.isJobLive(db, c.enqueueJob(db, p, { purpose: "photo", kind: "k" })), true);
});
