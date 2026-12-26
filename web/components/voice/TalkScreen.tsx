"use client";
// Màn nói chuyện toàn màn (docs/40, mẫu màn 8): bảng của bước ở trên, Lạc ở giữa, một nút to ở dưới.
import { useEffect, useRef, type ReactNode } from "react";
import { Icon } from "@/components/Icon";
import { Lac } from "@/components/Lac";
import { Dialog } from "@/components/lac/Dialog";
import { WHY, type Talk } from "./machine.ts";
import css from "./voice.module.css";

const SHAPE = [.35, .55, .75, .9, 1, .85, 1, .95, .7, .5, .3];

/** Sóng theo độ to thật của mic: mỗi nhịp đo đẩy sóng đi một nấc. Vẽ thẳng vào DOM, không vẽ lại cả màn. */
function Wave({ meter }: { meter: (f: (x: number) => void) => () => void }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const past = SHAPE.map(() => 0);
    return meter((x) => {
      past.pop(); past.unshift(x);
      const box = ref.current;
      if (!box) return;
      box.dataset.level = x.toFixed(2);
      [...box.children].forEach((bar, i) => { (bar as HTMLElement).style.height = `${6 + 40 * SHAPE[i] * (past[Math.abs(i - 5)] * .5 + x * .5)}px`; });
    });
  }, [meter]);
  return <span ref={ref} className={css.wave} aria-hidden="true" data-testid="wave">{SHAPE.map((_, i) => <i key={i} />)}</span>;
}

type Props = {
  state: Talk;
  /** Lời Lạc đang nói hoặc vừa nói. */
  caption: string;
  /** Chữ nghe được trong lúc con còn đang nói (bộ nghe trong máy). */
  partial: string;
  board?: ReactNode;
  extra?: ReactNode;
  /** Lạc không đọc được thành tiếng. */
  mute: boolean;
  meter: (f: (x: number) => void) => () => void;
  onInterrupt: () => void; onDone: () => void; onListen: () => void; onRest: () => void; onReplay: () => void;
  onYes: () => void; onNo: () => void; onType: () => void; onClose: () => void; onAdult: () => void;
};

export function TalkScreen({ state, caption, partial, board, extra, mute, meter, onInterrupt, onDone, onListen, onRest, onReplay, onYes, onNo, onType, onClose, onAdult }: Props) {
  const { phase } = state;
  const activity = phase === "speaking" ? "speaking" : phase === "thinking" ? "thinking" : phase === "listening" ? "listening" : "idle";
  const main = phase === "listening" ? { icon: "check" as const, label: "Mình nói xong rồi", go: onDone }
    : phase === "thinking" ? { icon: "refresh" as const, label: "Sai rồi, nói lại", go: onInterrupt }
    : phase === "speaking" ? { icon: "mic" as const, label: "Ngắt lời", go: onInterrupt }
    : { icon: "mic" as const, label: "Nói tiếp", go: onListen };
  return (
    <Dialog label="Nói chuyện với Lạc" className={css.full} onClose={onClose}>
      <div className={`${css.talk} ${board ? css.withBoard : ""}`} data-testid="talk" data-phase={phase}>
        <header className={css.head}>
          <button type="button" className={css.icon} aria-label="Đóng màn nói chuyện" onClick={onClose}><Icon name="close" size={26} /></button>
          <h2>Nói chuyện với Lạc</h2>
          <button type="button" className={css.type} onClick={onType}>Gõ</button>
        </header>
        {board && <div className={css.board}>{board}</div>}
        <div className={css.middle}>
          <button type="button" className={css.lac} aria-label={phase === "speaking" ? "Chạm Lạc để ngắt và nói" : "Chạm Lạc để nói"} onClick={phase === "cant" ? onType : phase === "listening" ? undefined : onInterrupt}>
            <Lac pose={phase === "thinking" || phase === "listening" ? "hint" : "welcome"} size={board ? 112 : 176} activity={activity} />
          </button>
          <div className={css.status} role="status">
            {phase === "listening" && <p className={css.title}>Con nói đi, mình nghe</p>}
            {phase === "thinking" && <p className={css.dots}><i /><i /><i /><span className="sr-only">Lạc đang nghĩ</span></p>}
            {phase === "speaking" && <p className={css.caption} data-testid="caption">{caption}</p>}
            {phase === "resting" && <p className={css.title}>Chạm khi muốn nói tiếp</p>}
            {phase === "confirm" && (
              <>
                <p className={css.title} data-testid="confirm">Con nói <b data-user-text="" data-long={state.value.length > 8 || undefined}>{state.value}</b> đúng không?</p>
                <p className={css.sub}>Nói “đúng” hoặc “không phải”, hay chạm nút.</p>
              </>
            )}
            {phase === "cant" && (
              <>
                <p className={css.title} data-testid="why">{WHY[state.why!].child}</p>
                <p className={css.parent}>{WHY[state.why!].parent}</p>
              </>
            )}
            {state.note === "network" && <p className={css.sub}>Mạng đang chậm, lát nữa con nói lại nhé.</p>}
          </div>
          {phase === "listening" && <><Wave meter={meter} />{partial && <p className={css.quote} data-user-text="">“{partial}”</p>}</>}
          {phase === "thinking" && <p className={css.quote} data-testid="heard" data-user-text="">“{state.heard}”</p>}
          {phase === "speaking" && <p className={css.sub}>Chạm Lạc để ngắt</p>}
          {phase === "resting" && caption && <p className={css.sub}>{caption}</p>}
          {mute && phase !== "cant" && <p className={css.sub}>Lạc đang không đọc thành tiếng, con đọc chữ nhé.</p>}
          {extra && <div className={css.extra}>{extra}</div>}
        </div>
        <footer className={css.foot}>
          {phase === "confirm" ? (
            <div className={css.yesno}>
              <button type="button" className={css.yes} onClick={onYes}><Icon name="check" size={28} strokeWidth={3} />Đúng</button>
              <button type="button" className={css.no} onClick={onNo}><Icon name="close" size={28} strokeWidth={3} />Không</button>
            </div>
          ) : phase === "cant" ? (
            <div className={css.yesno}><button type="button" className={css.yes} onClick={onType}><Icon name="pencil" size={26} />Gõ cho Lạc</button></div>
          ) : (
            <div className={css.controls}>
              <button type="button" className={css.side} disabled={phase === "resting"} onClick={onRest}><span><Icon name="pause" size={26} /></span>Nghỉ</button>
              <button type="button" className={css.main} onClick={main.go}><span><Icon name={main.icon} size={40} strokeWidth={2.6} /></span>{main.label}</button>
              <button type="button" className={css.side} disabled={!caption || phase === "speaking" || phase === "thinking"} onClick={onReplay}><span><Icon name="refresh" size={26} /></span>Nhắc lại</button>
            </div>
          )}
          <button type="button" className={css.adult} onClick={onAdult}><Icon name="family" size={22} />Cần người lớn</button>
        </footer>
      </div>
    </Dialog>
  );
}

/** Hàng luôn thấy ở màn Lạc và trong bài học: nút nói to, và lối gọi người lớn. */
export function TalkBar({ onTalk, onAdult }: { onTalk: () => void; onAdult: () => void }) {
  return (
    <div className={css.bar}>
      <button type="button" className={css.talkBtn} data-keep="" data-testid="talk-button" onClick={onTalk}><Icon name="mic" size={28} strokeWidth={2.4} />Nói với Lạc</button>
      <button type="button" className={css.help} data-keep="" onClick={onAdult}><Icon name="family" size={22} />Cần người lớn</button>
    </div>
  );
}
