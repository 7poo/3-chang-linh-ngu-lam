// Lệnh CHỈ CHO NGƯỜI LỚN: thử chất lượng AI giảng bài trước khi cho bé dùng. Gọi mô hình thật, TỐN TIỀN. Không chạm vào CSDL.
//   node scripts/try-tutor-ai.ts "câu hỏi"
//   node scripts/try-tutor-ai.ts --all --yes      (cả bộ scripts/tutor-questions.json)
import { readFileSync } from "node:fs";
import { companionAiConfig } from "../server/companion/ai/config.ts";
import { providerFromConfig, type Usage } from "../server/companion/ai/provider.ts";
import { CANNOT, timed, writeLesson, type Call, type Written } from "../server/tutor/ai/pipeline.ts";
import { scrub } from "../server/tutor/ai/text.ts";
import { checkLesson, values } from "../lib/tutor/check.ts";
import { openText } from "../lib/tutor/open.ts";
import { eq, parseQ } from "../lib/tutor/num.ts";

const cfg = companionAiConfig();
if (!cfg) {
  console.log(`Chưa có khóa nên không gọi gì. Đặt trong shell của bạn (đừng ghi vào repo):
  LAC_AI_MODE=live
  LAC_AI_PROVIDER=anthropic | deepseek
  LAC_AI_KEY=<khóa API của nhà cung cấp đó>
  LAC_AI_MODEL=<tùy chọn; mặc định claude-opus-5-6 hoặc deepseek-flash>
Chỉ dùng câu hỏi giả, không có thông tin thật của trẻ.`);
  process.exit(1);
}

/** USD mỗi triệu token: vào, ra, ghi đệm, đọc đệm. Theo bảng giá lúc viết; kiểm lại trước khi dựa vào. */
// DeepSeek: giờ cao điểm (01-04 và 06-10 UTC, thứ Hai đến thứ Sáu) giá gấp đôi.
const utc = new Date(), h = utc.getUTCHours();
const peak = utc.getUTCDay() % 6 !== 0 && ((h >= 1 && h < 4) || (h >= 6 && h < 10)) ? 2 : 1;
const PRICE: Record<string, [number, number, number, number]> = { "claude-opus-5-6": [4, 20, 5, 0.2], "claude-sonnet-5-6": [2, 10, 2.5, 0.1], "deepseek-flash": [0.15 * peak, 0.6 * peak, 0, 0.003 * peak] };
const spent = { in: 0, out: 0, write: 0, read: 0 };
const count = (u: Usage) => { spent.in += u.input_tokens ?? 0; spent.out += u.output_tokens ?? 0; spent.write += u.cache_creation_input_tokens ?? 0; spent.read += u.cache_read_input_tokens ?? 0; };
const cost = () => {
  const p = PRICE[cfg.model];
  return p ? `~${((spent.in * p[0] + spent.out * p[1] + spent.write * p[2] + spent.read * p[3]) / 1e6).toFixed(4)} USD` : "không có giá cho model này";
};
const tokens = () => `token vào ${spent.in}, ra ${spent.out}, ghi đệm ${spent.write}, đọc đệm ${spent.read}; ${cost()}`;

const provider = providerFromConfig(cfg);
const call: Call = (req, ms) => timed(provider, { ...req, onUsage: count }, ms);

async function one(question: string): Promise<{ made: Written; seconds: number; fails: string[][] }> {
  const fails: string[][] = [], began = Date.now();
  const made = await writeLesson(question, scrub(question), call, (e) => fails.push(e));
  return { made, seconds: (Date.now() - began) / 1000, fails };
}

const args = process.argv.slice(2);
if (args.includes("--all")) {
  type Item = { grade: number; subject: string; q: string; answers?: string[] };
  const items = JSON.parse(readFileSync(new URL("tutor-questions.json", import.meta.url), "utf8")) as Item[];
  if (!args.includes("--yes")) {
    console.log(`Sẽ gọi mô hình ${cfg.model} cho ${items.length} câu (mỗi câu 2 đến 4 lượt). Lệnh này tốn tiền. Chạy lại với: --all --yes`);
    process.exit(1);
  }
  const stat = new Map<string, { n: number; lesson: number; numeric: number; right: number }>();
  for (const [i, item] of items.entries()) {
    const { made, seconds } = await one(item.q);
    const s = stat.get(item.subject) ?? { n: 0, lesson: 0, numeric: 0, right: 0 };
    stat.set(item.subject, s);
    s.n++;
    const lesson = "lesson" in made ? made.lesson : null;
    let note = lesson ? "có bài" : "cannot" in made ? `từ chối (${made.cannot})` : `bỏ: ${"errors" in made ? made.errors[0] : ""}`;
    if (lesson) s.lesson++;
    if (item.answers) {
      s.numeric++;
      const vals = lesson ? values(lesson) : new Map();
      const asked = lesson?.steps.flatMap((st) => (st.ask?.kind === "number" ? [vals.get(st.ask.answer)!] : [])) ?? [];
      const right = item.answers.every((a) => asked.some((v) => eq(v, parseQ(a)!)));
      if (right) s.right++;
      if (lesson) note += right ? ", đúng đáp số" : `, SAI đáp số (cần ${item.answers.join(" và ")})`;
    }
    console.log(`${i + 1}. [lớp ${item.grade} ${item.subject}] ${seconds.toFixed(1)}s ${note}${openText(item.q) ? " (máy đã làm được câu này không cần AI)" : ""}`);
  }
  console.log("\nMôn: có bài / tổng; đáp số đúng / câu có đáp số");
  for (const [subject, s] of stat) console.log(`  ${subject}: ${s.lesson}/${s.n}${s.numeric ? `; ${s.right}/${s.numeric}` : ""}`);
  console.log(tokens());
} else {
  const question = args.join(" ").trim();
  if (!question) { console.log('Cách dùng: node scripts/try-tutor-ai.ts "câu hỏi" (hoặc --all --yes)'); process.exit(1); }
  if (openText(question)) console.log("Lưu ý: trong app, câu này được bộ giải/bài soạn sẵn hoặc bộ lọc trả lời trước, không tới AI.");
  const { made, seconds, fails } = await one(question);
  fails.forEach((e, i) => console.log(`Lần trượt ${i + 1}:\n  - ${e.join("\n  - ")}`));
  if ("lesson" in made && made.lesson) {
    console.log(JSON.stringify(made.lesson, null, 2));
    const bad = checkLesson(made.lesson);
    console.log(`checkLesson: ${bad.length ? bad.join("; ") : "đạt"}`);
  } else console.log("cannot" in made ? `Từ chối: ${CANNOT[made.cannot]}` : "Không có bài dùng được.");
  console.log(`${seconds.toFixed(1)}s; ${tokens()}`);
}
