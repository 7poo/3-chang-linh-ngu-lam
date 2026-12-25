"use client";
// Ảnh đề (docs/36): nút chụp chỉ hiện khi đọc được thật; chữ đọc từ ảnh chuyển sang màn giảng trong bộ nhớ của tab, không qua địa chỉ trang.
import { useEffect, useState } from "react";
import { call } from "@/lib/api";
import { readerReady } from "@/lib/reader";
import { useStore } from "@/lib/store";

/** null: còn đang hỏi máy chủ. `ask` false thì không hỏi gì cả. */
export function usePhotoReady(ask = true): boolean | null {
  const { ready, consent, mode } = useStore();
  const [server, setServer] = useState<boolean | null>(null);
  const need = ask && ready && mode === "api" && consent.guidance;
  useEffect(() => {
    if (!need) return;
    let live = true;
    call<{ photo?: boolean }>("GET", "/api/tutor/ready").then((r) => { if (live) setServer(r.photo === true); }, () => { if (live) setServer(false); });
    return () => { live = false; };
  }, [need]);
  if (!ask) return false;
  if (!ready) return null;
  if (mode === "demo") return consent.photo && readerReady(mode);
  return consent.guidance ? server : false;
}

const KEY = "lac.giang";
export function handOver(text: string) {
  try { sessionStorage.setItem(KEY, text); } catch { /* không giữ được thì bé gõ lại */ }
}
/** Đọc đúng một lần rồi xóa. */
export function takeOver(): string {
  try {
    const text = sessionStorage.getItem(KEY) ?? "";
    sessionStorage.removeItem(KEY);
    return text;
  } catch { return ""; }
}
