"use client";
// Thời khóa biểu của từng con (docs/40): chọn thứ, chạm môn để bật tắt. Không gõ. Lần soạn cặp sau Lạc hỏi theo đúng thứ.
import { useEffect, useState } from "react";
import { call } from "@/lib/api";
import { SUBJECTS } from "@/lib/chores/guides";
import type { Timetable, Weekday } from "@/lib/chores/types";
import m from "../me.module.css";

const DAYS: { id: Weekday; short: string; name: string }[] = [
  { id: "2", short: "T2", name: "Thứ Hai" }, { id: "3", short: "T3", name: "Thứ Ba" }, { id: "4", short: "T4", name: "Thứ Tư" },
  { id: "5", short: "T5", name: "Thứ Năm" }, { id: "6", short: "T6", name: "Thứ Sáu" }, { id: "7", short: "T7", name: "Thứ Bảy" },
];

export function TimetableCard({ childId }: { childId: string }) {
  const url = `/api/timetable?child=${encodeURIComponent(childId)}`;
  const [table, setTable] = useState<Timetable["days"] | null>(null);
  const [day, setDay] = useState<Weekday>("2");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    let alive = true;
    call<Timetable>("GET", url).then((r) => { if (alive) setTable(r.days ?? {}); }, () => { if (alive) setError("Chưa tải được thời khóa biểu."); });
    return () => { alive = false; };
  }, [url]);
  const mine = table?.[day] ?? [];
  // Môn có sẵn, cộng những môn đã ghi mà không có trong danh sách (không để mất).
  const names = [...SUBJECTS.map((x) => x.name), ...mine.filter((n) => !SUBJECTS.some((x) => x.name === n))];
  const full = mine.length >= 10;

  async function toggle(name: string) {
    if (!table || busy) return;
    const next = { ...table, [day]: mine.includes(name) ? mine.filter((x) => x !== name) : [...mine, name] };
    setTable(next); setBusy(true); setError("");
    try { setTable((await call<Timetable>("PUT", url, { days: next })).days); }
    catch { setTable(table); setError("Chưa lưu được. Thử lại nhé."); }
    setBusy(false);
  }

  return (
    <div data-testid="timetable">
      <div className={m.days} role="group" aria-label="Chọn thứ">
        {DAYS.map((d) => (
          <button key={d.id} type="button" aria-pressed={d.id === day} aria-label={`${d.name}, ${table?.[d.id]?.length ?? 0} môn`} onClick={() => setDay(d.id)}>
            {d.short}<small aria-hidden="true">{table?.[d.id]?.length || "–"}</small>
          </button>
        ))}
      </div>
      {table === null ? !error && <p className={m.empty} role="status">Đang tải…</p> : (
        <div className={m.subjects} role="group" aria-label={`Môn ngày ${DAYS.find((d) => d.id === day)!.name}`}>
          {names.map((n) => (
            <button key={n} type="button" aria-pressed={mine.includes(n)} disabled={busy || (full && !mine.includes(n))} onClick={() => void toggle(n)} data-user-text="">{n}</button>
          ))}
        </div>
      )}
      {full && <p className={m.empty}>Mỗi ngày tối đa 10 môn.</p>}
      {error && <p className="error" role="alert">{error}</p>}
    </div>
  );
}
