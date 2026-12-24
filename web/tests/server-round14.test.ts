// Vòng 14 (máy chủ): R14-01. Dữ liệu giả.
import test from "node:test";
import assert from "node:assert/strict";
import { getDb, mkReq, fullSetup, requirePrincipal } from "./helpers-a.ts";

const { get } = await import("../server/db/index.ts");
const { setClock } = await import("../server/clock.ts");
const media = await import("../server/media/service.ts");
const svc = await import("../server/learning/service.ts");
const { bank } = await import("../lib/math.ts");
const eventsRoute = await import("../app/api/learning/events/route.ts");
const db = getDb();
const item = bank.find((b) => b.id === "1")!;

let tick = Date.now() + 20_000_000;
setClock(() => tick);

async function setup() {
  tick += 5000;
  const s = await fullSetup();
  const p = s.principal();
  const prob = media.confirmTextProblem(db, p, { text: item.question, quantities: [{ role: "a", value: 13, unit: "" }, { role: "b", value: 4, unit: "" }], bankItemId: item.id });
  const A = media.startStudySession(db, p, prob.problem_key);
  tick += 10;
  const B = media.startStudySession(db, p, prob.problem_key);
  let n = 0;
  const post = async (sessionId: string, over: Record<string, unknown>) =>
    eventsRoute.POST(mkReq("POST", {
      clientActionId: `act_r14_${Math.random().toString(36).slice(2)}_${++n}`, sessionId, problemVersionId: `${prob.problem_key}:v1`, source: "bank", itemKey: `bank-${item.id}`,
      stepKey: "calc", indicator: "CALC.ADD", trackId: "CALC.ADD.D1", stepD: "D1", outcome: "correct", supportBefore: "none", ...over,
    }, s.child), undefined);
  const att = (id: string, answer: string) => media.appendEvent(db, p, id, { type: "attempt", problemVersion: 1, detail: answer === "17" ? "ok" : "wrong", answer, stepKey: "calc" });
  const parent = async () => requirePrincipal(mkReq("GET", undefined, await s.parentCookie()), { role: "parent" });
  return { s, p, A, B, post, att, parent };
}

/** Sự kiện xảy ra: B đúng không gợi ý; A sai, xem gợi ý, đúng. `bLast`: B gửi sau A (hoặc trước). */
async function scenario(bLast: boolean) {
  const L = await setup();
  const eB = L.att(L.B.id, "17");
  const eA1 = L.att(L.A.id, "99");
  const sendB = async () => assert.equal((await L.post(L.B.id, { eventSeq: eB.seq, answer: "17" })).status, 201);
  if (!bLast) await sendB();
  assert.equal((await L.post(L.A.id, { eventSeq: eA1.seq, answer: "99" })).status, 201);
  media.appendEvent(db, L.p, L.A.id, { type: "hint", problemVersion: 1, detail: "l2" });
  const eA2 = L.att(L.A.id, "17");
  assert.equal((await L.post(L.A.id, { eventSeq: eA2.seq, answer: "17" })).status, 201);
  if (bLast) await sendB();
  const par = await L.parent();
  const fp = (id: string) => svc.projectFootprint(db, par, id, L.s.childId);
  const agg = get<{ n: number }>(db, "SELECT COUNT(*) AS n FROM lrn_observations WHERE child_id = ? AND is_current = 1", L.s.childId)!.n;
  return { fa: fp(L.A.id), fb: fp(L.B.id), agg };
}

for (const bLast of [true, false]) {
  test(`R14-01: B đúng không gợi ý, A xem gợi ý; B gửi ${bLast ? "sau" : "trước"} A: Dấu chân mỗi phiên theo sự kiện của chính phiên`, async () => {
    const { fa, fb, agg } = await scenario(bLast);
    assert.equal(fb.length, 1);
    assert.equal(fb[0].first_try, "correct", "B tự làm đúng");
    assert.equal(fb[0].after_help, "unobserved", "B không dùng hỗ trợ");
    assert.equal(fb[0].support_level, "none");
    assert.equal(fa.length, 1);
    assert.equal(fa[0].first_try, "incorrect");
    assert.equal(fa[0].after_help, "correct");
    assert.equal(fa[0].support_level, "concrete_hint");
    assert.equal(agg, 1, "hồ sơ tổng hợp vẫn một quan sát hiện hành");
  });
}
