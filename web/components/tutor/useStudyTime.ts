"use client";

import { useEffect } from "react";
import { expectHeader, newKey } from "@/lib/api";
import { useStore } from "@/lib/store";

/** Ước lượng thời gian màn bài học hiện và có hoạt động gần đây. */
export function useStudyTime(): void {
  const { auth, consent, mode } = useStore();
  const who = auth.status === "child" ? auth.childId : null;
  const enabled = mode !== "demo" && !!who && !!consent.guidance && !!consent.growthJournal;
  useEffect(() => {
    if (!enabled) return;
    const expected = expectHeader();
    let activeAt = Date.now(), last = activeAt, pending = 0;
    const send = () => {
      const seconds = Math.min(15, Math.floor(pending / 1000));
      if (!seconds || !expected || expectHeader() !== expected) return;
      pending -= seconds * 1000;
      void fetch("/api/lac/journey/study-time", {
        method: "POST", credentials: "same-origin", keepalive: true,
        headers: { "content-type": "application/json", "x-lac-expect": expected },
        body: JSON.stringify({ key: newKey(), seconds, endedAt: Date.now() }),
      }).catch(() => {});
    };
    const tick = () => {
      const t = Date.now();
      if (document.visibilityState === "visible") pending += Math.max(0, Math.min(t, activeAt + 60_000) - last);
      last = t;
      if (pending >= 15_000) send();
    };
    const activity = () => { tick(); activeAt = Date.now(); };
    const visibility = () => { last = Date.now(); if (document.visibilityState === "hidden") send(); else activeAt = last; };
    const events = ["pointerdown", "keydown", "touchstart"] as const;
    events.forEach((event) => window.addEventListener(event, activity, { passive: true }));
    document.addEventListener("visibilitychange", visibility);
    const timer = window.setInterval(tick, 1000);
    return () => {
      tick(); send(); window.clearInterval(timer);
      events.forEach((event) => window.removeEventListener(event, activity));
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [enabled, who]);
}
