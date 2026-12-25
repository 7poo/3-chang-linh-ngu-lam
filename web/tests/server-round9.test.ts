// Vòng 9 (máy chủ + logic tab): R9-01..R9-05. Dữ liệu giả.
import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { getDb, mkReq, fullSetup, requirePrincipal, childCookie } from "./helpers-a.ts";

const { get, all, run, openDb, migrate, loadMigrations } = await import("../server/db/index.ts");
const { MIGRATIONS } = await import("../server/db/migrations.generated.ts");
const { setClock } = await import("../server/clock.ts");
const c = await import("../server/consent/service.ts");
const media = await import("../server/media/service.ts");
const { buildProfile } = await import("../server/learning/profile.ts");
const { defaultRegistry } = await import("../server/consent/purge.ts");
const { bank } = await import("../lib/math.ts");
const eventsRoute = await import("../app/api/learning/events/route.ts");
const { adoptCookie, hasPinForFamily, markPinVerified } = await import("../lib/tab-identity.ts");
const db = getDb();
const item = bank.find((b) => b.id === "1")!;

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
  const post = async (over: Record<string, unknown> = {}, cookie = s.child) =>
    eventsRoute.POST(mkReq("POST", {
      clientActionId: `act_r9_${Math.random().toString(36).slice(2)}_${++n}`, sessionId: ss.id, problemVersionId: `${prob.problem_key}:v1`, source: "bank", itemKey: `bank-${item.id}`,
      stepKey: "calc", indicator: "CALC.ADD", trackId: "CALC.ADD.D1", stepD: "D1", outcome: "correct", supportBefore: "none", ...over,
    }, cookie), undefined);
  const parent = async () => requirePrincipal(mkReq("GET", undefined, await s.parentCookie()), { role: "parent" });
  return { s, p, prob, ss, post, parent };
}
const cnt = (sql: string, ...a: (string | number)[]) => get<{ n: number }>(db, sql, ...a)!.n;
const att = (p: ReturnType<typeof requirePrincipal>, ss: { id: string }, answer: string) => media.appendEvent(db, p, ss.id, { type: "attempt", problemVersion: 1, detail: answer === "17" ? "ok" : "wrong", answer, stepKey: "calc" });

// ---------------------------------------------------------------- R9-01
/** DB ở 870: MỘT cơ hội, lần thử 1 thuộc G1 (đã thu hồi, sai), lần thử 2 thuộc G2 (đang mở, đúng). Quan sát hiện hành thuộc G2 nhưng tham chiếu lần thử nguồn do `ref` quyết định. */
// R10-01: kết quả lưu trên quan sát phải khớp lần thử nguồn (fixture vòng 9 từng để kết quả 'incorrect' trên nguồn 'correct', trái quy tắc mới).
const outcomeOf = (att: string | null) => (att === null ? "unobserved" : att === "at1" ? "incorrect" : "correct");
function mixedAttemptDb(ref: { initial: string | null; post: string | null }) {
  const old = openDb(":memory:");
  migrate(old, loadMigrations().filter((m) => m.version <= 870));
  run(old, "INSERT INTO families (id, name, created_at) VALUES ('f1', 'Nhà', 1)");
  run(old, "INSERT INTO children (id, family_id, nickname, age, created_at) VALUES ('c1', 'f1', 'Bé', 9, 1)");
  run(old, "INSERT INTO learning_grants (id, child_id, family_id, generation, granted_at, closed_at, closed_reason) VALUES ('G1', 'c1', 'f1', 0, 1, 2, 'revoked')");
  run(old, "INSERT INTO learning_grants (id, child_id, family_id, generation, granted_at) VALUES ('G2', 'c1', 'f1', 0, 3)");
  const exp = Date.now() + 86_400_000;
  run(old, "INSERT INTO study_sessions (id, family_id, child_id, problem_key, problem_version, status, next_seq, access_epoch, started_at, expires_at) VALUES ('s1', 'f1', 'c1', 'pk1', 1, 'active', 2, 0, 1, ?)", exp);
  run(old, "INSERT INTO lrn_problem_versions (id, family_id, child_id, problem_version_id, session_id, source, item_key, variant_group, created_at, expires_at) VALUES ('pvx', 'f1', 'c1', 'pk1:v1', 's1', 'bank', 'bank-1', 'bank-1', 1, ?)", exp);
  run(old, "INSERT INTO lrn_opportunities (id, family_id, child_id, pv_id, step_key, indicator, track_id, presented_at) VALUES ('op1', 'f1', 'c1', 'pvx', 'calc', 'CALC.ADD', 'CALC.ADD.D1', 1)");
  for (const [id, no, out, gr] of [["at1", 1, "incorrect", "G1"], ["at2", 2, "correct", "G2"]] as const) {
    run(old, "INSERT INTO lrn_attempts (id, family_id, child_id, opportunity_id, attempt_no, client_action_id, payload_hash, outcome, support_before, scored_at, grant_id, generation) VALUES (?, 'f1', 'c1', 'op1', ?, ?, 'h', ?, 'none', 1, ?, 0)", id, no, `a_${id}`, out, gr);
  }
  run(old, `INSERT INTO lrn_observations (id, family_id, child_id, opportunity_id, revision, source, validity_status, indicator, track_id, item_key, variant_group, initial_attempt_id, post_attempt_id, initial_outcome, post_outcome, support_level, observed_at, local_day, timezone, expires_at, grant_id, generation)
    VALUES ('ob1', 'f1', 'c1', 'op1', 1, 'valid_bank', 'valid', 'CALC.ADD', 'CALC.ADD.D1', 'bank-1', 'bank-1', ?, ?, ?, ?, 'none', 1, '2026-01-01', 'Asia/Ho_Chi_Minh', ?, 'G2', 0)`,
    ref.initial, ref.post, outcomeOf(ref.initial), outcomeOf(ref.post), exp);
  return old;
}
const ids = (d: ReturnType<typeof openDb>, sql: string) => all<{ id: string }>(d, sql).map((r) => r.id);

test("R9-01: quan sát G2 có initial_attempt_id thuộc G1 (đã thu hồi) KHÔNG vào phạm vi bằng chứng", () => {
  const old = mixedAttemptDb({ initial: "at1", post: null });
  migrate(old);
  assert.deepEqual(ids(old, "SELECT id FROM evidence_in_scope"), [], "kết quả lần thử của grant cũ không được đóng góp hồ sơ");
  old.close();
});

test("R9-01: post_attempt_id thuộc grant khác cũng loại quan sát; nguồn cùng grant thì giữ", () => {
  let old = mixedAttemptDb({ initial: "at2", post: "at1" });
  migrate(old);
  assert.deepEqual(ids(old, "SELECT id FROM evidence_in_scope"), [], "post thuộc G1");
  old.close();
  old = mixedAttemptDb({ initial: "at2", post: null });
  migrate(old);
  assert.deepEqual(ids(old, "SELECT id FROM evidence_in_scope"), ["ob1"], "nguồn cùng grant, cùng cơ hội: vẫn hợp lệ");
  old.close();
});

test("R9-01: lần thử nguồn thuộc CƠ HỘI khác (cùng grant) cũng bị loại", () => {
  const old = mixedAttemptDb({ initial: "at2", post: null });
  run(old, "INSERT INTO lrn_opportunities (id, family_id, child_id, pv_id, step_key, indicator, track_id, presented_at) VALUES ('op2', 'f1', 'c1', 'pvx', 'plan', 'PLAN.ADD', 'PLAN.ADD.D1', 1)");
  run(old, "INSERT INTO lrn_attempts (id, family_id, child_id, opportunity_id, attempt_no, client_action_id, payload_hash, outcome, support_before, scored_at, grant_id, generation) VALUES ('at3', 'f1', 'c1', 'op2', 1, 'a_at3', 'h', 'correct', 'none', 1, 'G2', 0)");
  run(old, "UPDATE lrn_observations SET initial_attempt_id = 'at3' WHERE id = 'ob1'");
  migrate(old);
  assert.deepEqual(ids(old, "SELECT id FROM evidence_in_scope"), []);
  old.close();
});

// ---------------------------------------------------------------- R9-02
const BAD_FIRST: [string, (L: Awaited<ReturnType<typeof lessonSetup>>) => Promise<Record<string, unknown>>][] = [
  ["thiếu eventSeq", async () => ({ answer: "17" })],
  ["sessionId không tồn tại", async () => ({ sessionId: "00000000-0000-4000-8000-000000000999", answer: "17" })],
  ["attempt nhưng thiếu answer", async (L) => ({ eventSeq: att(L.p, L.ss, "17").seq })],
  ["itemKey không khớp bài", async (L) => ({ itemKey: "bank-999", eventSeq: att(L.p, L.ss, "17").seq, answer: "17" })],
];
for (const [name, mk] of BAD_FIRST) {
  test(`R9-02: yêu cầu đầu "${name}" không chiếm phiên bản đề chuẩn: attempt đúng thật sau đó 201 và vào mẫu chuẩn`, async () => {
    const L = await lessonSetup();
    const first = await L.post(await mk(L));
    assert.ok([201, 404, 409].includes(first.status), `first ${first.status}`);
    if (first.status === 201) assert.equal(((await first.json()) as { counts_toward_standard: boolean }).counts_toward_standard, false, "dữ liệu hỗ trợ không vào mẫu chuẩn");
    const b = att(L.p, L.ss, "17");
    const r = await L.post({ eventSeq: b.seq, answer: "17" });
    assert.equal(r.status, 201, "trước đây 409 problem_mismatch");
    assert.equal(((await r.json()) as { counts_toward_standard: boolean }).counts_toward_standard, true);
    const prof = buildProfile(db, await L.parent(), L.s.childId, { persist: false });
    const t = prof.tracks.find((x) => x.track_id === "CALC.ADD.D1");
    assert.equal(t?.counts.n, 1, "đúng một mẫu độc lập");
  });
}

// ---------------------------------------------------------------- R9-03
test("R9-03: xóa learning_profile NULL mọi detail ngoài tập mã của MỌI loại sự kiện (hint/solution_viewed/stopped/started/problem_edited) và hậu điều kiện không cho báo done", async () => {
  const L = await lessonSetup();
  media.appendEvent(db, L.p, L.ss.id, { type: "hint", problemVersion: 1, detail: "l2" });
  media.appendEvent(db, L.p, L.ss.id, { type: "solution_viewed", problemVersion: 1, detail: "l4" });
  const legit = cnt("SELECT COUNT(*) AS n FROM study_events WHERE session_id = ? AND detail IN ('l2','l4')", L.ss.id);
  assert.equal(legit, 2);
  // dữ liệu lịch sử lệch: mã kết quả nằm trong sự kiện không phải attempt
  run(db, "UPDATE study_events SET detail = 'answer:17' WHERE session_id = ? AND type = 'hint'", L.ss.id);
  run(db, "UPDATE study_events SET detail = 'correct' WHERE session_id = ? AND type = 'solution_viewed'", L.ss.id);
  run(db, "UPDATE study_events SET detail = '17' WHERE session_id = ? AND type = 'started'", L.ss.id);
  advance();
  const parent = await L.parent();
  const stub = { ...defaultRegistry(), learning: async () => ({ deleted: 1 }) };
  const bad = c.createDeletionRequest(db, parent, L.s.childId, { scope: "learning_profile" });
  assert.notEqual((await c.processDeletion(db, bad.id, stub)).status, "done", "còn mã lạ trong sự kiện hint/solution_viewed/started thì không báo done");
  assert.equal((await c.processDeletion(db, bad.id)).status, "done");
  assert.equal(cnt("SELECT COUNT(*) AS n FROM study_events WHERE session_id = ? AND detail IN ('answer:17','correct','17')", L.ss.id), 0);
  assert.equal(cnt("SELECT COUNT(*) AS n FROM study_events WHERE session_id = ?", L.ss.id), 3, "sự kiện vẫn còn cho hướng dẫn");
});

test("R9-03: xóa giữ mã hợp lệ không chứa kết quả (l1..l4, stopped child/done/left) để hướng dẫn vẫn chạy", async () => {
  const L = await lessonSetup();
  media.appendEvent(db, L.p, L.ss.id, { type: "hint", problemVersion: 1, detail: "l3" });
  media.appendEvent(db, L.p, L.ss.id, { type: "stopped", problemVersion: 1, detail: "child" });
  advance();
  const parent = await L.parent();
  const r = c.createDeletionRequest(db, parent, L.s.childId, { scope: "learning_profile" });
  assert.equal((await c.processDeletion(db, r.id)).status, "done");
  assert.equal(cnt("SELECT COUNT(*) AS n FROM study_events WHERE session_id = ? AND detail IN ('l3','child')", L.ss.id), 2);
});

// ---------------------------------------------------------------- R9-04
test("R9-04: tab đã có danh tính ba mẹ cũ, cùng gia đình, cookie MỚI (hạn khác), thiếu cờ PIN => lock; có cờ cho gia đình hoặc cùng cookie => adopt", () => {
  const stored = { role: "parent" as const, familyId: "f1", childId: "", epoch: 100 };
  const me = (expiresAt: number) => ({ role: "parent", familyId: "f1", expiresAt });
  assert.equal(adoptCookie(stored, me(200), "/phu-huynh", false, false), "lock", "cookie bị thay, tab này không có cờ PIN nào của gia đình");
  assert.equal(adoptCookie(stored, me(200), "/viec-hom-nay", false, false), "lock");
  assert.equal(adoptCookie(stored, me(200), "/phu-huynh", true, true), "adopt", "cờ PIN khớp cookie hiện tại");
  assert.equal(adoptCookie(stored, me(200), "/phu-huynh", false, true), "adopt", "cùng ba mẹ đăng nhập lại ở nơi khác: tab đã nhập PIN cho gia đình này");
  assert.equal(adoptCookie(stored, me(100), "/phu-huynh", false, false), "adopt", "đúng cookie đã xác thực (F5 thường)");
  assert.equal(adoptCookie(stored, { role: "parent", familyId: "f1" }, "/phu-huynh", false, false), "adopt", "không có hạn phiên để so: giữ hành vi cũ");
});
test("R9-04: hasPinForFamily chỉ đúng với cờ của CHÍNH gia đình đó; cờ hỏng hoặc gia đình khác thì sai", () => {
  const m = new Map<string, string>();
  const s = { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) };
  assert.equal(hasPinForFamily("f1", s), false);
  markPinVerified({ familyId: "f1", epoch: 100 }, s);
  assert.equal(hasPinForFamily("f1", s), true);
  assert.equal(hasPinForFamily("f2", s), false);
  m.set("lac-tab-pin", "1"); assert.equal(hasPinForFamily("f1", s), false);
});

// ---------------------------------------------------------------- R9-05
test("R9-05: checksum migrations.generated khớp nội dung file .sql (880 sửa trực tiếp, sinh lại bằng npm run db:gen)", async () => {
  const { readFileSync } = await import("node:fs");
  const { canonicalMigrationSql } = await import("../scripts/migration-sql.ts");
  for (const m of MIGRATIONS) {
    const sql = canonicalMigrationSql(m.name, readFileSync(new URL(`../server/db/migrations/${m.name}`, import.meta.url), "utf8"));
    assert.equal(m.checksum, createHash("sha256").update(sql).digest("hex"), m.name);
  }
  const adr = readFileSync(new URL("../../docs/adr/ADR-003-005-kien-truc.md", import.meta.url), "utf8");
  assert.match(adr, /ADR-006 \(vòng 9\)/, "ADR-006 vòng 9 ghi quyết định sửa thẳng 880");
});
void childCookie;
