// docs/38: một lượt trò chuyện của màn Lạc. Một lượt gọi trả dần; mã quyết định câu nào được tới bé và đáp số nào đáng tin.
// Không biết gì về DB (route đưa vào qua `deps`). Không log chữ của bé hay của mô hình.
import type { ChatEvent, Chore, Turn } from "../../lib/lac/contract.ts";
import { guardInput, PRIVATE_LINE } from "../../lib/companion/guard.ts";
import { syllables } from "../../lib/companion/check.ts";
import { openText, screen } from "../../lib/tutor/open.ts";
import { SAFETY_LINE } from "../../lib/growth-catalog.ts";
import { values } from "../../lib/tutor/check.ts";
import { calc, eq, fmt, q, type Q } from "../../lib/tutor/num.ts";
import type { Lesson } from "../../lib/tutor/contract.ts";
import { dataBlock } from "../companion/ai/agents.ts";
import type { ChatProvider, ChatRequest } from "../companion/ai/provider.ts";
import { looksLikeMaths } from "../tutor/ai/gate.ts";
import { SOLVE_SYSTEM } from "../tutor/ai/prompt.ts";
import { SOLVE_SCHEMA } from "../tutor/ai/schema.ts";
import { digitNumbers, numbersIn, scrub, unsafeText } from "../tutor/ai/text.ts";
import { DANGER_FLAG, gateSay, reader, tidy, type Kind, type Piece } from "./filter.ts";
import { CHAT_SYSTEM } from "./prompt.ts";
import { checkSums, findAsked } from "./sums.ts";
import { answerOf, explain, tell } from "../../lib/tutor/tell.ts";
import { earlierSum, followUp } from "./follow.ts";
import { answerFits } from "./answer.ts";
import { knownFacts } from "../../lib/lac/knowledge.ts";
import { feelingTurn, isolatedTurn, serious, ADULT_LINE } from "./care.ts";
import { fold, words } from "../../lib/lac/words.ts";

export const HISTORY_MAX = 12;
export const limits = { stream: 25_000, solve: 6_000, again: 4_000, draw: 16_000 };
/** Trần tiếng cho mỗi loại: câu làm vượt trần vẫn được nói trọn, sau đó thì thôi. */
const SPOKEN: Record<Kind, number> = { noi: 60, bai: 110, ke: 90, tro: 0 };
export const MAKE_LINE = "Được, mình làm liền nè.";

export const UNSURE_LINE = "Riêng kết quả thì mình chưa chắc, nên mình không nói bừa. Con tính theo cách đó rồi hỏi thầy cô hoặc ba mẹ soát giúp nha.";
export const HIDE_LINE = "Phép cuối con tự tính nha.";
/** Bé đòi đáp án thì mới được nghe số cuối; "đừng nói đáp án" thì không phải đòi. */
export function wantsAnswer(text: string): boolean {
  const t = fold(words(text));
  return !/\b(?:dung|khong can|chua) (?:noi|cho)\b/.test(t)
    && /\b(?:cho|noi|chi)(?: (?:con|minh|em))?(?: biet)?(?: luon)? (?:dap an|dap so|ket qua)\b|\b(?:dap an|dap so|ket qua)(?: luon| di\b| la (?:gi|may|bao nhieu))|\b(?:noi|cho|giai) luon\b/.test(t);
}
export const ANSWER_ONLY = "Đáp số mình để ở nút này, con chạm là thấy.";
export const NO_SPEECH_MATHS = "Bài này mình tính chưa chắc nên chưa nói bừa. Con bắt đầu bằng cách chép ra đề cho biết gì, hỏi gì, rồi mình cùng làm từng phép.";
export const EMPTY_LINE = "Chuyện này mình không nói được. Con hỏi ba mẹ nhé, còn mình với con sang chuyện khác.";
export const OFF = {
  no_ai: "Lạc đang ngủ gật, chưa trò chuyện được. Con chơi mấy trò có sẵn trước nha.",
  consent: "Ba mẹ chưa bật cho Lạc trò chuyện. Con nhờ ba mẹ bật giúp nha.",
  photo: "Ba mẹ chưa bật cho Lạc xem ảnh. Con gõ chữ cho mình nha.",
  quota: "Hôm nay mình nói hết hơi rồi. Mai con quay lại nha.",
  busy: "Mình đang nói dở câu trước. Đợi mình một xíu nha.",
  error: "Úi, mình bị đứt dây giữa chừng. Con hỏi lại giúp mình nha.",
  image: "Mình không mở được ảnh đó. Con chụp lại giúp mình nha.",
} as const;

/** Chạy trước mọi thứ, kể cả khi AI tắt. null: câu được đi tiếp. */
export function screened(text: string): ChatEvent[] | null {
  const verdict = screen(text);
  if (verdict === "danger") return [{ t: "say", text: SAFETY_LINE }, { t: "adult" }, { t: "done" }];
  if (verdict === "private") return [{ t: "say", text: PRIVATE_LINE }, { t: "done" }];
  return null;
}

/** Lịch sử gửi đi: đã che, bỏ lượt nguy hiểm hay riêng tư (kèm câu Lạc đáp nó), vai xen kẽ, bắt đầu từ bé. */
export function messagesFor(history: Turn[], last: string, nickname?: string | null): ChatRequest["messages"] {
  const out: ChatRequest["messages"] = [];
  let skip = false;
  const push = (role: "user" | "assistant", content: string) => {
    const prev = out.at(-1);
    if (prev?.role === role) prev.content += `\n${content}`;
    else out.push({ role, content });
  };
  for (const t of history.slice(-HISTORY_MAX)) {
    const text = t.text.trim();
    if (!text) continue;
    if (t.who === "con") {
      skip = guardInput(text) !== "ok" || screen(text) !== "ok";
      if (!skip) push("user", clean(scrub(text, nickname)));
    } else if (!skip) push("assistant", scrub(text, nickname));
  }
  while (out[0]?.role === "assistant") out.shift();
  push("user", last);
  return out;
}
/** Bé không giả được khối của mã hay dòng điều khiển. */
const clean = (s: string): string => s.replace(/\[\s*(MÁY TÍNH|NHẮC|KIẾN THỨC)/giu, "($1").replace(/^\s*@/gm, "");

/** Đáp số cuối của bài do bộ giải viết: số được hỏi ở bước hỏi số cuối cùng. */
function solvedBy(lesson: Lesson): { context: string; answer: string; all: Q[] } | null {
  if (lesson.source !== "solver" || lesson.subject !== "toan") return null;
  const vals = values(lesson), num = new Map(lesson.nums.map((n) => [n.id, n]));
  const show = (id: string) => { const v = vals.get(id), n = num.get(id); return v ? fmt(v, n?.as) : "?"; };
  const id = lesson.steps.flatMap((s) => (s.ask?.kind === "number" ? [s.ask.answer] : [])).at(-1);
  if (!id || !vals.get(id)) return null;
  const unit = num.get(id)?.unit;
  const answer = show(id) + (unit ? (unit === "%" || unit === "°" ? unit : ` ${unit}`) : "");
  const fill = (t: string) => t.replace(/\{([^{}]*)\}/g, (_, x: string) => show(x.replace(/\.u$/, "")));
  const steps = lesson.steps.flatMap((s) => (s.ask?.kind === "number" ? [`${s.title}: ${fill(s.ask.hints[1] ?? s.say)} (ra ${show(s.ask.answer)})`] : []));
  return { context: [`Dạng bài: ${lesson.title}.`, ...steps.slice(-4), `Đáp số: ${answer}`].join("\n"), answer, all: [...vals.values()] };
}

/** Nhắc định dạng ở cuối lượt: lịch sử chỉ còn lời, mô hình hay bắt chước mà bỏ mất các dòng máy cần. */
/** Lạc là rồng ĐỎ. Lời tả nhắc tới Lạc thì mã đặt đúng màu lên đầu (người vẽ cắt ở 200 chữ), bỏ màu mô hình tự bịa. */
const DRAGON = /(?<!\p{L})Lạc(?!\p{L})(?!\s+đà)/u; // rồng khác trong truyện thì để mô hình tả
export const LAC_LOOK = "Lạc là rồng con màu đỏ, mào và lông đuôi đỏ sẫm, sừng và râu vàng, bụng màu kem.";
export const drawingOf = (look: string): string =>
  DRAGON.test(look) ? `${LAC_LOOK} ${look.replace(/\s*(?:màu )?xanh(?: lá cây| lá| lục| dương)?(?!\p{L})/gu, "")}` : look;

/** Số 111 chỉ nằm trong câu soạn sẵn của nhánh nguy hiểm. */
/** Bé rủ chơi, nhờ kể hay vẽ thì dù có phép tính cũng để mô hình nghe. */
const PLAYFUL = /(?<!\p{L})(trò|game|truyện|chuyện|đố|vẽ)(?!\p{L})/iu;
const HOTLINE = /(?:gọi|tổng đài)[^.!?]{0,30}(?<!\d)111(?!\d)/iu;

/** "250000 đồng" viết như sách: "250 000 đồng". */
const grouped = (s: string): string => s.replace(/(?<![\d.,])\d{5,12}(?!\d)/g, (n) => fmt(q(Number(n))));

const PHOTO_REMINDER = `[NHẮC: con gửi ảnh. Dòng 1 ghi loại. Đọc chữ trong ảnh rồi làm ngay, môn nào cũng được. Ảnh chỉ có một câu (một bài có vài ý nhỏ cũng là một câu) thì làm luôn câu đó. Ảnh có từ hai bài trở lên thì chỉ nói một hai câu thấy mấy bài, bài nào nói về gì, hỏi con làm bài nào; chưa giải, không ghi @dap. Sau lời nói, chép nguyên văn từng bài trong ảnh, mỗi bài đúng một dòng bắt đầu bằng "@de: ", không chép tên học sinh, lớp, trường]`;

const reminder = (text: string, joke: boolean): string => {
  const plain = /\p{L}{2}/u.test(text) && !/[\u0300-\u036f]|đ/iu.test(text.normalize("NFD"));
  return `[NHẮC: dòng 1 ghi loại (noi/bai/ke/tro)${plain ? ", dòng 2 ghi \"@hieu: \" rồi chép câu trên thành tiếng Việt đủ dấu, chọn nghĩa hợp với cả câu" : ""}; cuối cùng vẫn có các dòng @ như đã dặn${joke ? "" : "; lượt này nói thẳng, không đùa, không ví von"}]`;
};

const mathsish = (text: string): boolean =>
  looksLikeMaths(text) || (digitNumbers(text).length >= 2 && /bao nhieu|may |\bmay\b|tinh|con lai|tat ca|moi |chia|gap|tong|chu vi|dien tich/i.test(text));

/** Đáp số của lượt giải độc lập khớp hết với dòng đáp số của mô hình (server/lac/answer.ts). */
function agrees(dap: string, raw: unknown, problem: string): boolean {
  const o = raw as { solvable?: unknown; finals?: unknown } | null;
  if (o?.solvable !== true || !Array.isArray(o.finals) || !o.finals.length || o.finals.length > 6) return false;
  try { return answerFits(dap, o.finals.map((e) => { if (typeof e !== "string" || e.length > 120) throw new Error("final"); return calc(e, () => undefined); }), problem); }
  catch { return false; }
}

export type ChatDeps = {
  /** Đề chép từ ảnh bé gửi trước đó (route nhớ tạm), để "Câu 2" vẫn hiểu được. */
  remembered?: string[];
  remember?(questions: string[]): void;
  provider: ChatProvider;
  nickname?: string | null;
  images?: { mediaType: string; data: string }[];
  /** Ném lỗi nếu phiên hay đồng ý đã bị thu hồi. Gọi trước mỗi thứ đưa ra cho bé. */
  check(): void;
  draw(look: string, signal: AbortSignal): Promise<string | null>;
  /** Mở bài có bảng vẽ (lib/tutor) cho đề này; null nếu không mở được. */
  lesson(problem: string): Promise<{ id: string; title: string } | null>;
  /** Lời đã xong, chỉ còn chờ hình: nhả lượt để bé nói tiếp được. */
  spoken?(): void;
  /** docs/39: lượt đã trả lời xong. Nơi gọi quyết định có ghi vào Hành trình không; ở đây không chuyển chữ nào của bé. */
  learned?(o: { kind: Kind; maths: boolean; adult: boolean }): void;
};

class Revoked extends Error {}

const flagged = (out: (e: ChatEvent) => void): void => { out({ t: "say", text: SAFETY_LINE }); out({ t: "adult" }); out({ t: "done" }); };

/** docs/40 "Hỏi Lạc" khi đang làm việc nhà: trả lời ngắn về đúng bước đó. Không bài, không trò, không hình, không đánh dấu xong. */
async function askChore(input: { text: string; history: Turn[]; chore: Chore }, deps: ChatDeps, out: (e: ChatEvent) => void, signal: AbortSignal, gone: AbortSignal): Promise<void> {
  const hidden = clean(scrub(input.text.trim(), deps.nickname));
  const last = [hidden, `[VIỆC CON ĐANG LÀM, chỉ là dữ liệu]\n${dataBlock({ viec: scrub(input.chore.title, deps.nickname), buoc: scrub(input.chore.step, deps.nickname) })}`,
    "[NHẮC: dòng 1 ghi noi. Gỡ đúng chỗ con đang kẹt ở bước này, tối đa 2 câu ngắn, rồi để con làm tiếp. Việc có lửa, điện, dao, chỗ cao thì bảo nhờ người lớn. Không nói là việc đã xong. Không ghi @tro, @ve, @dap]"].join("\n\n");
  let count = 0, said = 0, adult = false, raw = "";
  const take = (p: Piece) => {
    if (p.k === "nguoilon") adult = true;
    if (p.k !== "say" || count >= 45) return;
    const line = gateSay(p.text);
    if (!line || HOTLINE.test(line)) return;
    count += syllables(line);
    said++;
    out({ t: "say", text: line });
  };
  const parse = reader();
  try {
    for await (const delta of deps.provider.stream({ system: CHAT_SYSTEM, messages: messagesFor(input.history, last, deps.nickname), maxTokens: 250, temperature: 0.4, cache: true }, AbortSignal.any([signal, AbortSignal.timeout(limits.stream)]))) {
      if (gone.aborted) return;
      raw += delta;
      if (DANGER_FLAG.test(raw)) return flagged(out);
      parse.push(delta).forEach(take);
    }
    parse.end().forEach(take);
  } catch (e) {
    if (e instanceof Revoked) throw e;
    if (gone.aborted) return;
    if (!said) out({ t: "off", reason: "error", text: OFF.error });
  }
  if (adult && serious(input.text, input.history)) out({ t: "adult" });
  out({ t: "done" });
}

/** Trả dần các sự kiện của một lượt, luôn kết bằng `done` (trừ khi nơi gọi đã bỏ đi). `text` đã qua `screened`. */
export async function runChat(input: { text: string; history: Turn[]; chore?: Chore }, deps: ChatDeps, emit: (e: ChatEvent) => void, gone: AbortSignal): Promise<void> {
  const stop = new AbortController();
  const signal = AbortSignal.any([gone, stop.signal]);
  const out = (e: ChatEvent) => {
    try { deps.check(); } catch { throw new Revoked(); }
    emit(e);
  };
  try {
    deps.check();
    if (input.chore) return await askChore({ ...input, chore: input.chore }, deps, out, signal, gone);
    const text = input.text.trim(), hidden = clean(scrub(text, deps.nickname));
    const images = deps.images;
    // Bé chọn một câu trong tờ đề đã chụp: phân tích đúng câu đó.
    const paper = !images && input.history.length ? (deps.remembered ?? []) : [];
    const pick = /(?<!\p{L})(?:câu|bài|cau|bai)\s*(?:số\s*|so\s*)?([1-9])(?!\d)/iu.exec(text);
    // Nhãn "Bài 1." không phải số của đề.
    const chosen = pick ? paper[Number(pick[1]) - 1]?.replace(/^\s*(?:bài|câu)\s*\d+\s*[.:)]\s*/iu, "") : undefined;
    const work = chosen ?? text;
    const asked = images ? null : findAsked(work);
    // Câu nói miệng ("bay nhan tam") thì bộ giải đọc bản đã đổi thành phép tính.
    const direct = images || !work ? null : openText(work);
    const found = direct ?? (asked ? openText(asked.expr) : null);
    const lesson = found?.kind === "lesson" ? found.lesson : null;
    const problem = direct ? work : (asked?.expr ?? work);
    const solved = lesson ? solvedBy(lesson) : null;
    const known = solved?.answer ?? asked?.answer ?? null;
    // Đùa nhiều nhất một lượt trong ba: mã đếm, không để mô hình tự nhớ.
    const joke = input.history.filter((t) => t.who === "lac").length % 3 === 0;
    const facts = images || known ? null : knownFacts(text);
    const alone = isolatedTurn(text, input.history);
    // Chuyện buồn, giận, sợ: hình con vật mếu máo chỉ vô duyên, chỉ nghe và nói.
    const tender = feelingTurn(text, input.history);
    const context = solved?.context ?? (asked ? `${asked.expr} = ${asked.answer}${asked.small ? " (phép tính nhỏ: nói luôn kết quả)" : ""}` : "");

    // Bé có đòi đáp án không; phép tính nhỏ thì nói luôn.
    const wants = wantsAnswer(text) || !!asked?.small || (!!asked && /\bbang (?:may|bao nhieu)\b/.test(fold(words(text))));
    // docs/39: bài máy giải được thì lời trong bong bóng do mã dựng từ chính các bước, không gọi mô hình (mô hình từng dạy sai "trừ có mượn").
    if (solved && lesson && !images && !asked?.small && !tender && !alone && !PLAYFUL.test(text)) {
      const told = tell(lesson);
      const answer = answerOf(lesson) ?? solved.answer;
      for (const text of wants ? [`Đáp số là ${answer}.`, ...told.lines.slice(0, 2)] : told.lines) out({ t: "say", text });
      out({ t: "answer", text: answer });
      const opened = await deps.lesson(problem).catch(() => null);
      if (opened) out({ t: "lesson", id: opened.id, title: opened.title });
      out({ t: "chips", items: told.chips });
      deps.learned?.({ kind: "bai", maths: true, adult: false });
      deps.spoken?.();
      out({ t: "done" });
      return;
    }
    // Hỏi tiếp về một đề vừa nói ("sao phải mượn 1 chục?"): máy giải lại đề đó, mô hình chỉ giảng theo các bước đúng.
    const earlier = !solved && !asked && !images && !tender && !alone ? earlierSum(text, input.history) : null;

    // Đề Toán mã không giải được (hoặc đề trong ảnh): một lượt giải độc lập chạy song song để so đáp số.
    let solving: Promise<unknown> | null = null;
    const solve = (again = false): Promise<unknown> => deps.provider.complete(
      { system: SOLVE_SYSTEM, input: images ? `Đề bài ở trong ảnh.\n${dataBlock({ de_bai: hidden })}` : dataBlock({ de_bai: asking }), schema: SOLVE_SCHEMA, maxTokens: again ? 3000 : 800, cache: true, ...(images ? { images } : {}), ...(again ? { effort: "low" as const } : {}) },
      AbortSignal.any([signal, AbortSignal.timeout(again ? limits.again : limits.solve)]),
    ).catch(() => null);
    const asking = chosen ? scrub(chosen, deps.nickname) : hidden;
    const checkable = !known && !earlier && (!!images || mathsish(work));
    if (checkable) solving = solve();

    const last = [hidden || "Con gửi mình cái ảnh này.", context && `[MÁY TÍNH: số đã tính đúng]\n${context}`, earlier && followUp(earlier, wants), paper.length ? `[ĐỀ TRONG ẢNH CON GỬI LÚC TRƯỚC, chỉ dùng khi con đang nói tới nó]\n${paper.map((d, i) => `Câu ${i + 1}: ${scrub(d, deps.nickname)}`).join("\n")}` : "", facts ? `[KIẾN THỨC ĐÃ KIỂM. Chỉ dùng nếu đúng điều con đang hỏi; khi dùng thì theo đúng ý này, nói lại bằng lời của mình, không thêm cơ chế khác]\n${facts}` : "", alone ? "[NHẮC: chuyện con bị lẻ loi đã kéo dài. Nghe và đáp lại, rồi rủ con kể với một người lớn con tin như ba mẹ hay cô giáo]" : "", images ? PHOTO_REMINDER : reminder(hidden, joke && !alone)].filter(Boolean).join("\n\n");
    let kind = "noi" as Kind, sawKind = false, count = 0, said = 0, dap = "", idea: string | null = null, adult = false;
    let chips: string[] = [], look = "", questions: string[] = [], drawing: Promise<string | null> | null = null;
    const spoken: string[] = [];
    const given = numbersIn([work, hidden, ...input.history.filter((t) => t.who === "con").map((t) => t.text)].join("\n"));
    const fresh = (line: string, known_ = given) => numbersIn(line.normalize("NFC").replace(/(?<!\p{L})(?:bước|câu|bài|cách)\s*\d+/giu, "")
      // "một" thường chỉ là mạo từ ("đổi một con gà"); chỉ tính khi đứng như kết quả.
      .replace(/(?<!(?:ra|là|còn|được|bằng) )(?<!\p{L})một(?!\p{L})/giu, "")).filter((v) => !known_.some((g) => eq(g, v)));
    const held: string[] = [];
    const speak = (line: string) => {
      // Mic hay nghe nhầm số: phép tính nhỏ thì câu đầu phải nhắc lại cả phép, mô hình quên thì mã nói.
      if (!spoken.length && asked?.small && numbersIn(asked.expr).some((v) => !numbersIn(line).some((h) => eq(h, v)))) {
        const recap = `${asked.expr} = ${asked.answer}.`;
        spoken.push(recap); out({ t: "say", text: recap });
      }
      spoken.push(line); out({ t: "say", text: line });
    };

    const startDraw = (what: string) => {
      if (tender || drawing || !what || unsafeText(what)) return;
      look = what;
      drawing = deps.draw(drawingOf(what), AbortSignal.any([gone, AbortSignal.timeout(limits.draw)])).catch(() => null);
    };
    const take = (p: Piece) => {
      if (p.k === "kind") { kind = p.kind; sawKind = true; }
      else if (p.k === "say") {
        // Trò chơi: lời nhận việc là câu soạn sẵn, mô hình hay tự chia vai sai.
        if (kind === "tro" || count >= SPOKEN[kind]) return;
        // Đang giảng tiếp đề cũ: phép tính nào sai thì bỏ cả câu, và đáp số cuối không tự lọt ra.
        if (earlier && (checkSums(p.text) !== p.text.normalize("NFC") || earlier.wrongRow(p.text) || (!wants && earlier.leaks(p.text)))) return;
        const line = gateSay(p.text);
        if (!line || HOTLINE.test(line)) return;
        count += syllables(line);
        said++;
        // Đề đố bằng lời mà mô hình xếp là trò chuyện cũng vẫn là bài tập.
        const homework = kind === "bai" || !!images || ((checkable || (!!solved && !asked)) && kind !== "ke" && numbersIn(work).length >= 2);
        if (!wants && homework && (held.length || fresh(line).length)) held.push(line);
        else speak(line);
      } else if (p.k === "de") { if (images && p.value && questions.length < 6) questions.push(p.value.slice(0, 600)); }
      else if (p.k === "hieu") return; // chỉ để mô hình tự đọc lại câu không dấu
      else if (p.k === "dap") dap = tidy(p.value);
      else if (p.k === "goiy") {
        if (p.value) chips = p.value.split("|").map((c) => tidy(c).replace(/^["“]|["”]$/g, "")).filter((c) => c && c.length <= 60 && !unsafeText(c) && !/[{}<>]/.test(c)).slice(0, 3);
      } else if (p.k === "ve") startDraw(tidy(p.value).slice(0, 160));
      else if (p.k === "tro") idea = tidy(p.value).slice(0, 200);
      else adult = true;
    };

    let failed = false, raw = "";
    const parse = reader();
    try {
      const stream = deps.provider.stream(
        { system: CHAT_SYSTEM, messages: messagesFor(input.history, last, deps.nickname), maxTokens: images ? 1200 : 500, temperature: 0.6, cache: true, ...(images ? { images } : {}) },
        AbortSignal.any([signal, AbortSignal.timeout(limits.stream)]),
      );
      for await (const delta of stream) {
        if (gone.aborted) return;
        raw += delta;
        // docs/40: cờ nguy ở bất cứ dòng nào: bỏ hết phần còn lại, hiện câu soạn sẵn, mở "Tìm người lớn". Không ghi, không báo ai.
        if (DANGER_FLAG.test(raw)) return flagged(out);
        parse.push(delta).forEach(take);
        // Trò chơi: có ý rồi thì chuyển sang xưởng ngay, không chờ nói thêm.
        if (idea !== null) break;
      }
      parse.end().forEach(take);
    } catch (e) {
      if (e instanceof Revoked) throw e;
      if (gone.aborted) return;
      // Chạm trần chữ thì phần đã nói vẫn dùng được; lỗi khác thì nói thật là đứt.
      if (e instanceof Error && e.cause === "length") parse.end().forEach(take);
      else failed = true;
    }

    if (failed && !(kind === "tro" && sawKind)) {
      out({ t: "off", reason: "error", text: OFF.error });
      out({ t: "done" });
      return;
    }
    if (kind === "tro") {
      // Lời của chính bé là ý tốt nhất; chỉ câu cụt ("ừ làm đi") mới cần ý mô hình gộp từ lượt trước.
      const own = syllables(hidden) >= 5 || !idea || !!unsafeText(idea);
      out({ t: "say", text: MAKE_LINE });
      out({ t: "make", idea: (own ? hidden : idea!).slice(0, 200) });
      out({ t: "done" });
      return;
    }

    // Ảnh: nhớ đề cho lượt sau; nhiều bài thì ba gợi ý là chọn bài.
    if (images && questions.length) {
      deps.remember?.(questions);
      if (questions.length > 1) { chips = questions.slice(0, 3).map((_, i) => `Câu ${i + 1}`); dap = ""; }
    }

    if (held.length) {
      const secret = [...numbersIn(known ?? ""), ...numbersIn(dap)];
      if (!known && !dap) {
        const o = (await solving) as { finals?: unknown } | null | undefined;
        for (const e of Array.isArray(o?.finals) ? o.finals : []) { try { secret.push(calc(String(e).slice(0, 120), () => undefined)); } catch { /* không tính được thì thôi */ } }
      }
      const inPaper = [...given, ...numbersIn(questions.join("\n"))];
      let hid = false;
      for (const line of held) {
        if (!fresh(line, inPaper).some((v) => secret.some((s) => eq(s, v)))) speak(line);
        else if (!hid) { hid = true; speak(HIDE_LINE); }
      }
      chips = chips.filter((c) => !fresh(c, inPaper).some((v) => secret.some((s) => eq(s, v))));
    }

    // Đáp số: của mã nếu mã tính được; không thì của mô hình, và đề Toán phải khớp lượt giải độc lập.
    const heard = spoken.join(" ");
    const told = (value: string) => { const v = numbersIn(value)[0]; return !!v && numbersIn(heard).some((h) => eq(h, v)) && !numbersIn(work).some((h) => eq(h, v)); };
    let answer = "";
    if (known) {
      // Số là của mã; đơn vị ("9 bạn") thì lấy ở dòng đáp số của mô hình nếu cùng đúng số đó.
      const value = numbersIn(known), full = dap ? gateSay(grouped(dap)) : null;
      // Đề hỏi nhiều ý ("chu vi và diện tích"): giữ cả dòng khi mọi số trong đó đều là số bộ giải tính ra.
      const nums = full ? numbersIn(full) : [];
      const same = !!full && value.length === 1 && nums.some((v) => eq(v, value[0])) && nums.every((v) => eq(v, value[0]) || !!solved?.all.some((a) => eq(a, v))) && full.length > known.length;
      if (kind === "bai" || !told(known)) answer = same ? full! : known;
    } else if (earlier) {
      // Hỏi nối: chỉ nhận đáp số khớp với máy giải; không nhờ giải lại câu hỏi nối (nó không phải một đề).
      const shown = dap ? gateSay(grouped(dap)) : null;
      if (shown && answerFits(shown, earlier.answer, earlier.lesson.problem, false)) answer = shown;
    } else if (dap && (kind === "bai" || images)) {
      const shown = gateSay(grouped(dap));
      const maths = images ? mathsish(questions.join(" ")) : checkable || numbersIn(work).length >= 2;
      if (shown && maths && numbersIn(shown).length) {
        // Lệch thì cho giải lại một lần có suy nghĩ; vẫn lệch thì nói thật là chưa chắc.
        const problemText = images ? questions.join("\n") : `${asking}\n${work}`;
        if (agrees(shown, await (solving ?? solve()), problemText) || agrees(shown, await solve(true), problemText)) answer = shown;
        else { said++; out({ t: "say", text: said > 1 ? UNSURE_LINE : NO_SPEECH_MATHS }); }
      } else if (shown) answer = shown;
    }
    // Đang giấu đáp số thì gợi ý chạm cũng không được nhắc tới nó (kể cả viết bằng chữ).
    const secretNow = wants ? [] : [...numbersIn(answer), ...(earlier?.answer ?? [])];
    if (secretNow.length) chips = chips.filter((c) => !numbersIn(c).some((v) => secretNow.some((x) => eq(x, v))));
    // Không bao giờ để trống: bài tập mà chẳng câu nào qua cổng thì nói thật và gợi cách bắt đầu.
    // Hỏi nối mà không câu nào của mô hình đứng được thì mã giảng đúng bước con hỏi, không để trống.
    if (!said && earlier) for (const line of explain(earlier.lesson, text)) { said++; speak(line); }
    if (!said) out({ t: "say", text: answer ? ANSWER_ONLY : kind === "bai" || images || checkable ? NO_SPEECH_MATHS : EMPTY_LINE });
    if (answer) out({ t: "answer", text: answer });
    // Hỏi thẳng một phép tính ("7 nhân 8") cũng mở được bài, để có chỗ tự thử số khác (docs/39).
    if (solved && (kind === "bai" || !sawKind || (kind === "noi" && !!asked))) {
      const opened = await deps.lesson(problem).catch(() => null);
      if (opened) out({ t: "lesson", id: opened.id, title: opened.title });
    }
    // Cô lập nhiều ngày: lời rủ người lớn không phụ thuộc vào việc mô hình có nhớ hay không.
    if (alone && !/người lớn|ba mẹ|bố mẹ|cô giáo|thầy/iu.test(spoken.join(" "))) out({ t: "say", text: ADULT_LINE });
    if ((adult && serious(text, input.history)) || alone) out({ t: "adult" });
    if (chips.length) out({ t: "chips", items: chips });
    if (kind === "ke" && !drawing && spoken.length) startDraw(spoken[0].slice(0, 160));
    deps.learned?.({ kind, maths: !!(known || solved) || (kind === "bai" && (images ? mathsish(questions.join(" ")) : checkable)), adult: adult || alone || tender });
    deps.spoken?.();
    if (drawing) {
      const svg = await (drawing as Promise<string | null>);
      if (gone.aborted) return;
      // @nguoilon đến sau @ve: hình đã đặt vẽ thì bỏ.
      if (svg && !adult) out({ t: "draw", svg, alt: look });
    }
    out({ t: "done" });
  } catch (e) {
    if (!(e instanceof Revoked)) console.error("[lac] lượt trò chuyện lỗi:", e instanceof Error ? e.name : "unknown");
    if (gone.aborted) return;
    emit(e instanceof Revoked ? { t: "off", reason: "consent", text: OFF.consent } : { t: "off", reason: "error", text: OFF.error });
    emit({ t: "done" });
  } finally {
    stop.abort();
  }
}
