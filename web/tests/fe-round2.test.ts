// Vòng 2 phần FE (docs/reports/danh-gia-codex-nguoi-a-vong2.md): N-07, N-11, M-07, M-10, N-06.
import assert from "node:assert/strict";
import { test } from "node:test";
import { ApiError, createApi, dueDateProblem, lastAssignableDay, shiftDay, TASK_WINDOW } from "../lib/api.ts";
import { createApiDataClient, LOCAL_KEY, GUIDE_KEY, scopeOf, scopedKey } from "../lib/api-client.ts";
import { latestPerScope, unfinishedRequests } from "../lib/deletion.ts";
import { guarded, Latest } from "../lib/stale.ts";
import { shownHints } from "../server/learning/lesson-content.ts";
import { bank, photos } from "../lib/math.ts";
import type { State } from "../lib/store.tsx";

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
const blank = (): State => ({ child: { nickname: "con", ageBand: "8–9", preference: "" }, consent: { guidance: false, photo: false, learningProfile: false }, tasks: [], sessions: [], observations: [], disputed: [] });
const mem = () => {
  const m = new Map<string, string>();
  return {
    m,
    st: {
      getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k),
      key: (i: number) => [...m.keys()][i] ?? null, get length() { return m.size; },
    },
  };
};
const sess = (title: string) => ({ id: "h-1", title, kind: "hoi-bai" as const, startedAt: new Date().toISOString(), outcome: "active" as const, supportLevel: 0, askedAdult: false });

// ---- N-07 ----
test("N-07: phản hồi muộn sau khi đổi trẻ/phiên không được ghi (cả khi thành công lẫn khi lỗi)", async () => {
  const l = new Latest();
  let applied = 0, failed = 0;
  let release!: (v: string) => void;
  const slow = new Promise<string>((r) => { release = r; });
  const p = guarded(l, () => slow, () => { applied++; }, () => { failed++; });
  l.bump(); // đổi trẻ trong lúc chờ
  release("trễ");
  assert.equal(await p, false);
  assert.equal(applied, 0);

  const p2 = guarded(l, () => Promise.reject(new Error("x")), () => { applied++; }, () => { failed++; });
  l.bump();
  assert.equal(await p2, false);
  assert.equal(failed, 0, "lỗi muộn của trẻ cũ không hiện trên màn trẻ mới");

  assert.equal(await guarded(l, async () => 1, () => { applied++; }), true);
  assert.equal(applied, 1);
  assert.equal(await guarded(l, () => Promise.reject(new Error("y")), () => { applied++; }, () => { failed++; }), true);
  assert.equal(failed, 1);
});

// ---- N-11 ----
test("N-11: khóa lưu cục bộ gồm epoch phiên; phiên mới của cùng một trẻ không thấy dữ liệu phiên cũ", async () => {
  assert.notEqual(scopeOf("f", "c", 111), scopeOf("f", "c", 222));
  const { m, st } = mem();
  const c = createApiDataClient(() => st, blank);
  c.setScope(scopeOf("f", "c", 111));
  await c.saveState({ ...blank(), sessions: [sess("bài của phiên cũ")] });
  await c.saveGuide({ id: "g" });
  c.setScope(scopeOf("f", "c", 222));
  assert.equal(await c.loadState(), null);
  assert.equal(await c.loadGuide(), null);
  assert.ok(![...m.keys()].some((k) => k.includes(":111")), "dữ liệu epoch cũ bị xóa, không để tồn dư");
});
test("N-11: purge khi khởi động gặp 401 (chưa có danh tính) vẫn xóa dữ liệu của mọi phiên trước", async () => {
  const { m, st } = mem();
  m.set(scopedKey(LOCAL_KEY, scopeOf("f", "c", 111)), "{}");
  m.set(scopedKey(GUIDE_KEY, scopeOf("f2", "c2", 5)), "{}");
  m.set("lac-active-child", "keep"); // khóa không thuộc nhóm lưu học tập không bị đụng
  const c = createApiDataClient(() => st, blank);
  c.purge();
  assert.deepEqual([...m.keys()], ["lac-active-child"]);
});

// ---- M-07 ----
test("M-07: ngày dự kiến phải trong cửa sổ giao việc; sửa việc không buộc đổi ngày cũ đã quá hạn", () => {
  const now = new Date(2026, 11, 22);
  const d = (n: number) => shiftDay(now, n);
  assert.equal(dueDateProblem(d(0), now), null);
  assert.equal(dueDateProblem(lastAssignableDay(now), now), null);
  assert.match(dueDateProblem(d(TASK_WINDOW.after + 1), now) ?? "", new RegExp(`${TASK_WINDOW.after} ngày`));
  assert.match(dueDateProblem(d(-1), now) ?? "", /quá khứ/);
  assert.match(dueDateProblem("", now) ?? "", /chọn ngày/);
  assert.equal(dueDateProblem(d(-2), now, d(-2)), null, "ngày không đổi thì không chặn");
  assert.match(dueDateProblem(d(-3), now, d(-2)) ?? "", /quá khứ/);
});

// ---- M-10 ----
test("M-10: nội dung gợi ý hiển thị ở bước đang hỏi (mức 0-3) không chứa kết quả; chỉ mức 4 có", () => {
  for (const it of [...bank, ...photos]) {
    for (const skill of [0, 1] as const) {
      const re = new RegExp(`(^|[^\\d])${it.result}([^\\d]|$)`);
      for (const level of [0, 1, 2, 3]) assert.ok(!re.test(shownHints(it, skill, level).join(" ")), `đề ${it.id} mức ${level}`);
      if (skill === 1) assert.ok(re.test(shownHints(it, skill, 4).join(" ")));
      assert.equal(shownHints(it, skill, 0).length, 0);
    }
  }
});

// ---- N-06 ----
test("N-06: danh sách yêu cầu xóa; máy chủ chưa có route thì báo chưa hỗ trợ, không vỡ", async () => {
  const req = { id: "r1", child_id: "c1", scope: "child_all", status: "partial", requested_at: "2026-12-22T01:00:00Z", completed_at: null, attempts: 1, provider_confirmation: "pending", steps: [] };
  const ok = createApi((async () => json(200, { requests: [req] })) as unknown as typeof fetch);
  assert.deepEqual(await ok.listDeletionRequests(), { supported: true, items: [req] });
  const arr = createApi((async () => json(200, [req])) as unknown as typeof fetch);
  assert.equal((await arr.listDeletionRequests()).items.length, 1);
  const none = createApi((async () => json(404, { error: { code: "not_found", message: "" } })) as unknown as typeof fetch);
  assert.deepEqual(await none.listDeletionRequests(), { supported: false, items: [] });
  const bad = createApi((async () => json(500, { error: { code: "x", message: "" } })) as unknown as typeof fetch);
  await assert.rejects(() => bad.listDeletionRequests(), (e) => e instanceof ApiError && e.status === 500);
});
test("N-06: yêu cầu dang dở được khôi phục theo từng phạm vi (bản mới nhất), yêu cầu đã xong không hiện ở màn chọn hồ sơ", () => {
  const mk = (id: string, scope: string, status: string, at: string, child = "c1") =>
    ({ id, child_id: child, scope, status, requested_at: at, completed_at: null, attempts: 0, provider_confirmation: "pending", steps: [] }) as never;
  const list = [mk("a", "media", "failed", "2026-12-01T00:00:00Z"), mk("b", "media", "done", "2026-12-02T00:00:00Z"), mk("c", "child_all", "partial", "2026-12-03T00:00:00Z"), mk("d", "media", "partial", "2026-12-03T00:00:00Z", "c2")];
  const m = latestPerScope(list, "c1");
  assert.equal(m.media?.id, "b");
  assert.equal(m.child_all?.id, "c");
  assert.deepEqual(unfinishedRequests(list).map((r) => r.id).sort(), ["a", "c", "d"]);
});

// ---- N-05 (phần FE) ----
import { bankIdOf } from "../app/(child)/hoi-bai/luyen/flow.ts";
import { friendly } from "../lib/api.ts";
test("N-05: chỉ bài lấy từ kho mới gửi bank_item_id; gõ tay hay ảnh thì không", () => {
  const it = bank[0];
  assert.equal(bankIdOf(it, "bank"), it.id);
  assert.equal(bankIdOf(it, "text"), undefined);
  assert.equal(bankIdOf(it, "photo"), undefined);
  assert.equal(bankIdOf({ ...it, id: "khong-co-trong-kho" }, "bank"), undefined);
});
test("N-05: confirmTextProblem gửi bank_item_id khi có", async () => {
  let body: unknown;
  const f = (async (_u: string, init: RequestInit) => { body = JSON.parse(String(init.body)); return json(201, { problem_key: "k", version: 1, text: "t", quantities: [] }); }) as unknown as typeof fetch;
  await createApi(f).confirmTextProblem({ text: "t", quantities: [], bank_item_id: "bank-1" });
  assert.equal((body as { bank_item_id: string }).bank_item_id, "bank-1");
});
test("attempt_already_scored được báo thân thiện, không bảo con bắt đầu lại", () => {
  const m = friendly(new ApiError(409, "attempt_already_scored", "x"));
  assert.match(m, /đã ghi/);
});
