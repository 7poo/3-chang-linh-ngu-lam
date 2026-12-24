// Vòng 2: sửa lỗi phía server theo docs/reports/danh-gia-codex-nguoi-a-vong2.md mục 3 (N-01..N-12, trừ N-07/N-11 thuộc FE).
// Mỗi test tái hiện lỗi trước khi sửa (đỏ), rồi giữ làm hồi quy (xanh).
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { getDb, mkReq, ctx, fullSetup, childCookie, requirePrincipal, MEDIA_DIR, PNG } from "./helpers-a.ts";

const { all, get, run, openDb, migrate, loadMigrations } = await import("../server/db/index.ts");
const { setClock } = await import("../server/clock.ts");
const c = await import("../server/consent/service.ts");
const auth = await import("../server/auth/service.ts");
const media = await import("../server/media/service.ts");
const tasks = await import("../server/tasks/service.ts");
const learning = await import("../server/learning/service.ts");
const maint = await import("../server/maintenance.ts");
const { bank } = await import("../lib/math.ts");
const eventsRoute = await import("../app/api/learning/events/route.ts");

const db = getDb();
const parentP = async (s: { parentCookie: () => Promise<string> }) => requirePrincipal(mkReq("GET", undefined, await s.parentCookie()), { role: "parent" });
const status = (e: unknown) => (e as { status?: number }).status;
const ok0 = async () => ({ deleted: 0 });
const okRegistry = { media: ok0, context: ok0, journal: ok0, tasks: ok0, learning: ok0, provider: async () => ({ unconfirmed: true as const }) };

// ---------------------------------------------------------------- N-01
test("N-01: nâng cấp từ DB ở migration 500 khôi phục trạng thái xóa từ lịch sử deletion_requests", () => {
  const old = openDb(":memory:");
  migrate(old, loadMigrations().filter((m) => m.version <= 500));
  run(old, "INSERT INTO families (id, name, created_at) VALUES ('f1', 'Nhà', 1)");
  for (const id of ["c_done", "c_partial", "c_live"]) {
    run(old, "INSERT INTO children (id, family_id, nickname, age, created_at) VALUES (?, 'f1', 'Bé cũ', 9, 1)", id);
    for (const p of ["guidance", "photo", "learning_profile"]) run(old, "INSERT INTO consents (child_id, purpose, granted, version, updated_at, updated_by) VALUES (?, ?, 1, 1, 1, 'x')", id, p);
    run(old, "INSERT INTO child_sessions (id, child_id, family_id, created_by, purposes, access_epoch, created_at, expires_at) VALUES (?, ?, 'f1', 'x', '[]', 1, 1, 9999999999999)", "s_" + id, id);
  }
  run(old, "INSERT INTO deletion_requests (id, family_id, child_id, scope, status, requested_by, created_at, updated_at, completed_at) VALUES ('r1', 'f1', 'c_done', 'child_all', 'done', 'x', 10, 20, 20)");
  run(old, "INSERT INTO deletion_requests (id, family_id, child_id, scope, status, requested_by, created_at, updated_at) VALUES ('r2', 'f1', 'c_partial', 'child_all', 'partial', 'x', 10, 20)");
  run(old, "INSERT INTO deletion_requests (id, family_id, child_id, scope, status, requested_by, created_at, updated_at) VALUES ('r3', 'f1', 'c_live', 'media', 'pending', 'x', 10, 20)");
  const applied = migrate(old);
  assert.ok(applied.length >= 1);
  assert.deepEqual(auth.listChildren(old, "f1").map((x) => x.id), ["c_live"], "chỉ trẻ không có yêu cầu child_all còn hiện");
  const done = get<{ nickname: string; deleting_at: number | null; deleted_at: number | null }>(old, "SELECT nickname, deleting_at, deleted_at FROM children WHERE id = 'c_done'")!;
  assert.ok(done.deleting_at && done.deleted_at);
  assert.notEqual(done.nickname, "Bé cũ");
  assert.equal(get<{ n: number }>(old, "SELECT COUNT(*) AS n FROM consents WHERE child_id = 'c_done' AND granted = 1")!.n, 0);
  assert.equal(get<{ n: number }>(old, "SELECT COUNT(*) AS n FROM child_sessions WHERE child_id = 'c_done' AND revoked_at IS NULL")!.n, 0);
  const part = get<{ deleting_at: number | null; deleted_at: number | null }>(old, "SELECT deleting_at, deleted_at FROM children WHERE id = 'c_partial'")!;
  assert.ok(part.deleting_at);
  assert.equal(part.deleted_at, null, "đang xử lý dở: chặn nhưng chưa coi là xong");
  assert.equal(get<{ n: number }>(old, "SELECT COUNT(*) AS n FROM child_sessions WHERE child_id = 'c_partial' AND revoked_at IS NULL")!.n, 0);
  assert.equal(get<{ n: number }>(old, "SELECT COUNT(*) AS n FROM child_sessions WHERE child_id = 'c_live' AND revoked_at IS NULL")!.n, 1);
  old.close();
});

// ---------------------------------------------------------------- N-02
test("N-02: phiên phụ huynh đã thu hồi không tạo yêu cầu xóa, đổi đồng ý, cấp phiên trẻ, sửa hồ sơ hay thử lại xóa", async () => {
  const s = await fullSetup();
  const p = await parentP(s);
  auth.revokeParentSession(db, p.sessionId);
  assert.throws(() => c.createDeletionRequest(db, p, s.childId, { scope: "child_all" }), (e) => status(e) === 401);
  assert.equal(get(db, "SELECT 1 AS x FROM deletion_requests WHERE child_id = ?", s.childId), undefined, "không có yêu cầu nào được ghi");
  assert.equal(get<{ d: number | null }>(db, "SELECT deleting_at AS d FROM children WHERE id = ?", s.childId)!.d, null);
  assert.throws(() => c.updateConsent(db, p, s.childId, { purpose: "photo", status: "revoked", policyVersion: "p1" }), (e) => status(e) === 401);
  assert.throws(() => auth.setConsent(db, p, s.childId, "photo", false), (e) => status(e) === 401);
  assert.throws(() => auth.issueChildSession(db, p, s.childId, {}), (e) => status(e) === 401);
  assert.throws(() => auth.updateChild(db, p, s.childId, { nickname: "Khác" }), (e) => status(e) === 401);
  assert.equal(get<{ g: number }>(db, "SELECT granted AS g FROM consents WHERE child_id = ? AND purpose = 'photo'", s.childId)!.g, 1);
  await assert.rejects(() => c.retryDeletion(db, p, "does-not-matter"), (e) => status(e) === 401);
});

// ---------------------------------------------------------------- N-03
async function taskSetup() {
  const s = await fullSetup();
  const p = await parentP(s);
  const t = tasks.createTask(db, p, "key_" + Math.random().toString(36).slice(2) + "_aaaa", { childId: s.childId, title: "Đọc sách", kind: "hoc", dueDate: "2026-12-22", steps: ["Mở sách", "Đọc"], assign: true });
  return { s, p, taskId: t.task.id };
}
for (const mode of ["pending", "partial"] as const) {
  test(`N-03: trẻ đang xóa (${mode}) không còn đọc được task qua danh sách gia đình hay theo id`, async () => {
    const { s, p, taskId } = await taskSetup();
    const req = c.createDeletionRequest(db, p, s.childId, { scope: "child_all" });
    if (mode === "partial") {
      const r = await c.processDeletion(db, req.id, { ...okRegistry, tasks: async () => { throw new Error("boom"); } });
      assert.equal(r.status, "partial");
    }
    assert.equal(tasks.listTasks(db, p, { date: "2026-12-22" }).filter((x) => x.child_id === s.childId).length, 0, "danh sách theo gia đình");
    assert.equal(tasks.listTasks(db, p, { from: "2026-12-01", to: "2026-12-31" }).filter((x) => x.child_id === s.childId).length, 0, "danh sách theo khoảng");
    assert.throws(() => tasks.getTask(db, p, taskId), (e) => status(e) === 404, "đọc theo id");
    assert.throws(() => tasks.addFeedback(db, p, taskId, "fb_key_000001", "Nhắn"), (e) => status(e) === 404);
    assert.throws(() => tasks.performAction(db, p, taskId, { action: "cancel", expectedVersion: 2, clientActionId: "act_key_000001" }), (e) => status(e) === 404);
  });
}

test("N-03: hồ sơ học, tóm tắt và quan sát của trẻ đang xóa cũng bị chặn với phụ huynh", async () => {
  const s = await fullSetup();
  const p = await parentP(s);
  const cp = s.principal();
  const prob = media.confirmTextProblem(db, cp, { text: "Đề 1 + 2", quantities: [{ role: "a", value: 1, unit: "" }] });
  const ss = media.startStudySession(db, cp, prob.problem_key);
  const rec = learning.recordObservation(db, cp, { clientActionId: "act_n3_0001", sessionId: ss.id, problemVersionId: `${prob.problem_key}:v1`, source: "text", itemKey: "t1", stepKey: "calc", indicator: "CALC.ADD", trackId: "CALC.ADD.D1", outcome: "correct", supportBefore: "none" });
  c.createDeletionRequest(db, p, s.childId, { scope: "child_all" });
  assert.throws(() => learning.traceObservation(db, p, rec.observationId!), (e) => status(e) === 404);
  assert.throws(() => learning.disputeObservation(db, p, rec.observationId!, { reasonCode: "wrong", clientActionId: "disp_n3_001" }), (e) => status(e) === 404);
});

// ---------------------------------------------------------------- N-04
test("N-04: job tạo muộn bằng principal cũ không sống lại sau khi cấp lại quyền; job mục đích khác vẫn giữ", async () => {
  const s = await fullSetup();
  const p = await parentP(s);
  const cp = s.principal();
  const keep = c.enqueueJob(db, cp, { purpose: "guidance", kind: "hint" });
  c.updateConsent(db, p, s.childId, { purpose: "photo", status: "revoked", policyVersion: "p1" });
  let stale: string | null = null;
  try { stale = c.enqueueJob(db, cp, { purpose: "photo", kind: "extract" }); } catch { /* từ chối ngay khi enqueue cũng được */ }
  c.updateConsent(db, p, s.childId, { purpose: "photo", status: "granted", policyVersion: "p2" });
  assert.equal(stale !== null && c.isJobLive(db, stale), false, "job của phiên cũ không sống lại");
  assert.equal(c.isJobLive(db, keep), true, "job mục đích khác không bị ảnh hưởng");
  // job hợp lệ tạo bằng phiên mới sau cấp lại quyền thì sống
  const cp2 = requirePrincipal(mkReq("GET", undefined, await childCookie(await s.parentCookie(), s.childId)), { role: "child" });
  assert.equal(c.isJobLive(db, c.enqueueJob(db, cp2, { purpose: "photo", kind: "extract" })), true);
  // job đã tạo hợp lệ rồi thu hồi + cấp lại: không sống lại
  const j = c.enqueueJob(db, cp2, { purpose: "photo", kind: "extract" });
  const p3 = await parentP(s);
  c.updateConsent(db, p3, s.childId, { purpose: "photo", status: "revoked", policyVersion: "p3" });
  c.updateConsent(db, p3, s.childId, { purpose: "photo", status: "granted", policyVersion: "p4" });
  assert.equal(c.isJobLive(db, j), false);
});

// ---------------------------------------------------------------- N-05
const item = bank.find((b) => b.id === "1")!; // 13 + 4 = 17
async function lessonSetup(withBank = true) {
  const s = await fullSetup();
  const p = s.principal();
  const prob = media.confirmTextProblem(db, p, { text: item.question, quantities: [{ role: "a", value: 13, unit: "" }, { role: "b", value: 4, unit: "" }], ...(withBank ? { bankItemId: item.id } : {}) });
  const ss = media.startStudySession(db, p, prob.problem_key);
  let n = 0;
  const post = async (over: Record<string, unknown> = {}) =>
    eventsRoute.POST(mkReq("POST", {
      clientActionId: `act_${Math.random().toString(36).slice(2)}_${++n}`, sessionId: ss.id, problemVersionId: `${prob.problem_key}:v1`, source: "bank", itemKey: `bank-${item.id}`,
      stepKey: "calc", indicator: "CALC.ADD", trackId: "CALC.ADD.D1", stepD: "D1", outcome: "correct", supportBefore: "none", ...over,
    }, s.child), undefined);
  return { s, p, prob, ss, post };
}

test("N-05: một lần thử chỉ được chấm một lần; gửi lại đáp án khác cho cùng sự kiện thử bị từ chối", async () => {
  const { s, p, ss, post } = await lessonSetup();
  const att = media.appendEvent(db, p, ss.id, { type: "attempt", problemVersion: 1, detail: "wrong", answer: "99", stepKey: "calc" });
  const r1 = await post({ eventSeq: att.seq, answer: "99" });
  assert.equal(r1.status, 201);
  media.appendEvent(db, p, ss.id, { type: "solution_viewed", problemVersion: 1, detail: "l4" });
  const r2 = await post({ eventSeq: att.seq, answer: "17" });
  assert.equal(r2.status, 409, "câu trả lời mới không được gắn vào lần thử đã chấm");
  const obs = all<{ initial_outcome: string }>(db, "SELECT initial_outcome FROM lrn_observations WHERE child_id = ? AND is_current = 1", s.childId);
  assert.deepEqual(obs.map((o) => o.initial_outcome), ["incorrect"]);
});

test("N-05: đáp án gửi sau khi đã xem lời giải/gợi ý không được tính là lần đầu độc lập", async () => {
  const { s, p, ss, post } = await lessonSetup();
  const att = media.appendEvent(db, p, ss.id, { type: "attempt", problemVersion: 1, detail: "ok", answer: "17", stepKey: "calc" });
  media.appendEvent(db, p, ss.id, { type: "solution_viewed", problemVersion: 1, detail: "l4" });
  const r = await post({ eventSeq: att.seq, answer: "17" });
  assert.equal(r.status, 201);
  const o = get<{ initial_outcome: string; support_level: string }>(db, "SELECT initial_outcome, support_level FROM lrn_observations WHERE child_id = ?", s.childId)!;
  assert.notEqual(o.initial_outcome, "correct", "không phải first-try");
  assert.equal(o.support_level, "explained_solution");
});

test("N-05: bài gõ tay trùng nội dung kho nhưng không do server cấp nguồn thì không vào mẫu chuẩn dù khai bank-", async () => {
  const { s, p, ss, post } = await lessonSetup(false);
  const att = media.appendEvent(db, p, ss.id, { type: "attempt", problemVersion: 1, detail: "ok" });
  const r = await post({ eventSeq: att.seq, answer: "17" });
  assert.equal(((await r.json()) as { counts_toward_standard: boolean }).counts_toward_standard, false);
  // Docs/26 Vòng 2 (Astra P0.1): không có bản chấm của máy chủ thì lần thử là unscorable: không quan sát nào được ghi, không đóng cơ hội.
  assert.equal(get<{ n: number }>(db, "SELECT COUNT(*) AS n FROM lrn_observations WHERE child_id = ?", s.childId)!.n, 0);
});

test("N-05: bank_item_id do server cấp chỉ nhận mã có trong kho và dùng đề chuẩn của kho", async () => {
  const s = await fullSetup();
  const p = s.principal();
  assert.throws(() => media.confirmTextProblem(db, p, { text: "x", quantities: [], bankItemId: "khong-co" }), (e) => status(e) === 422);
  const prob = media.confirmTextProblem(db, p, { text: "Đề do trẻ tự sửa", quantities: [], bankItemId: item.id });
  assert.equal(prob.text, item.question, "đề lấy từ kho chứ không từ nội dung client");
});

// ---------------------------------------------------------------- N-06
test("N-06: liệt kê yêu cầu xóa của gia đình độc lập danh sách trẻ (cả trẻ đang xóa)", async () => {
  const s = await fullSetup();
  const p = await parentP(s);
  const req = c.createDeletionRequest(db, p, s.childId, { scope: "child_all" });
  await c.processDeletion(db, req.id, { ...okRegistry, tasks: async () => { throw new Error("boom"); } });
  assert.equal(auth.listChildren(db, p.familyId).some((x) => x.id === s.childId), false);
  const list = c.listDeletionRequests(db, p);
  const mine = list.find((x) => x.id === req.id)!;
  assert.ok(mine, "yêu cầu dang dở phải còn trong danh sách");
  assert.equal(mine.status, "partial");
  assert.equal(mine.child_id, s.childId);
  assert.ok(mine.steps.some((x) => x.status === "failed"));
  // gia đình khác không thấy
  const other = await fullSetup();
  assert.equal(c.listDeletionRequests(db, await parentP(other)).some((x) => x.id === req.id), false);
  // route
  const route = await import("../app/api/consent/deletion-requests/route.ts");
  const res = await route.GET(mkReq("GET", undefined, await s.parentCookie()), undefined);
  assert.equal(res.status, 200);
  assert.ok(((await res.json()) as { requests: { id: string }[] }).requests.some((x) => x.id === req.id));
  assert.equal((await route.GET(mkReq("GET", undefined, s.child), undefined)).status, 401);
});

test("N-06: maintenance tự tiếp tục yêu cầu pending/partial dang dở, có giới hạn số lần thử", async () => {
  const s = await fullSetup();
  const p = await parentP(s);
  const stuck = c.createDeletionRequest(db, p, s.childId, { scope: "child_all" }); // phản hồi bị mất: chưa ai xử lý
  const s2 = await fullSetup();
  const p2 = await parentP(s2);
  const r2 = c.createDeletionRequest(db, p2, s2.childId, { scope: "child_all" });
  run(db, "UPDATE deletion_requests SET status = 'failed', attempts = ? WHERE id = ?", c.MAX_ATTEMPTS, r2.id);
  setClock(() => Date.now() + 10 * 60_000);
  try {
    const out = await maint.resumeDeletions(db);
    assert.ok(out.resumed >= 1);
  } finally { setClock(); }
  assert.equal(c.getDeletionRequest(db, p, stuck.id).status, "done");
  assert.equal(c.getDeletionRequest(db, p2, r2.id).status, "failed", "đã hết số lần thử thì không tự chạy lại");
  // yêu cầu vừa tạo (còn trong thời gian ân hạn) không bị giành lấy
  const s3 = await fullSetup();
  const p3 = await parentP(s3);
  const fresh = c.createDeletionRequest(db, p3, s3.childId, { scope: "child_all" });
  await maint.resumeDeletions(db);
  assert.equal(c.getDeletionRequest(db, p3, fresh.id).status, "pending");
});

// ---------------------------------------------------------------- N-08
test("N-08: hai kết nối cùng khởi động không cùng chạy một migration (danh sách đã áp dụng đọc trong giao dịch có khóa)", () => {
  const dir = join(MEDIA_DIR, "mig");
  mkdirSync(dir, { recursive: true });
  const path = join(dir, "race.sqlite");
  const a = openDb(path), b = openDb(path);
  b.exec("PRAGMA busy_timeout = 0");
  let fired = false;
  const m1 = { version: 1, name: "001_t.sql", sql: "CREATE TABLE race_t (x INTEGER);", checksum: "c1" };
  // Khi A bắt đầu duyệt migration, kết nối B xen vào chạy cùng danh sách.
  const racing = { ...m1 };
  Object.defineProperty(racing, "version", { get() { if (!fired) { fired = true; try { migrate(b, [m1]); } catch { /* B bị khóa: đúng */ } } return 1; } });
  assert.doesNotThrow(() => migrate(a, [racing as typeof m1]));
  assert.equal(get<{ n: number }>(a, "SELECT COUNT(*) AS n FROM schema_migrations")!.n, 1);
  a.close(); b.close();
});

// ---------------------------------------------------------------- N-09
test("N-09: lỗi xóa tệp ở sweep media không làm bỏ sweep learning và không chặn các ảnh quá hạn khác", async () => {
  const s = await fullSetup();
  const cp = s.principal();
  const t = Date.now();
  const bad = "00000000-0000-4000-8000-00000000aaaa", good = "00000000-0000-4000-8000-00000000bbbb";
  mkdirSync(join(MEDIA_DIR, bad)); // unlink trên thư mục => lỗi khác ENOENT
  const { writeMedia } = await import("../server/media/store.ts");
  writeMedia(good, PNG());
  for (const [id, f] of [["u_bad", bad], ["u_good", good]]) {
    run(db, "INSERT INTO uploads (id, family_id, child_id, session_id, access_epoch, status, declared_mime, size_bytes, file_name, created_at, expires_at) VALUES (?, ?, ?, 'x', 1, 'quarantined', 'image/png', 5, ?, ?, ?)", id, cp.familyId, s.childId, f, t - 1000, t - 1);
  }
  const prob = media.confirmTextProblem(db, cp, { text: "Đề N9", quantities: [{ role: "a", value: 1, unit: "" }] });
  const ss = media.startStudySession(db, cp, prob.problem_key);
  learning.recordObservation(db, cp, { clientActionId: "act_n9_0001", sessionId: ss.id, problemVersionId: `${prob.problem_key}:v1`, source: "text", itemKey: "n9", stepKey: "calc", indicator: "CALC.ADD", trackId: "CALC.ADD.D1", outcome: "correct", supportBefore: "none" });
  run(db, "UPDATE lrn_problem_versions SET expires_at = ? WHERE child_id = ?", t - 1, s.childId);
  run(db, "UPDATE lrn_observations SET expires_at = ? WHERE child_id = ?", t - 1, s.childId);
  let out: ReturnType<typeof maint.runMaintenance> | undefined;
  try { assert.doesNotThrow(() => { out = maint.runMaintenance(db); }); } finally { rmSync(join(MEDIA_DIR, bad), { recursive: true, force: true }); }
  assert.equal(get<{ n: number }>(db, "SELECT COUNT(*) AS n FROM lrn_observations WHERE child_id = ?", s.childId)!.n, 0, "sweep learning vẫn chạy");
  assert.equal(existsSync(join(MEDIA_DIR, good)), false, "ảnh quá hạn khác vẫn được xóa");
  assert.ok(out && out.errors.length >= 1, "lỗi được ghi nhận thay vì nuốt");
  assert.ok(maint.MAINTENANCE_INTERVAL_MS <= 120_000, "chu kỳ quét ngắn để tệp không sống lâu sau hạn");
  // dọn rác của test
  run(db, "DELETE FROM uploads WHERE id IN ('u_bad','u_good')");
  assert.ok(readdirSync(MEDIA_DIR).length >= 0);
});

// ---------------------------------------------------------------- N-10
test("N-10: nhánh từ chối upload không ghi đè upload đã được tiến trình khác nhận hợp lệ", async () => {
  const s = await fullSetup();
  const cp = s.principal();
  const bytes = PNG();
  const up = media.createUpload(db, cp, { contentType: "image/png", sizeBytes: bytes.length });
  const racing = new Uint8Array(bytes.length + 1);
  let fired = false;
  Object.defineProperty(racing, "byteLength", { get() { if (!fired) { fired = true; media.storeContent(db, cp, up.id, bytes); } return bytes.length + 1; } });
  assert.throws(() => media.storeContent(db, cp, up.id, racing));
  const row = get<{ status: string; file_name: string | null }>(db, "SELECT status, file_name FROM uploads WHERE id = ?", up.id)!;
  assert.equal(row.status, "quarantined", "upload hợp lệ không bị ghi đè thành rejected");
  assert.ok(row.file_name);
});

// ---------------------------------------------------------------- N-12
test("N-12: worker xóa cũ bị vượt mặt không ghi đè trạng thái do worker mới hoàn tất", async () => {
  const s = await fullSetup();
  const p = await parentP(s);
  const req = c.createDeletionRequest(db, p, s.childId, { scope: "child_all" });
  let release!: () => void;
  const gate = new Promise<void>((r) => { release = r; });
  const slow = c.processDeletion(db, req.id, { ...okRegistry, tasks: async () => { await gate; throw new Error("stale worker fails"); } });
  await new Promise((r) => setImmediate(r)); // A đã nhận lượt và đang kẹt ở bước tasks
  setClock(() => Date.now() + c.RUNNING_STALE_MS + 60_000);
  let done;
  try { done = await c.processDeletion(db, req.id, okRegistry); } finally { setClock(); }
  assert.equal(done.status, "done");
  release();
  await slow;
  const r = c.getDeletionRequest(db, p, req.id);
  assert.equal(r.status, "done", "worker cũ không được ghi đè");
  assert.ok(r.steps.every((x) => x.status === "done" || x.status === "unconfirmed"));
  assert.ok(get<{ d: number | null }>(db, "SELECT deleted_at AS d FROM children WHERE id = ?", s.childId)!.d);
});
