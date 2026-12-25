"use client";
// docs/34 mục 5: "Căn phòng của tớ" phía trình duyệt, cùng lối client.ts. Có quyền thì máy chủ là nơi lưu;
// chưa có quyền và bản demo thì giữ trong tab (đóng máy là quên), món được tra ngay ở máy.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { call } from "../api.ts";
import { readTabIdentity } from "../tab-identity.ts";
import { useStore } from "../store.tsx";
import { loadPack } from "./content/index.ts";
import { EMPTY_ROOM, MAX_DRAWINGS, TOYS, type Drawing, type Ref, type RoomApi, type RoomBundle, type RoomState } from "./room.ts";
import { byRef, cleanRoom, cleanStrokes, drawingThing, keepKnown, letterThing, STORY_PACKS, storyThing, taskThing, toyThing } from "./room-things.ts";
import type { SavedRun } from "./contract.ts";
import type { Script } from "./types.ts";

const DEMO_KEY = "lac-room-demo";
const TAB_PREFIX = "lac-room-tab:";
/** Nơi client.ts giữ truyện của tab (cùng dạng khóa). */
const RUNS_DEMO = "lac-companion-demo", RUNS_PREFIX = "lac-companion-tab:";
const WAIT_MS = 400;

const owner = (): string | null => {
  const id = readTabIdentity();
  return id?.role === "child" ? `${id.familyId}:${id.childId}:${id.epoch}` : null;
};
const stored = <T,>(key: string | null): Partial<T> => {
  try { return JSON.parse((key && sessionStorage.getItem(key)) || "{}") as Partial<T>; } catch { return {}; }
};
/** Dọn phòng tạm; `except` là khóa còn dùng. */
const sweep = (except: string | null) => {
  try { for (const k of Object.keys(sessionStorage)) if (k.startsWith(TAB_PREFIX) && k !== except) sessionStorage.removeItem(k); } catch { /* không có storage */ }
};
// Hàng đợi ghi chung cho mọi màn: chuyển màn thì lần đọc sau vẫn đợi lần ghi trước.
let queue: Promise<unknown> = Promise.resolve();
const later = <T,>(job: () => Promise<T>): Promise<T> => {
  const next = queue.then(job);
  queue = next.catch(() => {});
  return next;
};
/** keepalive: lần ghi nốt khi rời trang vẫn tới máy chủ. */
const putRoom = (room: RoomState) => call("PUT", "/api/companion/room", { room }, {}, (u, i) => fetch(u, { ...i, keepalive: true }));

type Base = Pick<RoomBundle, "remember" | "room" | "drawings" | "things">;
type Story = { script: Script; day: string };

export function useRoom(mode: "api" | "demo", enabled: boolean): RoomApi {
  const { tasks, childJournal, consent } = useStore();
  const [base, setBase] = useState<Base | null>(null);
  const [stories, setStories] = useState<Story[]>([]);
  const [failed, setFailed] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const live = useRef<Base | null>(null);
  /** Khóa trong tab; null khi máy chủ lưu. */
  const key = useRef<string | null>(null);
  const waiting = useRef<{ room: RoomState; timer: ReturnType<typeof setTimeout> } | null>(null);
  const demoRemember = useRef(true);
  demoRemember.current = consent.companion !== false;

  const put = useCallback((v: Base) => { live.current = v; setBase(v); }, []);
  const keep = useCallback((v: Base) => {
    try { if (key.current) sessionStorage.setItem(key.current, JSON.stringify({ remember: v.remember, room: v.room, drawings: v.drawings })); }
    catch { setSaveError(true); }
  }, []);

  const flush = useCallback((): Promise<unknown> => {
    const w = waiting.current;
    if (!w) return queue;
    clearTimeout(w.timer);
    waiting.current = null;
    return later(() => putRoom(w.room)).catch(() => setSaveError(true));
  }, []);

  const load = useCallback(async () => {
    setFailed(false);
    try {
      await flush();
      let server: RoomBundle | null = null;
      if (mode !== "demo") server = await call<RoomBundle>("GET", "/api/companion/room");
      if (server?.remember) { key.current = null; sweep(null); setStories([]); return put(server); }

      const who = mode === "demo" ? null : owner();
      key.current = mode === "demo" ? DEMO_KEY : who && TAB_PREFIX + who;
      sweep(key.current); // bật quyền hoặc đổi người thì phòng tạm cũ không còn dùng
      const remember = mode === "demo" && demoRemember.current;
      let kept = stored<Base>(key.current);
      if (mode === "demo" && kept.remember && !remember) kept = {}; // demo: tắt là xóa
      const drawings = (Array.isArray(kept.drawings) ? kept.drawings : []).filter((d) => typeof d?.id === "string" && cleanStrokes(d.strokes)).slice(0, MAX_DRAWINGS);
      const runs = stored<{ runs: SavedRun[] }>(mode === "demo" ? RUNS_DEMO : who && RUNS_PREFIX + who).runs ?? [];
      const done = runs.filter((r) => r.done);
      const scripts = done.length ? (await Promise.all(STORY_PACKS.map(loadPack))).flat() : [];
      setStories(done.flatMap((r) => { const script = scripts.find((s) => s.id === r.script); return script ? [{ script, day: new Date(r.updatedAt).toLocaleDateString("en-CA") }] : []; }));
      put({ remember, room: cleanRoom(kept.room) ?? EMPTY_ROOM, drawings, things: {} });
    } catch { setFailed(true); }
  }, [mode, flush, put]);
  useEffect(() => { if (enabled) void load(); }, [enabled, load]);

  // Rời trang, ẩn tab hoặc chuyển màn: ghi nốt lần đổi đang chờ.
  useEffect(() => {
    const leave = () => { void flush(); };
    window.addEventListener("pagehide", leave);
    document.addEventListener("visibilitychange", leave);
    return () => { window.removeEventListener("pagehide", leave); document.removeEventListener("visibilitychange", leave); leave(); };
  }, [flush]);

  const data = useMemo<RoomBundle | null>(() => {
    if (!base) return null;
    if (!key.current) return { ...base };
    // Máy không lưu: tra món từ những gì tab đang giữ, cùng luật với máy chủ.
    const day = (iso: string) => new Date(iso).toLocaleDateString("en-CA");
    const things = byRef([
      ...TOYS.map(toyThing),
      ...base.drawings.map(drawingThing),
      ...tasks.filter((t) => t.status === "child_reported_done" || t.status === "parent_confirmed").map((t) => {
        const reported = [...t.events].reverse().find((e) => e.type === "child_report_done");
        return taskThing(t, reported ? day(reported.at) : t.dueDate, consent.learningProfile);
      }),
      ...stories.map((s) => storyThing(s.script, s.day)),
      ...(consent.growthJournal ? childJournal.entries.filter((e) => e.author === "parent").map((e) => letterThing(e.id, e.happenedOn)) : []),
    ]);
    return { ...base, room: keepKnown(base.room, things), things };
  }, [base, stories, tasks, childJournal.entries, consent.learningProfile, consent.growthJournal]);

  const save = useCallback((room: RoomState) => {
    const cur = live.current;
    if (!cur) return;
    const next = { ...cur, room };
    put(next);
    setSaveError(false);
    if (key.current || mode === "demo") return keep(next);
    if (waiting.current) clearTimeout(waiting.current.timer);
    waiting.current = { room, timer: setTimeout(() => void flush(), WAIT_MS) };
  }, [mode, put, keep, flush]);

  const addDrawing = useCallback(async (input: Drawing["strokes"]): Promise<string | null> => {
    const strokes = cleanStrokes(input);
    if (!live.current || !strokes || live.current.drawings.length >= MAX_DRAWINGS) return null;
    setSaveError(false);
    try {
      const local = key.current !== null || mode === "demo";
      const drawing: Drawing = local
        ? { id: `t-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`, day: new Date().toLocaleDateString("en-CA"), strokes }
        : (await later(() => call<{ drawing: Drawing }>("POST", "/api/companion/drawings", { strokes }))).drawing;
      const cur = live.current;
      const next = { ...cur, drawings: [drawing, ...cur.drawings], things: { ...cur.things, [`tranh:${drawing.id}`]: drawingThing(drawing) } };
      put(next);
      if (local) keep(next);
      return drawing.id;
    } catch { setSaveError(true); return null; }
  }, [mode, put, keep]);

  const dropDrawing = useCallback(async (id: string): Promise<boolean> => {
    if (!live.current) return false;
    setSaveError(false);
    const local = key.current !== null || mode === "demo";
    try {
      if (!local) {
        void flush(); // lần lưu phòng đang chờ đi trước, lệnh xóa sẽ gỡ tranh ra sau
        await later(() => call("DELETE", `/api/companion/drawings?id=${encodeURIComponent(id)}`));
      }
      const cur = live.current;
      const ref: Ref = `tranh:${id}`;
      const things = { ...cur.things };
      delete things[ref];
      const spots = Object.fromEntries(Object.entries(cur.room.spots).filter(([, r]) => r !== ref));
      const next = { ...cur, things, room: { ...cur.room, spots }, drawings: cur.drawings.filter((d) => d.id !== id) };
      put(next);
      if (waiting.current) waiting.current.room = { ...waiting.current.room, spots: Object.fromEntries(Object.entries(waiting.current.room.spots).filter(([, r]) => r !== ref)) };
      if (local) keep(next);
      return true;
    } catch { setSaveError(true); return false; }
  }, [mode, put, keep, flush]);

  return { data, failed, saveError, reload: load, save, addDrawing, dropDrawing };
}
