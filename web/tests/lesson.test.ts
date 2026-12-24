import assert from "node:assert/strict";
import { test } from "node:test";
import { ApiError, createApi, friendly, putBytes, type ProfileTrack } from "../lib/api.ts";
import {
  filterTracks, footprint, hasBlank, imageProblem, NO_FILTER, observationPayload, quantitiesFromText, SerialQueue, statusLabel, supportOfLevel, trackOf, uniqueHistory,
} from "../lib/lesson.ts";
import { bank, photos } from "../lib/math.ts";

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

test("đề: chỉ lấy số trẻ đã gõ, chỗ trống không bị điền", () => {
  assert.deepEqual(quantitiesFromText("An có 27 viên bi, thêm 15 viên.").map((q) => q.value), [27, 15]);
  assert.deepEqual(quantitiesFromText("An có __ viên bi"), []);
  assert.ok(hasBlank("An có __ viên bi, thêm 5") && hasBlank("An có … viên") && !hasBlank("An có 3 viên bi"));
});

test("ảnh: chặn loại và cỡ ngay ở máy", () => {
  assert.equal(imageProblem("image/png", 1000), null);
  assert.match(imageProblem("application/pdf", 10)!, /không phải ảnh/);
  assert.match(imageProblem("image/gif", 10)!, /png, jpeg hoặc webp/);
  assert.match(imageProblem("image/jpeg", 5 * 1024 * 1024)!, /nặng quá/);
});

test("quan sát: track tách theo bước và độ khó; payload không có đáp án, childId hay purpose", () => {
  const calc = trackOf(photos[1], 1); // 42 − 16, có mượn
  assert.equal(calc.trackId, "CALC.SUB_REGROUP.D2");
  assert.equal(trackOf(bank[8], 1).trackId, "CALC.MUL.D1");
  assert.equal(trackOf(bank[0], 0).trackId, "PLAN.ADD.D1");
  const p = observationPayload({ sessionId: "s", problemKey: "k", problemVersion: 2, source: "text", item: photos[1], skill: 1, correct: true, level: 2, eventSeq: 5, supportEventSeq: 4, clientActionId: "a1" });
  assert.equal(p.supportBefore, "concrete_hint");
  assert.equal(p.problemVersionId, "k:v2");
  assert.equal(p.itemKey, "text-k");
  const raw = JSON.stringify(p);
  assert.ok(!raw.includes(String(photos[1].result)) && !/childId|familyId|purpose/.test(raw));
  assert.equal(observationPayload({ sessionId: "s", problemKey: "k", problemVersion: 1, source: "bank", item: bank[0], skill: 0, correct: false, level: 0, clientActionId: "a2" }).itemKey, "bank-1");
  assert.deepEqual([0, 1, 2, 3, 4].map(supportOfLevel), ["none", "orientation", "concrete_hint", "worked_example", "explained_solution"]);
});

test("hàng đợi: giữ thứ tự, lỗi mạng dừng và thử lại không mất bước, lỗi 4xx bỏ việc và chạy tiếp", async () => {
  const q = new SerialQueue();
  const log: string[] = [];
  let down = true;
  q.push(async () => { log.push("a"); });
  q.push(async () => { if (down) throw new ApiError(0, "network", "x"); log.push("b"); });
  q.push(async () => { log.push("c"); });
  await q.idle();
  assert.deepEqual(log, ["a"]);
  assert.equal(q.state.failed, true);
  assert.equal(q.state.pending, 2);
  down = false;
  q.retry();
  await new Promise((r) => setTimeout(r, 30)); await q.idle();
  assert.deepEqual(log, ["a", "b", "c"]);
  q.push(async () => { throw new ApiError(409, "version_conflict", "x"); });
  q.push(async () => { log.push("d"); });
  await new Promise((r) => setTimeout(r, 30)); await q.idle();
  assert.equal(q.fatal?.code, "version_conflict");
  assert.equal(log.at(-1), "d");
});

test("API: ảnh đi đủ uploads, content, complete; sự kiện phiên không tự thử lại khi mất mạng", async () => {
  const seen: string[] = [];
  let events = 0;
  const f = (async (url: string, init: RequestInit) => {
    seen.push(`${init.method} ${url}`);
    if (url.endsWith("/events")) { events++; throw new TypeError("net"); }
    if (url.endsWith("/content")) return json(200, { id: "u1", status: "quarantined", upload_url: "", expires_at: "", error_code: null });
    if (url.endsWith("/complete")) return json(200, { upload_id: "u1", extraction_version: 1, status: "awaiting_extraction", error_code: null, questions: [] });
    return json(201, { id: "u1", status: "pending", upload_url: "", expires_at: "", error_code: null });
  }) as unknown as typeof fetch;
  const api = createApi(f);
  await api.createUpload("k-1234567890", "image/png", 10);
  await api.putUploadContent("u1", new Blob([new Uint8Array(10)], { type: "image/png" }));
  const ex = await api.completeUpload("u1");
  assert.equal(ex.questions.length, 0);
  assert.deepEqual(seen, ["POST /api/media/uploads", "PUT /api/media/uploads/u1/content", "POST /api/media/uploads/u1/complete"]);
  await assert.rejects(api.studyEvent("s1", { type: "attempt", problem_version: 1 }), (e: unknown) => e instanceof ApiError && e.status === 0);
  assert.equal(events, 1);
});

test("API: lỗi ảnh có thông báo riêng (hết hạn, sai loại, quyền ảnh tắt)", async () => {
  const f = (code: string, status: number) => (async () => json(status, { error: { code, message: "m" } })) as unknown as typeof fetch;
  await assert.rejects(putBytes("/x", new Blob(["a"]), f("mime_mismatch", 422)), (e: unknown) => /png, jpeg hoặc webp/.test(friendly(e)));
  await assert.rejects(putBytes("/x", new Blob(["a"]), f("expired", 410)), (e: unknown) => /hết hạn/.test(friendly(e)));
  assert.match(friendly(new ApiError(403, "purpose_denied", "")), /chưa đồng ý/);
  assert.match(friendly(new ApiError(422, "missing_number", "")), /tự nhập/);
});

const h = (id: string, o: Partial<ProfileTrack["history"][number]> = {}): ProfileTrack["history"][number] => ({
  observation_id: id, local_day: "2026-12-02", indicator: "CALC.SUB_REGROUP", first_try: "incorrect", after_help: "correct", support_level: "orientation", source: "valid_bank", counted: true, ...o,
});
const track = (id: string, history: ProfileTrack["history"], o: Partial<ProfileTrack> = {}): ProfileTrack => ({
  track_id: id, status: "insufficient_evidence", reason_code: "not_validated", counts: { n: 1, c: 0, r: 1, a: 0 }, distinct_items: 1, distinct_days: 1, due_day: null, open_disputes: 0, history, excluded: [], ...o,
});

test("hồ sơ: một quan sát một dòng; chưa đủ bằng chứng thì không nhãn; lọc theo bước và kiến thức", () => {
  const a = track("CALC.SUB_REGROUP.D2", [h("o1"), h("o2", { local_day: "2026-12-03", first_try: "correct", after_help: "unobserved", support_level: "none" })]);
  const b = track("PLAN.ADD.D1", [h("o1")]); // cùng id xuất hiện lại: không đếm lần hai
  const rows = uniqueHistory([a, b]);
  assert.deepEqual(rows.map((r) => r.observation_id), ["o2", "o1"]);
  assert.equal(statusLabel(a), "Chưa đủ dữ liệu");
  assert.equal(statusLabel(track("x", [], { reason_code: "dispute_pending" })), "Đang chờ xem lại một bài đã báo");
  assert.equal(filterTracks([a, b], { ...NO_FILTER, step: "Tính kết quả" }).length, 1);
  assert.equal(filterTracks([a, b], { ...NO_FILTER, knowledge: "Phép cộng" })[0].track_id, "PLAN.ADD.D1");
  assert.match(footprint(rows[1]), /lần đầu chưa đúng/);
  assert.match(footprint(rows[1]), /Kết quả sau hỗ trợ: đúng/); // chỉ nêu trường đã ghi, không suy 'làm lại'
  assert.ok(!/xu hướng|giỏi|yếu|điểm/.test(footprint(rows[1])));
});
