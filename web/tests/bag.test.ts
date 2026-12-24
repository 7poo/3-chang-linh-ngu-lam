// Soạn cặp: đồ suy từ môn, giờ gia đình, và quyền ở máy chủ.
import test from "node:test";
import assert from "node:assert/strict";
import { getDb, mkReq, fullSetup } from "./helpers-a.ts";
import { bagItems, bagStatus, familyClock, nextDay, weekdayOf } from "../lib/bag.ts";

const { get } = await import("../server/db/index.ts");
const { setClock } = await import("../server/clock.ts");
const bagRoute = await import("../app/api/bag/route.ts");
const dayRoute = await import("../app/api/bag/day/route.ts");
const packedRoute = await import("../app/api/bag/packed/route.ts");
const { purgeChild } = await import("../server/tasks/purge.ts");
const db = getDb();

test("đồ suy ra từ môn: không trùng, sách vở trước, không học thì không mang gì", () => {
  assert.deepEqual(bagItems([]), []);
  assert.deepEqual(bagItems(["the_duc", "toan", "mi_thuat"]).map((i) => i.id), ["sv_toan", "vo_ve", "hop_mau", "giay", "do_the_duc", "hop_but", "binh_nuoc"]);
});
test("giờ gia đình là UTC+7, ngày mai và thứ tính theo đó", () => {
  assert.deepEqual(familyClock(Date.parse("2026-12-24T17:30:00Z")), { date: "2026-12-25", hour: 0 });
  assert.deepEqual(familyClock(Date.parse("2026-12-24T11:00:00Z")), { date: "2026-12-24", hour: 18 });
  assert.equal(nextDay("2026-12-31"), "2027-01-01");
  assert.equal(weekdayOf("2026-12-27"), 0);
});
test("trạng thái cặp: chưa chọn môn, không học, còn thiếu, đủ; đồ soạn cho ngày khác không tính", () => {
  const thu6 = "2026-12-25";
  assert.equal(bagStatus({ days: {}, packed: null }, thu6), "unset");
  assert.equal(bagStatus({ days: { 5: [] }, packed: null }, thu6), "off");
  assert.equal(bagStatus({ days: {}, packed: null }, "2026-12-27"), "off");
  const items = ["sv_toan", "hop_but", "binh_nuoc"];
  assert.equal(bagStatus({ days: { 5: ["toan"] }, packed: { for_date: thu6, items } }, thu6), "done");
  assert.equal(bagStatus({ days: { 5: ["toan"] }, packed: { for_date: "2026-12-18", items } }, thu6), "todo");
});

const body = async (r: Response) => (await r.json()) as Record<string, any>;
test("máy chủ: con chỉ đọc/ghi của mình, ba mẹ chỉ con nhà mình, dữ liệu sai bị từ chối, xóa hồ sơ thì xóa cặp", async () => {
  setClock(() => Date.parse("2026-12-24T03:00:00Z"));
  const a = await fullSetup(), b = await fullSetup();
  const put = (route: typeof dayRoute, data: unknown, cookie: string) => route.PUT(mkReq("PUT", data, cookie), undefined);
  assert.equal((await put(dayRoute, { weekday: 5, subjects: ["toan", "toan", "the_duc"], child_id: b.childId }, a.child)).status, 200);
  assert.equal((await put(packedRoute, { for_date: "2026-12-25", items: ["sv_toan"] }, a.child)).status, 200);
  const mine = await body(await bagRoute.GET(mkReq("GET", undefined, a.child), undefined));
  assert.deepEqual(mine, { days: { 5: ["toan", "the_duc"] }, packed: { for_date: "2026-12-25", items: ["sv_toan"] } });
  assert.deepEqual(await body(await bagRoute.GET(mkReq("GET", undefined, b.child), undefined)), { days: {}, packed: null });

  const bad: [typeof dayRoute, unknown][] = [
    [dayRoute, { weekday: 0, subjects: [] }], [dayRoute, { weekday: 2, subjects: ["bong_da"] }], [dayRoute, { weekday: 2, subjects: "toan" }],
    [packedRoute, { for_date: "2026-12-24", items: [] }], [packedRoute, { for_date: "2026-12-25", items: ["dien_thoai"] }],
  ];
  for (const [route, data] of bad) assert.equal((await put(route, data, a.child)).status, 422, JSON.stringify(data));

  const parentA = await a.parentCookie();
  assert.equal((await put(dayRoute, { child_id: a.childId, weekday: 1, subjects: ["am_nhac"] }, parentA)).status, 200);
  assert.equal((await put(dayRoute, { child_id: b.childId, weekday: 1, subjects: [] }, parentA)).status, 404);
  const other = mkReq("GET", undefined, await b.parentCookie());
  const spy = new Request(`${other.url.split("?")[0]}?child_id=${a.childId}`, { headers: other.headers });
  assert.equal((await bagRoute.GET(spy, undefined)).status, 404);
  assert.equal((await bagRoute.GET(mkReq("GET"), undefined)).status, 401);

  const fam = get<{ family_id: string }>(db, "SELECT family_id FROM children WHERE id = ?", a.childId)!.family_id;
  purgeChild(db, { childId: a.childId, familyId: fam });
  for (const t of ["bag_days", "bag_packed"]) assert.equal(get<{ n: number }>(db, `SELECT COUNT(*) AS n FROM ${t} WHERE child_id = ?`, a.childId)!.n, 0, t);
  setClock();
});
