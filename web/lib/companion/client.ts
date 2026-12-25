"use client";
// docs/33: trí nhớ của Lạc phía trình duyệt. Có quyền thì máy chủ là nơi lưu; chưa có quyền thì chỉ giữ trong tab của phiên này.
// Bản demo giữ trong tab, không gọi /api. KHÔNG BAO GIỜ giữ gì của "Nói với Lạc" và "Tập nói", kể cả sessionStorage.
import { useCallback, useEffect, useRef, useState } from "react";
import { call } from "../api.ts";
import { readTabIdentity } from "../tab-identity.ts";
import { loadPack } from "./content/index.ts";
import { guardInput } from "./guard.ts";
import { cleanSlot } from "./engine.ts";
import { MEMORY_MAX, type FollowUp, type MemoryKey } from "./memory.ts";
import { EMPTY_COMPANION, type AgentReply, type AgentRequest, type Companion, type CompanionView, type GameId, type GameState } from "./contract.ts";
import type { RunState } from "./types.ts";

const DEMO_KEY = "lac-companion-demo";
const TAB_PREFIX = "lac-companion-tab:";
type Kept = Pick<CompanionView, "runs" | "games" | "memory">;
const NOTHING: Kept = { runs: [], games: {}, memory: [] };

/** Khóa gắn với danh tính phiên: bé khác trên cùng máy không đọc được. Không rõ là ai thì không giữ. */
const tabKey = (): string | null => {
  const id = readTabIdentity();
  return id?.role === "child" ? `${TAB_PREFIX}${id.familyId}:${id.childId}:${id.epoch}` : null;
};
const read = (key: string | null): Kept => {
  try { return { ...NOTHING, ...(JSON.parse((key && sessionStorage.getItem(key)) || "{}") as Partial<Kept>) }; } catch { return NOTHING; }
};
const keep = (key: string | null, v: Kept) => {
  try { if (key) sessionStorage.setItem(key, JSON.stringify({ runs: v.runs, games: v.games, memory: v.memory })); } catch { /* không có storage */ }
};
/** Dọn trí nhớ tạm; `except` là khóa còn dùng. */
const sweep = (except: string | null) => {
  try { for (const k of Object.keys(sessionStorage)) if (k.startsWith(TAB_PREFIX) && k !== except) sessionStorage.removeItem(k); } catch { /* không có storage */ }
};

// Danh sách ĐƯỢC giữ (không phải danh sách cấm): kịch bản lạ cũng không lọt.
let storable: Promise<Set<string>> | null = null;
const storableIds = () => (storable ??= Promise.all((["phieu-luu", "vi-sao", "day-lac"] as const).map(loadPack))
  .then((packs) => new Set(packs.flat().map((s) => s.id)))
  .catch((e) => { storable = null; throw e; }));

export function useCompanion(mode: "api" | "demo", enabled: boolean): Companion {
  const [view, setView] = useState<CompanionView | null>(null);
  const [failed, setFailed] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const live = useRef<CompanionView>(EMPTY_COMPANION);
  const key = useRef<string | null>(null);
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const pending = useRef(new Map<string, { state: RunState }>());
  const put = (v: CompanionView) => { live.current = v; setView(v); };

  const load = useCallback(async () => {
    setFailed(false);
    try {
      if (mode === "demo") { key.current = DEMO_KEY; return put({ ...EMPTY_COMPANION, ...read(DEMO_KEY), remember: true }); }
      const v = await call<CompanionView>("GET", "/api/companion");
      key.current = v.remember ? null : tabKey();
      sweep(key.current); // bật quyền hoặc đổi người thì trí nhớ tạm cũ không còn dùng
      put(v.remember ? v : { ...v, ...read(key.current) });
    } catch { setFailed(true); }
  }, [mode]);
  useEffect(() => { if (enabled) void load(); }, [enabled, load]);

  /** Hiện ngay; rồi giữ trong tab, hoặc ghi lần lượt lên máy chủ. Ghi hỏng thì báo, không chặn bé chơi. */
  const commit = useCallback((next: CompanionView, send: () => Promise<unknown>) => {
    put(next);
    setSaveError(false);
    if (mode === "demo" || !next.remember) return keep(key.current, next);
    queue.current = queue.current.then(send).catch(() => setSaveError(true));
  }, [mode]);

  const saveRun = useCallback((state: RunState) => {
    const waiting = pending.current.get(state.script);
    if (waiting) { waiting.state = state; return; } // chỉ gửi trạng thái mới nhất của mỗi kịch bản
    const box = { state };
    pending.current.set(state.script, box);
    queue.current = queue.current.then(async () => {
      const ids = await storableIds();
      if (pending.current.get(state.script) !== box) return; // truyện đã bị xóa
      pending.current.delete(state.script);
      const st = box.state;
      if (!ids.has(st.script) || Object.values(st.slots).some((v) => guardInput(v) !== "ok")) return;
      const cur = live.current;
      if (!st.done && cur.runs.some((r) => r.script === st.script && r.done)) return; // chơi lại: giữ cuốn đã xong tới khi có kết mới
      setSaveError(false);
      const next = { ...cur, runs: [{ script: st.script, state: st, done: st.done, updatedAt: Date.now() }, ...cur.runs.filter((r) => r.script !== st.script)] };
      put(next);
      if (mode === "demo" || !next.remember) return keep(key.current, next);
      await call("PUT", "/api/companion/runs", { script: st.script, state: st });
    }).catch(() => { pending.current.delete(state.script); setSaveError(true); });
  }, [mode]);

  const dropRun = useCallback((script: string) => {
    pending.current.delete(script); // lần lưu đang chờ bị bỏ, lệnh xóa xếp sau các lần lưu đã gửi
    commit({ ...live.current, runs: live.current.runs.filter((r) => r.script !== script) }, () => call("DELETE", `/api/companion/runs?script=${encodeURIComponent(script)}`));
  }, [commit]);

  const saveGame = useCallback((game: GameId, state: GameState) => {
    const s = { ...state, seen: state.seen.filter((x) => x.length <= 60).slice(-200) };
    commit({ ...live.current, games: { ...live.current.games, [game]: s } }, () => call("PUT", "/api/companion/games", { game, state: s }));
  }, [commit]);

  const remember = useCallback((k: MemoryKey, value: string | null) => {
    const v = value === null ? null : cleanSlot(value, MEMORY_MAX) || null;
    if (value !== null && (!v || guardInput(value) !== "ok")) return;
    const memory = live.current.memory.filter((m) => m.key !== k);
    commit({ ...live.current, memory: v === null ? memory : [...memory, { key: k, value: v }] }, () => call("PUT", "/api/companion/memory", { key: k, value: v }));
  }, [commit]);

  const forgetAll = useCallback(async () => {
    pending.current.clear();
    await queue.current;
    commit({ ...live.current, ...NOTHING, followUp: null }, () => call("DELETE", "/api/companion/memory"));
    await queue.current;
  }, [commit]);

  const promise = useCallback((code: FollowUp | null) => {
    // Lời hẹn chỉ có nghĩa khi Lạc nhớ được qua ngày: không giữ trong tab.
    commit({ ...live.current, followUp: null }, () => call("PUT", "/api/companion/follow-up", { code }));
  }, [commit]);

  const agent = useCallback(async (req: AgentRequest): Promise<AgentReply> => {
    if (mode === "demo" || !live.current.ai) return { source: "none" };
    try {
      const texts = req.agent === "why" ? [req.question] : req.agent === "story" ? [req.hero, req.place, req.trouble] : Object.values(req.state.slots);
      const checks = texts.map(guardInput);
      if (checks.includes("danger")) return { source: "danger" };
      if (checks.includes("private")) return { source: "none" };
      if (req.agent === "react" && !(await storableIds()).has(req.script)) return { source: "none" };
      return await call<AgentReply>("POST", "/api/companion/agent", req);
    } catch { return { source: "none" }; }
  }, [mode]);

  return { view, failed, saveError, reload: load, saveRun, dropRun, saveGame, remember, forgetAll, promise, agent };
}
