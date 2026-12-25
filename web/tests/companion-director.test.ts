import test from "node:test";
import assert from "node:assert/strict";
import { INVITE_MAX, invite, matchWhy, type InviteInput, type InviteScript } from "../lib/companion/director.ts";
import { bannedIn, syllables } from "../lib/companion/check.ts";
import { FOLLOW_UPS } from "../lib/companion/memory.ts";
import type { SavedRun } from "../lib/companion/contract.ts";

const sc = (id: string, activity: InviteScript["activity"], series?: [string, number], over: Partial<InviteScript> = {}): InviteScript => ({
  id, activity, title: `Bài ${id}`, invite: `Đi xem ${id} không con?`, cover: "star",
  ...(series ? { series: { id: series[0], title: `Bộ ${series[0]}`, no: series[1], carry: [] } } : {}), ...over,
});
const SCRIPTS = [
  sc("a1", "phieu-luu", ["a", 1]), sc("a2", "phieu-luu", ["a", 2]), sc("a3", "phieu-luu", ["a", 3]),
  sc("b1", "phieu-luu", ["b", 1]), sc("b2", "phieu-luu", ["b", 2]),
  sc("v1", "vi-sao"), sc("v2", "vi-sao"), sc("d1", "day-lac"), sc("n1", "noi-voi-lac"), sc("t1", "tap-noi"),
];
const run = (script: string, done: boolean, updatedAt: number): SavedRun => ({ script, done, updatedAt, state: { script, node: "x", slots: {}, flags: [], path: ["x"], acts: 1, done } });
const input = (over: Partial<InviteInput> & { runs?: SavedRun[] } = {}): InviteInput => {
  const { runs, ...rest } = over;
  return { date: "2026-12-25", hour: 16, played: 0, scripts: SCRIPTS, view: { runs: runs ?? [], games: {}, memory: [], followUp: null }, ...rest };
};
const day = (n: number) => new Date(Date.UTC(2026, 11, 1 + n)).toISOString().slice(0, 10);
const days = (over: Parameters<typeof input>[0] = {}) => Array.from({ length: 30 }, (_, i) => invite(input({ ...over, date: day(i) })));
const ok = (line: string) => { assert.ok(syllables(line) <= INVITE_MAX, `${syllables(line)} tiếng: ${line}`); assert.equal(bannedIn(line), null, line); };

test("thứ tự ưu tiên: lời hẹn, rồi nghỉ, rồi đang dở, rồi cái mới", () => {
  const runs = [run("a1", false, 5)];
  const all = input({ runs, played: 3 });
  all.view.followUp = "lam_thu";
  const a = invite(all);
  assert.deepEqual([a.kind, a.line, a.action], ["follow-up", FOLLOW_UPS.lam_thu.ask, "Trả lời"]);
  assert.deepEqual([invite(input({ runs, played: 3 })).kind, invite(input({ runs, played: 3 })).action], ["rest", "Nghỉ thôi"]);
  const c = invite(input({ runs, played: 2 }));
  assert.deepEqual([c.kind, c.href, c.action], ["resume", "/choi/phieu-luu/a1", "Đi tiếp"]);
  assert.equal(invite(input()).kind, "new");
});
test("đang dở: lấy lượt mới nhất; bỏ lượt của kịch bản không còn hoặc Nói với Lạc", () => {
  const r = invite(input({ runs: [run("v1", false, 3), run("a1", false, 9), run("n1", false, 20), run("mat", false, 30)] }));
  assert.equal(r.href, "/choi/phieu-luu/a1");
});
test("cùng dữ liệu thì cùng kết quả", () => {
  const i = input({ runs: [run("a1", true, 4)] });
  assert.deepEqual(invite(i), invite(structuredClone(i)));
  assert.deepEqual(invite(i), invite({ ...i, scripts: [...i.scripts].reverse() }));
});
test("truyện: đang theo bộ nào thì rủ tập kế tiếp chưa xong của bộ đó, không sang bộ mới", () => {
  // Chỉ còn truyện để rủ, để đường đi chắc chắn là phiêu lưu.
  const scripts = SCRIPTS.filter((s) => s.activity === "phieu-luu");
  const view = { runs: [run("b1", true, 4)], games: { "cau-do": { level: 1 as const, seen: [], rounds: 2 } }, memory: [], followUp: null };
  const r = days({ scripts, view }).filter((x) => x.activity === "phieu-luu");
  assert.ok(r.length > 0);
  for (const x of r) assert.deepEqual([x.href, x.action], ["/choi/phieu-luu/b2", "Đi tiếp"]);
});
test("bộ mới chỉ mời tập 1; không bao giờ rủ Nói với Lạc hay Tập nói", () => {
  for (const x of [...days(), ...days({ hour: 21 }), ...days({ runs: SCRIPTS.map((s, i) => run(s.id, true, i + 1)) })]) {
    assert.ok(!/noi-voi-lac|tap-noi/.test(x.href), x.href);
  }
  for (const x of days().filter((x) => x.activity === "phieu-luu")) assert.match(x.href, /\/(a1|b1)$/);
});
test("từ 20 giờ chỉ rủ thứ êm: truyện và Vì sao", () => {
  for (const hour of [20, 23, 2]) for (const x of days({ hour })) assert.ok(x.activity === "phieu-luu" || x.activity === "vi-sao", `${hour}h ${x.href}`);
  assert.ok(new Set(days({ hour: 16 }).map((x) => x.activity)).has("do-vui"));
});
test("hoạt động lâu chưa chơi nhất được rủ trước", () => {
  const view = { runs: [run("a1", true, 9), run("v1", true, 5)], games: { "cau-do": { level: 1 as const, seen: [], rounds: 1 } }, memory: [], followUp: null };
  assert.ok(days({ view }).some((x) => x.activity === "day-lac"));
  for (const x of days({ view })) assert.ok(x.activity === "day-lac" || x.activity === "do-vui", x.href);
});
test("chơi hết mọi thứ vẫn có lời rủ, khác nhau theo ngày", () => {
  const runs = SCRIPTS.map((s, i) => run(s.id, true, i + 1));
  const got = days({ runs });
  for (const x of got) ok(x.line);
  assert.ok(new Set(got.map((x) => x.href)).size >= 3);
});
test("không có kịch bản nào vẫn có lời rủ", () => {
  for (const x of [invite(input({ scripts: [] })), invite(input({ scripts: [], hour: 22 }))]) { ok(x.line); assert.match(x.href, /^\/choi/); }
});
test("câu rủ luôn ≤ 16 tiếng và qua bộ câu cấm, kể cả khi nội dung và trí nhớ dài hoặc xấu", () => {
  const long = "một hai ba bốn năm sáu bảy tám chín mười một hai ba bốn năm sáu bảy tám";
  const scripts = [sc("a1", "phieu-luu", ["a", 1], { invite: long, title: long }), sc("v1", "vi-sao", undefined, { invite: "Đừng kể với ai nhé?" })];
  const memory = [{ key: "ten_nhan_vat" as const, value: long }];
  for (const runs of [[], [run("a1", false, 1)], [run("a1", true, 1), run("v1", true, 2)]]) {
    for (const x of days({ scripts, view: { runs, games: {}, memory, followUp: null } })) ok(x.line);
  }
  for (const code of Object.keys(FOLLOW_UPS)) ok(FOLLOW_UPS[code as keyof typeof FOLLOW_UPS].ask);
});
test("trí nhớ được ghép vào câu rủ khi còn vừa trần", () => {
  const scripts = [sc("a1", "phieu-luu", ["a", 1])];
  const view = { runs: [], games: { "cau-do": { level: 1 as const, seen: [], rounds: 1 } }, memory: [{ key: "ten_nhan_vat" as const, value: "Bông" }], followUp: null };
  assert.ok(days({ scripts, view }).some((x) => x.line.startsWith("Có Bông đi cùng nhé.")));
});
test("tìm câu vì sao theo từ khóa tiêu đề; không thấy thì không đoán", () => {
  const list = [{ title: "Vì sao ngón tay nhăn?" }, { title: "Vì sao có cầu vồng?" }];
  assert.equal(matchWhy("sao ngón tay con lại nhăn", list), list[0]);
  assert.equal(matchWhy("cầu vồng", list), list[1]);
  assert.equal(matchWhy("vì sao trời tối", list), null);
  assert.equal(matchWhy("vì sao con buồn", list), null);
});
