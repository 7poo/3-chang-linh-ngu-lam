import test from "node:test";
import assert from "node:assert/strict";

process.env.LAC_DB = ":memory:";
process.env.LAC_SESSION_SECRET = "test-secret-test-secret-test-secret-123";
delete process.env.LAC_ENV;

const { getDb, migrate, openDb, all, run } = await import("../server/db/index.ts");
const { setClock } = await import("../server/clock.ts");
const { requirePrincipal, resolveSession } = await import("../server/auth/principal.ts");
const { runGuarded, checkAccess } = await import("../server/auth/guard.ts");
const { seedDemo } = await import("../scripts/seed-demo.ts");
const reg = await import("../app/api/auth/register/route.ts");
const login = await import("../app/api/auth/login/route.ts");
const me = await import("../app/api/auth/me/route.ts");
const logout = await import("../app/api/auth/logout/route.ts");
const toParent = await import("../app/api/auth/switch-to-parent/route.ts");
const family = await import("../app/api/family/route.ts");
const children = await import("../app/api/family/children/route.ts");
const consents = await import("../app/api/family/children/[childId]/consents/route.ts");
const session = await import("../app/api/family/children/[childId]/session/route.ts");
const health = await import("../app/api/health/route.ts");

const db = getDb();
let n = 0;
const req = (method: string, body?: unknown, cookie?: string, url = "http://x.test/api") =>
  new Request(url, { method, headers: { ...(body ? { "content-type": "application/json" } : {}), ...(cookie ? { cookie } : {}) }, body: body ? JSON.stringify(body) : undefined });
const cookieOf = (r: Response) => (r.headers.get("set-cookie") ?? "").split(";")[0];
const ctx = (childId: string) => ({ params: Promise.resolve({ childId }) });
const errCode = async (r: Response) => ((await r.json()) as { error: { code: string } }).error.code;

async function setup(consent: string[] = ["guidance", "photo"]) {
  const login_ = `user${++n}`;
  const r = await reg.POST(req("POST", { login: login_, pin: "123456", familyName: "Nhà thử" }), undefined);
  assert.equal(r.status, 201);
  let parent = cookieOf(r);
  const c = await children.POST(req("POST", { nickname: "Bé thử", age: 9 }, parent), undefined);
  const childId = ((await c.json()) as { child: { id: string } }).child.id;
  for (const purpose of consent) {
    assert.equal((await consents.PUT(req("PUT", { purpose, granted: true }, parent), ctx(childId))).status, 200);
  }
  return { login: login_, parent, childId };
}
const issue = async (parent: string, childId: string, body: object = {}) => session.POST(req("POST", body, parent), ctx(childId));

test("hợp lệ: đăng ký, tạo trẻ, đồng ý, cấp phiên trẻ, principal do server suy ra", async () => {
  const s = await setup();
  assert.equal((await health.GET(req("GET"), undefined)).status, 200);
  const r = await issue(s.parent, s.childId);
  assert.equal(r.status, 201);
  const child = cookieOf(r);
  assert.match(r.headers.get("set-cookie")!, /HttpOnly/);
  const p = requirePrincipal(req("GET", undefined, child), { role: "child", purpose: "photo" });
  assert.equal(p.childId, s.childId);
  assert.deepEqual([...p.purposes].sort(), ["guidance", "photo"]);
  assert.equal((await me.GET(req("GET", undefined, child), undefined)).status, 200);
});

test("đăng nhập: sai PIN 401, khóa sau 5 lần, đúng PIN vào được", async () => {
  const s = await setup();
  assert.equal((await login.POST(req("POST", { login: s.login, pin: "000000" }), undefined)).status, 401);
  assert.equal((await login.POST(req("POST", { login: "khongco", pin: "000000" }), undefined)).status, 401);
  assert.equal((await login.POST(req("POST", { login: s.login, pin: "123456" }), undefined)).status, 200);
  for (let i = 0; i < 5; i++) await login.POST(req("POST", { login: s.login, pin: "999999" }), undefined);
  const locked = await login.POST(req("POST", { login: s.login, pin: "123456" }), undefined);
  assert.equal(locked.status, 429);
  assert.equal((await register_dup(s.login)).status, 409);
});
const register_dup = (l: string) => reg.POST(req("POST", { login: l, pin: "123456", familyName: "x" }), undefined);

test("sai vai trò và không có phiên", async () => {
  const s = await setup();
  const child = cookieOf(await issue(s.parent, s.childId));
  assert.equal((await family.GET(req("GET", undefined, child), undefined)).status, 403);
  assert.equal(await errCode(await family.GET(req("GET", undefined, child), undefined)), "forbidden_role");
  const s2 = await setup();
  assert.throws(() => requirePrincipal(req("GET", undefined, s2.parent), { role: "child" }), { code: "forbidden_role" });
  assert.equal((await family.GET(req("GET"), undefined)).status, 401);
  assert.equal((await family.GET(req("GET", undefined, "lac_session=abc.def"), undefined)).status, 401);
  const tampered = cookieOf(await issue((await setup()).parent, (await setup()).childId)).replace(/.$/, "x");
  assert.equal((await me.GET(req("GET", undefined, tampered), undefined)).status, 401);
});

test("phiên trẻ hết hạn", async () => {
  const s = await setup();
  const child = cookieOf(await issue(s.parent, s.childId, { ttlMinutes: 5 }));
  assert.ok(requirePrincipal(req("GET", undefined, child), { role: "child" }));
  const t0 = Date.now();
  setClock(() => t0 + 6 * 60_000);
  try {
    assert.throws(() => requirePrincipal(req("GET", undefined, child), { role: "child" }), { code: "session_expired" });
  } finally { setClock(); }
  const p2 = cookieOf(await login.POST(req("POST", { login: s.login, pin: "123456" }), undefined));
  assert.equal((await issue(p2, s.childId, { ttlMinutes: 9999 })).status, 400);
});

test("thu hồi giữa lượt chặn ghi và trả (B08d), không giữ giao dịch khi gọi", async () => {
  const s = await setup();
  const child = cookieOf(await issue(s.parent, s.childId));
  const principal = requirePrincipal(req("GET", undefined, child), { role: "child", purpose: "guidance" });
  let wrote = false, sawTx: boolean | undefined;
  // phụ huynh cần phiên mới vì thiết bị đã chuyển sang trẻ
  const p2 = cookieOf(await login.POST(req("POST", { login: s.login, pin: "123456" }), undefined));
  await assert.rejects(
    runGuarded(db, principal, { purpose: "guidance" }, {
      call: async () => {
        sawTx = db.isTransaction;
        assert.equal((await session.DELETE(req("DELETE", undefined, p2), ctx(s.childId))).status, 200);
        return "lời Lạc";
      },
      write: () => { wrote = true; },
    }),
    { code: "session_revoked" },
  );
  assert.equal(sawTx, false);
  assert.equal(wrote, false);
  assert.throws(() => requirePrincipal(req("GET", undefined, child), { role: "child" }), { code: "session_revoked" });
  // đề đổi phiên bản giữa lượt
  const s2 = await setup();
  const c2 = cookieOf(await issue(s2.parent, s2.childId));
  const pr2 = requirePrincipal(req("GET", undefined, c2), { role: "child", purpose: "photo" });
  let version = 1;
  await assert.rejects(
    runGuarded(db, pr2, { purpose: "photo", problemVersion: { expected: 1, current: () => version } }, { call: async () => { version = 2; return 1; }, write: () => { wrote = true; } }),
    { code: "stale_problem_version" },
  );
  assert.equal(wrote, false);
  const ok = await runGuarded(db, pr2, { purpose: "photo" }, { call: async () => 5, write: (x) => x * 2 });
  assert.equal(ok.written, 10);
});

test("quyền ảnh và AI: thiếu đồng ý bị chặn, thu hồi đồng ý có hiệu lực ngay", async () => {
  const s = await setup(["guidance"]);
  assert.equal((await issue(s.parent, s.childId, { purposes: ["photo"] })).status, 403);
  const child = cookieOf(await issue(s.parent, s.childId));
  assert.throws(() => requirePrincipal(req("GET", undefined, child), { role: "child", purpose: "photo" }), { code: "purpose_denied" });
  assert.throws(() => requirePrincipal(req("GET", undefined, child), { role: "child", purpose: "learning_profile" }), { code: "purpose_denied" });
  const pr = requirePrincipal(req("GET", undefined, child), { role: "child", purpose: "guidance" });
  const p2 = cookieOf(await login.POST(req("POST", { login: s.login, pin: "123456" }), undefined));
  await consents.PUT(req("PUT", { purpose: "guidance", granted: false }, p2), ctx(s.childId));
  assert.throws(() => checkAccess(db, pr, { purpose: "guidance" }, "before_call"), { code: "session_revoked" });
  assert.throws(() => requirePrincipal(req("GET", undefined, child), { role: "child", purpose: "guidance" }), { code: "session_revoked" });
});

test("trẻ không tự nâng quyền; client không tự khai scope", async () => {
  const s = await setup(["guidance"]);
  const child = cookieOf(await issue(s.parent, s.childId));
  assert.equal((await consents.PUT(req("PUT", { purpose: "photo", granted: true }, child), ctx(s.childId))).status, 403);
  assert.equal((await session.POST(req("POST", { purposes: ["photo"] }, child), ctx(s.childId))).status, 403);
  assert.equal((await children.POST(req("POST", { nickname: "x", age: 9 }, child), undefined)).status, 403);
  // scope khai qua header/query/body bị bỏ qua
  const spoof = new Request("http://x.test/api/auth/me?purpose=photo&role=parent&childId=zzz&familyId=zzz", {
    headers: { cookie: child, "x-purposes": "photo,learning_profile", "x-role": "parent", "x-family-id": "zzz" },
  });
  const body = (await (await me.GET(spoof, undefined)).json()) as { role: string; purposes: string[]; childId: string };
  assert.equal(body.role, "child");
  assert.deepEqual(body.purposes, ["guidance"]);
  assert.equal(body.childId, s.childId);
  assert.throws(() => requirePrincipal(spoof, { role: "child", purpose: "photo" }), { code: "purpose_denied" });
});

test("cách ly gia đình: phụ huynh khác không thấy hoặc sửa trẻ nhà khác", async () => {
  const a = await setup(), b = await setup();
  assert.equal((await consents.PUT(req("PUT", { purpose: "photo", granted: false }, b.parent), ctx(a.childId))).status, 404);
  assert.equal((await session.POST(req("POST", {}, b.parent), ctx(a.childId))).status, 404);
  assert.equal((await session.DELETE(req("DELETE", undefined, b.parent), ctx(a.childId))).status, 404);
  const list = (await (await children.GET(req("GET", undefined, b.parent), undefined)).json()) as { children: { id: string }[] };
  assert.ok(!list.children.some((c) => c.id === a.childId));
});

test("chuyển về phụ huynh phải xác thực lại", async () => {
  const s = await setup();
  const r = await issue(s.parent, s.childId);
  const child = cookieOf(r);
  // cookie phụ huynh cũ không còn dùng được sau khi giao máy cho trẻ
  assert.equal(await errCode(await family.GET(req("GET", undefined, s.parent), undefined)), "session_revoked");
  const sw = await toParent.POST(req("POST", undefined, child), undefined);
  assert.equal(sw.status, 200);
  assert.equal(((await sw.json()) as { next: string }).next, "parent_login_required");
  assert.equal((await me.GET(req("GET", undefined, child), undefined)).status, 401);
  assert.equal((await family.GET(req("GET"), undefined)).status, 401);
  const again = await login.POST(req("POST", { login: s.login, pin: "123456" }), undefined);
  assert.equal((await family.GET(req("GET", undefined, cookieOf(again)), undefined)).status, 200);
  const out = await logout.POST(req("POST", undefined, cookieOf(again)), undefined);
  assert.equal(out.status, 200);
  assert.equal((await family.GET(req("GET", undefined, cookieOf(again)), undefined)).status, 401);
});

test("http: body sai, sai content-type, chéo nguồn", async () => {
  const bad = await reg.POST(new Request("http://x.test/", { method: "POST", headers: { "content-type": "text/plain" }, body: "x" }), undefined);
  assert.equal(bad.status, 415);
  assert.equal((await reg.POST(new Request("http://x.test/", { method: "POST", headers: { "content-type": "application/json" }, body: "{" }), undefined)).status, 400);
  assert.equal(await errCode(await reg.POST(req("POST", { login: "a", pin: "1", familyName: "x" }), undefined)), "invalid_field");
  const cross = new Request("http://x.test/", { method: "POST", headers: { "content-type": "application/json", origin: "http://evil.test" }, body: "{}" });
  assert.equal((await login.POST(cross, undefined)).status, 403);
  const big = new Request("http://x.test/", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ a: "x".repeat(20000) }) });
  assert.equal((await reg.POST(big, undefined)).status, 413);
});

test("migration theo số, chạy lại không đổi; resolveSession biết phiên lạ", () => {
  const m = openDb(":memory:");
  const first = migrate(m);
  assert.deepEqual(first, [...first].sort());
  assert.equal(first[0], "000_base.sql");
  assert.deepEqual(migrate(m), []);
  assert.deepEqual(resolveSession(m, "child", "none"), { ok: false, reason: "unknown" });
  m.close();
});

test("seed demo: hai lần cùng trạng thái, chặn môi trường thật", async () => {
  const d = openDb(":memory:");
  migrate(d);
  const dump = () => JSON.stringify(["families", "parents", "children", "consents"].map((t) => all(d, `SELECT * FROM ${t} ORDER BY 1, 2`)));
  await seedDemo(d);
  const a = dump();
  await seedDemo(d);
  assert.equal(dump(), a);
  assert.match(a, /\[DEMO\]/);
  for (const [k, v] of [["LAC_ENV", "real"], ["NODE_ENV", "production"]] as const) {
    const old = process.env[k];
    (process.env as Record<string, string | undefined>)[k] = v;
    try { await assert.rejects(seedDemo(d), /Từ chối/); } finally {
      if (old === undefined) delete (process.env as Record<string, string | undefined>)[k]; else (process.env as Record<string, string | undefined>)[k] = old;
    }
  }
  assert.equal(run(d, "DELETE FROM families WHERE id = 'demo-family'").changes, 1);
  d.close();
});

test("module migration tĩnh khớp từng file .sql (chạy npm run db:gen nếu lỗi)", async () => {
  const { canonicalMigrationSql } = await import("../scripts/migration-sql.ts");
  const { MIGRATIONS } = await import("../server/db/migrations.generated.ts");
  const { readdirSync, readFileSync } = await import("node:fs");
  const { createHash } = await import("node:crypto");
  const dir = new URL("../server/db/migrations/", import.meta.url);
  const files = readdirSync(dir).filter((f) => /^\d{3}_[\w-]+\.sql$/.test(f)).sort();
  assert.deepEqual(MIGRATIONS.map((m) => m.name), files);
  for (const m of MIGRATIONS) {
    const sql = canonicalMigrationSql(m.name, readFileSync(new URL(m.name, dir), "utf8"));
    assert.equal(m.sql, sql, m.name);
    assert.equal(m.checksum, createHash("sha256").update(sql).digest("hex"));
  }
});
