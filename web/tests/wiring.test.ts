// Nối FE và server theo báo cáo docs/reports/danh-gia-codex-nguoi-a.md: M-01, H-01 (payload thật của FE), BL-01 (giao diện), M-09.
import test from "node:test";
import assert from "node:assert/strict";
import { getDb, mkReq, ctx, fullSetup } from "./helpers-a.ts";

const { get } = await import("../server/db/index.ts");
const media = await import("../server/media/service.ts");
const { buildProfile } = await import("../server/learning/profile.ts");
const { bank } = await import("../lib/math.ts");
const { observationPayload, footprint } = await import("../lib/lesson.ts");
const { nameMatches, stepRows } = await import("../lib/deletion.ts");
const eventsRoute = await import("../app/api/media/study-sessions/[sessionId]/events/route.ts");
const learningRoute = await import("../app/api/learning/events/route.ts");

const db = getDb();
const item = bank.find((b) => b.id === "1")!;

async function setup(text: string, bankItemId?: string) {
  const s = await fullSetup();
  const p = s.principal();
  const prob = media.confirmTextProblem(db, p, { text, quantities: [{ role: "a", value: 1, unit: "" }], ...(bankItemId ? { bankItemId } : {}) });
  const ss = media.startStudySession(db, p, prob.problem_key);
  return { s, p, prob, ss };
}
const postEvent = (cookie: string, sessionId: string, body: unknown, key?: string) =>
  eventsRoute.POST(new Request("http://x.test/api", { method: "POST", headers: { "content-type": "application/json", cookie, ...(key ? { "idempotency-key": key } : {}) }, body: JSON.stringify(body) }), ctx({ sessionId }));
const count = (sid: string) => get<{ n: number }>(db, "SELECT COUNT(*) AS n FROM study_events WHERE session_id = ?", sid)!.n;

test("M-01: gửi hai lần cùng Idempotency-Key chỉ ghi một sự kiện và trả lại seq cũ", async () => {
  const { s, ss } = await setup(item.question);
  const body = { type: "attempt", problem_version: 1, detail: "ok" };
  const a = await postEvent(s.child, ss.id, body, "evt-key-0001");
  const b = await postEvent(s.child, ss.id, body, "evt-key-0001");
  assert.equal(a.status, 201);
  assert.equal(b.status, 201);
  const sa = ((await a.json()) as { seq: number }).seq, sb = ((await b.json()) as { seq: number }).seq;
  assert.equal(sa, sb);
  assert.equal(count(ss.id), 2, "started + một attempt");
  // khóa khác ghi sự kiện mới; không có khóa thì ghi mới như cũ
  assert.equal(((await (await postEvent(s.child, ss.id, body, "evt-key-0002")).json()) as { seq: number }).seq, sa + 1);
  assert.equal(count(ss.id), 3);
  // cùng khóa nhưng nội dung khác là xung đột, không ghi
  const c = await postEvent(s.child, ss.id, { type: "hint", problem_version: 1, detail: "l1" }, "evt-key-0001");
  assert.equal(c.status, 409);
  assert.equal(count(ss.id), 3);
});

test("M-01: gửi lại khóa của sự kiện stopped sau khi phiên đã kết thúc vẫn trả seq cũ", async () => {
  const { s, ss } = await setup(item.question);
  const body = { type: "stopped", problem_version: 1, detail: "child" };
  const a = (await (await postEvent(s.child, ss.id, body, "evt-stop-001")).json()) as { seq: number };
  const r = await postEvent(s.child, ss.id, body, "evt-stop-001");
  assert.equal(r.status, 201);
  assert.equal(((await r.json()) as { seq: number }).seq, a.seq);
  assert.equal((await postEvent(s.child, ss.id, body, "evt-stop-002")).status, 409, "khóa mới trên phiên đã kết thúc vẫn bị chặn");
});

async function lessonAttempt(text: string, source: "bank" | "text", prob: { problem_key: string }, ss: { id: string }, cookie: string, answer: string) {
  const ev = (await (await postEvent(cookie, ss.id, { type: "attempt", problem_version: 1, detail: "ok", answer, step_key: "calc" }, `k-${source}-${Math.random().toString(36).slice(2)}`)).json()) as { seq: number };
  const payload = { ...observationPayload({ sessionId: ss.id, problemKey: prob.problem_key, problemVersion: 1, source, item, skill: 1, correct: true, level: 0, answer, eventSeq: ev.seq, clientActionId: "act_" + Math.random().toString(36).slice(2) }) };
  const r = await learningRoute.POST(mkReq("POST", payload, cookie), undefined);
  assert.equal(r.status, 201);
  return (await r.json()) as { counts_toward_standard: boolean };
}

test("H-01 nối FE: payload của FE cho bài trong kho (kèm answer, eventSeq, itemKey bank-) được tính vào mẫu chuẩn", async () => {
  const { s, prob, ss } = await setup(item.question, item.id);
  const p = observationPayload({ sessionId: ss.id, problemKey: prob.problem_key, problemVersion: 1, source: "bank", item, skill: 1, correct: true, level: 0, answer: String(item.result), eventSeq: 2, clientActionId: "a" });
  assert.equal(p.answer, "17");
  assert.equal(p.itemKey, "bank-1");
  assert.equal(p.problemVersionId, `${prob.problem_key}:v1`);
  const r = await lessonAttempt(item.question, "bank", prob, ss, s.child, String(item.result));
  assert.equal(r.counts_toward_standard, true);
  assert.equal(get<{ source: string }>(db, "SELECT source FROM lrn_observations WHERE child_id = ?", s.childId)!.source, "valid_bank");
  // plan dùng ký hiệu phép tính
  assert.equal(observationPayload({ sessionId: "s", problemKey: "k", problemVersion: 1, source: "bank", item, skill: 0, correct: true, level: 0, answer: "+", clientActionId: "b" }).answer, "+");
});

test("H-01 nối FE: bài gõ tay (source text) dù trùng đề kho và trả lời đúng thì chỉ là hỗ trợ", async () => {
  const { s, prob, ss } = await setup(item.question);
  const r = await lessonAttempt(item.question, "text", prob, ss, s.child, String(item.result));
  assert.equal(r.counts_toward_standard, false);
  assert.equal(get<{ source: string }>(db, "SELECT source FROM lrn_observations WHERE child_id = ?", s.childId)!.source, "supporting");
});

test("H-01 nối FE: câu trả lời quá 40 ký tự hoặc rỗng không được gửi", () => {
  const base = { sessionId: "s", problemKey: "k", problemVersion: 1, source: "bank" as const, item, skill: 1 as const, correct: true, level: 0, clientActionId: "c" };
  assert.equal("answer" in observationPayload({ ...base, answer: "9".repeat(41) }), false);
  assert.equal("answer" in observationPayload({ ...base, answer: "" }), false);
});

test("M-09: hồ sơ gắn stopped_by_child khi con bấm dừng, không gắn khi con làm xong hoặc bỏ dở", async () => {
  const a = await setup(item.question);
  await lessonAttempt(item.question, "bank", a.prob, a.ss, a.s.child, "99"); // sai, chưa xong
  await postEvent(a.s.child, a.ss.id, { type: "stopped", problem_version: 1, detail: "child" });
  const h1 = buildProfile(db, a.s.principal(), a.s.childId, { persist: false }).tracks.flatMap((t) => t.history);
  assert.equal(h1.length, 1);
  assert.equal(h1[0].stopped_by_child, true);

  const b = await setup(item.question);
  await lessonAttempt(item.question, "bank", b.prob, b.ss, b.s.child, "99");
  const h2 = buildProfile(db, b.s.principal(), b.s.childId, { persist: false }).tracks.flatMap((t) => t.history);
  assert.equal(h2[0].stopped_by_child, false, "bỏ dở: chưa có sự kiện dừng");
});

test("M-09 FE: Dấu chân phân biệt dừng chủ động với bỏ dở", () => {
  const h = { observation_id: "o", local_day: "2026-01-01", indicator: "CALC.ADD", first_try: "incorrect", after_help: "unobserved", support_level: "none", source: "valid_bank" as const, counted: true, track_id: "CALC.ADD.D1" };
  assert.match(footprint({ ...h, stopped_by_child: true }), /chủ động dừng/);
  assert.match(footprint(h), /chưa làm xong/);
  assert.doesNotMatch(footprint(h), /chủ động dừng|rời bài/);
});

test("BL-01 FE: xác nhận bước 2 cần gõ đúng biệt danh; các bước xóa hiện cả trạng thái chưa xác nhận", () => {
  assert.equal(nameMatches("  an  ", "An"), true);
  assert.equal(nameMatches("", "An"), false);
  assert.equal(nameMatches("Bình", "An"), false);
  const rows = stepRows({ steps: [{ step: "media", status: "done", error_code: null }, { step: "provider", status: "unconfirmed", error_code: null }, { step: "tasks", status: "failed", error_code: "x" }] });
  assert.deepEqual(rows.map((r) => r.text), ["Đã xóa", "Nhà cung cấp chưa xác nhận", "Chưa xóa được"]);
  assert.equal(rows[2].tone, "fail");
});
