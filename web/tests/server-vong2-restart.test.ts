// Astra P2 (R09 thật): trạng thái chống dò nằm trong SQLite file; đóng DB và nạp lại module lesson thì câu nhỏ vẫn mở và số lần sai còn nguyên.
// Không dùng helpers-a (nó ép DB :memory:). Dữ liệu giả.
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

process.env.LAC_DB = join(mkdtempSync(join(tmpdir(), "lac-restart-")), "r.sqlite");
process.env.LAC_SESSION_SECRET = "test-secret-test-secret-test-secret-123";
process.env.LAC_MEDIA_DIR = mkdtempSync(join(tmpdir(), "lac-media-"));
delete process.env.LAC_ENV;

const dbm = await import("../server/db/index.ts");
const reg = await import("../app/api/auth/register/route.ts");
const kids = await import("../app/api/family/children/route.ts");
const consents = await import("../app/api/family/children/[childId]/consents/route.ts");
const sess = await import("../app/api/family/children/[childId]/session/route.ts");
const { requirePrincipal } = await import("../server/auth/principal.ts");
const media = await import("../server/media/service.ts");

const req = (method: string, body?: unknown, cookie?: string) => new Request("http://x.test/api", { method, headers: { ...(body ? { "content-type": "application/json" } : {}), ...(cookie ? { cookie } : {}) }, body: body ? JSON.stringify(body) : undefined });
const cookieOf = (r: Response) => (r.headers.get("set-cookie") ?? "").split(";")[0];
const ctx = (childId: string) => ({ params: Promise.resolve({ childId }) });

test("R09 (restart thật): đóng DB, nạp lại module lesson: quiz vẫn mở và đếm lần sai không reset", async () => {
  const parent = cookieOf(await reg.POST(req("POST", { login: "restart1", pin: "123456", familyName: "Nhà thử" }), undefined));
  const childId = ((await (await kids.POST(req("POST", { nickname: "Bé", age: 9 }, parent), undefined)).json()) as { child: { id: string } }).child.id;
  await consents.PUT(req("PUT", { purpose: "guidance", granted: true }, parent), ctx(childId)); // learning_profile TẮT
  const child = cookieOf(await sess.POST(req("POST", {}, parent), ctx(childId)));
  const principal = () => requirePrincipal(req("GET", undefined, child), { role: "child" }, dbm.getDb());
  const prob = media.confirmTextProblem(dbm.getDb(), principal(), { text: "24 + 15", quantities: [{ role: "a", value: 24, unit: "" }] });
  const ss = media.startStudySession(dbm.getDb(), principal(), prob.problem_key);

  const before = await import("../server/learning/lesson.ts");
  const run = (m: typeof before, body: Record<string, unknown>) => m.lessonAction(dbm.getDb(), principal(), ss.id, { problem_version: 1, ...body }, null) as Record<string, any>;
  for (let i = 0; i < 3; i++) assert.equal(run(before, { action: "check", step: "plan", answer: "×" }).verdict, "incorrect");
  assert.equal(run(before, { action: "check", step: "calc", answer: "39" }).verdict, "correct");

  // "Khởi động lại": đóng kết nối, bỏ module cũ, mở lại cùng tệp DB.
  dbm.closeDb();
  const after = await import("../server/learning/lesson.ts?restarted=1" as string) as typeof before;
  assert.notEqual(after, before, "module nạp lại là một bản mới (không giữ Map RAM)");
  const q = run(after, { action: "quiz", answer: "5" });
  assert.equal(typeof q.correct, "boolean", "quiz vẫn mở dù learning_profile tắt và RAM đã mất");
  const g = dbm.getDb().prepare("SELECT wrong_count FROM lesson_step_guards WHERE session_id = ? AND problem_version = 1 AND step_key = 'plan'").get(ss.id) as { wrong_count: number };
  assert.equal(g.wrong_count, 3, "số lần sai còn nguyên sau khi khởi động lại");
  for (let i = 0; i < after.MAX_WRONG_PER_STEP - 3; i++) assert.equal(run(after, { action: "check", step: "plan", answer: "×" }).verdict, "incorrect");
  assert.throws(() => run(after, { action: "check", step: "plan", answer: "+" }), (e: { status?: number; code?: string }) => e.status === 429 && e.code === "check_limit");
});
