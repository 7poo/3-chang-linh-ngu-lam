"use client";
// Gom dữ liệu cho đạo diễn (lib/companion/director.ts). Kịch bản nạp muộn để Nhà không nặng thêm.
import { useEffect, useState } from "react";
import { familyClock } from "@/lib/bag";
import { useCompanion } from "@/lib/companion/client";
import { loadPack } from "@/lib/companion/content";
import { EMPTY_COMPANION } from "@/lib/companion/contract";
import { invite, type Invite } from "@/lib/companion/director";
import { playedCount } from "@/lib/companion/session";
import type { Script } from "@/lib/companion/types";
import { useStore } from "@/lib/store";

export function useInvite() {
  const { mode, ready } = useStore();
  const companion = useCompanion(mode, ready);
  const [scripts, setScripts] = useState<Script[] | null>(null);
  const [played, setPlayed] = useState(0);
  useEffect(() => {
    setPlayed(playedCount());
    // Gói nào không tải được thì rủ từ các gói còn lại.
    void Promise.all((["phieu-luu", "vi-sao", "day-lac"] as const).map((a) => loadPack(a).catch(() => []))).then((p) => setScripts(p.flat()));
  }, []);
  const view = companion.view ?? (companion.failed ? EMPTY_COMPANION : null);
  const today: Invite | null = view && scripts ? invite({ ...familyClock(Date.now()), view, scripts, played }) : null;
  return { companion, invite: today };
}
