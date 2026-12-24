import assert from "node:assert/strict";
import { test } from "node:test";
import { ApiError, call, createApi, friendly, isConflict, isSessionError, toTask, withRetry } from "../lib/api.ts";
import { createApiDataClient, LOCAL_KEY, scopedKey } from "../lib/api-client.ts";
import type { State } from "../lib/store.tsx";

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
const blank = (): State => ({ child: { nickname: "con", ageBand: "8–9", preference: "" }, consent: { guidance: false, photo: false, learningProfile: false }, tasks: [], sessions: [], observations: [], disputed: [] });

test("call: lỗi máy chủ giữ code/message; lỗi mạng thành status 0", async () => {
  await assert.rejects(call("GET", "/x", undefined, {}, (async () => json(409, { error: { code: "version_conflict", message: "m" } })) as typeof fetch),
    (e: unknown) => e instanceof ApiError && e.status === 409 && e.code === "version_conflict" && isConflict(e));
  await assert.rejects(call("GET", "/x", undefined, {}, (async () => { throw new TypeError("fail"); }) as typeof fetch),
    (e: unknown) => e instanceof ApiError && e.status === 0 && e.code === "network");
});

test("withRetry: thử lại lỗi mạng với cùng khóa, không thử lại 4xx", async () => {
  const seen: (string | undefined)[] = [];
  let n = 0;
  const f = (async (_u: string, init: RequestInit) => {
    seen.push((init.headers as Record<string, string>)["idempotency-key"]);
    if (++n < 3) throw new TypeError("net");
    return json(201, { id: "t1", child_id: "c", title: "a", kind: "hoc", status: "assigned", version: 1, needs_help: false, paused: false, due_date: "2026-01-01", steps: [], feedback: [] });
  }) as unknown as typeof fetch;
  const api = createApi(f);
  const t = await api.createTask("key-12345678", { child_id: "c", title: "a", kind: "hoc", due_date: "2026-01-01", assign: true });
  assert.equal(t.id, "t1");
  assert.deepEqual(seen, ["key-12345678", "key-12345678", "key-12345678"]);
  let calls = 0;
  await assert.rejects(withRetry(async () => { calls++; throw new ApiError(403, "forbidden", "x"); }), ApiError);
  assert.equal(calls, 1);
});

test("friendly: thông báo có đường đi tiếp, phân biệt hết phiên, xung đột, quyền", () => {
  assert.match(friendly(new ApiError(401, "session_expired", "")), /đăng nhập lại/);
  assert.match(friendly(new ApiError(401, "session_revoked", "")), /mở lại cho con/);
  assert.match(friendly(new ApiError(409, "version_conflict", "")), /tải lại/);
  assert.match(friendly(new ApiError(403, "purpose_denied", "")), /Hồ sơ và dữ liệu/);
  assert.match(friendly(new ApiError(0, "network", "")), /Thử lại/);
  assert.equal(friendly(new ApiError(401, "bad_credentials", "Sai tên đăng nhập hoặc PIN")), "Sai tên đăng nhập hoặc PIN");
  assert.equal(isSessionError(new ApiError(401, "bad_credentials", "")), false);
});

test("toTask: ánh xạ snake_case và giữ version", () => {
  const t = toTask({ id: "a", child_id: "c", title: "T", kind: "cap", status: "child_reported_done", version: 7, needs_help: true, paused: false, due_date: "2026-02-02", steps: [], feedback: [] });
  assert.equal(t.version, 7); assert.equal(t.needsHelp, true); assert.equal(t.dueDate, "2026-02-02");
});

test("DataClient api: chỉ lưu phần chưa có API, không lưu việc/hồ sơ", async () => {
  const mem = new Map<string, string>();
  const st = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v), removeItem: (k: string) => void mem.delete(k) };
  const c = createApiDataClient(() => st, blank);
  assert.equal(c.mode, "api");
  c.setScope("fam:child");
  await c.saveState({ ...blank(), tasks: [{ id: "x" } as never], child: { nickname: "An", ageBand: "8–9", preference: "" } });
  const raw = mem.get(scopedKey(LOCAL_KEY, "fam:child"))!;
  assert.ok(!raw.includes("An") && !raw.includes('"tasks"'));
  const back = await c.loadState();
  assert.deepEqual(back?.tasks, []);
});
