import type { ChatEvent, ChatRequestBody, Turn } from "../../../../lib/lac/contract.ts";
import { get, getDb } from "../../../../server/db/index.ts";
import { errors, HttpError, readJson, route } from "../../../../server/http.ts";
import { checkAccess } from "../../../../server/auth/guard.ts";
import { requirePrincipal } from "../../../../server/auth/principal.ts";
import { companionProvider, type ChatProvider } from "../../../../server/companion/ai/provider.ts";
import { getUploadBytes } from "../../../../server/media/service.ts";
import { offerLesson } from "../../../../server/tutor/service.ts";
import { HISTORY_MAX, OFF, runChat, screened } from "../../../../server/lac/chat.ts";
import { noteQuestion } from "../../../../server/lac/journey.ts";
import { recallPaper, keepPaper } from "../../../../server/lac/paper.ts";
import { admitLac, lacFull } from "../../../../server/lac/quota.ts";
import { now } from "../../../../server/clock.ts";
import { riddleTurn } from "../../../../lib/lac/riddles.ts";
import { drawSprite } from "../../../../server/lac/sprite.ts";

export const dynamic = "force-dynamic";

const PURPOSE = "companion_ai";

function parse(b: Record<string, unknown>): ChatRequestBody {
  const bad = () => errors.badRequest("invalid_body", "Yêu cầu không hợp lệ");
  const text = typeof b.text === "string" ? b.text.trim() : "";
  const image = typeof b.image === "string" && b.image ? b.image.slice(0, 80) : undefined;
  if ((!text && !image) || text.length > 1000 || !Array.isArray(b.history)) throw bad();
  const history = b.history.slice(-HISTORY_MAX).map((t): Turn => {
    const o = t as { who?: unknown; text?: unknown } | null;
    if ((o?.who !== "con" && o?.who !== "lac") || typeof o.text !== "string") throw bad();
    return { who: o.who, text: o.text.slice(0, 1200) };
  });
  // Ngữ cảnh "Hỏi Lạc" trong việc nhà: hai chuỗi ngắn, coi là dữ liệu.
  let chore: ChatRequestBody["chore"];
  if (b.chore !== undefined && b.chore !== null) {
    const c = b.chore as { title?: unknown; step?: unknown };
    const short = (v: unknown, max: number) => { const s = typeof v === "string" ? v.trim() : ""; if (!s || s.length > max) throw bad(); return s; };
    chore = { title: short(c.title, 120), step: short(c.step, 200) };
  }
  return { text, history, ...(image && !chore ? { image } : {}), ...(chore ? { chore } : {}) };
}

const HEADERS = { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store", "x-accel-buffering": "no" };
const lines = (events: ChatEvent[]) => new Response(events.map((e) => `${JSON.stringify(e)}\n`).join(""), { headers: HEADERS });
const off = (reason: Extract<ChatEvent, { t: "off" }>["reason"], text: string) => lines([{ t: "off", reason, text }, { t: "done" }]);

// Chữ của bé không vào URL và không vào log. Cuộc nói chuyện không lưu ở máy chủ.
export const POST = route(async (req) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "child" }, db);
  const body = parse(await readJson(req, 64 * 1024));
  // Câu nguy hiểm hay riêng tư được xử trước, kể cả khi AI tắt hay hết lượt.
  const early = screened(body.text);
  if (early) return lines(early);
  const provider = companionProvider() as ChatProvider | null;
  if (!provider?.stream) return off("no_ai", OFF.no_ai);
  if (!p.purposes.includes(PURPOSE)) return off("consent", OFF.consent);

  let images: { mediaType: string; data: string }[] | undefined;
  if (body.image) {
    if (!p.purposes.includes("photo")) return off("consent", OFF.photo);
    try {
      const { bytes, mime } = getUploadBytes(db, p, body.image);
      images = [{ mediaType: mime, data: bytes.toString("base64") }];
    } catch (e) {
      if (e instanceof HttpError && (e.status === 404 || e.status === 410)) return off("error", OFF.image);
      throw e;
    }
  }

  const childId = p.childId!;
  // Đố vui do mã lo bằng kho câu đố: không gọi mô hình, không tính lượt.
  const riddle = body.image || body.chore ? null : riddleTurn(body.text, body.history, now());
  if (riddle) return lines([...riddle, { t: "done" }]);
  const release = admitLac(childId, "chat");
  if (!release) return lacFull(childId, "chat") ? off("quota", OFF.quota) : off("busy", OFF.busy);
  const nickname = get<{ nickname: string }>(db, "SELECT nickname FROM children WHERE id = ?", childId)?.nickname;

  const gone = new AbortController();
  req.signal?.addEventListener("abort", () => gone.abort(), { once: true });
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const emit = (e: ChatEvent) => { if (!gone.signal.aborted) controller.enqueue(encoder.encode(`${JSON.stringify(e)}\n`)); };
      void runChat(body, {
        provider,
        nickname,
        images,
        remembered: p.purposes.includes("photo") ? recallPaper(childId) : [],
        remember: (questions) => keepPaper(childId, questions),
        check: () => {
          checkAccess(db, p, { purpose: PURPOSE }, "before_return");
          if (images) checkAccess(db, p, { purpose: "photo" }, "before_return");
        },
        draw: async (look, signal) => {
          const done = admitLac(childId, "sprite");
          if (!done) return null;
          try { return await drawSprite(provider, look, signal); } finally { done(); }
        },
        lesson: async (problem) => {
          if (!p.purposes.includes("guidance")) return null;
          // Chỉ chào mời: phiên Hỏi bài cho ba mẹ thấy được ghi khi bé thật sự mở bài.
          return offerLesson(db, p, problem);
        },
        spoken: release,
        // docs/39: chỉ lĩnh vực và nhãn từ kho; lượt buồn, sợ, riêng tư hay nguy hiểm không ghi gì.
        learned: (o) => noteQuestion(db, p, { text: body.text, history: body.history, ...o }),
      }, emit, gone.signal).finally(() => {
        release();
        try { controller.close(); } catch { /* bé đã đóng kết nối */ }
      });
    },
    cancel() { gone.abort(); release(); },
  });
  return new Response(stream, { headers: HEADERS });
});
