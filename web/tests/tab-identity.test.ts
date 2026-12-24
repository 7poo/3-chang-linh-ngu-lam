// R5-03: danh tính tab trong sessionStorage (logic thuần, không cần trình duyệt). Kiểm trình duyệt thật ở e2e/round5.e2e.py.
import test from "node:test";
import assert from "node:assert/strict";
import { clearTabIdentity, readTabIdentity, tabMatches, writeTabIdentity, TAB_KEY } from "../lib/tab-identity.ts";

const mem = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) }; };

test("R5-03: tab chưa từng có danh tính nhận cookie; có danh tính thì chỉ nhận cùng vai trò/gia đình/trẻ", () => {
  assert.equal(tabMatches(null, { role: "parent", familyId: "f1" }), true);
  const child = { role: "child" as const, familyId: "f1", childId: "c1", epoch: 5 };
  assert.equal(tabMatches(child, { role: "parent", familyId: "f1" }), false, "tab trẻ không tự thành ba mẹ");
  assert.equal(tabMatches(child, { role: "child", familyId: "f1", childId: "c2" }), false);
  assert.equal(tabMatches(child, { role: "child", familyId: "f2", childId: "c1" }), false);
  assert.equal(tabMatches(child, { role: "child", familyId: "f1", childId: "c1" }), true);
  const parent = { role: "parent" as const, familyId: "f1", childId: "", epoch: 5 };
  assert.equal(tabMatches(parent, { role: "parent", familyId: "f2" }), false, "gia đình khác");
  assert.equal(tabMatches(parent, { role: "child", familyId: "f1", childId: "c1" }), false);
  assert.equal(tabMatches(parent, { role: "parent", familyId: "f1" }), true, "cùng ba mẹ đăng nhập lại");
});

test("R5-03: đọc/ghi/xóa và dữ liệu hỏng không làm sập, coi như chưa có danh tính", () => {
  const s = mem();
  assert.equal(readTabIdentity(s), null);
  writeTabIdentity({ role: "child", familyId: "f1", childId: "c1", epoch: 9 }, s);
  assert.deepEqual(readTabIdentity(s), { role: "child", familyId: "f1", childId: "c1", epoch: 9 });
  s.setItem(TAB_KEY, "{bad"); assert.equal(readTabIdentity(s), null);
  s.setItem(TAB_KEY, JSON.stringify({ role: "child", familyId: "f1", epoch: 1 })); assert.equal(readTabIdentity(s), null, "trẻ thiếu childId");
  writeTabIdentity({ role: "parent", familyId: "f1", childId: "", epoch: 2 }, s);
  clearTabIdentity(s); assert.equal(readTabIdentity(s), null);
});

import { adoptCookie, isParentPath, sameSubject } from "../lib/tab-identity.ts";
test("R6-06: cùng chủ thể đăng nhập lại (khác hạn phiên) không phải là đổi người", () => {
  assert.equal(sameSubject({ role: "parent", familyId: "f1" }, { role: "parent", familyId: "f1" }), true);
  assert.equal(sameSubject({ role: "parent", familyId: "f1" }, { role: "parent", familyId: "f2" }), false);
  assert.equal(sameSubject({ role: "child", familyId: "f1", childId: "c1" }, { role: "child", familyId: "f1", childId: "c2" }), false);
  assert.equal(sameSubject({ role: "child", familyId: "f1", childId: "c1" }, { role: "parent", familyId: "f1" }), false);
});
test("R6-06: tab mới/mất danh tính không tự nhận cookie ba mẹ ở khu của con; ở cổng ba mẹ thì nhận", () => {
  const parent = { role: "parent", familyId: "f1" };
  assert.equal(isParentPath("/phu-huynh/giao-may"), true);
  assert.equal(isParentPath("/phu-huynh-gia"), false);
  assert.equal(adoptCookie(null, parent, "/viec-hom-nay"), "lock");
  assert.equal(adoptCookie(null, parent, "/"), "lock");
  assert.equal(adoptCookie(null, parent, "/phu-huynh"), "lock", "R7-05: cổng ba mẹ cũng không tự nhận khi tab chưa nhập PIN");
  assert.equal(adoptCookie(null, { role: "child", familyId: "f1", childId: "c1" }, "/viec-hom-nay"), "adopt");
  assert.equal(adoptCookie({ role: "parent", familyId: "f1", childId: "", epoch: 1 }, parent, "/viec-hom-nay"), "adopt", "tab đã tự xác thực là ba mẹ thì giữ");
  assert.equal(adoptCookie({ role: "child", familyId: "f1", childId: "c1", epoch: 1 }, parent, "/phu-huynh"), "lock");
});

import { clearPinVerified, hasPinVerified, markPinVerified } from "../lib/tab-identity.ts";
test("R7-05: mở thẳng /phu-huynh/... ở tab mới hoặc mất storage: khóa; đã nhập PIN trong tab này thì nhận", () => {
  const parent = { role: "parent", familyId: "f1" };
  for (const path of ["/phu-huynh", "/phu-huynh/giao-viec", "/phu-huynh/viec/abc", "/phu-huynh/ho-so", "/phu-huynh/giao-may", "/", "/viec-hom-nay"]) {
    assert.equal(adoptCookie(null, parent, path), "lock", path);
    assert.equal(adoptCookie(null, parent, path, true), path.startsWith("/phu-huynh") ? "adopt" : "lock", `${path} sau khi nhập PIN trong tab`);
  }
  assert.equal(adoptCookie(null, { role: "child", familyId: "f1", childId: "c1" }, "/phu-huynh"), "adopt", "cookie của trẻ không cần PIN ba mẹ");
});
test("R7-05: đổi giữa hai trẻ cùng gia đình nhất quán giữa resync và F5; khác gia đình/vai trò thì khóa", () => {
  const c1 = { role: "child" as const, familyId: "f1", childId: "c1", epoch: 1 };
  assert.equal(adoptCookie(c1, { role: "child", familyId: "f1", childId: "c2" }, "/viec-hom-nay"), "adopt");
  assert.equal(adoptCookie(c1, { role: "child", familyId: "f2", childId: "c2" }, "/viec-hom-nay"), "lock");
  assert.equal(adoptCookie(c1, { role: "parent", familyId: "f1" }, "/viec-hom-nay", true), "lock", "trẻ không tự thành ba mẹ dù tab có cờ PIN");
});
test("R7-05/R8-05: cờ PIN nằm trong sessionStorage của tab, gắn với gia đình + hạn phiên, xóa được", () => {
  const s = mem();
  const me = { familyId: "f1", expiresAt: 100 };
  assert.equal(hasPinVerified(me, s), false);
  assert.equal(markPinVerified({ familyId: "f1", epoch: 100 }, s), true); assert.equal(hasPinVerified(me, s), true);
  clearPinVerified(s); assert.equal(hasPinVerified(me, s), false);
});

// ---- R8-05: cờ PIN gắn với danh tính, không phải giá trị "1" trần
import { refreshPinEpoch, storageUsable, PIN_KEY } from "../lib/tab-identity.ts";
test("R8-05: mất danh tính tab, cờ PIN còn nhưng cookie thuộc GIA ĐÌNH KHÁC => lock (trước đây adopt)", () => {
  const s = mem();
  markPinVerified({ familyId: "f1", epoch: 100 }, s);
  const meF2 = { role: "parent", familyId: "f2", expiresAt: 200 };
  assert.equal(adoptCookie(null, meF2, "/phu-huynh", hasPinVerified(meF2, s)), "lock");
  const meF1 = { role: "parent", familyId: "f1", expiresAt: 100 };
  assert.equal(adoptCookie(null, meF1, "/phu-huynh", hasPinVerified(meF1, s)), "adopt", "đúng gia đình + đúng phiên thì nhận");
});
test("R8-05: cùng gia đình nhưng COOKIE KHÁC (hạn phiên khác, đăng nhập ở tab khác) => lock; giá trị \"1\" cũ hoặc hỏng không có hiệu lực", () => {
  const s = mem();
  markPinVerified({ familyId: "f1", epoch: 100 }, s);
  const other = { role: "parent", familyId: "f1", expiresAt: 999 };
  assert.equal(adoptCookie(null, other, "/phu-huynh", hasPinVerified(other, s)), "lock");
  for (const bad of ["1", "{bad", JSON.stringify({ familyId: "f1" }), JSON.stringify({ epoch: 100 })]) {
    s.setItem(PIN_KEY, bad);
    assert.equal(hasPinVerified({ familyId: "f1", expiresAt: 100 }, s), false, bad);
  }
});
test("R8-05: gia hạn phiên trong tab cập nhật hạn của cờ; không tạo cờ cho tab chưa nhập PIN", () => {
  const s = mem();
  refreshPinEpoch("f1", 300, s);
  assert.equal(hasPinVerified({ familyId: "f1", expiresAt: 300 }, s), false, "không có cờ thì không tự tạo");
  markPinVerified({ familyId: "f1", epoch: 100 }, s);
  refreshPinEpoch("f1", 300, s);
  assert.equal(hasPinVerified({ familyId: "f1", expiresAt: 300 }, s), true);
  refreshPinEpoch("f2", 400, s);
  assert.equal(hasPinVerified({ familyId: "f2", expiresAt: 400 }, s), false, "gia đình khác không được kế thừa cờ");
});
test("R8-05: storage bị chặn: markPinVerified báo false, không ném lỗi; storageUsable false", () => {
  const blocked = { getItem: () => { throw new Error("SecurityError"); }, setItem: () => { throw new Error("SecurityError"); }, removeItem: () => { throw new Error("SecurityError"); } };
  assert.equal(markPinVerified({ familyId: "f1", epoch: 1 }, blocked), false);
  assert.equal(hasPinVerified({ familyId: "f1", expiresAt: 1 }, blocked), false);
  assert.equal(storageUsable(blocked), false);
  assert.doesNotThrow(() => clearPinVerified(blocked));
  assert.equal(storageUsable(mem()), true);
});
