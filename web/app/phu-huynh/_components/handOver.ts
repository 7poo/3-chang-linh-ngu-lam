"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { savedMinutes } from "@/lib/onboarding";
import { useStore } from "@/lib/store";

/** Một chạm đưa máy: cấp phiên giới hạn cho con (quyền do máy chủ quyết định) rồi sang màn của con. */
export function useHandOver() {
  const router = useRouter();
  const { handOver, busy, mode } = useStore();
  const [error, setError] = useState("");
  const give = async (childId: string | null) => {
    setError("");
    if (mode === "demo") return router.push("/");
    if (!childId) return;
    const failed = await handOver(childId, savedMinutes());
    if (failed) setError(failed); else router.push("/");
  };
  return { give, busy, error };
}
