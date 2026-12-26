import test from "node:test";
import assert from "node:assert/strict";
import { demoActs } from "../lib/lac/journey-client.ts";
import { seedJourney, JOURNEY_DEMO } from "../scripts/seed-journey.ts";
import { all, migrate, openDb } from "../server/db/index.ts";
import { livePurposes } from "../server/auth/principal.ts";

test("hành trình giả có tiến bộ đa dạng và việc hôm nay giữ đúng trạng thái", async () => {
  const today = new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10);
  const acts = demoActs(today);
  const taskRefs = acts.filter((a) => a.kind === "viec").map((a) => a.ref);
  assert.equal(new Set(taskRefs).size, taskRefs.length);
  assert.ok(acts.some((a) => a.kind === "bai" && a.ok === false));
  assert.ok(acts.some((a) => a.kind === "bai" && a.ok === true && a.alone === false));
  assert.ok(acts.some((a) => a.kind === "bai" && a.ok === true && a.alone === true));
  const db = openDb(":memory:");
  try {
    migrate(db);
    await seedJourney(db, today);
    assert.ok(livePurposes(db, JOURNEY_DEMO.childId).includes("photo"));
    // docs/40: nhà giả bật sẵn đồng ý cho AI đang cấu hình.
  for (const id of [JOURNEY_DEMO.childId, JOURNEY_DEMO.newChildId]) assert.ok(livePurposes(db, id).includes("tutor_ai") && livePurposes(db, id).includes("companion_ai"));
  assert.deepEqual(all<{ nickname: string }>(db, "SELECT nickname FROM children ORDER BY nickname").map((c) => c.nickname), ["Bống", "Tí"]);
  const count = (sql: string, id: string) => (all<{ n: number }>(db, sql, id)[0]).n;
  assert.ok(count("SELECT COUNT(DISTINCT skill) AS n FROM lac_activity WHERE child_id = ? AND kind = 'bai'", JOURNEY_DEMO.childId) >= 6);
  assert.equal(count("SELECT COUNT(DISTINCT ref) AS n FROM lac_activity WHERE child_id = ? AND kind = 'van' AND ref LIKE 'mau-%'", JOURNEY_DEMO.childId), 6);
  assert.ok(count("SELECT COUNT(DISTINCT day) AS n FROM lac_activity WHERE child_id = ?", JOURNEY_DEMO.newChildId) <= 3);
    const tasks = all<{ title: string; kind: string; status: string; version: number }>(db,
      "SELECT title, kind, status, version FROM tasks WHERE child_id = ? AND due_date = ?", JOURNEY_DEMO.childId, today);
    assert.ok(tasks.some((t) => t.kind === "cap" && t.status === "assigned"));
    assert.ok(tasks.some((t) => t.status === "parent_confirmed" && t.version === 3));
    assert.ok(tasks.some((t) => t.status === "child_reported_done" && t.version === 2));
    assert.equal(all(db, "SELECT id FROM task_events WHERE task_id = ?", "demo_task_today_bag").length, 0);
    await seedJourney(db, today);
    assert.equal(all(db, "SELECT id FROM tasks WHERE child_id = ? AND due_date = ?", JOURNEY_DEMO.childId, today).length, tasks.length);
  } finally { db.close(); }
});
