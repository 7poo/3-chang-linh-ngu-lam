"use client";
// Kho dữ liệu giả cho FE, lưu trong sessionStorage của tab. Đóng tab là mất.
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { observe, photos, type Observation } from "./math";
import { applyAction, bagSteps, stepsFromLabels, type Actor, type Task, type TaskAction } from "./tasks";

export type Session = {
  id: string; title: string; kind: "hoi-bai" | "cap"; startedAt: string;
  outcome: "active" | "completed" | "ended"; supportLevel: number; askedAdult: boolean;
};
export type Child = { nickname: string; ageBand: "8–9" | "10–12"; preference: string };
export type Consent = { guidance: boolean; photo: boolean; learningProfile: boolean };
export type State = {
  child: Child; consent: Consent; tasks: Task[]; sessions: Session[];
  observations: Observation[]; disputed: string[];
};

const at = (daysAgo: number) => new Date(Date.now() - daysAgo * 86400000).toISOString();
export const today = () => new Date().toLocaleDateString("en-CA");

export function seed(): State {
  const task = (t: Partial<Task> & Pick<Task, "id" | "title" | "kind" | "status">): Task => ({
    needsHelp: false, paused: false, steps: [], dueDate: today(), version: 1, feedback: [],
    events: [{ at: at(1), actor: "parent", type: "create" }, { at: at(1), actor: "parent", type: "assign" }], ...t,
  });
  const session = (id: string, title: string, days: number, kind: Session["kind"] = "hoi-bai"): Session =>
    ({ id, title, kind, startedAt: at(days), outcome: "completed", supportLevel: 1, askedAdult: false });
  return {
    child: { nickname: "An", ageBand: "8–9", preference: "Gợi ý từng bước ngắn" },
    consent: { guidance: true, photo: true, learningProfile: true },
    tasks: [
      task({ id: "t-cap", title: "Chuẩn bị cặp cho ngày mai", kind: "cap", status: "assigned", steps: bagSteps() }),
      task({ id: "t-toan", title: "Ôn 2 bài toán lời văn", kind: "hoc", status: "in_progress",
        steps: [
          { id: "s1", label: "Làm bài về phép cộng", hint: "Đọc xem bài hỏi gì trước nhé.", done: true },
          { id: "s2", label: "Làm bài về phép trừ", hint: "Tìm số ban đầu và số bớt đi.", done: false },
        ] }),
    ],
    sessions: [
      session("h1", "Chia đều 12 chiếc bút", 0), session("h2", "Chuẩn bị cặp", 0, "cap"),
      session("h3", "Ôn bảng nhân 5", 1), session("h4", "Tìm số hạng", 1), session("h5", "Đo độ dài", 6),
    ],
    observations: [{ ...observe(photos[0], 0, "+"), at: at(1) }, { ...observe(photos[1], 1, "36", "26"), at: at(0) }],
    disputed: [],
  };
}

type Store = State & {
  ready: boolean;
  /** Trả về thông báo lỗi, hoặc null nếu thành công. */
  act(taskId: string, actor: Actor, action: TaskAction): string | null;
  createTask(input: { title: string; kind: Task["kind"]; dueDate: string; stepLabels?: string[]; draft?: boolean }): string;
  sendFeedback(taskId: string, text: string): void;
  startSession(input: { title: string; kind: Session["kind"] }): string;
  updateSession(id: string, patch: Partial<Session>): void;
  addObservation(o: Observation): void;
  disputeObservation(index: number): void;
  updateChild(patch: Partial<Child>): void;
  setConsent(patch: Partial<Consent>): void;
  reset(): void;
  wipeLearningData(): void;
};

const KEY = "lac-demo-v1";
const Ctx = createContext<Store | null>(null);
const uid = () => Math.random().toString(36).slice(2, 9);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(seed);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(KEY);
      if (raw) setState(JSON.parse(raw));
    } catch { /* dữ liệu hỏng thì dùng seed */ }
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) sessionStorage.setItem(KEY, JSON.stringify(state));
  }, [state, ready]);

  const patchTask = useCallback((id: string, f: (t: Task) => Task) =>
    setState((s) => ({ ...s, tasks: s.tasks.map((t) => (t.id === id ? f(t) : t)) })), []);
  const startSession = useCallback(({ title, kind }: { title: string; kind: Session["kind"] }) => {
    const id = "h-" + uid();
    setState((s) => ({
      ...s,
      sessions: [{ id, title, kind, startedAt: new Date().toISOString(), outcome: "active", supportLevel: 0, askedAdult: false }, ...s.sessions],
    }));
    return id;
  }, []);
  const updateSession = useCallback((id: string, patch: Partial<Session>) => {
    setState((s) => ({ ...s, sessions: s.sessions.map((x) => (x.id === id ? { ...x, ...patch } : x)) }));
  }, []);

  const store: Store = {
    ...state,
    ready,
    startSession,
    updateSession,
    act(taskId, actor, action) {
      const task = state.tasks.find((t) => t.id === taskId);
      if (!task) return "Không tìm thấy việc này.";
      const r = applyAction(task, actor, action);
      if (!r.ok) return r.error;
      patchTask(taskId, () => r.task);
      return null;
    },
    createTask({ title, kind, dueDate, stepLabels, draft }) {
      const id = "t-" + uid();
      const now = new Date().toISOString();
      const steps = stepLabels
        ? stepsFromLabels(stepLabels, kind === "cap" ? bagSteps() : [])
        : kind === "cap" ? bagSteps() : [];
      const task: Task = {
        id, title, kind, dueDate, steps, status: draft ? "draft" : "assigned", needsHelp: false, paused: false,
        version: 1, feedback: [],
        events: [{ at: now, actor: "parent", type: "create" }, ...(draft ? [] : [{ at: now, actor: "parent" as const, type: "assign" }])],
      };
      setState((s) => ({ ...s, tasks: [task, ...s.tasks] }));
      return id;
    },
    sendFeedback(taskId, text) {
      patchTask(taskId, (t) => ({ ...t, feedback: [...t.feedback, { at: new Date().toISOString(), text }] }));
    },
    addObservation(o) {
      // Chỉ lưu bằng chứng khi phụ huynh đã đồng ý mục đích hồ sơ tiến bộ.
      setState((s) => (s.consent.learningProfile ? { ...s, observations: [...s.observations, { ...o, at: new Date().toISOString() }] } : s));
    },
    disputeObservation(index) {
      setState((s) => {
        const o = s.observations[index];
        if (!o) return s;
        return { ...s, observations: s.observations.filter((_, i) => i !== index), disputed: [...s.disputed, `${o.task.id}:${o.skill}`] };
      });
    },
    updateChild(patch) { setState((s) => ({ ...s, child: { ...s.child, ...patch } })); },
    setConsent(patch) { setState((s) => ({ ...s, consent: { ...s.consent, ...patch } })); },
    reset() { setState(seed()); },
    wipeLearningData() { setState((s) => ({ ...s, observations: [], sessions: [], disputed: [] })); },
  };
  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error("Thiếu StoreProvider");
  return v;
}
