// Vòng 16 phần FE: PH2 đồng bộ ngày cho luyện tập/yêu cầu giúp; PH3 giao nhầm trẻ (form theo hồ sơ); trình đọc màn hình không đọc lặp. Dữ liệu giả.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { helpOnDay, localDayOf, sessionsOnDay } from "../lib/overview.ts";

const at = (day: string, h = 10) => new Date(`${day}T${String(h).padStart(2, "0")}:00:00`).toISOString();
const s = (id: string, day: string, over: object = {}) => ({ id, startedAt: at(day), outcome: "completed", askedAdult: false, ...over });

test("PH2: luyện tập và yêu cầu giúp chỉ tính đúng ngày đang chọn", () => {
  const list = [s("a", "2026-12-20"), s("b", "2026-12-21", { askedAdult: true }), s("c", "2026-12-22", { askedAdult: true }), s("d", "2026-12-22")];
  assert.deepEqual(sessionsOnDay(list, "2026-12-21").map((x) => x.id), ["b"]);
  assert.deepEqual(sessionsOnDay(list, "2026-12-22").map((x) => x.id), ["c", "d"]);
  assert.deepEqual(helpOnDay(list, "2026-12-21", "2026-12-22").map((x) => x.id), ["b"]);
  assert.deepEqual(helpOnDay(list, "2026-12-20", "2026-12-22"), []);
  assert.equal(localDayOf(at("2026-12-22")), "2026-12-22");
});

test("PH2: phiên còn mở dở từ hôm trước vẫn hiện ở Hôm nay (con đang cần giúp), không hiện ở ngày cũ khác", () => {
  const open = s("e", "2026-12-19", { askedAdult: true, outcome: "active" });
  assert.deepEqual(helpOnDay([open], "2026-12-22", "2026-12-22").map((x) => x.id), ["e"]);
  assert.deepEqual(helpOnDay([open], "2026-12-21", "2026-12-22"), []);
});

const src = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");

test("PH3: form giao việc tách theo hồ sơ trẻ (key) và thông báo gắn đúng trẻ đã giao", () => {
  const page = src("../app/phu-huynh/giao-viec/page.tsx");
  assert.match(page, /<AssignForm key=\{activeChildId/);
  assert.match(page, /done\.name/);
  assert.match(page, /if \(!alive\.current\) return/);
  assert.doesNotMatch(page, /`Đã giao cho \$\{name\}`/);
});

test("trình đọc màn hình: dữ kiện không có aria-label nhắc lại nội dung bên trong", () => {
  const page = src("../app/(child)/hoi-bai/luyen/parts.tsx"); // giao diện dữ kiện tách khỏi page.tsx khi thiết kế lại Hỏi bài
  const facts = page.slice(page.indexOf("export function Facts("), page.indexOf("/** Gợi ý theo nấc"));
  assert.ok(facts.length > 100, "tìm thấy khối Facts");
  assert.doesNotMatch(facts, /aria-label/);
});
