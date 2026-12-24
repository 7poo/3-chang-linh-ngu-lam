"use client";
// Trạng thái của cuốn sổ nằm trên địa chỉ (?xem=nam|thang|ngay&ngay=YYYY-MM-DD&mang=…&mon=…) nên nút Lùi của trình duyệt giữ đúng chỗ.
// Tải dữ liệu qua useStore().journal; quyền do máy chủ quyết định, cờ journal=false là đang tắt.
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ApiError, friendly } from "@/lib/api";
import { isAspect, type Aspect } from "@/lib/growth-catalog";
import { addDays, addMonths, monthDays, monthRange, type JourneyEvent } from "@/lib/growth";
import type { RangeResult, YearResult } from "@/lib/journal-client";
import { today, useStore } from "@/lib/store";
import { isDay } from "./dates";

export type Level = "nam" | "thang" | "ngay";
export type Place = { level: Level; day: string; aspect: Aspect | null; subject: string | null };

export function usePlace() {
  const params = useSearchParams(), router = useRouter(), path = usePathname();
  const level = (["nam", "thang", "ngay"] as const).find((x) => x === params.get("xem")) ?? "thang";
  const raw = params.get("ngay"), aspect = params.get("mang");
  const place: Place = { level, day: isDay(raw) ? raw : today(), aspect: isAspect(aspect) ? aspect : null, subject: params.get("mon") };
  const href = useCallback((next: Partial<Place>) => {
    const p = { ...place, ...next };
    const q = new URLSearchParams({ xem: p.level, ngay: p.day });
    if (p.aspect) q.set("mang", p.aspect);
    if (p.aspect && p.subject) q.set("mon", p.subject);
    return `${path}?${q}`;
  }, [path, place.level, place.day, place.aspect, place.subject]); // eslint-disable-line react-hooks/exhaustive-deps
  const go = useCallback((next: Partial<Place>, replace = false) => {
    const url = href(next);
    if (replace) router.replace(url, { scroll: false }); else router.push(url, { scroll: next.aspect !== undefined || next.level !== undefined });
  }, [href, router]);
  return { place, go };
}

/** Lùi/tới một nấc thời gian; không đi quá hôm nay. */
export function step(level: Level, day: string, dir: 1 | -1): string {
  if (level === "ngay") return addDays(day, dir);
  if (level === "nam") return `${+day.slice(0, 4) + dir}-${day.slice(5, 7)}-01`;
  const m = addMonths(day.slice(0, 7), dir);
  return `${m}-${String(Math.min(+day.slice(8, 10), monthDays(m))).padStart(2, "0")}`;
}
export const atEnd = (level: Level, day: string) => (level === "ngay" ? day >= today() : level === "thang" ? day.slice(0, 7) >= today().slice(0, 7) : day.slice(0, 4) >= today().slice(0, 4));

export type Load<T> = { state: "loading" } | { state: "off" } | { state: "error"; message: string } | { state: "ok"; data: T };

function useLoad<T extends { journal: boolean }>(key: string | null, fetcher: () => Promise<T>) {
  const [res, setRes] = useState<{ key: string; load: Load<T> } | null>(null);
  const [tick, setTick] = useState(0);
  const reload = useCallback(() => setTick((n) => n + 1), []);
  useEffect(() => {
    if (!key) return;
    let alive = true;
    fetcher().then(
      (data) => { if (alive) setRes({ key, load: data.journal ? { state: "ok", data } : { state: "off" } }); },
      (e) => {
        if (!alive) return;
        const off = e instanceof ApiError && (e.code === "consent_revoked" || e.code === "purpose_denied" || e.code === "consent_missing");
        setRes({ key, load: off ? { state: "off" } : { state: "error", message: friendly(e) } });
      });
    return () => { alive = false; };
  }, [key, tick]); // eslint-disable-line react-hooks/exhaustive-deps
  // Khóa khác (đổi con, đổi tháng): không bao giờ hiện dữ liệu cũ. Tải lại cùng khóa (sau khi ghi): giữ hình cũ cho đỡ nháy.
  const load: Load<T> = res && res.key === key ? res.load : { state: "loading" };
  const retry = useCallback(() => { setRes(null); reload(); }, [reload]);
  return { load, reload, retry };
}

export function useRange(month: string, enabled: boolean) {
  const { journal, activeChildId, mode, tasks } = useStore();
  const key = enabled ? `${mode}:${activeChildId}:${month}${mode === "demo" ? `:${tasks.length}` : ""}` : null;
  return useLoad<RangeResult>(key, () => journal.listMoments(monthRange(month)));
}
export function useYear(year: number, aspect: Aspect | null, enabled: boolean) {
  const { journal, activeChildId, mode, tasks } = useStore();
  const key = enabled ? `${mode}:${activeChildId}:${year}:${aspect ?? ""}${mode === "demo" ? `:${tasks.length}` : ""}` : null;
  return useLoad<YearResult>(key, () => journal.yearSummary(year, aspect ?? undefined));
}
export const withText = (events: JourneyEvent[]) => events.filter((e) => e.text);

/** true khi chỗ quá hẹp hoặc chữ phóng to: cảnh vẽ đổi thành danh sách dọc (docs/29 mục 9.6). */
export function useNarrow(): [(el: HTMLElement | null) => void, boolean] {
  const [el, setEl] = useState<HTMLElement | null>(null);
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    if (!el) return;
    const check = () => setNarrow(el.clientWidth / parseFloat(getComputedStyle(el).fontSize) < 17);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    const mo = new MutationObserver(check);
    mo.observe(document.head, { childList: true, subtree: true });
    mo.observe(document.documentElement, { attributes: true });
    return () => { ro.disconnect(); mo.disconnect(); };
  }, [el]);
  return [setEl, narrow];
}
