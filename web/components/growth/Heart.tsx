"use client";
// "Con thích" (docs/28 mục 4): sau khi làm xong, con bấm tim; bỏ tim được. Chỉ hiện khi đang bật sổ lớn lên.
import { useEffect, useRef, useState } from "react";
import { useStore } from "@/lib/store";
import type { Task } from "@/lib/tasks";
import h from "./heart.module.css";

export function Heart({ task, compact }: { task: Task; compact?: boolean }) {
  const { setLiked, consent } = useStore();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const on = !!task.liked;
  const prevOn = useRef(on);
  const [anim, setAnim] = useState<"lit" | "dim" | null>(on ? "lit" : null);
  const [animKey, setAnimKey] = useState(0);

  useEffect(() => {
    if (prevOn.current !== on) {
      prevOn.current = on;
      setAnim(on ? "lit" : "dim");
      setAnimKey((k) => k + 1);
    }
  }, [on]);

  if (!consent.growthJournal || (task.status !== "child_reported_done" && task.status !== "parent_confirmed")) return null;
  return (
    <span className={h.wrap}>
      <button type="button" className={`${h.heart} ${compact ? h.compact : ""}`} aria-pressed={on} disabled={busy} data-heart={task.id}
        aria-label={compact ? `Tớ thích: ${task.title}` : undefined}
        onClick={async () => { setBusy(true); setError((await setLiked(task.id, !on)) ?? ""); setBusy(false); }}>
        <svg
          key={animKey}
          width="30"
          height="30"
          viewBox="0 0 24 24"
          aria-hidden="true"
          className={anim === "lit" ? h.popLit : anim === "dim" ? h.popDim : undefined}
        >
          <path d="M12 21S3 15.500 3 9.200C3 6 5.300 4 8 4c1.800 0 3.200 1 4 2.400C12.800 5 14.200 4 16 4c2.700 0 5 2 5 5.200C21 15.500 12 21 12 21z" fill={on ? "#f4628f" : "#fff"} stroke="#253653" strokeWidth="2" strokeLinejoin="round" />
        </svg>
        {!compact && <span>{on ? "Tớ đã thích" : "Tớ thích việc này"}</span>}
      </button>
      {error && <span className="error" role="alert">{error}</span>}
    </span>
  );
}
