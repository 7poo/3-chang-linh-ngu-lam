"use client";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { KidHeader } from "@/components/child/KidHeader";
import { Loading } from "@/components/ui";
import { selfPickCategory } from "@/lib/self-pick";
import { useStore } from "@/lib/store";
import { SelfPickHand, useSelfPick } from "../SelfPickHand";
import css from "./tuchon.module.css";

export default function SelfPickPage() {
  return <Suspense fallback={<Loading>Đang mở thẻ việc…</Loading>}><SelfPick /></Suspense>;
}

function SelfPick() {
  const { ready } = useStore();
  // từ "Điều tớ thích"; giá trị lạ thì bỏ qua
  const pick = useSelfPick(selfPickCategory(useSearchParams().get("loai")));
  return (
    <div className={css.page}>
      <KidHeader title="Tự chọn việc" back="/viec-hom-nay" say={ready ? pick.say : undefined} />
      {ready ? <SelfPickHand pick={pick} /> : <Loading>Đang mở thẻ việc…</Loading>}
    </div>
  );
}
