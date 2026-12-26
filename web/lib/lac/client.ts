// Đọc NDJSON của POST /api/lac/chat (hợp đồng: ./contract.ts). Thuần, không import React, kiểm được bằng node --test.
import { expectHeader } from "../api.ts";
import type { ChatEvent, ChatRequestBody } from "./contract.ts";

const KINDS = new Set(["say", "answer", "lesson", "draw", "make", "chips", "adult", "off", "done"]);

/** Một dòng NDJSON thành sự kiện; dòng hỏng hay loại lạ thì bỏ. */
export function parseLine(line: string): ChatEvent | null {
  const raw = line.trim();
  if (!raw) return null;
  try {
    const e = JSON.parse(raw) as { t?: unknown };
    return e && typeof e.t === "string" && KINDS.has(e.t) ? (e as ChatEvent) : null;
  } catch { return null; }
}

export async function* readEvents(body: ReadableStream<Uint8Array>): AsyncGenerator<ChatEvent> {
  const reader = body.getReader(), text = new TextDecoder();
  let buf = "";
  try {
    for (;;) {
      const { value, done } = await reader.read();
      buf += done ? text.decode() : text.decode(value, { stream: true });
      const lines = buf.split("\n");
      buf = done ? "" : lines.pop()!;
      for (const l of lines) { const e = parseLine(l); if (e) yield e; }
      if (done) return;
    }
  } finally {
    void reader.cancel().catch(() => {});
  }
}

export const OFF_ERROR = "Ôi, mạng chập chờn rồi. Con thử lại nhé.";
const failed = (text = OFF_ERROR): ChatEvent => ({ t: "off", reason: "error", text });

/** Gọi trò chuyện. Luôn kết thúc bằng `done`, kể cả khi mạng đứt; hủy bằng signal thì dừng lặng lẽ. 401 trả về qua `onLost`. */
export async function* chat(body: ChatRequestBody, signal: AbortSignal, onLost?: (status: number) => void, f: typeof fetch = fetch): AsyncGenerator<ChatEvent> {
  let finished = false;
  try {
    const who = expectHeader();
    const res = await f("/api/lac/chat", {
      method: "POST", credentials: "same-origin", cache: "no-store", body: JSON.stringify(body),
      headers: { "content-type": "application/json", ...(who ? { "x-lac-expect": who } : {}) },
      signal: AbortSignal.any([signal, AbortSignal.timeout(60_000)]),
    });
    if (!res.ok || !res.body) {
      if (res.status === 401 || res.status === 409) onLost?.(res.status);
      yield failed(res.status === 429 ? "Hôm nay mình nói nhiều quá rồi. Mai mình nói tiếp nhé." : undefined);
    } else {
      for await (const e of readEvents(res.body)) {
        yield e;
        if (e.t === "done") { finished = true; break; }
      }
      if (!finished) yield failed();
    }
  } catch {
    if (signal.aborted) return;
    yield failed();
  }
  if (!finished) yield { t: "done" };
}
