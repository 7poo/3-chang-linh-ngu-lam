"use client";
// Ba mẹ: Hành trình (docs/40). Một câu của Lạc, việc cùng con tối nay, năm mặt, lần đầu, hồi đó và bây giờ; phần còn lại gọn sau một nút.
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { Dialog } from "@/components/lac/Dialog";
import { ActArt, MoodFace, Tree } from "@/components/scene";
import { areaStatus, askOne, tripLine } from "@/lib/journey/status";
import type { AreaStatus, Mark } from "@/lib/journey/types";
import { MOOD_LABEL } from "@/lib/growth-catalog";
import { addNote, demoData, useGames, useJourney } from "../data";
import { Garden } from "../Garden";
import type { Act, Milestone, Pair } from "../types";
import { addDays, dm, todayKey } from "../words";
import { AreaIcon, Chevron, Moon } from "./art";
import { Example } from "./Example";
import { useKid } from "./hooks";
import { KidBar, useKidName } from "./KidBar";
import { periodLabel, rangeOf, shift, type Span } from "./range";
import { stateOf } from "./Timeline";
import s from "./parent.module.css";

export function Trip() {
  const { kid, on, demo } = useKid();
  const name = useKidName();
  const today = todayKey();
  const [span, setSpan] = useState<Span>("thang");
  const [at, setAt] = useState(today);
  const [garden, setGarden] = useState(false);
  const [writing, setWriting] = useState(false);
  useEffect(() => { setAt(todayKey()); setGarden(false); setWriting(false); }, [kid]);
  const { from, to } = rangeOf(span, at);
  const end = to > today ? today : to;
  const view = useJourney(on ? kid : null, from, end);
  const games = useGames(demo || !garden ? null : kid, true);
  const data = view.data;
  const period = span === "tuan" ? "tuần" : "tháng";

  return (
    <div className={s.page} data-testid="trip">
      <KidBar title="Hành trình">
        {on && (
          <div className={s.spanBar}>
            <div className={s.seg} role="group" aria-label="Xem theo">
              <button type="button" aria-pressed={span === "tuan"} onClick={() => setSpan("tuan")}>Tuần</button>
              <button type="button" aria-pressed={span === "thang"} onClick={() => setSpan("thang")}>Tháng</button>
            </div>
            <div className={s.arrows}>
              <button type="button" aria-label="Trước đó" onClick={() => setAt(shift(span, at, -1))}><Chevron back /></button>
              <span aria-live="polite">{periodLabel(span, from, to)}</span>
              <button type="button" aria-label="Sau đó" disabled={to >= today} onClick={() => setAt(shift(span, at, 1))}><Chevron /></button>
            </div>
          </div>
        )}
      </KidBar>

      {!on ? (
        <Example childId={kid}>
          <div className={`${s.card} ${s.areas}`}><Areas list={areaStatus(demoData().view(addDays(today, -29), today), "Bống")} query="" still /></div>
        </Example>
      ) : view.failed ? (
        <div className={s.card} role="alert"><p>Chưa tải được.</p><button type="button" className={s.link} onClick={view.reload}>Thử lại</button></div>
      ) : !data ? (
        <p className={s.muted} role="status">Đang tải…</p>
      ) : (
        <>
          <div className={s.lac}>
            <img src="/lac/avatar.webp" alt="" width={52} height={52} />
            <p data-user-text="">{tripLine(data, name)}</p>
          </div>
          <div className={s.trip}>
            <div className={s.col}>
              <Together question={askOne(data, name)} />
              <section className={s.block} aria-label="Con đang thế nào">
                <h2>Con đang thế nào</h2>
                <div className={`${s.card} ${s.areas}`}><Areas list={areaStatus(data, name)} query={`?xem=${span}&ngay=${end}`} /></div>
              </section>
            </div>
            <div className={s.col}>
              {data.milestones.length > 0 && <Firsts list={data.milestones} period={period} />}
              {data.pairs.length > 0 && <ThenNow pairs={data.pairs} />}
              <button type="button" className={s.big} onClick={() => setWriting(true)}>Ghi điều ba mẹ thấy ở con</button>
              <button type="button" className={`${s.card} ${s.row} ${s.gardenBtn}`} aria-expanded={garden} onClick={() => setGarden(!garden)}>
                <Tree skill="toan" stage={3} size={44} />
                <b className={s.grow}>{garden ? "Đóng khu vườn" : "Thăm khu vườn của con"}</b>
                <Chevron />
              </button>
            </div>
          </div>
          {garden && <div className={s.garden}><Garden view={data} games={games.data} voice="ba_me" period={periodLabel(span, from, to)} /></div>}
          <p className={s.foot}>Đây là điều con đã làm với Lạc, không phải đánh giá năng lực.</p>
        </>
      )}

      {writing && (
        <Dialog label="Ghi điều ba mẹ thấy ở con" className={s.sheet} onClose={() => setWriting(false)}>
          <div className={s.sheetHead}><h2>Ba mẹ thấy gì ở con?</h2><button type="button" className={s.outline} onClick={() => setWriting(false)}>Đóng</button></div>
          <Note key={`${kid}:${end}`} kid={kid} demo={demo} day={end} onSaved={view.reload} />
        </Dialog>
      )}
    </div>
  );
}

function Together({ question }: { question: string | null }) {
  if (!question) return null;
  return (
    <section className={s.block} aria-label="Cùng con tối nay" data-testid="together">
      <h2>Cùng con tối nay</h2>
      <div className={`${s.ask} ${s.row}`}><Moon /><p className={s.grow} data-user-text="">{question}</p></div>
    </section>
  );
}

export function Marks({ marks }: { marks: Mark[] }) {
  if (!marks.length) return null;
  return (
    <span className={s.marks}>
      {marks.slice(0, 4).map((m, i) => m.mood ? (
        <span key={i} className={s.face}><MoodFace mood={m.mood} size={30} title={MOOD_LABEL[m.mood]} /><small>{m.day ? dm(m.day) : m.text}</small></span>
      ) : (
        <em key={i} className={m.tone === "xanh" ? s.tag : m.tone === "vang" ? s.tagWait : s.tagPlain} data-user-text="">{m.text}</em>
      ))}
    </span>
  );
}

/** Năm dòng, luôn đủ. `still`: bản ví dụ, không bấm được. */
function Areas({ list, query, still }: { list: AreaStatus[]; query: string; still?: boolean }) {
  return (
    <ul data-testid="areas">
      {list.map((a) => {
        const body = (
          <>
            <AreaIcon id={a.id} size={40} />
            <span className={s.grow}>
              <span className={s.muted}>{a.name}</span>
              <b data-user-text="">{a.line}</b>
              <Marks marks={a.id === "cam_xuc" ? a.marks.slice(-4) : a.marks.slice(0, 3)} />
            </span>
            <Chevron />
          </>
        );
        return (
          <li key={a.id} data-area={a.id}>
            {still ? <div>{body}</div> : <Link href={`/phu-huynh/hanh-trinh/${a.id}${query}`}>{body}</Link>}
          </li>
        );
      })}
    </ul>
  );
}

/** "Lần đầu tự làm đúng: Phép nhân" thành tên "Phép nhân" và dòng nhỏ "tự làm đúng". */
function parts(m: Milestone): { title: string; sub: string } {
  const cut = m.label.indexOf(": ");
  if (cut < 0) return { title: m.label, sub: "" };
  const title = m.label.slice(cut + 2).replace(/^.* · /, "").replace(/^Trò /, "");
  return { title: title.charAt(0).toLocaleUpperCase("vi") + title.slice(1), sub: m.label.slice(0, cut).replace(/^Lần đầu /, "") };
}

function Firsts({ list, period }: { list: Milestone[]; period: string }) {
  return (
    <section className={s.block} aria-label={`Lần đầu trong ${period}`}>
      <h2>Lần đầu trong {period}</h2>
      <ul className={`${s.card} ${s.firsts}`}>
        {list.slice(-3).map((m) => {
          const { title, sub } = parts(m);
          return (
            <li key={m.id}>
              <time className={s.muted}>{dm(m.day)}</time>
              {m.skill ? <Tree skill={m.skill} stage={3} size={46} /> : <ActArt kind="tro" size={46} />}
              <b data-user-text="">{title}</b>
              {sub && <span className={s.muted}>{sub}</span>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Cặp đáng nói nhất: trước còn cần giúp, nay tự làm. */
const gain = (p: Pair) => (p.now.alone && !p.then.alone ? 2 : p.now.ok && !p.then.ok ? 1 : 0);
const said = (a: Act) => (a.kind === "bai" && a.ok && a.alone ? "Con tự làm" : a.kind === "bai" && a.ok ? "Con làm đúng" : stateOf(a)?.text ?? "");

function Sides({ pair }: { pair: Pair }) {
  const side = (a: Act, now: boolean) => (
    <div className={now ? s.now : s.then}>
      <span className={s.muted}>{Number(a.day.slice(8))} tháng {Number(a.day.slice(5, 7))}</span>
      <span data-user-text="">{a.label}</span>
      <b>{said(a)}</b>
    </div>
  );
  return (
    <div className={s.pair}>
      <b data-user-text="">{pair.name}</b>
      <div>{side(pair.then, false)}<span aria-hidden="true">→</span>{side(pair.now, true)}</div>
    </div>
  );
}

function ThenNow({ pairs }: { pairs: Pair[] }) {
  const list = [...pairs].sort((a, b) => gain(b) - gain(a) || b.now.at - a.now.at);
  return (
    <section className={s.block} aria-label="Hồi đó và bây giờ">
      <h2>Hồi đó và bây giờ</h2>
      <div className={s.card}>
        <Sides pair={list[0]} />
        {list.length > 1 && (
          <details className={s.fold}>
            <summary>Xem thêm {list.length - 1} điều khác</summary>
            {list.slice(1, 6).map((p) => <Sides key={p.skill} pair={p} />)}
          </details>
        )}
      </div>
    </section>
  );
}

const READERS = [{ id: "parents", name: "Chỉ ba mẹ" }, { id: "shared", name: "Con cũng đọc được" }] as const;

/** Chọn người đọc và ngày TRƯỚC khi lưu. `day`: ngày cuối của kỳ đang xem, không quá hôm nay. */
function Note({ kid, demo, day, onSaved }: { kid: string | null; demo: boolean; day: string; onSaved: () => void }) {
  const [text, setText] = useState("");
  const [on, setOn] = useState(day);
  const [who, setWho] = useState<(typeof READERS)[number]["id"]>("parents");
  const [state, setState] = useState("");
  const [busy, setBusy] = useState(false);
  async function save(e: FormEvent) {
    e.preventDefault();
    if (!text.trim() || !kid || !on) return;
    setBusy(true); setState("");
    try {
      if (!demo) await addNote(kid, text.trim(), on, who);
      setText(""); setState(who === "shared" ? `Đã ghi cho ngày ${dm(on)}. Con cũng đọc được.` : `Đã ghi cho ngày ${dm(on)}. Chỉ ba mẹ đọc.`); setWho("parents"); onSaved();
    } catch { setState("Chưa ghi được. Thử lại nhé."); }
    setBusy(false);
  }
  return (
    <form className={s.note} onSubmit={save}>
      <textarea value={text} rows={3} maxLength={280} aria-label="Con đã làm gì?" placeholder="Con đã làm gì?" onChange={(e) => setText(e.target.value)} />
      <label className={s.noteDay}>Ghi cho ngày <input type="date" value={on} max={todayKey()} required onChange={(e) => setOn(e.target.value)} /></label>
      <div className={s.seg} role="group" aria-label="Ai đọc được">
        {READERS.map((r) => <button key={r.id} type="button" aria-pressed={who === r.id} onClick={() => setWho(r.id)}>{r.name}</button>)}
      </div>
      <button type="submit" className={s.primary} disabled={busy || !text.trim() || !on}>Ghi lại</button>
      {state && <p className={s.muted} role="status">{state}</p>}
    </form>
  );
}
