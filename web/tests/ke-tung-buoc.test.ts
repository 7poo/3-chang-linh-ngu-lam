// Vòng 31C: kể chuyện từng bước, câu khen ở vườn, dòng nhắc ba mẹ. Hàm thuần.
import assert from "node:assert/strict";
import { test } from "node:test";
import { openersFor, storyOf, tellBody, withOpener } from "../components/growth/child/tellStep.ts";
import { gardenSentence } from "../app/(child)/tien-bo/vuon/praise.ts";
import { untoldStory } from "../app/phu-huynh/tien-bo/untold.ts";
import type { GardenDay, GardenItem } from "../components/visual/progressLogic.ts";
import { ASPECTS, hasDangerWords, TEXT_MAX } from "../lib/growth-catalog.ts";
import { addDays, type JourneyEvent } from "../lib/growth.ts";

test("câu mở: mỗi chủ đề 2-3 câu, không có từ nguy hiểm, buồn thì không mời 'Tớ vui vì'", () => {
  for (const a of [null, ...ASPECTS]) {
    const list = openersFor(a, null);
    assert.ok(list.length >= 2 && list.length <= 3, String(a));
    assert.ok(!list.some((o) => hasDangerWords(o)));
    assert.ok(!openersFor(a, "buon").includes("Tớ vui vì"));
    assert.ok(openersFor(a, "lo").length >= 2);
  }
});

test("câu mở chưa viết thêm thì không phải chuyện", () => {
  for (const a of [null, ...ASPECTS]) for (const o of openersFor(a, null)) {
    assert.equal(storyOf(`${o} `), "", o);
    assert.equal(storyOf(`${o}...`), "", o);
    assert.equal(tellBody(o, a, null), null);
    assert.deepEqual(tellBody(o, a, "vui"), { kind: "mood", mood: "vui" });
  }
  assert.equal(storyOf("  "), "");
  assert.equal(storyOf("Tớ vui vì Tớ thích nhất "), "");
  assert.equal(storyOf("Tớ vui vì được vẽ"), "Tớ vui vì được vẽ");
  assert.deepEqual(tellBody("Hôm nay ở lớp, tớ hát ", "hoc_tap", null), { kind: "moment", aspect: "hoc_tap", text: "Hôm nay ở lớp, tớ hát" });
  assert.deepEqual(tellBody("Vẽ", null, "lo"), { kind: "moment", aspect: "tam_tu", text: "Vẽ", mood: "lo" });
});

test("chạm câu mở: thay câu mở cũ, không xóa chữ đã viết, không quá độ dài", () => {
  assert.equal(withOpener("", "Tớ vui vì", TEXT_MAX), "Tớ vui vì ");
  assert.equal(withOpener("Tớ vui vì ", "Tớ thích nhất", TEXT_MAX), "Tớ thích nhất ");
  assert.equal(withOpener("Tớ vẽ mèo.", "Tớ vui vì", TEXT_MAX), "Tớ vẽ mèo. Tớ vui vì ");
  const full = "a".repeat(TEXT_MAX - 3);
  assert.equal(withOpener(full, "Tớ vui vì", TEXT_MAX), full);
});

const now = new Date("2026-12-24T10:00:00");
const item = (say: string, type: "task" | "lesson" = "task"): GardenItem => ({ id: say, day: "", type, art: "", label: "", say, op: null, note: null });
const one = (day: string, ...items: GardenItem[]): GardenDay[] => [{ day, items }];

test("vườn: một câu nêu đúng việc có thật, không đếm, không so sánh", () => {
  assert.equal(gardenSentence([], now), null);
  assert.equal(gardenSentence(one("2026-12-23", item("Tớ đã làm: Soạn cặp cho ngày mai")), now), "Hôm qua con đã soạn cặp cho ngày mai.");
  assert.equal(gardenSentence(one("2026-12-24", item("Tớ đã thử một bài toán chia.", "lesson"), item("Tớ đã làm: Tưới cây.")), now), "Hôm nay con đã tưới cây.");
  assert.equal(gardenSentence(one("2026-12-20", item("Tớ đã thử một bài toán chia.", "lesson")), now), "Hôm 20/12 con đã thử một bài toán chia.");
  assert.equal(gardenSentence(one("2026-12-23", item("Tớ đã làm: Bài Tiếng Việt trang 12")), now), "Hôm qua con làm xong “Bài Tiếng Việt trang 12”.");
});

test("ba mẹ: chỉ chuyện con kể trong 7 ngày, chưa đáp; lấy chuyện mới nhất", () => {
  const today = "2026-12-24";
  const ev = (id: string, back: number, over: Partial<JourneyEvent> = {}): JourneyEvent => ({ id, refId: id, source: "entry", date: addDays(today, -back), time: null, aspect: "tam_tu", topic: null, teller: "con", text: id, ...over });
  assert.equal(untoldStory([], today), null);
  assert.equal(untoldStory([ev("cu", 7)], today), null);
  assert.equal(untoldStory([ev("con-han", 6)], today)?.id, "con-han");
  assert.equal(untoldStory([ev("da-dap", 0, { reply: "thuong" }), ev("ba-me", 0, { teller: "ba_me" }), ev("app", 0, { source: "task", teller: "app" })], today), null);
  assert.equal(untoldStory([ev("truoc", 3), ev("moi", 1)], today)?.id, "moi");
});
