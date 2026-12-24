// Vòng 3 phần FE (docs/reports/danh-gia-codex-nguoi-a-vong3.md): R3-01 cách ly phiên giữa các tab.
import assert from "node:assert/strict";
import { test } from "node:test";
import { ApiError, call, expectHeader, isSessionChanged, onlyChildTasks, sameIdentity, setExpectedIdentity, type ApiMe, type ApiTask } from "../lib/api.ts";

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
const task = (id: string, child_id: string): ApiTask => ({ id, child_id, title: id, kind: "hoc", status: "assigned", version: 1, needs_help: false, paused: false, due_date: "2026-01-01", steps: [], feedback: [] });
const me = (o: Partial<ApiMe>): ApiMe => ({ familyId: "f1", role: "child", childId: "c1", purposes: [], expiresAt: 100, ...o });

test("R3-01: onlyChildTasks bỏ việc của anh chị em và báo có việc lạ", () => {
  const r = onlyChildTasks([task("a", "c1"), task("b", "c2")], "c1");
  assert.deepEqual(r.tasks.map((t) => t.id), ["a"]);
  assert.equal(r.foreign, 1);
  assert.equal(onlyChildTasks([task("a", "c1")], "c1").foreign, 0);
});

test("R3-01: sameIdentity so vai trò, gia đình, trẻ và epoch phiên", () => {
  const child = { status: "child" as const, familyId: "f1", childId: "c1", purposes: [], expiresAt: 100 };
  assert.equal(sameIdentity(child, me({})), true);
  assert.equal(sameIdentity(child, me({ role: "parent", childId: null })), false);
  assert.equal(sameIdentity(child, me({ childId: "c2" })), false);
  assert.equal(sameIdentity(child, me({ expiresAt: 101 })), false);
  assert.equal(sameIdentity({ status: "parent" as const, expiresAt: 5 }, me({ role: "parent", childId: null, expiresAt: 5 })), true);
  assert.equal(sameIdentity({ status: "anonymous" as const }, me({})), false);
});

test("R3-01: call gửi header danh tính kỳ vọng cho mọi API (trừ /api/auth), 409 session_changed được nhận ra", async () => {
  setExpectedIdentity({ status: "child", familyId: "f1", childId: "c1", purposes: [], expiresAt: 100 });
  assert.equal(expectHeader(), "child|f1|c1|100");
  const seen: Record<string, string | null> = {};
  const f = (async (path: string, init: RequestInit) => { seen[path] = new Headers(init.headers).get("x-lac-expect"); return json(path === "/api/tasks" ? 409 : 200, path === "/api/tasks" ? { error: { code: "session_changed", message: "x" } } : {}); }) as unknown as typeof fetch;
  await call("GET", "/api/auth/me", undefined, {}, f);
  assert.equal(seen["/api/auth/me"], null);
  await assert.rejects(call("GET", "/api/tasks", undefined, {}, f), (e) => e instanceof ApiError && isSessionChanged(e));
  assert.equal(seen["/api/tasks"], "child|f1|c1|100");
  setExpectedIdentity(null);
  await call("GET", "/api/x", undefined, {}, f);
  assert.equal(seen["/api/x"], null);
});
