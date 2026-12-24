"use client";
// Điều tớ thích (docs/30 3.7): kệ gỗ gồm việc bé bấm tim và chuyện "Món tớ thích". Không đếm.
import Link from "next/link";
import { useState } from "react";
import { Lac } from "@/components/Lac";
import { selfPickCategory } from "@/lib/self-pick";
import { CATEGORY_INFO, categoryOf } from "@/lib/task-catalog";
import { useStore } from "@/lib/store";
import { dayMonth } from "../dates";
import { ChildPage } from "./ChildPage";
import { mineOf } from "./words";
import k from "./likes.module.css";

/** Chuyện kể không có loại: hình trung tính thay phiên, không đoán nội dung câu của con. */
const STORY_ART = ["star", "heart", "story"] as const;

export function Likes() {
  const { tasks, childJournal } = useStore();
  const [open, setOpen] = useState<string | null>(null);
  const [all, setAll] = useState(false);
  const liked = tasks.filter((t) => t.liked && (t.status === "child_reported_done" || t.status === "parent_confirmed"));
  const stories = mineOf(childJournal.entries).filter((e) => e.aspect === "so_thich" && e.kind === "moment");
  const items = [
    ...stories.map((e, i) => ({ id: `chuyen-${e.id}`, art: STORY_ART[i % STORY_ART.length], title: e.text, href: null, story: e })),
    ...liked.map((t) => {
      const kind = selfPickCategory(categoryOf(t)); // loại không có thẻ tự chọn thì mở cả bộ
      return { id: `viec-${t.id}`, art: CATEGORY_INFO[categoryOf(t)].art, title: t.title, href: `/viec-hom-nay/tu-chon${kind ? `?loai=${kind}` : ""}`, story: null };
    }),
  ];
  const shown = all ? items : items.slice(0, 9);
  const rows = Array.from({ length: Math.max(1, Math.ceil(shown.length / 3)) }, (_, i) => shown.slice(i * 3, i * 3 + 3));
  const picked = items.find((i) => i.id === open);
  return (
    <ChildPage title="Điều tớ thích" journal>
      <div className={k.case} data-scene="ke-go">
        {rows.map((row, r) => (
          <ul key={r} className={k.shelf}>
            {row.map((i, n) => {
              const look = (
                <>
                  <span className={`${k.thing} ${k[`v${(r + n) % 3}`]}`}><img src={`/illustrations/${i.art}.svg`} alt="" aria-hidden="true" /></span>
                  <span className={k.tag}><span data-user-text="">{i.title}</span></span>
                </>
              );
              return (
                <li key={i.id}>
                  {i.href ? <Link href={i.href} data-like={i.id}>{look}<span className={k.again}>Thử tiếp</span></Link>
                    : <button type="button" aria-expanded={open === i.id} data-like={i.id} onClick={() => setOpen(open === i.id ? null : i.id)}>{look}</button>}
                </li>
              );
            })}
          </ul>
        ))}
        {items.length === 0 && (
          <div className={k.empty} data-empty-shelf="">
            <Lac pose="welcome" size={96} />
            <p>Kệ đang chờ. Thả tim ở việc đã xong, hoặc kể món con thích.</p>
          </div>
        )}
      </div>
      {!all && items.length > shown.length && <button type="button" className="btn" onClick={() => setAll(true)}>Xem thêm</button>}
      {picked?.story && (
        <section className={k.detail} aria-label="Đang xem" data-detail="">
          <b>{dayMonth(picked.story.happenedOn)}</b>
          <p data-user-text="">{picked.story.text}</p>
        </section>
      )}
    </ChildPage>
  );
}
