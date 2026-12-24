"use client";
// Thời khóa biểu và cặp của CON. Máy chủ là nơi lưu; bản demo giữ trong tab, không gọi /api.
import { useCallback, useEffect, useRef, useState } from "react";
import { call } from "./api.ts";
import { EMPTY_BAG, type BagView, type SubjectId } from "./bag.ts";

const DEMO_KEY = "lac-bag-demo";
const demoRead = (): BagView => {
  try { return { ...EMPTY_BAG, ...(JSON.parse(sessionStorage.getItem(DEMO_KEY) ?? "{}") as Partial<BagView>) }; } catch { return EMPTY_BAG; }
};
const demoWrite = (v: BagView) => { try { sessionStorage.setItem(DEMO_KEY, JSON.stringify(v)); } catch { /* demo */ } };

export function useBag(mode: "api" | "demo", enabled: boolean) {
  const [view, setView] = useState<BagView | null>(null);
  const [failed, setFailed] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const live = useRef<BagView>(EMPTY_BAG);
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const put = (v: BagView) => { live.current = v; setView(v); };

  const load = useCallback(async () => {
    setFailed(false);
    try { put(mode === "demo" ? demoRead() : await call<BagView>("GET", "/api/bag")); }
    catch { setFailed(true); }
  }, [mode]);
  useEffect(() => { if (enabled) void load(); }, [enabled, load]);

  /** Hiện ngay rồi ghi lần lượt; ghi hỏng thì tải lại cho đúng với máy chủ và báo. */
  const save = useCallback((next: BagView, path: "day" | "packed", body: unknown) => {
    put(next);
    setSaveError(false);
    if (mode === "demo") return demoWrite(next);
    queue.current = queue.current.then(() => call("PUT", `/api/bag/${path}`, body)).catch(async () => { setSaveError(true); await load(); });
  }, [mode, load]);

  const setDay = useCallback((weekday: number, subjects: SubjectId[]) =>
    save({ ...live.current, days: { ...live.current.days, [weekday]: subjects } }, "day", { weekday, subjects }), [save]);
  const setPacked = useCallback((for_date: string, items: string[]) =>
    save({ ...live.current, packed: { for_date, items } }, "packed", { for_date, items }), [save]);

  return { view, failed, saveError, reload: load, setDay, setPacked };
}
