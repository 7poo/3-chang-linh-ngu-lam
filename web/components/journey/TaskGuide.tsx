"use client";
// docs/40 "Cùng làm": toàn màn, mỗi màn một câu Lạc đọc, một hình, một nút. Kịch bản viết sẵn ở lib/chores/guides.ts.
// Chỉ con báo đã xong theo đường trạng thái sẵn có; ba mẹ mới xác nhận. AI không đánh dấu xong thay con.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AdultHelp } from "@/components/lac/AdultHelp";
import { Dialog } from "@/components/lac/Dialog";
import { Backdrop, ROOM } from "@/components/chores/Backdrop";
import { ChoreArt } from "@/components/chores/ChoreArt";
import { PhotoSteps } from "@/components/chores/PhotoSteps";
import { StuckPanel } from "@/components/chores/StuckPanel";
import { OPTION_ART, STEP_ART, SUBJECT_ICON, SUBJECT_TINT } from "@/components/chores/art-map";
import { bagGuide, guideFor, nextSchoolDay, SUBJECTS, weekdayName } from "@/lib/chores/guides";
import type { Guide, Weekday } from "@/lib/chores/types";
import { call, expectHeader } from "@/lib/api";
import { useStore } from "@/lib/store";
import type { Task } from "@/lib/tasks";
import { useSpeech } from "@/lib/tutor/useSpeech";
import { isBagTask, momNotes } from "./task-guide";
import s from "@/components/chores/together.module.css";

type Spot = { screen: string; subjects: string[]; known: boolean; phase: "steps" | "photo" };
/** Môn hay gặp đứng trước; tên dài rút lại ở nhãn để không xuống ba dòng. */
const ORDER = ["Toán", "Tiếng Việt", "Tiếng Anh", "Khoa học", "Mỹ thuật", "Thể dục", "Âm nhạc", "Tin học", "Lịch sử và Địa lí", "Đạo đức", "Công nghệ"];
const rank = (name: string) => (ORDER.indexOf(name) + 1 || 99);
const SHORT: Record<string, string> = { "Lịch sử và Địa lí": "Sử, Địa" };

/** Thoát giữa chừng thì quay lại đúng bước. Chỉ trong bộ nhớ trang, khóa theo phiên đang giữ máy. */
const spots = new Map<string, Spot>();

export function TaskGuide({ task, self = false, onClose, onReport }: { task: Task; self?: boolean; onClose: () => void; onReport: () => Promise<string | null | undefined> }) {
  const { mode, auth, consent, act } = useStore();
  const bag = isBagTask(task) || guideFor(task).id === "cap";
  const key = `${expectHeader() ?? ""}:${task.id}`;
  const childId = mode !== "demo" && auth.status === "child" ? auth.childId : null;
  const [day] = useState<Weekday>(() => nextSchoolDay(Date.now()));
  const [spot, setSpot] = useState<Spot | null>(() => {
    const kept = spots.get(key);
    if (self) return { screen: "", subjects: [], known: false, phase: "photo" };
    if (kept) return kept;
    return bag ? null : { screen: "", subjects: [], known: false, phase: "steps" };
  });
  const [picked, setPicked] = useState<string[]>(spot?.subjects ?? []);
  const [other, setOther] = useState<string | null>(null);
  const [stuck, setStuck] = useState(false);
  const [adult, setAdult] = useState(false);
  const [helping, setHelping] = useState(false);
  const [flying, setFlying] = useState(false);
  const week = useRef<Partial<Record<Weekday, string[]>>>({});
  const speech = useSpeech();

  // Soạn cặp: hỏi môn đã nhớ cho thứ đó. Không lấy được (sổ tắt, mạng) thì coi như chưa biết.
  useEffect(() => {
    if (spot) return;
    let live = true;
    const start = (names: string[]) => { if (live) { setPicked(names); setSpot({ screen: "", subjects: names, known: names.length > 0, phase: "steps" }); } };
    if (!childId) start([]);
    else call<{ days?: Partial<Record<Weekday, string[]>> }>("GET", `/api/timetable?child=${encodeURIComponent(childId)}`)
      .then((r) => { week.current = r.days ?? {}; start(week.current[day] ?? []); }, () => start([]));
    return () => { live = false; };
  }, [spot, childId, day]);

  const notes = useMemo(() => (bag ? momNotes(task) : []), [bag, task]);
  const guide: Guide | null = useMemo(() => {
    if (!spot) return null;
    if (!bag) return guideFor(task);
    const packed = bagGuide(spot.subjects, { weekday: day, known: spot.known });
    // Ba mẹ dặn thêm thì có một màn riêng ngay trước màn ảnh.
    return notes.length ? { ...packed, screens: [...packed.screens, { id: "dan", say: "Mẹ dặn thêm:", art: [{ id: "viec" }], button: "Xong rồi", stuck: ["Đọc lại từng dòng một.", "Chưa hiểu dòng nào thì hỏi ba mẹ."] }] } : packed;
  }, [spot, bag, day, task, notes]);
  const screen = guide && spot?.phase === "steps" ? guide.screens.find((x) => x.id === spot.screen) ?? guide.screens[0] : null;

  useEffect(() => { if (spot && !self) spots.set(key, spot); }, [spot, key, self]);

  const { speak, stop, on } = speech;
  const say = !screen ? "" : screen.id === "dan" ? `${screen.say} ${notes.join(". ")}` : screen.say;
  useEffect(() => { if (say && on && !stuck) void speak(say); return stop; }, [say, on, stuck, speak, stop]);

  const go = useCallback((next?: string) => {
    setStuck(false); setFlying(false); setHelping(false);
    setSpot((old) => {
      if (!old || !guide) return old;
      const at = Math.max(0, guide.screens.findIndex((x) => x.id === (screen?.id ?? "")));
      const id = next ?? guide.screens[at].next ?? guide.screens[at + 1]?.id;
      return id ? { ...old, screen: id } : { ...old, phase: "photo" };
    });
  }, [guide, screen]);

  function chooseSubjects() {
    const extra = (other ?? "").split(",").map((x) => x.trim().slice(0, 30)).filter(Boolean);
    const names = [...new Set([...picked, ...extra])].slice(0, 10);
    if (!names.length) return;
    week.current = { ...week.current, [day]: names };
    if (childId) void call("PUT", `/api/timetable?child=${encodeURIComponent(childId)}`, { days: week.current }).catch(() => {});
    const next = bagGuide(names, { weekday: day, known: false }).screens[1];
    setOther(null);
    setSpot({ screen: next.id, subjects: names, known: false, phase: "steps" });
  }

  const packing = bag && !!screen && /^(sach-|do-dung)/.test(screen.id);
  function done() {
    if (!packing || flying) return go();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return go();
    setFlying(true);
    setTimeout(() => go(), 1050);
  }

  async function needGrownUp() {
    setHelping(true);
    // Ba mẹ thấy con cần giúp. Lỗi (việc đã đổi, mạng) thì con vẫn được nhắc gọi người lớn.
    if (task.status === "assigned") await act(task.id, "child", { type: "start" });
    await act(task.id, "child", { type: "ask_help" });
  }

  const steps = guide?.screens.filter((x) => x.id !== "mon" || !spot?.known) ?? [];
  const at = screen ? Math.max(0, steps.findIndex((x) => x.id === screen.id)) : steps.length;
  const art = screen ? STEP_ART[`${guide!.id}.${screen.id}`]?.map((id) => ({ id, label: undefined as string | undefined })) ?? screen.art : [];
  const asking = screen?.id === "mon" && bag;
  const tiles = asking ? [...SUBJECTS.map((x) => x.name).sort((a, b) => rank(a) - rank(b)), ...picked.filter((n) => !SUBJECTS.some((x) => x.name === n))] : [];
  const room = ROOM[bag ? "cap" : guide?.id ?? "khac"] ?? "khach";

  return (
    <Dialog label={`Cùng làm: ${task.title}`} className={s.together} onClose={onClose}>
      <div className={s.wrap} data-testid="together" data-screen={screen?.id ?? spot?.phase ?? "dang-mo"}>
        <header className={s.top}>
          <button type="button" className={s.icon} aria-label="Đóng" onClick={onClose}>
            <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" /></svg>
          </button>
          {screen ? (
            <div className={s.dots} role="progressbar" aria-label="Các bước" aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={at + 1}>
              {steps.map((x, i) => <i key={x.id} data-state={i < at ? "done" : i === at ? "now" : "next"} />)}
            </div>
          ) : <span className={s.grow} />}
          {screen && speech.canSpeak ? (
            <button type="button" className={s.icon} aria-pressed={speech.on} aria-label={speech.on ? "Tắt tiếng Lạc đọc" : "Bật tiếng Lạc đọc"} onClick={() => speech.setOn(!speech.on)}>
              <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 9h4l6-5v16l-6-5H4Z" fill="currentColor" />{speech.on ? <path d="M17 8q3 4 0 8M20 5q5 7 0 14" /> : <path d="M17 9l5 6M22 9l-5 6" />}
              </svg>
            </button>
          ) : <span className={s.icon} />}
        </header>

        {!spot || !guide ? <p className={s.wait} role="status">Đang mở…</p>
          : spot.phase === "photo" ? (
            <PhotoSteps task={task} room={room} skip={task.canPhoto === false} canSend={!!childId && !!consent.photo && task.canPhoto !== false} onReport={async () => { const failed = await onReport(); if (!failed) spots.delete(key); return failed; }} onClose={onClose} />
          ) : stuck && screen ? (
            <StuckPanel task={task.title} step={screen.say} ways={screen.stuck} speech={speech} ai={!!childId && !!consent.companionAi} onBack={() => setStuck(false)} onAdult={() => setAdult(true)} />
          ) : helping ? (
            <>
              <div className={s.scroll}>
                <div className={s.helping} role="status">
                  <ChoreArt id="nguoi-lon" size={220} />
                  <p>Con gọi ba mẹ hay người lớn ở gần nhé. Việc này đợi con.</p>
                </div>
              </div>
              <footer className={s.foot}><button type="button" className={s.big} onClick={() => setHelping(false)}>Làm tiếp</button></footer>
            </>
          ) : screen && (
            <>
              <div className={s.scroll} key={screen.id}>
                <div className={s.talk}>
                  <img src={at % 2 ? "/lac/hint.webp" : "/lac/welcome.webp"} alt="" width={96} height={104} />
                  <p aria-live="polite">{asking ? `${weekdayName(day)} con có môn gì?` : screen.say}</p>
                </div>
                {guide.adult && at === 0 && <p className={s.adultNote}><ChoreArt id="nguoi-lon" size={40} />Việc này làm cùng người lớn nhé.</p>}
                {asking ? (
                  <>
                    <div className={s.subjects} role="group" aria-label="Chọn môn">
                      {tiles.map((name) => (
                        <button key={name} type="button" aria-label={name} aria-pressed={picked.includes(name)} style={{ background: picked.includes(name) ? SUBJECT_TINT[name] ?? "#fff0c2" : undefined }}
                          onClick={() => setPicked(picked.includes(name) ? picked.filter((x) => x !== name) : [...picked, name])}>
                          <ChoreArt id={SUBJECT_ICON[name] ?? "sach"} size={48} /><b data-user-text="">{SHORT[name] ?? name}</b>
                        </button>
                      ))}
                      <button type="button" aria-expanded={other !== null} onClick={() => setOther(other === null ? "" : null)}><ChoreArt id="mon-khac" size={48} /><b>Môn khác</b></button>
                    </div>
                    {other !== null && <input className={s.other} value={other} maxLength={60} autoFocus aria-label="Tên môn khác" placeholder="Tên môn" onChange={(e) => setOther(e.target.value)} />}
                  </>
                ) : screen.id === "dan" ? (
                  <ul className={s.note}>{notes.map((x) => <li key={x} data-user-text="">{x}</li>)}</ul>
                ) : (
                  <>
                    <div className={s.stage} data-bag={packing || undefined}>
                      <Backdrop room={room} />
                      {/* Lựa chọn đã có hình thì trên chỉ cần một hình bối cảnh. */}
                      <Pictures art={screen.options?.some((o) => o.art) ? art.slice(0, 1) : art} flying={flying} />
                      {packing && <div className={s.bag} data-full={flying || undefined}><ChoreArt id="cap" size={200} /></div>}
                    </div>
                    {screen.options && (
                      <div className={s.options} role="group" aria-label="Con chọn">
                        {screen.options.map((o) => (
                          <button key={o.label} type="button" onClick={() => go(o.next)}>
                            <ChoreArt id={OPTION_ART[o.label] ?? o.art ?? (o.label === "Đúng" ? "xong" : "thoi-khoa-bieu")} size={52} /><b>{o.label}</b>
                          </button>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
              <footer className={s.foot}>
                {asking ? <button type="button" className={s.big} disabled={!picked.length && !other?.trim()} onClick={chooseSubjects}>Xong, soạn thôi</button>
                  : !screen.options && <button type="button" className={s.big} disabled={flying} onClick={done}>{packing ? "Vào cặp rồi" : screen.button}</button>}
                {at === 0 && <button type="button" className={s.alt} onClick={() => setSpot({ ...spot, phase: "photo" })}>Con tự làm</button>}
                <div className={s.links}>
                  <button type="button" onClick={() => { stop(); setStuck(true); }}>Con gặp khó</button>
                  <button type="button" onClick={() => void needGrownUp()}>Nhờ người lớn</button>
                  <button type="button" onClick={onClose}>Để sau</button>
                </div>
              </footer>
            </>
          )}
      </div>
      {adult && <AdultHelp onClose={() => setAdult(false)} />}
    </Dialog>
  );
}

function Pictures({ art, flying }: { art: { id: string; label?: string }[]; flying: boolean }) {
  return (
    <div className={s.pics} data-count={art.length} data-fly={flying || undefined}>
      {art.map((a, i) => (
        <figure key={`${a.id}${i}`} style={{ ["--i" as string]: i, ["--n" as string]: art.length }}>
          <ChoreArt id={a.id} size={240} />
          {a.label && <figcaption>{a.label}</figcaption>}
        </figure>
      ))}
    </div>
  );
}
