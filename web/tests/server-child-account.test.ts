// Tài khoản riêng của bé: hai luồng, hai tài khoản, hai thiết bị. Dữ liệu giả.
import test from "node:test";
import assert from "node:assert/strict";

process.env.LAC_DB = ":memory:";
process.env.LAC_SESSION_SECRET = "test-secret-test-secret-test-secret-123";
delete process.env.LAC_ENV;

const { getDb, run, all } = await import("../server/db/index.ts");
const { setClock } = await import("../server/clock.ts");
const { requirePrincipal } = await import("../server/auth/principal.ts");
const { seedDemo, DEMO } = await import("../scripts/seed-demo.ts");
const reg = await import("../app/api/auth/register/route.ts");
const login = await import("../app/api/auth/login/route.ts");
const me = await import("../app/api/auth/me/route.ts");
const childLogin = await import("../app/api/auth/child-login/route.ts");
const children = await import("../app/api/family/children/route.ts");
const consents = await import("../app/api/family/children/[childId]/consents/route.ts");
const account = await import("../app/api/family/children/[childId]/account/route.ts");
const resetPin = await import("../app/api/family/children/[childId]/account/reset-pin/route.ts");
const sessionRoute = await import("../app/api/family/children/[childId]/session/route.ts");

const db = getDb();
let n = 0, ipN = 0;
const freshIp = () => `10.1.${Math.floor(++ipN / 250)}.${ipN % 250}`;
const req = (method: string, body?: unknown, cookie?: string, ip?: string) =>
  new Request("http://x.test/api", { method, headers: { ...(body ? { "content-type": "application/json" } : {}), ...(cookie ? { cookie } : {}), ...(ip ? { "x-forwarded-for": ip } : {}) }, body: body ? JSON.stringify(body) : undefined });
const cookieOf = (r: Response) => (r.headers.get("set-cookie") ?? "").split(";")[0];
const ctx = (childId: string) => ({ params: Promise.resolve({ childId }) });
const err = async (r: Response) => ((await r.json()) as { error: { code: string; message: string } }).error;
const thrown = (fn: () => unknown) => { try { fn(); } catch (e) { return e as { status: number; code: string }; } return null; };

async function setup(consent: string[] = ["guidance", "photo"]) {
  const r = await reg.POST(req("POST", { login: `cacc${++n}`, pin: "123456", familyName: "Nhà thử" }), undefined);
  const parent = cookieOf(r);
  const c = await children.POST(req("POST", { nickname: "Bé thử", age: 9 }, parent), undefined);
  const childId = ((await c.json()) as { child: { id: string } }).child.id;
  for (const purpose of consent) await consents.PUT(req("PUT", { purpose, granted: true }, parent), ctx(childId));
  return { parent, childId };
}
type Created = { childId: string; login: string; pin: string };
async function mk(s: { parent: string; childId: string }, body: object = {}) {
  const r = await account.POST(req("POST", body, s.parent), ctx(s.childId));
  assert.equal(r.status, 201);
  return (await r.json()) as Created;
}
const doLogin = (l: string, pin: string, ip = freshIp(), cookie?: string) => childLogin.POST(req("POST", { login: l, pin }, cookie, ip), undefined);

test("hợp lệ: ba mẹ tạo tài khoản bé, bé đăng nhập ở máy riêng, hai phiên cùng hoạt động", async () => {
  const s = await setup();
  const a = await mk(s);
  assert.match(a.login, /^be-\d{4}$/);
  assert.match(a.pin, /^\d{6}$/);
  const r = await doLogin(a.login, a.pin);
  assert.equal(r.status, 201);
  const child = cookieOf(r);
  assert.match(r.headers.get("set-cookie")!, /HttpOnly/);
  assert.notEqual(child, s.parent);
  const p = requirePrincipal(req("GET", undefined, child), { role: "child", purpose: "guidance" });
  assert.equal(p.childId, s.childId);
  assert.equal(((await (await me.GET(req("GET", undefined, s.parent), undefined)).json()) as { role: string }).role, "parent");
  assert.equal(((await (await me.GET(req("GET", undefined, child), undefined)).json()) as { role: string }).role, "child");
  const st = (await (await account.GET(req("GET", undefined, s.parent), ctx(s.childId))).json()) as { exists: boolean; login: string; devices: unknown[]; pin?: string };
  assert.equal(st.exists, true);
  assert.equal(st.login, a.login);
  assert.equal(st.devices.length, 1);
  assert.equal(st.pin, undefined);
  assert.ok(!JSON.stringify(st).includes(a.pin));
});

test("tên đăng nhập tự chọn: không phân biệt hoa thường, trùng toàn hệ thống (kể cả tên phụ huynh) bị từ chối, sai dạng bị từ chối", async () => {
  const s = await setup(), s2 = await setup();
  const a = await mk(s, { login: "BeMit-77", pin: "4821" });
  assert.equal(a.login, "bemit-77");
  assert.equal((await doLogin("BEMIT-77", "4821")).status, 201);
  const dup = await account.POST(req("POST", { login: "bemit-77" }, s2.parent), ctx(s2.childId));
  assert.equal(dup.status, 409);
  assert.equal((await err(dup)).code, "login_taken");
  const clash = await account.POST(req("POST", { login: "cacc1" }, s2.parent), ctx(s2.childId)); // trùng tên đăng nhập phụ huynh
  assert.equal(clash.status, 409);
  for (const bad of ["ab", "có dấu", "a b c", "x".repeat(31), "-abc"]) assert.equal((await account.POST(req("POST", { login: bad }, s2.parent), ctx(s2.childId))).status, 422, bad);
});

test("PIN: 4–6 số, PIN dễ đoán bị từ chối, CSDL chỉ giữ băm", async () => {
  const s = await setup();
  for (const bad of ["123", "1234567", "12ab", "1111", "1234", "654321"]) assert.equal((await account.POST(req("POST", { pin: bad }, s.parent), ctx(s.childId))).status, 422, bad);
  const a = await mk(s, { pin: "1357" });
  const row = all<{ pin_hash: string }>(db, "SELECT pin_hash FROM child_accounts WHERE child_id = ?", s.childId)[0];
  assert.match(row.pin_hash, /^scrypt\$/);
  assert.ok(!row.pin_hash.includes(a.pin));
  const dup = await account.POST(req("POST", {}, s.parent), ctx(s.childId));
  assert.equal(dup.status, 409);
  assert.equal((await err(dup)).code, "account_exists");
});

test("sai thông tin: tên lạ, PIN sai, tài khoản tạm khóa đều trả cùng một lỗi chung", async () => {
  const s = await setup();
  const a = await mk(s);
  const unknown = await doLogin("khong-co-ai", "135790");
  const wrongPin = await doLogin(a.login, a.pin === "135790" ? "246801" : "135790");
  assert.equal(unknown.status, 401);
  assert.equal(wrongPin.status, 401);
  const eUnknown = await err(unknown);
  assert.deepEqual(eUnknown, await err(wrongPin));
  assert.equal(unknown.headers.get("set-cookie"), null);
  assert.equal((await account.PATCH(req("PATCH", { disabled: true }, s.parent), ctx(s.childId))).status, 200);
  const off = await doLogin(a.login, a.pin);
  assert.equal(off.status, 401);
  assert.deepEqual(await err(off), eUnknown);
});

test("khóa theo tài khoản: 5 lần sai thì khóa, kể cả PIN đúng; hết hạn khóa vào lại được", async () => {
  const s = await setup();
  const a = await mk(s, { pin: "2468" });
  for (let i = 0; i < 5; i++) assert.equal((await doLogin(a.login, "9999", freshIp())).status, 401);
  const locked = await doLogin(a.login, "2468", freshIp());
  assert.equal(locked.status, 429);
  assert.equal((await err(locked)).code, "login_locked");
  const t0 = Date.now();
  setClock(() => t0 + 6 * 60_000);
  try { assert.equal((await doLogin(a.login, "2468", freshIp())).status, 201); } finally { setClock(); }
});

test("khóa theo IP: sai quá nhiều từ một IP thì mọi lần thử bị khóa, IP khác không bị", async () => {
  const s = await setup();
  const a = await mk(s, { pin: "2468" });
  const ip = freshIp();
  for (let i = 0; i < 10; i++) assert.equal((await doLogin(`nobody${i}`, "9999", ip)).status, 401);
  const r = await doLogin(a.login, "2468", ip);
  assert.equal(r.status, 429);
  assert.equal(r.headers.get("set-cookie"), null);
  assert.equal((await doLogin(a.login, "2468", freshIp())).status, 201);
});

test("không bao giờ cấp vai phụ huynh; tham số lạ trong body bị bỏ qua", async () => {
  const s = await setup();
  const a = await mk(s, { pin: "2468" });
  const r = await childLogin.POST(req("POST", { login: a.login, pin: "2468", role: "parent", childId: "khac", familyId: "khac" }, undefined, freshIp()), undefined);
  assert.equal(r.status, 201);
  const child = cookieOf(r);
  assert.equal(thrown(() => requirePrincipal(req("GET", undefined, child), { role: "parent" }))?.status, 403);
  assert.equal(requirePrincipal(req("GET", undefined, child), { role: "child" }).childId, s.childId);
  assert.equal(all<{ n: number }>(db, "SELECT COUNT(*) AS n FROM parent_sessions WHERE family_id = (SELECT family_id FROM children WHERE id = ?)", s.childId)[0].n, 1);
  // phiên bé không quản lý được tài khoản
  assert.equal((await account.POST(req("POST", {}, child), ctx(s.childId))).status, 403);
  assert.equal((await account.GET(req("GET", undefined, child), ctx(s.childId))).status, 403);
  assert.equal((await resetPin.POST(req("POST", {}, child), ctx(s.childId))).status, 403);
});

test("máy đang đăng nhập ba mẹ không đăng nhập bé (không đè phiên ba mẹ)", async () => {
  const s = await setup();
  const a = await mk(s, { pin: "2468" });
  const r = await doLogin(a.login, "2468", freshIp(), s.parent);
  assert.equal(r.status, 409);
  assert.equal(r.headers.get("set-cookie"), null);
});

test("sai gia đình: ba mẹ nhà khác không tạo/xem/đặt lại/xóa tài khoản của bé nhà này", async () => {
  const a = await setup(), b = await setup();
  await mk(a, { pin: "2468" });
  assert.equal((await account.GET(req("GET", undefined, b.parent), ctx(a.childId))).status, 404);
  assert.equal((await account.POST(req("POST", {}, b.parent), ctx(a.childId))).status, 404);
  assert.equal((await account.PATCH(req("PATCH", { disabled: true }, b.parent), ctx(a.childId))).status, 404);
  assert.equal((await resetPin.POST(req("POST", {}, b.parent), ctx(a.childId))).status, 404);
  assert.equal((await account.DELETE(req("DELETE", undefined, b.parent), ctx(a.childId))).status, 404);
  assert.equal((await account.POST(req("POST", {}, ""), ctx(a.childId))).status, 401);
});

test("đăng xuất máy của con (thu hồi) cắt phiên bé ngay, phiên ba mẹ không đổi, bé đăng nhập lại được", async () => {
  const s = await setup();
  const a = await mk(s, { pin: "2468" });
  const child = cookieOf(await doLogin(a.login, "2468"));
  assert.equal((await sessionRoute.DELETE(req("DELETE", undefined, s.parent), ctx(s.childId))).status, 200);
  assert.equal(thrown(() => requirePrincipal(req("GET", undefined, child), { role: "child" }))?.status, 401);
  requirePrincipal(req("GET", undefined, s.parent), { role: "parent" });
  assert.equal((await doLogin(a.login, "2468")).status, 201);
});

test("tạm khóa cắt phiên đang mở, bật lại thì vào được", async () => {
  const s = await setup();
  const a = await mk(s, { pin: "2468" });
  const child = cookieOf(await doLogin(a.login, "2468"));
  assert.equal((await account.PATCH(req("PATCH", { disabled: true }, s.parent), ctx(s.childId))).status, 200);
  assert.equal(thrown(() => requirePrincipal(req("GET", undefined, child), { role: "child" }))?.status, 401);
  assert.equal((await doLogin(a.login, "2468")).status, 401);
  assert.equal((await account.PATCH(req("PATCH", { disabled: false }, s.parent), ctx(s.childId))).status, 200);
  assert.equal((await doLogin(a.login, "2468")).status, 201);
});

test("đặt lại PIN: PIN mới hiện một lần, PIN cũ và phiên cũ vô hiệu, mở khóa đếm sai", async () => {
  const s = await setup();
  const a = await mk(s, { pin: "2468" });
  const child = cookieOf(await doLogin(a.login, "2468"));
  for (let i = 0; i < 5; i++) await doLogin(a.login, "9999");
  const r = await resetPin.POST(req("POST", {}, s.parent), ctx(s.childId));
  assert.equal(r.status, 200);
  const { pin } = (await r.json()) as { pin: string };
  assert.match(pin, /^\d{6}$/);
  assert.notEqual(pin, "2468");
  assert.equal(thrown(() => requirePrincipal(req("GET", undefined, child), { role: "child" }))?.status, 401);
  assert.equal((await doLogin(a.login, "2468")).status, 401);
  assert.equal((await doLogin(a.login, pin)).status, 201);
  const st = JSON.stringify(await (await account.GET(req("GET", undefined, s.parent), ctx(s.childId))).json());
  assert.ok(!st.includes(pin));
});

test("xóa tài khoản bé: cắt phiên, không đăng nhập được nữa, tên đăng nhập dùng lại được", async () => {
  const s = await setup();
  const a = await mk(s, { pin: "2468" });
  const child = cookieOf(await doLogin(a.login, "2468"));
  assert.equal((await account.DELETE(req("DELETE", undefined, s.parent), ctx(s.childId))).status, 200);
  assert.equal(thrown(() => requirePrincipal(req("GET", undefined, child), { role: "child" }))?.status, 401);
  assert.equal((await doLogin(a.login, "2468")).status, 401);
  assert.equal(((await (await account.GET(req("GET", undefined, s.parent), ctx(s.childId))).json()) as { exists: boolean }).exists, false);
  assert.equal((await account.POST(req("POST", { login: a.login, pin: "2468" }, s.parent), ctx(s.childId))).status, 201);
});

test("phạm vi theo đồng ý hiện hành: thu hồi đồng ý cắt phiên; đăng nhập sau đó không mang mục đã tắt", async () => {
  const s = await setup(["guidance", "photo"]);
  const a = await mk(s, { pin: "2468" });
  const child = cookieOf(await doLogin(a.login, "2468"));
  await consents.PUT(req("PUT", { purpose: "photo", granted: false }, s.parent), ctx(s.childId));
  assert.equal(thrown(() => requirePrincipal(req("GET", undefined, child), { role: "child" }))?.status, 401);
  const p = requirePrincipal(req("GET", undefined, cookieOf(await doLogin(a.login, "2468"))), { role: "child" });
  assert.deepEqual(p.purposes, ["guidance"]);
});

test("thời lượng phiên: sessionMinutes 1–120, hết hạn thì bé về đăng nhập, ghép lại thay máy cũ", async () => {
  const s = await setup();
  assert.equal((await account.POST(req("POST", { sessionMinutes: 500 }, s.parent), ctx(s.childId))).status, 400);
  const a = await mk(s, { pin: "2468", sessionMinutes: 15 });
  const c1 = cookieOf(await doLogin(a.login, "2468"));
  const t0 = Date.now();
  setClock(() => t0 + 16 * 60_000);
  try { assert.equal(thrown(() => requirePrincipal(req("GET", undefined, c1), { role: "child" }))?.code, "session_expired"); } finally { setClock(); }
  const c2 = cookieOf(await doLogin(a.login, "2468"));
  const c3 = cookieOf(await doLogin(a.login, "2468"));
  assert.equal(thrown(() => requirePrincipal(req("GET", undefined, c2), { role: "child" }))?.status, 401); // máy cũ bị thay
  requirePrincipal(req("GET", undefined, c3), { role: "child" });
});

test("trẻ đang bị xóa: không đăng nhập; audit có đủ hành động, không chứa PIN", async () => {
  const s = await setup();
  const a = await mk(s, { pin: "2468" });
  await doLogin(a.login, "2468");
  const actions = all<{ action: string; ref: string | null }>(db, "SELECT action, ref FROM consent_audit WHERE child_id = ?", s.childId).map((r) => r.action);
  assert.ok(actions.includes("child_account_created") && actions.includes("child_login"));
  assert.ok(!JSON.stringify(all(db, "SELECT * FROM consent_audit WHERE child_id = ?", s.childId)).includes("2468"));
  run(db, "UPDATE children SET deleting_at = ? WHERE id = ?", Date.now(), s.childId);
  assert.equal((await doLogin(a.login, "2468")).status, 401);
});

test("seed demo: tài khoản bé giả demo-be / 1357 đăng nhập được, phụ huynh demo vẫn đăng nhập được", async () => {
  await seedDemo(db);
  assert.equal(DEMO.childLogin, "demo-be");
  assert.equal(DEMO.childPin, "1357");
  const r = await doLogin("demo-be", "1357");
  assert.equal(r.status, 201);
  assert.equal(requirePrincipal(req("GET", undefined, cookieOf(r)), { role: "child" }).childId, DEMO.childId);
  assert.equal((await login.POST(req("POST", { login: DEMO.login, pin: DEMO.pin }), undefined)).status, 200);
});

test("PH10 (P0): đổi ý ở bước quyền: tắt hết / tắt một công tắc thu hồi THẬT trên máy chủ (GET gia đình)", async () => {
  const consentRoute = await import("../app/api/consent/[childId]/route.ts");
  const family = await import("../app/api/family/route.ts");
  const s = await setup(["guidance", "photo", "learning_profile"]);
  const state = async () => {
    const f = (await (await family.GET(req("GET", undefined, s.parent), undefined)).json()) as { children: { id: string; consents: Record<string, { granted: boolean }> }[] };
    const k = f.children.find((c) => c.id === s.childId)!;
    return ["guidance", "photo", "learning_profile"].map((p) => !!k.consents[p]?.granted);
  };
  assert.deepEqual(await state(), [true, true, true]);
  const revoke = (purpose: string) => consentRoute.PATCH(req("PATCH", { purpose, status: "revoked", policy_version: "p0.1" }, s.parent), ctx(s.childId));
  assert.equal((await revoke("photo")).status, 200);
  assert.deepEqual(await state(), [true, false, true], "tắt một công tắc rồi lưu");
  assert.equal((await revoke("guidance")).status, 200);
  assert.equal((await revoke("learning_profile")).status, 200);
  assert.deepEqual(await state(), [false, false, false], "Để tất cả tắt: sau tải lại GET gia đình cho thấy cả ba tắt");
});

test("seed demo không xóa tài khoản bé của gia đình KHÔNG phải demo trùng tên đăng nhập (Astra: seed phạm vi)", async () => {
  const d = getDb();
  run(d, "DELETE FROM families WHERE id = ?", DEMO.familyId); // gỡ tài khoản demo do bài trước seed
  run(d, "INSERT INTO families (id, name, is_demo, created_at) VALUES ('fam-that-seed', 'Gia đình khác', 0, 1)");
  run(d, "INSERT INTO children (id, family_id, nickname, age, created_at) VALUES ('child-that-seed', 'fam-that-seed', 'Bé khác', 9, 1)");
  run(d, "INSERT INTO child_accounts (child_id, family_id, login, pin_hash, session_minutes, created_at, pin_changed_at) VALUES ('child-that-seed', 'fam-that-seed', ?, 'x', 30, 1, 1)", DEMO.childLogin);
  await assert.rejects(seedDemo(d), /không phải demo/);
  const still = all<{ child_id: string }>(d, "SELECT child_id FROM child_accounts WHERE login = ?", DEMO.childLogin);
  assert.deepEqual(still.map((r) => r.child_id), ["child-that-seed"]);
  run(d, "DELETE FROM families WHERE id = 'fam-that-seed'");
});
