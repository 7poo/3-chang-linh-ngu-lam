// Cổng của màn hình (docs/36): bản thật gọi /api/tutor, bản demo chạy máy bài ngay trong trình duyệt.
// Máy bài và bộ giải chỉ được nạp động trong bản demo: gói thật không mang theo đáp án.
import { call } from "../api.ts";
import type { AnswerReply, Aside, OpenReply, TutorClient } from "./contract.ts";
import type { State } from "./view.ts";

/** AI có thể nghĩ lâu hơn hạn 8 giây mặc định; người dùng vẫn hủy được bằng signal. */
const patient = (signal?: AbortSignal): typeof fetch => (url, init) => {
  const limit = AbortSignal.timeout(45_000);
  return fetch(url, { ...init, signal: signal ? AbortSignal.any([signal, limit]) : limit });
};
const at = (lessonId: string, action: string) => `/api/tutor/${encodeURIComponent(lessonId)}/${action}`;

export const serverClient: TutorClient = {
  open: (text, o) => call<OpenReply>("POST", "/api/tutor", { text }, {}, patient(o?.signal)),
  answer: (id, step, value) => call<AnswerReply>("POST", at(id, "answer"), { step, value }),
  help: (id, step, mode) => call<Aside>("POST", at(id, "help"), { step, mode }),
  ask: (id, step, text) => call<Aside>("POST", at(id, "ask"), { step, text }, {}, patient()),
};

export function createLocalClient(): TutorClient {
  const states = new Map<string, State>();
  let n = 0;
  const load = async () => ({ engine: await import("./engine.ts"), open: await import("./open.ts") });
  const gone: Aside = { lines: [{ say: "Bài này không còn nữa. Con gửi lại đề giúp mình nhé." }], tone: "unsure" };
  const step = async <T>(id: string, fallback: T, run: (m: Awaited<ReturnType<typeof load>>, s: State) => { state: State; out: T }): Promise<T> => {
    const m = await load(), s = states.get(id);
    if (!s) return fallback;
    const r = run(m, s);
    states.set(id, r.state);
    return r.out;
  };
  return {
    async open(text) {
      const m = await load(), r = m.open.openText(text);
      if (!r) return { kind: "none", say: m.open.noneLine(text) };
      if (r.kind !== "lesson") return r;
      const s = m.engine.start(r.lesson, `demo-${++n}`);
      states.set(s.id, s);
      if (states.size > 20) states.delete(states.keys().next().value!);
      return { kind: "lesson", lesson: m.engine.view(s) };
    },
    answer: (id, stepId, value) => step<AnswerReply>(id, { ok: false, unread: true, say: gone.lines[0].say }, (m, s) => { const r = m.engine.answer(s, stepId, value); return { state: r.state, out: r.reply }; }),
    help: (id, stepId, mode) => step(id, gone, (m, s) => { const r = m.engine.help(s, stepId, mode); return { state: r.state, out: r.aside }; }),
    ask: (id, stepId, text) => step(id, gone, (m, s) => { const r = m.open.askStep(s, stepId, text); return { state: r.state, out: r.aside }; }),
  };
}
export const localClient: TutorClient = createLocalClient();
