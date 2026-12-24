"use client";
// Một dòng nhẹ: "Con vừa kể một chuyện", dẫn tới đúng chuyện đó để đáp. Không số, không đỏ, không thông báo; con không thấy gì.
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { REPLIED_EVENT } from "@/components/growth/ReplyChips";
import type { JourneyEvent } from "@/lib/growth";
import { today, useStore } from "@/lib/store";
import { untoldRange, untoldStory } from "./untold";
import u from "./untold.module.css";

export function Untold() {
  const { journal, consent, ready, activeChildId, mode } = useStore();
  const params = useSearchParams();
  const search = params.toString();
  const [found, setFound] = useState<{ owner: string; story: JourneyEvent | null } | null>(null);
  const [tick, setTick] = useState(0);
  const owner = ready && consent.growthJournal ? `${mode}:${activeChildId ?? ""}` : "";
  const watching = useRef<MutationObserver | null>(null);

  useEffect(() => {
    const again = () => setTick((n) => n + 1);
    const seen = () => { if (document.visibilityState === "visible") again(); };
    window.addEventListener(REPLIED_EVENT, again);
    document.addEventListener("visibilitychange", seen);
    return () => { window.removeEventListener(REPLIED_EVENT, again); document.removeEventListener("visibilitychange", seen); watching.current?.disconnect(); };
  }, []);

  useEffect(() => {
    if (!owner) return;
    let alive = true;
    const day = today();
    journal.listMoments(untoldRange(day)).then(
      (r) => { if (alive) setFound({ owner, story: r.journal ? untoldStory(r.events, day) : null }); },
      () => { if (alive) setFound(null); }, // lỗi tải thì thôi, sổ bên dưới tự báo
    );
    return () => { alive = false; };
  }, [owner, search, tick]); // eslint-disable-line react-hooks/exhaustive-deps

  const story = owner && found?.owner === owner ? found.story : null;
  if (!story || params.has("mang")) return null; // chỉ ở sổ chính, không chen vào trang xem riêng một mảng

  /** Trang ngày tải sau: chờ đúng mục hiện ra rồi cuộn tới và đặt tiêu điểm. */
  function reveal(id: string) {
    watching.current?.disconnect();
    const show = () => {
      const el = document.querySelector<HTMLElement>(`[data-entry="${CSS.escape(id)}"]`);
      if (!el) return false;
      el.tabIndex = -1;
      el.scrollIntoView({ block: "center" });
      el.focus({ preventScroll: true });
      return true;
    };
    requestAnimationFrame(() => {
      if (show()) return;
      const mo = new MutationObserver(() => { if (show()) mo.disconnect(); });
      mo.observe(document.body, { childList: true, subtree: true });
      watching.current = mo;
      setTimeout(() => mo.disconnect(), 8000);
    });
  }

  return (
    <Link className={u.line} data-untold={story.refId} href={`/phu-huynh/tien-bo?xem=ngay&ngay=${story.date}`} onClick={() => reveal(story.refId)}>
      <Icon name="message" size={22} />
      <span>Con vừa kể một chuyện</span>
      <span aria-hidden="true">›</span>
    </Link>
  );
}
