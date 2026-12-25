"use client";
// Linh vật Lạc. Mặc định trang trí (alt rỗng); truyền `alt` khi ảnh mang thông tin.
import { useEffect, useState, type ReactNode } from "react";
import { prefersReducedMotion, useReducedMotion, useVoiceActivity } from "@/lib/motion";
import s from "./lac.module.css";

export type LacPose = "avatar" | "welcome" | "hint" | "success";
export type LacActivity = "idle" | "thinking" | "speaking" | "listening" | "celebrating";

interface EyeSpec {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  rot: number;
}

// Verified against 640x700 pixel bounds of web/public/lac/welcome.webp and hint.webp.
const BLINK_SPEC: Record<"welcome" | "hint", { fill: string; left: EyeSpec; right: EyeSpec }> = {
  welcome: {
    fill: "#f43629",
    left: { cx: 248, cy: 188, rx: 21, ry: 22, rot: 14 },
    right: { cx: 338, cy: 210, rx: 29, ry: 22, rot: 14 },
  },
  hint: {
    fill: "#f3422f",
    left: { cx: 253, cy: 181, rx: 20, ry: 22, rot: 12 },
    right: { cx: 336, cy: 203, rx: 29, ry: 22, rot: 12 },
  },
};

function useNaturalBlink(enabled: boolean): boolean {
  const reduced = useReducedMotion();
  const [blinking, setBlinking] = useState(false);

  useEffect(() => {
    if (!enabled || reduced || prefersReducedMotion()) {
      setBlinking(false);
      return;
    }

    let waitTimer: ReturnType<typeof setTimeout> | undefined;
    let closeTimer: ReturnType<typeof setTimeout> | undefined;
    let cancelled = false;

    const scheduleNext = () => {
      const delay = 3400 + Math.random() * 2200;
      waitTimer = setTimeout(() => {
        if (cancelled || prefersReducedMotion()) return;
        setBlinking(true);
        closeTimer = setTimeout(() => {
          if (cancelled) return;
          setBlinking(false);
          scheduleNext();
        }, 160);
      }, delay);
    };

    scheduleNext();

    return () => {
      cancelled = true;
      if (waitTimer !== undefined) clearTimeout(waitTimer);
      if (closeTimer !== undefined) clearTimeout(closeTimer);
      setBlinking(false);
    };
  }, [enabled, reduced]);

  return blinking;
}

function EyeLid({ eye, fill }: { eye: EyeSpec; fill: string }) {
  const { cx, cy, rx, ry, rot } = eye;
  const x1 = cx - rx * 0.72;
  const x2 = cx + rx * 0.72;
  const yBase = cy + ry * 0.12;
  const yCtrl = cy - ry * 0.42;
  return (
    <g transform={`rotate(${rot} ${cx} ${cy})`}>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={fill} />
      <path
        d={`M ${x1} ${yBase} Q ${cx} ${yCtrl} ${x2} ${yBase}`}
        fill="none"
        stroke="#4b120a"
        strokeWidth="5.5"
        strokeLinecap="round"
      />
    </g>
  );
}

export function Lac({
  pose = "welcome",
  size = 160,
  className = "",
  alt = "",
  activity,
}: {
  pose?: LacPose;
  size?: number;
  className?: string;
  alt?: string;
  activity?: LacActivity;
}) {
  const voiceActivity = useVoiceActivity();
  const fullBody = pose !== "avatar" && size >= 64;
  const effectiveActivity: LacActivity =
    activity ??
    (fullBody && (voiceActivity === "speaking" || voiceActivity === "listening")
      ? voiceActivity
      : pose === "success"
        ? "celebrating"
        : "idle");

  const canBlink = (pose === "welcome" || pose === "hint") && size >= 64;
  const blinking = useNaturalBlink(canBlink);
  const blinkSpec = canBlink ? BLINK_SPEC[pose] : null;

  const isVoiceActive = effectiveActivity === "speaking" || effectiveActivity === "listening";
  const isThinking = effectiveActivity === "thinking";
  const isCelebrating = effectiveActivity === "celebrating";

  const bodyMotionClass =
    pose === "avatar"
      ? ""
      : isCelebrating
        ? s.bodyCelebrating
        : isVoiceActive
          ? s.bodySpeaking
          : fullBody
            ? s.bodyBreathing
            : "";

  return (
    <i className={`${s.rig} ${className}`.trim()} data-lac-activity={effectiveActivity}>
      {fullBody && (
        <i
          aria-hidden="true"
          className={`${s.shadow} ${!isCelebrating ? s.shadowBreathing : ""}`.trim()}
        />
      )}

      {isVoiceActive && (
        <svg className={s.soundRingsOverlay} viewBox="0 0 200 200" aria-hidden="true">
          <circle
            cx="100"
            cy="102"
            r="74"
            className={`${s.soundRing} ${effectiveActivity === "listening" ? s.soundRingListening : ""}`.trim()}
          />
          <circle
            cx="100"
            cy="102"
            r="74"
            className={`${s.soundRing} ${s.soundRingSecond} ${effectiveActivity === "listening" ? s.soundRingListening : ""}`.trim()}
          />
        </svg>
      )}

      <i className={`${s.body} ${bodyMotionClass}`.trim()}>
        <img
          src={`/lac/${pose}.webp`}
          alt={alt}
          aria-hidden={alt ? undefined : true}
          className="lac"
          style={{ width: size }}
        />

        {blinkSpec && blinking && (
          <svg className={s.blinkOverlay} viewBox="0 0 640 700" aria-hidden="true">
            <g className={s.blinkGroup}>
              <EyeLid eye={blinkSpec.left} fill={blinkSpec.fill} />
              <EyeLid eye={blinkSpec.right} fill={blinkSpec.fill} />
            </g>
          </svg>
        )}
      </i>

      {isThinking && (
        <svg className={s.thoughtOverlay} viewBox="0 0 64 48" aria-hidden="true">
          <circle cx="9" cy="40" r="3" fill="#fff" stroke="#253653" strokeWidth="2" />
          <circle cx="17" cy="34" r="4.5" fill="#fff" stroke="#253653" strokeWidth="2" />
          <path
            d="M22 30h26a11 11 0 0 0 2-21.8A13 13 0 0 0 25.5 7.5 10.5 10.5 0 0 0 22 30Z"
            fill="#fff"
            stroke="#253653"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <circle cx="27" cy="19" r="2.6" className={s.thoughtDot} />
          <circle cx="36" cy="19" r="2.6" className={`${s.thoughtDot} ${s.thoughtDot2}`} />
          <circle cx="45" cy="19" r="2.6" className={`${s.thoughtDot} ${s.thoughtDot3}`} />
        </svg>
      )}

      {isCelebrating && pose !== "avatar" && (
        <svg className={s.sparkleOverlay} viewBox="0 0 640 700" aria-hidden="true">
          <path
            className={s.sparkle}
            d="M148 92 L156 114 L178 122 L156 130 L148 152 L140 130 L118 122 L140 114 Z"
            fill="#ffc53d"
          />
          <path
            className={`${s.sparkle} ${s.sparkleDelay1}`}
            d="M492 104 L499 122 L517 129 L499 136 L492 154 L485 136 L467 129 L485 122 Z"
            fill="#ff8748"
          />
          <path
            className={`${s.sparkle} ${s.sparkleDelay2}`}
            d="M524 236 L530 250 L544 256 L530 262 L524 276 L518 262 L504 256 L518 250 Z"
            fill="#ffc53d"
          />
          <path
            className={`${s.sparkle} ${s.sparkleDelay1}`}
            d="M114 232 L119 244 L131 249 L119 254 L114 266 L109 254 L97 249 L109 244 Z"
            fill="#3a78c2"
          />
          <circle className={`${s.sparkle} ${s.sparkleDelay2}`} cx="322" cy="56" r="8" fill="#ffc53d" />
        </svg>
      )}
    </i>
  );
}

/** Lạc kèm bong bóng lời thoại. */
export function LacSays({
  pose = "hint",
  children,
  size = 112,
  activity,
}: {
  pose?: LacPose;
  children: ReactNode;
  size?: number;
  activity?: LacActivity;
}) {
  return (
    <div className="says">
      <Lac pose={pose} size={size} activity={activity} />
      <div className="bubble" role="status">{children}</div>
    </div>
  );
}
