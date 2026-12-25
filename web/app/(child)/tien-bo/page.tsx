"use client";
// Bé – Của tớ = căn phòng do bé bày (docs/34 mục 5).
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";
import { KidHeader } from "@/components/child/KidHeader";
import { Room } from "@/components/growth/child/Room";
import { useStore } from "@/lib/store";
import k from "./room-page.module.css";

function CuaTo() {
  const { ready, consent, childJournal } = useStore();
  const router = useRouter();
  const dat = useSearchParams().get("dat");
  // Lối cũ /tien-bo#on-tap (Nhà) nay nằm trong kệ.
  useEffect(() => { if (window.location.hash === "#on-tap") router.replace("/tien-bo/vuon#on-tap"); }, [router]);
  const mail = ready && consent.growthJournal && childJournal.hasNewMail;
  return (
    <div className={k.page}>
      <Room dat={dat} header={<KidHeader title="Của tớ" say={`Phòng của con đây. ${mail ? "Có thư mới. " : ""}Con bấm Bày phòng để đổi.`} />} />
    </div>
  );
}

export default function Page() {
  return <Suspense><CuaTo /></Suspense>;
}
