// Sửa phần FE của báo cáo docs/reports/danh-gia-codex-nguoi-a.md: BL-02, BL-03, H-04, H-05, H-07, M-01, M-06, M-07, M-09, M-10.
import assert from "node:assert/strict";
import { test } from "node:test";
import { ApiError, createApi, endSession, lastAssignableDay, taskRange, TASK_WINDOW } from "../lib/api.ts";
import { createApiDataClient, GUIDE_KEY, LOCAL_KEY, scopeOf, scopedKey } from "../lib/api-client.ts";
import { describeDeletion } from "../lib/deletion.ts";
import { footprint, isUnfinished, SerialQueue, studyEventJob } from "../lib/lesson.ts";
import { AutoGate, Latest } from "../lib/stale.ts";
import { hints } from "../server/learning/lesson-content.ts";
import { bank, photos } from "../lib/math.ts";
import type { State } from "../lib/store.tsx";

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
const blank = (): State => ({ child: { nickname: "con", ageBand: "8–9", preference: "" }, consent: { guidance: false, photo: false, learningProfile: false }, tasks: [], sessions: [], observations: [], disputed: [] });
const mem = () => {
  const m = new Map<string, string>();
  return { m, st: { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) } };
};
const session = (title: string) => ({ id: "h-1", title, kind: "hoi-bai" as const, startedAt: new Date().toISOString(), outcome: "active" as const, supportLevel: 0, askedAdult: false });

// ---- BL-02 ----
test("BL-02: đổi đồng ý đi qua PATCH /api/consent/:childId (có audit, hủy job), không dùng PUT .../consents", async () => {
  const seen: { method: string; url: string; body: unknown }[] = [];
  const f = (async (u: string, init: RequestInit) => {
    seen.push({ method: init.method!, url: u, body: JSON.parse(String(init.body)) });
    return json(200, { child_id: "c1", access_epoch: 2, purposes: [] });
  }) as unknown as typeof fetch;
  await createApi(f).updateConsent("c 1", "photo", false);
  assert.equal(seen[0].method, "PATCH");
  assert.equal(seen[0].url, "/api/consent/c%201");
  assert.deepEqual(seen[0].body, { purpose: "photo", status: "revoked", policy_version: "p0.1" });
  await createApi(f).updateConsent("c1", "guidance", true);
  assert.equal((seen[1].body as { status: string }).status, "granted");
  assert.ok(!seen.some((s) => s.url.endsWith("/consents")));
});

// ---- BL-03 ----
test("BL-03: dữ liệu cục bộ tách theo gia đình+trẻ, không lẫn khi đổi trẻ trong một tab", async () => {
  const { m, st } = mem();
  const c = createApiDataClient(() => st, blank);
  const a = scopeOf("fam1", "childA"), b = scopeOf("fam1", "childB");
  c.setScope(a);
  await c.saveState({ ...blank(), sessions: [session("Bài của A: 27 + 15")] });
  await c.saveGuide({ id: "h-1", steps: [] });
  c.setScope(b);
  assert.equal(await c.loadState(), null, "trẻ B không thấy phiên của A");
  assert.equal(await c.loadGuide(), null, "trẻ B không thấy nháp checklist của A");
  c.setScope(scopeOf("fam2", "childA")); // cùng mã trẻ nhưng khác gia đình
  assert.equal(await c.loadState(), null);
  c.setScope(a);
  assert.equal((await c.loadState())?.sessions[0].title, "Bài của A: 27 + 15");
  assert.ok(m.has(scopedKey(LOCAL_KEY, a)) && m.has(scopedKey(GUIDE_KEY, a)));
});
test("BL-03: không có danh tính thì không đọc/ghi; purge xóa sạch dữ liệu của trẻ và khóa cũ không phân vùng", async () => {
  const { m, st } = mem();
  m.set(LOCAL_KEY, JSON.stringify({ sessions: [session("cũ")] })); // khóa cũ dùng chung
  m.set(GUIDE_KEY, "{}");
  const c = createApiDataClient(() => st, blank);
  assert.equal(await c.loadState(), null);
  await c.saveState({ ...blank(), sessions: [session("x")] });
  assert.equal(m.size, 2, "chưa có danh tính: không ghi thêm");
  const a = scopeOf("f", "a");
  c.setScope(a);
  assert.equal(m.has(LOCAL_KEY) || m.has(GUIDE_KEY), false, "khóa cũ dùng chung bị bỏ");
  await c.saveState({ ...blank(), sessions: [session("A")] });
  await c.saveGuide({ id: "g" });
  assert.equal(m.size, 2);
  c.purge();
  assert.equal(m.size, 0, "đăng xuất/trả máy: xóa hết");
  await c.saveState({ ...blank(), sessions: [session("muộn")] }); // lần lưu muộn không được ghi lại
  assert.equal(m.size, 0);
});

// ---- H-04 / M-06 ----
test("H-04: chỉ phản hồi của lượt mới nhất được dùng; đổi danh tính làm lượt cũ lỗi thời", () => {
  const l = new Latest();
  const first = l.next(), second = l.next();
  assert.equal(l.isCurrent(first), false);
  assert.equal(l.isCurrent(second), true);
  l.bump();
  assert.equal(l.isCurrent(second), false);
});
test("M-06: tự chạy đúng một lần, sau đó phải do người dùng bấm", () => {
  const g = new AutoGate(1);
  assert.equal(g.take(), true);
  for (let i = 0; i < 5; i++) assert.equal(g.take(), false);
});

// ---- H-05 ----
test("H-05: đăng xuất lỗi mạng/5xx báo lỗi thật; 401 (phiên đã hết) tính là đã đăng xuất", async () => {
  assert.equal(await endSession(async () => ({ ok: true })), null);
  assert.equal(await endSession(async () => { throw new ApiError(401, "session_expired", ""); }), null);
  assert.match((await endSession(async () => { throw new ApiError(0, "network", ""); }))!, /chưa đăng xuất/);
  assert.match((await endSession(async () => { throw new ApiError(503, "x", ""); }))!, /thử lại/);
});

// ---- H-07 ----
test("H-07: yêu cầu xóa gọi đúng endpoint, giữ khóa gửi lại; mô tả trạng thái trung thực", async () => {
  const calls: { method: string; url: string; key?: string; body: unknown }[] = [];
  const f = (async (u: string, init: RequestInit) => {
    calls.push({ method: init.method!, url: u, key: (init.headers as Record<string, string>)["idempotency-key"], body: init.body ? JSON.parse(String(init.body)) : undefined });
    return json(202, { id: "r1", scope: "learning_profile", status: "partial", requested_at: "", completed_at: null, attempts: 1, provider_confirmation: "pending", steps: [{ step: "learning", status: "failed", error_code: "step_error" }] });
  }) as unknown as typeof fetch;
  const api = createApi(f);
  const r = await api.requestDeletion("c1", "learning_profile", "key-aaaaaaaa");
  assert.deepEqual([calls[0].method, calls[0].url, calls[0].key, calls[0].body], ["POST", "/api/consent/c1/deletion-requests", "key-aaaaaaaa", { scope: "learning_profile" }]);
  await api.retryDeletion(r.id);
  assert.deepEqual([calls[1].method, calls[1].url], ["POST", "/api/consent/deletion-requests/r1/retry"]);
  const v = describeDeletion(r);
  assert.equal(v.canRetry, true);
  assert.match(v.text, /một phần/);
  assert.match(v.text, /Bằng chứng học tập/);
  const done = describeDeletion({ ...r, status: "done", provider_confirmation: "unconfirmed" });
  assert.match(done.text, /Đã xóa/);
  assert.match(done.text, /chưa xác nhận/);
  assert.equal(describeDeletion({ ...r, status: "running" }).tone, "wait");
});

// ---- M-01 ----
test("M-01: mất phản hồi rồi Thử lại gửi lại đúng một khóa của sự kiện, không tạo khóa mới", async () => {
  const keys: (string | undefined)[] = [];
  let lost = true;
  const f = (async (_u: string, init: RequestInit) => {
    keys.push((init.headers as Record<string, string>)["idempotency-key"]);
    if (lost) { lost = false; throw new TypeError("mất phản hồi"); } // máy chủ có thể đã ghi
    return json(201, { seq: 7 });
  }) as unknown as typeof fetch;
  const api = createApi(f);
  const q = new SerialQueue();
  const got: number[] = [];
  q.push(studyEventJob((id) => api.studyEvent("s1", { type: "attempt", problem_version: 1, detail: "ok" }, id), "evt-123", async (seq) => { got.push(seq); }));
  await q.idle();
  assert.equal(q.state.failed, true);
  q.retry();
  await q.idle();
  assert.deepEqual(keys, ["evt-123", "evt-123"]);
  assert.deepEqual(got, [7]);
});

// ---- M-07 ----
test("M-07: cửa sổ tải việc vừa trong giới hạn 62 ngày của máy chủ và chứa ngày giao xa nhất cho phép", () => {
  const now = new Date(2026, 11, 22);
  const { from, to } = taskRange(now);
  const days = (Date.parse(to) - Date.parse(from)) / 86400000;
  assert.ok(days < 62, `khoảng ${days} ngày`);
  assert.equal(to, lastAssignableDay(now));
  assert.equal(from, "2026-12-08");
  assert.equal(TASK_WINDOW.after >= 30, true, "việc tuần sau và tháng sau vẫn hiện");
});

// ---- M-09 ----
test("M-09: Dấu chân nói rõ khi con dừng giữa chừng, không nói khi đã làm lại", () => {
  const base = { observation_id: "o", local_day: "2026-12-22", indicator: "CALC.ADD", source: "valid_bank" as const, counted: true, support_level: "none", track_id: "CALC.ADD.D1" };
  const stopped = { ...base, first_try: "incorrect", after_help: "unobserved" };
  assert.equal(isUnfinished(stopped), true);
  assert.match(footprint(stopped), /chưa làm xong/);
  assert.equal(isUnfinished({ ...base, first_try: "incorrect", after_help: "correct" }), false);
  assert.equal(isUnfinished({ ...base, first_try: "incorrect", after_help: "incorrect" }), false);
  assert.equal(isUnfinished({ ...base, first_try: "correct", after_help: "unobserved" }), false);
  assert.doesNotMatch(footprint({ ...base, first_try: "correct", after_help: "unobserved" }), /chưa làm xong/);
});

// ---- M-10 ----
test("M-10: các mức gợi ý 1-3 (hiện trước khi xem cách làm) không chứa kết quả; chỉ mức 4 có", () => {
  for (const it of [...bank, ...photos]) {
    for (const skill of [0, 1] as const) {
      const h = hints(it, skill);
      const early = h.slice(0, 3).join(" ");
      assert.ok(!new RegExp(`(^|[^\\d])${it.result}([^\\d]|$)`).test(early), `đề ${it.id} kỹ năng ${skill} lộ kết quả sớm`);
      if (skill === 1) assert.ok(h[3].includes(String(it.result)));
    }
  }
});
