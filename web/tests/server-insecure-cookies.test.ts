// Vòng 31 P1.1: cookie phiên luôn Secure ở production; công tắc LAC_INSECURE_COOKIES=1 (chỉ thử mạng nhà) bỏ Secure và /api/health báo cờ. Dữ liệu giả.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { mkReq } from "./helpers-a.ts";

const { sessionCookie, insecureCookiesEnabled } = await import("../server/auth/crypto.ts");
const { GET } = await import("../app/api/health/route.ts");

function withEnv<T>(vars: Record<string, string | undefined>, fn: () => T): T {
  const old: Record<string, string | undefined> = {};
  for (const k of Object.keys(vars)) { old[k] = process.env[k]; if (vars[k] === undefined) delete process.env[k]; else process.env[k] = vars[k]; }
  try { return fn(); } finally { for (const k of Object.keys(old)) { if (old[k] === undefined) delete process.env[k]; else process.env[k] = old[k]; } }
}

test("production mặc định: cookie có Secure, không có cờ", () => {
  withEnv({ NODE_ENV: "production", LAC_INSECURE_COOKIES: undefined }, () => {
    assert.match(sessionCookie("t", 60), /; Secure$/);
    assert.equal(insecureCookiesEnabled(), false);
  });
});

test("production + LAC_INSECURE_COOKIES=1: bỏ Secure; giá trị khác 1 vẫn Secure", () => {
  withEnv({ NODE_ENV: "production", LAC_INSECURE_COOKIES: "1" }, () => {
    assert.doesNotMatch(sessionCookie("t", 60), /Secure/);
    assert.match(sessionCookie("t", 60), /HttpOnly/);
  });
  withEnv({ NODE_ENV: "production", LAC_INSECURE_COOKIES: "true" }, () => assert.match(sessionCookie("t", 60), /; Secure$/));
});

test("/api/health: chỉ báo insecureCookies khi bật cờ", async () => {
  const get = async () => (await (await GET(mkReq("GET"), undefined)).json()) as { ok: boolean; insecureCookies?: boolean };
  assert.equal((await withEnvAsync({ LAC_INSECURE_COOKIES: undefined }, get)).insecureCookies, undefined);
  const on = await withEnvAsync({ LAC_INSECURE_COOKIES: "1" }, get);
  assert.equal(on.ok, true); assert.equal(on.insecureCookies, true);
});

test("instrumentation in cảnh báo lớn khi bật cờ", () => {
  const src = readFileSync(new URL("../instrumentation.ts", import.meta.url), "utf8");
  assert.match(src, /LAC_INSECURE_COOKIES === "1"/);
  assert.match(src, /console\.warn/);
});

async function withEnvAsync<T>(vars: Record<string, string | undefined>, fn: () => Promise<T>): Promise<T> {
  const old: Record<string, string | undefined> = {};
  for (const k of Object.keys(vars)) { old[k] = process.env[k]; if (vars[k] === undefined) delete process.env[k]; else process.env[k] = vars[k]; }
  try { return await fn(); } finally { for (const k of Object.keys(old)) { if (old[k] === undefined) delete process.env[k]; else process.env[k] = old[k]; } }
}
