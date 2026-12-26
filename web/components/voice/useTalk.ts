"use client";
// Nối máy trạng thái (machine.ts) với mic, giọng đọc và màn bên dưới. Không tự đọc câu trả lời: màn bên dưới đọc như cũ,
// ở đây chỉ nhìn xem họ đang bận hay đang nói (`busy`, `speaking`). Tiếng của bé không được giữ lại ở đâu.
import { useCallback, useEffect, useReducer, useRef } from "react";
import type { Deaf, useSpeech } from "../../lib/tutor/useSpeech.ts";
import { start, talk, wantsMic, yesNo, type Ev, type Talk } from "./machine.ts";

/** Màn bên dưới làm gì với câu vừa nghe: đã gửi đi, cần hỏi lại đáp số, nghe tiếp, hay thôi (họ tự đóng màn). */
export type Act = { do: "think" } | { do: "confirm"; value: string; say?: string } | { do: "again" } | { do: "stop" };

type Act2 = Ev | { type: "open"; turn: number } | { type: "close" };
const reduce = (s: Talk | null, e: Act2): Talk | null => (e.type === "open" ? start(e.turn) : e.type === "close" ? null : s && talk(s, e));
const IDLE_MS = 8000;

export function useTalk(voice: ReturnType<typeof useSpeech>, host: { busy: boolean; speaking: boolean; onText: (text: string) => Act; onYes: (value: string) => void; onAway?: () => void }) {
  const [s, send] = useReducer(reduce, null);
  const now = useRef(s);
  now.current = s;
  const h = useRef(host);
  h.current = host;
  const v = useRef(voice);
  v.current = voice;
  const turns = useRef(0);
  turns.current = Math.max(turns.current, s?.turn ?? 0);
  const ready = useRef<Promise<Deaf>>(Promise.resolve(null));
  const asking = useRef("");
  const isOpen = !!s, turn = s?.turn ?? 0, listening = !!s && wantsMic(s);

  /** Gọi đúng trong lúc bé chạm: trình duyệt mới cho phát tiếng và mở mic. */
  const open = useCallback(() => {
    v.current.stop();
    ready.current = v.current.ready();
    send({ type: "open", turn: turns.current });
  }, []);
  const close = useCallback(() => { v.current.cancelListening(); v.current.stop(); send({ type: "close" }); }, []);

  const yes = useCallback(() => {
    const x = now.current;
    if (x?.phase !== "confirm") return;
    v.current.stop();
    send({ type: "yes" });
    h.current.onYes(x.value);
  }, []);

  useEffect(() => {
    if (!listening) return;
    let live = true;
    const timer = window.setTimeout(async () => {
      const why = await ready.current;
      if (!live) return;
      if (why) return send({ type: "cant", why });
      const r = await v.current.listen({ localOnly: true });
      const x = now.current;
      if (!live || !x) return;
      if ("error" in r) return send(r.error === "none" ? { type: "silence", turn } : { type: "fail", turn, why: r.error === "unsupported" ? "noear" : r.error });
      if (x.phase === "confirm") {
        const said = yesNo(r.text);
        if (said === true) return yes();
        if (said === false) return send({ type: "no" });
      }
      const act = h.current.onText(r.text);
      if (act.do === "stop") return;
      if (act.do === "again") return send({ type: "listen" });
      send({ type: "heard", turn, text: r.text });
      if (act.do === "confirm") { asking.current = act.say ?? act.value; send({ type: "confirm", value: act.value }); }
    }, 120);
    return () => { live = false; window.clearTimeout(timer); v.current.cancelListening(); };
  }, [listening, turn, yes]);

  // Hỏi lại đáp số: đọc xong mới mở mic.
  const asks = s?.phase === "confirm" && s.mic === "wait";
  useEffect(() => {
    if (!asks) return;
    let live = true;
    void v.current.speak(`Con nói ${asking.current} đúng không?`).then(() => { if (live) send({ type: "asked", turn }); });
    return () => { live = false; v.current.stop(); };
  }, [asks, turn]);

  useEffect(() => { if (isOpen) send({ type: "work", busy: host.busy, speaking: host.speaking }); }, [isOpen, turn, host.busy, host.speaking]);
  const stuck = s?.phase === "thinking" && !host.busy && !host.speaking;
  useEffect(() => {
    if (!stuck) return;
    const t = window.setTimeout(() => send({ type: "idle", turn }), IDLE_MS);
    return () => window.clearTimeout(t);
  }, [stuck, turn]);

  // Rời tab, khóa màn: nghỉ hẳn, không tự mở mic lại khi quay về.
  useEffect(() => {
    if (!isOpen) return;
    const away = () => { if (document.hidden) { v.current.cancelListening(); v.current.stop(); h.current.onAway?.(); send({ type: "rest" }); } };
    document.addEventListener("visibilitychange", away);
    return () => document.removeEventListener("visibilitychange", away);
  }, [isOpen]);

  return {
    state: s, open, close, yes,
    no: useCallback(() => { v.current.stop(); send({ type: "no" }); }, []),
    listen: useCallback(() => send({ type: "listen" }), []),
    rest: useCallback(() => send({ type: "rest" }), []),
    done: useCallback(() => v.current.stopListening(), []),
  };
}
