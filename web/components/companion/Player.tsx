"use client";
// Màn chơi (docs/33): một trang tranh, một câu, rồi đúng một cách đi tiếp. Đường đi do máy chơi (engine) quyết, AI chỉ được thay lời.
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { FocusMode } from "@/components/child/FocusMode";
import { KidHeader } from "@/components/child/KidHeader";
import { Care, Held, useShare } from "@/components/growth/child/share";
import { Icon } from "@/components/Icon";
import { loadPack, type ScriptActivity } from "@/lib/companion/content";
import type { Companion } from "@/lib/companion/contract";
import { begin, fill, step, view } from "@/lib/companion/engine";
import { markPlayed } from "@/lib/companion/session";
import type { Move, RunState, Script, View } from "@/lib/companion/types";
import { useStore } from "@/lib/store";
import { ideasOf, isPrivate, replay, type Base } from "./play";
import { AdultSheet, SafetyStop } from "./SafetyStop";
import { SayInput } from "./SayInput";
import { Art, Stage } from "./Stage";
import { Tool } from "./tools";
import c from "./player.module.css";

type Props = {
  script: Script;
  initial: RunState | null;
  base: Base;
  companion: Companion | null;
  onExit(): void;
  /** Trang có thể nhận bước đi này thay màn chơi (Truyện ba món nhờ AI viết tiếp). Trả true là đã nhận. */
  onTake?(from: RunState, next: RunState): boolean;
  /** Gọi một lần mỗi khi một lượt chơi tới điểm kết. */
  onDone(state: RunState): void;
};

/** Một nhịp để bé thấy lời mình trước khi truyện đi tiếp. */
const ECHO_MS = 900;
const AI_WAIT_MS = 4000;

export function Player({ script, initial, base, companion, onExit, onTake, onDone }: Props) {
  const [state, setState] = useState<RunState>(() => initial ?? begin(script, base));
  const [echo, setEcho] = useState("");
  const [danger, setDanger] = useState(false);
  const [adult, setAdult] = useState(false);
  const speech = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const v = useMemo(() => view(script, state), [script, state]);
  const hidden = isPrivate(script.activity);

  // AI chỉ viết lại lời của nút có lời dặn. Chờ tối đa 4 giây, hỏng hay chậm thì dùng câu soạn sẵn.
  const spot = `${state.path.length}:${state.node}`;
  const useAi = !hidden && !!companion?.view?.ai && !!v.node.ai;
  const [ai, setAi] = useState<{ spot: string; text: string | null }>({ spot: "", text: null });
  const agent = useRef(companion?.agent);
  agent.current = companion?.agent;
  useEffect(() => {
    if (!useAi || !agent.current) return;
    let live = true;
    const use = (text: string | null) => { if (live) { live = false; setAi({ spot, text }); } };
    const t = setTimeout(() => use(null), AI_WAIT_MS);
    agent.current({ agent: "react", script: script.id, state }).then(
      (r) => { if (r.source === "danger") { if (live) setDanger(true); use(null); } else use(r.source === "ai" && r.text ? r.text : null); },
      () => use(null),
    );
    return () => { live = false; clearTimeout(t); };
  }, [useAi, spot]); // eslint-disable-line react-hooks/exhaustive-deps
  const thinking = useAi && ai.spot !== spot;
  const line = useAi && ai.spot === spot && ai.text ? ai.text : v.say;

  const finished = useRef(false);
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    if (!state.done) finished.current = false;
    else if (!finished.current) { finished.current = true; markPlayed(); done.current(state); }
  }, [state]);

  // Sang nút mới thì đưa tiêu điểm vào lời thoại: nút vừa bấm đã biến mất.
  useEffect(() => {
    if (!moved.current) return;
    speech.current?.closest("main")?.scrollTo({ top: 0 });
    speech.current?.focus({ preventScroll: true });
  }, [spot]);

  function go(next: RunState) {
    moved.current = true;
    setState(next);
  }
  function move(m: Move, words?: string) {
    if (echo) return;
    const next = step(script, state, m);
    if (next === state) return;
    if (!hidden) companion?.saveRun(next);
    if (!words) return go(next);
    setEcho(words);
    timer.current = setTimeout(() => { setEcho(""); if (!onTake?.(state, next)) go(next); }, ECHO_MS);
  }

  const story = script.activity === "phieu-luu";
  const before = story && !state.done && state.path.length > 1 ? replay(script, base, state, state.path.length - 1) : null;
  function back() {
    if (!before || echo) return;
    companion?.saveRun(before);
    go(before);
  }

  if (danger) return <SafetyStop onBack={() => setDanger(false)} />;

  const n = v.node;
  const f = (t: string) => fill(t, state.slots);
  const spoken = thinking ? "" : `${v.who ? `${v.who} nói: ` : ""}${line}`;

  return (
    <div className={c.player} data-player={script.id} data-node={state.node}>
      <FocusMode />
      <KidHeader title={script.title} onExit={onExit} say={spoken} adult={false}>
        <button type="button" className={`icon-btn ${c.hand}`} aria-label="Tìm người lớn" title="Tìm người lớn" onClick={() => setAdult(true)}><Icon name="hand" size={26} /></button>
      </KidHeader>
      {adult && <AdultSheet onClose={() => setAdult(false)} />}

      <Stage scene={v.scene} art={n.art ?? (v.end ? script.cover : undefined)} pose={n.pose} at={spot} compact={!!n.tool} />

      <div key={spot} ref={speech} tabIndex={-1} className={`${c.speech} ${v.who ? c.other : ""}`} aria-live="polite">
        {v.who && <span className={c.who}>{v.who}</span>}
        {thinking
          ? <p className={c.thinking}>Lạc đang nghĩ<i /><i /><i /></p>
          : <p className={c.line}>{line}</p>}
      </div>

      {n.help && !thinking && (
        <div className={c.help} data-help="">
          {/* Liên kết thật, nhưng trong màn chơi mở tấm tại chỗ để không mất chỗ. */}
          <a href="/gioi-thieu/nguoi-lon" onClick={(e) => { e.preventDefault(); setAdult(true); }}><Icon name="hand" size={22} />Tìm người lớn</a>
          <a href="tel:111">Gọi 111</a>
        </div>
      )}

      {echo ? <p className={c.mine} role="status">{echo}</p> : !thinking && (
        <div key={`do-${spot}`} className={c.act}>
          {n.choices && (
            <div className={c.choices}>
              {v.choices.map((ch) => (
                <button key={ch.id} type="button" className={c.choice} data-choice={ch.id} onClick={() => move({ type: "choose", id: ch.id }, f(ch.label))}>
                  {ch.art && <span className={c.pic}><Art name={ch.art} /></span>}
                  <span>{f(ch.label)}</span>
                </button>
              ))}
            </div>
          )}
          {n.ask && <SayInput placeholder={f(n.ask.placeholder)} ideas={ideasOf(n.ask, companion?.view?.memory ?? []).map(f)} max={n.ask.max}
            onSay={(text) => move({ type: "say", text }, text)} onDanger={() => setDanger(true)} />}
          {n.tool && <Tool id={n.tool.id} onDone={(skipped) => move({ type: "tool", skipped })} onDanger={() => setDanger(true)} />}
          {n.next && <button type="button" className={c.primary} onClick={() => move({ type: "next" })}>Tiếp<Icon name="arrowRight" size={24} /></button>}
          {v.end && <Ending script={script} end={v.end} companion={companion} onReplay={() => go(begin(script, base))} />}
        </div>
      )}

      {!v.end && (
        <div className={c.foot}>
          {before && !echo && <button type="button" className={c.quiet} onClick={back}><Icon name="undo" size={20} />Quay lại một bước</button>}
          <span className={c.trail} aria-hidden="true">{state.path.slice(-12).map((_, i) => <i key={i} />)}</span>
        </div>
      )}
    </div>
  );
}

const SHARED = ["phieu-luu", "vi-sao", "day-lac"];

/** Tập kế của cùng một bộ truyện; không có thì undefined. */
function useNextEpisode(script: Script): Script | null | undefined {
  const [next, setNext] = useState<Script | null | undefined>(script.series ? null : undefined);
  useEffect(() => {
    const s = script.series;
    if (!s) return;
    let live = true;
    loadPack(script.activity as ScriptActivity).then(
      (all) => { if (live) setNext(all.find((x) => x.series?.id === s.id && x.series.no === s.no + 1)); },
      () => { if (live) setNext(undefined); },
    );
    return () => { live = false; };
  }, [script]);
  return next;
}

function Ending({ script, end, companion, onReplay }: { script: Script; end: NonNullable<View["end"]>; companion: Companion | null; onReplay(): void }) {
  const { consent, journal } = useStore();
  const share = useShare();
  const next = useNextEpisode(script);
  const [promised, setPromised] = useState(false);
  const canShare = !!consent.growthJournal && !!journal && SHARED.includes(script.activity);
  const canPromise = !!end.followUp && !!companion?.view?.remember;
  return (
    <div className={c.ending}>
      <section className={c.page} aria-label="Trang vừa xong">
        <span className={c.cover}><Art name={script.cover} /></span>
        <div>
          <h2 className={c.kept}>{end.title}</h2>
          {end.tease && <p className={c.tease}>{end.tease}</p>}
        </div>
      </section>
      {end.offscreen && (
        <section className={c.try}>
          <h3>Làm thử nhé</h3>
          <p>{end.offscreen}</p>
        </section>
      )}
      {next !== null && (next
        ? <Link className={c.primary} href={`/choi/${next.activity}/${next.id}`}>Tập tiếp theo<Icon name="arrowRight" size={24} /></Link>
        : <Link className={c.primary} href="/choi">Chơi thứ khác</Link>)}
      {canPromise && (promised
        ? <p className={c.ok} role="status">Mình nhớ rồi</p>
        : <button type="button" className={c.second} onClick={() => { companion!.promise(end.followUp as Parameters<Companion["promise"]>[0]); setPromised(true); }}>Mai hỏi tớ nhé</button>)}
      {canShare && share.stage === "idle" && (
        <button type="button" className={c.second} disabled={share.busy}
          onClick={() => share.submit({ kind: "moment", aspect: "so_thich", text: `Con vừa xong: ${end.title}`.slice(0, 280) }, () => {})}>Khoe ba mẹ</button>
      )}
      {share.stage === "held" && <Held busy={share.busy} onSend={() => share.sendHeld(() => {})} onDrop={() => share.drop(() => {})} />}
      {share.stage === "sent" && <p className={c.ok} role="status">Đã gửi cho ba mẹ.</p>}
      {share.safety && <Care />}
      {share.error && <p className="error" role="alert">{share.error.text}</p>}
      <div className={c.pair}>
        {script.activity === "phieu-luu" && <button type="button" className={c.second} onClick={onReplay}>Thử đường khác</button>}
        <Link className={c.second} href="/">Nghỉ ở đây</Link>
      </div>
    </div>
  );
}
