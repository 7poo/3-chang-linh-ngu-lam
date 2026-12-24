"use client";
// Ghi khoảnh khắc (docs/29 mục 7): tấm trượt từ dưới lên, một màn ở 390×844. Gợi ý kể điều đã thấy, không khen chung chung.
import { useRef, useState } from "react";
import { ConfirmButton } from "@/app/phu-huynh/_components/ConfirmButton";
import { InfoSheet } from "@/components/visual/InfoSheet";
import { friendly, newKey, type ParentNote } from "@/lib/api";
import { ASPECTS, MARKERS, MARKER_LABEL, NOTE_EXAMPLE, NOTE_PROMPT, TEXT_MAX, TOPICS, VISIBILITY_LABEL, type Aspect, type Marker } from "@/lib/growth-catalog";
import type { JourneyEvent } from "@/lib/growth";
import { today, useStore } from "@/lib/store";
import { isDay } from "./dates";
import { aspectStyle, label, Mark } from "./marks";
import s from "./sheet.module.css";

export type Editing = { entry: JourneyEvent | null; aspect: Aspect | null; day: string };
const PROMPT: Record<Aspect, string> = {
  hoc_tap: "Con đã học hay làm được gì?", tam_tu: "Con đã nói hay tỏ ra thế nào?", ki_nang: NOTE_PROMPT,
  so_thich: "Con mải mê với gì?", quan_he: "Con đã chơi hay làm gì cùng ai?", suc_khoe: "Con ăn, ngủ, chơi thế nào?",
};
// Gợi ý không nêu tên bạn của con (docs/28 mục 2).

export function MomentSheet({ editing, onClose, onSaved }: { editing: Editing | null; onClose: () => void; onSaved: (date: string, removed?: boolean) => void }) {
  return (
    <InfoSheet title={editing?.entry ? "Sửa khoảnh khắc" : "Ghi khoảnh khắc"} open={!!editing} onClose={onClose}>
      {editing && <Form key={editing.entry?.refId ?? "new"} editing={editing} onClose={onClose} onSaved={onSaved} />}
    </InfoSheet>
  );
}

function Form({ editing, onClose, onSaved }: { editing: Editing; onClose: () => void; onSaved: (date: string, removed?: boolean) => void }) {
  const { journal } = useStore();
  const e = editing.entry;
  const [text, setText] = useState(e?.text ?? "");
  const [aspect, setAspect] = useState<Aspect | null>(e?.aspect ?? editing.aspect);
  const [topic, setTopic] = useState(e?.topic ?? "");
  const [marker, setMarker] = useState<Marker>(e?.marker ?? "thuong");
  const [shared, setShared] = useState(e?.visibility === "shared");
  const [day, setDay] = useState(e?.date ?? (editing.day > today() ? today() : editing.day));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const key = useRef({ value: newKey(), sig: "" });

  async function save(ev: React.FormEvent) {
    ev.preventDefault();
    if (!text.trim()) return setError("Ba mẹ viết một câu về điều đã thấy nhé.");
    if (!aspect) return setError("Ba mẹ chọn một mảng nhé.");
    if (!isDay(day) || day > today()) return setError("Ba mẹ chọn một ngày không sau hôm nay nhé.");
    const note: ParentNote = { text: text.trim(), aspect, topic: topic || null, marker, visibility: shared ? "shared" : "parents", happened_on: day };
    const sig = JSON.stringify(note);
    if (key.current.sig && key.current.sig !== sig) key.current.value = newKey();
    key.current.sig = sig;
    setBusy(true); setError("");
    try {
      if (e) await journal.updateMoment(e.refId, note); else await journal.createMoment(note, key.current.value);
      onSaved(day);
      onClose();
    } catch (err) { setError(friendly(err)); setBusy(false); }
  }
  async function remove() {
    if (!e) return;
    setBusy(true);
    try { await journal.deleteMoment(e.refId); onSaved(e.date, true); onClose(); }
    catch (err) { setError(friendly(err)); setBusy(false); }
  }

  const topics = aspect ? TOPICS[aspect] : [];
  return (
    <form className={s.form} onSubmit={save} noValidate>
      <label className={s.text}>
        <span>{aspect ? PROMPT[aspect] : NOTE_PROMPT}</span>
        <textarea rows={3} maxLength={TEXT_MAX} value={text} placeholder={NOTE_EXAMPLE} onChange={(x) => setText(x.target.value)} />
      </label>
      <fieldset className={s.aspects}>
        <legend className="sr-only">Mảng</legend>
        {ASPECTS.map((a) => (
          <label key={a} style={aspectStyle(a)}>
            <input type="radio" name="mang" value={a} checked={aspect === a} onChange={() => { setAspect(a); setTopic(""); }} />
            <Mark aspect={a} size={26} /><span>{label(a)}</span>
          </label>
        ))}
      </fieldset>
      {topics.length > 0 && (
        <select className={s.select} aria-label={aspect === "hoc_tap" ? "Môn học" : "Chủ đề"} value={topic} onChange={(x) => setTopic(x.target.value)}>
          <option value="">{aspect === "hoc_tap" ? "Môn học (không bắt buộc)" : "Chủ đề (không bắt buộc)"}</option>
          {topics.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
        </select>
      )}
      <fieldset className={s.markers}>
        <legend className="sr-only">Kiểu khoảnh khắc</legend>
        {MARKERS.map((m) => (
          <label key={m}><input type="radio" name="kieu" value={m} checked={marker === m} onChange={() => setMarker(m)} /><span>{MARKER_LABEL[m]}</span></label>
        ))}
      </fieldset>
      <div className={s.row}>
        <label className={s.date}><span className="sr-only">Ngày</span><input type="date" value={day} max={today()} onChange={(x) => setDay(x.target.value)} /></label>
        <label className={s.switch}><input type="checkbox" role="switch" checked={shared} onChange={(x) => setShared(x.target.checked)} /><i aria-hidden="true" /><span>{VISIBILITY_LABEL.shared}</span></label>
      </div>
      {error && <p className={s.error} role="alert">{error}</p>}
      <button type="submit" className={s.save} disabled={busy}>{busy ? "Đang lưu" : "Lưu"}</button>
      {e && <div className={s.remove}><ConfirmButton label="Xóa khoảnh khắc" confirmLabel="Xóa" question="Xóa khoảnh khắc này? Không lấy lại được." onConfirm={() => void remove()} /></div>}
    </form>
  );
}
