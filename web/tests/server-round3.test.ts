// Vòng 3: sửa lỗi phía server theo docs/reports/danh-gia-codex-nguoi-a-vong3.md mục 3 (R3-02..R3-06).
// Mỗi test tái hiện lỗi trước khi sửa (đỏ), rồi giữ làm hồi quy (xanh).
import test from "node:test";
import assert from "node:assert/strict";
import { getDb, mkReq, ctx, fullSetup, requirePrincipal, newFamily, cookieOf } from "./helpers-a.ts";

const { all, get, run, openDb, migrate, loadMigrations } = await import("../server/db/index.ts");
const { setClock } = await import("../server/clock.ts");
const c = await import("../server/consent/service.ts");
const maint = await import("../server/maintenance.ts");
const db = getDb();
const status = (e: unknown) => (e as { status?: number }).status;

// ---------------------------------------------------------------- R3-02
test("R3-02: nâng cấp từ DB cũ, job ở epoch/phiên bản cũ bị hủy và isJobLive = false; job mới sau nâng cấp vẫn sống", () => {
  const old = openDb(":memory:");
  migrate(old, loadMigrations().filter((m) => m.version <= 800));
  run(old, "INSERT INTO families (id, name, created_at) VALUES ('f1', 'Nhà', 1)");
  run(old, "INSERT INTO children (id, family_id, nickname, age, created_at, access_epoch) VALUES ('c1', 'f1', 'Bé', 9, 1, 4)");
  run(old, "INSERT INTO consents (child_id, purpose, granted, version, updated_at, updated_by) VALUES ('c1', 'photo', 1, 4, 1, 'x')");
  // job tạo ở epoch 2 (trước khi thu hồi rồi cấp lại quyền ảnh lên version 4)
  run(old, "INSERT INTO purpose_jobs (id, family_id, child_id, purpose, kind, status, access_epoch, created_at, updated_at) VALUES ('j_old', 'f1', 'c1', 'photo', 'k', 'queued', 2, 5, 5)");
  migrate(old);
  assert.equal(c.isJobLive(old, "j_old"), false, "job cũ không chứng minh được phiên bản đồng ý ban đầu");
  assert.equal(get<{ status: string }>(old, "SELECT status FROM purpose_jobs WHERE id = 'j_old'")!.status, "cancelled");
  old.close();
});

test("R3-02: isJobLive coi purpose_version <= 0 là không sống dù đồng ý hiện hành khớp", async () => {
  const s = await fullSetup();
  const p = requirePrincipal(mkReq("GET", undefined, s.child), { role: "child" });
  const id = c.enqueueJob(db, p, { purpose: "photo", kind: "k" });
  assert.equal(c.isJobLive(db, id), true);
  run(db, "UPDATE purpose_jobs SET purpose_version = 0 WHERE id = ?", id);
  run(db, "UPDATE consents SET version = 0 WHERE child_id = ? AND purpose = 'photo'", s.childId);
  assert.equal(c.isJobLive(db, id), false);
});
void all; void setClock; void maint; void status; void ctx; void newFamily; void cookieOf;

// ---------------------------------------------------------------- R3-04 / R3-06
const media = await import("../server/media/service.ts");
const { bank } = await import("../lib/math.ts");
const eventsRoute = await import("../app/api/learning/events/route.ts");
const item = bank.find((b) => b.id === "1")!; // 13 + 4 = 17
async function lessonSetup() {
  const s = await fullSetup();
  const p = s.principal();
  const prob = media.confirmTextProblem(db, p, { text: item.question, quantities: [{ role: "a", value: 13, unit: "" }, { role: "b", value: 4, unit: "" }], bankItemId: item.id });
  const ss = media.startStudySession(db, p, prob.problem_key);
  let n = 0;
  const post = async (over: Record<string, unknown> = {}) =>
    eventsRoute.POST(mkReq("POST", {
      clientActionId: `act_r3_${Math.random().toString(36).slice(2)}_${++n}`, sessionId: ss.id, problemVersionId: `${prob.problem_key}:v1`, source: "bank", itemKey: `bank-${item.id}`,
      stepKey: "calc", indicator: "CALC.ADD", trackId: "CALC.ADD.D1", stepD: "D1", outcome: "correct", supportBefore: "none", ...over,
    }, s.child), undefined);
  return { s, p, prob, ss, post };
}

test("R3-04: attempt khai sai (answer 99) rồi gửi đáp án đúng (17) bị từ chối, không ghi thành đúng độc lập", async () => {
  const { s, p, ss, post } = await lessonSetup();
  const att = media.appendEvent(db, p, ss.id, { type: "attempt", problemVersion: 1, detail: "wrong", answer: "99", stepKey: "calc" });
  const r = await post({ eventSeq: att.seq, answer: "17" });
  assert.equal(r.status, 409);
  assert.equal(((await r.json()) as { error: { code: string } }).error.code, "attempt_answer_mismatch");
  assert.equal(get<{ n: number }>(db, "SELECT COUNT(*) AS n FROM lrn_observations WHERE child_id = ?", s.childId)!.n, 0);
  const ok = await post({ eventSeq: att.seq, answer: "99", outcome: "correct" });
  assert.equal(ok.status, 201);
  assert.equal(get<{ initial_outcome: string }>(db, "SELECT initial_outcome FROM lrn_observations WHERE child_id = ?", s.childId)!.initial_outcome, "incorrect");
});

test("R3-04: attempt tạo không kèm đáp án thì quan sát không vào mẫu chuẩn", async () => {
  const { s, p, ss, post } = await lessonSetup();
  const att = media.appendEvent(db, p, ss.id, { type: "attempt", problemVersion: 1, detail: "ok" });
  const r = await post({ eventSeq: att.seq, answer: "17" });
  assert.equal(((await r.json()) as { counts_toward_standard: boolean }).counts_toward_standard, false);
  // Docs/26 Vòng 2 (Astra P0.1): không có bản chấm của máy chủ thì lần thử là unscorable: không quan sát nào được ghi, không đóng cơ hội.
  assert.equal(get<{ n: number }>(db, "SELECT COUNT(*) AS n FROM lrn_observations WHERE child_id = ?", s.childId)!.n, 0);
});

test("R3-06: gửi lại nguyên payload sau khi xem lời giải trả kết quả cũ (200 replayed), không 409", async () => {
  const { p, ss, post } = await lessonSetup();
  const att = media.appendEvent(db, p, ss.id, { type: "attempt", problemVersion: 1, detail: "ok", answer: "17", stepKey: "calc" });
  const payload = { clientActionId: "act_r3_06_fixed", eventSeq: att.seq, answer: "17" };
  const r1 = await post(payload);
  assert.equal(r1.status, 201);
  const first = (await r1.json()) as { attempt_id: string };
  media.appendEvent(db, p, ss.id, { type: "solution_viewed", problemVersion: 1, detail: "l4" });
  const r2 = await post(payload);
  assert.equal(r2.status, 200);
  const again = (await r2.json()) as { attempt_id: string; replayed: boolean };
  assert.equal(again.replayed, true);
  assert.equal(again.attempt_id, first.attempt_id);
  // cùng mã lệnh nhưng payload bất biến khác vẫn là xung đột
  const r3 = await post({ ...payload, stepKey: "plan" });
  assert.equal(r3.status, 409);
});

// ---------------------------------------------------------------- R3-03
const auth = await import("../server/auth/service.ts");
test("R3-03: phiên phụ huynh bị thu hồi giữa lúc xác thực và lúc ghi thì không tạo hồ sơ trẻ, không thu hồi phiên trẻ", async () => {
  const s = await fullSetup();
  const p = requirePrincipal(mkReq("GET", undefined, await s.parentCookie()), { role: "parent" });
  auth.revokeParentSession(db, p.sessionId);
  const before = get<{ n: number }>(db, "SELECT COUNT(*) AS n FROM children WHERE family_id = ?", p.familyId)!.n;
  assert.throws(() => auth.createChild(db, p, { nickname: "Bé mới", age: 9 }), (e) => status(e) === 401);
  assert.equal(get<{ n: number }>(db, "SELECT COUNT(*) AS n FROM children WHERE family_id = ?", p.familyId)!.n, before);
  assert.throws(() => auth.revokeChildSessions(db, p.familyId, s.childId, "x", p), (e) => status(e) === 401);
});

// ---------------------------------------------------------------- R3-05
const ok0 = async () => ({ deleted: 0 });
const okRegistry = { media: ok0, context: ok0, journal: ok0, tasks: ok0, learning: ok0, provider: async () => ({ unconfirmed: true as const }) };
test("R3-05: yêu cầu xóa running attempts=5 đã stale được chuyển failed (list/maintenance) và thử lại được tới khi xong", async () => {
  const s = await fullSetup();
  const p = requirePrincipal(mkReq("GET", undefined, await s.parentCookie()), { role: "parent" });
  const req = c.createDeletionRequest(db, p, s.childId, { scope: "child_all" });
  run(db, "UPDATE deletion_requests SET status = 'running', attempts = ?, run_token = 'dead', updated_at = ? WHERE id = ?", c.MAX_ATTEMPTS, Date.now() - c.RUNNING_STALE_MS - 1000, req.id);
  const out = await maint.resumeDeletions(db, { registry: okRegistry });
  assert.equal(out.resumed, 0);
  assert.equal(get<{ status: string }>(db, "SELECT status FROM deletion_requests WHERE id = ?", req.id)!.status, "failed", "không còn kẹt ở running");
  const retried = await c.retryDeletion(db, p, req.id, okRegistry);
  assert.equal(retried.status, "done");
});

test("R3-05: phụ huynh xem danh sách thấy failed (có nút thử lại) mà không cần chờ maintenance", async () => {
  const s = await fullSetup();
  const p = requirePrincipal(mkReq("GET", undefined, await s.parentCookie()), { role: "parent" });
  const req = c.createDeletionRequest(db, p, s.childId, { scope: "child_all" });
  run(db, "UPDATE deletion_requests SET status = 'running', attempts = ?, updated_at = ? WHERE id = ?", c.MAX_ATTEMPTS, Date.now() - c.RUNNING_STALE_MS - 1000, req.id);
  assert.equal(c.listDeletionRequests(db, p).find((x) => x.id === req.id)!.status, "failed");
  // còn trong hạn stale thì vẫn là running (worker có thể còn sống)
  const s2 = await fullSetup();
  const p2 = requirePrincipal(mkReq("GET", undefined, await s2.parentCookie()), { role: "parent" });
  const r2 = c.createDeletionRequest(db, p2, s2.childId, { scope: "child_all" });
  run(db, "UPDATE deletion_requests SET status = 'running', attempts = ?, updated_at = ? WHERE id = ?", c.MAX_ATTEMPTS, Date.now(), r2.id);
  assert.equal(c.getDeletionRequest(db, p2, r2.id).status, "running");
});

// ---------------------------------------------------------------- R3-01 (lớp server)
const tasksRoute = await import("../app/api/tasks/route.ts");
const withHeader = (cookie: string, expect?: string) => new Request("http://x.test/api/tasks?date=2026-01-01", { headers: { cookie, ...(expect ? { "x-lac-expect": expect } : {}) } });
test("R3-01: header danh tính kỳ vọng không khớp principal thực (cookie đã đổi sang phụ huynh) bị 409 session_changed, không trả danh sách gia đình", async () => {
  const s = await fullSetup();
  const parent = await s.parentCookie();
  const pChild = s.principal();
  const expectChild = `child|${pChild.familyId}|${pChild.childId}|${pChild.expiresAt}`;
  // Cookie hiện là của phụ huynh (tab khác vừa đăng nhập) nhưng tab trẻ vẫn tin mình là trẻ.
  const r = await tasksRoute.GET(withHeader(parent, expectChild), undefined);
  assert.equal(r.status, 409);
  assert.equal(((await r.json()) as { error: { code: string } }).error.code, "session_changed");
  // Khớp thì đi tiếp; không có header (client cũ) vẫn dùng được.
  assert.equal((await tasksRoute.GET(withHeader(s.child, expectChild), undefined)).status, 200);
  assert.equal((await tasksRoute.GET(withHeader(s.child), undefined)).status, 200);
  // Khác trẻ hoặc khác epoch phiên cũng bị từ chối.
  assert.equal((await tasksRoute.GET(withHeader(s.child, `child|${pChild.familyId}|other-child|${pChild.expiresAt}`), undefined)).status, 409);
  assert.equal((await tasksRoute.GET(withHeader(s.child, `child|${pChild.familyId}|${pChild.childId}|${pChild.expiresAt + 1}`), undefined)).status, 409);
  assert.equal((await tasksRoute.GET(withHeader(s.child, "parent|x||1"), undefined)).status, 409);
  assert.equal((await tasksRoute.GET(withHeader(s.child, "rác"), undefined)).status, 409, "header hỏng cũng là không khớp");
});
