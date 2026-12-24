// Vòng 16: chống dò PIN đồng thời, cô lập phiên ở child-login. Dữ liệu giả.
import test from "node:test";
import assert from "node:assert/strict";

process.env.LAC_DB = ":memory:";
process.env.LAC_SESSION_SECRET = "test-secret-test-secret-test-secret-123";
delete process.env.LAC_ENV;

const { getDb, get } = await import("../server/db/index.ts");
const { EXPECT_HEADER } = await import("../server/auth/principal.ts");
const reg = await import("../app/api/auth/register/route.ts");
const childLogin = await import("../app/api/auth/child-login/route.ts");
const children = await import("../app/api/family/children/route.ts");
const consents = await import("../app/api/family/children/[childId]/consents/route.ts");
const account = await import("../app/api/family/children/[childId]/account/route.ts");

const db = getDb();
let n = 0, ipN = 0;
const freshIp = () => `10.9.${Math.floor(++ipN / 250)}.${ipN % 250}`;
const req = (method: string, body?: unknown, cookie?: string, ip?: string, extra: Record<string, string> = {}) =>
  new Request("http://x.test/api", { method, headers: { ...(body ? { "content-type": "application/json" } : {}), ...(cookie ? { cookie } : {}), ...(ip ? { "x-forwarded-for": ip } : {}), ...extra }, body: body ? JSON.stringify(body) : undefined });
const cookieOf = (r: Response) => (r.headers.get("set-cookie") ?? "").split(";")[0];
const ctx = (childId: string) => ({ params: Promise.resolve({ childId }) });
const doLogin = (l: string, pin: string, cookie?: string, extra?: Record<string, string>) => childLogin.POST(req("POST", { login: l, pin }, cookie, freshIp(), extra), undefined);

async function setup() {
  const r = await reg.POST(req("POST", { login: `r16${++n}`, pin: "123456", familyName: "Nhà thử" }), undefined);
  const parent = cookieOf(r);
  const c = await children.POST(req("POST", { nickname: "Bé thử", age: 9 }, parent), undefined);
  const childId = ((await c.json()) as { child: { id: string } }).child.id;
  await consents.PUT(req("PUT", { purpose: "guidance", granted: true }, parent), ctx(childId));
  const a = await account.POST(req("POST", { pin: "2468" }, parent), ctx(childId));
  const acc = (await a.json()) as { login: string; pin: string };
  return { parent, childId, ...acc };
}

test("P1-a: nhiều yêu cầu sai song song không vượt 5 lần thử; PIN đúng song song với đợt sai bị từ chối", async () => {
  const s = await setup();
  const rs = await Promise.all(Array.from({ length: 14 }, (_, i) => doLogin(s.login, `99${String(i).padStart(2, "0")}`)));
  const codes = await Promise.all(rs.map(async (r) => ((await r.json()) as { error: { code: string } }).error.code));
  assert.ok(codes.filter((c) => c === "bad_credentials").length <= 5, `quá 5 lượt thử: ${codes.join(",")}`);
  assert.ok(codes.includes("login_locked"));
  // Đang khóa: PIN đúng cũng bị từ chối.
  const ok = await doLogin(s.login, s.pin);
  assert.equal(ok.status, 429);
});

test("P1-a: 5 lượt sai đang chạy + 1 lượt PIN đúng cùng lúc thì lượt đúng không được cấp phiên", async () => {
  const s = await setup();
  const rs = await Promise.all([...Array.from({ length: 5 }, (_, i) => doLogin(s.login, `77${i}7`)), doLogin(s.login, s.pin)]);
  assert.notEqual(rs[5].status, 201);
  const row = get<{ n: number }>(db, "SELECT COUNT(*) AS n FROM child_sessions WHERE child_id = ?", s.childId)!;
  assert.equal(row.n, 0);
});

test("P1-a: đăng nhập đúng sau vài lần sai vẫn được và đặt lại bộ đếm", async () => {
  const s = await setup();
  for (let i = 0; i < 3; i++) assert.equal((await doLogin(s.login, "1357")).status, 401);
  assert.equal((await doLogin(s.login, s.pin)).status, 201);
  const row = get<{ failed_attempts: number }>(db, "SELECT failed_attempts FROM child_accounts WHERE child_id = ?", s.childId)!;
  assert.equal(row.failed_attempts, 0);
});

test("P1-c: phiên phụ huynh còn sống nhưng tab gửi danh tính cũ vẫn bị chặn 409 device_has_parent, không ghi đè cookie", async () => {
  const s = await setup();
  const stale = await doLogin(s.login, s.pin, s.parent, { [EXPECT_HEADER]: "parent|khac||1" });
  assert.equal(stale.status, 409);
  assert.equal(((await stale.json()) as { error: { code: string } }).error.code, "device_has_parent");
  assert.equal(stale.headers.get("set-cookie"), null);
  const plain = await doLogin(s.login, s.pin, s.parent);
  assert.equal(plain.status, 409);
});

test("P1-c: cookie hỏng/không có phiên vẫn đăng nhập được bình thường", async () => {
  const s = await setup();
  assert.equal((await doLogin(s.login, s.pin, "lac_session=rac")).status, 201);
});
