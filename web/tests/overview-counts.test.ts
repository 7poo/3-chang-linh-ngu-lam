// Tóm tắt theo ngày của máy chủ: đếm phiên, đồng ý, quyền giữa các nhà và các bé. Dữ liệu giả.
import { test } from "node:test";
import assert from "node:assert/strict";

// ---- Máy chủ đếm phiên Hỏi bài theo ngày (thay cho "Luyện tập (0)" đọc bộ nhớ thiết bị) ----
test("summary trả practice.sessions đếm theo trẻ và ngày gia đình, chỉ phụ huynh cùng nhà", async () => {
  const h = await import("./helpers-a.ts");
  const { buildSummary } = await import("../server/summary/service.ts");
  const db = h.getDb();
  const { parent } = await h.newFamily();
  const childId = await h.newChild(parent);
  const { parent: other } = await h.newFamily();
  const p = h.requirePrincipal(h.mkReq("GET", undefined, parent), { role: "parent" }, db);
  const at = Date.parse("2026-12-22T03:00:00Z"); // 10:00 giờ gia đình, ngày 22/12
  const ins = (id: string, t: number) => db.prepare("INSERT INTO study_sessions (id, family_id, child_id, problem_key, problem_version, status, next_seq, access_epoch, started_at, expires_at) VALUES (?, ?, ?, 'k', 1, 'active', 2, 0, ?, ?)").run(id, p.familyId, childId, t, t + 86400_000);
  const { setConsent } = await import("../server/auth/service.ts");
  setConsent(db, p, childId, "learning_profile", true);
  ins("s1", at); ins("s2", at + 3600_000);
  ins("s3", Date.parse("2026-12-22T17:30:00Z")); // 00:30 ngày 23 giờ gia đình
  assert.deepEqual(buildSummary(db, p, childId, "2026-12-22").practice, { sessions: 2 });
  assert.deepEqual(buildSummary(db, p, childId, "2026-12-23").practice, { sessions: 1 });
  assert.equal(buildSummary(db, p, childId, "2026-12-21").practice?.sessions, 0);
  const po = h.requirePrincipal(h.mkReq("GET", undefined, other), { role: "parent" }, db);
  assert.throws(() => buildSummary(db, po, childId, "2026-12-22")); // nhà khác không xem được
});

test("summary: tắt quyền 'Ghi lại tiến bộ' -> practice là null dù còn phiên cũ; cấp lại thì đếm lại; trẻ A không lộ số của trẻ B", async () => {
  const h = await import("./helpers-a.ts");
  const { buildSummary } = await import("../server/summary/service.ts");
  const { setConsent } = await import("../server/auth/service.ts");
  const db = h.getDb();
  const { parent } = await h.newFamily();
  const a = await h.newChild(parent), b = await h.newChild(parent);
  const p = h.requirePrincipal(h.mkReq("GET", undefined, parent), { role: "parent" }, db);
  const at = Date.parse("2026-12-22T03:00:00Z");
  const ins = (id: string, child: string) => db.prepare("INSERT INTO study_sessions (id, family_id, child_id, problem_key, problem_version, status, next_seq, access_epoch, started_at, expires_at) VALUES (?, ?, ?, 'k', 1, 'active', 2, 0, ?, ?)").run(id, p.familyId, child, at, at + 86400_000);
  setConsent(db, p, a, "learning_profile", true); setConsent(db, p, b, "learning_profile", true);
  ins("pa1", a); ins("pa2", a); ins("pb1", b);
  assert.deepEqual(buildSummary(db, p, a, "2026-12-22").practice, { sessions: 2 }, "A chỉ thấy phiên của A");
  assert.deepEqual(buildSummary(db, p, b, "2026-12-22").practice, { sessions: 1 }, "B chỉ thấy phiên của B");
  setConsent(db, p, a, "learning_profile", false);
  assert.equal(buildSummary(db, p, a, "2026-12-22").practice, null, "tắt quyền: không trả số phiên");
  assert.deepEqual(buildSummary(db, p, b, "2026-12-22").practice, { sessions: 1 }, "tắt của A không ảnh hưởng B");
  const s = JSON.stringify(buildSummary(db, p, a, "2026-12-22"));
  assert.doesNotMatch(s, /"sessions"/, "không còn số phiên nào trong phản hồi của A");
  setConsent(db, p, a, "learning_profile", true);
  assert.deepEqual(buildSummary(db, p, a, "2026-12-22").practice, { sessions: 2 });
});

test("Vòng 33: phiên trẻ A bị từ chối khi xin tóm tắt hoặc hồ sơ của trẻ B (cùng nhà), phiên A không có quyền phụ huynh", async () => {
  const h = await import("./helpers-a.ts");
  const { buildSummary } = await import("../server/summary/service.ts");
  const { buildProfile } = await import("../server/learning/profile.ts");
  const db = h.getDb();
  const { parent, login } = await h.newFamily();
  const a = await h.newChild(parent), b = await h.newChild(parent);
  const parent2 = await h.parentLogin(login);
  const ca = await h.childCookie(parent2, a);
  const pa = h.requirePrincipal(h.mkReq("GET", undefined, ca), { role: "child" }, db);
  assert.throws(() => buildSummary(db, pa, a, "2026-12-22"), /phụ huynh|forbidden/i, "phiên trẻ không đọc tóm tắt của chính mình");
  assert.throws(() => buildSummary(db, pa, b, "2026-12-22"), "phiên trẻ A không đọc tóm tắt của B");
  assert.throws(() => buildProfile(db, pa, b), "phiên trẻ A không đọc hồ sơ của B");
  assert.doesNotThrow(() => buildProfile(db, pa, a), "A đọc được hồ sơ của chính mình khi còn quyền");
});

test("Vòng 35: tải việc theo hai khoảng (-50..+11, +12..+45) thấy việc hạn -20 và +40 ngày; khoảng cũ (-28..+33) bỏ sót +40; không lẫn trẻ khác", async () => {
  const h = await import("./helpers-a.ts");
  const { listTasks, createTask } = await import("../server/tasks/service.ts");
  const db = h.getDb();
  const { parent } = await h.newFamily();
  const a = await h.newChild(parent), b = await h.newChild(parent);
  const p = h.requirePrincipal(h.mkReq("GET", undefined, parent), { role: "parent" }, db);
  const shift = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString("en-CA"); };
  const mk = (child: string, title: string, n: number) => createTask(db, p, crypto.randomUUID(), { childId: child, title, kind: "hoc", dueDate: shift(n), assign: true });
  mk(a, "tre-20", -20); mk(a, "tre+40", 40); mk(a, "tre+5", 5); mk(b, "khac+40", 40);
  const ids = (from: number, to: number) => listTasks(db, p, { from: shift(from), to: shift(to), childId: a }).map((t) => t.title).sort();
  assert.deepEqual(ids(-28, 33), ["tre+5", "tre-20"], "khoảng cũ bỏ sót việc hạn +40");
  const both = [...ids(-50, 11), ...ids(12, 45)].sort();
  assert.deepEqual(both, ["tre+40", "tre+5", "tre-20"]);
  assert.ok(!both.includes("khac+40"), "không lẫn việc của trẻ khác");
});
