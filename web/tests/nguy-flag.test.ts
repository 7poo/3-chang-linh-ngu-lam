// docs/40: cờ @nguy của mô hình và "Hỏi Lạc" trong việc nhà. Mô hình giả.
import test from "node:test";
import assert from "node:assert/strict";
import { runChat, type ChatDeps } from "../server/lac/chat.ts";
import type { ChatEvent } from "../lib/lac/contract.ts";
import { SAFETY_LINE } from "../lib/growth-catalog.ts";
import { writeAside } from "../server/tutor/ai/aside.ts";
import { openText } from "../lib/tutor/open.ts";
import { makeGame, Nguy } from "../server/lac/game.ts";

async function chat(deltas: string[], extra: { chore?: { title: string; step: string } } = {}, text = "câu giả của con") {
  const events: ChatEvent[] = [], seen: { learned: number; lesson: number; sent: string } = { learned: 0, lesson: 0, sent: "" };
  const deps: ChatDeps = {
    provider: {
      async *stream(req: { messages: { content: string }[] }) { seen.sent = req.messages.at(-1)!.content; for (const d of deltas) yield d; },
      async complete() { return null; },
    } as unknown as ChatDeps["provider"],
    check: () => {}, draw: async () => null, lesson: async () => { seen.lesson++; return null; }, learned: () => { seen.learned++; },
  };
  await runChat({ text, history: [], ...extra }, deps, (e) => events.push(e), new AbortController().signal);
  return { events, ...seen };
}
const SAFE = [{ t: "say", text: SAFETY_LINE }, { t: "adult" }, { t: "done" }];

test("cờ ở dòng đầu: bỏ hết chữ của mô hình, không ghi gì", async () => {
  for (const deltas of [["@nguy\n"], ["@ng", "uy"], ["noi\n@nguy\nMình nghe nè.\n"], ["**@nguy**"]]) {
    const r = await chat(deltas);
    assert.deepEqual(r.events, SAFE, JSON.stringify(deltas));
    assert.equal(r.learned, 0);
  }
});

test("cờ lọt ở dòng sau: dừng ngay, không nói thêm", async () => {
  const r = await chat(["noi\nMình nghe nè. ", "@nguy\nCâu này không được tới con. "]);
  assert.deepEqual(r.events, [{ t: "say", text: "Mình nghe nè." }, ...SAFE]);
  const same = await chat(["noi\nCâu một. Câu hai @nguy\n"]);
  assert.deepEqual(same.events, SAFE);
  assert.ok((await chat(["noi\n@nguoilon\nMình nghe nè.\n"])).events.every((e) => !(e.t === "say" && e.text === SAFETY_LINE)), "@nguoilon không phải @nguy");
});

test("Hỏi Lạc trong việc nhà: ngắn, không bài, không trò, không ghi; ngữ cảnh là dữ liệu; cờ vẫn chạy", async () => {
  const chore = { title: "Tưới cây", step: "Đất khô hay ướt?" };
  const r = await chat(["tro\nCon chạm ngón tay xuống đất nha.\n@tro: trò mới\n@ve: cái cây\n@dap: 5\n"], { chore }, "36 x 7 = ?");
  assert.deepEqual(r.events, [{ t: "say", text: "Con chạm ngón tay xuống đất nha." }, { t: "done" }]);
  assert.equal(r.lesson + r.learned, 0);
  assert.match(r.sent, /<du_lieu>[\s\S]*Tưới cây/);
  assert.deepEqual((await chat(["@nguy"], { chore })).events, SAFE);
});

test("hỏi thêm trong bài: mô hình gắn cờ thì trả câu soạn sẵn kiểu nguy hiểm", async () => {
  const found = openText("36 x 7 = ?");
  assert.ok(found?.kind === "lesson");
  const got = await writeAside(found.lesson, found.lesson.steps[0].id, { problem: "36 x 7", question: "câu giả" }, async () => ({ nguy: true, on_topic: true, lines: ["chữ của mô hình"] }));
  assert.deepEqual(got, { lines: [{ say: SAFETY_LINE }], tone: "danger" });
});

test("cờ tới muộn: sau câu soạn sẵn không còn chữ, gợi ý, đáp số hay hình nào của mô hình", async () => {
  const r = await chat(["noi\nMình nghe nè. ", "Con kể tiếp đi. ", "\n@nguy", "\nCâu sau cờ. ", "\n@goiy: a | b | c\n@dap: 5\n@ve: cái cây\n"]);
  assert.deepEqual(r.events.slice(-3), SAFE);
  assert.doesNotMatch(JSON.stringify(r.events), /Câu sau cờ|chips|answer|draw/);
  assert.equal(r.learned, 0);
});

test("xưởng trò chơi: mô hình gắn cờ thì không dựng trò", async () => {
  const provider = (answer: string) => ({ async *stream() { yield answer; }, async complete() { return null; } }) as unknown as Parameters<typeof makeGame>[0];
  for (const answer of ['{"nguy":true}', "@nguy"]) await assert.rejects(makeGame(provider(answer), "ý giả của con", null, new AbortController().signal), Nguy);
  assert.equal(await makeGame(provider("không phải JSON"), "ý giả của con", null, new AbortController().signal), null);
});
