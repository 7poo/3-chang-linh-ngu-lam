"use client";
// Trang cũ: phải nhập lại mã của con (máy chủ giới hạn số lần thử, mở tối đa 5 phút).
import { useEffect, useState, type FormEvent } from "react";
import { call } from "@/lib/api";
import { Drawing, type Stroke } from "./DrawPad";
import s from "./diary.module.css";

export const PROMPTS = [["vui", "Vui nhất"], ["buc", "Bực mình"], ["uoc", "Con ước"], ["la", "Lạ ghê"]] as const;
export type Prompt = (typeof PROMPTS)[number][0];
export const promptName = (p: Prompt | null): string | null => PROMPTS.find(([id]) => id === p)?.[1] ?? null;
export type Page = { id: string; text: string; prompt: Prompt | null; strokes: Stroke[] | null; createdAt: number };

const day = (at: number) => new Date(at).toLocaleDateString("vi-VN", { day: "numeric", month: "numeric" });

export function OldPages({ stored, drafts, fresh, onDrop }: { stored: boolean; drafts: Page[]; fresh: number; onDrop: (id: string) => void }) {
  const [asking, setAsking] = useState(false);
  const [pin, setPin] = useState("");
  const [pages, setPages] = useState<Page[] | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const shown = stored ? pages : drafts.length ? drafts : null;

  const shut = () => { setPages(null); setOpen(null); setAsking(true); };
  const load = async () => setPages((await call<{ entries: Page[] }>("GET", "/api/private-diary")).entries);
  // Vừa cất một trang mới trong lúc sổ đang mở thì đọc lại; hết hạn mở khóa thì đóng.
  useEffect(() => { if (fresh && pages) void load().catch(shut); }, [fresh]); // eslint-disable-line react-hooks/exhaustive-deps

  async function unlock(e: FormEvent) {
    e.preventDefault();
    if (busy || !pin) return;
    setBusy(true); setError("");
    try { await call("POST", "/api/private-diary/unlock", { pin }); await load(); setAsking(false); }
    catch (x) {
      // Con chưa có mã riêng (ba mẹ đưa máy, không lập tài khoản): nói cho dễ hiểu.
      setError((x as { code?: string }).code === "no_child_pin" ? "Con chưa có mã riêng nên chưa mở được trang cũ. Con nhờ ba mẹ tạo mã ở mục Gia đình nhé." : x instanceof Error && x.message ? x.message : "Chưa mở được. Con thử lại nhé.");
    }
    setPin(""); setBusy(false);
  }
  async function remove(id: string) {
    if (!stored) { onDrop(id); setOpen(null); return; }
    setBusy(true); setError("");
    try { await call("DELETE", `/api/private-diary/${encodeURIComponent(id)}`); setPages((old) => old?.filter((p) => p.id !== id) ?? null); setOpen(null); }
    catch { shut(); }
    setBusy(false);
  }
  const picked = shown?.find((p) => p.id === open);

  return (
    <section className={s.old} aria-label="Trang cũ">
      <h2>Trang cũ</h2>
      {stored && !pages && !asking && <button type="button" className={s.quiet} onClick={() => setAsking(true)}>Xem trang cũ</button>}
      {stored && !pages && asking && (
        <form className={s.pin} onSubmit={unlock}>
          <label htmlFor="diary-pin">Nhập mã của con</label>
          <div>
            <input id="diary-pin" type="password" inputMode="numeric" autoComplete="off" maxLength={6} value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))} />
            <button type="submit" disabled={busy || pin.length < 4}>Mở</button>
          </div>
        </form>
      )}
      {!stored && !shown && <p className={s.none}>Chưa có trang nào.</p>}
      {stored && pages && !pages.length && <p className={s.none}>Chưa có trang nào.</p>}
      {shown && shown.length > 0 && (
        <ul>
          {shown.map((p) => (
            <li key={p.id}>
              <button type="button" aria-expanded={open === p.id} onClick={() => setOpen(open === p.id ? null : p.id)}>
                <b>{day(p.createdAt)}</b><span>{promptName(p.prompt) ?? (p.strokes ? "Hình vẽ" : "Ghi")}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {picked && (
        <article className={s.sheet}>
          {picked.strokes && <Drawing strokes={picked.strokes} label="Hình con vẽ" />}
          {picked.text && <p data-user-text="">{picked.text}</p>}
          <button type="button" className={s.quiet} disabled={busy} onClick={() => void remove(picked.id)}>Xóa trang này</button>
        </article>
      )}
      {error && <p className={s.note} role="alert">{error}</p>}
    </section>
  );
}
