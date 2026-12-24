import test from "node:test";
import assert from "node:assert/strict";
import * as fsSync from "node:fs";
import { readdirSync } from "node:fs";
import { getDb, newChild, mkReq, ctx, errCode, fullSetup, childCookie, requirePrincipal, MEDIA_DIR, PNG, JPEG } from "./helpers-a.ts";

const { setClock } = await import("../server/clock.ts");
const { all, get } = await import("../server/db/index.ts");
const svc = await import("../server/media/service.ts");
const { purgeChild } = await import("../server/media/purge.ts");
const { runGuarded } = await import("../server/auth/guard.ts");
const { HttpError } = await import("../server/http.ts");
const up = await import("../app/api/media/uploads/route.ts");
const content = await import("../app/api/media/uploads/[uploadId]/content/route.ts");
const complete = await import("../app/api/media/uploads/[uploadId]/complete/route.ts");
const confirm = await import("../app/api/media/uploads/[uploadId]/problem-confirmation/route.ts");
const consentRoute = await import("../app/api/family/children/[childId]/consents/route.ts");

const db = getDb();
const files = () => readdirSync(MEDIA_DIR);
const now0 = Date.now();

async function uploadPng(child: string, bytes: Buffer = PNG(), contentType = "image/png") {
  const r = await up.POST(mkReq("POST", { content_type: contentType, size_bytes: bytes.length }, child), undefined);
  assert.equal(r.status, 201);
  const { id } = (await r.json()) as { id: string };
  return { id, put: () => content.PUT(mkReq("PUT", undefined, child, bytes), ctx({ uploadId: id })) };
}
const reading = { status: "ready_to_confirm", error_code: null, questions: [{ index: 1, text: "Lan có 42 kẹo, cho 16. Còn bao nhiêu?", quantities: [{ role: "total", value: 42, unit: "kẹo" }, { role: "taken", value: null, unit: "kẹo" }] }] };

test("luồng hợp lệ: tải, xác minh, trích xuất, xác nhận đề, phiên hỏi bài ghi thứ tự ở server", async () => {
  const s = await fullSetup();
  const u = await uploadPng(s.child);
  assert.equal((await u.put()).status, 200);
  const c = await complete.POST(mkReq("POST", undefined, s.child), ctx({ uploadId: u.id }));
  assert.equal(c.status, 200);
  const p = s.principal();
  assert.deepEqual(svc.acceptExtraction(db, p, u.id, 1, reading), { accepted: true });
  // thiếu số: trẻ phải nhập, không tự điền
  const miss = await confirm.POST(mkReq("POST", { extraction_version: 1, selected_question_index: 1 }, s.child), ctx({ uploadId: u.id }));
  assert.equal(miss.status, 422);
  assert.equal(await errCode(miss), "missing_number");
  const ok = await confirm.POST(mkReq("POST", { extraction_version: 1, selected_question_index: 1, corrections: [{ role: "taken", value: 16 }] }, s.child), ctx({ uploadId: u.id }));
  assert.equal(ok.status, 200);
  const prob = (await ok.json()) as { problem_key: string; version: number };
  assert.equal(prob.version, 1);
  const ss = svc.startStudySession(db, p, prob.problem_key);
  svc.appendEvent(db, p, ss.id, { type: "hint", problemVersion: 1, detail: "l1" });
  svc.appendEvent(db, p, ss.id, { type: "attempt", problemVersion: 1 });
  assert.deepEqual(svc.listEvents(db, p, ss.id).map((e) => [e.seq, e.type]), [[1, "started"], [2, "hint"], [3, "attempt"]]);
  assert.throws(() => svc.appendEvent(db, p, ss.id, { type: "hint", problemVersion: 1, detail: "nội dung chat dài không được phép" }), (e: unknown) => (e as InstanceType<typeof HttpError>).status === 422);
  // ảnh đọc lại được bởi chủ
  const g = await content.GET(mkReq("GET", undefined, s.child), ctx({ uploadId: u.id }));
  assert.equal(g.headers.get("content-type"), "image/png");
  assert.equal(g.headers.get("x-content-type-options"), "nosniff");
});

test("ảnh của trẻ khác (cùng nhà và khác nhà) bị từ chối 404, không đọc/ghi/xác nhận được", async () => {
  const a = await fullSetup();
  const u = await uploadPng(a.child);
  await u.put();
  const sibling = await (async () => { // trẻ thứ hai cùng gia đình
    const par = await a.parentCookie();
    const id = await newChild(par);
    return childCookie(par, id);
  })();
  const other = await fullSetup();
  for (const who of [sibling, other.child]) {
    assert.equal((await content.GET(mkReq("GET", undefined, who), ctx({ uploadId: u.id }))).status, 404);
    assert.equal((await content.PUT(mkReq("PUT", undefined, who, PNG()), ctx({ uploadId: u.id }))).status, 404);
    assert.equal((await complete.POST(mkReq("POST", undefined, who), ctx({ uploadId: u.id }))).status, 404);
    assert.equal((await confirm.POST(mkReq("POST", { extraction_version: 1, selected_question_index: 1 }, who), ctx({ uploadId: u.id }))).status, 404);
  }
  // phụ huynh không xem ảnh trẻ
  assert.equal((await content.GET(mkReq("GET", undefined, await a.parentCookie()), ctx({ uploadId: u.id }))).status, 403);
  // không có cookie
  assert.equal((await content.GET(mkReq("GET"), ctx({ uploadId: u.id }))).status, 401);
});

test("MIME giả, kích thước sai bị từ chối và không để lại tệp", async () => {
  const s = await fullSetup();
  const before = files().length;
  const fake = await uploadPng(s.child, Buffer.from("<html>not an image</html>"), "image/png");
  const r1 = await fake.put();
  assert.equal(r1.status, 422);
  assert.equal(await errCode(r1), "mime_unsupported");
  const wrong = await uploadPng(s.child, JPEG(), "image/png"); // khai png, byte là jpeg
  const r2 = await wrong.put();
  assert.equal(await errCode(r2), "mime_mismatch");
  const small = await up.POST(mkReq("POST", { content_type: "image/png", size_bytes: 100 }, s.child), undefined);
  const { id } = (await small.json()) as { id: string };
  const r3 = await content.PUT(mkReq("PUT", undefined, s.child, PNG(5)), ctx({ uploadId: id }));
  assert.equal(await errCode(r3), "size_mismatch");
  assert.equal(files().length, before);
  const gif = await up.POST(mkReq("POST", { content_type: "image/gif", size_bytes: 10 }, s.child), undefined);
  assert.equal(gif.status, 422);
  const big = await up.POST(mkReq("POST", { content_type: "image/png", size_bytes: svc.MAX_IMAGE_BYTES + 1 }, s.child), undefined);
  assert.equal(big.status, 413);
  assert.equal(get<{ s: string }>(db, "SELECT status AS s FROM uploads WHERE id = ?", fake.id)!.s, "rejected");
  // webp nhận được
  const webp = Buffer.concat([Buffer.from("RIFF"), Buffer.alloc(4), Buffer.from("WEBP"), Buffer.alloc(8)]);
  const w = await uploadPng(s.child, webp, "image/webp");
  assert.equal((await w.put()).status, 200);
});

test("sửa đề: version tăng, kết quả cũ bị vô hiệu, kết quả/sự kiện cho version cũ bị bỏ", async () => {
  const s = await fullSetup();
  const p = s.principal();
  const v1 = svc.confirmTextProblem(db, p, { text: "42 - 16 = ?", quantities: [{ role: "total", value: 42, unit: "" }] });
  assert.equal(v1.version, 1);
  const ss = svc.startStudySession(db, p, v1.problem_key);
  assert.deepEqual(svc.recordResult(db, p, { problemKey: v1.problem_key, problemVersion: 1, kind: "solution", payload: { a: 26 } }).accepted, true);
  assert.throws(() => svc.confirmTextProblem(db, p, { text: "x", quantities: [], problemKey: v1.problem_key, expectedVersion: 7 }), (e: unknown) => (e as InstanceType<typeof HttpError>).code === "version_conflict");
  const v2 = svc.confirmTextProblem(db, p, { text: "42 - 17 = ?", quantities: [{ role: "total", value: 42, unit: "" }], problemKey: v1.problem_key, expectedVersion: 1 });
  assert.equal(v2.version, 2);
  assert.equal(svc.currentProblemVersion(db, v1.problem_key), 2);
  assert.deepEqual(JSON.parse(JSON.stringify(svc.listResults(db, p, v1.problem_key))), [{ problem_version: 1, kind: "solution", status: "invalidated" }]);
  assert.equal(get<{ p: string }>(db, "SELECT payload_json AS p FROM problem_results WHERE problem_key = ?", v1.problem_key)!.p, "{}");
  // kết quả trễ cho v1 bị bỏ
  assert.deepEqual(svc.recordResult(db, p, { problemKey: v1.problem_key, problemVersion: 1, kind: "solution", payload: { a: 26 } }), { accepted: false, reason: "stale_problem_version" });
  assert.equal(svc.listResults(db, p, v1.problem_key).length, 1);
  // sự kiện cho v1 bị 409; phiên ghi problem_edited
  assert.throws(() => svc.appendEvent(db, p, ss.id, { type: "hint", problemVersion: 1 }), (e: unknown) => (e as InstanceType<typeof HttpError>).status === 409);
  assert.deepEqual(svc.listEvents(db, p, ss.id).map((e) => [e.seq, e.type, e.problem_version]), [[1, "started", 1], [2, "problem_edited", 2]]);
  svc.appendEvent(db, p, ss.id, { type: "hint", problemVersion: 2 });
  // guard của B08d dùng được
  const { checkAccess } = await import("../server/auth/guard.ts");
  assert.throws(() => checkAccess(db, p, { purpose: "guidance", problemVersion: svc.problemVersionGuard(v1.problem_key, 1) }, "before_return"), (e: unknown) => (e as InstanceType<typeof HttpError>).code === "stale_problem_version");
  // trẻ khác không sửa đề của trẻ này
  const o = await fullSetup();
  assert.throws(() => svc.confirmTextProblem(db, o.principal(), { text: "x", quantities: [], problemKey: v1.problem_key }), (e: unknown) => (e as InstanceType<typeof HttpError>).status === 404);
});

test("callback trích xuất trễ cho version cũ bị bỏ", async () => {
  const s = await fullSetup();
  const u = await uploadPng(s.child);
  await u.put();
  await complete.POST(mkReq("POST", undefined, s.child), ctx({ uploadId: u.id }));
  const p = s.principal();
  assert.equal(svc.bumpExtraction(db, p, u.id), 2);
  assert.deepEqual(svc.acceptExtraction(db, p, u.id, 1, reading), { accepted: false, reason: "stale_extraction" });
  assert.equal(get<{ j: string | null }>(db, "SELECT extraction_json AS j FROM uploads WHERE id = ?", u.id)!.j, null);
  assert.deepEqual(svc.acceptExtraction(db, p, u.id, 2, reading), { accepted: true });
  // xác nhận với extraction_version cũ bị 409
  const old = await confirm.POST(mkReq("POST", { extraction_version: 1, selected_question_index: 1, corrections: [{ role: "taken", value: 16 }] }, s.child), ctx({ uploadId: u.id }));
  assert.equal(old.status, 409);
});

test("hết hạn: truy cập bị 410 và tệp bị xóa; không giữ tệp sau hạn; đề quá 30 ngày bị dọn", async () => {
  const s = await fullSetup();
  const u = await uploadPng(s.child);
  await u.put();
  const u2 = await uploadPng(s.child);
  await u2.put();
  const p = s.principal();
  const pv = svc.confirmTextProblem(db, p, { text: "a", quantities: [] });
  assert.equal(files().length >= 2, true);
  try {
    setClock(() => now0 + svc.UPLOAD_TTL_MS + 60_000);
    // không cần phiên mới: kiểm hạn ở media, còn phiên trẻ hết hạn sau 30 phút nên đọc bằng service với principal cũ
    assert.throws(() => svc.getUploadBytes(db, p, u.id), (e: unknown) => (e as InstanceType<typeof HttpError>).status === 410);
    assert.equal(get<{ s: string }>(db, "SELECT status AS s FROM uploads WHERE id = ?", u.id)!.s, "expired");
    const swept = svc.sweepExpired(db);
    assert.ok(swept.uploads >= 1);
    const remaining = all<{ file_name: string | null }>(db, "SELECT file_name FROM uploads WHERE expires_at <= ?", Date.now()).filter((r) => r.file_name);
    assert.equal(remaining.length, 0);
    const known = new Set(all<{ file_name: string }>(db, "SELECT file_name FROM uploads WHERE file_name IS NOT NULL").map((r) => r.file_name));
    for (const f of files()) assert.ok(known.has(f), "chỉ còn tệp của ảnh chưa hết hạn");
    assert.ok(!files().includes(get<{ f: string | null }>(db, "SELECT file_name AS f FROM uploads WHERE id = ?", u2.id)!.f ?? "x"));
    setClock(() => now0 + svc.PROBLEM_TTL_MS + 60_000);
    svc.sweepExpired(db);
    assert.equal(get(db, "SELECT 1 AS x FROM problem_versions WHERE problem_key = ?", pv.problem_key), undefined);
  } finally {
    setClock();
  }
});

test("tệp mồ côi (không còn dòng DB) bị dọn", () => {
  fsSync.writeFileSync(`${MEDIA_DIR}/00000000-0000-4000-8000-000000000000`, "x");
  const old = new Date(Date.now() - 3600_000); // M-03: chỉ tệp quá thời gian ân hạn mới bị coi là mồ côi
  fsSync.utimesSync(`${MEDIA_DIR}/00000000-0000-4000-8000-000000000000`, old, old);
  assert.ok(svc.sweepExpired(db).orphans >= 1);
  assert.ok(!files().includes("00000000-0000-4000-8000-000000000000"));
});

test("thu hồi giữa lượt: write không chạy, kết quả không được trả", async () => {
  const s = await fullSetup();
  const p = s.principal();
  const pv = svc.confirmTextProblem(db, p, { text: "a", quantities: [] });
  await assert.rejects(
    runGuarded(db, p, { purpose: "guidance" }, {
      call: async () => {
        await consentRoute.PUT(mkReq("PUT", { purpose: "guidance", granted: false }, await s.parentCookie()), ctx({ childId: s.childId }));
        return "đáp án";
      },
      write: () => svc.recordResult(db, p, { problemKey: pv.problem_key, problemVersion: 1, kind: "solution", payload: {} }),
    }),
    (e: unknown) => (e as InstanceType<typeof HttpError>).status === 401,
  );
  assert.equal(get<{ n: number }>(db, "SELECT COUNT(*) AS n FROM problem_results WHERE problem_key = ?", pv.problem_key)!.n, 0);
});

test("thu hồi đồng ý ảnh chặn tải mới; phiên cũ bị vô hiệu", async () => {
  const s = await fullSetup();
  await consentRoute.PUT(mkReq("PUT", { purpose: "photo", granted: false }, await s.parentCookie()), ctx({ childId: s.childId }));
  const r = await up.POST(mkReq("POST", { content_type: "image/png", size_bytes: 10 }, s.child), undefined);
  assert.equal(r.status, 401);
  const fresh = await childCookie(await s.parentCookie(), s.childId);
  const r2 = await up.POST(mkReq("POST", { content_type: "image/png", size_bytes: 10 }, fresh), undefined);
  assert.equal(r2.status, 403);
  assert.equal(await errCode(r2), "purpose_denied");
});

test("purgeChild xóa tệp và dòng của đúng trẻ, trẻ khác còn nguyên", async () => {
  const a = await fullSetup(), b = await fullSetup();
  const ua = await uploadPng(a.child), ub = await uploadPng(b.child);
  await ua.put(); await ub.put();
  svc.confirmTextProblem(db, a.principal(), { text: "a", quantities: [] });
  const fa = get<{ f: string }>(db, "SELECT file_name AS f FROM uploads WHERE id = ?", ua.id)!.f;
  const fb = get<{ f: string }>(db, "SELECT file_name AS f FROM uploads WHERE id = ?", ub.id)!.f;
  const r = purgeChild(db, { childId: a.childId, familyId: a.principal().familyId });
  assert.ok(r.deleted >= 2);
  assert.ok(!files().includes(fa));
  assert.ok(files().includes(fb));
  assert.equal(get(db, "SELECT 1 AS x FROM uploads WHERE child_id = ?", a.childId), undefined);
  assert.ok(get(db, "SELECT 1 AS x FROM uploads WHERE child_id = ?", b.childId));
  assert.equal(purgeChild(db, { childId: a.childId, familyId: a.principal().familyId }).deleted, 0); // idempotent
});
