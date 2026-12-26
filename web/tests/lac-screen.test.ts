// docs/38: phần thuần của màn Lạc.
import { test } from "node:test";
import assert from "node:assert/strict";
import { chat, parseLine, readEvents } from "../lib/lac/client.ts";
import { apply, chipsFor, GAME_CHIP, topicOf, history, momTasks, pickHints, HINTS, hintPool, reply, type Item, bindSave } from "../components/lac/logic.ts";
import { type Task } from "../lib/tasks.ts";
import type { ChatEvent } from "../lib/lac/contract.ts";

const stream = (chunks: Uint8Array[]) => new ReadableStream<Uint8Array>({ start(c) { chunks.forEach((x) => c.enqueue(x)); c.close(); } });
const all = async (g: AsyncGenerator<ChatEvent>) => { const out: ChatEvent[] = []; for await (const e of g) out.push(e); return out; };

test("NDJSON: cắt giữa dòng và giữa chữ có dấu vẫn đọc đúng; dòng hỏng bị bỏ", async () => {
  const bytes = new TextEncoder().encode('{"t":"say","text":"Mưa rơi."}\nrác\n{"t":"lạ"}\n{"t":"done"}');
  const events = await all(readEvents(stream([...bytes].map((b) => new Uint8Array([b])))));
  assert.deepEqual(events, [{ t: "say", text: "Mưa rơi." }, { t: "done" }]);
  assert.equal(parseLine(""), null);
});

test("chat: luôn kết thúc bằng done, kể cả khi máy chủ lỗi hoặc luồng đứt", async () => {
  const body = { text: "a", history: [] }, signal = new AbortController().signal;
  const cut = await all(chat(body, signal, undefined, async () => new Response('{"t":"say","text":"Một."}\n')));
  assert.deepEqual(cut.map((e) => e.t), ["say", "off", "done"]);
  let lost = 0;
  const gone = await all(chat(body, signal, (s) => { lost = s; }, async () => new Response("", { status: 401 })));
  assert.deepEqual([gone.map((e) => e.t), lost], [["off", "done"], 401]);
  const down = await all(chat(body, signal, undefined, async () => { throw new Error("mạng"); }));
  assert.deepEqual(down.map((e) => e.t), ["off", "done"]);
  const aborted = new AbortController();
  aborted.abort();
  assert.deepEqual(await all(chat(body, aborted.signal, undefined, async () => { throw new Error("hủy"); })), []);
});

test("sự kiện dựng lượt trả lời; chips tối đa 3", () => {
  const events: ChatEvent[] = [{ t: "say", text: " Một. " }, { t: "say", text: "Hai." }, { t: "answer", text: "7" }, { t: "chips", items: ["a", "", "b", "c", "d"] }, { t: "done" }];
  const r = events.reduce(apply, reply(1));
  assert.deepEqual([r.says, r.answer, r.chips, r.done], [["Một.", "Hai."], "7", ["a", "b", "c"], true]);
});

test("lịch sử: tối đa 12 lượt gần nhất, bỏ lượt không có lời", () => {
  const items: Item[] = [];
  for (let i = 0; i < 10; i++) items.push({ who: "con", id: i * 2, text: `hỏi ${i}` }, { ...reply(i * 2 + 1), says: [`đáp ${i}`] });
  items.push(reply(99), { who: "game", id: 100, idea: "mèo hứng cá" });
  const h = history(items);
  assert.equal(h.length, 12);
  assert.deepEqual(h.at(-2), { who: "lac", text: "đáp 9" });
  assert.match(h.at(-1)!.text, /mèo hứng cá/);
});

test("ba gợi ý, luôn có một ý dựng trò; chữ ngắn", () => {
  for (const r of [0, 0.3, 0.6, 0.999]) {
    const h = pickHints(() => r);
    assert.equal(h.length, 3);
    assert.ok("idea" in h[0]);
    assert.ok(h.every((x) => x.label.split(" ").length <= 9));
  }
});

test("hơn 12 gợi ý, không lặp lại của hai ngày trước", () => {
  assert.ok(HINTS.flat().length > 12);
  for (let day = 100; day < 110; day++) {
    const shown = (d: number) => new Set(HINTS.flatMap((g) => hintPool(g, d).map((h) => h.label)));
    for (const label of shown(day)) assert.ok(!shown(day - 1).has(label) && !shown(day - 2).has(label), label);
    for (const g of HINTS) assert.ok(hintPool(g, day).length >= 2);
  }
});

const task = (t: Partial<Task>): Task => ({ id: "t", title: "Gấp áo", kind: "hoc", status: "assigned", needsHelp: false, paused: false, steps: [{ id: "s1", label: "a", hint: "", done: false }, { id: "s2", label: "b", hint: "", done: false }], dueDate: "2026-12-25", version: 1, feedback: [], events: [], ...t });

test("việc mẹ giao: chỉ việc của ba mẹ, còn mở, tới hạn", () => {
  const list = [task({ id: "1" }), task({ id: "2", origin: "child" }), task({ id: "3", status: "child_reported_done" }), task({ id: "4", dueDate: "2026-12-26" }), task({ id: "5", status: "in_progress", dueDate: "2026-12-20" })];
  assert.deepEqual(momTasks(list, "2026-12-25").map((t) => t.id), ["5", "1"]);
});

test("chủ đề cho xưởng: lấy câu học gần nhất, bỏ chuyện buồn và riêng tư; chip dựng trò chỉ sau câu học", () => {
  const turn = (id: number, text: string, extra: Partial<ReturnType<typeof reply>> = {}): Item[] => [{ who: "con", id: id - 1, text }, { ...reply(id), says: ["Ừ."], done: true, chips: ["a", "b", "c"], ...extra }];
  const rain = turn(2, "Vì sao trời mưa?");
  assert.equal(topicOf(rain)?.text, "Vì sao trời mưa?");
  assert.deepEqual(chipsFor(rain), ["a", "b", GAME_CHIP]);
  for (const other of [turn(4, "Tớ cãi nhau với bạn, buồn lắm?"), turn(4, "số điện thoại của tớ là 0912 345 678, mấy giờ rồi?"), turn(4, "kể chuyện cười đi"), turn(4, "sao vậy?", { adult: true })]) {
    assert.deepEqual(chipsFor([...rain, ...other]), ["a", "b", "c"]);
    assert.equal(topicOf([...rain, ...other])?.text, "Vì sao trời mưa?");
  }
  assert.equal(topicOf(turn(2, "tớ buồn quá?")), null);
  assert.ok(topicOf(turn(2, "Vì sao " + "rất ".repeat(60)))!.text.length <= 120);
});

test("thẻ trò chơi đi theo đúng trò đã cất: trò mới, đổi trò, trò sinh trong xưởng, trò ở kệ", () => {
  const spec = (title: string) => ({ title }) as never;
  const write = (title: string, id?: string) => ({ id, spec: spec(title), sprites: {}, best: 0 });
  const titles = (items: Item[]) => items.map((x) => (x.who === "game" ? `${x.saved?.id}:${x.saved?.spec.title}` : x.who));
  const start: Item[] = [{ who: "game", id: 1, idea: "khủng long" }, { who: "game", id: 2, idea: "thám tử" }];
  let r = bindSave(start, 2, write("Thám Tử"), "b", 3);
  assert.deepEqual(titles(r.items), ["undefined:undefined", "b:Thám Tử"]);
  r = bindSave(r.items, 2, write("Thám Tử Đêm", "b"), "b", 4);
  assert.deepEqual(titles(r.items), ["undefined:undefined", "b:Thám Tử Đêm"]);
  // "Đố lại người nhà" trong xưởng: trò mới, thẻ mới.
  r = bindSave(r.items, r.bench, write("Đố ba mẹ"), "c", 5);
  assert.deepEqual(titles(r.items), ["undefined:undefined", "b:Thám Tử Đêm", "c:Đố ba mẹ"]);
  assert.equal(r.bench, 5);
  // Trò chơi ở kệ (không thẻ nào) không được gắn vào thẻ khác.
  assert.deepEqual(titles(bindSave(start, null, write("Kệ", "z"), "z", 6).items), titles(start));
  assert.deepEqual(titles(bindSave(start, 1, write("Kệ", "z"), "z", 6).items), titles(start));
});
