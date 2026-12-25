"use client";
// Danh sách của một kiểu chơi: truyện là con đường các tập; ba kiểu kia là một thẻ to và ba thẻ, đổi được (cách của Tự chọn việc).
import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import { KidHeader } from "@/components/child/KidHeader";
import { SafetyStop } from "@/components/companion/SafetyStop";
import { SayInput } from "@/components/companion/SayInput";
import { Loading } from "@/components/ui";
import { propSrc } from "@/lib/companion/arts";
import { familyClock } from "@/lib/bag";
import { useCompanion } from "@/lib/companion/client";
import { loadPack } from "@/lib/companion/content";
import type { Companion, SavedRun } from "@/lib/companion/contract";
import { matchWhy, WHY_UNKNOWN } from "@/lib/companion/director";
import { fill } from "@/lib/companion/engine";
import type { Script } from "@/lib/companion/types";
import { useStore } from "@/lib/store";
import css from "./list.module.css";

const KINDS = {
  "phieu-luu": { title: "Phiêu lưu", say: "Con chọn một tập nhé." },
  "vi-sao": { title: "Vì sao?", say: "Con muốn biết điều gì?" },
  "day-lac": { title: "Dạy Lạc", say: "Con dạy mình bài nào?" },
  "tap-noi": { title: "Tập nói", say: "Con muốn tập chuyện nào?" },
} as const;
type Kind = keyof typeof KINDS;

export default function ActivityPage() {
  const kind = String(useParams().hoatdong);
  if (!Object.hasOwn(KINDS, kind)) notFound();
  return <List key={kind} kind={kind as Kind} />;
}

const hrefOf = (s: Script) => `/choi/${s.activity}/${s.id}`;

function List({ kind }: { kind: Kind }) {
  const { mode, ready } = useStore();
  const companion = useCompanion(mode, ready);
  const [scripts, setScripts] = useState<Script[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [asking, setAsking] = useState(false);
  useEffect(() => { loadPack(kind).then(setScripts).catch(() => setFailed(true)); }, [kind]);

  const { title, say } = KINDS[kind];
  const runs = companion.view?.runs ?? [];
  const waiting = !scripts || (!companion.view && !companion.failed);

  if (asking && scripts) return <Why scripts={scripts} companion={companion} onBack={() => setAsking(false)} />;
  return (
    <div className={css.page}>
      <KidHeader title={title} back="/choi" say={say} />
      {failed ? <p className="card" role="alert">Chưa mở được. Con thử lại sau nhé.</p>
        : waiting ? <Loading>Đang mở…</Loading>
        : !scripts.length ? <p className="card">Mình đang viết thêm. Con chơi trò khác nhé.</p>
        : kind === "phieu-luu" ? <Road scripts={scripts} runs={runs} />
        : <Cards scripts={scripts} runs={runs} teach={kind === "day-lac"} />}
      {kind === "vi-sao" && !waiting && (
        <button type="button" className={css.ask} onClick={() => setAsking(true)}>
          <img src={propSrc("dau-hoi")} alt="" aria-hidden="true" />Hỏi câu của con
        </button>
      )}
    </div>
  );
}

/** Con đường các tập: tập đang tới nổi bật, tập xong có dấu, tập sau vẫn bấm được. */
function Road({ scripts, runs }: { scripts: Script[]; runs: SavedRun[] }) {
  const done = new Set(runs.filter((r) => r.done).map((r) => r.script));
  const open = new Set(runs.filter((r) => !r.done).map((r) => r.script));
  const slots = Object.assign({}, ...runs.map((r) => r.state.slots)) as Record<string, string>;
  const groups = new Map<string, Script[]>();
  for (const s of scripts) {
    const name = s.series?.title ?? "Truyện lẻ";
    groups.set(name, [...(groups.get(name) ?? []), s]);
  }
  return [...groups].map(([name, list]) => {
    const episodes = [...list].sort((a, b) => (a.series?.no ?? 0) - (b.series?.no ?? 0));
    const next = episodes.find((s) => open.has(s.id)) ?? episodes.find((s) => !done.has(s.id));
    return (
      <section key={name} className={css.series} aria-label={name}>
        <h2>{name}</h2>
        <ol className={css.road}>
          {episodes.map((s, i) => (
            <li key={s.id} data-done={done.has(s.id) || undefined}>
              <span className={css.stop} aria-hidden="true">{done.has(s.id) ? <Icon name="check" size={22} strokeWidth={3} /> : s.series?.no ?? i + 1}</span>
              <Link href={hrefOf(s)} className={s === next ? css.next : css.episode} data-episode={s.id}>
                <img src={propSrc(s.cover)} alt="" aria-hidden="true" />
                <span className={css.text}>
                  <span className={css.name}>{fill(s.title, slots)}</span>
                  {done.has(s.id) ? <span className={css.tag}>Đã xong</span>
                    : open.has(s.id) ? <span className={css.tag}>Đang dở</span>
                    : s === next ? <span className={css.tag}>{s.minutes} phút</span> : null}
                </span>
                {s === next && <Icon name="play" size={26} />}
              </Link>
            </li>
          ))}
        </ol>
      </section>
    );
  });
}

/** Câu bé đã dạy: ô cuối cùng bé điền trên đường đã đi. */
function taught(s: Script, run: SavedRun): string | null {
  for (let i = run.state.path.length - 1; i >= 0; i--) {
    const slot = s.nodes.find((n) => n.id === run.state.path[i])?.ask?.slot;
    if (slot && run.state.slots[slot]) return run.state.slots[slot];
  }
  return null;
}

function Cards({ scripts, runs, teach }: { scripts: Script[]; runs: SavedRun[]; teach: boolean }) {
  const [turn, setTurn] = useState(0);
  const done = new Map(runs.filter((r) => r.done).map((r) => [r.script, r]));
  // Cái chưa chơi đứng trước, mỗi ngày bắt đầu từ một chỗ khác; "Đổi thẻ khác" đi tiếp vòng.
  const day = Number(familyClock(Date.now()).date.slice(8));
  const spin = <T,>(a: T[]) => a.map((_, i) => a[(i + day) % a.length]);
  const order = [...spin(scripts.filter((s) => !done.has(s.id))), ...spin(scripts.filter((s) => done.has(s.id)))];
  const at = (turn * 4) % order.length;
  const hand = Array.from({ length: Math.min(4, order.length) }, (_, i) => order[(at + i) % order.length]);

  const card = (s: Script, big: boolean) => {
    const run = teach ? done.get(s.id) : undefined;
    const words = run && taught(s, run);
    return (
      <Link key={s.id} href={hrefOf(s)} className={big ? css.big : css.card} data-card={s.id}>
        <img src={propSrc(s.cover)} alt="" aria-hidden="true" />
        <span className={css.text}>
          <span className={css.name}>{s.title}</span>
          {run ? <span className={css.tag}>Lạc nhớ bài này rồi</span> : done.has(s.id) ? <span className={css.tag}>Chơi rồi</span> : big ? <span className={css.tag}>{s.minutes} phút</span> : null}
          {words && <q className={css.words} data-user-text="">{words}</q>}
        </span>
      </Link>
    );
  };
  return (
    <>
      {card(hand[0], true)}
      <div className={css.cards}>{hand.slice(1).map((s) => card(s, false))}</div>
      {order.length > 4 && <button type="button" className={`btn ${css.shuffle}`} onClick={() => setTurn(turn + 1)}><Icon name="refresh" />Đổi thẻ khác</button>}
    </>
  );
}

/** "Hỏi câu của con": có AI thì hỏi AI, không thì tìm trong bài đã soạn; không thấy thì nói chưa biết. */
function Why({ scripts, companion, onBack }: { scripts: Script[]; companion: Companion; onBack(): void }) {
  const [busy, setBusy] = useState(false);
  const [danger, setDanger] = useState(false);
  const [answer, setAnswer] = useState<{ text: string; script?: Script } | null>(null);

  const ask = async (question: string) => {
    setBusy(true);
    const reply = companion.view?.ai ? await companion.agent({ agent: "why", question }) : null;
    setBusy(false);
    if (reply?.source === "danger") return setDanger(true);
    if (reply?.source === "ai" && reply.text) return setAnswer({ text: reply.text });
    const found = matchWhy(question, scripts);
    setAnswer(found ? { text: "Mình có bài này nè.", script: found } : { text: WHY_UNKNOWN });
  };

  if (danger) return <SafetyStop onBack={() => { setDanger(false); onBack(); }} />;
  return (
    <div className={css.page}>
      <KidHeader title="Hỏi câu của con" onBack={onBack} say={answer?.text ?? "Con muốn biết vì sao điều gì?"} />
      <div className="says">
        <img className="lac" src="/lac/hint.webp" alt="" aria-hidden="true" style={{ width: 96 }} />
        <div className="bubble" role="status">{busy ? "Để mình nghĩ…" : answer?.text ?? "Con muốn biết vì sao điều gì?"}</div>
      </div>
      {answer ? (
        <>
          {answer.script && (
            <Link href={hrefOf(answer.script)} className={css.big}>
              <img src={propSrc(answer.script.cover)} alt="" aria-hidden="true" />
              <span className={css.text}><span className={css.name}>{answer.script.title}</span></span>
            </Link>
          )}
          <button type="button" className="btn block" onClick={() => setAnswer(null)}>Hỏi câu khác</button>
        </>
      ) : (
        <SayInput placeholder="Vì sao…" ideas={scripts.slice(0, 3).map((s) => s.title)} busy={busy} onSay={(t) => void ask(t)} onDanger={() => setDanger(true)} />
      )}
    </div>
  );
}
