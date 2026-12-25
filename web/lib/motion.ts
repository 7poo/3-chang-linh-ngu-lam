"use client";

import {
  createContext,
  createElement,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const mql = window.matchMedia(REDUCED_MOTION_QUERY);
    setReduced(mql.matches);

    const onChange = (event: MediaQueryListEvent) => {
      setReduced(event.matches);
    };

    if (typeof mql.addEventListener === "function") {
      mql.addEventListener("change", onChange);
      return () => {
        mql.removeEventListener("change", onChange);
      };
    }

    const legacyMql = mql as MediaQueryList & {
      addListener?: (listener: (event: MediaQueryListEvent) => void) => void;
      removeListener?: (listener: (event: MediaQueryListEvent) => void) => void;
    };
    if (typeof legacyMql.addListener === "function") {
      legacyMql.addListener(onChange);
      return () => {
        legacyMql.removeListener?.(onChange);
      };
    }
  }, []);

  return reduced;
}

export type VoiceActivity = "idle" | "speaking" | "listening";

interface VoiceActivityContextValue {
  activity: VoiceActivity;
  report: (id: symbol, state: VoiceActivity) => void;
}

const VoiceActivityContext = createContext<VoiceActivityContextValue | null>(null);

function deriveVoiceActivity(reporters: Map<symbol, VoiceActivity>): VoiceActivity {
  let hasListening = false;
  for (const state of reporters.values()) {
    if (state === "speaking") return "speaking";
    if (state === "listening") hasListening = true;
  }
  return hasListening ? "listening" : "idle";
}

export function VoiceActivityProvider({ children }: { children: ReactNode }) {
  const reportersRef = useRef<Map<symbol, VoiceActivity>>(new Map());
  const [activity, setActivity] = useState<VoiceActivity>("idle");

  const report = useCallback((id: symbol, state: VoiceActivity) => {
    const map = reportersRef.current;
    if (state === "idle") {
      map.delete(id);
    } else {
      map.set(id, state);
    }
    const next = deriveVoiceActivity(map);
    setActivity((prev) => (prev === next ? prev : next));
  }, []);

  const value = useMemo<VoiceActivityContextValue>(
    () => ({ activity, report }),
    [activity, report],
  );

  return createElement(VoiceActivityContext.Provider, { value }, children);
}

export function useVoiceActivity(): VoiceActivity {
  const ctx = useContext(VoiceActivityContext);
  return ctx ? ctx.activity : "idle";
}

export function useReportVoiceActivity(active: VoiceActivity): void {
  const ctx = useContext(VoiceActivityContext);
  const report = ctx?.report;
  const [id] = useState<symbol>(() => Symbol("voice-activity"));

  useEffect(() => {
    if (!report) return;
    report(id, active);
  }, [report, id, active]);

  useEffect(() => {
    if (!report) return;
    return () => {
      report(id, "idle");
    };
  }, [report, id]);
}

interface PillMetrics {
  x: number;
  y: number;
  w: number;
  h: number;
}

const EMPTY_STYLE: CSSProperties = {};

function roundPx(value: number): number {
  return Math.round(value * 100) / 100;
}

export function useSlidingPill(
  containerRef: RefObject<HTMLElement | null>,
  activeSelector: string,
  deps: ReadonlyArray<unknown> = [],
): { ready: boolean; style: CSSProperties } {
  const [metrics, setMetrics] = useState<PillMetrics | null>(null);

  useIsomorphicLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) {
      setMetrics((prev) => (prev === null ? prev : null));
      return;
    }

    let cancelled = false;
    let rafId: number | null = null;

    const measure = () => {
      if (cancelled) return;
      const el = containerRef.current;
      if (!el) {
        setMetrics((prev) => (prev === null ? prev : null));
        return;
      }
      const active = el.querySelector<HTMLElement>(activeSelector);
      if (!active) {
        setMetrics((prev) => (prev === null ? prev : null));
        return;
      }

      const cRect = el.getBoundingClientRect();
      const rect = active.getBoundingClientRect();
      const w = roundPx(rect.width);
      const h = roundPx(rect.height);

      if (w > 0 && h > 0) {
        const x = roundPx(rect.left - cRect.left - el.clientLeft + el.scrollLeft);
        const y = roundPx(rect.top - cRect.top - el.clientTop + el.scrollTop);
        setMetrics((prev) =>
          prev && prev.x === x && prev.y === y && prev.w === w && prev.h === h
            ? prev
            : { x, y, w, h },
        );
      } else {
        setMetrics((prev) => (prev === null ? prev : null));
      }
    };

    measure();
    if (typeof window !== "undefined" && typeof window.requestAnimationFrame === "function") {
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        measure();
      });
    }

    if (typeof document !== "undefined" && "fonts" in document && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) measure();
      }).catch(() => {});
    }

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(() => {
        measure();
      });
      ro.observe(container);
      const initialActive = container.querySelector<HTMLElement>(activeSelector);
      if (initialActive) {
        ro.observe(initialActive);
      }
    }

    const onResize = () => measure();
    if (typeof window !== "undefined") {
      window.addEventListener("resize", onResize, { passive: true });
    }

    return () => {
      cancelled = true;
      if (rafId !== null && typeof window !== "undefined") {
        window.cancelAnimationFrame(rafId);
      }
      ro?.disconnect();
      if (typeof window !== "undefined") {
        window.removeEventListener("resize", onResize);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [containerRef, activeSelector, ...deps]);

  const style = useMemo<CSSProperties>(() => {
    if (!metrics) return EMPTY_STYLE;
    return {
      "--pill-x": `${metrics.x}px`,
      "--pill-y": `${metrics.y}px`,
      "--pill-w": `${metrics.w}px`,
      "--pill-h": `${metrics.h}px`,
    } as CSSProperties;
  }, [metrics]);

  return { ready: metrics !== null, style };
}

export function flyImageToTarget(
  fromEl: Element | null,
  toEl: Element | null,
  imgSrc: string,
  opts?: { duration?: number; size?: number },
): void {
  if (
    typeof document === "undefined" ||
    !fromEl ||
    !toEl ||
    !imgSrc ||
    prefersReducedMotion()
  ) {
    return;
  }

  const fromRect = fromEl.getBoundingClientRect();
  const toRect = toEl.getBoundingClientRect();
  if (
    (fromRect.width === 0 && fromRect.height === 0) ||
    (toRect.width === 0 && toRect.height === 0)
  ) {
    return;
  }

  const duration = Math.max(1, opts?.duration ?? 260);
  const size = Math.max(1, opts?.size ?? 56);

  const startX = fromRect.left + fromRect.width / 2 - size / 2;
  const startY = fromRect.top + fromRect.height / 2 - size / 2;
  const endX = toRect.left + toRect.width / 2 - size / 2;
  const endY = toRect.top + toRect.height / 2 - size / 2;

  const lift = 76;
  const midX = (startX + endX) / 2;
  const midY = Math.min(startY, endY) - lift;
  const pcY = 2 * midY - 0.5 * (startY + endY);
  const tLate = 0.82;
  const omt = 1 - tLate;
  const lateX = omt * omt * startX + 2 * omt * tLate * midX + tLate * tLate * endX;
  const lateY = omt * omt * startY + 2 * omt * tLate * pcY + tLate * tLate * endY;

  const img = document.createElement("img");
  img.src = imgSrc;
  img.alt = "";
  img.setAttribute("aria-hidden", "true");
  img.draggable = false;
  img.style.position = "fixed";
  img.style.left = "0";
  img.style.top = "0";
  img.style.width = `${size}px`;
  img.style.height = `${size}px`;
  img.style.objectFit = "contain";
  img.style.pointerEvents = "none";
  img.style.zIndex = "9999";
  img.style.willChange = "transform, opacity";
  img.style.margin = "0";

  document.body.appendChild(img);

  let cleaned = false;
  let timerId: ReturnType<typeof setTimeout> | undefined;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    if (timerId !== undefined) {
      clearTimeout(timerId);
    }
    img.remove();
  };

  if (typeof img.animate !== "function") {
    cleanup();
    return;
  }

  try {
    const anim = img.animate(
      [
        {
          transform: `translate3d(${startX}px, ${startY}px, 0) scale(1)`,
          opacity: 1,
          offset: 0,
        },
        {
          transform: `translate3d(${midX}px, ${midY}px, 0) scale(1.12)`,
          opacity: 1,
          offset: 0.5,
        },
        {
          transform: `translate3d(${lateX}px, ${lateY}px, 0) scale(0.74)`,
          opacity: 0.88,
          offset: tLate,
        },
        {
          transform: `translate3d(${endX}px, ${endY}px, 0) scale(0.55)`,
          opacity: 0,
          offset: 1,
        },
      ],
      {
        duration,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        fill: "forwards",
      },
    );
    anim.onfinish = cleanup;
    anim.oncancel = cleanup;
    timerId = setTimeout(cleanup, duration + 120);
  } catch {
    cleanup();
  }
}
