"use client";
// Giao việc nhanh (docs/39): gõ một dòng, hoặc chạm một hình việc hay giao. Chạm nhầm thì bỏ được ngay.
import { useEffect, useRef, useState, type FormEvent } from "react";
import { TaskArt } from "@/components/scene";
import { newKey } from "@/lib/api";
import { today, useStore } from "@/lib/store";
import type { TaskCategory } from "@/lib/task-catalog";
import { plainName } from "./name";
import s from "./parent.module.css";

const COMMON: { label: string; title: string; category: TaskCategory }[] = [
  { label: "Gấp quần áo", title: "Gấp quần áo của con", category: "viec_nha" },
  { label: "Đọc sách", title: "Đọc sách 15 phút", category: "doc" },
  { label: "Tưới cây", title: "Tưới cây giúp mẹ", category: "viec_nha" },
  { label: "Soạn cặp", title: "Soạn cặp cho ngày mai", category: "cap" },
];

export function Give({ dueDate = today(), big = false }: { dueDate?: string; big?: boolean }) {
  const { child, activeChildId, createTask, act, busy } = useStore();
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState<{ id: string; title: string } | null>(null);
  // Giữ khóa khi bấm gửi lại đúng một dòng, máy chủ không tạo việc trùng.
  const key = useRef<{ for: string; key: string } | null>(null);
  useEffect(() => { setTitle(""); setError(""); setSent(null); }, [activeChildId]);

  async function give(text: string, category?: TaskCategory) {
    setError(""); setSent(null);
    const sig = `${activeChildId}:${dueDate}:${text}`;
    if (key.current?.for !== sig) key.current = { for: sig, key: newKey() };
    const r = await createTask({ title: text, dueDate, ...(category ? { category } : {}) }, key.current.key);
    if (r.ok) { key.current = null; setTitle(""); setSent({ id: r.id, title: text }); }
    else setError(r.error);
  }
  async function undo() {
    if (!sent) return;
    const failed = await act(sent.id, "parent", { type: "cancel" });
    if (failed) setError(failed); else setSent(null);
  }
  function submit(e: FormEvent) {
    e.preventDefault();
    if (title.trim()) void give(title.trim());
  }

  return (
    <div className={s.give}>
      <form onSubmit={submit}>
        <input value={title} maxLength={120} enterKeyHint="send" aria-label={`Việc giao cho ${plainName(child.nickname)}`} placeholder="Giao một việc cho con" onChange={(e) => setTitle(e.target.value)} />
        <button type="submit" disabled={busy || !title.trim()}>Giao</button>
      </form>
      <div className={s.picks} role="group" aria-label="Chạm hình để giao ngay">
        {COMMON.map((c) => (
          <button key={c.label} type="button" disabled={busy} onClick={() => void give(c.title, c.category)} aria-label={`Giao ngay: ${c.title}`}>
            <TaskArt category={c.category} task={c.title} size={big ? 60 : 46} /><span>{c.label}</span>
          </button>
        ))}
      </div>
      {sent && (
        <p className={s.sent} role="status">
          <span>Đã giao: <span data-user-text="">{sent.title}</span></span>
          <button type="button" className={s.link} disabled={busy} onClick={() => void undo()}>Bỏ</button>
        </p>
      )}
      {error && <p className="error" role="alert">{error}</p>}
    </div>
  );
}
