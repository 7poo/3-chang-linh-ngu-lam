"use client";
// Giọng nói cho Hỏi bài (docs/31). Không ghi âm, không lưu. Hai phần tách nhau:
// - Đọc to: mặc định chỉ dùng giọng tiếng Việt CÓ SẴN trong máy, chữ của con không rời máy.
// - Nghe: trình duyệt có thể gửi tiếng nói sang hãng làm ra nó, nên TẮT cho đến khi quyền và nhà cung cấp được duyệt (docs/23 V02).
//   Chỉ mở ở bản thử của người lớn bằng NEXT_PUBLIC_LAC_MIC=1.
import { useCallback, useEffect, useRef, useState } from "react";
import { speakable } from "./talk";

export const micAllowed = process.env.NEXT_PUBLIC_LAC_MIC === "1";
type Result = { isFinal: boolean; 0: { transcript: string } };
type Rec = {
  lang: string; interimResults: boolean; maxAlternatives: number; start(): void; abort(): void;
  onresult: ((e: { results: ArrayLike<Result> }) => void) | null; onerror: ((e: { error: string }) => void) | null; onend: (() => void) | null;
};
const recognizer = (): (new () => Rec) | null => {
  if (!micAllowed || typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
};
const viVoice = () => typeof speechSynthesis === "undefined" ? undefined
  : speechSynthesis.getVoices().filter((v) => /^vi\b/i.test(v.lang) && (v.localService || micAllowed)).sort((a, b) => Number(b.localService) - Number(a.localService))[0];

export type VoiceState = "idle" | "speaking" | "listening";
export function useVoice(onHeard: (text: string) => void) {
  const [state, setState] = useState<VoiceState>("idle");
  const [partial, setPartial] = useState("");
  const [problem, setProblem] = useState("");
  const [voiceOk, setVoiceOk] = useState(false);
  const [micOk, setMicOk] = useState(false);
  const rec = useRef<Rec | null>(null);
  const turn = useRef(0); // mỗi lượt nói/nghe một số; việc của lượt cũ về muộn thì bỏ
  const heard = useRef(onHeard);
  useEffect(() => { heard.current = onHeard; });

  useEffect(() => {
    setMicOk(!!recognizer());
    if (typeof speechSynthesis === "undefined") return;
    const load = () => setVoiceOk(!!viVoice());
    load();
    speechSynthesis.addEventListener?.("voiceschanged", load);
    return () => speechSynthesis.removeEventListener?.("voiceschanged", load);
  }, []);

  const stop = useCallback(() => {
    turn.current++;
    if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel();
    rec.current?.abort(); rec.current = null;
    setPartial(""); setState("idle");
  }, []);
  useEffect(() => stop, [stop]);

  const listen = useCallback(() => {
    const R = recognizer();
    if (!R) return;
    stop();
    const my = turn.current;
    const r = new R();
    r.lang = "vi-VN"; r.interimResults = true; r.maxAlternatives = 1;
    let final = "";
    r.onresult = (e) => {
      if (my !== turn.current) return;
      let live = ""; final = "";
      for (let i = 0; i < e.results.length; i++) { const x = e.results[i]; if (x.isFinal) final += x[0].transcript; else live += x[0].transcript; }
      setPartial(final || live);
    };
    r.onerror = (e) => {
      if (my !== turn.current) return;
      if (e.error === "not-allowed" || e.error === "service-not-allowed") setProblem("Micro đang tắt. Con gõ chữ nhé.");
      else if (e.error === "network") setProblem("Mạng yếu quá. Con gõ chữ nhé.");
    };
    // Im lặng thì dừng hẳn, không tự nghe lại: con chạm micro khi muốn nói tiếp.
    r.onend = () => { if (my !== turn.current) return; rec.current = null; setState("idle"); setPartial(""); if (final.trim()) heard.current(final.trim()); };
    rec.current = r; setProblem(""); setState("listening");
    try { r.start(); } catch { rec.current = null; setState("idle"); }
  }, [stop]);

  const speak = useCallback((text: string, thenListen: boolean) => {
    stop();
    const my = turn.current;
    const next = () => { if (my !== turn.current) return; setState("idle"); if (thenListen) listen(); };
    const v = viVoice();
    if (!v) return next();
    const u = new SpeechSynthesisUtterance(speakable(text));
    u.voice = v; u.lang = v.lang; u.rate = 0.92;
    u.onend = next; u.onerror = next;
    setState("speaking");
    speechSynthesis.speak(u);
  }, [listen, stop]);

  return { state, partial, problem, canSpeak: voiceOk, canListen: micOk, speak, listen, stop };
}
