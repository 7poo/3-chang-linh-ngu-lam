// Vòng 13 (máy chủ): R13-01, R13-02. Dữ liệu giả.
import test from "node:test";
import assert from "node:assert/strict";
import { getDb, mkReq, fullSetup, requirePrincipal } from "./helpers-a.ts";

const { get } = await import("../server/db/index.ts");
const { setClock } = await import("../server/clock.ts");
const media = await import("../server/media/service.ts");
const svc = await import("../server/learning/service.ts");
const { buildProfile } = await import("../server/learning/profile.ts");
const { bank } = await import("../lib/math.ts");
const eventsRoute = await import("../app/api/learning/events/route.ts");
const db = getDb();
const item = bank.find((b) => b.id === "1")!;

let tick = Date.now() + 10_000_000;
setClock(() => tick);

async function lessonSetup() {
  tick += 5000;
  const s = await fullSetup();
  const p = s.principal();
  const prob = media.confirmTextProblem(db, p, { text: item.question, quantities: [{ role: "a", value: 13, unit: "" }, { role: "b", value: 4, unit: "" }], bankItemId: item.id });
  const ss = media.startStudySession(db, p, prob.problem_key);
  let n = 0;
  const postTo = async (sessionId: string, over: Record<string, unknown> = {}, pvid = `${prob.problem_key}:v1`) =>
    eventsRoute.POST(mkReq("POST", {
      clientActionId: `act_r13_${Math.random().toString(36).slice(2)}_${++n}`, sessionId, problemVersionId: pvid, source: "bank", itemKey: `bank-${item.id}`,
      stepKey: "calc", indicator: "CALC.ADD", trackId: "CALC.ADD.D1", stepD: "D1", outcome: "correct", supportBefore: "none", ...over,
    }, s.child), undefined);
  const parent = async () => requirePrincipal(mkReq("GET", undefined, await s.parentCookie()), { role: "parent" });
  return { s, p, prob, ss, postTo, post: (over: Record<string, unknown> = {}, pvid?: string) => postTo(ss.id, over, pvid), parent };
}
const att = (p: ReturnType<typeof requirePrincipal>, ssId: string, answer: string) => media.appendEvent(db, p, ssId, { type: "attempt", problemVersion: 1, detail: answer === "17" ? "ok" : "wrong", answer, stepKey: "calc" });
const cnt = (sql: string, ...a: (string | number)[]) => get<{ n: number }>(db, sql, ...a)!.n;
const edit = (L: Awaited<ReturnType<typeof lessonSetup>>) => media.confirmTextProblem(db, L.p, { text: item.question, quantities: [{ role: "a", value: 14, unit: "" }, { role: "b", value: 4, unit: "" }], problemKey: L.prob.problem_key, expectedVersion: 1, bankItemId: item.id });

test("R13-01: phiên giả (kèm khóa đề giả) bị 404 trước mọi bản ghi; sửa đề không để lại bản ghi active", async () => {
  const L = await lessonSetup();
  const a = att(L.p, L.ss.id, "17");
  const tables = ["lrn_problem_versions", "lrn_attempts", "lrn_observations", "lrn_opportunities"];
  const snap = () => tables.map((t) => cnt(`SELECT COUNT(*) AS n FROM ${t} WHERE child_id = ?`, L.s.childId));
  const before = snap();
  for (const sid of ["fake-session-123", "khongphaiphien"]) {
    for (const k of ["fake-a:v1", `${L.prob.problem_key}:v1`, "x"]) {
      assert.equal((await L.postTo(sid, { eventSeq: a.seq, answer: "17" }, k)).status, 404, `${sid}/${k} (có eventSeq)`);
      assert.equal((await L.postTo(sid, { answer: "17" }, k)).status, 404, `${sid}/${k} (nhánh hỗ trợ)`);
    }
  }
  assert.deepEqual(snap(), before, "không tạo bản ghi nào");
  assert.equal((await L.post({ eventSeq: a.seq, answer: "17" })).status, 201, "phiên thật vẫn ghi được");
  edit(L);
  assert.equal(cnt("SELECT COUNT(*) AS n FROM lrn_problem_versions WHERE child_id = ? AND status = 'active'", L.s.childId), 0);
  assert.equal(cnt("SELECT COUNT(*) AS n FROM lrn_observations WHERE child_id = ? AND is_current = 1 AND validity_status = 'valid'", L.s.childId), 0);
  assert.equal((await buildProfile(db, await L.parent(), L.s.childId, { persist: false })).tracks.find((x) => x.track_id === "CALC.ADD.D1")?.counts.n ?? 0, 0);
});

test("R13-02: hai phiên cùng đề: A thấy sai, B thấy đúng, mỗi Dấu chân trỏ lần thử của chính phiên đó", async () => {
  const L = await lessonSetup();
  tick += 10;
  const ssB = media.startStudySession(db, L.p, L.prob.problem_key);
  const a = att(L.p, L.ss.id, "99");
  assert.equal((await L.post({ eventSeq: a.seq, answer: "99", outcome: "incorrect" })).status, 201);
  const b = att(L.p, ssB.id, "17");
  assert.equal((await L.postTo(ssB.id, { eventSeq: b.seq, answer: "17" })).status, 201);
  const par = await L.parent();
  const fa = svc.projectFootprint(db, par, L.ss.id, L.s.childId);
  const fb = svc.projectFootprint(db, par, ssB.id, L.s.childId);
  assert.equal(fa.length, 1);
  assert.equal(fb.length, 1);
  assert.equal(fa[0].first_try, "incorrect", "A thấy sai");
  assert.equal(fb[0].first_try, "correct", "B thấy đúng");
  assert.notEqual(fa[0].initial_attempt_id, fb[0].initial_attempt_id, "mỗi phiên trỏ lần thử của mình");
  const sessOf = (id: string | null | undefined) => get<{ session_id: string }>(db, "SELECT session_id FROM lrn_attempts WHERE id = ?", id!)?.session_id;
  assert.equal(sessOf(fa[0].initial_attempt_id), L.ss.id);
  assert.equal(sessOf(fb[0].initial_attempt_id), ssB.id);
  assert.equal(svc.projectFootprint(db, par, "khong-ton-tai", L.s.childId).length, 0);
});
