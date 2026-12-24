"use client";
// PH – "Hành trình của [tên]" (docs/28, docs/29): cuốn sổ lớn lên theo Ngày, Tháng, Năm và sáu mảng.
// Biểu đồ Toán và việc nhà của docs/27 nằm bên trong môn Toán và Kĩ năng, vẫn cần quyền hồ sơ học tập.
import { Suspense } from "react";
import { GrowthBook } from "@/components/growth/GrowthBook";
import { ProfileView } from "@/components/ProfileView";
import { useStore } from "@/lib/store";
import { ProgressEmpty, ProgressOff, ProgressView, ProgressWaiting } from "../_components/ProgressSummary";
import { Untold } from "./UntoldLine";

export default function Page() {
  return <Suspense fallback={<ProgressWaiting />}><Book /></Suspense>;
}

function Book() {
  const { mode, activeChildId, consent } = useStore();
  const demo = mode === "demo";
  // key theo trẻ: đổi trẻ là dựng lại, phản hồi muộn của hồ sơ trước bị bỏ.
  return (
    <>
    <Untold />
    <GrowthBook key={activeChildId ?? "demo"} detail={(part) => !consent.learningProfile ? <ProgressOff /> : (
      <ProfileView key={demo ? "demo" : (activeChildId ?? "none")} role="parent" childId={demo ? "demo" : activeChildId}
        offState={<ProgressOff />} emptyState={<ProgressEmpty />} childDecidesEmpty>
        {(profile, ctx) => <ProgressView profile={profile} ctx={ctx} part={part} />}
      </ProfileView>
    )} />
    </>
  );
}
