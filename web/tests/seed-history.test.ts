// Lịch sử demo (scripts/seed-history.ts): lặp lại được, chỉ gia đình demo, từ chối môi trường thật, hồ sơ có bằng chứng hợp lệ qua đường dịch vụ thật.
process.env.LAC_DB = ":memory:";
process.env.LAC_SESSION_SECRET = "test-secret-test-secret-test-secret-123";
delete process.env.LAC_ENV;
import { test } from "node:test";
import assert from "node:assert/strict";
import { setClock } from "../server/clock.ts";
import { all, get, migrate, openDb, run, type Db } from "../server/db/index.ts";
import { createParentSession, registerFamily } from "../server/auth/service.ts";
import { resolveSession, type Principal } from "../server/auth/principal.ts";
import { buildProfile } from "../server/learning/profile.ts";
import { projectFootprint } from "../server/learning/service.ts";
import { listTasks } from "../server/tasks/service.ts";
import { buildSummary } from "../server/summary/service.ts";
import { seedDemoHistory } from "../scripts/seed-history.ts";
import { DEMO } from "../scripts/seed-demo.ts";
import { TASK_CATEGORIES } from "../lib/task-catalog.ts";

const NOW = Date.UTC(2026, 5, 15, 12, 0, 0); // 19:00 giờ VN, để việc "hôm nay" không bị kẹp trước thời điểm chạy
const dayOf = (offset: number) => new Date(NOW + 7 * 3600_000 + offset * 86_400_000).toISOString().slice(0, 10);

function fresh(): Db { const d = openDb(":memory:"); migrate(d); return d; }
function parentPrincipal(db: Db): Principal {
  const s = createParentSession(db, DEMO.familyId, DEMO.parentId);
  const r = resolveSession(db, "parent", s.sessionId);
  assert.ok(r.ok);
  return r.principal;
}

/** Cấu trúc không có id/ngẫu nhiên: dùng để so hai lần chạy. */
function shape(db: Db, p: Principal) {
  const tasks = listTasks(db, p, { from: dayOf(-16), to: dayOf(45), childId: DEMO.childId }).map((t) => ({
    title: t.title, kind: t.kind, status: t.status, due: t.due_date, help: t.needs_help, paused: t.paused,
    steps: t.steps.map((s) => s.done), feedback: t.feedback.map((f) => f.text), events: t.events.map((e) => `${e.at}|${e.actor}|${e.type}|${e.detail ?? ""}`),
  }));
  const obs = all(db, "SELECT track_id, item_key, initial_outcome, post_outcome, support_level, local_day, source, validity_status FROM evidence_in_scope WHERE child_id = ? AND is_current = 1 ORDER BY observed_at, seq", DEMO.childId);
  const study = all(db, "SELECT e.type, e.detail, e.created_at FROM study_events e JOIN study_sessions s ON s.id = e.session_id WHERE s.child_id = ? ORDER BY e.created_at, s.started_at, e.seq", DEMO.childId);
  return JSON.stringify({ tasks, obs, study });
}

const count = (db: Db, sql: string, ...a: string[]) => get<{ n: number }>(db, sql, ...a)!.n;

test("chạy lại hai lần cho cùng kết quả (cùng ngày), không để lại dữ liệu của lần trước", async () => {
  const db = fresh();
  const a = await seedDemoHistory(db, { now: NOW });
  const sa = shape(db, parentPrincipal(db));
  const totals = (): number[] => ["tasks", "task_events", "task_steps", "study_sessions", "study_events", "problem_versions", "lrn_attempts", "lrn_observations", "lrn_opportunities", "learning_grants"]
    .map((t) => count(db, `SELECT COUNT(*) AS n FROM ${t}`));
  const ta = totals();
  const b = await seedDemoHistory(db, { now: NOW });
  assert.deepEqual(b, a);
  assert.equal(shape(db, parentPrincipal(db)), sa);
  assert.deepEqual(totals(), ta);
  assert.equal(count(db, "SELECT COUNT(*) AS n FROM families"), 1);
  assert.equal(count(db, "SELECT COUNT(*) AS n FROM learning_grants WHERE closed_at IS NULL"), 1);
  db.close();
});

test("chỉ gia đình demo: gia đình khác không bị đụng, mọi dòng mới thuộc demo, không để phiên rác", async () => {
  const db = fresh();
  const other = await registerFamily(db, { login: "khac-demo-test", pin: "123456", familyName: "Nhà khác" });
  const cid = "other-child";
  run(db, "INSERT INTO children (id, family_id, nickname, age, created_at) VALUES (?, ?, 'Bé khác', 9, 1)", cid, other.familyId);
  run(db, "INSERT INTO tasks (id, family_id, child_id, title, kind, status, due_date, created_at, updated_at) VALUES ('other-task', ?, ?, 'Việc nhà khác', 'hoc', 'assigned', '2026-06-15', 1, 1)", other.familyId, cid);
  const before = JSON.stringify(all(db, "SELECT * FROM tasks WHERE family_id = ?", other.familyId));
  await seedDemoHistory(db, { now: NOW });
  assert.equal(JSON.stringify(all(db, "SELECT * FROM tasks WHERE family_id = ?", other.familyId)), before);
  for (const t of ["tasks", "task_events", "study_sessions", "problem_versions", "lrn_observations", "lrn_attempts", "learning_grants", "consent_ledger"]) {
    assert.equal(count(db, `SELECT COUNT(*) AS n FROM ${t} WHERE family_id <> ? AND family_id <> ?`, DEMO.familyId, other.familyId), 0, t);
    assert.equal(count(db, `SELECT COUNT(*) AS n FROM ${t} WHERE family_id = ?`, other.familyId), t === "tasks" ? 1 : 0, t);
  }
  assert.equal(count(db, "SELECT COUNT(*) AS n FROM children WHERE family_id = ?", DEMO.familyId), 1);
  assert.equal(count(db, "SELECT COUNT(*) AS n FROM child_sessions WHERE family_id = ?", DEMO.familyId), 0);
  assert.equal(count(db, "SELECT COUNT(*) AS n FROM parent_sessions WHERE family_id = ?", DEMO.familyId), 0);
  assert.match(String(get<{ name: string }>(db, "SELECT name FROM families WHERE id = ?", DEMO.familyId)?.name), /\[DEMO\]/);
  assert.match(String(get<{ nickname: string }>(db, "SELECT nickname FROM children WHERE id = ?", DEMO.childId)?.nickname), /\[DEMO\]/);
  db.close();
});

test("từ chối khi NODE_ENV=production hoặc LAC_ENV=real, không ghi gì", async () => {
  const db = fresh();
  for (const [k, v] of [["LAC_ENV", "real"], ["NODE_ENV", "production"]] as const) {
    const old = process.env[k];
    (process.env as Record<string, string | undefined>)[k] = v;
    try { await assert.rejects(seedDemoHistory(db, { now: NOW }), /Từ chối/); } finally {
      if (old === undefined) delete (process.env as Record<string, string | undefined>)[k]; else (process.env as Record<string, string | undefined>)[k] = old;
    }
  }
  assert.equal(count(db, "SELECT COUNT(*) AS n FROM families"), 0);
  db.close();
});

test("việc: đủ các trạng thái, có yêu cầu giúp, mở lại có lý do, lời nhắn; hôm nay có việc cần ba mẹ", async () => {
  const db = fresh();
  const s = await seedDemoHistory(db, { now: NOW });
  const p = parentPrincipal(db);
  for (const st of ["draft", "assigned", "in_progress", "child_reported_done", "parent_confirmed", "cancelled"]) assert.ok((s.tasksByStatus[st] ?? 0) >= 1, st);
  assert.ok(s.tasksTotal >= 30);
  const tasks = [...listTasks(db, p, { from: dayOf(-27), to: dayOf(-15), childId: DEMO.childId }), ...listTasks(db, p, { from: dayOf(-14), to: dayOf(45), childId: DEMO.childId })];
  assert.equal(tasks.length, s.tasksTotal);
  assert.ok(tasks.some((t) => t.kind === "cap") && tasks.some((t) => t.kind === "hoc"));
  assert.ok(tasks.some((t) => t.needs_help && t.status === "in_progress" && t.due_date === dayOf(0)), "một yêu cầu giúp còn mở hôm nay");
  assert.ok(tasks.some((t) => t.status === "child_reported_done" && t.due_date === dayOf(0)), "một việc chờ xác nhận hôm nay");
  assert.ok(tasks.some((t) => t.status === "in_progress" && t.events.some((e) => e.type === "reopen_confirmed" && /viết lại/.test(e.detail ?? ""))), "việc đã mở lại kèm lý do");
  assert.ok(tasks.some((t) => t.status === "cancelled" && t.events.some((e) => e.type === "cancel" && (e.detail ?? "").length > 0)));
  assert.ok(tasks.some((t) => t.paused));
  assert.ok(s.feedback >= 8);
  assert.ok(tasks.every((t) => t.due_date >= dayOf(-27)), "mốc tương đối so với ngày chạy");
  assert.ok(tasks.some((t) => t.due_date < dayOf(-21)), "trải đủ 28 ngày");
  const completed = tasks.filter((t) => t.status === "parent_confirmed" || t.status === "child_reported_done");
  assert.ok(new Set(completed.map((t) => t.category)).size >= 7, "ít nhất 7 loại việc đã xong");
  assert.equal(new Set(tasks.map((t) => t.category)).size, TASK_CATEGORIES.length, "đủ chín loại việc");
  const past = Array.from({ length: 27 }, (_, i) => tasks.filter((t) => t.due_date === dayOf(-i - 1)).length);
  assert.ok(past.filter((n) => n === 0).length >= 3, "có vài ngày không có việc");
  assert.ok(new Set(past).size >= 3, "số việc mỗi ngày không đều");
  assert.ok(tasks.some((t) => t.steps.some((x) => x.hint.startsWith("Úp áo") || x.hint.startsWith("Đếm thêm 2"))), "có bước kèm gợi ý riêng");
  // Xác nhận chỉ do phụ huynh: mọi sự kiện confirm có actor parent, và việc xác nhận phải có bé báo xong trước đó.
  assert.equal(count(db, "SELECT COUNT(*) AS n FROM task_events WHERE family_id = ? AND type = 'confirm' AND actor <> 'parent'", DEMO.familyId), 0);
  for (const t of tasks.filter((x) => x.status === "parent_confirmed")) {
    const types = t.events.map((e) => e.type);
    assert.ok(types.indexOf("child_report_done") >= 0 && types.indexOf("child_report_done") < types.lastIndexOf("confirm"), t.title);
  }
  const sum = buildSummary(db, p, DEMO.childId, dayOf(0));
  assert.ok(sum.items.length > 0);
  db.close();
});

test("hồ sơ: bằng chứng đủ nhiều ở nhiều bước, có ca ít quan sát, không điểm tổng, mọi bằng chứng thuộc grant đang mở", async () => {
  const db = fresh();
  const s = await seedDemoHistory(db, { now: NOW });
  const p = parentPrincipal(db);
  const prof = buildProfile(db, p, DEMO.childId, { asOf: NOW, persist: false });
  assert.ok(prof.tracks.length >= 8);
  assert.ok(s.observations >= 20);
  assert.ok(prof.tracks.filter((t) => t.counts.n >= 2).length >= 5, "nhiều bước đã có nhiều lần quan sát");
  assert.ok(prof.tracks.some((t) => t.counts.n <= 1), "có ca ít quan sát");
  assert.ok(prof.tracks.some((t) => t.counts.r > 0), "có lần đúng sau gợi ý");
  assert.ok(prof.tracks.some((t) => t.counts.c < t.counts.n), "có lần sai ngay");
  assert.ok(prof.tracks.some((t) => t.reason_code === "assisted_only"), "có ca chỉ có lần làm có hỗ trợ");
  assert.ok(new Set(prof.tracks.flatMap((t) => t.history.map((h) => h.local_day))).size >= 8, "trải trên nhiều ngày để biểu đồ 7/30 ngày có hình");
  assert.equal(JSON.stringify(prof).match(/"(score|total|overall|level_score|grade)"/), null, "không điểm tổng");
  assert.equal(prof.rule.approved, false);
  // Bất biến: mọi quan sát/lần thử nằm trong phạm vi grant đang mở, không có bằng chứng ngoài grant.
  const grant = get<{ id: string; generation: number; granted_at: number }>(db, "SELECT id, generation, granted_at FROM learning_grants WHERE child_id = ? AND closed_at IS NULL", DEMO.childId)!;
  assert.equal(count(db, "SELECT COUNT(*) AS n FROM lrn_observations WHERE generation IS NOT " + grant.generation), 0);
  assert.equal(count(db, "SELECT COUNT(*) AS n FROM lrn_observations WHERE grant_id IS NOT ?", grant.id), 0);
  assert.equal(count(db, "SELECT COUNT(*) AS n FROM lrn_attempts WHERE grant_id IS NOT ?", grant.id), 0);
  assert.equal(count(db, "SELECT COUNT(*) AS n FROM lrn_opportunities WHERE grant_id IS NOT ?", grant.id), 0);
  assert.equal(count(db, "SELECT COUNT(*) AS n FROM lrn_observations"), count(db, "SELECT COUNT(*) AS n FROM evidence_in_scope"));
  assert.equal(count(db, "SELECT COUNT(*) AS n FROM lrn_attempts"), count(db, "SELECT COUNT(*) AS n FROM evidence_in_scope_attempts"));
  assert.equal(count(db, "SELECT COUNT(*) AS n FROM lrn_observations WHERE observed_at < ?", String(grant.granted_at) as never), 0, "không có bằng chứng trước lúc cấp quyền");
  assert.equal(count(db, "SELECT COUNT(*) AS n FROM lrn_observations WHERE source <> 'valid_bank'"), 0);
  // Phiên học: bài trong kho, có gợi ý, có xem cách làm, có bỏ dở.
  const types = new Set(all<{ type: string }>(db, "SELECT DISTINCT type FROM study_events").map((r) => r.type));
  for (const t of ["started", "hint", "attempt", "solution_viewed", "stopped"]) assert.ok(types.has(t), t);
  assert.ok(count(db, "SELECT COUNT(*) AS n FROM study_events WHERE type = 'stopped' AND detail = 'child'") >= 1);
  assert.equal(count(db, "SELECT COUNT(*) AS n FROM study_sessions WHERE status = 'active'"), 0);
  // Dấu chân của một phiên có kết quả.
  const sess = get<{ id: string }>(db, "SELECT id FROM study_sessions WHERE child_id = ? ORDER BY started_at LIMIT 1", DEMO.childId)!;
  setClock(() => NOW); // NOW cố định trong quá khứ: hạn lưu của bằng chứng tính theo đồng hồ này
  try { assert.ok(projectFootprint(db, p, sess.id, DEMO.childId).length >= 1); } finally { setClock(); }
  db.close();
});

test("thu hồi hồ sơ học tập thì toàn bộ bằng chứng seed ra khỏi phạm vi (bất biến vẫn áp dụng cho dữ liệu seed)", async () => {
  const db = fresh();
  await seedDemoHistory(db, { now: NOW });
  const p = parentPrincipal(db);
  const { updateConsent } = await import("../server/consent/service.ts");
  updateConsent(db, p, DEMO.childId, { purpose: "learning_profile", status: "revoked", policyVersion: "p0.1" });
  assert.equal(count(db, "SELECT COUNT(*) AS n FROM evidence_in_scope WHERE child_id = ?", DEMO.childId), 0);
  db.close();
});

test("hỏi bài: khoảng 30 bài đủ bốn phép, ba kiểu kết quả sau lần đầu chưa đúng, nhân chia có trong 7 ngày gần nhất", async () => {
  const db = fresh();
  const s = await seedDemoHistory(db, { now: NOW });
  assert.ok(s.studySessions >= 30);
  const p = parentPrincipal(db);
  const prof = buildProfile(db, p, DEMO.childId, { asOf: NOW, persist: false });
  const hist = prof.tracks.flatMap((t) => t.history.map((h) => ({ ...h, op: t.track_id.split(".")[1].split("_")[0] })));
  for (const op of ["ADD", "SUB", "MUL", "DIV"]) for (const step of ["PLAN", "CALC"]) assert.ok(prof.tracks.some((t) => t.track_id.startsWith(`${step}.${op}`)), `${step}.${op}`);
  const missed = hist.filter((h) => h.first_try === "incorrect");
  assert.ok(missed.some((h) => h.support_level !== "none" && h.after_help === "correct"), "gợi ý rồi đúng");
  assert.ok(missed.some((h) => hist.some((x) => x.indicator === h.indicator && x.item_key === h.item_key && x.local_day > h.local_day && x.first_try === "correct")), "làm lại cùng bài ở ngày sau thì đúng");
  assert.ok(missed.some((h) => h.after_help !== "correct"), "chưa đúng");
  // Mỗi phép một câu chuyện.
  const days = (op: string) => hist.filter((h) => h.op === op);
  const share = (list: typeof hist) => list.filter((h) => h.support_level === "none").length / list.length;
  assert.ok(share(days("ADD")) >= 0.8, "cộng: phần lớn tự làm");
  const sub = days("SUB");
  assert.ok(share(sub.filter((h) => h.local_day < dayOf(-13))) < 0.5 && share(sub.filter((h) => h.local_day > dayOf(-10))) >= 0.8, "trừ: từ cần gợi ý sang tự làm");
  assert.ok(share(days("MUL").filter((h) => h.indicator.startsWith("CALC"))) <= 0.25, "nhân: phần tính vẫn hay cần gợi ý");
  assert.equal(new Set(days("DIV").map((h) => h.local_day)).size, 2, "chia: mới hai bài");
  const week = hist.filter((h) => h.local_day >= dayOf(-6));
  assert.ok(new Set(week.map((h) => `${h.local_day}|${h.item_key}`)).size >= 3);
  for (const op of ["MUL", "DIV"]) assert.ok(week.some((h) => h.op === op), `${op} trong 7 ngày`);
  db.close();
});
