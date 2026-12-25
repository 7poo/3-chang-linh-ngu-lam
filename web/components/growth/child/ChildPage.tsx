"use client";
// Khung chung các trang con của "Căn phòng của tớ": đầu trang, lối ra, chặn khi chưa bật Sổ lớn lên.
import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { KidHeader } from "@/components/child/KidHeader";
import { useStore } from "@/lib/store";
import c from "./child.module.css";

/** Trang chỉ có khi bật growth_journal: tắt thì về phòng (không để ô khóa). Trả false khi chưa nên vẽ gì. */
export function useJournalPage(): boolean {
  const { consent, ready } = useStore();
  const router = useRouter();
  const closed = ready && !consent.growthJournal;
  useEffect(() => { if (closed) router.replace("/tien-bo"); }, [closed, router]);
  return ready && !closed;
}

export function ChildPage({ title, say, className = "", children }: { title: string; say?: string; className?: string; children: ReactNode }) {
  return (
    <div className={`narrow ${c.page} ${className}`}>
      <KidHeader title={title} say={say} back="/tien-bo" backLabel="Về căn phòng" />
      {children}
    </div>
  );
}
