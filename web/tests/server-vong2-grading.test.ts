// docs/26 Vòng 2 (FIX-BE-02, lesson_step_guards của FIX-BE-03, FIX-00 mục 1–4): đề tự nhập một bước + − × : do MÁY CHỦ chấm.
// Ca R01–R09 và R12 của docs/26 mục 6. R10/R11 (Gateway/Reader) thuộc Vòng 6, chưa có mã để kiểm. Dữ liệu giả.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { canonicalMigrationSql } from "../scripts/migration-sql.ts";
import { getDb, mkReq, ctx, fullSetup, PNG, parentLogin } from "./helpers-a.ts";

const media = await import("../server/media/service.ts");
const lessonRoute = await import("../app/api/media/study-sessions/[sessionId]/lesson/route.ts");
const eventsRoute = await import("../app/api/media/study-sessions/[sessionId]/events/route.ts");
const learningRoute = await import("../app/api/learning/events/route.ts");
const consentsRoute = await import("../app/api/family/children/[childId]/consents/route.ts");
const { resetLessonLimits } = await import("../server/learning/lesson.ts");
const { resolveProblemSpec, gradingView } = await import("../server/learning/lesson-core.ts");
const { parseMathProblem, oneStepOf } = await import("../lib/math-eval.ts");
const { hints } = await import("../server/learning/lesson-content.ts");
const { bank, photos, parsedItem } = await import("../lib/math.ts");
const pub = await import("../lib/bank-public.ts");
const { observationPayload } = await import("../lib/lesson.ts");
const { openDb, migrate, loadMigrations, get, run } = await import("../server/db/index.ts");

const db = getDb();
const words = (s: string) => s.split(/\s+/).filter((t) => /[\p{L}\p{N}]/u.test(t)).length;
const sentences = (s: string) => s.split(/(?<=[.!?])\s+/).filter(Boolean);

async function setup(text: string, bankItemId?: string, purposes?: string[]) {
  resetLessonLimits();
  const s = await fullSetup(purposes);
  const p = s.principal();
  const prob = media.confirmTextProblem(db, p, { text, quantities: [{ role: "a", value: 1, unit: "" }], bankItemId });
  const ss = media.startStudySession(db, p, prob.problem_key); // phiên vẫn mở được cho đề chưa chấm được (máy chủ chỉ từ chối ở bước chấm)
  return { s, p, prob, ss };
}
const act = async (cookie: string, sessionId: string, body: Record<string, unknown>) => {
  const r = await lessonRoute.POST(mkReq("POST", { problem_version: 1, ...body }, cookie), ctx({ sessionId }));
  return { status: r.status, body: (await r.json()) as Record<string, any> };
};
const attempt = async (cookie: string, sessionId: string, answer: string, step_key: "plan" | "calc", version = 1) => {
  const r = await eventsRoute.POST(mkReq("POST", { type: "attempt", problem_version: version, detail: "ok", answer, step_key }, cookie), ctx({ sessionId }));
  return { status: r.status, body: (await r.json()) as Record<string, any> };
};
let k = 0;
const observe = async (cookie: string, o: { sessionId: string; problemKey: string; source: "bank" | "photo" | "text"; skill: 0 | 1; answer?: string; seq?: number; correct: boolean; itemId?: string; version?: number }) => {
  const payload = observationPayload({ sessionId: o.sessionId, problemKey: o.problemKey, problemVersion: o.version ?? 1, source: o.source, item: { id: o.itemId ?? "x", level: 0 }, skill: o.skill, correct: o.correct, level: 0, answer: o.answer, eventSeq: o.seq, clientActionId: `v2_${++k}` });
  const r = await learningRoute.POST(mkReq("POST", payload, cookie), undefined);
  return { status: r.status, body: (await r.json()) as Record<string, any> };
};
const lastAttempt = (childId: string) => db.prepare("SELECT outcome FROM lrn_attempts WHERE child_id = ? ORDER BY rowid DESC LIMIT 1").get(childId) as { outcome: string };

test("FIX-BE-02: mọi đề trong kho và đề mẫu ảnh (cả ba phép + chia mới) được bộ phân tích nhận ra đúng phép tính", () => {
  for (const q of [...photos, ...bank]) {
    const r = parseMathProblem(q.question);
    assert.equal(r.status, "ok", `đề ${q.id}`);
    const o = r.status === "ok" ? oneStepOf(r.problem) : null;
    assert.deepEqual(o && [o.op, o.a, o.b, o.result], [q.op, q.a, q.b, q.result], `đề ${q.id}`);
  }
  assert.ok(bank.some((q) => q.op === ":") && photos.some((q) => q.op === ":"), "kho có phép chia");
});

test("FIX-BE-02: đề một bước + − × : tự gõ (biểu thức, lời văn, thành phần chưa biết, so sánh) đều chấm được", () => {
  const cases: [string, string, number, number, number][] = [
    ["24 + 15", "+", 24, 15, 39], ["Tính: 35 - 12 = ?", "−", 35, 12, 23], ["24 x 3", "×", 24, 3, 72], ["36 : 6", ":", 36, 6, 6],
    ["Hà có 15 kẹo, Hà cho bạn 6 kẹo. Hà còn mấy kẹo?", "−", 15, 6, 9],
    ["Có 12 bạn nam và 15 bạn nữ. Có tất cả bao nhiêu bạn?", "+", 12, 15, 27],
    ["Lan có 12 bút, Mai có nhiều hơn Lan 5 bút. Mai có bao nhiêu bút?", "+", 12, 5, 17],
    ["x + 15 = 40", "−", 40, 15, 25], ["40 - x = 15", "−", 40, 15, 25],
    ["Chia 24 quả cam cho 4 bạn. Mỗi bạn mấy quả?", ":", 24, 4, 6],
    ["Có 36 bút, mỗi hộp 6 bút. Cần mấy hộp?", ":", 36, 6, 6],
    ["Có 7 hộp, mỗi hộp có 8 cái bánh. Có tất cả bao nhiêu cái bánh?", "×", 7, 8, 56],
  ];
  for (const [text, op, a, b, result] of cases) {
    const r = resolveProblemSpec(text);
    assert.ok(r.ok, text);
    if (r.ok) assert.deepEqual([r.spec.scope, r.spec.item.op, r.spec.item.a, r.spec.item.b, r.spec.item.result], ["parsed", op, a, b, result], text);
  }
});

test("R05: đề 2 bước, chia có dư, không hết, thiếu số, cần hình, vượt 1000: gradable=false kèm lý do, không đoán", () => {
  const want: [string, string][] = [
    ["Lan có 12 bút, Mai có nhiều hơn Lan 5 bút. Hỏi cả hai bạn có tất cả bao nhiêu bút?", "two_step_pending"],
    ["17 : 5", "two_step_pending"],
    ["Có 25 quả cam, chia đều vào 4 hộp. Mỗi hộp có bao nhiêu quả cam?", "not_exact"],
    ["Chia cho 4", "missing_number"],
    ["Tính chu vi hình chữ nhật dài 5 rộng 3", "needs_figure"],
    ["900 + 500", "out_of_range"],
    ["Một đề tự gõ có số 7 và 8", "not_recognized"],
    ["Mai có 12 bút, thêm 5 bút rồi cho bạn 3 bút. Còn bao nhiêu bút?", "ambiguous"],
    ["12 - 30", "invalid"],
  ];
  for (const [text, reason] of want) {
    const v = gradingView(resolveProblemSpec(text));
    assert.equal(v.gradable, false, text);
    if (!v.gradable) { assert.equal(v.reason, reason, text); assert.ok(v.message.length > 0 && words(v.message) <= 8, text); }
  }
});

test("FIX-00 mục 1: grading trả về lúc xác nhận đề KHÔNG chứa phép tính, biểu thức hay kết quả", async () => {
  const { prob } = await setup(bank.find((b) => b.id === "12")!.question, "12");
  const g = prob.grading;
  assert.equal(g.gradable, true);
  if (g.gradable) { assert.equal(g.scope, "bank"); assert.deepEqual(g.steps.map((x) => x.key), ["plan", "calc"]); }
  const t = await setup("Hà có 15 kẹo, Hà cho bạn 6 kẹo. Hà còn mấy kẹo?");
  const gt = t.prob.grading;
  assert.equal(gt.gradable, true);
  if (gt.gradable) assert.equal(gt.scope, "parsed");
  const raw = JSON.stringify([g, gt]);
  for (const key of ["op", "result", "hint", "expr", "answer", "a", "b"]) assert.ok(!raw.includes(`"${key}":`), `grading không được có ${key}`);
  assert.ok(!/"(topic|knowledge)":"[^"]*(cộng|trừ|nhân|chia)/i.test(JSON.stringify(gt)), "đề tự nhập dùng nhãn chung, không lộ phép tính qua nhãn");
  assert.ok(!/\b9\b/.test(JSON.stringify(gt)) && !/\b6\b/.test(JSON.stringify(g)), "không lộ kết quả");
});

test("R01+R04: đề tự gõ một bước giải đúng chỉ là bằng chứng hỗ trợ (#support:), không vào mẫu chuẩn; đề ảnh cũng vậy", async () => {
  const { s, prob, ss } = await setup("Hà có 15 kẹo, Hà cho bạn 6 kẹo. Hà còn mấy kẹo?");
  assert.equal((await act(s.child, ss.id, { action: "check", step: "plan", answer: "−" })).body.verdict, "correct");
  assert.equal((await act(s.child, ss.id, { action: "check", step: "calc", answer: "9" })).body.verdict, "correct");
  const ev = await attempt(s.child, ss.id, "9", "calc");
  assert.equal(ev.status, 201);
  const row = db.prepare("SELECT graded_outcome, graded_step FROM study_events WHERE session_id = ? AND seq = ?").get(ss.id, ev.body.seq) as { graded_outcome: string; graded_step: string };
  assert.deepEqual({ ...row }, { graded_outcome: "correct", graded_step: "calc" }, "máy chủ tự chấm cả đề tự gõ");
  const r = await observe(s.child, { sessionId: ss.id, problemKey: prob.problem_key, source: "text", skill: 1, answer: "9", seq: ev.body.seq, correct: true });
  assert.equal(r.status, 201);
  assert.equal(r.body.counts_toward_standard, false);
  const pv = db.prepare("SELECT problem_version_id, source FROM lrn_problem_versions WHERE child_id = ? ORDER BY rowid DESC LIMIT 1").get(s.childId) as { problem_version_id: string; source: string };
  assert.match(pv.problem_version_id, /#support:/);
  const opp = db.prepare("SELECT indicator FROM lrn_opportunities WHERE child_id = ? ORDER BY rowid DESC LIMIT 1").get(s.childId) as { indicator: string };
  assert.equal(opp.indicator, "CALC.SUB_REGROUP"); // 15 − 6 phải mượn; chỉ báo do máy chủ điền

  // Đề ảnh: nguồn photo, hậu tố #support:, kết quả vẫn do máy chủ chấm.
  const ph = await fullSetup();
  const pp = ph.principal();
  const up = media.createUpload(db, pp, { contentType: "image/png", sizeBytes: PNG().length });
  media.storeContent(db, pp, up.id, PNG());
  media.completeUpload(db, pp, up.id);
  media.acceptExtraction(db, pp, up.id, 1, { status: "ready", questions: [{ index: 1, text: "Có 3 hộp, mỗi hộp có 9 cái kẹo. Có tất cả bao nhiêu cái kẹo?", quantities: [{ role: "a", value: 3, unit: "" }, { role: "b", value: 9, unit: "" }] }] });
  const confirmed = media.confirmProblem(db, pp, up.id, { extractionVersion: 1, selectedQuestionIndex: 1 });
  assert.equal(confirmed.grading.gradable, true);
  const ps = media.startStudySession(db, pp, confirmed.problem_key);
  assert.equal((await act(ph.child, ps.id, { action: "check", step: "calc", answer: "27" })).body.verdict, "correct");
  const pe = await attempt(ph.child, ps.id, "27", "calc");
  const po = await observe(ph.child, { sessionId: ps.id, problemKey: confirmed.problem_key, source: "photo", skill: 1, answer: "27", seq: pe.body.seq, correct: true });
  assert.equal(po.status, 201);
  assert.equal(po.body.counts_toward_standard, false);
  const ppv = db.prepare("SELECT problem_version_id, source FROM lrn_problem_versions WHERE child_id = ? ORDER BY rowid DESC LIMIT 1").get(ph.childId) as { problem_version_id: string; source: string };
  assert.equal(ppv.source, "photo");
  assert.match(ppv.problem_version_id, /#support:/);
});

test("R02: gõ đúng nguyên văn câu trong kho (không có bank_item_id) không tự thành bài chuẩn dù khai itemKey bank-", async () => {
  const q = bank.find((b) => b.id === "13")!; // 35 : 5 = 7
  const { s, prob, ss } = await setup(q.question);
  assert.equal(prob.grading.gradable && prob.grading.scope, "parsed");
  const ev = await attempt(s.child, ss.id, "7", "calc");
  const payload = { ...observationPayload({ sessionId: ss.id, problemKey: prob.problem_key, problemVersion: 1, source: "bank", item: { id: q.id, level: 0 }, skill: 1, correct: true, level: 0, answer: "7", eventSeq: ev.body.seq, clientActionId: "v2_r02" }) };
  const r = await learningRoute.POST(mkReq("POST", payload, s.child), undefined);
  assert.equal(r.status, 201);
  assert.equal(((await r.json()) as { counts_toward_standard: boolean }).counts_toward_standard, false);
  const row = db.prepare("SELECT indicator FROM lrn_opportunities WHERE child_id = ? ORDER BY rowid DESC LIMIT 1").get(s.childId) as { indicator: string };
  assert.equal(row.indicator, "CALC.DIV", "máy chủ vẫn điền chỉ báo chia");
  // Cùng đề nhưng có bank_item_id do máy chủ cấp thì mới là bài chuẩn.
  const b = await setup(q.question, q.id);
  const e2 = await attempt(b.s.child, b.ss.id, "7", "calc");
  const r2 = await observe(b.s.child, { sessionId: b.ss.id, problemKey: b.prob.problem_key, source: "bank", skill: 1, answer: "7", seq: e2.body.seq, correct: true, itemId: q.id });
  assert.equal(r2.status, 201);
  assert.equal(r2.body.counts_toward_standard, true);
});

test("R03: client khai outcome=correct nhưng đáp án sai: máy chủ ghi incorrect (đề tự gõ lẫn đề kho)", async () => {
  const { s, prob, ss } = await setup("Có 12 bạn nam và 15 bạn nữ. Có tất cả bao nhiêu bạn?");
  const ev = await attempt(s.child, ss.id, "26", "calc"); // đúng là 27
  const r = await observe(s.child, { sessionId: ss.id, problemKey: prob.problem_key, source: "text", skill: 1, answer: "26", seq: ev.body.seq, correct: true });
  assert.equal(r.status, 201);
  assert.equal(lastAttempt(s.childId).outcome, "incorrect", "không tin outcome do client gửi");
  // Đổi đáp án sau khi đã chấm thì bị từ chối.
  const ev2 = await attempt(s.child, ss.id, "27", "calc");
  const forged = await observe(s.child, { sessionId: ss.id, problemKey: prob.problem_key, source: "text", skill: 1, answer: "99", seq: ev2.body.seq, correct: true });
  assert.equal(forged.status, 409);
  assert.equal(forged.body.error.code, "attempt_answer_mismatch");
  // Đề kho: đáp án sai dù khai đúng cũng chỉ ghi incorrect.
  const q = bank.find((b) => b.id === "12")!;
  const b = await setup(q.question, q.id);
  const e3 = await attempt(b.s.child, b.ss.id, "5", "calc");
  const rb = await observe(b.s.child, { sessionId: b.ss.id, problemKey: b.prob.problem_key, source: "bank", skill: 1, answer: "5", seq: e3.body.seq, correct: true, itemId: q.id });
  assert.equal(rb.status, 201);
  assert.equal(lastAttempt(b.s.childId).outcome, "incorrect");
});

test("R05: đề chưa chấm được (2 bước, chia có dư): lesson trả 422 not_gradable kèm error.reason; ghi bằng chứng hỗ trợ không bị 409", async () => {
  const text = "Lan có 12 bút, Mai có nhiều hơn Lan 5 bút. Hỏi cả hai bạn có tất cả bao nhiêu bút?";
  const { s, prob, ss } = await setup(text);
  assert.equal(prob.grading.gradable, false);
  if (!prob.grading.gradable) assert.equal(prob.grading.reason, "two_step_pending");
  const r = await act(s.child, ss.id, { action: "check", step: "plan", answer: "+" });
  assert.equal(r.status, 422);
  assert.equal(r.body.error.code, "not_gradable");
  assert.equal(r.body.error.reason, "two_step_pending");
  assert.ok(r.body.error.message);
  const f = await act(s.child, ss.id, { action: "facts" });
  assert.equal(f.status, 422);
  // Máy chủ không chấm được nên không có bản chấm; vẫn ghi được dạng hỗ trợ, không 409 opportunity_closed.
  for (const n of [1, 2]) {
    const ev = await attempt(s.child, ss.id, "30", "calc");
    assert.equal(ev.status, 201);
    const o = await observe(s.child, { sessionId: ss.id, problemKey: prob.problem_key, source: "text", skill: 1, answer: "30", seq: ev.body.seq, correct: n === 2 });
    assert.equal(o.status, 201, `lần ${n}`);
    assert.equal(o.body.counts_toward_standard, false);
  }
  const rem = await setup("17 : 5");
  assert.equal(rem.prob.grading.gradable, false);
  assert.equal((await act(rem.s.child, rem.ss.id, { action: "hint", step: "calc", level: 1 })).status, 422);
});

test("R06: phép chia hết 24 : 4: gợi ý mức 1-3 mỗi câu <= 8 từ và không chứa kết quả; mức 4 tối đa 2 câu", async () => {
  const { s, ss } = await setup("24 : 4");
  assert.equal((await act(s.child, ss.id, { action: "check", step: "plan", answer: "÷" })).body.verdict, "correct");
  assert.equal((await act(s.child, ss.id, { action: "check", step: "plan", answer: ":" })).body.verdict, "correct");
  assert.equal((await act(s.child, ss.id, { action: "check", step: "plan", answer: "×" })).body.verdict, "incorrect");
  for (const step of ["plan", "calc"] as const) for (const level of [1, 2, 3]) {
    const r = await act(s.child, ss.id, { action: "hint", step, level });
    assert.equal(r.status, 200);
    for (const line of r.body.lines as string[]) { assert.ok(words(line) <= 8, `${step} mức ${level}: ${line}`); assert.ok(!/\b6\b/.test(line), `${step} mức ${level} lộ 6: ${line}`); }
  }
  const r4 = await act(s.child, ss.id, { action: "hint", step: "calc", level: 4 });
  assert.ok(/\b6\b/.test(r4.body.lines.join(" ")), "mức 4 mới được có kết quả");
  assert.ok(sentences(r4.body.lines.join(" ")).length <= 2);
  for (const it of [...bank, ...photos].filter((q) => q.op === ":")) for (const skill of [0, 1] as const) {
    hints(it, skill).slice(0, 3).forEach((t, i) => { assert.ok(words(t) <= 8, `${it.id}/${skill}/${i + 1}`); assert.ok(!new RegExp(`\\b${it.result}\\b`).test(t), `${it.id}/${skill}/${i + 1} lộ ${it.result}: ${t}`); });
  }
  const f = await act(s.child, ss.id, { action: "facts" });
  assert.equal(f.status, 200);
  assert.equal(f.body.facts, null, "{ facts: null } là kết quả hợp lệ cho chia (không vẽ chấm tròn)");
  assert.equal((await act(s.child, ss.id, { action: "check", step: "calc", answer: "6" })).body.equation, "24 : 4 = 6");
});

test("R07: sửa đề sang phiên bản mới rồi gửi lại lần thử/kiểm bước của phiên bản cũ thì bị từ chối 409", async () => {
  const { s, p, prob, ss } = await setup("24 + 15");
  const edited = media.confirmTextProblem(db, p, { text: "30 + 15", quantities: [{ role: "a", value: 30, unit: "" }], problemKey: prob.problem_key, expectedVersion: 1 });
  assert.equal(edited.version, 2);
  const old = await attempt(s.child, ss.id, "39", "calc", 1);
  assert.equal(old.status, 409);
  assert.equal(old.body.error.code, "version_conflict");
  assert.equal((await act(s.child, ss.id, { action: "check", step: "calc", answer: "39", problem_version: 1 })).status, 409);
  assert.equal((await act(s.child, ss.id, { action: "check", step: "calc", answer: "45", problem_version: 2 })).body.verdict, "correct");
});

test("R08: thu hồi rồi cấp lại learning_profile: bằng chứng của lần cấp cũ không được phục hồi", async () => {
  const { s, prob, ss } = await setup("24 + 15");
  const ev = await attempt(s.child, ss.id, "39", "calc");
  const parent = await parentLogin(s.login);
  for (const granted of [false, true]) await consentsRoute.PUT(mkReq("PUT", { purpose: "learning_profile", granted }, parent), ctx({ childId: s.childId }));
  const r = await observe(s.child, { sessionId: ss.id, problemKey: prob.problem_key, source: "text", skill: 1, answer: "39", seq: ev.body.seq, correct: true });
  assert.ok(r.status === 409 || r.status === 401 || r.status === 403, `status ${r.status}`);
  const n = db.prepare("SELECT COUNT(*) AS n FROM lrn_attempts WHERE child_id = ?").get(s.childId) as { n: number };
  assert.equal(n.n, 0, "không ghi gì từ bằng chứng của lần cấp cũ");
});

test("R09: tắt learning_profile, giải đúng bước tính, mất RAM: câu nhỏ (quiz) vẫn mở vì trạng thái nằm trong SQLite", async () => {
  const { s, ss } = await setup("24 + 15", undefined, ["guidance"]);
  assert.equal((await act(s.child, ss.id, { action: "quiz", answer: "5" })).status, 409, "chưa tính xong thì khóa");
  assert.equal((await act(s.child, ss.id, { action: "check", step: "calc", answer: "39" })).body.verdict, "correct");
  resetLessonLimits(); // giả lập khởi động lại: không còn gì trong RAM
  const g = db.prepare("SELECT solved FROM lesson_step_guards WHERE session_id = ? AND problem_version = 1 AND step_key = 'calc'").get(ss.id) as { solved: number };
  assert.equal(g.solved, 1);
  const q = await act(s.child, ss.id, { action: "quiz", answer: "5" });
  assert.equal(q.status, 200);
  assert.equal(typeof q.body.correct, "boolean");
});

test("FIX-BE-03: số lần sai và cửa sổ tốc độ nằm theo phiên trong DB; đổi bước hay sửa đề không reset cửa sổ", async () => {
  const { s, p, prob, ss } = await setup("24 + 15");
  let limited = 0;
  for (let i = 0; i < 20; i++) { const r = await act(s.child, ss.id, { action: "check", step: "plan", answer: "×" }); if (r.status === 429) limited++; }
  for (let i = 0; i < 20; i++) { const r = await act(s.child, ss.id, { action: "check", step: "calc", answer: String(100 + i) }); if (r.status === 429) limited++; }
  assert.ok(limited >= 10, "40 lần kiểm trong một phút phải bị chặn ở lần thứ 31 trở đi dù đổi bước");
  media.confirmTextProblem(db, p, { text: "30 + 15", quantities: [{ role: "a", value: 30, unit: "" }], problemKey: prob.problem_key, expectedVersion: 1 });
  const after = await act(s.child, ss.id, { action: "check", step: "calc", answer: "45", problem_version: 2 });
  assert.equal(after.status, 429, "sửa đề không làm reset cửa sổ tốc độ");
  const w = db.prepare("SELECT times_json FROM lesson_session_windows WHERE session_id = ?").get(ss.id) as { times_json: string };
  assert.equal((JSON.parse(w.times_json) as number[]).length, 30);
  const wrong = db.prepare("SELECT wrong_count FROM lesson_step_guards WHERE session_id = ? AND problem_version = 1 AND step_key = 'plan'").get(ss.id) as { wrong_count: number };
  assert.ok(wrong.wrong_count >= 1);
});

test("R12: nâng DB có dữ liệu từ 910 lên 920: giữ dữ liệu, có cột task_id và hai bảng mới; file nhúng khớp checksum", () => {
  const old = openDb(":memory:");
  migrate(old, loadMigrations().filter((m) => m.version <= 910));
  run(old, "INSERT INTO families (id, name, created_at) VALUES ('f1', 'Nhà thử', 1)");
  run(old, "INSERT INTO children (id, family_id, nickname, age, created_at) VALUES ('c1', 'f1', 'Bé', 9, 1)");
  run(old, "INSERT INTO study_sessions (id, family_id, child_id, problem_key, problem_version, status, next_seq, access_epoch, started_at, expires_at) VALUES ('s1', 'f1', 'c1', 'k1', 1, 'active', 2, 0, 1, 9999999999999)");
  const applied = migrate(old);
  assert.deepEqual(applied.filter((n) => /^9\d\d_/.test(n)), ["920_session_task_and_guards.sql", "930_task_category.sql", "940_growth_journal.sql", "950_child_flow.sql", "960_task_plan.sql", "970_bag.sql", "980_companion.sql", "990_room.sql", "991_tutor_ai.sql"]);
  const row = get<{ id: string; task_id: string | null }>(old, "SELECT id, task_id FROM study_sessions WHERE id = 's1'")!;
  assert.deepEqual({ ...row }, { id: "s1", task_id: null });
  for (const t of ["lesson_session_windows", "lesson_step_guards"]) assert.ok(get(old, "SELECT 1 AS x FROM sqlite_master WHERE name = ?", t), t);
  run(old, "INSERT INTO lesson_step_guards (session_id, problem_version, step_key, wrong_count) VALUES ('s1', 1, 'calc', 2)");
  old.exec("DELETE FROM study_sessions WHERE id = 's1'");
  assert.equal(get<{ n: number }>(old, "SELECT COUNT(*) AS n FROM lesson_step_guards")!.n, 0, "xóa phiên kéo theo trạng thái chống dò");
  old.close();
  const m920 = loadMigrations().find((m) => m.version === 920)!;
  const file = canonicalMigrationSql(m920.name, readFileSync(new URL("../server/db/migrations/920_session_task_and_guards.sql", import.meta.url), "utf8"));
  assert.equal(m920.sql, file);
  assert.equal(m920.checksum, createHash("sha256").update(file).digest("hex"));
});

test("FIX-00 mục 2: kho công khai có bài chia mới nhưng không có op/result/hint/a/b", () => {
  const ids = pub.bank.map((q) => q.id);
  for (const id of ["12", "13", "14"]) assert.ok(ids.includes(id));
  assert.ok(pub.photos.some((q) => q.id === "E"));
  for (const q of [...pub.bank, ...pub.photos]) for (const key of ["op", "result", "hint", "a", "b"]) assert.ok(!(key in q), `${q.id} có ${key}`);
});

test("FIX-FE-01: /hoi-bai ở chế độ máy chủ dùng grading của máy chủ, matchItem chỉ còn cho demo; không import mã chấm", () => {
  const dir = new URL("../app/(child)/hoi-bai/luyen/", import.meta.url);
  const page = readFileSync(new URL("page.tsx", dir), "utf8");
  const uses = page.split("\n").filter((l) => /matchItem\(/.test(l));
  assert.equal(uses.length, 1, "chỉ một chỗ gọi matchItem (nhánh demo)");
  assert.match(uses[0], /live \? undefined : matchItem\(/);
  assert.match(page, /lesson\.grading\(\)/);
  assert.match(page, /Xem đề mẫu/);
  for (const f of ["page.tsx", "useLesson.ts", "flow.ts", "parts.tsx"]) {
    const src = readFileSync(new URL(f, dir), "utf8");
    assert.ok(!/math-eval|lib\/math(\.ts)?["']|server\//.test(src.replace(/\/\/.*$/gm, "")), `${f} không được import mã chấm của máy chủ`);
  }
  assert.match(readFileSync(new URL("flow.ts", dir), "utf8"), /\[":", "Chia"\]/);
  const grading = readFileSync(new URL("../lib/grading-view.ts", import.meta.url), "utf8");
  assert.ok(!/\bimport\b/.test(grading.replace(/\/\/.*$/gm, "")), "grading-view chỉ có kiểu");
});

// ---------------------------------------------------------------- Sửa theo Astra (docs/reports/danh-gia-codex-fix-vong-2.md)
const oppStatus = (childId: string) => db.prepare("SELECT status FROM lrn_opportunities WHERE child_id = ? ORDER BY rowid DESC LIMIT 1").get(childId) as { status: string } | undefined;
const obsCount = (childId: string) => (db.prepare("SELECT COUNT(*) AS n FROM lrn_observations WHERE child_id = ?").get(childId) as { n: number }).n;

test("Astra P0.1: bằng chứng hỗ trợ thiếu eventSeq: client khai đúng + đóng cơ hội vẫn bị bỏ, ghi unscorable, không quan sát, cơ hội mở", async () => {
  const { s, prob, ss } = await setup("Có 12 bạn nam và 15 bạn nữ. Có tất cả bao nhiêu bạn?");
  const r = await observe(s.child, { sessionId: ss.id, problemKey: prob.problem_key, source: "text", skill: 1, answer: "27", correct: true }); // không eventSeq
  assert.equal(r.status, 201);
  assert.equal(lastAttempt(s.childId).outcome, "unscorable", "không có sự kiện nguồn thì không tin outcome của client");
  assert.equal(obsCount(s.childId), 0);
  assert.equal(oppStatus(s.childId)?.status, "open", "client không đóng được cơ hội bằng closes");
});

test("Astra P0.1: attempt đã chấm SAI mà observation bỏ answer và khai đúng: ghi theo bản chấm máy chủ (incorrect), không đóng cơ hội", async () => {
  const { s, prob, ss } = await setup("Có 12 bạn nam và 15 bạn nữ. Có tất cả bao nhiêu bạn?");
  const ev = await attempt(s.child, ss.id, "26", "calc"); // đúng là 27
  assert.equal(ev.status, 201);
  const r = await observe(s.child, { sessionId: ss.id, problemKey: prob.problem_key, source: "text", skill: 1, seq: ev.body.seq, correct: true }); // bỏ answer, khai đúng + closes
  assert.equal(r.status, 201);
  assert.equal(lastAttempt(s.childId).outcome, "incorrect");
  assert.equal(oppStatus(s.childId)?.status, "open", "client không đóng được cơ hội");
  assert.equal(r.body.counts_toward_standard, false);
  // Lần sau (đúng thật) vẫn ghi được, không 409 opportunity_closed.
  const ev2 = await attempt(s.child, ss.id, "27", "calc");
  const r2 = await observe(s.child, { sessionId: ss.id, problemKey: prob.problem_key, source: "text", skill: 1, answer: "27", seq: ev2.body.seq, correct: true });
  assert.equal(r2.status, 201);
  assert.equal(lastAttempt(s.childId).outcome, "correct");
});

test("Astra P0.1: attempt không kèm đáp án (không có bản chấm) mà observation khai đúng: unscorable, không quan sát, không đóng cơ hội", async () => {
  const { s, prob, ss } = await setup("Có 12 bạn nam và 15 bạn nữ. Có tất cả bao nhiêu bạn?");
  const r1 = await eventsRoute.POST(mkReq("POST", { type: "attempt", problem_version: 1, detail: "ok" }, s.child), ctx({ sessionId: ss.id }));
  const seq = ((await r1.json()) as { seq: number }).seq;
  const r = await observe(s.child, { sessionId: ss.id, problemKey: prob.problem_key, source: "text", skill: 1, answer: "27", seq, correct: true });
  assert.equal(r.status, 201);
  assert.equal(lastAttempt(s.childId).outcome, "unscorable");
  assert.equal(obsCount(s.childId), 0);
  assert.equal(oppStatus(s.childId)?.status, "open");
});

test("Astra P0.1: đề chưa chấm được (2 bước/chia có dư): gửi nhiều lần khai đúng+closes không bao giờ đóng cơ hội và không 409 opportunity_closed", async () => {
  for (const text of ["Lan có 12 bút, Mai có nhiều hơn Lan 5 bút. Hỏi cả hai bạn có tất cả bao nhiêu bút?", "17 : 5"]) {
    const { s, prob, ss } = await setup(text);
    for (let i = 0; i < 4; i++) {
      const ev = await attempt(s.child, ss.id, String(10 + i), "calc");
      const r = await observe(s.child, { sessionId: ss.id, problemKey: prob.problem_key, source: "text", skill: 1, answer: String(10 + i), seq: ev.body.seq, correct: true });
      assert.equal(r.status, 201, `${text} lần ${i + 1}`);
      assert.equal(lastAttempt(s.childId).outcome, "unscorable");
    }
    assert.equal(oppStatus(s.childId)?.status, "open");
    assert.equal(obsCount(s.childId), 0);
  }
});

test("Astra P0.2: mức gợi ý 1–3 không chứa kết quả của đề, quét mọi phép và mọi cặp số, cả hai bước", () => {
  const hit = (line: string, r: number) => (line.match(/\d+/g) ?? []).some((n) => Number(n) === r);
  let checked = 0;
  const probe = (it: ReturnType<typeof parsedItem>) => {
    for (const skill of [0, 1] as const) hints(it, skill).slice(0, 3).forEach((line, i) => {
      assert.ok(!hit(line, it.result), `${it.a} ${it.op} ${it.b} = ${it.result}, kỹ năng ${skill}, mức ${i + 1}: ${line}`);
      assert.ok(words(line) <= 8, `quá 8 từ: ${line}`);
    });
    checked++;
  };
  for (const q of [...bank, ...photos]) probe(q);
  for (let a = 1; a <= 99; a++) for (let b = 1; b <= 99; b++) {
    probe(parsedItem("x", "+", a, b, a + b));
    if (a >= b) probe(parsedItem("x", "−", a, b, a - b));
    if (a <= 12 && b <= 12) probe(parsedItem("x", "×", a, b, a * b));
    if (a % b === 0) probe(parsedItem("x", ":", a, b, a / b));
  }
  assert.ok(checked > 10000);
  // Ca mà Astra tái hiện: 16 + 12 và 3 × 2 không được thấy 28 / 6.
  assert.ok(!hints(parsedItem("x", "+", 16, 12, 28), 1)[2].includes("28"));
  assert.ok(!hints(parsedItem("x", "×", 3, 2, 6), 1)[2].includes("6"));
});

test("Astra P1.1: bài so sánh một bước chấm đúng theo chủ ngữ và người được hỏi, cả hai chiều; không chắc thì ask_again ambiguous", () => {
  const want = (text: string, op: string, a: number, b: number, result: number) => {
    const r = resolveProblemSpec(text);
    assert.ok(r.ok, text);
    if (r.ok) assert.deepEqual([r.spec.item.op, r.spec.item.a, r.spec.item.b, r.spec.item.result], [op, a, b, result], text);
  };
  want("Lan có 12 viên bi. Lan có nhiều hơn Mai 3 viên bi. Hỏi Mai có bao nhiêu viên bi?", "−", 12, 3, 9); // ca Astra
  want("Lan có 12 viên bi. Mai có nhiều hơn Lan 3 viên bi. Hỏi Mai có bao nhiêu viên bi?", "+", 12, 3, 15);
  want("Lan có 12 viên bi. Lan có ít hơn Mai 3 viên bi. Hỏi Mai có bao nhiêu viên bi?", "+", 12, 3, 15);
  want("Lan có 12 viên bi. Mai có ít hơn Lan 3 viên bi. Mai có bao nhiêu viên bi?", "−", 12, 3, 9);
  for (const text of [
    "Lan có 12 viên bi. Lan có nhiều hơn Mai 3 viên bi. Lan có bao nhiêu viên bi?", // hỏi chính người đã biết số: vô lý
    "Lan có 12 viên bi. Mai có nhiều hơn 3 viên bi. Mai có bao nhiêu?", // không nói hơn ai
    "Hà có 15 kẹo, Mai có 9 kẹo. Hà nhiều hơn Mai mấy kẹo?", // hỏi hiệu: chưa hỗ trợ, không đoán
  ]) {
    const v = gradingView(resolveProblemSpec(text));
    assert.equal(v.gradable, false, text);
  }
  const amb = resolveProblemSpec("Lan có 12 viên bi. Lan có nhiều hơn Mai 3 viên bi. Lan có bao nhiêu viên bi?");
  assert.ok(!amb.ok && amb.reason === "ambiguous");
});
