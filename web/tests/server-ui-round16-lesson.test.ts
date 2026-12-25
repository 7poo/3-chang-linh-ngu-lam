// Vòng 16 P1-d: đáp án không nằm trong trình duyệt. Chấm, gợi ý, cách làm và câu nhỏ do máy chủ trả. Dữ liệu giả.
import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { getDb, mkReq, ctx, fullSetup } from "./helpers-a.ts";

const media = await import("../server/media/service.ts");
const lessonRoute = await import("../app/api/media/study-sessions/[sessionId]/lesson/route.ts");
const learningRoute = await import("../app/api/learning/events/route.ts");
const { resetLessonLimits, MAX_WRONG_PER_STEP } = await import("../server/learning/lesson.ts");
const { bank, photos } = await import("../lib/math.ts");
const pub = await import("../lib/bank-public.ts");

const db = getDb();
const item = bank.find((b) => b.id === "3")!; // 26 + 17 = 43
async function setup(it = item) {
  resetLessonLimits();
  const s = await fullSetup();
  const p = s.principal();
  const prob = media.confirmTextProblem(db, p, { text: it.question, quantities: [{ role: "a", value: 1, unit: "" }], bankItemId: bank.includes(it) ? it.id : undefined });
  const ss = media.startStudySession(db, p, prob.problem_key);
  return { s, ss, prob };
}
const act = async (cookie: string, sessionId: string, body: Record<string, unknown>) => {
  const r = await lessonRoute.POST(mkReq("POST", { problem_version: 1, ...body }, cookie), ctx({ sessionId }));
  return { status: r.status, body: (await r.json()) as Record<string, any> };
};

test("P1-d: kho công khai (client) khớp kho máy chủ về id, đề, nhãn, mức và KHÔNG có phép tính/kết quả", () => {
  const full = [...photos, ...bank], open = [...pub.photos, ...pub.bank];
  assert.deepEqual(open.map((q) => [q.id, q.question, q.topic, q.knowledge, q.level]), full.map((q) => [q.id, q.question, q.topic, q.knowledge, q.level]));
  for (const q of open) for (const k of ["op", "result", "hint", "a", "b"]) assert.ok(!(k in q), `kho công khai không được có ${k}`);
});

test("P1-d: kiểm bước do máy chủ chấm; sai thì chỉ nói chưa đúng, không lộ gì", async () => {
  const { s, ss } = await setup();
  const wrong = await act(s.child, ss.id, { action: "check", step: "plan", answer: "×" });
  assert.equal(wrong.status, 200);
  assert.deepEqual(wrong.body, { verdict: "incorrect" });
  const wrongCalc = await act(s.child, ss.id, { action: "check", step: "calc", answer: "44" });
  assert.deepEqual(wrongCalc.body, { verdict: "incorrect" });
  const plan = await act(s.child, ss.id, { action: "check", step: "plan", answer: "+" });
  assert.equal(plan.body.verdict, "correct");
  assert.equal(plan.body.prompt, "26 + 17 bằng bao nhiêu?");
  assert.equal(plan.body.equation, undefined, "chưa tính xong thì chưa lộ kết quả");
  const calc = await act(s.child, ss.id, { action: "check", step: "calc", answer: String(item.result) });
  assert.equal(calc.body.verdict, "correct");
  assert.equal(calc.body.equation, "26 + 17 = 43");
  assert.ok(calc.body.quiz);
});

test("P1-d: gợi ý mức 1-3 không chứa kết quả; mức 4 ghi sự kiện solution_viewed rồi mới trả cách làm", async () => {
  const { s, ss } = await setup();
  const re = /\b43\b/;
  for (const level of [1, 2, 3]) {
    const r = await act(s.child, ss.id, { action: "hint", step: "calc", level });
    assert.equal(r.status, 200);
    assert.ok(!re.test(r.body.lines.join(" ")), `mức ${level}`);
    assert.equal(r.body.reveal, undefined);
    assert.equal(typeof r.body.seq, "number");
  }
  const none = db.prepare("SELECT COUNT(*) AS n FROM study_events WHERE session_id = ? AND type = 'solution_viewed'").get(ss.id) as { n: number };
  assert.equal(none.n, 0);
  const r4 = await act(s.child, ss.id, { action: "hint", step: "calc", level: 4 });
  assert.ok(re.test(r4.body.lines.join(" ")));
  assert.equal(r4.body.reveal.equation, "26 + 17 = 43");
  const ev = db.prepare("SELECT COUNT(*) AS n FROM study_events WHERE session_id = ? AND type = 'solution_viewed'").get(ss.id) as { n: number };
  assert.equal(ev.n, 1, "máy chủ tự ghi sự kiện xem cách làm");
});

test("P1-d: không cho dò hàng loạt: quá số lần SAI mỗi bước thì 429 check_limit, kể cả khi đoán đúng sau đó", async () => {
  const { s, ss } = await setup();
  let last = { status: 0, body: {} as Record<string, any> };
  for (let i = 0; i < MAX_WRONG_PER_STEP; i++) { last = await act(s.child, ss.id, { action: "check", step: "calc", answer: String(100 + i) }); assert.equal(last.status, 200); }
  const blocked = await act(s.child, ss.id, { action: "check", step: "calc", answer: "43" });
  assert.equal(blocked.status, 429);
  assert.equal(blocked.body.error.code, "check_limit");
});

test("P1-d: giới hạn tốc độ theo phiên và không đổi được bằng cách gửi thêm trường", async () => {
  const { s, ss } = await setup();
  let limited = 0;
  for (let i = 0; i < 40; i++) { const r = await act(s.child, ss.id, { action: "check", step: "plan", answer: "×", childId: "khac", purpose: "x" }); if (r.status === 429) limited++; }
  assert.ok(limited >= 1, "phải có giới hạn tốc độ");
});

test("P1-d: quyền do máy chủ suy ra: phụ huynh, phiên người khác, đề sai phiên bản đều bị từ chối", async () => {
  const { s, ss } = await setup();
  const other = await fullSetup();
  assert.equal((await act(await s.parentCookie(), ss.id, { action: "check", step: "plan", answer: "+" })).status, 403);
  assert.equal((await act(other.child, ss.id, { action: "check", step: "plan", answer: "+" })).status, 404);
  assert.equal((await act(s.child, ss.id, { action: "check", step: "plan", answer: "+", problem_version: 9 })).status, 409);
  assert.equal((await act(s.child, ss.id, { action: "check", step: "x", answer: "+" })).status, 422);
  assert.equal((await act(s.child, ss.id, { action: "bay", step: "plan" })).status, 422);
});

test("P1-d: câu nhỏ chỉ mở sau khi tính đúng hoặc xem cách làm", async () => {
  const { s, ss } = await setup();
  const locked = await act(s.child, ss.id, { action: "quiz", answer: "5" });
  assert.equal(locked.status, 409);
  assert.equal(locked.body.error.code, "quiz_locked");
  await act(s.child, ss.id, { action: "hint", step: "calc", level: 4 });
  const ok = await act(s.child, ss.id, { action: "quiz", answer: "5" });
  assert.equal(ok.status, 200);
  assert.equal(typeof ok.body.correct, "boolean");
  assert.ok(ok.body.why);
});

test("P1-d: đề không nhận ra thì 422 not_gradable; dữ kiện (facts) trả minh họa không chứa kết quả", async () => {
  const { s, ss } = await setup();
  const f = await act(s.child, ss.id, { action: "facts" });
  assert.equal(f.body.facts.kind, "add");
  assert.ok(!JSON.stringify(f.body).includes("43"));
  resetLessonLimits();
  const free = await fullSetup();
  const prob = media.confirmTextProblem(db, free.principal(), { text: "Một đề tự gõ có số 7 và 8", quantities: [{ role: "a", value: 7, unit: "" }] });
  const sess = media.startStudySession(db, free.principal(), prob.problem_key);
  const r = await act(free.child, sess.id, { action: "check", step: "plan", answer: "+" });
  assert.equal(r.status, 422);
  assert.equal(r.body.error.code, "not_gradable");
  assert.equal(r.body.error.reason, "not_recognized", "docs/26 FIX-00 mục 3: giữ code, thêm reason");
  assert.ok(r.body.error.message);
});

test("P1-d: quan sát vẫn được ghi, chỉ báo/track do máy chủ điền dù trình duyệt chỉ gửi chỉ báo chung", async () => {
  const { s, ss, prob } = await setup();
  const eventsRoute = await import("../app/api/media/study-sessions/[sessionId]/events/route.ts");
  const ev = (await (await eventsRoute.POST(mkReq("POST", { type: "attempt", problem_version: 1, detail: "ok", answer: "43", step_key: "calc" }, s.child), ctx({ sessionId: ss.id }))).json()) as { seq: number };
  const { observationPayload } = await import("../lib/lesson.ts");
  const payload = observationPayload({ sessionId: ss.id, problemKey: prob.problem_key, problemVersion: 1, source: "bank", item: { id: item.id, level: item.level }, skill: 1, correct: true, level: 0, answer: "43", eventSeq: ev.seq, clientActionId: "act_r16" });
  assert.equal(payload.indicator, "CALC");
  const r = await learningRoute.POST(mkReq("POST", payload, s.child), undefined);
  assert.equal(r.status, 201);
  const row = db.prepare("SELECT indicator, track_id FROM lrn_opportunities WHERE child_id = ? ORDER BY rowid DESC LIMIT 1").get(s.childId) as { indicator: string; track_id: string };
  assert.equal(row.indicator, "CALC.ADD_REGROUP");
  assert.equal(row.track_id, "CALC.ADD_REGROUP.D2");
});

test("P1-d: đề mẫu ảnh (không thuộc kho) cũng do máy chủ điền chỉ báo; chỉ là bằng chứng hỗ trợ", async () => {
  const a = photos.find((q) => q.id === "B")!; // 42 - 16
  resetLessonLimits();
  const s = await fullSetup();
  const prob = media.confirmTextProblem(db, s.principal(), { text: a.question, quantities: [{ role: "a", value: 42, unit: "" }] });
  const ss = media.startStudySession(db, s.principal(), prob.problem_key);
  assert.equal((await act(s.child, ss.id, { action: "check", step: "calc", answer: "26" })).body.verdict, "correct");
  const eventsRoute = await import("../app/api/media/study-sessions/[sessionId]/events/route.ts");
  const ev = (await (await eventsRoute.POST(mkReq("POST", { type: "attempt", problem_version: 1, detail: "ok", answer: "26", step_key: "calc" }, s.child), ctx({ sessionId: ss.id }))).json()) as { seq: number };
  const { observationPayload } = await import("../lib/lesson.ts");
  const r = await learningRoute.POST(mkReq("POST", observationPayload({ sessionId: ss.id, problemKey: prob.problem_key, problemVersion: 1, source: "text", item: { id: "B", level: 1 }, skill: 1, correct: true, level: 0, answer: "26", eventSeq: ev.seq, clientActionId: "act_r16b" }), s.child), undefined);
  assert.equal(r.status, 201);
  assert.equal(((await r.json()) as { counts_toward_standard: boolean }).counts_toward_standard, false);
  const row = db.prepare("SELECT indicator FROM lrn_opportunities WHERE child_id = ? ORDER BY rowid DESC LIMIT 1").get(s.childId) as { indicator: string };
  assert.equal(row.indicator, "CALC.SUB_REGROUP");
});

// ---- trình duyệt không chứa đáp án ----
const WEB = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const walk = (d: string): string[] => readdirSync(d).flatMap((n) => { const p = join(d, n); return n === "node_modules" || n === ".next" || n === "tests" || n === "e2e" || n === "server" ? [] : statSync(p).isDirectory() ? walk(p) : /\.(tsx?|mjs)$/.test(n) ? [p] : []; });
function importsOf(file: string): string[] {
  const src = readFileSync(file, "utf8");
  const out: string[] = [];
  for (const m of src.matchAll(/(?:import|export)\s[^"';]*?from\s+["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)/g)) out.push(m[1] ?? m[2]);
  return out.map((spec) => {
    const base = spec.startsWith("@/") ? join(WEB, spec.slice(2)) : spec.startsWith(".") ? resolve(dirname(file), spec) : null;
    if (!base) return "";
    for (const c of [base, base + ".ts", base + ".tsx", join(base, "index.ts"), join(base, "index.tsx"), base.replace(/\.ts$/, ".ts")]) if (existsSync(c) && statSync(c).isFile()) return c;
    return "";
  }).filter(Boolean);
}
test("P1-d: mã client không import kho đầy đủ/chấm của máy chủ, trừ bản demo nạp động", () => {
  const FORBIDDEN = ["lib/math.ts", "lib/math-eval.ts", "lib/lesson-demo.ts"].map((x) => join(WEB, x).replaceAll("\\", "/"));
  const roots = [...walk(join(WEB, "app")).filter((f) => !f.replaceAll("\\", "/").includes("/app/api/")), ...walk(join(WEB, "components")), ...walk(join(WEB, "lib")).filter((f) => !/(math\.ts|math-eval\.ts|lesson-demo\.ts|curriculum\.ts)$/.test(f))];
  const bad: string[] = [];
  for (const f of roots) {
    if (/\/(lib\/curriculum)\.ts$/.test(f.replaceAll("\\", "/"))) continue;
    for (const imp of importsOf(f)) { const n = imp.replaceAll("\\", "/"); if (FORBIDDEN.includes(n) || n.includes("/server/")) bad.push(`${f} -> ${imp}`.replaceAll("\\", "/")); }
  }
  // Ngoại lệ duy nhất: lib/lesson-demo.ts chỉ được nạp động ở useLesson, sau cờ build demo.
  const allowed = bad.filter((b) => !/hoi-bai\/luyen\/useLesson\.ts -> .*lesson-demo\.ts$/.test(b));
  assert.deepEqual(allowed, []);
  const ul = readFileSync(join(WEB, "app/(child)/hoi-bai/luyen/useLesson.ts"), "utf8");
  assert.match(ul, /process\.env\.NEXT_PUBLIC_LAC_MODE === "demo"\)\s*return demo\(\(await import\("@\/lib\/lesson-demo"\)\)/);
});

// Thư mục build thực tế: LAC_DIST_DIR (nếu đặt) hoặc .next — cùng quy tắc với next.config.mjs.
const DIST = join(WEB, process.env.LAC_DIST_DIR || ".next");
test(`P1-d: bundle client sau build không chứa nội dung dạy theo bài hay đáp án mẫu (bỏ qua nếu chưa build)`, { skip: !existsSync(join(DIST, "static")) }, () => {
  const files = (function w(d: string): string[] { return readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? w(p) : p.endsWith(".js") ? [p] : []; }); })(join(DIST, "static"));
  const blob = files.map((f) => readFileSync(f, "utf8")).join("\n");
  for (const marker of ["Vậy kết quả là", "không phải đáp án của con", "Gộp 3 quả và 2 quả", "Bớt 3 cái khỏi 7 cái", "2 + 2 + 2 = 6", "đếm lùi", "rồi tính từng bước nhỏ", "Bài này dùng phép", "Tính từng bước nhỏ", "Gộp 3 và 2", "Bớt 3 khỏi 7", "Ví dụ: 2 bóng thêm 1", "Dùng phép cộng", "Đề cho số nào", "Nhân ngược", "Nghĩ: nhân với", "kẹo chia", "chia đều cho 2 bạn", "Dùng phép chia"]) assert.ok(!blob.includes(marker), `bundle còn chứa: ${marker}`);
  // Đề mẫu: không có biểu thức/đáp án của đề trong bundle (ví dụ 26 + 17 = 43).
  for (const q of bank) assert.ok(!new RegExp(`${q.a}\\s*[+−×*:÷/-]\\s*${q.b}\\s*=\\s*${q.result}`).test(blob), `đáp án đề ${q.id} xuất hiện trong bundle`);
  // Biểu thức chia của đề trong kho (vd 24 : 4 = 6, 24 ÷ 4 = 6) cũng không được nằm trong bundle client.
  for (const q of bank.filter((x) => x.op === ":")) assert.ok(!blob.includes(`${q.a} : ${q.b} = ${q.result}`) && !blob.includes(`${q.a} ÷ ${q.b} = ${q.result}`), `biểu thức chia của đề ${q.id} nằm trong bundle`);
  assert.ok(!/result\s*:\s*\[\s*\w+\s*\+\s*\w+\s*,\s*\w+\s*-\s*\w+/.test(blob), "mã tính kết quả của kho bài nằm trong bundle");
});
