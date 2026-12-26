// docs/38: cổng dữ liệu trò chơi và đường dựng/đổi trò bằng mô hình giả.
import { cluesFor, fits, suspectsFor } from "../lib/xuong/clues.ts";
import { solve } from "../lib/xuong/grid.ts";
import { applyGate, solveGates } from "../lib/xuong/boards.ts";
import { makeRound } from "../lib/xuong/puzzle.ts";
import { createGame } from "../lib/xuong/engine.ts";
import { WORD_GROUPS } from "../lib/xuong/words.ts";
import test from "node:test";
import assert from "node:assert/strict";
import { cleanSpec, spriteSlots } from "../lib/xuong/spec.ts";
import { SAMPLES } from "../lib/xuong/samples.ts";
import { intentOf, subjectOf, usesTopic, makeGame, mergeSpec, brainFromText } from "../server/lac/game.ts";
import { cleanSvg } from "../server/lac/svg.ts";
import type { ChatProvider } from "../server/companion/ai/provider.ts";

const base = { title: "Mèo bắt cá", kind: "hung", hero: { name: "Mèo", look: "mèo cam" }, things: [{ id: "a", name: "Cá", look: "cá xanh" }, { id: "b", name: "Dép", look: "dép vàng", good: false }] };

test("thiếu thì điền, quá thì kẹp", () => {
  const s = cleanSpec({ kind: "ne", hero: { name: "Mèo" }, things: [{ name: "Cá", points: 999, size: -4, rate: "7" }], speed: 99, lives: 0, seconds: 1e9, sky: "red; }", twists: ["x", "to_dan", "to_dan", "ban_dem", "nhan_doi"] })!;
  assert.equal(s.kind, "hung");
  assert.deepEqual([s.speed, s.lives, s.seconds, s.sky, s.ground], [5, 1, 60, "#1d2250", "#6cc24a"]);
  assert.deepEqual(s.twists, ["to_dan", "ban_dem"]);
  assert.deepEqual(s.things.map((t) => [t.id, t.good, t.points, t.size, t.rate]), [["a", true, 5, 0.6, 1], ["b", false, 0, 1, 0.6]]);
  assert.equal(s.more.length, 3);
  assert.ok(s.hello && s.win && s.lose && s.title);
  for (const raw of [null, 3, "x", [], {}, { kind: "hung" }]) assert.equal(cleanSpec(raw), null);
});

test("tối đa 5 món, luôn còn cả tốt lẫn xấu, id không trùng", () => {
  const s = cleanSpec({ ...base, things: [..."abcdefg"].map((c) => ({ id: "a", name: "Món " + c, good: c !== "g" })) })!;
  assert.equal(s.things.length, 5);
  assert.ok(s.things.some((t) => !t.good));
  assert.equal(new Set(s.things.map((t) => t.id)).size, 5);
});

test("chữ: bỏ thẻ, chữ bậy, máu me, liên kết, số điện thoại; câu dài bị cắt", () => {
  const s = cleanSpec({ ...base, title: "<script>alert(1)</script>", hero: { name: "Mèo", look: "con mèo cầm súng máu me" },
    hello: "xem https://xau.example nhé", win: "gọi 0912345678 đi", lose: Array(60).fill("thua").join(" "), more: ["giết hết đi", "a".repeat(200), "Trời tối", 5] })!;
  const text = JSON.stringify(s);
  assert.ok(!/<|súng|máu|http|0912345678|giết/.test(text), text);
  assert.equal(s.hero.look, "Mèo");
  assert.ok(s.lose.split(" ").length <= 20);
  assert.ok(s.more.every((m) => m.length <= 40));
});

test("trùm ném món xấu có thật; mưu luôn có và bị kẹp; mưu vẽ đường, suy luận kéo theo kiểu chơi", () => {
  const s = cleanSpec({ ...base, kind: "chay", seconds: 30, boss: { name: "Trùm", at: 40, throws: "zz" }, brain: { t: "tinh", op: "nhan", table: 12, max: 5000 }, level: 99 })!;
  assert.deepEqual([s.kind, s.level, s.boss!.throws, s.boss!.at], ["chay", 5, "b", 16]);
  assert.deepEqual(s.brain, { t: "tinh", op: "nhan", table: 9, max: 100 });
  assert.ok(cleanSpec({ ...base, brain: { t: "rm -rf" } })!.brain.t);
  assert.ok(cleanSpec(base)!.brain.t);
  assert.deepEqual(cleanSpec({ ...base, brain: { t: "tu", group: "__proto__" } })!.brain.t === "tu" ? "tu" : "khac", "khac");
  assert.equal(cleanSpec({ ...base, brain: { t: "duong", size: 99, pick: 99 } })!.kind, "duong");
  assert.equal(cleanSpec({ ...base, brain: { t: "suy_luan", suspects: 7 } })!.kind, "tham_tu");
  assert.equal(cleanSpec({ ...base, kind: "duong", brain: { t: "tu", group: "con_vat" } })!.brain.t, "duong");
});

test("làm sạch hai lần không đổi gì; ba trò mẫu đúng chuẩn, hình sạch và đủ", () => {
  for (const g of SAMPLES) {
    assert.deepEqual(cleanSpec(g.spec), g.spec);
    for (const slot of spriteSlots(g.spec)) assert.equal(cleanSvg(g.sprites[slot.key]), g.sprites[slot.key], `${g.id} ${slot.key}`);
  }
});

test("đổi trò: thứ không nhắc giữ nguyên, món giữ lại giữ lời tả cũ", () => {
  const from = cleanSpec(base)!;
  const next = mergeSpec(from, { things: [{ id: "a" }, { id: "b", name: "Chổi" }], boss: { name: "Bà ngoại", throws: "b" }, speed: 4 })!;
  assert.equal(next.things[0].look, "cá xanh");
  assert.equal(next.things[1].look, "Chổi", "đổi món thì vẽ lại");
  assert.deepEqual([next.hero, next.title, next.speed, next.boss!.name], [from.hero, from.title, 4, "Bà ngoại"]);
  assert.equal(mergeSpec(next, { boss: null })!.boss, undefined);
  assert.equal(mergeSpec(from, { hero: { name: "Mèo", look: "mèo cam đội mũ" } })!.hero.look, "mèo cam đội mũ");
});

test("bé nhắc đúng bài học (cả không dấu) thì mã tự chọn mưu", () => {
  assert.deepEqual(brainFromText("on bang nhan 7 voi ma cute"), { t: "tinh", op: "nhan", table: 7, max: 90 });
  assert.deepEqual(brainFromText("Ôn bảng chia 5"), { t: "tinh", op: "chia", table: 5, max: 90 });
  assert.deepEqual(brainFromText("ôn phép cộng"), { t: "tinh", op: "cong", max: 20 });
  assert.deepEqual(brainFromText("số chia hết cho 3 là gì"), { t: "luat", rule: "chia_het", n: 3 });
  assert.deepEqual(brainFromText("Phân số là sao"), { t: "luat", rule: "phan_so", n: 2 });
  assert.deepEqual(brainFromText("bat tu chi con vat duoi bien"), { t: "tu", group: "con_vat" });
  for (const s of ["nhảy qua bảng", "con mèo ăn cá", "bảng nhảy 7 tầng", "chia kẹo cho bạn"]) assert.equal(brainFromText(s), null, s);
});

const fake = (...answers: string[]): ChatProvider => ({
  complete: async () => null,
  async *stream() { yield answers.length > 1 ? answers.shift()! : answers[0]; },
});

test("dựng trò: đọc JSON lẫn trong chữ, hỏng thì thử lại một lần, hỏng mãi thì null", async () => {
  const signal = new AbortController().signal;
  const ok = "```json\n" + JSON.stringify(base) + "\n```";
  assert.equal((await makeGame(fake("không phải json", ok), "mèo", null, signal))!.title, "Mèo bắt cá");
  assert.equal(await makeGame(fake("xin lỗi"), "mèo", null, signal), null);
  const lesson = await makeGame(fake(ok), "làm trò", null, signal, { level: 3, topic: "bảng nhân 3" });
  assert.deepEqual([lesson!.level, (lesson!.brain as { table?: number }).table], [3, 3]);
});

test("nhóm từ lạ bị chặn; trò cất theo luật cũ (hứng mà mưu là phép tính) mở được ở đúng sân", () => {
  const odd = cleanSpec({ ...base, brain: { t: "tu", group: "khong_co" } })!;
  assert.ok(odd.brain.t !== "tu" || Object.hasOwn(WORD_GROUPS, odd.brain.group));
  assert.doesNotThrow(() => makeRound({ seed: 1 }, { t: "tu", group: "khong_co" }, 2, 3));
  for (const [kind, brain, want] of [["hung", { t: "tinh", op: "nhan", table: 7, max: 70 }, "chay"], ["bat", { t: "tu", group: "con_vat" }, "hung"], ["hung", { t: "day", rule: "cong_deu" }, "nhay"], ["hung", { t: "tu", group: "nhom_cu" }, "hung"]] as const) {
    const s = cleanSpec({ ...base, kind, brain })!;
    assert.equal(s.kind, want);
    assert.doesNotThrow(() => createGame(s, { w: 400, h: 760, seed: 1 }));
  }
});

const signalNow = () => new AbortController().signal;
/** Mô hình giả: ghi lại lời nhắc đã gửi, trả lần lượt từng câu. */
const spy = (...answers: object[]) => {
  const seen: { system: string; input: string }[] = [];
  const provider: ChatProvider = {
    complete: async () => null,
    async *stream(req) { seen.push({ system: req.system, input: req.messages[0].content as string }); yield JSON.stringify(answers.length > 1 ? answers.shift() : answers[0]); },
  };
  return { provider, seen };
};

test("ô đổi trò: kể chuyện mới thì dựng mới hoàn toàn, chỉnh sửa thì giữ trò cũ", async () => {
  for (const t of ["lam tro bo chay tron me cam choi", "Làm trò khủng long ăn bánh", "trò khác đi", "cho tớ một game mới", "tạo cho con trò đua xe"]) assert.equal(intentOf(t), "new", t);
  for (const t of ["thêm trùm thật to", "cho khó hơn đi", "làm trò này khó hơn", "đổi mèo thành chó", "nhanh hơn nữa đi", "cho trời tối"]) assert.equal(intentOf(t), "edit", t);
  assert.equal(intentOf("con mèo đi câu cá"), "unsure");

  const from = cleanSpec({ ...base, kind: "tham_tu", title: "Thám Tử Mèo", brain: { t: "suy_luan", suspects: 4 } })!;
  const story = { title: "Bố Trốn Mẹ", kind: "duong", hero: { name: "Bố", look: "bố mặc áo cam" }, things: [{ id: "a", name: "dép", good: true }, { id: "b", name: "chổi", good: false }], brain: { t: "duong", pick: 3 } };
  let fresh = 0;
  const a = spy(story);
  const made = (await makeGame(a.provider, "lam tro bo chay tron me cam choi", from, signalNow(), { onFresh: () => fresh++ }))!;
  assert.deepEqual([made.title, made.kind, made.hero.name, fresh, a.seen.length], ["Bố Trốn Mẹ", "duong", "Bố", 1, 1]);
  assert.ok(!a.seen[0].input.includes("Thám Tử"), "trò cũ không được đưa cho mô hình");
  // Chưa rõ: mô hình xác nhận bằng trường "moi" rồi dựng mới.
  const b = spy({ moi: true }, story);
  fresh = 0;
  assert.equal((await makeGame(b.provider, "bố chạy trốn mẹ", from, signalNow(), { onFresh: () => fresh++ }))!.hero.name, "Bố");
  assert.deepEqual([fresh, b.seen.length, b.seen[1].input.includes("Thám Tử")], [1, 2, false]);
  // Chỉnh sửa rõ ràng: giữ nhân vật, "moi" của mô hình không được lật.
  const c = spy({ moi: true, speed: 4 });
  fresh = 0;
  const edited = (await makeGame(c.provider, "cho khó hơn đi", from, signalNow(), { onFresh: () => fresh++ }))!;
  assert.deepEqual([edited.title, edited.hero.name, edited.level, fresh], ["Thám Tử Mèo", from.hero.name, from.level + 1, 0]);
});

test("điều vừa nói ở màn Lạc chỉ vào trò khi bé nhắc tới hoặc câu quá cụt", async () => {
  for (const t of ["làm trò từ bài này", "làm trò đi", "cho tớ chơi", "trò về cái vừa hỏi"]) assert.equal(usesTopic(t), true, t);
  for (const t of ["lam tro choi on bang nhan 7", "bố chạy trốn mẹ", "mèo bắt cá"]) assert.equal(usesTopic(t), false, t);
  const own = spy(base), short = spy(base);
  await makeGame(own.provider, "lam tro choi on bang nhan 7", null, signalNow(), { topic: "tìm giá vốn" });
  await makeGame(short.provider, "làm trò đi", null, signalNow(), { topic: "tìm giá vốn" });
  assert.ok(!own.seen[0].input.includes("giá vốn"));
  assert.ok(short.seen[0].input.includes("giá vốn"));
});

test("nhân vật chính đúng con bé nêu", async () => {
  assert.equal(subjectOf("Khủng long chỉ ăn số chia hết cho 3"), "khủng long");
  assert.equal(subjectOf("làm trò con mèo đi câu"), "mèo");
  assert.equal(subjectOf("bố chạy trốn mẹ"), null);
  const rider = { ...base, hero: { name: "Bin", look: "cậu bé cưỡi khủng long xanh" } };
  const s = (await makeGame(fake(JSON.stringify(rider)), "Khủng long chỉ ăn số chia hết cho 3", null, signalNow()))!;
  assert.deepEqual([s.hero.name, s.hero.look.startsWith("khủng long")], ["Khủng long", true]);
  const kept = { ...base, hero: { name: "Rex", look: "khủng long con màu xanh" } };
  assert.equal((await makeGame(fake(JSON.stringify(kept)), "khủng long ăn bánh", null, signalNow()))!.hero.name, "Rex");
});

test("đề bé tự ra: chỉ nhận khi có đúng lời giải, chơi đúng một bàn theo đề", () => {
  const suspects = suspectsFor({ seed: 7 }, 6), all = cluesFor(suspects, 2);
  const clues: string[] = [];
  for (const c of all) { if (fits({ suspects, clues: all.filter((x) => clues.includes(x.text)), lies: 0 }).length === 1 && clues.length >= 2) break; if (clues.length < 4) clues.push(c.text); }
  const kind = (brain: object, custom: object) => cleanSpec({ ...base, brain, custom, boss: { name: "Trùm" } })!;
  const own = { t: "tham_tu", seed: 7, n: 6, culprit: 2, clues };
  if (fits({ suspects, clues: all.filter((x) => clues.includes(x.text)), lies: 0 }).length === 1) {
    const g = createGame(kind({ t: "suy_luan", suspects: 6 }, own), { w: 400, h: 760, seed: 1 });
    assert.deepEqual([g.goal, g.case!.culprit, g.case!.clues.map((c) => c.text), g.spec.boss], [1, 2, clues, undefined]);
  } else assert.fail("không dựng được đề thử");
  assert.equal(kind({ t: "suy_luan", suspects: 6 }, { ...own, clues: clues.slice(0, 1) }).custom, undefined, "một manh mối chưa đủ");
  assert.equal(kind({ t: "suy_luan", suspects: 6 }, { ...own, culprit: 3 }).custom, undefined, "manh mối không khớp thủ phạm");

  const maze = { t: "duong", size: 4, start: 12, exit: 3, walls: [5, 6], items: [0, 15] };
  const d = createGame(kind({ t: "duong", size: 4, pick: 2 }, maze), { w: 400, h: 760, seed: 1 });
  assert.deepEqual([d.board!.walls, d.board!.items, d.board!.budget], [[5, 6], [0, 15], solve(d.board!, 16)!.length]);
  assert.equal(kind({ t: "duong", size: 4, pick: 2 }, { ...maze, walls: [8, 13] }).custom, undefined, "bị vây kín");

  for (let target = 2; target <= 200; target += 3) {
    const g = createGame(kind({ t: "tinh", op: "cong", max: 40 }, { t: "chay", seed: target, start: 5, target }), { w: 400, h: 760, seed: 1 });
    if (target === 5) continue;
    assert.equal(g.gates!.target, target);
    assert.equal(solveGates(g.gates!)!.reduce((v, col, row) => applyGate(v, g.gates!.rows[row][col]), 5), target);
  }
});

test("khó hơn thì bàn lớn thật: thêm nghi phạm, cỡ bàn, hàng cổng", () => {
  const at = (brain: object, level: number) => createGame(cleanSpec({ ...base, brain, level })!, { w: 400, h: 760, seed: 4 });
  assert.ok(at({ t: "suy_luan", suspects: 4 }, 3).case!.suspects.length > at({ t: "suy_luan", suspects: 4 }, 2).case!.suspects.length);
  assert.ok(at({ t: "duong", size: 4, pick: 2 }, 4).board!.size > at({ t: "duong", size: 4, pick: 2 }, 2).board!.size);
  assert.ok(at({ t: "duong", size: 4, pick: 2 }, 3).board!.items.length > at({ t: "duong", size: 4, pick: 2 }, 2).board!.items.length);
  assert.ok(at({ t: "tinh", op: "cong", max: 40 }, 3).gates!.rows.length > at({ t: "tinh", op: "cong", max: 40 }, 2).gates!.rows.length);
});

test("mật mã và cân: mưu quyết định sân, đề bé tự ra phải hợp lệ", () => {
  const raw = (kind: string, brain: unknown, custom?: unknown) => cleanSpec({ title: "Thử", kind, hero: { name: "rùa", look: "rùa" }, things: [{ id: "a", name: "cá", good: true }], brain, custom })!;
  assert.deepEqual([raw("hung", { t: "mat_ma" }).kind, raw("chay", { t: "can" }).kind], ["mat_ma", "can"]);
  assert.deepEqual([raw("mat_ma", { t: "luat", rule: "chan_le", n: 2 }).brain.t, raw("cân", {}).kind], ["mat_ma", "can"]);
  assert.deepEqual(raw("mat_ma", {}, { t: "mat_ma", code: [1, 1, 5] }).custom, { t: "mat_ma", code: [1, 1, 5] });
  for (const code of [[1, 2], [1, 2, 6], [1, 2, 3, 4, 5], "123"]) assert.equal(raw("mat_ma", {}, { t: "mat_ma", code }).custom, undefined, JSON.stringify(code));
  assert.deepEqual(raw("can", {}, { t: "can", n: 6, odd: 5, heavy: false }).custom, { t: "can", n: 6, odd: 5, heavy: false });
  assert.equal(raw("can", {}, { t: "can", n: 6, odd: 6, heavy: true }).custom, undefined);
});

test("bé nhắc mật mã hay cái cân thì mã chọn đúng kiểu; 'mát', 'cần' thì không", () => {
  assert.deepEqual(brainFromText("làm trò phá két sắt của cướp biển"), { t: "mat_ma" });
  assert.deepEqual(brainFromText("trò đoán mật mã"), { t: "mat_ma" });
  assert.deepEqual(brainFromText("trò cái cân tìm vàng giả"), { t: "can" });
  for (const s of ["trời mát quá", "con cần một trò vui", "mèo ngồi cạnh cân bằng trên dây"]) assert.equal(brainFromText(s), null, s);
});
