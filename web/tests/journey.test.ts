// Hành trình của con (docs/25, TB02–TB08): tách lượt/bước/bài, trước-sau gợi ý, thử lại, câu mẫu, nguồn. Dữ liệu GIẢ.
import assert from "node:assert/strict";
import test from "node:test";
import type { ApiProfile, ProfileHistory, ProfileTrack } from "../lib/api.ts";
import {
  FORBIDDEN_IN_COPY, hintEffect, journeyEntries, livingRefs, livingStats, notables, outcomeOf, outcomeTally, retryTimeline, unitCounts,
} from "../lib/journey.ts";

let n = 0;
const h = (o: Partial<ProfileHistory> = {}): ProfileHistory => ({
  observation_id: `o${++n}`, local_day: "2026-12-22", indicator: "i", first_try: "correct", after_help: "unobserved", support_level: "none",
  source: "valid_bank", counted: true, item_key: "A", ...o,
});
const track = (track_id: string, history: ProfileHistory[]): ProfileTrack => ({
  track_id, status: "insufficient_evidence", reason_code: "not_validated", counts: { n: 0, c: 0, r: 0, a: 0 }, distinct_items: 0, distinct_days: 0,
  due_day: null, open_disputes: 0, history, excluded: [],
});
const prof = (tracks: ProfileTrack[]): ApiProfile => ({ child_id: "c", domain: "math", as_of: 0, rule: { version: "x", enabled: false, approved: false }, tracks, limitations: [] });

test("kết quả từng bước: tự làm / có hỗ trợ / chưa đúng / chưa rõ", () => {
  assert.equal(outcomeOf({ first_try: "correct", after_help: "unobserved", support_level: "none" }), "independent");
  assert.equal(outcomeOf({ first_try: "incorrect", after_help: "correct", support_level: "concrete_hint" }), "supported");
  assert.equal(outcomeOf({ first_try: "unobserved", after_help: "correct", support_level: "worked_example" }), "supported");
  assert.equal(outcomeOf({ first_try: "incorrect", after_help: "incorrect", support_level: "concrete_hint" }), "not_yet");
  assert.equal(outcomeOf({ first_try: "incorrect", after_help: "unobserved", support_level: "none" }), "not_yet");
  assert.equal(outcomeOf({ first_try: "unobserved", after_help: "unobserved", support_level: "orientation" }), "unknown");
  const t = outcomeTally(journeyEntries(prof([track("CALC.ADD.D1", [h(), h({ first_try: "incorrect", after_help: "correct", support_level: "orientation" }), h({ first_try: "incorrect", after_help: "incorrect", support_level: "orientation" })])])));
  assert.deepEqual([t.independent, t.supported, t.not_yet, t.unknown, t.total], [1, 1, 1, 0, 3]);
});

test("TB02: làm lại một bài không làm tăng số 'bài', chỉ tăng 'bước'", () => {
  const once = journeyEntries(prof([track("CALC.ADD.D1", [h({ item_key: "A" })])]));
  const twice = journeyEntries(prof([track("CALC.ADD.D1", [h({ item_key: "A" }), h({ item_key: "A", local_day: "2026-12-23" })])]));
  assert.deepEqual(unitCounts(once), { steps: 1, items: 1, repeatSteps: 0 });
  assert.deepEqual(unitCounts(twice), { steps: 2, items: 1, repeatSteps: 1 });
});

test("TB02: một bài có hai bước (chọn phép và tính) là 2 bước, 1 bài, không phải làm lại", () => {
  const e = journeyEntries(prof([track("PLAN.ADD.D1", [h({ item_key: "A" })]), track("CALC.ADD.D1", [h({ item_key: "A" })])]));
  assert.deepEqual(unitCounts(e), { steps: 2, items: 1, repeatSteps: 0 });
});

test("TB02: không có mã bài thì 'bài' là null (không đoán)", () => {
  const e = journeyEntries(prof([track("CALC.ADD.D1", [h({ item_key: undefined }), h({ item_key: undefined })])]));
  assert.deepEqual(unitCounts(e), { steps: 2, items: null, repeatSteps: null });
});

test("lượt trùng observation_id ở hai bước chỉ tính một lần", () => {
  const a = h();
  assert.equal(journeyEntries(prof([track("PLAN.ADD.D1", [a]), track("CALC.ADD.D1", [a])])).length, 1);
});

test("TB03: trước và sau gợi ý chỉ đếm kết quả, không suy hiểu bài", () => {
  const e = journeyEntries(prof([track("CALC.SUB.D1", [
    h({ first_try: "incorrect", after_help: "correct", support_level: "concrete_hint" }),
    h({ first_try: "incorrect", after_help: "incorrect", support_level: "orientation" }),
    h({ first_try: "incorrect", after_help: "unobserved" }),
    h({ first_try: "unobserved", after_help: "correct", support_level: "worked_example" }),
    h(),
  ])]));
  assert.deepEqual(hintEffect(e), { beforeNotYet: 3, afterCorrect: 1, afterNotYet: 1, notRetried: 0, noSupport: 1, hintFirst: 1 });
});

test("TB05: thiếu mã bài thì 'insufficient', có mã nhưng không lặp thì 'none', có lặp thì giữ thứ tự máy chủ", () => {
  assert.equal(retryTimeline(journeyEntries(prof([track("CALC.ADD.D1", [h({ item_key: undefined })])]))).state, "insufficient");
  assert.equal(retryTimeline(journeyEntries(prof([track("CALC.ADD.D1", [h({ item_key: "A" }), h({ item_key: "B" })])]))).state, "none");
  const first = h({ item_key: "A", first_try: "incorrect", after_help: "unobserved" });
  const second = h({ item_key: "A", first_try: "correct", local_day: "2026-12-23" });
  const tl = retryTimeline(journeyEntries(prof([track("CALC.ADD.D1", [first, second])])));
  assert.equal(tl.state, "ready");
  assert.deepEqual(tl.groups[0].attempts.map((a) => [a.n, a.observation_id, a.outcome]), [[1, first.observation_id, "not_yet"], [2, second.observation_id, "independent"]]);
});

test("TB05: hai bước khác nhau của cùng bài không bị xếp thành một chuỗi thử lại", () => {
  const tl = retryTimeline(journeyEntries(prof([track("PLAN.ADD.D1", [h({ item_key: "A" })]), track("CALC.ADD.D1", [h({ item_key: "A" })])])));
  assert.equal(tl.state, "none");
});

test("TB07: câu mẫu sinh từ sự kiện, có nguồn đúng sự kiện, không từ cấm", () => {
  const f = h({ item_key: "A", first_try: "incorrect", after_help: "unobserved" });
  const g = h({ item_key: "A", first_try: "incorrect", after_help: "correct", support_level: "concrete_hint" });
  const ex = h({ item_key: "B", first_try: "unobserved", after_help: "correct", support_level: "worked_example" });
  const own = h({ item_key: "C" });
  const list = notables(journeyEntries(prof([track("CALC.ADD.D1", [f, g, ex, own])])));
  assert.deepEqual(list.map((x) => x.id), ["retry", "after-hint", "example", "own"]);
  assert.equal(list[1].text, "Sau khi được giúp, con làm đúng 1 lần.");
  assert.deepEqual(list[1].obsIds, [g.observation_id]);
  assert.deepEqual(list[2].obsIds, [ex.observation_id]);
  assert.deepEqual(list[3].obsIds, [own.observation_id]);
  for (const x of list) assert.ok(!FORBIDDEN_IN_COPY.test(x.text), x.text);
});

test("TB07: làm lại rồi đúng sinh câu 'làm lại', nguồn là mọi lần thử của bài đó", () => {
  const a = h({ item_key: "A", first_try: "incorrect", after_help: "unobserved" });
  const b = h({ item_key: "A", first_try: "correct", local_day: "2026-12-23" });
  const list = notables(journeyEntries(prof([track("CALC.ADD.D1", [a, b])])));
  assert.equal(list[0].id, "retry");
  assert.equal(list[0].text, "Trong 1 bài, con đã sửa đúng chỗ từng vướng.");
  assert.deepEqual(list[0].obsIds, [a.observation_id, b.observation_id]);
});

test("TB07: không có sự kiện thì không có câu; chưa đúng không sinh lời khen hay chê", () => {
  assert.deepEqual(notables([]), []);
  const e = journeyEntries(prof([track("CALC.ADD.D1", [h({ first_try: "incorrect", after_help: "incorrect", support_level: "concrete_hint" })])]));
  assert.deepEqual(notables(e), []);
});

test("TB06: sinh hoạt đếm sự kiện việc trong khung ngày, không suy 'tự làm không cần nhắc'", () => {
  const tasks = [
    { id: "t1", title: "Dọn bàn", events: [{ at: "2026-12-22T09:00:00.000Z", actor: "parent", type: "assign" }, { at: "2026-12-22T10:00:00.000Z", actor: "child", type: "child_report_done" }, { at: "2026-12-22T11:00:00.000Z", actor: "parent", type: "confirm" }] },
    { id: "t2", title: "Soạn cặp", events: [{ at: "2026-12-22T09:00:00.000Z", actor: "parent", type: "assign" }, { at: "2026-12-22T09:30:00.000Z", actor: "child", type: "ask_help" }, { at: "2026-12-10T09:00:00.000Z", actor: "child", type: "ask_help" }] },
  ];
  const refs = livingRefs(tasks, new Set(["2026-12-22"]), (iso) => iso.slice(0, 10));
  assert.deepEqual(livingStats(refs), { assigned: 2, childDone: 1, confirmed: 1, askedHelp: 1 });
  const text = notables([], refs).map((x) => x.text);
  assert.deepEqual(text, ["Con đã báo xong 1 việc.", "Con đã nhờ người lớn giúp 1 lần."]);
  assert.ok(text.every((x) => !/nhắc|tự giác/i.test(x)));
});

// ---- Vòng 32: sửa lỗi P1 của Astra (đếm bài, thiếu mã bài, nhãn ghi nhận, lời giải/ví dụ) ----
test("Vòng 32 P1: một bài làm lại thành công ở cả PLAN và CALC là MỘT bài", () => {
  const bad = (k: string) => h({ item_key: k, first_try: "incorrect", after_help: "unobserved" });
  const ok = (k: string) => h({ item_key: k, local_day: "2026-12-23" });
  const e = journeyEntries(prof([track("PLAN.ADD.D1", [bad("A"), ok("A")]), track("CALC.ADD.D1", [bad("A"), ok("A")])]));
  const t = notables(e).find((x) => x.id === "retry")!;
  assert.equal(t.text, "Trong 1 bài, con đã sửa đúng chỗ từng vướng.");
  const two = journeyEntries(prof([track("CALC.ADD.D1", [bad("A"), ok("A"), bad("B"), ok("B")])]));
  assert.equal(notables(two).find((x) => x.id === "retry")!.text, "Trong 2 bài, con đã sửa đúng chỗ từng vướng.");
});

test("Vòng 32 P1: thiếu mã bài ở một phần -> tổng bài null, không khẳng định 'chưa có bài làm lại'", () => {
  const e = journeyEntries(prof([track("PLAN.ADD.D1", [h({ item_key: "A" })]), track("CALC.ADD.D1", [h({ item_key: undefined })])]));
  assert.deepEqual(unitCounts(e), { steps: 2, items: null, repeatSteps: null });
  assert.equal(retryTimeline(e).state, "insufficient");
  // đủ mã bài, không làm lại -> "none" (căn cứ đủ để phủ định)
  const full = journeyEntries(prof([track("PLAN.ADD.D1", [h({ item_key: "A" })]), track("CALC.ADD.D1", [h({ item_key: "A" })])]));
  assert.equal(retryTimeline(full).state, "none");
  // thiếu mã nhưng có bài làm lại thật -> vẫn "ready" (khẳng định dương có căn cứ)
  const part = journeyEntries(prof([track("CALC.ADD.D1", [h({ item_key: "A" }), h({ item_key: "A" }), h({ item_key: undefined })])]));
  assert.equal(retryTimeline(part).state, "ready");
});

test("Vòng 32 P1: ví dụ và lời giải tách riêng, đơn vị là bước, không nói 'lần xem'", () => {
  const ex = h({ first_try: "unobserved", after_help: "correct", support_level: "worked_example" });
  const sol = h({ first_try: "unobserved", after_help: "correct", support_level: "explained_solution" });
  const list = notables(journeyEntries(prof([track("CALC.ADD.D1", [ex, sol])])));
  assert.equal(list.find((x) => x.id === "example")!.text, "Có 1 phần bài được hỗ trợ bằng ví dụ mẫu.");
  assert.equal(list.find((x) => x.id === "solution")!.text, "Có 1 phần bài được hỗ trợ bằng lời giải.");
  assert.deepEqual(list.find((x) => x.id === "solution")!.obsIds, [sol.observation_id]);
  for (const x of list) assert.doesNotMatch(x.text, /lần xem|\d lần|đã xem|ngay sau|chưa thử lại/);
});

test("Vòng 32 P1: JourneyPanel đặt tên mỗi mốc bằng ngày (một mốc có thể gộp nhiều lần thử), không đánh số 'Lần n'", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../app/phu-huynh/_components/JourneyPanel.tsx", import.meta.url), "utf8");
  assert.match(src, /\{dateShort\(a\.day\)\}: \{ATTEMPT_TEXT\[a\.outcome\]\}/);
  assert.match(src, /Mỗi mốc có thể gộp nhiều lần thử/);
  assert.doesNotMatch(src, /Ghi nhận \{a\.n\}/);
  assert.doesNotMatch(src, /Lần \{a\.n\}|Những lần thử lại|Nguồn các lần thử/);
});

test("Vòng 33 P1.a: thẻ 'sau hỗ trợ đúng' và lịch sử không mâu thuẫn: một ghi nhận đơn lẻ không thành 'làm lại' và lịch sử không nói 'Chưa có bài làm lại'", async () => {
  const { readFileSync } = await import("node:fs");
  const one = journeyEntries(prof([track("CALC.ADD.D1", [h({ item_key: "A", first_try: "incorrect", after_help: "correct", support_level: "concrete_hint" })])]));
  const list = notables(one);
  assert.equal(list.some((x) => x.id === "retry"), false, "một ghi nhận không phải 'làm lại'");
  assert.equal(retryTimeline(one).state, "none");
  const src = readFileSync(new URL("../app/phu-huynh/_components/JourneyPanel.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(src, /Chưa có bài làm lại/);
  assert.match(src, /Chưa thấy lần làm lặp lại/);
  for (const x of list) assert.doesNotMatch(x.text, /làm lại|ngay sau gợi ý|đã xem|chưa thử lại/i, x.text);
});

test("Vòng 33 P1.c/d: ngôn ngữ đúng bằng chứng, phạm vi 28 ngày và số nhóm được nêu", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../app/phu-huynh/_components/JourneyPanel.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(src, /Toàn bộ lịch sử|ngay sau gợi ý|Chưa thử lại|Xem gợi ý trước khi thử/);
  assert.match(src, /28 ngày gần nhất/);
  assert.match(src, /Math\.min\(5, tl\.groups\.length\)\} trong \{tl\.groups\.length\}/);
  assert.match(src, /Trước và sau hỗ trợ/);
});

test("Vòng 33 P1.b: trang Tiến bộ phụ huynh để ProgressView quyết định 'trống' (còn sinh hoạt thì không che)", async () => {
  const { readFileSync } = await import("node:fs");
  const page = readFileSync(new URL("../app/phu-huynh/tien-bo/page.tsx", import.meta.url), "utf8");
  const pv = readFileSync(new URL("../components/ProfileView.tsx", import.meta.url), "utf8");
  assert.match(page, /childDecidesEmpty/);
  assert.match(pv, /!childDecidesEmpty \? emptyState/);
});

// ---- Vòng 34 ----
test("Vòng 34 P1.4: chuỗi chưa đúng -> chưa đúng -> đúng không ngụ ý 'lần sau đúng'; câu không nói trình tự", () => {
  const a = h({ item_key: "A", first_try: "incorrect", after_help: "unobserved" });
  const b = h({ item_key: "A", first_try: "incorrect", after_help: "incorrect", support_level: "concrete_hint" });
  const c = h({ item_key: "A", first_try: "correct" });
  const t = notables(journeyEntries(prof([track("CALC.ADD.D1", [a, b, c])]))).find((x) => x.id === "retry")!;
  assert.equal(t.text, "Trong 1 bài, con đã sửa đúng chỗ từng vướng.");
  assert.doesNotMatch(t.text, /lần sau|lần kế|toàn bài|về sau|sau cùng|cuối cùng/);
  assert.deepEqual(t.obsIds, [a.observation_id, b.observation_id, c.observation_id]);
});

test("Vòng 34 P2: lần đầu chưa đúng và chưa ghi hỗ trợ tách khỏi 'chưa ghi kết quả sau hỗ trợ'", () => {
  const e = journeyEntries(prof([track("CALC.ADD.D1", [
    h({ first_try: "incorrect", after_help: "unobserved", support_level: "none" }),
    h({ first_try: "incorrect", after_help: "unobserved", support_level: "concrete_hint" }),
  ])]));
  const r = hintEffect(e);
  assert.equal(r.noSupport, 1); assert.equal(r.notRetried, 1); assert.equal(r.beforeNotYet, 2);
});

test("Vòng 34 P1.2: mốc việc 8/20/29 ngày trước: khung 7 ngày không thấy 8; khung 28 ngày thấy 8 và 20, không thấy 29", () => {
  const day = (n: number) => { const d = new Date("2026-12-23T12:00:00Z"); d.setUTCDate(d.getUTCDate() - n); return d.toISOString(); };
  const mk = (id: string, n: number) => ({ id, title: id, events: [{ at: day(n), actor: "parent", type: "assign" }, { at: day(n), actor: "child", type: "child_report_done" }] });
  const tasks = [mk("t8", 8), mk("t20", 20), mk("t29", 29)];
  const span = (n: number) => new Set(Array.from({ length: n }, (_, i) => day(i).slice(0, 10)));
  const ids = (n: number) => [...new Set(livingRefs(tasks, span(n), (iso) => iso.slice(0, 10)).map((r) => r.taskId))].sort();
  assert.deepEqual(ids(7), []);
  assert.deepEqual(ids(28), ["t20", "t8"]);
  assert.deepEqual(ids(29), ["t20", "t8"], "ngày thứ 29 trước nằm ngoài khung 29 ngày (0..28)");
  assert.deepEqual(ids(30), ["t20", "t29", "t8"]);
});

test("Vòng 34 P1.1/P1.2/P1.3: wiring - lựa chọn 7/28 ngày, việc tải riêng lùi 28 tiến 33 (≤62 ngày), giữ bộ chọn khi chỉ có việc, nhãn 'Chưa có bài Toán'", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../app/phu-huynh/_components/ProgressSummary.tsx", import.meta.url), "utf8");
  assert.match(src, />28 ngày</); assert.doesNotMatch(src, />30 ngày</);
  assert.match(src, /listTasksRange\(shiftDay\(t, -LIVING_BACK\), shiftDay\(t, 11\), activeChildId\)/);
  // docs/28: Toán và Kĩ năng là hai trang riêng; chỉ trang Toán được báo trống khi chưa có bài, trang việc của con không bao giờ bị che.
  assert.match(src, /part === "toan" && profile\.tracks\.every\(\(t\) => !t\.history\.length\)\) return <ProgressEmpty/);
  assert.equal(src.match(/<ProgressEmpty/g)!.length, 1);
  assert.match(src, /Chưa có bài Toán/);
  const panel = readFileSync(new URL("../app/phu-huynh/_components/JourneyPanel.tsx", import.meta.url), "utf8");
  assert.match(panel, /Hồ sơ hiển thị dữ liệu 28 ngày gần nhất/); assert.doesNotMatch(panel, /máy chủ chỉ giữ/);
});

// ---- Lời cho phụ huynh: tự nhiên, đúng bằng chứng ----
test("Lời ghi nhận: số đếm theo sự kiện, tự làm nói rõ không hỗ trợ, không từ cấm hay suy diễn", () => {
  const own = [h({ item_key: "A" }), h({ item_key: "B" })];
  const rec = [h({ item_key: "C", first_try: "incorrect", after_help: "correct", support_level: "concrete_hint" })];
  const list = notables(journeyEntries(prof([track("CALC.ADD.D1", [...own, ...rec])])));
  const byId = Object.fromEntries(list.map((x) => [x.id, x]));
  assert.equal(byId.own.text, "Con tự làm đúng 2 lần.");
  assert.equal(byId["after-hint"].text, "Sau khi được giúp, con làm đúng 1 lần.");
  assert.deepEqual(byId.own.obsIds, own.map((x) => x.observation_id));
  const living = livingRefs([{ id: "t", title: "Dọn bàn", events: [{ at: "2026-12-22T09:00:00.000Z", actor: "child", type: "ask_help" }, { at: "2026-12-22T09:05:00.000Z", actor: "child", type: "ask_help" }] }], new Set(["2026-12-22"]), (iso) => iso.slice(0, 10));
  const ask = notables([], living)[0];
  assert.equal(ask.text, "Con đã nhờ người lớn giúp 2 lần.");
  for (const x of [...list, ask]) {
    assert.doesNotMatch(x.text, FORBIDDEN_IN_COPY, x.text);
    assert.doesNotMatch(x.text, /hiểu|nhớ|tiến bộ|yếu|cần luyện|thành thạo|nắm vững|tự giác|nhắc/i, x.text);
  }
});

// ---- Vòng 35 ----
test("Vòng 36 P1.1: bảng ĐỦ tổ hợp lần đầu × sau hỗ trợ × mức hỗ trợ: lời nguồn chỉ nêu trường đã ghi, không 'làm lại', 'xem trước', 'cần luyện thêm'", async () => {
  const { footprint } = await import("../lib/lesson.ts");
  const FIRST = ["correct", "incorrect", "unobserved"] as const, AFTER = ["correct", "incorrect", "unobserved"] as const;
  const SUP = ["none", "orientation", "concrete_hint", "worked_example", "explained_solution"] as const;
  const supWord: Record<string, string> = { orientation: "gợi ý định hướng", concrete_hint: "gợi ý cụ thể", worked_example: "ví dụ", explained_solution: "cách làm" };
  let n = 0;
  for (const f of FIRST) for (const a of AFTER) for (const sp of SUP) {
    n += 1;
    const t = footprint({ ...h({ first_try: f, after_help: a, support_level: sp }), track_id: "CALC.ADD.D1" });
    const tag = `${f}/${a}/${sp}: ${t}`;
    assert.doesNotMatch(t, /làm lại|xem gợi ý|trước khi|cần luyện thêm|một gợi ý|khi xem/, tag);
    assert.equal(/làm đúng ngay/.test(t), f === "correct", tag);
    assert.equal(/lần đầu chưa đúng/.test(t), f === "incorrect", tag);
    assert.equal(/chưa ghi lần đầu/.test(t), f === "unobserved", tag);
    assert.equal(t.includes("Mức hỗ trợ cao nhất ghi nhận: " + supWord[sp]), sp !== "none", tag);
    assert.equal(/Mức hỗ trợ cao nhất/.test(t), sp !== "none", tag);
    assert.equal(/Kết quả sau hỗ trợ: đúng/.test(t), a === "correct", tag);
    assert.equal(/Kết quả sau hỗ trợ: chưa đúng/.test(t), a === "incorrect", tag);
    assert.equal(/Kết quả sau hỗ trợ/.test(t), a !== "unobserved", tag);
  }
  assert.equal(n, 45);
});

test("Vòng 35 P1.1: Sinh hoạt tải hai khoảng tới +45 ngày, báo 'Chưa tải được' khi lỗi và ghi giới hạn; không dùng kho chung ở chế độ máy chủ", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../app/phu-huynh/_components/ProgressSummary.tsx", import.meta.url), "utf8");
  assert.match(src, /LIVING_BACK = 50, LIVING_AHEAD = 45/);
  assert.match(src, /shiftDay\(t, 12\), shiftDay\(t, LIVING_AHEAD\)/);
  assert.match(src, /mode === "demo" \? storeTasks : wideTasks \?\? \[\]/);
  assert.match(src, /setLivingFail\(true\)/);
  const panel = readFileSync(new URL("../app/phu-huynh/_components/JourneyPanel.tsx", import.meta.url), "utf8");
  assert.match(panel, /Chưa tải được/); assert.match(panel, /bài làm lại và lịch sử cũ theo 28 ngày/);
});
