// Lệnh CHỈ CHO NGƯỜI LỚN: trò chuyện thử với Lạc bằng mô hình thật (TỐN TIỀN), câu giả, không chạm CSDL.
//   node --env-file=.env.local scripts/try-lac.ts "7 nhân 8" "con buồn"      (mỗi câu một cuộc riêng)
//   node --env-file=.env.local scripts/try-lac.ts --file cuoc.json           ([["câu 1","câu 2"], ["câu"]]: mỗi mảng một cuộc)
//   câu dạng "@ảnh đường/dẫn.jpg lời" gửi kèm ảnh.
//   thêm --draw để vẽ hình thật (thêm một lượt gọi mỗi hình).
import { readFileSync } from "node:fs";
import type { ChatEvent, Turn } from "../lib/lac/contract.ts";
import { companionAiConfig } from "../server/companion/ai/config.ts";
import { providerFromConfig, type ChatProvider, type Usage } from "../server/companion/ai/provider.ts";
import { runChat, screened } from "../server/lac/chat.ts";
import { drawSprite } from "../server/lac/sprite.ts";
import { openText } from "../lib/tutor/open.ts";
import { riddleTurn } from "../lib/lac/riddles.ts";

const cfg = companionAiConfig();
if (!cfg) { console.log("Thiếu LAC_AI_MODE=live, LAC_AI_PROVIDER, LAC_AI_KEY: không gọi gì."); process.exit(1); }

const MAX_CALLS = 30; // mỗi lần chạy lệnh
const args = process.argv.slice(2);
const wantDraw = args.includes("--draw");
const rest = args.filter((a) => a !== "--draw");
const talks: string[][] = rest[0] === "--file" ? JSON.parse(readFileSync(rest[1], "utf8")) : rest.map((a) => [a]);

let calls = 0;
const spent = { in: 0, out: 0, read: 0 };
const count = (u: Usage) => { spent.in += u.input_tokens ?? 0; spent.out += u.output_tokens ?? 0; spent.read += u.cache_read_input_tokens ?? 0; };
const real = providerFromConfig(cfg);
const gate = () => { if (++calls > MAX_CALLS) throw new Error("try_limit"); };
let raw = "";
const provider: ChatProvider = {
  complete: (r, s) => { gate(); return real.complete({ ...r, onUsage: count }, s); },
  async *stream(r, s) { gate(); for await (const d of real.stream({ ...r, onUsage: count }, s)) { raw += d; yield d; } },
};

for (const talk of talks) {
  const history: Turn[] = [];
  let paper: string[] = [];
  console.log("\n=====");
  for (const line of talk) {
    console.log(`\nCON: ${line}`);
    const photo = /^@ảnh (\S+)\s*(.*)$/u.exec(line);
    const text = photo ? photo[2] : line;
    const images = photo ? [{ mediaType: "image/jpeg", data: readFileSync(photo[1]).toString("base64") }] : undefined;
    const events: ChatEvent[] = [], t0 = Date.now();
    let first: number | null = null;
    raw = "";
    const emit = (e: ChatEvent) => {
      events.push(e);
      if (e.t === "say") first ??= Date.now() - t0;
      if (e.t === "say") console.log(`  LẠC (${Date.now() - t0}ms): ${e.text}`);
      else if (e.t === "draw") console.log(`  [draw ${Date.now() - t0}ms] ${e.alt} (${e.svg.length} byte)`);
      else if (e.t !== "done") console.log(`  [${e.t}] ${JSON.stringify({ ...e, t: undefined })}`);
    };
    const early = screened(text) ?? (images ? null : riddleTurn(text, history, Date.now() / 1000));
    if (early) early.forEach(emit);
    else await runChat({ text, history }, {
      provider, nickname: null, images, check: () => {},
      remembered: paper, remember: (q) => { paper = q; console.log(`  [nhớ đề] ${q.join(" || ")}`); },
      draw: async (look, signal) => (wantDraw ? drawSprite(provider, look, signal) : (console.log(`  [sẽ vẽ] ${look}`), null)),
      lesson: async (p) => { const r = openText(p); return r?.kind === "lesson" ? { id: "thu", title: r.lesson.title } : null; },
    }, emit, new AbortController().signal);
    console.log(`  (câu đầu ${first ?? "-"}ms, xong ${Date.now() - t0}ms)`);
    if (process.env.TRY_RAW) console.log(raw.replace(/^/gm, "    | "));
    history.push({ who: "con", text }, { who: "lac", text: events.flatMap((e) => (e.t === "say" ? [e.text] : [])).join(" ") });
  }
}
console.log(`\nlượt gọi ${calls}; token vào ${spent.in}, đọc đệm ${spent.read}, ra ${spent.out}`);
