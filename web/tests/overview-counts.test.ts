import test from "node:test";
import assert from "node:assert/strict";
import { bucketOf, countDay, countDayLoaded, familyDayOf, groupTasks, listFor, needToday, carriedOver, parseFilter, summaryItemsOnDay, todayProgress, type Bucket } from "../lib/overview.ts";
import { practiceCount } from "../lib/child-home.ts";
import type { Task } from "../lib/tasks.ts";

const TODAY = "2026-12-22";
const mk = (id: string, status: Task["status"], over: Partial<Task> = {}): Task => ({
  id, title: id, kind: "cap", status, needsHelp: false, paused: false, steps: [], dueDate: TODAY, version: 1, feedback: [], events: [], ...over,
});
// Mô phỏng dữ liệu demo: 1 cần giúp, 1 chờ, 1 xác nhận, 2 việc thường (đã giao, đang làm) trong ngày.
const demo = [mk("giup", "in_progress", { needsHelp: true }), mk("cho", "child_reported_done"), mk("xong", "parent_confirmed"), mk("giao", "assigned"), mk("lam", "in_progress"),
  mk("nhap", "draft"), mk("huy", "cancelled")];

test("demo: 1+1+1+2 = 5, mỗi việc đúng một nhóm", () => {
  const c = countDay(demo, TODAY);
  assert.deepEqual(c, { help: 1, wait: 1, done: 1, other: 2, total: 5 });
  assert.equal(c.help + c.wait + c.done + c.other, c.total);
  assert.equal(bucketOf(mk("a", "assigned")), "other"); assert.equal(bucketOf(mk("d", "draft")), null);
});
test("danh sách của từng bộ lọc cộng lại đúng tổng và khớp số đếm", () => {
  const keys: Bucket[] = ["help", "wait", "done", "other"];
  const ids = keys.flatMap((k) => listFor(demo, TODAY, k).map((t) => t.id));
  assert.equal(new Set(ids).size, ids.length); assert.equal(ids.length, countDay(demo, TODAY).total);
  for (const k of keys) assert.equal(listFor(demo, TODAY, k).length, countDay(demo, TODAY)[k]);
  assert.equal(parseFilter("other"), "other");
});
test("chưa tải thì không có số (khác 0)", () => {
  assert.equal(countDayLoaded(null, TODAY), null); assert.equal(countDayLoaded(undefined, TODAY), null);
  assert.equal(countDayLoaded([], TODAY)?.total, 0);
  assert.equal(todayProgress(null, TODAY), null);
  assert.equal(groupTasks(null, TODAY), null);
});
test("cần ba mẹ hôm nay tách khỏi việc từ ngày khác", () => {
  const t = [...demo, mk("cu", "assigned", { dueDate: "2026-12-20", needsHelp: true }), mk("mai", "child_reported_done", { dueDate: "2026-12-23" })];
  assert.deepEqual(needToday(t, TODAY).map((x) => x.id), ["giup", "cho"]);
  assert.deepEqual(carriedOver(t, TODAY).map((x) => x.id).sort(), ["cu", "mai"]);
  assert.equal(countDay(t, TODAY).total, 5); // việc khác ngày không lọt vào số của hôm nay
});
test("tiến độ trong ngày: đã xác nhận / tổng, bỏ nháp và hủy", () => {
  assert.deepEqual(todayProgress(demo, TODAY), { confirmed: 1, total: 5 });
});
test("gom danh sách dài: mỗi việc một nhóm, tổng, +N, nhãn ngày, số thứ tự cho tên trùng", () => {
  const many: Task[] = [];
  for (let i = 0; i < 23; i++) many.push(mk(`c${i}`, "parent_confirmed", { title: "Chuẩn bị cặp", dueDate: i < 12 ? "2026-12-10" : "2026-12-11" }));
  const t = [...demo, ...many, mk("tru", "in_progress", { dueDate: "2026-12-21" }), mk("sap", "assigned", { dueDate: "2026-12-25" })];
  const g = groupTasks(t, TODAY)!;
  assert.deepEqual(g.map((x) => x.key), ["today", "before", "reported", "confirmed", "upcoming"]);
  assert.deepEqual(g.map((x) => x.total), [3, 1, 1, 24, 1]);
  const ids = g.flatMap((x) => x.items.map((i) => i.task.id));
  assert.equal(new Set(ids).size, ids.length); // không việc nào hiện hai lần
  assert.equal(g.reduce((a, x) => a + x.total, 0), 30);
  const done = g.find((x) => x.key === "confirmed")!;
  assert.equal(done.items.length, 5); assert.equal(done.more, 19);
  assert.equal(done.items[0].task.id, "xong"); // ngày mới nhất trước; việc hôm nay không cần nhãn ngày
  assert.equal(done.items[0].showDate, false);
  assert.equal(done.items[1].task.dueDate, "2026-12-11");
  assert.equal(done.items[1].showDate, true); assert.equal(done.items[1].dateLabel, "11/12");
  assert.deepEqual(done.items.map((i) => i.ordinal), [undefined, 1, 2, 3, 4]); // tên trùng cùng ngày có số thứ tự
  const today = g.find((x) => x.key === "today")!;
  assert.deepEqual(today.items.map((i) => i.task.id), ["giup", "lam", "giao"]); // đang làm trước, việc đã giao sau
  assert.equal(today.items.every((i) => !i.showDate), true);
  assert.equal(groupTasks(t, TODAY, { limit: { confirmed: 10 } })!.find((x) => x.key === "confirmed")!.items.length, 10);
});
test("mốc ngày thống nhất theo múi giờ gia đình (UTC+7) như máy chủ", () => {
  assert.equal(familyDayOf("2026-12-21T18:30:00.000Z"), "2026-12-22");
  assert.equal(familyDayOf("2026-12-22T16:59:59.000Z"), "2026-12-22");
  assert.equal(familyDayOf("2026-12-22T17:00:00.000Z"), "2026-12-23");
  const items = [{ at: "2026-12-21T18:30:00.000Z", id: "a" }, { at: "2026-12-22T17:30:00.000Z", id: "b" }];
  assert.deepEqual(summaryItemsOnDay(items, "2026-12-22").map((x) => x.id), ["a"]);
});
test("số lần luyện tập lấy từ máy chủ; chưa có thì là không biết, không phải 0", () => {
  assert.equal(practiceCount(null), null);
  assert.equal(practiceCount(undefined), null);
  assert.equal(practiceCount({ child_id: "c", date: TODAY, items: [], child_reported: [], parent_confirmed: [], note: "" }), null);
  assert.equal(practiceCount({ child_id: "c", date: TODAY, items: [], child_reported: [], parent_confirmed: [], note: "", practice: { sessions: 0 } }), 0);
  assert.equal(practiceCount({ child_id: "c", date: TODAY, items: [], child_reported: [], parent_confirmed: [], note: "", practice: { sessions: 3 } }), 3);
});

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
