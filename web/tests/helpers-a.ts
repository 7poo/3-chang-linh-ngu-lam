// Helper dùng chung cho media/context/consent test. Phải import trước mọi module server.
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

process.env.LAC_DB = ":memory:";
process.env.LAC_SESSION_SECRET = "test-secret-test-secret-test-secret-123";
process.env.LAC_MEDIA_DIR = mkdtempSync(join(tmpdir(), "lac-media-"));
delete process.env.LAC_ENV;

export const { getDb } = await import("../server/db/index.ts");
const reg = await import("../app/api/auth/register/route.ts");
const children = await import("../app/api/family/children/route.ts");
const consents = await import("../app/api/family/children/[childId]/consents/route.ts");
const session = await import("../app/api/family/children/[childId]/session/route.ts");
export const { requirePrincipal } = await import("../server/auth/principal.ts");

let n = 0;
export const mkReq = (method: string, body?: unknown, cookie?: string, raw?: Uint8Array, url = "http://x.test/api") =>
  new Request(url, {
    method,
    headers: { ...(body ? { "content-type": "application/json" } : raw ? { "content-type": "application/octet-stream" } : {}), ...(cookie ? { cookie } : {}) },
    body: raw ? (raw as unknown as BodyInit) : body ? JSON.stringify(body) : undefined,
  });
export const cookieOf = (r: Response) => (r.headers.get("set-cookie") ?? "").split(";")[0];
export const ctx = <T extends Record<string, string>>(o: T) => ({ params: Promise.resolve(o) });
export const errCode = async (r: Response) => ((await r.json()) as { error: { code: string } }).error.code;
export const MEDIA_DIR = process.env.LAC_MEDIA_DIR!;

export const PNG = (extra = 16) => Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(extra, 1)]);
export const JPEG = () => Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(20, 2)]);

export async function newFamily() {
  const login = `u${++n}_${Math.random().toString(36).slice(2, 7)}`;
  const r = await reg.POST(mkReq("POST", { login, pin: "123456", familyName: "Nhà thử" }), undefined);
  return { parent: cookieOf(r), login };
}
export async function newChild(parent: string, purposes: string[] = ["guidance", "photo", "learning_profile"]) {
  const c = await children.POST(mkReq("POST", { nickname: "Bé thử", age: 9 }, parent), undefined);
  const childId = ((await c.json()) as { child: { id: string } }).child.id;
  for (const purpose of purposes) await consents.PUT(mkReq("PUT", { purpose, granted: true }, parent), ctx({ childId }));
  return childId;
}
export async function childCookie(parent: string, childId: string) {
  const r = await session.POST(mkReq("POST", {}, parent), ctx({ childId }));
  if (r.status !== 201) throw new Error("issue session failed " + r.status);
  return cookieOf(r);
}
const loginRoute = await import("../app/api/auth/login/route.ts");
/** Cấp phiên trẻ thu hồi phiên phụ huynh cũ, nên cần đăng nhập lại để có cookie phụ huynh mới. */
export async function parentLogin(login: string) {
  const r = await loginRoute.POST(mkReq("POST", { login, pin: "123456" }), undefined);
  if (r.status !== 200) throw new Error("login failed " + r.status);
  return cookieOf(r);
}
export async function fullSetup(purposes?: string[]) {
  const { parent: p0, login } = await newFamily();
  const childId = await newChild(p0, purposes);
  const child = await childCookie(p0, childId);
  return { login, parentCookie: () => parentLogin(login), childId, child, principal: () => requirePrincipal(mkReq("GET", undefined, child), { role: "child" }) };
}
