import test from "node:test";
import assert from "node:assert/strict";
import {
  ARC, arcPoint, BRANCHES, cloudSpot, jitter, leafPos, monthCells, overlaps, roadHeight, roadPath, signBox, SLOTS, SLOT_T, slotOf,
  STICKER, STONE, stickerBoxes, stoneBox, TREE_MAX, W, type Box, daySlot } from "../components/growth/layout.ts";

const inside = (b: Box, h: number) => b.x >= 0 && b.y >= 0 && b.x + b.w <= W && b.y + b.h <= h;

test("đá, bảng gỗ và hình dán của cả 12 tháng không đè nhau, nằm trong khung", () => {
  const h = roadHeight();
  for (let n = 0; n <= 5; n++) {
    const all: { name: string; b: Box }[] = [];
    for (let m = 1; m <= 12; m++) {
      all.push({ name: `đá ${m}`, b: stoneBox(m) }, { name: `bảng ${m}`, b: signBox(m) });
      const st = stickerBoxes(m, n);
      assert.equal(st.length, Math.min(3, n));
      st.forEach((b, i) => all.push({ name: `dán ${m}.${i}`, b }));
    }
    for (const a of all) assert.ok(inside(a.b, h), a.name);
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) assert.ok(!overlaps(all[i].b, all[j].b), `${all[i].name} đè ${all[j].name}`);
  }
});
test("tháng 1 ở dưới, tháng 12 ở trên; vùng chạm của đá đủ 44 px ngay cả khi khung thu còn 320 px; bảng đủ rộng", () => {
  assert.ok(stoneBox(1).y > stoneBox(12).y);
  assert.ok(STONE * (320 / W) >= 44);
  assert.ok(STICKER > 0);
  for (let m = 1; m <= 12; m++) assert.ok(signBox(m).w >= 72, `bảng ${m} hẹp`);
  assert.match(roadPath(), /^M/);
  assert.equal(roadPath().split("C").length, 12);
});
test("ô lịch: bắt đầu Thứ Hai, đủ tuần", () => {
  const c = monthCells(2026, 12); // 1/12/2026 là Thứ Ba
  assert.equal(c.length % 7, 0);
  assert.equal(c[0], null);
  assert.equal(c[1], "2026-12-01");
  assert.equal(c.filter(Boolean).length, 31);
});
test("tất định: cùng chuỗi thì cùng vị trí", () => {
  assert.equal(jitter("2026-12-23"), jitter("2026-12-23"));
  assert.notEqual(jitter("2026-12-23"), jitter("2026-12-24"));
});
test("mây luôn nằm trong khung, câu rất dài không vượt 94%", () => {
  for (const [i, t] of ["", "Vui", "x".repeat(600)].entries()) {
    const s = cloudSpot(t, i, `s${i}`);
    assert.ok(s.width >= 62 && s.width <= 94);
    assert.ok(s.width + s.shift <= 100);
  }
});
test("lá trên năm cành nằm trong khung và không chồng khít", () => {
  for (let b = 0; b < BRANCHES.length; b++) {
    const seen: { x: number; y: number }[] = [];
    for (let i = 0; i < TREE_MAX; i++) {
      const p = leafPos(b, i);
      assert.ok(p.x > 4 && p.x < W - 4 && p.y > 4 && p.y < 356, `${b}.${i} ${p.x},${p.y}`);
      for (const q of seen) assert.ok(Math.hypot(p.x - q.x, p.y - q.y) > 9, `lá ${b}.${i} trùng`);
      seen.push(p);
    }
  }
});
test("vòng cung: sáng bên trái, tối bên phải, buổi theo giờ", () => {
  const xs = SLOTS.map((s) => arcPoint(SLOT_T[s]).x);
  assert.deepEqual(xs, [...xs].sort((a, b) => a - b));
  assert.equal(arcPoint(0).x, ARC.cx - ARC.r);
  assert.deepEqual([slotOf(7), slotOf(12), slotOf(16), slotOf(21), slotOf(2)], ["sang", "trua", "chieu", "toi", "toi"]);
});

test("vòng ngày: chỉ tin giờ của việc và bài trong app, mục nhật ký không rõ buổi thì ở Trong ngày", () => {
  // Ba mẹ gõ lúc 20:15 không có nghĩa là chuyện xảy ra buổi tối.
  for (const topic of ["van_dong", "an_uong", "cham_soc", "suc_khoe_khac", null]) assert.equal(daySlot({ source: "entry", time: "20:15", topic }), "trong_ngay", String(topic));
  assert.equal(daySlot({ source: "entry", time: "08:00", topic: "ngu" }), "toi");
  assert.equal(daySlot({ source: "task", time: "07:30", topic: "van_dong" }), "sang");
  assert.equal(daySlot({ source: "lesson", time: "15:00", topic: "toan" }), "chieu");
  assert.equal(daySlot({ source: "task", time: null, topic: "van_dong" }), "trong_ngay");
});
