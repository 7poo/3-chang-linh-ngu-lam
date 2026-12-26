"use client";
// "Hôm nay" của con (docs/40, màn 4): một việc hình to, việc khác là thẻ nhỏ, sáu khuôn mặt, bìa nhật ký, dải hình việc đã làm, thư ba mẹ.
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/Icon";
import { AdultHelp } from "@/components/lac/AdultHelp";
import { Dialog } from "@/components/lac/Dialog";
import { momTasks } from "@/components/lac/logic";
import { MoodFace, TaskArt, artFor } from "@/components/scene";
import { Workshop } from "@/components/xuong";
import { hasDangerWords, MOOD_LABEL, MOODS, REPLY_LABEL, SAFETY_LINE, SEEN_BY_PARENTS, type Mood } from "@/lib/growth-catalog";
import type { SavedGame } from "@/lib/lac/contract";
import { stops } from "@/lib/lac/stops";
import { today as storeToday, useStore } from "@/lib/store";
import type { Task } from "@/lib/tasks";
import { ActPic, gameOf } from "./ActPic";
import { Calm } from "./Calm";
import { TaskGuide } from "./TaskGuide";
import { removeEntry, seenMail, shareMood, useDay, useGames, useMine, type MineEntry } from "./data";
import type { Act } from "./types";
import { actLine, dayName, HEAVY, MOOD_ANSWER, todayKey } from "./words";
import s from "./child.module.css";

export function Today() {
  const { auth, mode, consent } = useStore();
  const who = mode === "demo" ? "demo" : auth.status === "child" ? auth.childId : null;
  const on = mode === "demo" || !!consent.growthJournal;
  const day = todayKey();
  const view = useDay(on ? who : null, day);
  const games = useGames(mode === "demo" ? null : who).data;
  const mine = useMine(on && mode !== "demo");
  const [play, setPlay] = useState<SavedGame | null>(null);
  // Vừa báo xong một việc thì Lạc hỏi thăm (chỉ khi hôm nay con chưa chọn mặt).
  const [justDone, setJustDone] = useState(false);
  // Tâm trạng có khối riêng: không đặt khuôn mặt cạnh việc đã làm.
  const acts = (view.data?.acts ?? []).filter((a) => a.kind !== "tam_trang" && a.kind !== "ke");

  return (
    <div className={s.today} data-testid="today">
      <h1 className={s.title}>Hôm nay</h1>
      <div className={s.cols}>
        <div className={s.areaChores}><Chores onDone={() => { setJustDone(true); view.reload(); }} /></div>
        <div className={s.areaFeel}>
          <Feeling entries={mine.data} reload={() => { mine.reload(); view.reload(); }} ask={justDone} demo={mode === "demo"} on={on} />
          <DiaryCover />
        </div>
        <div className={s.areaDone}>
          {view.failed && <p className={s.hint} role="alert">Chưa mở được. <button type="button" className={s.textBtn} onClick={view.reload}>Thử lại</button></p>}
          {acts.length > 0 && <Strip acts={acts} games={games} onPlay={setPlay} />}
          {on && mine.data && <Mail entries={mine.data} />}
        </div>
      </div>
      {play && (
        <Dialog label={`Chơi trò ${play.spec.title}`} className={s.full} onClose={() => setPlay(null)}>
          <Workshop idea="" saved={play} onClose={() => { setPlay(null); view.reload(); }} />
        </Dialog>
      )}
    </div>
  );
}

/** Số thẻ nhỏ hiện sẵn dưới việc nổi bật. */
const MINI = 4;

/** Việc mẹ giao: một việc hình to, việc khác thẻ nhỏ. Cùng đường chuyển trạng thái như thẻ ở trang Lạc: con chỉ báo, mẹ xác nhận. */
function Chores({ onDone }: { onDone: () => void }) {
  const { tasks, act } = useStore();
  const router = useRouter();
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [guided, setGuided] = useState<{ task: Task; self: boolean } | null>(null);
  const [first, setFirst] = useState("");
  const [opened, setOpened] = useState("");
  const [all, setAll] = useState(false);
  const now = storeToday();
  const open = momTasks(tasks, now);
  const main = open.find((t) => t.id === first) ?? open[0];
  const rest = open.filter((t) => t !== main);
  const done = tasks.filter((t) => t.origin !== "child" && t.dueDate === now && (t.status === "child_reported_done" || t.status === "parent_confirmed"));
  async function run(t: Task, type: "child_report_all_done" | "reopen"): Promise<string | null | undefined> {
    if (busy) return "Con đợi một chút nhé.";
    setBusy(t.id); setError("");
    const failed = await act(t.id, "child", { type });
    if (failed) setError(failed); else if (type === "child_report_all_done") onDone();
    setBusy("");
    return failed;
  }
  return (
    <section className={s.chores} aria-label="Việc mẹ giao" data-testid="chores">
      {main ? (
        <div className={s.hero}>
          <TaskArt category={artFor(main)} task={main.title} size={132} />
          <h2 data-user-text="">{main.title}</h2>
          <p>Mẹ giao</p>
          <button type="button" className={s.go} aria-label={`Cùng làm với Lạc: ${main.title}`} onClick={() => setGuided({ task: main, self: false })}>Cùng làm với Lạc</button>
          <button type="button" className={s.goAlt} aria-label={`Con tự làm: ${main.title}`} onClick={() => setGuided({ task: main, self: true })}>Con tự làm</button>
        </div>
      ) : (
        <div className={s.hero}>
          <img src={done.length ? "/lac/success.webp" : "/lac/welcome.webp"} alt="" width={128} height={138} />
          <h2>{done.length ? "Xong hết rồi. Kể mình nghe không?" : "Hôm nay chưa có việc mẹ giao."}</h2>
          <button type="button" className={s.go} onClick={() => router.push("/")}>{done.length ? "Kể Lạc nghe" : "Nói chuyện với Lạc"}</button>
        </div>
      )}
      {(rest.length > 0 || done.length > 0) && (
        <ul className={s.minis}>
          {(all ? rest : rest.slice(0, MINI)).map((t) => (
            <li key={t.id}>
              <button type="button" className={s.mini} aria-label={`Làm việc này trước: ${t.title}`} onClick={() => setFirst(t.id)}>
                <TaskArt category={artFor(t)} task={t.title} size={44} />
                <span><b data-user-text="">{t.title}</b><small>chưa làm</small></span>
              </button>
            </li>
          ))}
          {(all ? done : done.slice(0, Math.max(0, MINI - rest.length))).map((t) => {
            const inner = (<>
              <TaskArt category={artFor(t)} task={t.title} size={44} />
              <span><b data-user-text="">{t.title}</b><small>{t.status === "parent_confirmed" ? "mẹ xem rồi" : "chờ mẹ xem"}</small></span>
            </>);
            // Việc còn chờ mẹ xem: chạm thẻ mới hiện "Chưa xong", để màn không đầy chữ gạch chân.
            return (
              <li key={t.id}>
                {t.status === "child_reported_done"
                  ? <button type="button" className={s.mini} aria-expanded={opened === t.id} onClick={() => setOpened(opened === t.id ? "" : t.id)}>{inner}</button>
                  : <div className={s.mini}>{inner}</div>}
                {opened === t.id && t.status === "child_reported_done" && <button type="button" className={s.textBtn} disabled={!!busy} aria-label={`Chưa xong: ${t.title}`} onClick={() => void run(t, "reopen")}>Chưa xong</button>}
              </li>
            );
          })}
        </ul>
      )}
      {rest.length + done.length > MINI && <button type="button" className={s.more} aria-expanded={all} onClick={() => setAll(!all)}>{all ? "Thu gọn" : `Xem thêm ${rest.length + done.length - MINI} việc`}</button>}
      {error && <p className={s.error} role="alert">{error}</p>}
      {guided && <TaskGuide task={guided.task} self={guided.self} onClose={() => setGuided(null)} onReport={() => run(guided.task, "child_report_all_done")} />}
    </section>
  );
}

/** Dải hình việc đã làm hôm nay, không ghi giờ. Trò thì chạm để chơi lại. */
function Strip({ acts, games, onPlay }: { acts: Act[]; games?: SavedGame[] | null; onPlay: (g: SavedGame) => void }) {
  return (
    <section aria-label="Con đã làm gì hôm nay">
      <h2>Con đã làm</h2>
      <ol className={s.strip} data-testid="day-path">
        {stops(acts).map(({ act, n }) => {
          const game = gameOf(act, games);
          const inner = (<><ActPic act={act} games={games} size={56} />{n > 1 && <i>×{n}</i>}<small data-user-text="">{act.label}</small></>);
          return (
            <li key={act.id} data-kind={act.kind}>
              {game ? <button type="button" aria-label={`${actLine(act)}. Chạm để chơi`} onClick={() => onPlay(game)}>{inner}</button> : <div title={actLine(act)}>{inner}</div>}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function DiaryCover() {
  return (
    <Link href="/nhat-ky" className={s.cover}>
      <svg viewBox="0 0 64 64" width="58" height="58" aria-hidden="true">
        <g stroke="#33170d" strokeWidth="3" strokeLinejoin="round">
          <rect x="12" y="6" width="42" height="52" rx="5" fill="#ffc53d" />
          <path d="M12 11q0-5 5-5h4v52h-4q-5 0-5-5Z" fill="#e8492f" />
          <path d="M38 27c-4-7-13-2-8 5l8 8 8-8c5-7-4-12-8-5Z" fill="#fff" />
        </g>
      </svg>
      <span><b>Nhật ký của con</b><small>Chuyện vui, chuyện bực, điều ước</small></span>
      <Icon name="chevron" size={22} />
    </Link>
  );
}

/**
 * Sáu khuôn mặt, một chạm, Lạc đáp ngay. Rồi hai lối ngang nhau: "Kể cho ba mẹ" (lưu) hoặc "Chỉ kể Lạc nghe" (không gửi đi đâu).
 * Câu nguy hiểm thì dừng trước khi gửi (docs/28 mục 5): người con sợ có thể chính là người đọc.
 */
/** `on`: sổ hành trình đang bật thì mới có lối "Kể cho ba mẹ". Lối "Chỉ kể Lạc nghe" không gọi mạng, không lưu ở đâu. */
function Feeling({ entries, reload, ask, demo, on }: { entries: MineEntry[] | null; reload: () => void; ask: boolean; demo: boolean; on: boolean }) {
  const day = todayKey();
  // Mỗi lần chia sẻ là một mục có giờ riêng; không gộp thành tâm trạng của cả ngày.
  const shared = (entries ?? []).filter((e) => e.author === "child" && e.kind === "mood" && e.happenedOn === day);
  const [mood, setMood] = useState<Mood | null>(null);
  const [way, setWay] = useState<"ba_me" | "lac" | null>(null);
  const [text, setText] = useState("");
  const [held, setHeld] = useState(false);
  const [adult, setAdult] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [every, setEvery] = useState(false);
  const mineAll = (entries ?? []).filter((e) => e.author === "child");

  const pick = (m: Mood) => { setMood(m); setWay(null); setText(""); setHeld(false); setNote(""); };
  async function send() {
    if (!mood || busy) return;
    setBusy(true); setNote("");
    try {
      if (!demo) await shareMood(mood, text.trim());
      setMood(null); setWay(null); setText(""); setHeld(false); setNote("Ba mẹ sẽ thấy nha.");
      reload();
    } catch { setNote("Chưa gửi được. Con thử lại nha."); }
    setBusy(false);
  }
  async function remove(id: string) {
    setBusy(true); setNote("");
    try { await removeEntry(id); reload(); } catch { setNote("Chưa xóa được. Con thử lại nha."); }
    setBusy(false);
  }
  function tell(e: FormEvent) {
    e.preventDefault();
    if (hasDangerWords(text)) { setHeld(true); setAdult(true); return; }
    void send();
  }

  return (
    <section className={s.feeling} aria-label="Con thấy thế nào" data-testid="feeling">
      <h2>{ask && !mood ? "Xong một việc rồi! Con thấy sao?" : "Giờ con thấy sao?"}</h2>
      <div className={s.faces} role="group" aria-label="Chọn tâm trạng">
        {MOODS.map((m) => (
          <button key={m} type="button" aria-label={MOOD_LABEL[m]} title={MOOD_LABEL[m]} aria-pressed={mood === m} disabled={busy} data-mood-pick={m} onClick={() => pick(m)}>
            <MoodFace mood={m} size={50} title="" />
          </button>
        ))}
      </div>
      {mood && (
        <div className={s.ask}>
          <img src="/lac/avatar.webp" alt="" width={44} height={44} />
          <p role="status">{MOOD_ANSWER[mood]}</p>
        </div>
      )}
      {mood && !way && !held && (
        <div className={s.ways} role="group" aria-label="Con muốn kể cho ai">
          {on && <button type="button" onClick={() => setWay("ba_me")}>Kể cho ba mẹ</button>}
          <button type="button" onClick={() => setWay("lac")}>Chỉ kể Lạc nghe</button>
        </div>
      )}
      {mood && way === "ba_me" && !held && (
        <form className={s.share} onSubmit={tell}>
          <p className={s.seen}><Icon name="eye" size={18} />{SEEN_BY_PARENTS}</p>
          <input value={text} maxLength={200} aria-label="Kể thêm một câu" placeholder="Kể thêm một câu? (không bắt buộc)" enterKeyHint="send" onChange={(e) => setText(e.target.value)} />
          <div className={s.row}>
            <button type="submit" className={s.go} disabled={busy}>Gửi ba mẹ</button>
            <button type="button" className={s.textBtn} onClick={() => { setWay(null); setText(""); }}>Thôi</button>
          </div>
        </form>
      )}
      {mood && way === "lac" && <p className={s.said}>Mình nghe rồi. Chuyện này không lưu lại đâu.</p>}
      {mood && HEAVY.includes(mood) && !held && <Calm onAdult={() => setAdult(true)} />}
      {held && (
        <div className={s.held} role="alert">
          <p>{SAFETY_LINE}</p>
          <div className={s.row}>
            <button type="button" className={s.go} onClick={() => setAdult(true)}>Tìm người lớn</button>
            <button type="button" className={s.goAlt} disabled={busy} onClick={() => void send()}>Gửi cho ba mẹ</button>
            <button type="button" className={s.textBtn} onClick={() => { setHeld(false); setText(""); setWay(null); setMood(null); }}>Không gửi</button>
          </div>
        </div>
      )}
      {shared.length > 0 && <Told entries={shared} busy={busy} onRemove={remove} />}
      {note && <p className={s.hint} role="status">{note}</p>}
      {mineAll.length > 0 && <button type="button" className={s.textBtn} onClick={() => setEvery(true)}>Xem và xóa điều con đã kể</button>}
      {every && (
        <Dialog label="Điều con đã kể" className={s.every} onClose={() => setEvery(false)}>
          <div className={s.everyHead}>
            <h2>Điều con đã kể</h2>
            <button type="button" className={s.textBtn} onClick={() => setEvery(false)}>Đóng</button>
          </div>
          {mineAll.length === 0 ? <p className={s.hint}>Không còn gì ở đây.</p> : <Told entries={mineAll} busy={busy} onRemove={remove} dated />}
        </Dialog>
      )}
      {adult && <AdultHelp onClose={() => setAdult(false)} />}
    </section>
  );
}

/** Những lần con đã kể, mỗi lần một nút xóa. `dated`: kèm ngày (danh sách mọi ngày). */
function Told({ entries, busy, onRemove, dated }: { entries: MineEntry[]; busy: boolean; onRemove: (id: string) => void; dated?: boolean }) {
  return (
    <ul className={s.sent} aria-label={dated ? "Mọi điều con đã kể" : "Con đã kể ba mẹ hôm nay"}>
      {entries.map((e) => {
        const what = e.mood ? MOOD_LABEL[e.mood] : "Điều con kể";
        const text = e.text || [e.answers?.happy, e.answers?.hard, e.answers?.try].filter(Boolean).join(" ");
        const when = `${dated ? ` ${dayName(e.happenedOn)}` : ""}${e.time ? ` lúc ${e.time}` : ""}`;
        return (
          <li key={e.id}>
            {e.mood ? <MoodFace mood={e.mood} size={36} /> : <Envelope />}
            <span>{dated && <time>{dayName(e.happenedOn)}</time>}{e.time && <time>{e.time}</time>}{text && <em data-user-text="">{text}</em>}</span>
            <button type="button" disabled={busy} aria-label={`Xóa: ${what}${when}`} onClick={() => onRemove(e.id)}><Icon name="trash" size={20} /></button>
          </li>
        );
      })}
    </ul>
  );
}

/** Lời ba mẹ gửi lại: lời đáp cho điều con chia sẻ và ghi chú ba mẹ cho con xem. */
function Mail({ entries }: { entries: MineEntry[] }) {
  const letters = entries.filter((e) => (e.author === "child" && e.reply) || e.author === "parent").slice(0, 3);
  const some = letters.length > 0;
  useEffect(() => { if (some) void seenMail().catch(() => {}); }, [some]);
  if (!some) return null;
  return (
    <section className={s.mail} aria-label="Lời ba mẹ gửi" data-testid="mail">
      <h2>Ba mẹ gửi con</h2>
      <ul>
        {letters.map((e) => (
          <li key={e.id}>
            <Envelope />
            <div>
              {e.author === "parent" ? <p data-user-text="">{e.text}</p> : <p>{REPLY_LABEL[e.reply!]}</p>}
              <small>{dayName(e.happenedOn)}</small>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Envelope() {
  return (
    <svg viewBox="0 0 64 48" width="56" height="42" aria-hidden="true">
      <g stroke="#33170d" strokeWidth="2.6" strokeLinejoin="round">
        <path d="M4 6h56v38H4Z" fill="#fff" />
        <path d="M4 6l28 22L60 6" fill="#fde3c0" />
        <path d="M32 36c-10-6-8-14-3-13l3 3 3-3c5-1 7 7-3 13Z" fill="#e8492f" />
      </g>
    </svg>
  );
}
