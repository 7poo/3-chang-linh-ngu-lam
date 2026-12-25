// Vòng 27 (PH07): chống hồ sơ bé trùng thật ở máy chủ bằng Idempotency-Key. Dữ liệu giả.
import test from "node:test";
import assert from "node:assert/strict";
import { getDb, mkReq, fullSetup, requirePrincipal } from "./helpers-a.ts";

const db = getDb();
const { get } = await import("../server/db/index.ts");
const auth = await import("../server/auth/service.ts");
const { POST } = await import("../app/api/family/children/route.ts");
const status = (e: unknown) => (e as { status?: number }).status;
const count = (fam: string) => get<{ n: number }>(db, "SELECT COUNT(*) AS n FROM children WHERE family_id = ?", fam)!.n;

test("PH07: cùng khóa + cùng nội dung -> trả lại đúng hồ sơ cũ, không tạo bản thứ hai, quyền vẫn tắt", async () => {
  const s = await fullSetup();
  const p = requirePrincipal(mkReq("GET", undefined, await s.parentCookie()), { role: "parent" });
  const before = count(p.familyId);
  const a = auth.createChild(db, p, { nickname: "An", age: 9 }, "khoa-thu-nhat-01");
  const b = auth.createChild(db, p, { nickname: "An", age: 9 }, "khoa-thu-nhat-01");
  assert.equal(a.replayed, false);
  assert.equal(b.replayed, true);
  assert.equal(b.id, a.id);
  assert.equal(count(p.familyId), before + 1);
  assert.equal(get<{ n: number }>(db, "SELECT COUNT(*) AS n FROM consents WHERE child_id = ? AND granted = 1", a.id)!.n, 0);
  assert.equal(get<{ n: number }>(db, "SELECT COUNT(*) AS n FROM consents WHERE child_id = ?", a.id)!.n, 7, "không nhân đôi dòng đồng ý");
  assert.deepEqual(db.prepare("SELECT purpose FROM consents WHERE child_id = ? ORDER BY purpose").all(a.id).map((r) => (r as { purpose: string }).purpose), ["companion", "companion_ai", "growth_journal", "guidance", "learning_profile", "photo", "tutor_ai"]);
});

test("PH07: cùng khóa nhưng khác nội dung -> 409 idempotency_conflict; khóa lạ -> hồ sơ mới; không khóa -> hành vi cũ; khóa sai dạng -> 400", async () => {
  const s = await fullSetup();
  const p = requirePrincipal(mkReq("GET", undefined, await s.parentCookie()), { role: "parent" });
  const a = auth.createChild(db, p, { nickname: "An", age: 9 }, "khoa-hai-0002");
  assert.throws(() => auth.createChild(db, p, { nickname: "Bình", age: 9 }, "khoa-hai-0002"), (e) => status(e) === 409);
  assert.throws(() => auth.createChild(db, p, { nickname: "An", age: 10 }, "khoa-hai-0002"), (e) => status(e) === 409);
  const other = auth.createChild(db, p, { nickname: "An", age: 9 }, "khoa-khac-0003");
  assert.notEqual(other.id, a.id);
  const n = count(p.familyId);
  auth.createChild(db, p, { nickname: "An", age: 9 });
  auth.createChild(db, p, { nickname: "An", age: 9 });
  assert.equal(count(p.familyId), n + 2, "không có khóa thì không gộp");
  assert.throws(() => auth.createChild(db, p, { nickname: "An", age: 9 }, "ngan"), (e) => status(e) === 400);
});

test("PH07: khóa chỉ có hiệu lực trong từng gia đình (nhà khác dùng cùng khóa vẫn tạo hồ sơ riêng)", async () => {
  const s1 = await fullSetup(), s2 = await fullSetup();
  const p1 = requirePrincipal(mkReq("GET", undefined, await s1.parentCookie()), { role: "parent" });
  const p2 = requirePrincipal(mkReq("GET", undefined, await s2.parentCookie()), { role: "parent" });
  const a = auth.createChild(db, p1, { nickname: "An", age: 9 }, "khoa-chung-0004");
  const b = auth.createChild(db, p2, { nickname: "An", age: 9 }, "khoa-chung-0004");
  assert.notEqual(a.id, b.id);
  assert.equal(b.replayed, false);
});

test("PH07: route POST /api/family/children mất phản hồi rồi gửi lại cùng khóa -> 201 rồi 200, đúng một hồ sơ, không lộ replayed", async () => {
  const s = await fullSetup();
  const cookie = await s.parentCookie();
  const p = requirePrincipal(mkReq("GET", undefined, cookie), { role: "parent" });
  const before = count(p.familyId);
  const send = () => {
    const r = mkReq("POST", { nickname: "Mai", age: 10 }, cookie);
    r.headers.set("idempotency-key", "khoa-route-0005");
    return POST(r, undefined);
  };
  const r1 = await send(), r2 = await send();
  assert.equal(r1.status, 201);
  assert.equal(r2.status, 200);
  const j1 = await r1.json() as { child: Record<string, unknown> }, j2 = await r2.json() as { child: Record<string, unknown> };
  assert.equal(j2.child.id, j1.child.id);
  assert.equal("replayed" in j1.child, false);
  assert.equal(count(p.familyId), before + 1);
});
