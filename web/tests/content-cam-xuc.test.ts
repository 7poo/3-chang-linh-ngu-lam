// docs/33: nội dung "Nói với Lạc" và "Tập nói". Chỉ kiểm được bằng máy phần hình dạng và đường đi; giọng văn cần người đọc.
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { test } from "node:test";
import { PROPS, SCENES } from "../lib/companion/arts.ts";
import { checkScript } from "../lib/companion/check.ts";
import { begin, step, view } from "../lib/companion/engine.ts";
import type { Move, RunState, Script } from "../lib/companion/types.ts";
import { scripts as nvl, SITUATIONS } from "../lib/companion/content/noi-voi-lac.ts";
import { scripts as tn } from "../lib/companion/content/tap-noi.ts";
import { MOODS } from "../lib/growth-catalog.ts";

const arts = new Set<string>([...SCENES, ...PROPS, ...readdirSync(new URL("../public/illustrations", import.meta.url)).map((f) => f.replace(/\.svg$/, ""))]);

/** Mọi đường từ đầu tới kết, đi bằng máy chơi thật. */
function paths(s: Script): { st: RunState; chose: string[]; says: string[] }[] {
  const out: { st: RunState; chose: string[]; says: string[] }[] = [];
  const go = (st: RunState, chose: string[], says: string[]) => {
    const v = view(s, st);
    const all = [...says, v.say, ...v.choices.map((c) => c.label), ...(v.end ? [v.end.title, v.end.offscreen ?? ""] : [])];
    if (st.done) return void out.push({ st, chose, says: all });
    const n = v.node;
    const moves: Move[] = n.ask ? [{ type: "say", text: n.ask.ideas[0] }] : n.tool ? [{ type: "tool" }, { type: "tool", skipped: true }]
      : n.next ? [{ type: "next" }] : v.choices.map((c) => ({ type: "choose", id: c.id }));
    for (const m of moves) {
      const next = step(s, st, m);
      assert.notEqual(next, st, `${s.id}/${n.id}: kẹt`);
      go(next, m.type === "choose" ? [...chose, m.id] : chose, all);
    }
  };
  go(begin(s), [], []);
  return out;
}

test("đủ số kịch bản, đạt bộ kiểm, không nút nào gọi AI", () => {
  assert.equal(nvl.length, 11);
  assert.equal(tn.length, 8);
  assert.equal(new Set([...nvl, ...tn].map((s) => s.id)).size, 19);
  for (const s of [...nvl, ...tn]) {
    assert.deepEqual(checkScript(s, arts), []);
    for (const n of s.nodes) assert.equal(n.ai, undefined, `${s.id}/${n.id}`);
  }
});

test("mọi đường đều tới kết, đủ lượt, không còn ô chưa chèn", () => {
  for (const s of [...nvl, ...tn]) {
    const [min, max] = s.activity === "tap-noi" ? [4, 8] : [3, 8];
    for (const p of paths(s)) {
      // Đếm lượt thật của máy chơi: bỏ qua việc nhỏ không được tính.
      assert.ok(p.st.acts >= min && p.st.acts <= max, `${s.id}: ${p.st.acts} lượt, ${p.st.path.join(">")}`);
      for (const t of p.says) assert.ok(!t.includes("{"), `${s.id}: ${t}`);
    }
  }
});

test("vẫn vậy hoặc tệ hơn: không thêm việc nhỏ, đi tới gợi ý kể với người lớn", () => {
  let worse = 0;
  for (const s of nvl) for (const p of paths(s)) {
    if (!p.chose.includes("te") && !p.chose.includes("van")) continue;
    if (p.chose.includes("te")) worse++;
    const after = p.st.path.slice(p.st.path.findIndex((id) => id.startsWith("sao")) + 1);
    assert.equal(after[0], "ke", s.id);
    assert.ok(!after.some((id) => s.nodes.find((n) => n.id === id)!.tool), s.id);
    assert.equal(view(s, p.st).end!.followUp, "nho_nguoi_lon", s.id);
  }
  assert.ok(worse > 0);
});

test("tình huống khớp kịch bản; mỗi mặt có 3 tới 6 tình huống, gồm chưa muốn kể", () => {
  assert.deepEqual(SITUATIONS.map((x) => x.id).sort(), nvl.map((s) => s.id).sort());
  for (const x of SITUATIONS) {
    assert.ok(arts.has(x.art), x.art);
    assert.ok(x.label.split(/\s+/).length <= 4, x.label);
  }
  for (const m of MOODS) {
    const ids = SITUATIONS.filter((x) => x.moods.includes(m)).map((x) => x.id);
    assert.ok(ids.length >= 3 && ids.length <= 6, `${m}: ${ids.length}`);
    assert.ok(ids.includes("nvl-khong-ke"), m);
  }
});

test("không câu nào của Lạc bị dùng chung cho nhiều chuyện, trừ câu mời việc nhỏ", () => {
  const seen = new Map<string, string>();
  for (const s of nvl) for (const n of s.nodes) for (const say of [n.say, ...(n.alt ?? []).map((a) => a.say)]) {
    if (say === "Con muốn thử một việc nhỏ, hay nghĩ cách cho mai?") continue;
    assert.equal(seen.get(say) ?? s.id, s.id, say);
    seen.set(say, s.id);
  }
});
