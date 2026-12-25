import { Lac, type LacActivity, type LacPose } from "../Lac";
import s from "./visualB.module.css";
import { shortText } from "./logic-b.ts";

/** Biểu cảm theo trạng thái, dùng lại 4 pose có sẵn của Lạc. */
export type Mood = "greet" | "think" | "help" | "happy";
const POSE: Record<Mood, LacPose> = { greet: "welcome", think: "hint", help: "hint", happy: "success" };
const ACTIVITY: Partial<Record<Mood, LacActivity>> = { think: "thinking", happy: "celebrating" };

/** Lạc + MỘT câu ngắn (tối đa `maxWords` từ, mặc định 10). */
export function MascotSpeech({ mood = "greet", text, size = 96, big = false }: { mood?: Mood; text?: string; size?: number; big?: boolean }) {
  return (
    <div className={`${s.speech} ${big ? s.speechLg : ""}`}>
      <Lac pose={POSE[mood]} size={size} activity={ACTIVITY[mood]} />
      {text ? <div className={s.speechBubble} role="status">{shortText(text, 10)}</div> : null}
    </div>
  );
}
