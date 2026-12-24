// docs/28: dữ liệu demo 12 tháng đủ sáu mảng, lặp lại được. Dữ liệu giả.
process.env.LAC_DB = ":memory:";
process.env.LAC_SESSION_SECRET = "test-secret-test-secret-test-secret-123";
delete process.env.LAC_ENV;
import { test } from "node:test";
import assert from "node:assert/strict";
import { all, migrate, openDb, type Db } from "../server/db/index.ts";
import { createParentSession } from "../server/auth/service.ts";
import { resolveSession, type Principal } from "../server/auth/principal.ts";
import { yearSummary, listRange } from "../server/journal/service.ts";
import { seedDemoHistory } from "../scripts/seed-history.ts";
import { DEMO } from "../scripts/seed-demo.ts";
import { ASPECTS } from "../lib/growth-catalog.ts";
import { interests } from "../lib/growth.ts";

const NOW = Date.UTC(2026, 11, 20, 12, 0, 0);
const parent = (db: Db): Principal => {
  const s = createParentSession(db, DEMO.familyId, DEMO.parentId);
  const r = resolveSession(db, "parent", s.sessionId);
  assert.ok(r.ok);
  return r.principal;
};
const shape = (db: Db) => JSON.stringify(all(db, "SELECT author, kind, aspect, topic, mood, text, ans_happy, ans_hard, ans_try, marker, visibility, happened_on FROM journal_entries ORDER BY happened_on, created_at, text"));

test("một năm demo: đủ sáu mảng, ít nhất năm môn, khó và cột mốc, 6 đến 8 lần nhìn lại, chạy lại như cũ", async (t) => {
  const db = openDb(":memory:");
  migrate(db);
  t.mock.timers.enable({ apis: ["Date"], now: NOW });
  await seedDemoHistory(db, { now: NOW });
  const rows = all<{ kind: string; aspect: string; topic: string | null; marker: string; author: string; text: string; happened_on: string }>(db, "SELECT kind, aspect, topic, marker, author, text, happened_on FROM journal_entries WHERE child_id = ?", DEMO.childId);
  assert.ok(rows.length >= 120 && rows.length <= 180, String(rows.length));
  for (const a of ASPECTS) assert.ok(rows.filter((r) => r.aspect === a).length >= 5, a);
  assert.ok(new Set(rows.filter((r) => r.aspect === "hoc_tap" && r.topic && r.topic !== "mon_khac").map((r) => r.topic)).size >= 5);
  assert.ok(rows.some((r) => r.marker === "con_kho") && rows.some((r) => r.marker === "cot_moc"));
  const said = rows.filter((r) => r.author === "parent").map((r) => r.text);
  assert.deepEqual(said.filter((x, i) => said.indexOf(x) !== i), [], "câu của ba mẹ không lặp");
  const refl = rows.filter((r) => r.kind === "reflection");
  assert.ok(refl.length >= 6 && refl.length <= 8, String(refl.length));
  const moodDays = new Set(rows.filter((r) => r.kind === "mood").map((r) => r.happened_on)).size;
  assert.ok(moodDays > 10 && moodDays < 100, "tâm trạng chỉ có một số ngày");
  assert.ok(rows.every((r) => r.happened_on <= "2026-12-20" && r.happened_on >= "2025-12-01"));

  const p = parent(db);
  const year = yearSummary(db, p, DEMO.childId, 2026, undefined);
  assert.equal(year.journal, true);
  assert.deepEqual(year.seen, [...ASPECTS]);
  for (const a of ["hoc_tap", "tam_tu", "ki_nang", "so_thich", "quan_he", "suc_khoe"] as const) assert.ok(year.pairs[a], "cặp " + a);
  const all12 = listRange(db, p, DEMO.childId, "2025-12-21", "2026-12-20");
  const likes = interests(all12.events, "2026-12-20");
  assert.ok(likes.some((i) => i.current) && likes.some((i) => !i.current), "có sở thích đang thích và từng thích");

  const first = shape(db);
  await seedDemoHistory(db, { now: NOW });
  assert.equal(shape(db), first);
  db.close();
});
