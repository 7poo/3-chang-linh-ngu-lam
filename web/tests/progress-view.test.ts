// Logic thuần của màn Tiến bộ / Của tớ: nhãn trục, vạch, hồ sơ demo. Không React.
import assert from "node:assert/strict";
import test from "node:test";
import { activityChart, growthPath } from "../lib/activity-series.ts";
import { demoProfile } from "../lib/demo-profile.ts";
import { bank, makeObservation } from "../lib/bank-public.ts";
import { dateShort, displayTicks, weekdayShort, xLabel } from "../components/visual/progressLogic.ts";

test("nhãn ngày: thứ và dd/MM", () => {
  assert.equal(weekdayShort("2026-12-22"), "T3");
  assert.equal(weekdayShort("2026-12-27"), "CN");
  assert.equal(dateShort("2026-12-22"), "22/12");
});

test("trục Y tối đa bốn vạch và luôn giữ 0", () => {
  assert.deepEqual(displayTicks([0, 1, 2, 3]), [0, 1, 2, 3]);
  const t = displayTicks([0, 1, 2, 3, 4]);
  assert.ok(t.length <= 4 && t[0] === 0 && t.at(-1) === 4);
  assert.deepEqual(displayTicks([]), []);
});

test("nhãn trục X: 7 ngày hiện thứ; 28 ngày thưa", () => {
  assert.equal(xLabel("2026-12-22", 6, 7, 7), "T3");
  assert.equal(xLabel("2026-12-22", 6, 28, 28), "");
  assert.equal(xLabel("2026-12-22", 5, 28, 28), "22/12");
  assert.equal(xLabel("2026-12-22", 27, 28, 28), "22/12");
});

test("hồ sơ demo: tổng cột bằng số quan sát, bỏ quan sát đã báo sai, không dữ liệu thì rỗng", () => {
  const now = new Date("2026-12-22T09:00:00");
  const at = now.toISOString();
  const [a, b] = bank;
  const o1 = { ...makeObservation(a, 0, "17", null, { firstCorrect: true, retryCorrect: null }), at };
  const o2 = { ...makeObservation(b, 1, "9", "10", { firstCorrect: false, retryCorrect: true }), at };
  const p = demoProfile([o1, o2], []);
  const c = activityChart(p, { allowed: true, range: 7, now });
  assert.equal(c.total, 2);
  assert.equal(c.days.reduce((x, d) => x + d.total, 0), c.total);
  assert.equal(c.days.at(-1)?.independent, 1);
  assert.equal(c.days.at(-1)?.supported, 1);
  assert.equal(growthPath(p, { allowed: true, now }).state, "ready");
  const dropped = demoProfile([o1, o2], [`${a.id}:0`]);
  assert.equal(activityChart(dropped, { allowed: true, range: 7, now }).total, 1);
  assert.equal(activityChart(demoProfile([], []), { allowed: true, range: 7, now }).state, "empty");
  assert.equal(activityChart(p, { allowed: false, range: 7, now }).days.length, 0);
});

test("lịch sử theo phép tính có đủ bốn phép: phép chia không biến mất", async () => {
  const { readFileSync } = await import("node:fs");
  const { OPERATIONS, opOf } = await import("../lib/activity-series.ts");
  assert.deepEqual([...OPERATIONS], ["add", "sub", "mul", "div"]);
  assert.equal(opOf("CALC.DIV.D1"), "div");
  for (const f of ["../components/ProfileView.tsx", "../app/phu-huynh/_components/JourneyPanel.tsx"]) {
    const src = readFileSync(new URL(f, import.meta.url), "utf8");
    assert.match(src, /\[\.\.\.OPERATIONS, null\]/, f);
    assert.doesNotMatch(src, /\["add", "sub", "mul"/, f);
  }
});
