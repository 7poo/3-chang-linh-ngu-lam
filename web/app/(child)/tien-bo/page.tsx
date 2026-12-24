"use client";
// Bé – Của tớ = Căn phòng của tớ (docs/30). Mỗi đồ vật mở một trang. Lỗi tải thư không che khu vườn và lối an toàn.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { ChildHistory } from "@/components/ChildHistory";
import { Room } from "@/components/growth/child/Room";
import { latestTry } from "@/components/growth/child/words";
import { Icon } from "@/components/Icon";
import { useStore } from "@/lib/store";
import k from "./room-page.module.css";

export default function Page() {
  const { ready, consent, childJournal } = useStore();
  const router = useRouter();
  const journal = ready && !!consent.growthJournal;
  // Lối cũ /tien-bo#on-tap (Nhà) nay nằm trong khu vườn.
  useEffect(() => { if (window.location.hash === "#on-tap") router.replace("/tien-bo/vuon#on-tap"); }, [router]);
  return (
    <div className={`narrow ${k.page}`}>
      <header className={k.head}>
        <Link href="/" className="icon-btn" aria-label="Quay lại"><Icon name="back" size={28} /></Link>
        <h1>Của tớ</h1>
        <ChildHistory />
      </header>
      {journal && childJournal.failed && <p role="status" className={k.failed}>Chưa xem được thư. <button type="button" className="btn" onClick={() => void childJournal.reload()}>Thử lại</button></p>}
      <Room journal={journal} hasMail={childJournal.hasNewMail} note={journal ? latestTry(childJournal.entries) : null} />
      <div className={k.foot}>
        <Link href="/gioi-thieu"><Icon name="shield" size={22} />Lạc là AI</Link>
        <Link href="/gioi-thieu/nguoi-lon"><Icon name="hand" size={22} />Tìm người lớn</Link>
      </div>
    </div>
  );
}
