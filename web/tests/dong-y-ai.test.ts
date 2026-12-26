// docs/38: đồng ý AI gắn với đúng nhà cung cấp; bài con đã mở cho ba mẹ. Route thật, khóa GIẢ, không gọi mô hình.
import test from "node:test";
import assert from "node:assert/strict";
import { childCookie, ctx, errCode, fullSetup, getDb, mkReq, parentLogin, requirePrincipal } from "./helpers-a.ts";

const db = getDb();
const { get, all } = await import("../server/db/index.ts");
const consentRoute = await import("../app/api/consent/[childId]/route.ts");
const session = await import("../app/api/family/children/[childId]/session/route.ts");
const me = await import("../app/api/auth/me/route.ts");
const tutor = await import("../app/api/tutor/route.ts");
const lessons = await import("../app/api/lac/lessons/route.ts");

const provider = (name: "anthropic" | "deepseek") => Object.assign(process.env, { LAC_AI_MODE: "live", LAC_AI_KEY: "khoa-gia", LAC_AI_PROVIDER: name });
const off = () => { for (const k of ["LAC_AI_MODE", "LAC_AI_KEY", "LAC_AI_PROVIDER"]) delete process.env[k]; };
const AI = ["photo", "companion_ai", "tutor_ai"];
const patch = async (login: string, childId: string, purpose: string, status: string, extra: object = {}) =>
  consentRoute.PATCH(mkReq("PATCH", { purpose, status, policy_version: "p0.1", ...extra }, await parentLogin(login)), ctx({ childId }));
const state = async (login: string, childId: string) =>
  (await (await consentRoute.GET(mkReq("GET", undefined, await parentLogin(login)), ctx({ childId }))).json()) as { ai_provider: string | null; purposes: { purpose: string; status: string; needs_reconfirm: boolean; policy_version: string }[] };
const stale = async (login: string, childId: string) => (await state(login, childId)).purposes.filter((p) => p.needs_reconfirm).map((p) => p.purpose).sort();
const live = (cookie: string) => requirePrincipal(mkReq("GET", undefined, cookie), { role: "child" }).purposes;

test("đổi nhà cung cấp: đồng ý cũ hết hiệu lực, thu hồi, cấp lại", async (t) => {
  t.after(off);
  provider("anthropic");
  const s = await fullSetup(["guidance", ...AI, "companion"]);
  assert.ok(AI.every((p) => live(s.child).includes(p as never)));
  assert.deepEqual(await stale(s.login, s.childId), []);
  assert.match((await state(s.login, s.childId)).purposes.find((p) => p.purpose === "companion_ai")!.policy_version, /@anthropic$/);

  provider("deepseek");
  assert.deepEqual(live(s.child).sort(), ["companion", "guidance"], "phiên đang chạy mất quyền AI ngay; quyền khác giữ nguyên");
  assert.throws(() => requirePrincipal(mkReq("GET", undefined, s.child), { role: "child", purpose: "companion_ai" }), (e: { status?: number }) => e.status === 403);
  assert.deepEqual((await (await me.GET(mkReq("GET", undefined, s.child), undefined)).json() as { purposes: string[] }).purposes.sort(), ["companion", "guidance"]);
  assert.deepEqual(await stale(s.login, s.childId), [...AI].sort());
  // Phiên mới cấp sau khi đổi cũng không mang quyền AI, kể cả khi client xin.
  const r = await session.POST(mkReq("POST", { purposes: ["guidance", "companion_ai"] }, await parentLogin(s.login)), ctx({ childId: s.childId }));
  assert.deepEqual([r.status, ((await r.json()) as { purposes: string[] }).purposes], [201, ["guidance"]]);

  // Màn còn hiện công ty cũ thì không được ghi đồng ý cho công ty mới.
  const wrong = await patch(s.login, s.childId, "companion_ai", "granted", { ai_provider: "anthropic" });
  assert.deepEqual([wrong.status, await errCode(wrong)], [409, "provider_changed"]);
  assert.equal((await patch(s.login, s.childId, "companion_ai", "granted", { ai_provider: "deepseek" })).status, 200);
  assert.ok(live(await childCookie(await parentLogin(s.login), s.childId)).includes("companion_ai"));
  assert.deepEqual(await stale(s.login, s.childId), ["photo", "tutor_ai"], "cấp lại từng mục một, không kéo theo");

  assert.equal((await patch(s.login, s.childId, "companion_ai", "revoked")).status, 200);
  assert.equal((await patch(s.login, s.childId, "tutor_ai", "revoked")).status, 200, "mục đang chờ hỏi lại vẫn thu hồi được");
  assert.equal(get<{ granted: number }>(db, "SELECT granted FROM consents WHERE child_id = ? AND purpose = 'tutor_ai'", s.childId)!.granted, 0);
  assert.equal((await patch(s.login, s.childId, "companion_ai", "granted")).status, 200);

  provider("anthropic");
  assert.ok(!live(await childCookie(await parentLogin(s.login), s.childId)).includes("companion_ai"), "đổi ngược lại cũng phải hỏi lại");
  // Sổ cái chỉ thêm, giữ đủ lịch sử.
  assert.deepEqual(all<{ status: string }>(db, "SELECT status FROM consent_ledger WHERE child_id = ? AND purpose = 'companion_ai' ORDER BY sequence", s.childId).map((x) => x.status), ["granted", "granted", "revoked", "granted"]);
});

test("bài con đã mở: tên bạn và chuyện nhà trong đề lời không tới ba mẹ", async () => {
  off();
  const s = await fullSetup(["guidance"]);
  for (const text of ["Bảo Ngọc có 12 cái kẹo, ba mẹ cãi nhau nên Bảo Ngọc cho em 5 cái. Hỏi Bảo Ngọc còn mấy cái kẹo?",
    "Nhà Bảo Ngọc đang nợ tiền. Có 24 quả trứng chia đều cho 6 rổ. Mỗi rổ có mấy quả trứng?", "8206 - 3068"]) {
    assert.equal((await tutor.POST(mkReq("POST", { text }, s.child), undefined)).status, 200, text);
  }
  const body = await (await lessons.GET(mkReq("GET", undefined, await s.parentCookie(), undefined, `http://x.test/api?child=${s.childId}`), undefined)).text();
  assert.doesNotMatch(body, /Ngọc|cãi|nợ|kẹo|trứng|rổ/u);
  assert.deepEqual((JSON.parse(body) as { lessons: { ask: string }[] }).lessons.map((l) => l.ask).sort(), ["12 − 5", "24 : 6", "8206 − 3068"]);
});

test("đồng ý cấp lúc chưa có nhà cung cấp không đủ khi AI được bật", async (t) => {
  t.after(off);
  off();
  const s = await fullSetup(["companion_ai"]);
  assert.ok(live(s.child).includes("companion_ai"), "chưa ai nhận dữ liệu thì luật cũ giữ nguyên");
  provider("deepseek");
  assert.ok(!live(s.child).includes("companion_ai"));
});

test("bài con đã mở: tên bài và phép tính, không trả đề con gõ; đúng nhà, đúng vai, thu hồi thì ẩn", async () => {
  off();
  const s = await fullSetup(["guidance"]), other = await fullSetup(["guidance"]);
  const text = "Lan có 12 cái kẹo, cho Nam 5 cái. Hỏi Lan còn mấy cái kẹo?";
  assert.equal((await tutor.POST(mkReq("POST", { text }, s.child), undefined)).status, 200);
  const get1 = async (cookie: string, child = s.childId) => lessons.GET(mkReq("GET", undefined, cookie, undefined, `http://x.test/api?child=${child}`), undefined);
  const parent = await s.parentCookie();
  const body = await (await get1(parent)).text();
  const list = (JSON.parse(body) as { lessons: { title: string; ask: string }[] }).lessons;
  assert.equal(list.length, 1);
  assert.ok(list[0].title && list[0].ask);
  assert.ok(!body.includes("Lan có 12"), "không trả đề con gõ");
  assert.equal(list[0].ask, "12 − 5");
  assert.doesNotMatch(body, /bài tương tự/u, "đề mẫu (twin) con chưa hề thấy");
  assert.doesNotMatch(body, /đã hiểu|nắm vững|giỏi/iu);
  assert.equal((await get1(await other.parentCookie())).status, 404);
  assert.equal((await get1(await childCookie(await parentLogin(s.login), s.childId))).status, 403);
  assert.equal((await patch(s.login, s.childId, "guidance", "revoked")).status, 200);
  assert.deepEqual(await (await get1(await parentLogin(s.login))).json(), { lessons: [] });
});
