import test from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { childCookie, ctx, fullSetup, getDb, mkReq, newChild, parentLogin, requirePrincipal } from "./helpers-a.ts";
import { run } from "../server/db/index.ts";
import { listChildren } from "../server/auth/service.ts";
import { getTask } from "../server/tasks/service.ts";
import { setClock } from "../server/clock.ts";
import * as photo from "../app/api/tasks/[taskId]/photo/route.ts";
import * as consents from "../app/api/family/children/[childId]/consents/route.ts";
import { createDeletionRequest } from "../server/consent/service.ts";
import { PHOTO_TTL_MS } from "../server/tasks/task-photo.ts";
import * as actions from "../app/api/tasks/[taskId]/actions/route.ts";
import { photoDeadline, schedulePhotoExpiry } from "../components/journey/photo-expiry.ts";

test("ảnh việc: đúng trẻ và nhà, bỏ metadata, thu hồi và xóa, hết hạn", async () => {
  process.env.LAC_AI_MODE = "mock";
  const db = getDb();
  const a = await fullSetup(["photo"]), b = await fullSetup(["photo"]);
  const ap = await parentLogin(a.login), bp = await parentLogin(b.login);
  const aPrincipal = requirePrincipal(mkReq("GET", undefined, ap), { role: "parent" });
  const bPrincipal = requirePrincipal(mkReq("GET", undefined, bp), { role: "parent" });
  run(db, "UPDATE families SET is_demo = 1 WHERE id IN (?, ?)", aPrincipal.familyId, bPrincipal.familyId);
  const siblingId = await newChild(ap, ["photo"]);
  const sibling = await childCookie(ap, siblingId);
  const parent = await parentLogin(a.login);
  const task = "photo-test-task";
  run(db, "INSERT INTO tasks (id, family_id, child_id, title, kind, status, due_date, version, created_at, updated_at) VALUES (?, ?, ?, 'Việc giả', 'hoc', 'assigned', '2026-12-26', 1, 1, 1)", task, aPrincipal.familyId, a.childId);
  const image = await sharp({ create: { width: 4, height: 4, channels: 3, background: "red" } }).jpeg().withMetadata().toBuffer();
  const send = (cookie: string, bytes = image, id = task) => photo.POST(mkReq("POST", undefined, cookie, bytes), ctx({ taskId: id }));
  const read = (cookie: string) => photo.GET(mkReq("GET", undefined, cookie), ctx({ taskId: task }));
  // canPhoto/hasPhoto đi kèm việc, cho cả con và ba mẹ.
  const flags = async (cookie: string) => {
    const p = requirePrincipal(mkReq("GET", undefined, cookie), { role: ["child", "parent"] });
    const t = getTask(db, p, task);
    return [t.canPhoto, t.hasPhoto];
  };
  assert.deepEqual(await flags(a.child), [true, false]);
  assert.deepEqual(await flags(parent), [true, false]);
  run(db, "UPDATE families SET is_demo = 0 WHERE id = ?", aPrincipal.familyId);
  assert.deepEqual(await flags(parent), [false, false]);
  assert.equal(listChildren(db, aPrincipal.familyId)[0].isDemo, false);
  run(db, "UPDATE families SET is_demo = 1 WHERE id = ?", aPrincipal.familyId);
  assert.equal(listChildren(db, aPrincipal.familyId)[0].isDemo, true);
  process.env.LAC_ENV = "real";
  assert.deepEqual(await flags(parent), [false, false]);
  delete process.env.LAC_ENV;
  assert.equal((await send(a.child)).status, 409);
  run(db, "UPDATE tasks SET status = 'child_reported_done', version = 2 WHERE id = ?", task);
  run(db, "INSERT INTO task_events (id, task_id, family_id, child_id, actor, type, version_after, at) VALUES ('first-report', ?, ?, ?, 'child', 'child_report_done', 2, 1)", task, aPrincipal.familyId, a.childId);
  assert.equal((await send(b.child)).status, 404);
  assert.equal((await send(sibling)).status, 404);
  assert.equal((await send(a.child, Buffer.from('invalid'))).status, 422);
  assert.equal((await send(a.child, Buffer.alloc(5 * 1024 * 1024 + 1))).status, 413);
  assert.equal((await send(a.child)).status, 200);
  assert.deepEqual(await flags(parent), [true, true]);
  assert.deepEqual(await flags(a.child), [true, true]);
  assert.equal((await read(bp)).status, 404);
  assert.equal((await read(a.child)).status, 403);
  const result = await read(parent);
  assert.equal(result.status, 200);
  assert.equal(result.headers.get("cache-control"), "no-store, private");
  const meta = await sharp(Buffer.from(await result.arrayBuffer())).metadata();
  assert.equal(meta.format, "jpeg");
  assert.equal(meta.exif, undefined);
  assert.ok(Number(result.headers.get("x-photo-ttl-ms")) > 0);
  const action = async (cookie: string, actionName: string, version: number, reason?: string) => {
    const res = await actions.POST(mkReq("POST", { action: actionName, expected_version: version, client_action_id: `photo-action-${version}-unique`, ...(reason ? { reason } : {}) }, cookie), ctx({ taskId: task }));
    assert.equal(res.status, 200, await res.clone().text());
  };
  let release!: () => void, reading!: () => void;
  const started = new Promise<void>((resolve) => { reading = resolve; });
  const stream = new ReadableStream<Uint8Array>({
    pull(controller) { reading(); return new Promise<void>((resolve) => { release = () => { controller.enqueue(Uint8Array.from(image)); controller.close(); resolve(); }; }); },
  }, { highWaterMark: 0 });
  const pendingRequest = new Request("http://x.test/api", { method: "POST", headers: { cookie: a.child }, body: stream, duplex: "half" } as RequestInit);
  const pendingUpload = photo.POST(pendingRequest, ctx({ taskId: task }));
  await started;
  await action(parent, "parent_confirm", 2);
  assert.equal((await send(a.child)).status, 409, "không gửi sau khi ba mẹ xác nhận");
  assert.equal((await read(parent)).status, 404, "ba mẹ xác nhận thì ảnh bị xóa ngay");
  assert.deepEqual(await flags(parent), [true, false]);
  await action(parent, "reopen_confirmed", 3, "Làm lại");
  await action(a.child, "child_report_done", 4);
  release();
  assert.equal((await pendingUpload).status, 409, "ảnh gửi từ lần báo trước không gắn vào lần báo mới");
  assert.equal((await read(parent)).status, 404, "ảnh lần cũ không xuất hiện ở lần báo mới");
  assert.equal((await send(a.child)).status, 200);
  const originalNow = Date.now;
  // Hạn ảnh (24 giờ) dài hơn phiên ba mẹ (12 giờ): giữ đồng hồ phiên, chỉ đẩy đồng hồ của ảnh.
  setClock(() => originalNow());
  try { Date.now = () => originalNow() + PHOTO_TTL_MS + 1; assert.equal((await read(parent)).status, 404); }
  finally { Date.now = originalNow; setClock(); }
  assert.equal((await send(a.child)).status, 200);
  assert.equal((await consents.PUT(mkReq("PUT", { purpose: "photo", granted: false }, parent), ctx({ childId: a.childId }))).status, 200);
  assert.equal((await read(parent)).status, 404);
  assert.equal((await consents.PUT(mkReq("PUT", { purpose: "photo", granted: true }, parent), ctx({ childId: a.childId }))).status, 200);
  assert.equal((await read(parent)).status, 404);
  assert.deepEqual(await flags(await parentLogin(a.login)), [true, false], "thu hồi rồi cấp lại: ảnh cũ không còn");
  const fresh = await childCookie(parent, a.childId);
  const parent2 = await parentLogin(a.login);
  assert.equal((await send(fresh)).status, 200);
  createDeletionRequest(db, requirePrincipal(mkReq("GET", undefined, parent2), { role: "parent" }), a.childId, { scope: "media" });
  assert.equal((await read(parent2)).status, 404);
});

test("hạn ảnh trên trình duyệt trừ thời gian truyền và tự dọn, kể cả khi tab thức lại", () => {
  assert.equal(photoDeadline("1000", 5000), 6000);
  assert.equal(photoDeadline(null, 5000), 5000);
  let now = 5000, callback: (() => void) | undefined, expired = 0;
  const clock = { now: () => now, set: (fn: () => void) => { callback = fn; return 1 as unknown as ReturnType<typeof setTimeout>; }, clear: () => {} };
  const timer = schedulePhotoExpiry(6000, () => expired++, clock);
  now = 6001;
  timer.check();
  assert.equal(expired, 1);
  callback?.();
  assert.equal(expired, 1);
  timer.cancel();
});
