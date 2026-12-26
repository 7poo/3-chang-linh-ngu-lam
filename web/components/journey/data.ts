"use client";
// Đọc ghi hành trình qua các đường ở docs/39. Lỗi thì báo và cho thử lại, không bịa dữ liệu.
import { useCallback, useEffect, useState } from "react";
import { todayKey } from "./words";
import { call } from "@/lib/api";
import { demoJourney } from "@/lib/lac/journey-client";
import type { Mood, ParentReply } from "@/lib/growth-catalog";
import { createNote, deleteEntry, markSeen, replyTo, shareMine } from "@/lib/journal-client";
import type { SavedGame } from "@/lib/lac/contract";
import type { Next } from "@/lib/lac/journey";
import type { DayView, Hello, JourneyView } from "./types";

type Loaded<T> = { data: T | null; failed: boolean; reload: () => void };

/** `url` null là chưa cần tải. Tải lại khi quay lại thẻ. */
function useGet<T>(url: string | null, pick: (r: unknown) => T = (r) => r as T): Loaded<T> {
  const [state, setState] = useState<{ url: string; data: T | null; failed: boolean } | null>(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!url) return;
    let alive = true;
    const load = () => {
      if (document.visibilityState !== "visible") return;
      call<unknown>("GET", url).then(
        (r) => { if (alive) setState({ url, data: pick(r), failed: false }); },
        () => { if (alive) setState((s) => (s?.url === url && s.data ? s : { url, data: null, failed: true })); },
      );
    };
    load();
    window.addEventListener("focus", load);
    document.addEventListener("visibilitychange", load);
    return () => { alive = false; window.removeEventListener("focus", load); document.removeEventListener("visibilitychange", load); };
  }, [url, n]); // eslint-disable-line react-hooks/exhaustive-deps
  const reload = useCallback(() => setN((x) => x + 1), []);
  const mine = state && state.url === url ? state : null;
  return { data: mine?.data ?? null, failed: !!mine?.failed, reload };
}

const q = (childId: string | null) => `child=${encodeURIComponent(childId ?? "")}`;

/** Mã "demo": bản demo tĩnh, dùng bộ dữ liệu giả 60 ngày, không gọi máy chủ. */
let fake: ReturnType<typeof demoJourney> | null = null;
export const demoData = () => (fake ??= demoJourney(todayKey()));

export function useJourney(childId: string | null, from: string, to: string): Loaded<JourneyView> {
  const real = useGet<JourneyView>(childId && childId !== "demo" ? `/api/lac/journey?${q(childId)}&from=${from}&to=${to}` : null);
  return childId === "demo" ? { data: demoData().view(from, to), failed: false, reload: real.reload } : real;
}
export function useDay(childId: string | null, day: string): Loaded<DayView> {
  const real = useGet<DayView>(childId && childId !== "demo" ? `/api/lac/journey/day?${q(childId)}&day=${day}` : null);
  return childId === "demo" ? { data: demoData().day(day), failed: false, reload: real.reload } : real;
}
export const useNext = (on: boolean) => useGet<{ hello: Hello; next: Next[] }>(on ? "/api/lac/journey/hello" : null);
/** Trò đã cất, để lấy hình thật. Ba mẹ truyền `child`. */
export const useGames = (childId: string | null, asParent = false) =>
  useGet<SavedGame[]>(childId ? `/api/lac/games${asParent ? `?${q(childId)}` : ""}` : null, (r) => (r as { games: SavedGame[] }).games);

export type MineEntry = { id: string; author: "parent" | "child"; kind: "moment" | "mood" | "reflection"; mood: Mood | null; text: string; happenedOn: string; time?: string | null; reply?: ParentReply | null; answers?: { happy: string; hard: string; try: string } };
export const useMine = (on: boolean) => useGet<MineEntry[]>(on ? "/api/journal/mine" : null, (r) => (r as { entries: MineEntry[] }).entries);

export const shareMood = (mood: Mood, text = "") => shareMine({ kind: "mood", mood, ...(text ? { text } : {}) });
export const removeEntry = (id: string) => deleteEntry(id);
export const replyEntry = (id: string, reply: ParentReply | null) => replyTo(id, reply);
export const seenMail = () => markSeen();
/** Người đọc chọn TRƯỚC khi lưu; mặc định "parents" (chỉ ba mẹ). */
export const addNote = (childId: string, text: string, day: string, visibility: "parents" | "shared" = "parents") =>
  createNote(childId, { text, aspect: "ki_nang", topic: null, marker: "thuong", visibility, happened_on: day });
