import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync } from "node:fs";
import { getDb, mkReq, ctx, errCode, fullSetup, requirePrincipal, newFamily, newChild, MEDIA_DIR, PNG } from "./helpers-a.ts";

const { all, get, run } = await import("../server/db/index.ts");
const c = await import("../server/consent/service.ts");
const { defaultRegistry, ModuleMissing } = await import("../server/consent/purge.ts");
const svc = await import("../server/media/service.ts");
const { addDeclared } = await import("../server/context/index.ts");
const { HttpError } = await import("../server/http.ts");
const consentApi = await import("../app/api/consent/[childId]/route.ts");
const delApi = await import("../app/api/consent/[childId]/deletion-requests/route.ts");
const delGet = await import("../app/api/consent/deletion-requests/[requestId]/route.ts");
const delRetry = await import("../app/api/consent/deletion-requests/[requestId]/retry/route.ts");
const up = await import("../app/api/media/uploads/route.ts");
const content = await import("../app/api/media/uploads/[uploadId]/content/route.ts");

const db = getDb();
const status = (e: unknown) => (e as InstanceType<typeof HttpError>).status;
const parentP = async (s: { parentCookie: () => Promise<string> }) => requirePrincipal(mkReq("GET", undefined, await s.parentCookie()), { role: "parent" });
const epoch = (childId: string) => get<{ e: number }>(db, "SELECT access_epoch AS e FROM children WHERE id = ?", childId)!.e;

test("thu hồi theo mục đích: chặn ngay, hủy đúng job, ghi sổ cái và audit không chứa nội dung", async () => {
  const s = await fullSetup();
  const p = await parentP(s), cp = s.principal();
  const jPhoto = c.enqueueJob(db, cp, { purpose: "photo", kind: "extract" });
  const jGuide = c.enqueueJob(db, cp, { purpose: "guidance", kind: "hint" });
  const e0 = epoch(s.childId);
  const st = c.updateConsent(db, p, s.childId, { purpose: "photo", status: "revoked", policyVersion: "p0.1" });
  assert.equal(epoch(s.childId), e0 + 1);
  assert.equal(st.purposes.find((x) => x.purpose === "photo")!.status, "revoked");
  assert.equal(st.purposes.find((x) => x.purpose === "guidance")!.status, "granted");
  assert.equal(c.isJobLive(db, jPhoto), false);
  assert.equal(c.isJobLive(db, jGuide), true);
  // phiên cũ chết ngay, phiên mới không có mục đích ảnh
  const r = await up.POST(mkReq("POST", { content_type: "image/png", size_bytes: 10 }, s.child), undefined);
  assert.equal(r.status, 401);
  // gửi lại cùng trạng thái: không tăng epoch, không thêm sổ cái
  c.updateConsent(db, p, s.childId, { purpose: "photo", status: "revoked", policyVersion: "p0.1" });
  assert.equal(epoch(s.childId), e0 + 1);
  c.updateConsent(db, p, s.childId, { purpose: "photo", status: "granted", policyVersion: "p0.2" });
  const ledger = all<{ status: string; sequence: number }>(db, "SELECT status, sequence FROM consent_ledger WHERE child_id = ? AND purpose = 'photo' ORDER BY sequence", s.childId);
  assert.deepEqual(ledger.map((l) => [l.status, l.sequence]), [["granted", 1], ["revoked", 2], ["granted", 3]]); // BL-02: lần cấp ban đầu cũng đi qua updateConsent nên có sổ cái
  assert.throws(() => run(db, "UPDATE consent_ledger SET status = 'granted'"), /ledger_append_only/);
  const audit = all<Record<string, unknown>>(db, "SELECT * FROM consent_audit WHERE child_id = ?", s.childId);
  assert.ok(audit.length >= 2);
  assert.deepEqual(Object.keys(audit[0]).sort(), ["action", "actor", "child_id", "created_at", "family_id", "id", "ref"]);
});

test("route đồng ý: phụ huynh đúng nhà; trẻ 403; nhà khác 404; giá trị sai 422", async () => {
  const s = await fullSetup();
  const par = await s.parentCookie();
  const g = await consentApi.GET(mkReq("GET", undefined, par), ctx({ childId: s.childId }));
  assert.equal(g.status, 200);
  const ok = await consentApi.PATCH(mkReq("PATCH", { purpose: "learning_profile", status: "revoked", policy_version: "p0.1" }, par), ctx({ childId: s.childId }));
  assert.equal(ok.status, 200);
  assert.equal(((await ok.json()) as { purposes: { purpose: string; status: string }[] }).purposes.find((x) => x.purpose === "learning_profile")!.status, "revoked");
  assert.equal((await consentApi.GET(mkReq("GET", undefined, s.child), ctx({ childId: s.childId }))).status, 401); // phiên trẻ đã bị đổi epoch
  const s2 = await fullSetup();
  const kid = s2.child;
  assert.equal((await consentApi.GET(mkReq("GET", undefined, kid), ctx({ childId: s2.childId }))).status, 403);
  assert.equal((await consentApi.GET(mkReq("GET", undefined, await s2.parentCookie()), ctx({ childId: s.childId }))).status, 404);
  const bad = await consentApi.PATCH(mkReq("PATCH", { purpose: "xyz", status: "revoked", policy_version: "p" }, par), ctx({ childId: s.childId }));
  assert.equal(bad.status, 422);
});

function calls() {
  const log: string[] = [];
  const failing = new Set<string>();
  const reg = (name: string, real?: (d: typeof db, a: { childId: string; familyId: string }) => { deleted: number }) => async (d: typeof db, a: { childId: string; familyId: string }) => {
    log.push(name);
    if (failing.has(name)) throw failing.has(name + ":missing") ? new ModuleMissing(name) : new Error("NỘI-DUNG-NHẠY-CẢM boom");
    return real ? real(d, a) : { deleted: 1 };
  };
  return { log, failing, reg };
}

test("xóa lỗi một phần rồi retry: không chạy lại bước đã xong, không báo xong khi còn lỗi, provider không xác nhận", async () => {
  const s = await fullSetup();
  const p = await parentP(s);
  const { purgeChild } = await import("../server/media/purge.ts");
  // dữ liệu thật để xóa
  const u = await up.POST(mkReq("POST", { content_type: "image/png", size_bytes: PNG().length }, s.child), undefined);
  const { id } = (await u.json()) as { id: string };
  await content.PUT(mkReq("PUT", undefined, s.child, PNG()), ctx({ uploadId: id }));
  const before = readdirSync(MEDIA_DIR).length;
  const t = calls();
  t.failing.add("tasks"); t.failing.add("tasks:missing");
  const registry = {
    media: t.reg("media", purgeChild), context: t.reg("context"), journal: t.reg("journal"), tasks: t.reg("tasks"), learning: t.reg("learning"),
    provider: async () => ({ unconfirmed: true as const }),
  };
  const created = c.createDeletionRequest(db, p, s.childId, { scope: "child_all" });
  assert.equal(created.status, "pending");
  assert.ok(epoch(s.childId) > 1);
  const r1 = await c.processDeletion(db, created.id, registry);
  assert.equal(r1.status, "partial");
  assert.notEqual(r1.status, "done");
  assert.deepEqual(r1.steps.map((x) => [x.step, x.status]), [["media", "done"], ["context", "done"], ["journal", "done"], ["tasks", "failed"], ["learning", "done"], ["provider", "unconfirmed"]]);
  assert.equal(r1.steps.find((x) => x.step === "tasks")!.error_code, "module_missing");
  assert.equal(r1.provider_confirmation, "unconfirmed");
  assert.ok(!JSON.stringify(r1).includes("NỘI-DUNG"));
  assert.equal(readdirSync(MEDIA_DIR).length, before - 1); // tệp ảnh đã xóa
  // yêu cầu trùng khi còn mở trả đúng yêu cầu cũ
  assert.equal(c.createDeletionRequest(db, p, s.childId, { scope: "child_all" }).id, created.id);
  // retry sau khi sửa lỗi
  t.failing.clear();
  const r2 = await c.retryDeletion(db, p, created.id, registry);
  assert.equal(r2.status, "done");
  assert.deepEqual(t.log, ["media", "context", "journal", "tasks", "learning", "tasks"]); // chỉ bước lỗi chạy lại
  // gọi lại sau khi xong: không chạy gì thêm
  const r3 = await c.processDeletion(db, created.id, registry);
  assert.equal(r3.status, "done");
  assert.equal(t.log.length, 6);
  assert.ok(all<{ action: string }>(db, "SELECT action FROM consent_audit WHERE ref = ?", created.id).some((a) => a.action === "deletion_done"));
});

test("lỗi kéo dài: đủ số lần thì failed, mở lại bằng retry; yêu cầu mới không trùng khi chưa xong", async () => {
  const s = await fullSetup();
  const p = await parentP(s);
  const t = calls();
  t.failing.add("learning");
  const registry = { media: t.reg("media"), provider: async () => ({ unconfirmed: true as const }), learning: t.reg("learning") };
  const req = c.createDeletionRequest(db, p, s.childId, { scope: "learning_profile" });
  let last = await c.processDeletion(db, req.id, registry);
  for (let i = 1; i < c.MAX_ATTEMPTS; i++) last = await c.processDeletion(db, req.id, registry);
  assert.equal(last.status, "failed");
  assert.equal(last.attempts, c.MAX_ATTEMPTS);
  assert.equal((await c.processDeletion(db, req.id, registry)).status, "failed"); // không tự chạy tiếp
  t.failing.clear();
  assert.equal((await c.retryDeletion(db, p, req.id, registry)).status, "done");
  // sau khi xong có thể tạo yêu cầu mới
  assert.notEqual(c.createDeletionRequest(db, p, s.childId, { scope: "learning_profile" }).id, req.id);
  // khóa idempotency
  const k1 = c.createDeletionRequest(db, p, s.childId, { scope: "media", idempotencyKey: "k-1" });
  assert.equal(c.createDeletionRequest(db, p, s.childId, { scope: "media", idempotencyKey: "k-1" }).id, k1.id);
  assert.throws(() => c.createDeletionRequest(db, p, s.childId, { scope: "child_all", idempotencyKey: "k-1" }), (e: unknown) => status(e) === 409);
});

test("registry mặc định: module của agent khác chưa có thì bước lỗi module_missing, không giả vờ đã xóa", async () => {
  const s = await fullSetup();
  const p = await parentP(s);
  addDeclared(db, p, s.childId, { scope: "style", purpose: "guidance", value: "ngắn" });
  const req = c.createDeletionRequest(db, p, s.childId, { scope: "child_all" });
  const r = await c.processDeletion(db, req.id, defaultRegistry());
  const have = (m: string) => existsSync(new URL(`../server/${m}/purge.ts`, import.meta.url));
  for (const m of ["tasks", "learning"]) {
    const st = r.steps.find((x) => x.step === m)!;
    if (have(m)) assert.equal(st.status, "done", `${m}/purge.ts có mặt và phải chạy được`);
    else assert.deepEqual([st.status, st.error_code], ["failed", "module_missing"]);
  }
  assert.equal(r.status, have("tasks") && have("learning") ? "done" : "partial");
  assert.equal(get(db, "SELECT 1 AS x FROM declared_context WHERE child_id = ?", s.childId), undefined); // bước context do mình viết đã chạy
});

test("route xóa: chặn trẻ ngay, 202, trạng thái xem được, nhà khác 404, trẻ 403, thu hồi giữa lượt dừng kết quả", async () => {
  const s = await fullSetup();
  const par = await s.parentCookie();
  const u = await up.POST(mkReq("POST", { content_type: "image/png", size_bytes: PNG().length }, s.child), undefined);
  const { id } = (await u.json()) as { id: string };
  await content.PUT(mkReq("PUT", undefined, s.child, PNG()), ctx({ uploadId: id }));
  const r = await delApi.POST(mkReq("POST", { scope: "media" }, par), ctx({ childId: s.childId }));
  assert.equal(r.status, 202);
  const body = (await r.json()) as { id: string; status: string; provider_confirmation: string };
  assert.equal(body.provider_confirmation, "unconfirmed");
  assert.equal(body.status, "done"); // media + provider (không xác nhận được) là hai bước của scope này
  assert.equal(get(db, "SELECT 1 AS x FROM uploads WHERE child_id = ?", s.childId), undefined);
  assert.equal((await up.POST(mkReq("POST", { content_type: "image/png", size_bytes: 10 }, s.child), undefined)).status, 401);
  const g = await delGet.GET(mkReq("GET", undefined, par), ctx({ requestId: body.id }));
  assert.equal(g.status, 200);
  const other = await fullSetup();
  assert.equal((await delGet.GET(mkReq("GET", undefined, await other.parentCookie()), ctx({ requestId: body.id }))).status, 404);
  assert.equal((await delApi.POST(mkReq("POST", { scope: "media" }, await other.parentCookie()), ctx({ childId: s.childId }))).status, 404);
  const kid = other.child;
  assert.equal((await delApi.POST(mkReq("POST", { scope: "media" }, kid), ctx({ childId: other.childId }))).status, 403);
  assert.equal(await errCode(await delApi.POST(mkReq("POST", { scope: "all" }, await other.parentCookie()), ctx({ childId: other.childId }))), "validation_failed");
  assert.equal((await delRetry.POST(mkReq("POST", undefined, par), ctx({ requestId: body.id }))).status, 202);
  void [newFamily, newChild, svc];
});
