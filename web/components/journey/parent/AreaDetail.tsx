"use client";
// Một mặt của Hành trình (docs/40): câu tình trạng, từng lần theo ngày, danh sách gọn, một việc ba mẹ làm được ngay.
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Dialog } from "@/components/lac/Dialog";
import { Workshop } from "@/components/xuong";
import { areaStatus } from "@/lib/journey/status";
import type { AreaId, Topic } from "@/lib/journey/types";
import type { SavedGame } from "@/lib/lac/contract";
import { FIELD_NAME, type FieldId } from "@/lib/lac/journey";
import { ActPic, gameOf } from "../ActPic";
import { ActArt, artFor, TaskArt } from "@/components/scene";
import { GameCover } from "@/components/welcome/GameCover";
import { useGames, useJourney } from "../data";
import type { Act, JourneyView } from "../types";
import { actLine, addDays, dm, todayKey } from "../words";
import { AreaIcon, Chevron } from "./art";
import { CHART, drawn, type Axis } from "./chart";
import { useKid } from "./hooks";
import { useKidName } from "./KidBar";
import { rangeOf, type Span } from "./range";
import { Share } from "./Shares";
import { stateOf } from "./Timeline";
import { Marks } from "./Trip";
import s from "./parent.module.css";

export function AreaDetail({ id }: { id: AreaId }) {
  const { kid, on, demo } = useKid();
  const name = useKidName();
  const query = useSearchParams();
  const today = todayKey();
  const span: Span = query.get("xem") === "tuan" ? "tuan" : "thang";
  const asked = query.get("ngay") ?? "";
  const at = /^\d{4}-\d{2}-\d{2}$/.test(asked) && asked <= today ? asked : today;
  const { from, to } = rangeOf(span, at);
  const view = useJourney(on ? kid : null, from > at ? addDays(at, -29) : from, to > today ? today : to);
  const games = useGames(demo ? null : kid, true);
  const [play, setPlay] = useState<SavedGame | null>(null);
  const data = view.data;
  const area = data ? areaStatus(data, name).find((a) => a.id === id) : undefined;
  const topics = (area?.topics ?? []).filter((t) => t.tries.length > 0);
  // Chủ đề có biểu đồ lên trước; chủ đề mới một lần gộp vào một thẻ cuối.
  const once = topics.filter((t) => t.tries.length === 1);
  const many = topics.filter((t) => t.tries.length > 1).sort((a, b) => Number(!!chartOf(b)) - Number(!!chartOf(a)));
  // Trò con chơi gần nhất ở mặt này, để ba mẹ chơi thử.
  const game = id === "suy_luan" ? topics.flatMap((t) => t.tries).sort((a, b) => b.at - a.at).map((a) => gameOf(a, games.data)).find(Boolean) : undefined;

  return (
    <div className={`${s.page} ${s.narrow}`} data-testid="area">
      <header className={s.backBar}>
        <Link href="/phu-huynh/hanh-trinh" aria-label="Về Hành trình" className={s.back}><Chevron back /></Link>
        <h1>{area?.name ?? "Hành trình"}</h1>
      </header>
      {!on ? <p className={s.card}>Ghi lại hành trình của con đang tắt. <Link className={s.link} href="/phu-huynh/hanh-trinh">Về Hành trình</Link></p>
        : view.failed ? <div className={s.card} role="alert"><p>Chưa tải được.</p><button type="button" className={s.link} onClick={view.reload}>Thử lại</button></div>
        : !data || !area ? <p className={s.muted} role="status">Đang tải…</p> : (
          <>
            <div className={`${s.card} ${s.row}`}>
              <AreaIcon id={id} size={64} />
              <div className={s.grow}><p><b data-user-text="">{area.line}</b></p><Marks marks={id === "cam_xuc" ? [] : area.marks} /></div>
            </div>
            <div className={s.flow}>
              {id === "cam_xuc" ? <Feelings data={data} demo={demo} onSent={view.reload} />
                : id === "tu_lap" ? <Chores topics={topics} />
                : id === "thich" ? <Likes data={data} made={topics.flatMap((t) => t.tries)} games={games.data} onPlay={setPlay} />
                : (
                  <>
                    {many.map((t) => <TopicBlock key={t.skill} topic={t} games={games.data} />)}
                    {once.length > 0 && <Once topics={once} games={games.data} />}
                  </>
                )}
              {area.todo && (
                <section className={s.block} aria-label="Ba mẹ làm được ngay">
                  <h2>Ba mẹ làm được ngay</h2>
                  <div className={s.ask}><p data-user-text="">{area.todo}</p></div>
                  {game && <button type="button" className={`${s.primary} ${s.tryIt}`} onClick={() => setPlay(game)}>Ba mẹ thử chơi trò này</button>}
                </section>
              )}
            </div>
          </>
        )}
      {play && (
        <Dialog label={`Chơi trò ${play.spec.title}`} className={s.full} onClose={() => setPlay(null)}>
          <Workshop idea="" saved={play} play onClose={() => setPlay(null)} />
        </Dialog>
      )}
    </div>
  );
}

/** Trục do status.ts cho: môn học theo mức tự lực, trò theo mức. */
const axisOf = (t: Topic): Axis => t.axis ?? "muc";
const chartOf = (t: Topic) => (t.chart ? drawn(t.tries, axisOf(t)) : null);
const word = (a: Act) => (a.kind === "van" ? (a.ok ? "Qua" : "Đang thử") : stateOf(a)?.text ?? "");

function TryRow({ act, title, games }: { act: Act; title?: string; games?: SavedGame[] | null }) {
  const state = stateOf(act);
  return (
    <li>
      <ActPic act={act} games={games} size={34} />
      <p className={s.grow} data-user-text="">{title ?? actLine(act)}<span className={s.muted}>{dm(act.day)}{act.kind === "van" ? `, mức ${act.level ?? 1}` : ""}</span></p>
      {state && <em className={state.wait ? s.tagWait : s.tag}>{word(act)}</em>}
    </li>
  );
}

function Tries({ tries, games }: { tries: Act[]; games?: SavedGame[] | null }) {
  return <ol className={s.tries}>{[...tries].sort((a, b) => b.at - a.at).slice(0, 20).map((a) => <TryRow key={a.id} act={a} games={games} />)}</ol>;
}

function TopicBlock({ topic, games }: { topic: Topic; games?: SavedGame[] | null }) {
  const chart = chartOf(topic);
  return (
    <section className={s.block} aria-label={topic.name} data-topic={topic.skill}>
      <h2 data-user-text="">{topic.name}</h2>
      <div className={s.card}>
        <p data-user-text="">{topic.line}</p>
        {chart && (
          <figure className={s.chart}>
            <svg viewBox={`0 0 ${CHART.width} ${CHART.height}`} aria-hidden="true" data-axis={axisOf(topic)}>
              {chart.rows.map((r) => (
                <g key={r.label}><line x1={chart.left - 14} x2="322" y1={r.y} y2={r.y} stroke="#f0e3cd" /><text x="0" y={r.y + 4}>{r.label}</text></g>
              ))}
              {chart.line.includes(" ") && <polyline points={chart.line} fill="none" stroke="#9ccb8f" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />}
              {chart.dots.map((d) => (
                <g key={d.id}>
                  {d.last && <circle cx={d.x} cy={d.y} r="15" fill="#ffe9a8" stroke="#e0a100" strokeWidth="2" />}
                  <circle cx={d.x} cy={d.y} r={d.last ? 10 : 8} fill={d.ok ? "#1c7a43" : "#fff"} stroke="#1c7a43" strokeWidth="3" />
                  {/* Trò: mỗi dấu có chữ. Môn học: hàng đã nói trạng thái, chỉ ghi chữ ở lần mới nhất. */}
                  {axisOf(topic) === "muc" ? <text x={d.x} y={d.y - (d.last ? 20 : 14)} textAnchor="middle" className={s.dotWord}>{d.word}</text>
                    : d.last && <text x={d.x} y={d.y - 20} textAnchor="middle" className={s.newWord}>mới nhất</text>}
                  <text x={d.x} y="198" textAnchor="middle">{dm(d.day)}</text>
                </g>
              ))}
            </svg>
            <table className="sr-only">
              <caption>{topic.name}: từng lần con làm</caption>
              <thead><tr><th scope="col">Ngày</th><th scope="col">{axisOf(topic) === "muc" ? "Mức" : "Con làm thế nào"}</th>{axisOf(topic) === "muc" && <th scope="col">Kết quả</th>}</tr></thead>
              <tbody>{chart.dots.map((d) => <tr key={d.id}><td>{dm(d.day)}</td>{axisOf(topic) === "muc" ? <><td>{d.rung + 1}</td><td>{d.word}</td></> : <td>{d.word}</td>}</tr>)}</tbody>
            </table>
            {chart.more > 0 && <figcaption className={s.muted}>Hình vẽ {CHART.max} lần gần nhất.</figcaption>}
          </figure>
        )}
        <details className={s.fold}><summary>Từng lần ({topic.tries.length})</summary><Tries tries={topic.tries} games={games} /></details>
      </div>
    </section>
  );
}

function Once({ topics, games }: { topics: Topic[]; games?: SavedGame[] | null }) {
  return (
    <section className={s.block} aria-label="Mới thử một lần" data-testid="once">
      <h2>Mới thử một lần</h2>
      <ol className={`${s.card} ${s.list}`}>{topics.map((t) => <TryRow key={t.skill} act={t.tries[0]} title={`${t.name}: ${t.tries[0].label}`} games={games} />)}</ol>
    </section>
  );
}

/** Tự lập: một danh sách, mỗi việc một dòng. Chỉ việc ba mẹ đã xác nhận. */
function Chores({ topics }: { topics: Topic[] }) {
  if (!topics.length) return null;
  return (
    <section className={s.block} aria-label="Việc con đã làm">
      <h2>Việc con đã làm</h2>
      <ul className={`${s.card} ${s.list}`}>
        {topics.map((t) => {
          const last = t.tries[t.tries.length - 1];
          return (
            <li key={t.skill}>
              <TaskArt category={artFor({ title: t.name, category: last.cat })} task={t.name} size={44} />
              <p className={s.grow}><b data-user-text="">{t.name}</b><span className={s.muted}>Gần nhất {dm(last.day)}</span></p>
              <em className={s.tag}>{t.tries.length} lần</em>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Con thích: trò con tự làm có bìa, chạm là chơi thử; điều con hay hỏi là từng dòng có hình. */
function Likes({ data, made, games, onPlay }: { data: JourneyView; made: Act[]; games?: SavedGame[] | null; onPlay: (g: SavedGame) => void }) {
  const found = [...made].sort((a, b) => b.at - a.at).map((a) => ({ act: a, game: gameOf(a, games) }));
  const covers = [...new Map(found.flatMap((x) => (x.game ? [[x.game.id, x.game] as const] : []))).values()];
  const rest = games ? found.filter((x) => !x.game) : [];
  return (
    <>
      {(covers.length > 0 || rest.length > 0) && (
        <section className={s.block} aria-label="Trò con tự làm">
          <h2>Trò con tự làm</h2>
          {covers.length > 0 && (
            <ul className={s.covers}>
              {covers.map((g) => (
                <li key={g.id}>
                  <button type="button" onClick={() => onPlay(g)} aria-label={`Chơi thử ${g.spec.title}`}>
                    <GameCover spec={g.spec} sprites={g.sprites} className={s.cover} />
                    <b data-user-text="">{g.spec.title}</b>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {rest.length > 0 && <ol className={`${s.card} ${s.list}`}>{rest.map((x) => <TryRow key={x.act.id} act={x.act} />)}</ol>}
        </section>
      )}
      {data.curious.length > 0 && (
        <section className={s.block} aria-label="Con đã hỏi">
          <h2>Con đã hỏi</h2>
          <ul className={`${s.card} ${s.list}`}>
            {data.curious.slice(0, 6).flatMap((c) => {
              const field = FIELD_NAME[c.field as FieldId] ?? c.field;
              return (c.labels.length ? c.labels.slice(0, 3) : [field]).map((q) => (
                <li key={`${c.field}:${q}`}>
                  <ActArt kind="hoi" size={40} />
                  <p className={s.grow}><b data-user-text="">{q}</b>{q !== field && <span className={s.muted}>{field}</span>}</p>
                </li>
              ));
            })}
          </ul>
        </section>
      )}
    </>
  );
}

function Feelings({ data, demo, onSent }: { data: JourneyView; demo: boolean; onSent: () => void }) {
  const [all, setAll] = useState(false);
  const told = [...data.feelings].reverse();
  if (!told.length) return null;
  return (
    <section className={s.block} aria-label="Những lúc con kể" data-testid="told">
      <h2>Những lúc con kể</h2>
      <ul className={`${s.card} ${s.shares}`}>{(all ? told : told.slice(0, 5)).map((f) => <Share key={f.id} told={f} dated demo={demo} onSent={onSent} />)}</ul>
      {told.length > 5 && <button type="button" className={s.link} aria-expanded={all} onClick={() => setAll(!all)}>{all ? "Thu lại" : "Xem thêm"}</button>}
    </section>
  );
}
