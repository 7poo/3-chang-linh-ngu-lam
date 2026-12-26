import test from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_MINUTES, isLocalHost, savedMinutes } from "../lib/onboarding.ts";

test("P1.3 vòng 30: isLocalHost nhận localhost, *.localhost, 127.x, ::1, 0.0.0.0; không nhận địa chỉ mạng", () => {
  for (const h of ["localhost", "LOCALHOST", "lac.localhost", "a.b.localhost", "localhost.", "127.0.0.1", "127.1.2.3", "[::1]", "::1", "0.0.0.0"]) assert.equal(isLocalHost(h), true, h);
  for (const h of ["192.168.1.20", "10.0.0.5", "may-lac.lan.test", "lac.example.com", "notlocalhost", "localhost.evil.com", "1270.0.0.1", "128.0.0.1"]) assert.equal(isLocalHost(h), false, h);
});

test("đưa máy không hỏi số phút: chưa chọn hoặc không đọc được bộ nhớ thì dùng mặc định", () => {
  assert.equal(savedMinutes(), DEFAULT_MINUTES);
});
