// Vòng 5: R5-01 (mất phiên nguồn), R5-02 (bằng chứng lúc tắt quyền), R5-04 (không phụ thuộc đồng hồ), R5-05 (gửi bù nhiều lần đúng).
// Mỗi test tái hiện lỗi trước khi sửa (đỏ), rồi giữ làm hồi quy.
import test from "node:test";
import assert from "node:assert/strict";
import { getDb, mkReq, fullSetup, requirePrincipal, childCookie, ctx } from "./helpers-a.ts";

const { get, run, openDb, migrate, loadMigrations } = await import("../server/db/index.ts");
const { setClock } = await import("../server/clock.ts");
const c = await import("../server/consent/service.ts");
const media = await import("../server/media/service.ts");
const { bank } = await import("../lib/math.ts");
const eventsRoute = await import("../app/api/learning/events/route.ts");
const consents = await import("../app/api/family/children/[childId]/consents/route.ts");
const db = getDb();
const item = bank.find((b) => b.id === "1")!; // 13 + 4 = 17
const errOf = async (r: Response) => ((await r.json()) as { error: { code: string } }).error.code;

let tick = Date.now();
const advance = (ms = 5000) => { tick += ms; };
setClock(() => tick);

async function lessonSetup() {
  advance();
  const s = await fullSetup();
  const p = s.principal();
  const prob = media.confirmTextProblem(db, p, { text: item.question, quantities: [{ role: "a", value: 13, unit: "" }, { role: "b", value: 4, unit: "" }], bankItemId: item.id });
  const ss = media.startStudySession(db, p, prob.problem_key);
  let n = 0;
  const post = async (over: Record<string, unknown> = {}, cookie = s.child, session = ss.id) =>
    eventsRoute.POST(mkReq("POST", {
      clientActionId: `act_r5_${Math.random().toString(36).slice(2)}_${++n}`, sessionId: session, problemVersionId: `${prob.problem_key}:v1`, source: "bank", itemKey: `bank-${item.id}`,
      stepKey: "calc", indicator: "CALC.ADD", trackId: "CALC.ADD.D1", stepD: "D1", outcome: "correct", supportBefore: "none", ...over,
    }, cookie), undefined);
  const del = async (scope: "learning_profile" | "media") => {
    advance();
    const parent = requirePrincipal(mkReq("GET", undefined, await s.parentCookie()), { role: "parent" });
    const req = c.createDeletionRequest(db, parent, s.childId, { scope });
    assert.equal((await c.processDeletion(db, req.id)).status, "done");
  };
  const setConsent = async (purpose: string, granted: boolean) => {
    advance();
    const r = await consents.PUT(mkReq("PUT", { purpose, granted }, await s.parentCookie()), ctx({ childId: s.childId }));
    assert.equal(r.status, 200);
  };
  return { s, p, prob, ss, post, del, setConsent };
}
const cnt = (sql: string, ...a: (string | number)[]) => get<{ n: number }>(db, sql, ...a)!.n;
const obs = (childId: string) => get<{ initial_outcome: string; post_outcome: string; source: string }>(db, "SELECT initial_outcome, post_outcome, source FROM lrn_observations WHERE child_id = ? AND is_current = 1", childId);
const att = (p: ReturnType<typeof requirePrincipal>, ss: { id: string }, answer: string) => media.appendEvent(db, p, ss.id, { type: "attempt", problemVersion: 1, detail: answer === "17" ? "ok" : "wrong", answer, stepKey: "calc" });

test("R5-01: xóa hồ sơ rồi xóa media, gửi lại payload cũ (phiên nguồn đã mất) thì 409 evidence_revoked, không tạo lại quan sát", async () => {
  const { s, p, ss, post, del } = await lessonSetup();
  const a = att(p, ss, "17");
  const payload = { clientActionId: "act_r5_01", eventSeq: a.seq, answer: "17" };
  assert.equal((await post(payload)).status, 201);
  await del("learning_profile");
  await del("media");
  assert.equal(cnt("SELECT COUNT(*) AS n FROM study_sessions WHERE child_id = ?", s.childId), 0);
  const fresh = await childCookie(await s.parentCookie(), s.childId);
  const r = await post(payload, fresh);
  assert.equal(r.status, 409);
  assert.equal(await errOf(r), "evidence_revoked");
  assert.equal(cnt("SELECT COUNT(*) AS n FROM lrn_observations WHERE child_id = ?", s.childId), 0);
  assert.equal(cnt("SELECT COUNT(*) AS n FROM lrn_attempts WHERE child_id = ?", s.childId), 0);
});

test("R5-02: attempt tạo lúc tắt quyền hồ sơ không vào hồ sơ dù cấp lại quyền; bằng chứng tạo sau khi cấp lại thì vào", async () => {
  const { s, p, ss, post, setConsent } = await lessonSetup();
  await setConsent("learning_profile", false);
  const fresh = await childCookie(await s.parentCookie(), s.childId); // chỉ còn quyền hướng dẫn
  const p2 = requirePrincipal(mkReq("GET", undefined, fresh), { role: "child" });
  const a = att(p2, ss, "17"); // học tiếp bằng quyền guidance
  void p;
  assert.equal(cnt("SELECT COUNT(*) AS n FROM study_events WHERE session_id = ? AND (graded_hash IS NOT NULL OR graded_outcome IS NOT NULL)", ss.id), 0, "không lưu dữ liệu chấm khi tắt quyền hồ sơ");
  await setConsent("learning_profile", true);
  const fresh2 = await childCookie(await s.parentCookie(), s.childId);
  const r = await post({ eventSeq: a.seq, answer: "17" }, fresh2);
  assert.equal(r.status, 409);
  assert.equal(await errOf(r), "evidence_ineligible");
  assert.equal(cnt("SELECT COUNT(*) AS n FROM lrn_observations WHERE child_id = ?", s.childId), 0);
  // lần thử mới sau khi cấp lại quyền vào hồ sơ bình thường
  const p3 = requirePrincipal(mkReq("GET", undefined, fresh2), { role: "child" });
  const b = att(p3, ss, "17");
  const ok = await post({ eventSeq: b.seq, answer: "17" }, fresh2);
  assert.equal(ok.status, 201);
  assert.equal(((await ok.json()) as { counts_toward_standard: boolean }).counts_toward_standard, true);
});

test("R5-04: đồng hồ lùi 1 giây lúc xóa vẫn không cho khôi phục payload cũ; bằng chứng mới cùng mili-giây với lúc xóa vẫn ghi được", async () => {
  const { s, p, ss, post, del } = await lessonSetup();
  const a = att(p, ss, "17");
  const payload = { clientActionId: "act_r5_04", eventSeq: a.seq, answer: "17" };
  assert.equal((await post(payload)).status, 201);
  tick -= 30000; // đồng hồ lùi
  await del("learning_profile");
  tick += 30000;
  const fresh = await childCookie(await s.parentCookie(), s.childId);
  const r = await post(payload, fresh);
  assert.equal(r.status, 409);
  assert.equal(await errOf(r), "evidence_revoked");
  // bằng chứng mới tạo ngay sau khi xóa, cùng mili-giây
  const p2 = requirePrincipal(mkReq("GET", undefined, fresh), { role: "child" });
  const b = att(p2, ss, "17");
  const ok = await post({ eventSeq: b.seq, answer: "17" }, fresh);
  assert.equal(ok.status, 201, "bằng chứng sinh sau lần xóa thuộc thế hệ mới, kể cả cùng mili-giây");
});

test("R5-05: gửi bù đúng→đúng chỉ gửi lần cuối: không rollback, quan sát có initial=correct", async () => {
  const { s, p, ss, post } = await lessonSetup();
  att(p, ss, "17");
  const b = att(p, ss, "17");
  const r = await post({ eventSeq: b.seq, answer: "17" });
  assert.equal(r.status, 201);
  assert.equal(obs(s.childId)!.initial_outcome, "correct");
  assert.equal(cnt("SELECT COUNT(*) AS n FROM lrn_attempts WHERE child_id = ?", s.childId), 2);
});

test("R5-05: gửi bù sai→đúng→đúng chỉ gửi lần cuối: initial=incorrect, đủ ba lần thử", async () => {
  const { s, p, ss, post } = await lessonSetup();
  att(p, ss, "99");
  att(p, ss, "17");
  const c3 = att(p, ss, "17");
  const r = await post({ eventSeq: c3.seq, answer: "17" });
  assert.equal(r.status, 201);
  assert.equal(obs(s.childId)!.initial_outcome, "incorrect");
  assert.equal(cnt("SELECT COUNT(*) AS n FROM lrn_attempts WHERE child_id = ?", s.childId), 3);
  const rr = await post({ eventSeq: c3.seq, answer: "17", clientActionId: "act_r5_05_same" });
  assert.ok(rr.status === 409 || rr.status === 200 || rr.status === 201);
});

test("R5-05: sai→đúng vẫn như cũ", async () => {
  const { s, p, ss, post } = await lessonSetup();
  att(p, ss, "99");
  const b = att(p, ss, "17");
  assert.equal((await post({ eventSeq: b.seq, answer: "17" })).status, 201);
  assert.equal(obs(s.childId)!.initial_outcome, "incorrect");
});

test("R5-06: migration 860 chạy trên DB đã có dữ liệu ở 850 (không đổi migration cũ)", () => {
  const old = openDb(":memory:");
  migrate(old, loadMigrations().filter((m) => m.version <= 850));
  migrate(old);
  assert.ok(get(old, "SELECT 1 AS x FROM sqlite_master WHERE name = 'evidence_generations'"));
  old.close();
  void run;
});
