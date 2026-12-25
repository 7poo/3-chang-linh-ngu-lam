"use client";
// Cuốn sổ lớn lên (docs/28, docs/29): một đầu trang chung, ba mức thời gian, sáu trang mảng, tấm ghi khoảnh khắc.
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/Icon";
import { Lac } from "@/components/Lac";
import { InfoButton } from "@/components/visual/InfoSheet";
import { ASPECTS, HELP_INFO, type Aspect } from "@/lib/growth-catalog";
import { aspectView, dayView, monthView, type JourneyEvent } from "@/lib/growth";
import { CANNOT_SEE } from "@/lib/insights";
import { useSlidingPill } from "@/lib/motion";
import { today, useStore } from "@/lib/store";
import { BookShelf, defaultSubject } from "./BookShelf";
import { Bunting } from "./Bunting";
import { Cabinet } from "./Cabinet";
import { DayArc } from "./DayArc";
import { DayDiary } from "./DayDiary";
import { dayMonth, fullDay, monthName } from "./dates";
import { aspectStyle, label, Mark } from "./marks";
import { MomentSheet, type Editing } from "./MomentSheet";
import { MonthCalendar } from "./MonthCalendar";
import { RepliedContext } from "./ReplyChips";
import { SkillTree } from "./SkillTree";
import { Sky } from "./Sky";
import { atEnd, step, useNarrow, usePlace, useRange, useYear, type Level, type Load } from "./useBook";
import { ThenNow, YearRoad } from "./YearRoad";
import b from "./book.module.css";

const LEVELS: { id: Level; name: string }[] = [{ id: "ngay", name: "Ngày" }, { id: "thang", name: "Tháng" }, { id: "nam", name: "Năm" }];
const DEPTH: Record<Level, number> = { nam: 0, thang: 1, ngay: 2 };

/** `detail`: biểu đồ Toán và việc nhà của docs/27, do trang truyền vào (cần quyền hồ sơ học tập). */
export function GrowthBook({ detail }: { detail: (part: "toan" | "ki_nang") => ReactNode }) {
  const { child, consent, ready, activeChildId } = useStore();
  const { place, go } = usePlace();
  const [sizer, narrow] = useNarrow();
  const [editing, setEditing] = useState<Editing | null>(null);
  const [dropped, setDropped] = useState<string | null>(null);
  const [saved, setSaved] = useState("");
  const open = ready && !!consent.growthJournal;
  const { level, day, aspect } = place;
  const month = day.slice(0, 7), year = +day.slice(0, 4);
  const range = useRange(month, open && !aspect && level !== "nam");
  const yearly = useYear(year, aspect, open && (!!aspect || level === "nam"));
  const current = aspect ? yearly : level === "nam" ? yearly : range;
  const off = ready && (!consent.growthJournal || current.load.state === "off");

  // Phóng gần (Năm → Tháng → Ngày) hay phóng xa.
  const last = useRef({ level, aspect });
  const [zoom, setZoom] = useState("");
  const levelsRef = useRef<HTMLDivElement>(null);
  const levelPill = useSlidingPill(levelsRef, 'button[aria-pressed="true"]', [level, aspect, off, narrow, ready]);
  useEffect(() => {
    if (last.current.aspect !== aspect) {
      setZoom("");
      last.current = { level, aspect };
      return;
    }
    if (last.current.level === level) return;
    setZoom(DEPTH[level] > DEPTH[last.current.level] ? b.zoomIn : b.zoomOut);
    last.current = { level, aspect };
  }, [level, aspect]);
  useEffect(() => { if (!dropped) return; const t = setTimeout(() => setDropped(null), 4000); return () => clearTimeout(t); }, [dropped]);
  useEffect(() => { setEditing(null); setSaved(""); }, [activeChildId]);

  const name = child.nickname?.trim() || "con";
  const toDay = (date: string) => go({ level: "ngay", day: date, aspect: null, subject: null });
  const toMonth = (m: string) => go({ level: "thang", day: m === today().slice(0, 7) ? today() : `${m}-01`, aspect: null, subject: null });
  const toAspect = (a: Aspect) => go({ aspect: a, subject: null });
  const add = () => setEditing({ entry: null, aspect, day: !aspect && level === "ngay" ? day : today() });
  const edit = (e: JourneyEvent) => setEditing({ entry: e, aspect: e.aspect, day: e.date });
  const afterSave = (date: string, removed?: boolean) => {
    setSaved(removed ? "Đã xóa khoảnh khắc." : `Đã lưu vào ngày ${dayMonth(date)}.`);
    if (!removed) setDropped(date);
    range.reload(); yearly.reload();
    // Ghi cho ngày khác thì lật tới đúng trang để thấy hình dán rơi vào.
    if (!removed && !aspect && level === "thang" && date.slice(0, 7) !== month) go({ day: date });
    if (!removed && !aspect && level === "ngay" && date !== day) go({ day: date });
  };

  const chart = place.subject === "lam-bai" && aspect === "hoc_tap" ? "toan" : place.subject === "viec" && aspect === "ki_nang" ? "ki_nang" : null;
  const stepLabel = level === "ngay" ? fullDay(day) : level === "thang" ? monthName(month) : `Năm ${year}`;
  const unit = level === "ngay" ? "Ngày" : level === "thang" ? "Tháng" : "Năm";

  return (
    <RepliedContext.Provider value={() => { range.reload(); yearly.reload(); }}>
    <div className={b.root} ref={sizer} data-book="" data-level={aspect ? "mang" : level}>
      <header className={b.head}>
        {aspect && (
          <button type="button" className={b.back} onClick={() => go(chart ? { subject: null } : { aspect: null, subject: null })} aria-label={chart ? `Quay lại ${label(aspect)}` : "Quay lại cuốn sổ"}>
            <Icon name="back" size={24} />
          </button>
        )}
        {aspect
          ? <h1 className={b.title} style={aspectStyle(aspect)}><Mark aspect={aspect} size={30} />{label(aspect)}</h1>
          : <h1 className={b.title}>Hành trình của <span data-user-text="">{name}</span></h1>}
        <InfoButton title="Về cuốn sổ này">
          <ul className="stack" style={{ paddingLeft: 18, margin: 0 }}>
            <li>Sổ ghi chuyện thật: con kể, ba mẹ thấy, app ghi việc và bài trong app.</li>
            <li>Không phải điểm hay đánh giá năng lực, và không so sánh với bạn nào.</li>
            <li>Lớn lên không theo đường thẳng. Ngày trống không phải ngày xấu.</li>
            <li>Mỗi người giữ được điều riêng: con không buộc phải kể.</li>
            <li>{CANNOT_SEE} Ba mẹ hỏi chuyện con nhé.</li>
            {HELP_INFO.map((t) => <li key={t}>{t}</li>)}
          </ul>
        </InfoButton>
      </header>

      {!aspect && !off && (
        <>
          <div ref={levelsRef} className={b.levels} data-pill-ready={levelPill.ready ? "1" : undefined} role="group" aria-label="Xem theo">
            {levelPill.ready && <span className={b.pill} style={levelPill.style} aria-hidden="true" />}
            {LEVELS.map((l) => <button key={l.id} type="button" aria-pressed={level === l.id} onClick={() => level !== l.id && go({ level: l.id })}>{l.name}</button>)}
          </div>
          <div className={b.stepper}>
            <button type="button" onClick={() => go({ day: step(level, day, -1) })} aria-label={`${unit} trước`}>‹</button>
            <span role="status">{stepLabel}</span>
            <button type="button" onClick={() => go({ day: step(level, day, 1) })} disabled={atEnd(level, day)} aria-label={`${unit} sau`}>›</button>
          </div>
        </>
      )}

      <p className={b.saved} role="status">{saved}</p>

      <div key={`${aspect ?? level}-${chart}`} className={`${b.view} ${zoom}`} data-view={aspect ?? level}>
        {!ready ? <Waiting /> : chart ? detail(chart) : aspect ? (
          <>
            {off ? <Closed compact name={name} /> : <Loaded load={yearly.load} retry={yearly.retry}>{(data) => {
              const view = aspectView(data.timeline, aspect, today());
              const props = { view, onDay: toDay };
              return aspect === "hoc_tap" ? <BookShelf {...props} open={place.subject ?? defaultSubject(view.timeline)} onOpen={(s) => go({ subject: s }, true)} onMath={() => go({ subject: "lam-bai" })} />
                : aspect === "tam_tu" ? <Sky {...props} />
                : aspect === "ki_nang" ? <SkillTree {...props} />
                : aspect === "so_thich" ? <Cabinet {...props} today={today()} />
                : aspect === "quan_he" ? <Bunting {...props} />
                : <DayArc {...props} />;
            }}</Loaded>}
            {aspect === "hoc_tap" && off && <button type="button" className="btn" onClick={() => go({ subject: "lam-bai" })}>Xem cách con làm bài</button>}
            {aspect === "ki_nang" && <button type="button" className={`btn ${b.more}`} onClick={() => go({ subject: "viec" })}>Việc nhà theo ngày</button>}
          </>
        ) : off ? <Closed name={name} /> : level === "nam" ? (
          <Loaded load={yearly.load} retry={yearly.retry}>{(data) => (
            <>
              {data.seen.length === 0 && <Welcome name={name} onAdd={add} />}
              <YearRoad view={data} narrow={narrow} onMonth={toMonth} onDay={toDay} />
              <ThenNow pairs={data.pairs} seen={data.seen} onDay={toDay} />
              <Doors onAspect={toAspect} />
            </>
          )}</Loaded>
        ) : (
          <Loaded load={range.load} retry={range.retry}>{(data) => level === "ngay" ? (
            <DayDiary key={day} day={day} events={dayView(data.events, day)} isToday={day === today()} onAdd={add} onEdit={edit} />
          ) : (
            <Month events={data.events} month={month} dropped={dropped} narrow={narrow} name={name} onAdd={add} onDay={toDay} onAspect={toAspect} />
          )}</Loaded>
        )}
      </div>

      {open && !off && !chart && current.load.state === "ok" && (
        <button type="button" className={`${b.fab} ${narrow ? b.fabFlat : ""}`} onClick={add}><span aria-hidden="true">＋</span> Ghi khoảnh khắc</button>
      )}
      <MomentSheet editing={editing} onClose={() => setEditing(null)} onSaved={afterSave} />
    </div>
    </RepliedContext.Provider>
  );
}

function Month({ events, month, dropped, narrow, name, onAdd, onDay, onAspect }: { events: JourneyEvent[]; month: string; dropped: string | null; narrow: boolean; name: string; onAdd: () => void; onDay: (d: string) => void; onAspect: (a: Aspect) => void }) {
  const view = monthView(events, month);
  const empty = view.lines.length === 0 && !view.reflection && view.days.every((d) => !d.aspects.length);
  // Chưa từng có gì trong cả năm: lời chào cho hồ sơ mới, khác tháng trống.
  const { load } = useYear(+today().slice(0, 4), null, empty);
  const fresh = empty && load.state === "ok" && load.data.seen.length === 0;
  return (
    <>
      {fresh && <Welcome name={name} onAdd={onAdd} />}
      {empty && !fresh && (
        <div className={b.quietMonth} data-empty-month="">
          <Lac pose="hint" size={84} />
          <p>Tháng này chưa có ai kể.</p>
          <button type="button" className="btn" onClick={onAdd}>Ghi một chuyện</button>
        </div>
      )}
      <MonthCalendar view={view} events={events} today={today()} dropped={dropped} narrow={narrow} onDay={onDay} onAspect={onAspect} />
      <Doors onAspect={onAspect} />
    </>
  );
}

function Welcome({ name, onAdd }: { name: string; onAdd: () => void }) {
  return (
    <section className={b.welcome} data-new-child="">
      <Lac pose="welcome" size={96} />
      <h2>Trang đầu đang chờ <span data-user-text="">{name}</span></h2>
      <p>Một câu về điều ba mẹ thấy hôm nay là đủ để mở đầu.</p>
      <button type="button" className="btn primary" onClick={onAdd}>Ghi chuyện đầu tiên</button>
    </section>
  );
}

/** Sáu ngăn của sổ: lối vào trang từng mảng. */
function Doors({ onAspect }: { onAspect: (a: Aspect) => void }) {
  return (
    <nav className={b.doors} aria-label="Sáu ngăn của sổ">
      {ASPECTS.map((a) => (
        <button key={a} type="button" style={aspectStyle(a)} data-door={a} onClick={() => onAspect(a)}><Mark aspect={a} size={30} /><span>{label(a)}</span></button>
      ))}
    </nav>
  );
}

function Waiting() {
  return (
    <div className={b.waiting} role="status" aria-busy="true">
      <Lac pose="hint" size={96} />
      <p>Đang lật sổ…</p>
    </div>
  );
}

function Loaded<T>({ load, retry, children }: { load: Load<T>; retry: () => void; children: (data: T) => ReactNode }) {
  if (load.state === "loading") return <Waiting />;
  if (load.state === "error") {
    return (
      <div className={b.waiting} role="alert" data-load-error="">
        <Lac pose="hint" size={96} />
        <p>{load.message}</p>
        <button type="button" className="btn primary" onClick={retry}>Thử lại</button>
      </div>
    );
  }
  if (load.state === "off") return null;
  return <>{children(load.data)}</>;
}

/** Đang tắt sổ: giải thích ấm áp, một nút tới quyền; việc của con vẫn xem được. */
function Closed({ name, compact }: { name: string; compact?: boolean }) {
  const { tasks } = useStore();
  const recent = tasks.filter((t) => t.status !== "draft" && t.status !== "cancelled").slice(0, 4);
  return (
    <>
      <section className={b.closed} data-journal-off="" aria-labelledby="so-dong">
        <svg viewBox="0 0 160 110" width="170" aria-hidden="true">
          <g stroke="#20343b" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round">
            <path d="M30 12h96a6 6 0 0 1 6 6v78a6 6 0 0 1-6 6H30z" fill="#ffb066" /><path d="M30 12a10 10 0 0 0-10 10v70a10 10 0 0 0 10 10z" fill="#e8893a" />
            <path d="M52 30h58v30H52z" fill="#fff8e3" /><path d="M62 41h38M68 50h26" /><path d="M118 12v90" fill="none" />
            <path d="M118 60h24v16h-24z" fill="#ffd257" /><path d="M8 102h144" fill="none" />
          </g>
        </svg>
        <h2 id="so-dong">Cuốn sổ đang đóng</h2>
        {!compact && <p>Bật lên thì ba mẹ ghi được những điều đã thấy, con kể được hôm nay thế nào, và cả nhà xem lại theo ngày, tháng, năm.</p>}
        <p>Chỉ ghi khi ba mẹ đồng ý. Tắt lúc nào cũng được.</p>
        <Link className="btn primary" href="/phu-huynh/ho-so#so-lon-len">Xem và bật trong Gia đình</Link>
      </section>
      {!compact && recent.length > 0 && (
        <section className={b.stillThere} aria-labelledby="viec-van-day">
          <h2 id="viec-van-day">Việc của <span data-user-text="">{name}</span> vẫn ở đây</h2>
          <ul>{recent.map((t) => <li key={t.id}><Link href={`/phu-huynh/viec/${t.id}`}><span data-user-text="">{t.title}</span></Link></li>)}</ul>
          <p><Link href="/phu-huynh/tien-bo?xem=thang&mang=hoc_tap">Xem Toán</Link><Link href="/phu-huynh/tien-bo?xem=thang&mang=ki_nang">Xem việc nhà</Link></p>
        </section>
      )}
    </>
  );
}
