// Vòng 37 (máy chủ): R15-01. Hồ sơ tổng hợp không phụ thuộc thứ tự gửi giữa hai phiên. Dữ liệu giả.
import test from "node:test";
import assert from "node:assert/strict";
import { getDb, mkReq, fullSetup } from "./helpers-a.ts";

const { all } = await import("../server/db/index.ts");
const { setClock } = await import("../server/clock.ts");
const media = await import("../server/media/service.ts");
const { bank } = await import("../lib/math.ts");
const eventsRoute = await import("../app/api/learning/events/route.ts");
const db = getDb();
const item = bank.find((b) => b.id === "1")!;

let tick = Date.now() + 40_000_000;
setClock(() => tick);

type Key = "B" | "A1" | "A2";
/** Sự kiện xảy ra: B đúng không gợi ý; A sai, xem gợi ý, đúng. `gap`: có khoảng thời gian giữa các sự kiện hay cùng một mili-giây. `order`: thứ tự GỬI. */
async function run(order: Key[], gap: boolean) {
  tick += 5000;
  const s = await fullSetup();
  const p = s.principal();
  const prob = media.confirmTextProblem(db, p, { text: item.question, quantities: [{ role: "a", value: 13, unit: "" }, { role: "b", value: 4, unit: "" }], bankItemId: item.id });
  const A = media.startStudySession(db, p, prob.problem_key);
  tick += 10;
  const B = media.startStudySession(db, p, prob.problem_key);
  const step = () => { if (gap) tick += 100; };
  const att = (id: string, answer: string) => media.appendEvent(db, p, id, { type: "attempt", problemVersion: 1, detail: answer === "17" ? "ok" : "wrong", answer, stepKey: "calc" });
  step(); const eB = att(B.id, "17");
  step(); const eA1 = att(A.id, "99");
  step(); media.appendEvent(db, p, A.id, { type: "hint", problemVersion: 1, detail: "l2" });
  step(); const eA2 = att(A.id, "17");
  const spec: Record<Key, { sid: string; seq: number; answer: string }> = { B: { sid: B.id, seq: eB.seq, answer: "17" }, A1: { sid: A.id, seq: eA1.seq, answer: "99" }, A2: { sid: A.id, seq: eA2.seq, answer: "17" } };
  let n = 0;
  for (const k of order) {
    const x = spec[k];
    const r = await eventsRoute.POST(mkReq("POST", {
      clientActionId: `act_r37_${Math.random().toString(36).slice(2)}_${++n}`, sessionId: x.sid, problemVersionId: `${prob.problem_key}:v1`, source: "bank", itemKey: `bank-${item.id}`,
      stepKey: "calc", indicator: "CALC.ADD", trackId: "CALC.ADD.D1", stepD: "D1", outcome: "correct", supportBefore: "none", eventSeq: x.seq, answer: x.answer,
    }, s.child), undefined);
    assert.equal(r.status, 201, `gửi ${k}`);
  }
  const rows = all<{ initial_outcome: string; post_outcome: string; support_level: string }>(db, "SELECT initial_outcome, post_outcome, support_level FROM lrn_observations WHERE child_id = ? AND is_current = 1", s.childId);
  assert.equal(rows.length, 1);
  return rows[0];
}

const ORDERS: Key[][] = [["B", "A1", "A2"], ["A1", "A2", "B"], ["A1", "B", "A2"]];
for (const gap of [true, false]) {
  test(`R15-01: hồ sơ tổng hợp giống nhau với mọi thứ tự gửi giữa hai phiên (${gap ? "có" : "không có"} khoảng thời gian giữa sự kiện)`, async () => {
    const results = [];
    for (const o of ORDERS) results.push(await run(o, gap));
    for (const r of results.slice(1)) assert.deepEqual(r, results[0], "thứ tự gửi không được đổi kết quả tổng hợp");
    assert.equal(results[0].post_outcome, "correct");
    assert.notEqual(results[0].support_level, "none");
    if (gap) assert.equal(results[0].initial_outcome, "correct", "B tự làm đúng trước tiên (theo thời điểm xảy ra), không theo thứ tự gửi");
  });
}
