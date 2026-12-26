import test from "node:test";
import assert from "node:assert/strict";
import { childCookie, ctx, fullSetup, getDb, mkReq, newChild, parentLogin, requirePrincipal } from "./helpers-a.ts";
import { get, run } from "../server/db/index.ts";
import { DIARY_LIMIT, DIARY_RETENTION_MS, purgeExpiredDiary } from "../server/journal/private-diary.ts";
import { createDeletionRequest, processDeletion } from "../server/consent/service.ts";
import { setClock } from "../server/clock.ts";
import * as diary from "../app/api/private-diary/route.ts";
import * as entry from "../app/api/private-diary/[entryId]/route.ts";
import * as consent from "../app/api/consent/[childId]/route.ts";
import * as day from "../app/api/lac/journey/day/route.ts";
import * as unlock from "../app/api/private-diary/unlock/route.ts";
import * as account from "../app/api/family/children/[childId]/account/route.ts";

const db = getDb();
const purposes = ["guidance", "growth_journal"];
const save = (cookie: string, text = "Nội dung giả") => diary.POST(mkReq("POST", { text }, cookie), undefined);
const list = (cookie: string) => diary.GET(mkReq("GET", undefined, cookie), undefined);
const remove = (cookie: string, id: string) => entry.DELETE(mkReq("DELETE", undefined, cookie), ctx({ entryId: id }));
const PIN = "2580";
const open = (cookie: string, pin = PIN) => unlock.POST(mkReq("POST", { pin }, cookie), undefined);
const withPin = async (parent: string, childId: string) => assert.equal((await account.POST(mkReq("POST", { pin: PIN }, parent), ctx({ childId }))).status, 201);
const count = (id: string) => get<{ n: number }>(db, "SELECT COUNT(*) AS n FROM private_diary_entries WHERE child_id = ?", id)!.n;

test("chỉ phiên trẻ đọc, ghi, xóa; cách ly trẻ cùng nhà và phụ huynh", async () => {
  const s = await fullSetup(purposes);
  const r = await save(s.child);
  assert.equal(r.status, 201);
  const item = ((await r.json()) as { entry: { id: string } }).entry;
  const parent = await s.parentCookie();
  assert.equal((await list(s.child)).status, 403, "chưa mở khóa thì không đọc được");
  assert.equal((await remove(s.child, item.id)).status, 403);
  assert.equal((await open(s.child)).status, 409, "chưa có mã riêng");
  await withPin(parent, s.childId);
  assert.equal((await open(s.child, "0000")).status, 403);
  assert.equal((await open(s.child)).status, 200);
  assert.equal((await list(s.child)).status, 200);
  assert.equal((await unlock.DELETE(mkReq("DELETE", undefined, s.child), undefined)).status, 200);
  assert.equal((await list(s.child)).status, 403);
  assert.equal((await open(s.child)).status, 200);
  const before = Date.now();
  try { setClock(() => before + 5 * 60_000 + 1); assert.equal((await list(s.child)).status, 403, "quá 5 phút"); } finally { setClock(); }
  assert.equal((await list(parent)).status, 403);
  assert.equal((await save(parent)).status, 403);
  assert.equal((await remove(parent, item.id)).status, 403);
  const parentDay = await day.GET(mkReq("GET", undefined, parent, undefined, `http://x.test/api/lac/journey/day?child=${s.childId}`), undefined);
  assert.equal(parentDay.status, 200);
  assert.doesNotMatch(await parentDay.text(), /Nội dung giả/);
  const forged = mkReq("POST", { text: "giả" }, s.child);
  forged.headers.set("origin", "https://other.example");
  assert.equal((await diary.POST(forged, undefined)).status, 403);
  const siblingId = await newChild(parent, purposes);
  const sibling = await childCookie(parent, siblingId);
  assert.equal((await list(sibling)).status, 403);
  await withPin(await s.parentCookie(), siblingId);
  assert.equal((await open(sibling)).status, 200);
  assert.deepEqual((await (await list(sibling)).json()).entries, []);
  assert.equal((await remove(sibling, item.id)).status, 404);
  assert.equal(count(s.childId), 1);
  const freshParent = await parentLogin(s.login);
  const freshChild = await childCookie(freshParent, s.childId);
  assert.equal((await list(freshChild)).status, 403, "phiên mới phải mở khóa lại");
  assert.equal((await open(freshChild)).status, 200);
  assert.equal((await remove(freshChild, item.id)).status, 200);
  assert.equal(count(s.childId), 0);
});

test("không có đồng ý, thu hồi và xóa hồ sơ", async () => {
  const no = await fullSetup(["guidance"]);
  assert.equal((await save(no.child)).status, 403);
  assert.equal((await list(no.child)).status, 403);
  const s = await fullSetup(purposes);
  await save(s.child);
  const parent = await s.parentCookie();
  assert.equal((await consent.PATCH(mkReq("PATCH", { purpose: "growth_journal", status: "revoked", policy_version: "p0.1" }, parent), ctx({ childId: s.childId }))).status, 200);
  assert.equal(count(s.childId), 0);
  assert.notEqual((await list(s.child)).status, 200);
  const d = await fullSetup(purposes);
  await save(d.child);
  const pCookie = await d.parentCookie();
  const p = requirePrincipal(mkReq("GET", undefined, pCookie), { role: "parent" });
  const request = createDeletionRequest(db, p, d.childId, { scope: "child_all" });
  assert.equal((await processDeletion(db, request.id)).status, "done");
  assert.equal(count(d.childId), 0);
});

test("hết hạn bị xóa khi dọn, không ghi thêm khi đầy", async () => {
  const s = await fullSetup(purposes);
  await save(s.child);
  const at = Date.now();
  try {
    setClock(() => at + DIARY_RETENTION_MS + 1);
    assert.equal(purgeExpiredDiary(db), 1);
    assert.equal(count(s.childId), 0);
  } finally { setClock(); }
  const family = get<{ family_id: string }>(db, "SELECT family_id FROM children WHERE id = ?", s.childId)!.family_id;
  for (let i = 0; i < DIARY_LIMIT; i++) run(db, "INSERT INTO private_diary_entries (id, family_id, child_id, text, created_at, expires_at) VALUES (?, ?, ?, ?, ?, ?)", `limit-${i}`, family, s.childId, "giả", at, at + DIARY_RETENTION_MS);
  assert.equal((await save(s.child)).status, 409);
  assert.equal(count(s.childId), DIARY_LIMIT);
});

test("gợi ý và nét vẽ được kiểm chặt; sai mã nhiều lần thì khóa", async () => {
  const s = await fullSetup(purposes);
  const post = (body: unknown) => diary.POST(mkReq("POST", body as Record<string, unknown>, s.child), undefined);
  const stroke = { c: "#6d4aa8", w: 4, p: [0, 0, 1000, 500] };
  assert.equal((await post({ strokes: [stroke], prompt: "uoc" })).status, 201);
  for (const bad of [{}, { text: "a", prompt: "khac" }, { strokes: [{ ...stroke, c: "red" }] }, { strokes: [{ ...stroke, w: 0 }] }, { strokes: [{ ...stroke, p: [1] }] },
    { strokes: [{ ...stroke, p: [1, 1001] }] }, { strokes: [{ ...stroke, p: [1.5, 2] }] }, { strokes: "x" }]) {
    assert.equal((await post(bad)).status, 400, JSON.stringify(bad));
  }
  assert.equal((await post({ strokes: [{ ...stroke, p: Array(16000).fill(1000) }] })).status, 413);
  await withPin(await s.parentCookie(), s.childId);
  const child = await childCookie(await s.parentCookie(), s.childId);
  for (let i = 0; i < 5; i++) assert.equal((await open(child, "1111")).status, 403);
  assert.equal((await open(child)).status, 429, "đang khóa thì mã đúng cũng từ chối");
});
