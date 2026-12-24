"use client";
// Khung chung các trang con của "Căn phòng của tớ": đầu trang, lối về phòng, chặn khi chưa bật Sổ lớn lên.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { Icon } from "@/components/Icon";
import { useStore } from "@/lib/store";
import c from "./child.module.css";

/** journal: trang chỉ có khi bật growth_journal; tắt thì về phòng (không để ô khóa). */
export function ChildPage({ title, journal, help, className = "", children }: { title: string; journal?: boolean; help?: boolean; className?: string; children: ReactNode }) {
  const { consent, ready } = useStore();
  const router = useRouter();
  const closed = !!journal && ready && !consent.growthJournal;
  useEffect(() => { if (closed) router.replace("/tien-bo"); }, [closed, router]);
  if (journal && (!ready || closed)) return null;
  return (
    <div className={`narrow ${c.page} ${className}`}>
      <header className={c.head}>
        <Link href="/tien-bo" className="icon-btn" aria-label="Về căn phòng"><Icon name="back" size={28} /></Link>
        <h1>{title}</h1>
        {help && <Link href="/gioi-thieu/nguoi-lon" className={`icon-btn ${c.help}`} aria-label="Tìm người lớn" title="Tìm người lớn"><Icon name="hand" size={26} /></Link>}
      </header>
      {children}
    </div>
  );
}
