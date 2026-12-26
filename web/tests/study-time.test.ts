import test from "node:test";
import assert from "node:assert/strict";
import { ctx, fullSetup, getDb, mkReq } from "./helpers-a.ts";

const route = await import("../app/api/lac/journey/study-time/route.ts");
const dayRoute = await import("../app/api/lac/journey/day/route.ts");
const consents = await import("../app/api/family/children/[childId]/consents/route.ts");
const { setClock } = await import("../server/clock.ts");
const { get } = await import("../server/db/index.ts");
const { openDb, migrate } = await import("../server/db/index.ts");
const { seedJourney, JOURNEY_DEMO } = await import("../scripts/seed-journey.ts");

test("thời gian học có quyền, không ghi lặp, không đọc chéo và xóa khi thu hồi", async () => {
  const s = await fullSetup(["guidance", "growth_journal"]);
  const other = await fullSetup(["guidance", "growth_journal"]);
  const parent = await s.parentCookie();
  const start = Date.now();
  setClock(() => start + 20_000);
  try {
    const send = (cookie: string, key: string, seconds: number) => route.POST(mkReq("POST", { key, seconds, endedAt: start + 20_000 }, cookie), undefined);
    assert.equal((await send(s.child, "study-test-key-0001", 15)).status, 200);
    assert.equal((await send(s.child, "study-test-key-0001", 15)).status, 200);
    assert.equal((await send(s.child, "study-test-key-0002", 16)).status, 400);
    const day = await dayRoute.GET(mkReq("GET", undefined, s.child, undefined, "http://x.test/api/lac/journey/day"), undefined);
    assert.equal(((await day.json()) as { studySeconds: number }).studySeconds, 15);
    const cross = await dayRoute.GET(mkReq("GET", undefined, other.child, undefined, `http://x.test/api/lac/journey/day?child=${s.childId}`), undefined);
    assert.equal(cross.status, 404);
    const revoked = await consents.PUT(mkReq("PUT", { purpose: "guidance", granted: false }, parent), ctx({ childId: s.childId }));
    assert.equal(revoked.status, 200);
    assert.equal(get<{ n: number }>(getDb(), "SELECT COUNT(*) AS n FROM lac_study_time WHERE child_id = ?", s.childId)!.n, 0);
    assert.notEqual((await send(s.child, "study-test-key-0003", 10)).status, 200);
  } finally { setClock(); }
});

test("thiếu growth_journal không ghi thời gian học", async () => {
  const s = await fullSetup(["guidance"]);
  const r = await route.POST(mkReq("POST", { key: "study-test-key-0004", seconds: 10, endedAt: Date.now() }, s.child), undefined);
  assert.notEqual(r.status, 200);
});

test("thu hồi nhật ký xóa thời gian và nhịp cũ không được ghi lại", async () => {
  const s = await fullSetup(["guidance", "growth_journal"]);
  const parent = await s.parentCookie();
  const start = Date.now();
  setClock(() => start + 20_000);
  try {
    const body = { key: "study-test-key-0005", seconds: 10, endedAt: start + 20_000 };
    assert.equal((await route.POST(mkReq("POST", body, s.child), undefined)).status, 200);
    assert.equal((await consents.PUT(mkReq("PUT", { purpose: "growth_journal", granted: false }, parent), ctx({ childId: s.childId }))).status, 200);
    assert.equal(get<{ n: number }>(getDb(), "SELECT COUNT(*) AS n FROM lac_study_time WHERE child_id = ?", s.childId)!.n, 0);
    assert.notEqual((await route.POST(mkReq("POST", body, s.child), undefined)).status, 200);
  } finally { setClock(); }
});

test("seed giả có 12 phút học và chạy lại không nhân đôi", async () => {
  const db = openDb(":memory:");
  try {
    migrate(db);
    await seedJourney(db, "2026-12-26");
    await seedJourney(db, "2026-12-26");
    const row = get<{ total: number; n: number }>(db, "SELECT SUM(seconds) AS total, COUNT(*) AS n FROM lac_study_time WHERE child_id = ? AND day = ?", JOURNEY_DEMO.childId, "2026-12-26");
    assert.deepEqual({ total: row!.total, n: row!.n }, { total: 720, n: 48 });
  } finally { db.close(); }
});
