"use client";
import { useState } from "react";
import { useStore, type Session } from "@/lib/store";
import { Icon } from "./Icon";
import { InfoSheet } from "./visual/InfoSheet";
import { ListGroup } from "./visual/ListGroup";
import s from "./visual/progress.module.css";

function group(x: Session) {
  const days = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(x.startedAt).setHours(0, 0, 0, 0)) / 86400000);
  return days <= 0 ? "Hôm nay" : days === 1 ? "Hôm qua" : "Trước đó";
}

/** Nút "Lịch sử" mở một tờ nhỏ: mỗi nhóm ngày hiện 3 mục đầu, "+N" mở thêm. Tờ có Escape, bẫy tiêu điểm và trả tiêu điểm về nút. */
export function ChildHistory() {
  const { sessions } = useStore();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const q = query.trim().toLocaleLowerCase("vi");
  const found = sessions.filter((x) => x.title.toLocaleLowerCase("vi").includes(q));
  return (
    <>
      <button type="button" className="btn" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}><Icon name="history" />Lịch sử</button>
      <InfoSheet title="Lịch sử" open={open} onClose={() => { setOpen(false); setQuery(""); }}>
        <div className="stack">
          <label className="field">
            <span className="sr-only">Tìm trong lịch sử</span>
            <input className="input" placeholder="Tìm kiếm" value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
          {found.length === 0 && <p className="muted">{q ? "Không thấy mục nào." : "Chưa có mục nào."}</p>}
          {["Hôm nay", "Hôm qua", "Trước đó"].map((g) => (
            <ListGroup key={g} title={g} items={found.filter((x) => group(x) === g)} initialLimit={3} step={5}
              keyOf={(x) => x.id}
              renderItem={(x) => (
                <div className={s.sessRow}>
                  <span>{x.title}</span>
                  <span className="muted" title={x.kind === "cap" ? "Chuẩn bị cặp" : "Hỏi bài"}><Icon name={x.kind === "cap" ? "bag" : "math"} size={22} /></span>
                </div>
              )} />
          ))}
        </div>
      </InfoSheet>
    </>
  );
}
