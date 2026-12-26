import test from "node:test";
import assert from "node:assert/strict";
import { childCookie, fullSetup, getDb, mkReq, newChild, requirePrincipal } from "./helpers-a.ts";
import { get } from "../server/db/index.ts";
import { createDeletionRequest, processDeletion } from "../server/consent/service.ts";
import * as timetable from "../app/api/timetable/route.ts";

const db = getDb();
const url = (child?: string) => `http://x.test/api/timetable${child ? `?child=${child}` : ""}`;
const read = (cookie: string, child?: string) => timetable.GET(mkReq("GET", undefined, cookie, undefined, url(child)), undefined);
const write = (cookie: string, days: unknown, child?: string) => timetable.PUT(mkReq("PUT", { days }, cookie, undefined, url(child)), undefined);

test("thời khóa biểu: con của mình, ba mẹ con nhà mình, kiểm chặt, xóa theo hồ sơ", async () => {
  const s = await fullSetup([]), other = await fullSetup([]);
  const parent = await s.parentCookie(), stranger = await other.parentCookie();
  assert.deepEqual(await (await read(s.child)).json(), { days: {} });
  const days = { "2": ["Toán", " Tiếng  Việt ", "Toán"], "7": [] };
  assert.deepEqual(await (await write(s.child, days)).json(), { days: { "2": ["Toán", "Tiếng Việt"], "7": [] } });
  assert.deepEqual(await (await read(parent, s.childId)).json(), { days: { "2": ["Toán", "Tiếng Việt"], "7": [] } });
  assert.equal((await write(parent, { "3": ["Anh"] }, s.childId)).status, 200);
  assert.deepEqual(await (await read(s.child)).json(), { days: { "3": ["Anh"] } });
  assert.equal((await read(stranger, s.childId)).status, 404);
  assert.equal((await write(stranger, {}, s.childId)).status, 404);
  assert.equal((await read(parent)).status, 400);
  const sibling = await childCookie(parent, await newChild(parent, []));
  assert.equal((await read(sibling, s.childId)).status, 404);
  assert.deepEqual(await (await read(sibling)).json(), { days: {} });
  const fresh = await s.parentCookie();
  for (const bad of [{ "1": ["a"] }, { "8": [] }, { "2": "Toán" }, { "2": [""] }, { "2": ["x".repeat(31)] }, { "2": Array(11).fill("a") }, [], null]) {
    assert.equal((await write(fresh, bad, s.childId)).status, 400, JSON.stringify(bad));
  }
  const p = requirePrincipal(mkReq("GET", undefined, fresh), { role: "parent" });
  const request = createDeletionRequest(db, p, s.childId, { scope: "child_all" });
  assert.equal((await processDeletion(db, request.id)).status, "done");
  assert.equal(get<{ n: number }>(db, "SELECT COUNT(*) AS n FROM bag_days WHERE child_id = ?", s.childId)!.n, 0);
});
