import test from "node:test";
import assert from "node:assert/strict";
import { getDb, mkReq, ctx, fullSetup, requirePrincipal, newFamily, newChild, childCookie, PNG } from "./helpers-a.ts";

const { run } = await import("../server/db/index.ts");
const { buildPromptContext, addDeclared, updateDeclared, deleteDeclared, listDeclared } = await import("../server/context/index.ts");
const svc = await import("../server/media/service.ts");
const { HttpError } = await import("../server/http.ts");
const consentRoute = await import("../app/api/family/children/[childId]/consents/route.ts");

const db = getDb();
const status = (e: unknown) => (e as InstanceType<typeof HttpError>).status;

test("chỉ nạp khai báo đúng trẻ, đúng mục đích; sửa/xóa có hiệu lực lượt kế", async () => {
  const s = await fullSetup();
  const parent = requirePrincipal(mkReq("GET", undefined, await s.parentCookie()), { role: "parent" });
  const other = await fullSetup();
  const g1 = addDeclared(db, parent, s.childId, { scope: "style", purpose: "guidance", value: "câu ngắn, từng bước" });
  addDeclared(db, parent, s.childId, { scope: "interest", purpose: "guidance", value: "bóng đá" });
  addDeclared(db, parent, s.childId, { scope: "interest", purpose: "photo", value: "CHỈ-CHO-ẢNH" });
  addDeclared(db, other.principal().role === "child" ? requirePrincipal(mkReq("GET", undefined, await other.parentCookie()), { role: "parent" }) : parent, other.childId, { scope: "interest", purpose: "guidance", value: "TRẺ-KHÁC" });

  const p = s.principal();
  const c1 = buildPromptContext(db, p, "guidance");
  assert.deepEqual(c1.declared.map((d) => d.value).sort(), ["bóng đá", "câu ngắn, từng bước"]);
  assert.ok(!c1.text.includes("CHỈ-CHO-ẢNH") && !c1.text.includes("TRẺ-KHÁC"));
  assert.deepEqual(buildPromptContext(db, p, "photo").declared.map((d) => d.value), ["CHỈ-CHO-ẢNH"]);

  updateDeclared(db, parent, s.childId, g1.id, { value: "câu rất ngắn" });
  assert.ok(buildPromptContext(db, p, "guidance").text.includes("câu rất ngắn"));
  assert.ok(!buildPromptContext(db, p, "guidance").text.includes("từng bước"));
  deleteDeclared(db, parent, s.childId, g1.id);
  assert.equal(buildPromptContext(db, p, "guidance").declared.length, 1);

  // trẻ không sửa được khai báo của trẻ khác; phụ huynh nhà khác không thấy
  assert.throws(() => listDeclared(db, other.principal(), s.childId), (e: unknown) => status(e) === 404);
  const strangerParent = requirePrincipal(mkReq("GET", undefined, (await newFamily()).parent), { role: "parent" });
  assert.throws(() => addDeclared(db, strangerParent, s.childId, { scope: "style", purpose: "guidance", value: "x" }), (e: unknown) => status(e) === 404);
});

test("không nhận suy diễn: nguồn chỉ parent/child, scope và giá trị bị kiểm", async () => {
  const s = await fullSetup();
  const parent = requirePrincipal(mkReq("GET", undefined, await s.parentCookie()), { role: "parent" });
  assert.throws(() => addDeclared(db, parent, s.childId, { scope: "personality", purpose: "guidance", value: "nhút nhát" }), (e: unknown) => status(e) === 422);
  assert.throws(() => addDeclared(db, parent, s.childId, { scope: "interest", purpose: "memory", value: "x" }), (e: unknown) => status(e) === 422);
  assert.throws(() => addDeclared(db, parent, s.childId, { scope: "interest", purpose: "guidance", value: "gọi 0912345678 hoặc a@b.c" }), (e: unknown) => status(e) === 422);
  assert.throws(() => run(db, "INSERT INTO declared_context (id, family_id, child_id, scope, purpose, value, source, created_at, updated_at) VALUES ('x', ?, ?, 'interest', 'guidance', 'v', 'model', 1, 1)", parent.familyId, s.childId));
  // trẻ tự khai thì nguồn là child
  const mine = addDeclared(db, s.principal(), s.childId, { scope: "style", purpose: "guidance", value: "thích hình" });
  assert.equal(mine.source, "child");
});

test("snapshot, quan sát, suy diễn không bao giờ lọt vào prompt (kể cả purpose learning_profile)", async () => {
  const s = await fullSetup();
  const parent = requirePrincipal(mkReq("GET", undefined, await s.parentCookie()), { role: "parent" });
  addDeclared(db, parent, s.childId, { scope: "style", purpose: "learning_profile", value: "ngắn gọn" });
  db.exec("CREATE TABLE IF NOT EXISTS learning_profile_snapshots (child_id TEXT, summary TEXT); CREATE TABLE IF NOT EXISTS learning_observations (child_id TEXT, note TEXT)");
  run(db, "INSERT INTO learning_profile_snapshots VALUES (?, 'SNAPSHOT-BI-MAT: yếu phân số')", s.childId);
  run(db, "INSERT INTO learning_observations VALUES (?, 'QUAN-SAT-BI-MAT')", s.childId);
  const p = s.principal();
  const pv = svc.confirmTextProblem(db, p, { text: "42 - 16 = ?", quantities: [{ role: "total", value: 42, unit: "" }] });
  const ss = svc.startStudySession(db, p, pv.problem_key);
  svc.appendEvent(db, p, ss.id, { type: "hint", problemVersion: 1 });
  for (const purpose of ["guidance", "photo", "learning_profile"] as const) {
    const c = JSON.stringify(buildPromptContext(db, p, purpose));
    assert.ok(!/SNAPSHOT-BI-MAT|QUAN-SAT-BI-MAT|yếu phân số/.test(c), purpose);
  }
  const g = buildPromptContext(db, p, "guidance");
  assert.equal(g.session?.problemText, "42 - 16 = ?");
  assert.deepEqual(g.session?.recentEvents, ["started", "hint"]);
  assert.equal(buildPromptContext(db, p, "learning_profile").session, null); // mục đích hồ sơ không nhận nội dung phiên
  // sửa đề: lượt kế chỉ thấy bản mới
  svc.confirmTextProblem(db, p, { text: "50 - 7 = ?", quantities: [], problemKey: pv.problem_key });
  const g2 = buildPromptContext(db, p, "guidance");
  assert.equal(g2.session?.problemVersion, 2);
  assert.ok(!g2.text.includes("42 - 16"));
});

test("thiếu đồng ý, thu hồi hoặc principal phụ huynh: không dựng được ngữ cảnh", async () => {
  const s = await fullSetup(["guidance"]);
  assert.throws(() => buildPromptContext(db, s.principal(), "photo"), (e: unknown) => status(e) === 403);
  const parent = requirePrincipal(mkReq("GET", undefined, await s.parentCookie()), { role: "parent" });
  assert.throws(() => buildPromptContext(db, parent, "guidance"), (e: unknown) => status(e) === 403);
  const p = s.principal();
  await consentRoute.PUT(mkReq("PUT", { purpose: "guidance", granted: false }, await s.parentCookie()), ctx({ childId: s.childId }));
  assert.throws(() => buildPromptContext(db, p, "guidance"), (e: unknown) => status(e) === 401);
  void [newChild, childCookie, PNG];
});
