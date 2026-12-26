"use client";
// Đọc từng câu theo hàng đợi trên speak/prefetch sẵn có. Bị dừng (chạm Lạc, bật mic) thì bỏ cả hàng.
import { useCallback, useEffect, useRef, useState } from "react";
import type { useSpeech } from "@/lib/tutor/useSpeech";

export function useVoiceQueue(voice: ReturnType<typeof useSpeech>) {
  const v = useRef(voice);
  v.current = voice;
  const q = useRef<string[]>([]);
  const gen = useRef(0);
  const running = useRef(-1);
  const [talking, setTalking] = useState(false);

  const clear = useCallback(() => {
    gen.current++;
    q.current = [];
    setTalking(false);
    v.current.stop();
  }, []);

  const push = useCallback((text: string) => {
    q.current.push(text);
    v.current.prefetch([text]);
    const mine = gen.current;
    if (running.current === mine) return;
    running.current = mine;
    setTalking(true);
    void (async () => {
      while (gen.current === mine && q.current.length) {
        const r = await v.current.speak(q.current.shift()!);
        if (r === "stopped" && gen.current === mine) q.current = [];
      }
      if (running.current === mine) running.current = -1;
      if (gen.current === mine) setTalking(false);
    })();
  }, []);

  useEffect(() => () => { gen.current++; }, []);
  return { push, clear, talking };
}
