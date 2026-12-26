"use client";
// docs/40 "Ảnh": mẫu chụp, chụp, xem lại, gửi; Bỏ qua ở cả bốn. Ảnh chỉ đi khi con bấm gửi, chỉ ba mẹ xem, không đưa cho AI.
// Báo đã xong vẫn đi đường trạng thái sẵn có (onReport); ảnh chỉ gửi được sau khi báo.
import { useEffect, useRef, useState } from "react";
import { PHOTO_CLOSED, sendTaskPhoto } from "@/components/journey/TaskPhoto";
import type { Task } from "@/lib/tasks";
import { artFor, TaskArt } from "@/components/scene";
import { Backdrop, type Room } from "./Backdrop";
import { ChoreArt } from "./ChoreArt";
import s from "./together.module.css";

type Stage = "mau" | "chup" | "xem" | "gui" | "xong";

export function PhotoSteps({ task, room, skip, canSend, onReport, onClose }: { task: Task; room: Room; /** Nhà không gửi ảnh được: bỏ cả bốn màn, báo xong luôn. */ skip: boolean; canSend: boolean; onReport: () => Promise<string | null | undefined>; onClose: () => void }) {
  const [stage, setStage] = useState<Stage>("mau");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [closedNote, setClosedNote] = useState("");
  const reported = useRef(false);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!file) { setPreview(""); return; }
    const url = URL.createObjectURL(file); setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  async function finish(withPhoto: boolean) {
    if (busy) return;
    setBusy(true); setError("");
    if (!reported.current) {
      let failed: string | null | undefined;
      try { failed = await onReport(); } catch { failed = "Chưa báo được. Con thử lại nhé."; }
      if (failed) { setError(failed); setBusy(false); return; }
      reported.current = true;
    }
    if (withPhoto && file) {
      try { await sendTaskPhoto(task.id, file); }
      catch (e) {
        // Thử lại cũng không được thì không giữ con ở màn gửi.
        if (e instanceof Error && e.message === PHOTO_CLOSED) setClosedNote(e.message);
        else { setError(e instanceof Error && /5 MB/.test(e.message) ? e.message : "Con đã báo xong, nhưng ảnh chưa gửi được."); setBusy(false); return; }
      }
    }
    setBusy(false); setStage("xong");
  }

  const auto = useRef(false);
  useEffect(() => {
    if (!skip || auto.current) return;
    auto.current = true;
    void finish(false);
  }, [skip]); // eslint-disable-line react-hooks/exhaustive-deps

  if (stage === "xong") return (
    <>
      <div className={s.scroll}>
        <div className={s.talk}>
          <p role="status">Mình báo ba mẹ rồi. Ba mẹ xem là xong hẳn.</p>
        </div>
        {closedNote && <p className={s.error}>{closedNote}</p>}
        <div className={s.stage}>
          <Backdrop room={room} />
          <div className={s.party} aria-hidden="true">{Array.from({ length: 18 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 96}%`, background: ["#e8392b", "#ffc53d", "#1c7ed6", "#2f9e44", "#9b7ad6"][i % 5], animationDelay: `${(i % 6) * .17}s` }} />)}</div>
          <img className={s.cheer} src="/lac/success.webp" alt="" width={260} height={283} />
          <div className={s.did}><TaskArt category={artFor(task)} task={task.title} size={96} /></div>
        </div>
      </div>
      <footer className={s.foot}><button type="button" className={s.big} onClick={onClose}>Đóng</button></footer>
    </>
  );

  if (skip) return (
    <>
      <div className={s.scroll}>
        <p className={s.wait} role="status">{error ? "" : "Đang báo ba mẹ…"}</p>
        {error && <p className={s.error} role="alert">{error}</p>}
      </div>
      <footer className={s.foot}>
        {error && <button type="button" className={s.big} disabled={busy} onClick={() => void finish(false)}>Báo ba mẹ</button>}
        <div className={s.links}><button type="button" onClick={onClose}>Để sau</button></div>
      </footer>
    </>
  );

  const say = !canSend ? "Con làm xong thì bấm để mình báo ba mẹ." : stage === "mau" ? "Chụp đồ thôi nhé, đừng chụp người." : stage === "chup" ? "Giơ máy lên cho rõ đồ rồi bấm chụp." : stage === "xem" ? "Ảnh rõ chưa con?" : "Gửi ảnh này cho ba mẹ nhé? Chỉ ba mẹ xem.";
  return (
    <>
      <div className={s.scroll}>
        <div className={s.talk}>
          <img src="/lac/hint.webp" alt="" width={96} height={104} />
          <p aria-live="polite">{say}</p>
        </div>
        {stage === "chup" && canSend ? (
          <button type="button" className={s.shutter} onClick={() => input.current?.click()}>
            <ChoreArt id="may-anh" size={200} /><b>Chụp ảnh</b>
          </button>
        ) : (
          <div className={s.stage}>
            <Backdrop room={room} />
            {!canSend ? <div className={s.solo}><TaskArt category={artFor(task)} task={task.title} size={240} /></div>
              : stage === "mau" ? (
                <div className={s.sample}>
                  <figure data-ok="yes"><ChoreArt id={room === "hoc" ? "cap" : "viec"} size={130} /><figcaption>Đúng: chụp đồ</figcaption></figure>
                  <figure data-ok="no"><ChoreArt id="nguoi-lon" size={130} /><figcaption>Đừng chụp người</figcaption></figure>
                </div>
              ) : preview && <img className={s.preview} src={preview} alt="Ảnh con vừa chụp" />}
          </div>
        )}
        {error && <p className={s.error} role="alert">{error}</p>}
      </div>
      <input ref={input} type="file" accept="image/*" capture="environment" hidden aria-label="Ảnh việc con làm"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) { setFile(f); setStage("xem"); } e.target.value = ""; }} />
      <footer className={s.foot}>
        {!canSend ? <button type="button" className={s.big} disabled={busy} onClick={() => void finish(false)}>Báo ba mẹ</button>
          : stage === "mau" ? <button type="button" className={s.big} onClick={() => setStage("chup")}>Mình hiểu rồi</button>
          : stage === "xem" ? <><button type="button" className={s.big} onClick={() => setStage("gui")}>Dùng ảnh này</button><button type="button" className={s.alt} onClick={() => { setFile(null); setStage("chup"); }}>Chụp lại</button></>
          : stage === "gui" ? <button type="button" className={s.big} disabled={busy} onClick={() => void finish(true)}>{busy ? "Đang gửi…" : "Gửi ba mẹ"}</button>
          : null}
        {canSend && <div className={s.links}><button type="button" disabled={busy} onClick={() => void finish(false)}>Bỏ qua</button><button type="button" onClick={onClose}>Để sau</button></div>}
        {!canSend && <div className={s.links}><button type="button" onClick={onClose}>Để sau</button></div>}
      </footer>
    </>
  );
}
