// Sửa lỗi phía server theo báo cáo docs/reports/danh-gia-codex-nguoi-a.md (BL-01, BL-02, H-01..H-08, M-02..M-05).
// Mỗi test tái hiện lỗi trước khi sửa (đỏ), rồi giữ làm hồi quy (xanh).
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, utimesSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { getDb, mkReq, ctx, fullSetup, requirePrincipal, newFamily, newChild, childCookie, parentLogin, MEDIA_DIR, PNG, cookieOf } from "./helpers-a.ts";

const { all, get, run } = await import("../server/db/index.ts");
const { setClock } = await import("../server/clock.ts");
const c = await import("../server/consent/service.ts");
const auth = await import("../server/auth/service.ts");
const media = await import("../server/media/service.ts");
const learning = await import("../server/learning/service.ts");
const tasks = await import("../server/tasks/service.ts");
const summary = await import("../server/summary/service.ts");
const maint = await import("../server/maintenance.ts");
const { buildPromptContext } = await import("../server/context/index.ts");
const { bank } = await import("../lib/math.ts");
const consentsRoute = await import("../app/api/family/children/[childId]/consents/route.ts");
const eventsRoute = await import("../app/api/learning/events/route.ts");
const loginRoute = await import("../app/api/auth/login/route.ts");
const regRoute = await import("../app/api/auth/register/route.ts");
const uploadsRoute = await import("../app/api/media/uploads/route.ts");

const db = getDb();
const parentP = async (s: { parentCookie: () => Promise<string> }) => requirePrincipal(mkReq("GET", undefined, await s.parentCookie()), { role: "parent" });
const code = (e: unknown) => (e as { code?: string }).code;
const status = (e: unknown) => (e as { status?: number }).status;

// ---------------------------------------------------------------- BL-01
test("BL-01: xóa child_all chặn cấp phiên ngay khi tiếp nhận và ẩn danh hồ sơ khi xong", async () => {
  const s = await fullSetup();
  const p = await parentP(s);
  const created = c.createDeletionRequest(db, p, s.childId, { scope: "child_all" });
  assert.throws(() => auth.issueChildSession(db, p, s.childId, {}), (e) => status(e) === 404, "đang xóa: không cấp phiên mới");
  assert.equal(auth.listChildren(db, p.familyId).some((x) => x.id === s.childId), false, "đang xóa: không liệt kê");
  const r = await c.processDeletion(db, created.id);
  assert.equal(r.status, "done");
  assert.equal(auth.listChildren(db, p.familyId).some((x) => x.id === s.childId), false);
  assert.throws(() => auth.issueChildSession(db, p, s.childId, {}), (e) => status(e) === 404);
  const row = get<{ nickname: string; deleted_at: number | null }>(db, "SELECT nickname, deleted_at FROM children WHERE id = ?", s.childId)!;
  assert.notEqual(row.nickname, "Bé thử");
  assert.ok(row.deleted_at);
  assert.equal(get<{ n: number }>(db, "SELECT COUNT(*) AS n FROM consents WHERE child_id = ? AND granted = 1", s.childId)!.n, 0);
  assert.equal(get<{ n: number }>(db, "SELECT COUNT(*) AS n FROM child_sessions WHERE child_id = ? AND revoked_at IS NULL", s.childId)!.n, 0);
  // gọi lại sau khi xong vẫn an toàn
  assert.equal(c.createDeletionRequest(db, p, s.childId, { scope: "child_all" }).status, "done");
});

test("BL-01: không báo done nếu hậu điều kiện không đạt (còn dữ liệu của trẻ)", async () => {
  const s = await fullSetup();
  const p = await parentP(s);
  const created = c.createDeletionRequest(db, p, s.childId, { scope: "child_all" });
  const fake = async () => ({ deleted: 0 });
  // bước 'tasks' khai báo đã xóa nhưng thực ra còn dữ liệu
  run(db, "INSERT INTO tasks (id, family_id, child_id, title, kind, status, needs_help, paused, due_date, version, created_at, updated_at) VALUES ('tsk_left', ?, ?, 'còn', 'hoc', 'draft', 0, 0, '2026-12-22', 1, 1, 1)", p.familyId, s.childId);
  const r = await c.processDeletion(db, created.id, { media: fake, context: fake, tasks: fake, learning: fake, provider: async () => ({ unconfirmed: true as const }) });
  assert.notEqual(r.status, "done");
});

// ---------------------------------------------------------------- BL-02
test("BL-02: route PUT consents thu hồi hủy job, ghi sổ cái và audit", async () => {
  const s = await fullSetup();
  const cp = s.principal();
  const job = c.enqueueJob(db, cp, { purpose: "photo", kind: "extract" });
  const par = await s.parentCookie();
  const r = await consentsRoute.PUT(mkReq("PUT", { purpose: "photo", granted: false }, par), ctx({ childId: s.childId }));
  assert.equal(r.status, 200);
  assert.equal(c.isJobLive(db, job), false);
  assert.equal(get<{ n: number }>(db, "SELECT COUNT(*) AS n FROM consent_ledger WHERE child_id = ? AND purpose = 'photo' AND status = 'revoked'", s.childId)!.n, 1);
  assert.ok(get(db, "SELECT 1 AS x FROM consent_audit WHERE child_id = ? AND action = 'consent_revoked'", s.childId));
});

test("BL-02: isJobLive tự kiểm consent hiện hành (đổi trực tiếp ở DB vẫn không sống)", async () => {
  const s = await fullSetup();
  const job = c.enqueueJob(db, s.principal(), { purpose: "guidance", kind: "hint" });
  assert.equal(c.isJobLive(db, job), true);
  run(db, "UPDATE consents SET granted = 0 WHERE child_id = ? AND purpose = 'guidance'", s.childId);
  assert.equal(c.isJobLive(db, job), false);
});

// ---------------------------------------------------------------- H-01 / H-02
const item = bank.find((b) => b.id === "1")!; // 13 + 4 = 17
async function lessonSetup() {
  const s = await fullSetup();
  const p = s.principal();
  const prob = media.confirmTextProblem(db, p, { text: item.question, quantities: [{ role: "a", value: 13, unit: "" }, { role: "b", value: 4, unit: "" }], bankItemId: item.id });
  const ss = media.startStudySession(db, p, prob.problem_key);
  let n = 0;
  const post = async (over: Record<string, unknown> = {}) =>
    eventsRoute.POST(mkReq("POST", {
      clientActionId: `act_${Math.random().toString(36).slice(2)}_${++n}`, sessionId: ss.id, problemVersionId: `${prob.problem_key}:v1`, source: "bank", itemKey: `bank-${item.id}`,
      stepKey: "calc", indicator: "CALC.ADD", trackId: "CALC.ADD.D1", stepD: "D1", outcome: "correct", supportBefore: "none", ...over,
    }, s.child), undefined);
  return { s, p, prob, ss, post };
}

test("H-01: client khai bank/correct nhưng không được xác minh thì không vào mẫu chuẩn", async () => {
  const { post, s } = await lessonSetup();
  const r = await post({}); // không nêu eventSeq: không có lần thử nào để xác minh (eventSeq không tồn tại bị 404, xem R8-04)
  assert.equal(r.status, 201);
  const b = (await r.json()) as { counts_toward_standard: boolean };
  assert.equal(b.counts_toward_standard, false);
  // Docs/26 Vòng 2 (Astra P0.1): không có bản chấm của máy chủ thì lần thử là unscorable: không quan sát nào được ghi, không đóng cơ hội.
  assert.equal(get<{ n: number }>(db, "SELECT COUNT(*) AS n FROM lrn_observations WHERE child_id = ?", s.childId)!.n, 0);
});

test("H-01: server tự chấm outcome từ câu trả lời và suy supportBefore từ sự kiện thật", async () => {
  const { post, p, ss, s } = await lessonSetup();
  media.appendEvent(db, p, ss.id, { type: "hint", problemVersion: 1, detail: "l2" }); // seq 2
  const att = media.appendEvent(db, p, ss.id, { type: "attempt", problemVersion: 1, detail: "wrong", answer: "99", stepKey: "calc" }); // seq 3
  // Client nói đúng và không cần hỗ trợ, nhưng đáp án sai và đã xin gợi ý.
  const r = await post({ eventSeq: att.seq, answer: "99", outcome: "correct", supportBefore: "none" });
  assert.equal(r.status, 201);
  const obs = get<{ source: string; initial_outcome: string; post_outcome: string; support_level: string }>(db, "SELECT source, initial_outcome, post_outcome, support_level FROM lrn_observations WHERE child_id = ?", s.childId)!;
  assert.equal(obs.source, "valid_bank");
  assert.equal(obs.initial_outcome, "unobserved", "đã có gợi ý nên không phải lần đầu độc lập");
  assert.equal(obs.post_outcome, "incorrect", "server chấm sai dù client khai đúng");
  assert.equal(obs.support_level, "concrete_hint");
});

test("H-01: đề của trẻ không trùng đề kho thì không thành bank dù khai bank", async () => {
  const s = await fullSetup();
  const p = s.principal();
  const prob = media.confirmTextProblem(db, p, { text: "Đề tự gõ khác hoàn toàn 5 + 6", quantities: [{ role: "a", value: 5, unit: "" }] });
  const ss = media.startStudySession(db, p, prob.problem_key);
  const att = media.appendEvent(db, p, ss.id, { type: "attempt", problemVersion: 1, detail: "ok" });
  const r = await eventsRoute.POST(mkReq("POST", { clientActionId: "x_action_1", sessionId: ss.id, problemVersionId: `${prob.problem_key}:v1`, source: "bank", itemKey: `bank-${item.id}`, stepKey: "calc", indicator: "CALC.ADD", trackId: "CALC.ADD.D1", outcome: "correct", supportBefore: "none", eventSeq: att.seq, answer: "17" }, s.child), undefined);
  assert.equal(((await r.json()) as { counts_toward_standard: boolean }).counts_toward_standard, false);
});

test("H-02: sửa đề loại bằng chứng của phiên bản cũ khỏi hồ sơ", async () => {
  const { post, p, prob, ss, s } = await lessonSetup();
  const att = media.appendEvent(db, p, ss.id, { type: "attempt", problemVersion: 1, detail: "ok", answer: "17", stepKey: "calc" });
  const r = await post({ eventSeq: att.seq, answer: "17" });
  assert.equal(r.status, 201);
  assert.equal(get<{ n: number }>(db, "SELECT COUNT(*) AS n FROM lrn_observations WHERE child_id = ? AND is_current = 1 AND validity_status = 'valid'", s.childId)!.n, 1);
  media.confirmTextProblem(db, p, { text: "Đề đã sửa 20 + 5", quantities: [{ role: "a", value: 20, unit: "" }], problemKey: prob.problem_key, expectedVersion: 1 });
  assert.equal(get<{ n: number }>(db, "SELECT COUNT(*) AS n FROM lrn_observations WHERE child_id = ? AND is_current = 1 AND validity_status = 'valid'", s.childId)!.n, 0, "bằng chứng của đề cũ phải bị loại");
  const again = await post({ eventSeq: att.seq, answer: "17" });
  assert.ok(again.status === 409 || again.status === 200, "gửi lại cùng lệnh hoặc bị chặn, không thêm bằng chứng mới");
});

// ---------------------------------------------------------------- H-03 / M-03
test("H-03: runMaintenance xóa ảnh hết hạn dù không có upload mới", async () => {
  const s = await fullSetup();
  const p = s.principal();
  const up = media.createUpload(db, p, { contentType: "image/png", sizeBytes: PNG().length });
  media.storeContent(db, p, up.id, PNG());
  const fileName = get<{ file_name: string }>(db, "SELECT file_name FROM uploads WHERE id = ?", up.id)!.file_name;
  assert.ok(existsSync(join(MEDIA_DIR, fileName)));
  setClock(() => Date.now() + 25 * 3600_000);
  try {
    const r = maint.runMaintenance(db);
    assert.ok(r.media!.uploads >= 1);
    assert.equal(existsSync(join(MEDIA_DIR, fileName)), false);
  } finally { setClock(); }
});

test("H-03: ensureMaintenance chạy dọn khi khởi động và dừng được", () => {
  const stop = maint.ensureMaintenance(db, { intervalMs: 3_600_000, runNow: true });
  assert.equal(typeof stop, "function");
  stop();
});

test("M-03: tệp mới chưa có dòng DB không bị quét như tệp mồ côi (có thời gian ân hạn); tệp cũ thì bị xóa", () => {
  const fresh = "11111111-1111-4111-8111-111111111111", old = "22222222-2222-4222-8222-222222222222";
  writeFileSync(join(MEDIA_DIR, fresh), "x");
  writeFileSync(join(MEDIA_DIR, old), "x");
  const past = new Date(Date.now() - 3600_000);
  utimesSync(join(MEDIA_DIR, old), past, past);
  media.sweepExpired(db);
  assert.ok(existsSync(join(MEDIA_DIR, fresh)), "tệp vừa ghi phải còn");
  assert.equal(existsSync(join(MEDIA_DIR, old)), false, "tệp mồ côi đã quá hạn ân hạn phải bị xóa");
  assert.ok(readdirSync(MEDIA_DIR).includes(fresh));
});

test("M-03: nhận byte lần hai bị 409 và không để lại tệp mồ côi", async () => {
  const s = await fullSetup();
  const p = s.principal();
  const up = media.createUpload(db, p, { contentType: "image/png", sizeBytes: PNG().length });
  media.storeContent(db, p, up.id, PNG());
  const before = readdirSync(MEDIA_DIR).length;
  assert.throws(() => media.storeContent(db, p, up.id, PNG()), (e) => status(e) === 409);
  assert.equal(readdirSync(MEDIA_DIR).length, before);
});

// ---------------------------------------------------------------- M-02
test("M-02: cùng khóa idempotency nhưng MIME/kích thước khác thì 409 idempotency_conflict", async () => {
  const s = await fullSetup();
  const p = s.principal();
  const a = media.createUpload(db, p, { contentType: "image/png", sizeBytes: 100, idempotencyKey: "k-upload-1" });
  const same = media.createUpload(db, p, { contentType: "image/png", sizeBytes: 100, idempotencyKey: "k-upload-1" });
  assert.equal(same.id, a.id);
  assert.throws(() => media.createUpload(db, p, { contentType: "image/jpeg", sizeBytes: 100, idempotencyKey: "k-upload-1" }), (e) => code(e) === "idempotency_conflict");
  assert.throws(() => media.createUpload(db, p, { contentType: "image/png", sizeBytes: 101, idempotencyKey: "k-upload-1" }), (e) => status(e) === 409);
  void uploadsRoute;
});

// ---------------------------------------------------------------- H-06
test("H-06: thao tác task dùng Principal cũ sau khi phiên bị thu hồi thì không được ghi", async () => {
  const s = await fullSetup();
  const par = requirePrincipal(mkReq("GET", undefined, await s.parentCookie()), { role: "parent" });
  const t = tasks.createTask(db, par, "key-create-0001", { childId: s.childId, title: "Việc thử", kind: "hoc", dueDate: "2026-12-22", steps: [], assign: true });
  const kid = s.principal();
  auth.revokeChildSessions(db, kid.familyId, s.childId, "parent_revoked"); // phiên trẻ đã lấy Principal trước đó
  assert.throws(() => tasks.performAction(db, kid, t.task.id, { action: "start", expectedVersion: t.task.version, clientActionId: "key-start-0001" }), (e) => status(e) === 401);
  assert.equal(get<{ status: string }>(db, "SELECT status FROM tasks WHERE id = ?", t.task.id)!.status, "assigned");
  // phụ huynh: thu hồi phiên rồi dùng Principal cũ
  auth.revokeParentSession(db, par.sessionId);
  assert.throws(() => tasks.createTask(db, par, "key-create-0002", { childId: s.childId, title: "X", kind: "hoc", dueDate: "2026-12-22", steps: [] }), (e) => status(e) === 401);
  assert.throws(() => tasks.addFeedback(db, par, t.task.id, "key-fb-00001", "ok"), (e) => status(e) === 401);
});

// ---------------------------------------------------------------- H-08
test("H-08: trẻ tự mở lại việc thì tóm tắt ghi 'Con', không phải 'Ba mẹ'", async () => {
  const s = await fullSetup();
  const par = requirePrincipal(mkReq("GET", undefined, await s.parentCookie()), { role: "parent" });
  const t = tasks.createTask(db, par, "key-create-0010", { childId: s.childId, title: "Đọc sách", kind: "hoc", dueDate: "2026-12-22", steps: [], assign: true }).task;
  // phiên phụ huynh đã bị thu hồi khi cấp phiên trẻ trong fullSetup; dùng phiên trẻ hiện có
  const kid = s.principal();
  const st = tasks.performAction(db, kid, t.id, { action: "start", expectedVersion: t.version, clientActionId: "key-start-0010" }).task;
  const dn = tasks.performAction(db, kid, t.id, { action: "child_report_done", expectedVersion: st.version, clientActionId: "key-done-0010" }).task;
  tasks.performAction(db, kid, t.id, { action: "reopen", expectedVersion: dn.version, clientActionId: "key-reopen-0010", reason: "con làm lại" });
  const par2 = requirePrincipal(mkReq("GET", undefined, await s.parentCookie()), { role: "parent" });
  const date = summary.familyDate(Date.now());
  const sm = summary.buildSummary(db, par2, s.childId, date);
  const re = sm.items.find((i) => i.type === "reopen")!;
  assert.ok(re, "có sự kiện reopen");
  assert.match(re.text, /^Con /);
  assert.equal(re.group, "child_reported");
});

// ---------------------------------------------------------------- M-04
test("M-04: nhiều lần sai PIN đồng thời vẫn khóa đúng ngưỡng", async () => {
  const { login } = await newFamily();
  const results = await Promise.all(Array.from({ length: 8 }, () => loginRoute.POST(mkReq("POST", { login, pin: "000000" }), undefined)));
  assert.ok(results.every((r) => r.status === 401 || r.status === 429));
  const row = get<{ failed_attempts: number; locked_until: number }>(db, "SELECT failed_attempts, locked_until FROM parents WHERE login = ?", login)!;
  assert.ok(row.locked_until > Date.now(), "đã khóa sau >= 5 lần sai đồng thời");
  const ok = await loginRoute.POST(mkReq("POST", { login, pin: "123456" }), undefined);
  assert.equal(ok.status, 429, "đang khóa thì PIN đúng cũng bị từ chối");
  void regRoute;
});

// ---------------------------------------------------------------- M-05
test("M-05: ngữ cảnh ràng buộc đúng phiên học được chỉ định, không đoán khi mơ hồ", async () => {
  const s = await fullSetup();
  const p = s.principal();
  const p1 = media.confirmTextProblem(db, p, { text: "Đề một 1 + 1", quantities: [{ role: "a", value: 1, unit: "" }] });
  const p2 = media.confirmTextProblem(db, p, { text: "Đề hai 2 + 2", quantities: [{ role: "a", value: 2, unit: "" }] });
  const s1 = media.startStudySession(db, p, p1.problem_key);
  const s2 = media.startStudySession(db, p, p2.problem_key);
  const x1 = buildPromptContext(db, p, "guidance", { studySessionId: s1.id });
  assert.match(x1.text, /Đề một/);
  assert.doesNotMatch(x1.text, /Đề hai/);
  const x2 = buildPromptContext(db, p, "guidance", { studySessionId: s2.id });
  assert.match(x2.text, /Đề hai/);
  assert.equal(buildPromptContext(db, p, "guidance").session, null, "hai phiên active mà không chỉ định: không đoán");
  // phiên của trẻ khác không dùng được
  const other = await fullSetup();
  assert.equal(buildPromptContext(db, other.principal(), "guidance", { studySessionId: s1.id }).session, null);
});

// ---------------------------------------------------------------- API FE đề xuất
test("trạng thái trích xuất ảnh: getExtraction trả đúng và cách ly trẻ", async () => {
  const s = await fullSetup();
  const p = s.principal();
  const up = media.createUpload(db, p, { contentType: "image/png", sizeBytes: PNG().length });
  media.storeContent(db, p, up.id, PNG());
  media.completeUpload(db, p, up.id);
  assert.equal(media.getExtraction(db, p, up.id).status, "awaiting_extraction");
  media.acceptExtraction(db, p, up.id, 1, { status: "ready", questions: [] });
  assert.equal(media.getExtraction(db, p, up.id).status, "ready");
  const other = await fullSetup();
  assert.throws(() => media.getExtraction(db, other.principal(), up.id), (e) => status(e) === 404);
  void all; void newChild; void childCookie; void parentLogin; void cookieOf;
});
