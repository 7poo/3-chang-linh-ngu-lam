// Máy "vừa nói vừa viết" của bài giảng (docs/36 mục 4). Thuần logic: không React, không giọng thật, đồng hồ tiêm vào để thử được.
import type { Aside, BoardCue, BoardView, Id, LessonView, StepView } from "./contract.ts";

export type Status = "intro" | "playing" | "waiting" | "paused" | "aside" | "done";
export type Player = {
  status: Status;
  /** Bước đang chạy. */
  i: number;
  /** Các câu phải nói ở bước này, lần lượt. */
  queue: string[];
  q: number;
  /** Mỗi câu một số mới: kết quả đọc của câu cũ (đã bị cắt) bị bỏ qua. */
  run: number;
  /** Bước đang được hỏi lại ("Chưa hiểu"); null là không. */
  help: number | null;
};
export const START: Player = { status: "intro", i: 0, queue: [], q: 0, run: 0, help: null };

export type Ev =
  | { type: "start" }
  | { type: "spoken"; run: number }
  /** Bé chạm vào đâu đó làm Lạc im. */
  | { type: "cut"; run: number }
  | { type: "pause" }
  | { type: "resume" }
  /** Sai: nói gợi ý rồi chờ tiếp. */
  | { type: "hint"; say: string }
  /** Đúng, hoặc được chỉ: nói lời của Lạc và lời sau câu hỏi, rồi đi tiếp. */
  | { type: "answered"; say?: string }
  | { type: "help"; i: number }
  | { type: "back" }
  | { type: "reset" };

/** Bước còn đang đợi bé trả lời. */
export const isOpen = (s?: StepView): boolean => !!s?.ask && !s.done;

/** Lời của một bước khi vào (hoặc vào lại): bước đã trả lời thì nói lời sau, còn lại nói lời giảng. */
export function linesOf(s?: StepView): string[] {
  if (!s) return [];
  const line = s.ask && s.done ? s.after?.say : s.say;
  return line ? [line] : [];
}

/** Vào bước `i`: xếp lời; không có gì để nói thì coi như nói xong. */
function enter(p: Player, lesson: LessonView, i: number, queue = linesOf(lesson.steps[i])): Player {
  const next: Player = { ...p, status: "playing", i, queue, q: 0, run: p.run + 1, help: null };
  return queue.length ? next : finishStep(next, lesson);
}

/** Hết lời của bước: còn câu hỏi thì dừng chờ, không thì sang bước sau, hết bài thì xong. */
function finishStep(p: Player, lesson: LessonView): Player {
  if (isOpen(lesson.steps[p.i])) return { ...p, status: "waiting" };
  if (p.i + 1 < lesson.steps.length) return enter(p, lesson, p.i + 1);
  return { ...p, status: lesson.end ? "done" : "waiting" };
}

export function step(p: Player, ev: Ev, lesson: LessonView): Player {
  switch (ev.type) {
    case "start": return p.status === "intro" ? enter(p, lesson, 0) : p;
    case "spoken":
      if (p.status !== "playing" || ev.run !== p.run) return p;
      return p.q + 1 < p.queue.length ? { ...p, q: p.q + 1, run: p.run + 1 } : finishStep(p, lesson);
    case "cut":
      if (p.status !== "playing" || ev.run !== p.run) return p;
      return { ...p, status: isOpen(lesson.steps[p.i]) ? "waiting" : "paused" };
    case "pause": return p.status === "playing" ? { ...p, status: "paused", run: p.run + 1 } : p;
    case "resume": return p.status === "paused" ? { ...p, status: "playing", q: 0, run: p.run + 1 } : p;
    case "hint": return { ...p, status: "playing", queue: [ev.say], q: 0, run: p.run + 1, help: null };
    case "answered": {
      const s = lesson.steps[p.i];
      return enter(p, lesson, p.i, [ev.say, s?.after?.say].filter((x): x is string => !!x));
    }
    case "help":
      if (p.status === "intro" || !lesson.steps[ev.i]) return p;
      return { ...p, status: "aside", help: ev.i, run: p.run + 1 };
    case "back":
      if (p.status !== "aside") return p;
      // Bài đã xong thì về lại màn xong; đang dở thì nói lại bước bị ngắt từ đầu.
      if (lesson.end && p.i === lesson.steps.length - 1 && !isOpen(lesson.steps[p.i])) return { ...p, status: "done", help: null };
      return enter(p, lesson, p.i);
    case "reset": return { ...START, run: p.run + 1 };
  }
}

/** Câu phải đọc lúc này (null là im). */
export const lineOf = (p: Player): string | null => (p.status === "playing" ? p.queue[p.q] ?? null : null);

// ---- Đọc một câu --------------------------------------------------------------------------------------------------

export const syllables = (s: string): number => s.trim().split(/\s+/).filter(Boolean).length;
/** Tắt tiếng thì chờ theo thời gian đọc (mỗi tiếng 330 ms, ít nhất 2,2 giây). */
export const readMs = (s: string): number => Math.max(2200, 330 * syllables(s));
/** Nghỉ một nhịp giữa hai câu cho bé kịp nhìn hình. */
export const BREATH_MS = 450;

export type Io = {
  speak(text: string): Promise<"ended" | "stopped" | "failed" | "off">;
  setTimer(fn: () => void, ms: number): unknown;
  clearTimer(t: unknown): void;
};

/** Đọc một câu rồi gọi `done`; bị ngắt thì gọi `cut`. Trả về hàm hủy: hủy rồi thì không gọi gì nữa. */
export function runLine(text: string, muted: boolean, io: Io, done: () => void, cut: () => void): () => void {
  let dead = false;
  let timer: unknown;
  const wait = (ms: number) => { timer = io.setTimer(() => { if (!dead) done(); }, ms); };
  if (muted) wait(readMs(text));
  else {
    io.speak(text).then(
      (r) => { if (dead) return; if (r === "ended") wait(BREATH_MS); else if (r === "stopped") cut(); else wait(readMs(text)); },
      () => { if (!dead) wait(readMs(text)); },
    );
  }
  return () => { dead = true; if (timer !== undefined) io.clearTimer(timer); };
}

// ---- Hình theo bước -----------------------------------------------------------------------------------------------

export type Scene = { board?: BoardView; shown: string[]; fresh: string[]; focus: string[]; zoom: string[] };

/**
 * Hình ở bước `i` = gộp mọi lời chỉ hình từ đầu tới đó (phần đã hiện thì ở lại); hình, chiếu sáng, phóng to lấy theo lời mới nhất.
 * `extra`: hình và lời chỉ hình của một câu trả lời thêm.
 */
export function sceneAt(lesson: LessonView, i: number, extra?: Pick<Aside, "board" | "boards">): Scene {
  const shown = new Map<Id, Set<string>>();
  let last: BoardCue | undefined;
  let fresh: string[] = [];
  const see = (c: BoardCue | undefined, current: boolean) => {
    if (!c) return;
    const set = shown.get(c.use) ?? new Set<string>();
    shown.set(c.use, set);
    const added = [...new Set([...(c.reveal ?? []), ...(c.focus ?? []), ...(c.zoom ?? [])])].filter((x) => !set.has(x));
    added.forEach((x) => set.add(x));
    last = c;
    if (current) fresh = [...fresh, ...added];
  };
  for (let k = 0; k <= i && k < lesson.steps.length; k++) {
    const s = lesson.steps[k];
    if (k === i) fresh = [];
    see(s.board, k === i);
    // Hỏi bằng cách chạm vào hình: hình đó phải đang hiện cùng các phần chạm được.
    if (s.ask?.kind === "tap") see({ use: s.ask.use, reveal: s.ask.targets }, k === i);
    if (s.done) see(s.after?.board, k === i);
  }
  // Câu trả lời thêm mà không chỉ ra phần nào để vẽ thì giữ hình đang có, không đưa ra một tờ giấy trắng.
  const drawn = extra?.board && (extra.board.reveal?.length || extra.board.focus?.length || extra.board.zoom?.length || shown.get(extra.board.use)?.size) ? extra : undefined;
  if (drawn?.board) see(drawn.board, true);
  const boards = [...(drawn?.boards ?? []), ...lesson.boards];
  const use = drawn?.board?.use ?? last?.use;
  const board = boards.find((b) => b.id === use);
  const cue = last && last.use === board?.id ? last : undefined;
  return { board, shown: board ? [...(shown.get(board.id) ?? [])] : [], fresh: board ? fresh : [], focus: cue?.focus ?? [], zoom: cue?.zoom ?? [] };
}

/** Chỗ trống trong dòng viết vào vở: phần trước, phần sau dấu "?" cuối cùng; không có chỗ trống thì null. */
export function splitBlank(write: string): [string, string] | null {
  const at = write.lastIndexOf("?");
  return at < 0 ? null : [write.slice(0, at), write.slice(at + 1)];
}
