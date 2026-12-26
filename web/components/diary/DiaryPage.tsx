"use client";
// docs/40 "Nhật ký của con": bốn gợi ý, Viết / Nói / Vẽ, Cất riêng hoặc Cho ba mẹ đọc; trang cũ phải nhập mã của con.
// Rời trang hoặc yên 2 phút thì sổ đóng, chữ không còn trên màn. Không gửi gì cho AI.
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { AdultHelp } from "@/components/lac/AdultHelp";
import { Icon } from "@/components/Icon";
import { call } from "@/lib/api";
import { hasDangerWords, TEXT_MAX } from "@/lib/growth-catalog";
import { shareMine } from "@/lib/journal-client";
import { useStore } from "@/lib/store";
import { useSpeech } from "@/lib/tutor/useSpeech";
import { Drawing, DrawPad, type Stroke } from "./DrawPad";
import { OldPages, promptName, PROMPTS, type Page, type Prompt } from "./OldPages";
import s from "./diary.module.css";

const PREFIX = "Nhật ký: ";
export const IDLE_MS = 2 * 60_000;

export function DiaryPage() {
  const { auth, mode, consent } = useStore();
  const who = mode === "demo" ? "demo" : auth.status === "child" ? auth.childId : null;
  // Sổ riêng và chia sẻ đều nằm dưới quyền ghi hành trình. Tắt thì trang chỉ ở trong máy, rời là mất.
  const stored = mode !== "demo" && !!who && !!consent.growthJournal;
  return <Book key={`${who ?? "none"}:${stored}`} stored={stored} />;
}

function Book({ stored }: { stored: boolean }) {
  const [closed, setClosed] = useState(false);
  const [round, setRound] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const lock = useCallback(() => { if (stored) void call("DELETE", "/api/private-diary/unlock").catch(() => {}); }, [stored]);
  const close = useCallback(() => { setClosed(true); lock(); }, [lock]);
  useEffect(() => {
    if (closed) return;
    const touch = () => { clearTimeout(timer.current); timer.current = setTimeout(close, IDLE_MS); };
    const hide = () => { if (document.visibilityState === "hidden") close(); };
    const events = ["pointerdown", "pointermove", "keydown", "input"] as const;
    touch();
    for (const e of events) document.addEventListener(e, touch, true);
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("pagehide", close);
    return () => {
      clearTimeout(timer.current);
      for (const e of events) document.removeEventListener(e, touch, true);
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("pagehide", close);
    };
  }, [closed, close]);
  useEffect(() => lock, [lock]);

  return (
    <div className={s.diary} data-testid="diary">
      <header className={s.head}>
        <Link href="/hom-nay" aria-label="Về Hôm nay" className={s.back}><Icon name="back" size={26} /></Link>
        <h1>Nhật ký của con</h1>
      </header>
      {closed ? (
        <div className={s.closed}>
          <img src="/lac/avatar.webp" alt="" width={96} height={96} />
          <p>Sổ đã đóng lại.</p>
          <button type="button" className={s.keep} onClick={() => { setRound((n) => n + 1); setClosed(false); }}>Mở trang mới</button>
        </div>
      ) : <Write key={round} stored={stored} />}
    </div>
  );
}

function Write({ stored }: { stored: boolean }) {
  const [prompt, setPrompt] = useState<Prompt | null>(null);
  const [text, setText] = useState("");
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [drawing, setDrawing] = useState(false);
  const [color, setColor] = useState("#33170d");
  const [sharing, setSharing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [adult, setAdult] = useState(false);
  const [drafts, setDrafts] = useState<Page[]>([]);
  const [saved, setSaved] = useState(0);
  const area = useRef<HTMLTextAreaElement>(null);
  const speech = useSpeech();
  const empty = !text.trim() && !strokes.length;
  const reset = () => { setText(""); setStrokes([]); setPrompt(null); setDrawing(false); setSharing(false); };

  async function keep() {
    if (empty || busy) return;
    const words = text.trim();
    if (hasDangerWords(words)) setAdult(true); // mở trước khi lưu: mạng hỏng con vẫn thấy
    const page = { text: words, prompt, strokes: strokes.length ? strokes : null };
    if (!stored) {
      setDrafts((old) => [{ id: `tam-${Date.now()}`, createdAt: Date.now(), ...page }, ...old]);
      reset(); setNote("Cất rồi. Rời trang này là mất nha.");
      return;
    }
    setBusy(true); setNote("");
    try { await call("POST", "/api/private-diary", page); reset(); setNote("Đã cất riêng."); setSaved((n) => n + 1); }
    catch { setNote("Chưa cất được. Trang của con vẫn ở đây, thử lại nhé."); }
    setBusy(false);
  }
  async function send() {
    if (busy || !text.trim()) return;
    if (hasDangerWords(text)) { setSharing(false); setAdult(true); setNote("Chuyện này con kể trực tiếp với người lớn nhé."); return; }
    setBusy(true); setNote("");
    try { await shareMine({ kind: "moment", aspect: "tam_tu", text: PREFIX + text.trim() }); reset(); setNote("Ba mẹ sẽ đọc được trang này."); }
    catch { setNote("Chưa gửi được. Con thử lại nhé."); }
    setBusy(false);
  }
  async function hear() {
    if (speech.listening) return speech.stopListening();
    const got = await speech.listen({ localOnly: true });
    if ("text" in got) {
      if (hasDangerWords(got.text)) setAdult(true);
      setText((old) => `${old} ${got.text}`.trim().slice(0, TEXT_MAX - PREFIX.length));
    } else if (got.error !== "none") setNote("Mình chưa nghe được. Con viết hay vẽ nhé.");
  }

  return (
    <>
      <div className={s.prompts} role="group" aria-label="Gợi ý">
        {PROMPTS.map(([id, name]) => <button key={id} type="button" aria-pressed={prompt === id} onClick={() => setPrompt(prompt === id ? null : id)}>{name}</button>)}
      </div>
      <p className={s.seen}>{stored ? "Ba mẹ và Lạc không đọc trang này. Ai cầm máy khi con đang mở thì thấy được. Trang tự xóa sau 30 ngày." : "Ba mẹ và Lạc không đọc trang này. Ai cầm máy khi con đang mở thì thấy được. Rời trang là mất."}</p>
      <div className={s.sheet}>
        {drawing ? <DrawPad strokes={strokes} color={color} onColor={setColor} onChange={setStrokes} />
          : strokes.length > 0 && <button type="button" className={s.thumb} aria-label="Vẽ tiếp" onClick={() => setDrawing(true)}><Drawing strokes={strokes} label="Hình con vẽ" /></button>}
        <textarea ref={area} aria-label={promptName(prompt) ?? "Điều con muốn viết"} placeholder={promptName(prompt) ? `${promptName(prompt)}…` : "Hôm nay…"} rows={drawing ? 2 : 5}
          maxLength={TEXT_MAX - PREFIX.length} value={speech.listening && speech.partial ? `${text} ${speech.partial}`.trim() : text} onChange={(e) => { setText(e.target.value); setSharing(false); }} />
      </div>
      <div className={s.modes} role="group" aria-label="Cách ghi">
        <button type="button" aria-pressed={!drawing} onClick={() => { setDrawing(false); area.current?.focus(); }}><Icon name="pencil" size={30} />Viết</button>
        {speech.canListenLocal && <button type="button" aria-pressed={speech.listening} onClick={() => void hear()}><Icon name="mic" size={30} />{speech.listening ? "Xong" : "Nói"}</button>}
        <button type="button" aria-pressed={drawing} onClick={() => setDrawing(true)}>
          <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M14 4l6 6-9 9H5v-6ZM3 22q5-3 9 0t9 0" /></svg>Vẽ
        </button>
      </div>
      {sharing ? (
        <div className={s.confirm} role="group" aria-label="Trang sẽ gửi">
          <p><b>Ba mẹ của con sẽ đọc đúng trang này:</b></p>
          <blockquote data-user-text="">{PREFIX}{text.trim()}</blockquote>
          {strokes.length > 0 && <p><b>Chỉ gửi phần chữ.</b> Muốn ba mẹ xem tranh thì con đưa máy cho ba mẹ xem nhé.</p>}
          <button type="button" className={s.keep} disabled={busy} onClick={() => void send()}>Đồng ý gửi</button>
          <button type="button" className={s.quiet} onClick={() => setSharing(false)}>Giữ lại</button>
        </div>
      ) : (
        <>
          <button type="button" className={s.keep} disabled={empty || busy} onClick={() => void keep()}>Cất riêng</button>
          {stored && <button type="button" className={s.quiet} disabled={!text.trim() || busy} onClick={() => setSharing(true)}>Cho ba mẹ đọc</button>}
          {stored && !text.trim() && strokes.length > 0 && <p className={s.seen}>Trang chỉ có tranh: muốn ba mẹ xem thì con đưa máy cho ba mẹ xem nhé.</p>}
        </>
      )}
      {note && <p className={s.note} role="status">{note}</p>}
      <OldPages stored={stored} drafts={drafts} fresh={saved} onDrop={(id) => setDrafts((old) => old.filter((p) => p.id !== id))} />
      <button type="button" className={s.help} onClick={() => setAdult(true)}>Cần người lớn</button>
      {adult && <AdultHelp onClose={() => setAdult(false)} />}
    </>
  );
}
