"use client";
// Lạc nói và nghe (docs/36 mục 8).
// Nói: máy giọng của mình → giọng Việt CÓ SẴN trong máy → chỉ chữ. Không gửi chữ cho bên thứ ba.
// Nghe: ngay trong máy (processLocally) → máy chủ của mình (tắt sẵn) → không nghe.
// Không bao giờ để trình duyệt gửi tiếng của bé đi, trừ cờ thử của người lớn NEXT_PUBLIC_LAC_MIC=1 (xem lib/useVoice.ts).
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { spoken } from "./speech.ts";

export type SpeakResult = "ended" | "stopped" | "failed" | "off";
export type ListenResult = { text: string } | { error: "denied" | "none" | "network" | "unsupported" | "nomic" };
/** Vì sao không nghe được: trang không an toàn (không có micro cho web), hoặc không có bộ nghe nào. null là nghe được. */
export type Deaf = "insecure" | "noear" | null;

type Rec = {
  lang: string; interimResults: boolean; maxAlternatives: number; processLocally?: boolean; start(): void; stop(): void; abort(): void;
  onresult: ((e: { results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null; onend: (() => void) | null;
};
type LocalOpts = { langs: string[]; processLocally: true };
type RecCtor = (new () => Rec) & { available?: (o: LocalOpts) => Promise<string>; install?: (o: LocalOpts) => Promise<boolean> };
type Server = { tts: boolean; stt: boolean };

const API = "/api/tutor/voice", KEY = "lac.voice", CLIPS = 12;
const LOCAL: LocalOpts = { langs: ["vi-VN"], processLocally: true };
const adultMic = process.env.NEXT_PUBLIC_LAC_MIC === "1";
// Một tiếng im lặng rất ngắn: phát ngay trong lúc chạm để Safari cho phép phát tiếng về sau.
const SILENCE = "data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA==";

const recCtor = (): RecCtor | null => {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: RecCtor; webkitSpeechRecognition?: RecCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
};
const localVoice = () => typeof speechSynthesis === "undefined" ? undefined : speechSynthesis.getVoices().find((v) => /^vi\b/i.test(v.lang) && v.localService);
const canRecord = () => typeof MediaRecorder !== "undefined" && !!navigator.mediaDevices?.getUserMedia && typeof AudioContext !== "undefined";

function wav16k(samples: Float32Array): Blob {
  const v = new DataView(new ArrayBuffer(44 + samples.length * 2));
  const tag = (at: number, s: string) => { for (let i = 0; i < s.length; i++) v.setUint8(at + i, s.charCodeAt(i)); };
  tag(0, "RIFF"); v.setUint32(4, 36 + samples.length * 2, true); tag(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 16000, true); v.setUint32(28, 32000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); tag(36, "data"); v.setUint32(40, samples.length * 2, true);
  samples.forEach((s, i) => v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, s)) * 32767, true));
  return new Blob([v.buffer], { type: "audio/wav" });
}

/** Thu một câu: tự dừng sau 1,2 giây im lặng hoặc 12 giây. Luôn nhả micro. Trả null nếu không nghe thấy gì. */
async function record(ctx: AudioContext, handle: { stop: () => void; cancelled: boolean }, level: (x: number) => void): Promise<Blob | null> {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } });
  try {
    if (handle.cancelled) return null;
    await ctx.resume();
    if (handle.cancelled) return null; // đóng màn đúng lúc đang mở mic: không thu nữa
    const meter = ctx.createAnalyser();
    meter.fftSize = 2048;
    const tap = ctx.createMediaStreamSource(stream);
    tap.connect(meter);
    const rec = new MediaRecorder(stream), parts: Blob[] = [], buf = new Float32Array(meter.fftSize);
    rec.ondataavailable = (e) => { parts.push(e.data); };
    let heard = false;
    const stopped = new Promise<void>((done) => { rec.onstop = () => done(); });
    rec.start();
    const started = performance.now();
    let last = started, floor = 1;
    const stop = () => { clearInterval(timer); if (rec.state !== "inactive") rec.stop(); };
    const timer = setInterval(() => {
      meter.getFloatTimeDomainData(buf);
      const loud = Math.sqrt(buf.reduce((s, x) => s + x * x, 0) / buf.length), t = performance.now();
      floor = Math.min(floor, loud);
      level(Math.min(1, loud * 9));
      if (loud > Math.min(0.05, Math.max(0.012, floor * 3))) { heard = true; last = t; }
      if ((heard && t - last > 1200) || (!heard && t - started > 6000) || t - started > 12000) stop();
    }, 100);
    // Bé bấm dừng thì gửi phần đã thu, kể cả khi mức âm quá nhỏ để đo ra.
    handle.stop = () => { heard = true; stop(); };
    await stopped;
    if (!heard || handle.cancelled) return null;
    const audio = await ctx.decodeAudioData(await new Blob(parts, { type: rec.mimeType }).arrayBuffer());
    const off = new OfflineAudioContext(1, Math.max(1, Math.floor(Math.min(audio.duration, 14.5) * 16000)), 16000);
    const src = off.createBufferSource();
    src.buffer = audio; src.connect(off.destination); src.start();
    return wav16k((await off.startRendering()).getChannelData(0));
  } finally {
    level(0);
    for (const t of stream.getTracks()) t.stop();
  }
}

/** Đo độ to cho sóng khi bộ nghe của trình duyệt đang chạy (nó không đưa tiếng ra). Trả hàm nhả micro. */
function watchLevel(ctx: AudioContext, level: (x: number) => void): () => void {
  let off = false, timer = 0, stream: MediaStream | null = null;
  navigator.mediaDevices?.getUserMedia({ audio: true }).then(async (m) => {
    stream = m;
    if (off) return m.getTracks().forEach((t) => t.stop());
    await ctx.resume();
    const meter = ctx.createAnalyser(), buf = new Float32Array(2048);
    meter.fftSize = 2048;
    ctx.createMediaStreamSource(m).connect(meter);
    if (off) return;
    timer = window.setInterval(() => { meter.getFloatTimeDomainData(buf); level(Math.min(1, Math.sqrt(buf.reduce((s, x) => s + x * x, 0) / buf.length) * 9)); }, 100);
  }).catch(() => { /* không đo được thì sóng đứng yên */ });
  return () => { off = true; clearInterval(timer); level(0); stream?.getTracks().forEach((t) => t.stop()); };
}

export function useSpeech() {
  const [server, setServer] = useState<Server>({ tts: false, stt: false });
  const [local, setLocal] = useState(false);
  const [onDevice, setOnDevice] = useState("unavailable");
  const [mounted, setMounted] = useState(false);
  const [on, setOnState] = useState(true);
  const [speaking, setSpeaking] = useState(false);
  const [listening, setListening] = useState(false);
  const [partial, setPartial] = useState("");

  // Mọi thứ thay đổi giữa hai lần vẽ nằm ở đây, để các hàm trả ra giữ nguyên một bản.
  const r = useRef({
    on: true, known: false, server: { tts: false, stt: false }, onDevice: "unavailable", unlocked: false,
    audio: null as HTMLAudioElement | null, clips: new Map<string, Promise<string | null>>(),
    finish: null as ((x: SpeakResult) => void) | null,
    hear: null as { stop: () => void; abort: () => void } | null,
    ctx: null as AudioContext | null, meters: new Set<(x: number) => void>(),
  });
  const audioContext = useCallback(() => (r.current.ctx ??= new AudioContext()), []);
  const level = useCallback((x: number) => { for (const f of r.current.meters) f(x); }, []);
  /** Nghe độ to của mic (0 đến 1) để vẽ sóng. Trả hàm thôi nghe. */
  const meter = useCallback((f: (x: number) => void) => { r.current.meters.add(f); return () => { r.current.meters.delete(f); }; }, []);

  const setServerState = useCallback((s: Server) => { r.current.known = true; r.current.server = s; setServer(s); }, []);

  useEffect(() => {
    let live = true;
    setMounted(true);
    try { if (localStorage.getItem(KEY) === "0") { r.current.on = false; setOnState(false); } } catch { /* chế độ riêng tư */ }
    fetch(API).then((x) => (x.ok ? x.json() : null)).catch(() => null)
      .then((h: Server | null) => { if (live) setServerState({ tts: h?.tts === true, stt: h?.stt === true }); });
    recCtor()?.available?.(LOCAL).then((s) => { if (live) { r.current.onDevice = s; setOnDevice(s); } }, () => {});
    const voices = () => setLocal(!!localVoice());
    voices();
    const synth = typeof speechSynthesis === "undefined" ? null : speechSynthesis;
    synth?.addEventListener?.("voiceschanged", voices);
    return () => { live = false; synth?.removeEventListener?.("voiceschanged", voices); };
  }, [setServerState]);

  const stop = useCallback(() => { r.current.finish?.("stopped"); }, []);
  const stopListening = useCallback(() => { r.current.hear?.stop(); }, []);
  const cancelListening = useCallback(() => { r.current.hear?.abort(); }, []);

  useEffect(() => () => {
    const s = r.current;
    s.finish?.("stopped"); s.hear?.abort();
    void s.ctx?.close().catch(() => {}); s.ctx = null;
    for (const c of s.clips.values()) void c.then((url) => { if (url) URL.revokeObjectURL(url); });
    s.clips.clear();
  }, []);

  // Rời tab, khóa màn, rời trang: nhả micro ngay.
  useEffect(() => {
    const away = () => { if (document.hidden) r.current.hear?.abort(); };
    const leave = () => r.current.hear?.abort();
    document.addEventListener("visibilitychange", away);
    window.addEventListener("pagehide", leave);
    return () => { document.removeEventListener("visibilitychange", away); window.removeEventListener("pagehide", leave); };
  }, []);

  /** Một đoạn tiếng từ máy giọng, giữ sẵn tối đa 12 đoạn. null: máy giọng không trả được. */
  const clip = useCallback((text: string): Promise<string | null> => {
    const s = r.current, hit = s.clips.get(text);
    if (hit) { s.clips.delete(text); s.clips.set(text, hit); return hit; }
    const got = fetch(API, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text }), signal: AbortSignal.timeout(12_000) })
      .then(async (res) => {
        if (res.ok) return URL.createObjectURL(await res.blob());
        if (res.status === 503 || res.status === 401 || res.status === 403 || res.status === 404) setServerState({ tts: false, stt: s.server.stt });
        return null;
      })
      .catch(() => null)
      .then((url) => { if (!url && s.clips.get(text) === got) s.clips.delete(text); return url; });
    s.clips.set(text, got);
    for (const [k, v] of s.clips) {
      if (s.clips.size <= CLIPS) break;
      s.clips.delete(k);
      void v.then((url) => { if (url && s.audio?.src !== url) URL.revokeObjectURL(url); });
    }
    return got;
  }, [setServerState]);

  const speak = useCallback((text: string): Promise<SpeakResult> => {
    const s = r.current;
    s.finish?.("stopped");
    s.hear?.abort(); // đang nói thì không nghe: kẻo Lạc nghe chính mình
    const useServer = !s.known || s.server.tts;
    if (!s.on || !text.trim() || typeof window === "undefined" || (!useServer && !localVoice())) return Promise.resolve("off");
    const audio = (s.audio ??= new Audio());
    if (useServer && !s.unlocked) { s.unlocked = true; audio.src = SILENCE; audio.play().catch(() => { s.unlocked = false; }); }
    return new Promise<SpeakResult>((resolve) => {
      let timer = 0, utter: SpeechSynthesisUtterance | null = null;
      // Phòng khi trình duyệt nuốt mất sự kiện kết thúc: bài không được đứng mãi.
      const watch = (ms: number) => { clearTimeout(timer); timer = window.setTimeout(() => finish("failed"), ms); };
      const finish = (x: SpeakResult) => {
        if (s.finish !== finish) return;
        s.finish = null; clearTimeout(timer);
        audio.onended = audio.onerror = audio.onloadedmetadata = null;
        audio.pause();
        if (utter) { utter.onend = utter.onerror = null; speechSynthesis.cancel(); }
        setSpeaking(false);
        resolve(x);
      };
      const viaDevice = () => {
        const voice = localVoice();
        if (!voice) return finish("off");
        const words = spoken(text);
        utter = new SpeechSynthesisUtterance(words);
        utter.voice = voice; utter.lang = voice.lang; utter.rate = 0.92;
        utter.onend = () => finish("ended");
        utter.onerror = () => finish("failed");
        watch(5000 + words.length * 150);
        speechSynthesis.speak(utter);
      };
      s.finish = finish;
      setSpeaking(true);
      watch(15_000);
      if (!useServer) return viaDevice();
      void clip(text).then((url) => {
        if (s.finish !== finish) return;
        if (!url) return localVoice() ? viaDevice() : finish(r.current.server.tts ? "failed" : "off");
        audio.onended = () => finish("ended");
        audio.onerror = () => finish("failed");
        audio.onloadedmetadata = () => { if (Number.isFinite(audio.duration)) watch(audio.duration * 1000 + 3000); };
        audio.src = url;
        audio.play().catch(() => finish("failed"));
      });
    });
  }, [clip]);

  /** Gọi trong lúc bé chạm, để Safari cho phát tiếng khi câu trả lời về sau. */
  const unlock = useCallback(() => {
    const s = r.current;
    if (!s.on || s.unlocked || s.finish || (s.known && !s.server.tts)) return;
    const audio = (s.audio ??= new Audio());
    s.unlocked = true;
    audio.src = SILENCE;
    audio.play().catch(() => { s.unlocked = false; });
  }, []);

  const prefetch = useCallback((texts: string[]) => {
    const s = r.current;
    if (!s.on || (s.known && !s.server.tts)) return;
    for (const t of texts.slice(0, CLIPS)) if (t.trim()) void clip(t);
  }, [clip]);

  const setOn = useCallback((b: boolean) => {
    r.current.on = b;
    setOnState(b);
    if (!b) r.current.finish?.("stopped");
    try { localStorage.setItem(KEY, b ? "1" : "0"); } catch { /* không nhớ được thì thôi */ }
  }, []);

  /** Nghe bằng bộ nhận dạng của trình duyệt. `onDevice` false chỉ dùng cho bản thử của người lớn. */
  const browserListen = useCallback((R: RecCtor, inDevice: boolean, download: boolean): Promise<ListenResult> => {
    const s = r.current;
    return new Promise((resolve) => {
      let rec: Rec | null = null, done = false, final = "", live = "", error: ListenResult | null = null, timer = 0, quiet = () => {};
      const finish = (x: ListenResult) => {
        if (done) return;
        done = true; clearTimeout(timer);
        if (rec) { rec.onresult = rec.onerror = rec.onend = null; rec.abort(); }
        quiet();
        if (s.hear === handle) { s.hear = null; setListening(false); setPartial(""); }
        resolve(x);
      };
      const result = (): ListenResult => ((final || live).trim() ? { text: (final || live).trim() } : error ?? { error: "none" });
      const handle = {
        stop: () => { if (rec) { rec.stop(); timer = window.setTimeout(() => finish(result()), 2000); } else finish({ error: "none" }); },
        abort: () => finish({ error: "none" }),
      };
      const start = () => {
        if (done) return;
        setPartial("");
        const x = (rec = new R());
        x.lang = "vi-VN"; x.interimResults = true; x.maxAlternatives = 1;
        if (inDevice) x.processLocally = true;
        x.onresult = (e) => {
          final = ""; live = "";
          for (let i = 0; i < e.results.length; i++) { const p = e.results[i]; if (p.isFinal) final += p[0].transcript; else live += p[0].transcript; }
          setPartial(final || live);
        };
        x.onerror = (e) => {
          error = { error: e.error === "not-allowed" ? "denied" : e.error === "network" ? "network" : e.error === "no-speech" || e.error === "aborted" ? "none" : "unsupported" };
        };
        x.onend = () => finish(result());
        timer = window.setTimeout(() => finish(result()), 15_000);
        try { x.start(); quiet = watchLevel(audioContext(), level); } catch { finish({ error: "unsupported" }); }
      };
      s.hear = handle;
      setListening(true);
      if (!download) return start();
      // install() phải gọi ngay trong lúc chạm, trước mọi await.
      setPartial("Đang tải bộ nghe…");
      timer = window.setTimeout(() => finish({ error: "network" }), 120_000);
      (R.install?.(LOCAL) ?? Promise.resolve(false)).then((ok) => {
        clearTimeout(timer);
        if (!ok) return finish({ error: "unsupported" });
        r.current.onDevice = "available"; setOnDevice("available");
        start();
      }, () => finish({ error: "network" }));
    });
  }, [audioContext, level]);

  const serverListen = useCallback((): Promise<ListenResult> => {
    const s = r.current, ctx = audioContext(); // một bản dùng chung, đã mở trong lúc bé chạm
    const rec = { stop: () => { rec.cancelled = true; }, cancelled: false };
    const request = new AbortController();
    return new Promise((resolve) => {
      let done = false;
      const finish = (x: ListenResult) => {
        if (done) return;
        done = true;
        if (s.hear === handle) { s.hear = null; setListening(false); setPartial(""); }
        resolve(x);
      };
      const handle = { stop: () => rec.stop(), abort: () => { rec.cancelled = true; rec.stop(); request.abort(); finish({ error: "none" }); } };
      s.hear = handle;
      setListening(true); setPartial("");
      record(ctx, rec, level)
        .then(async (wav): Promise<ListenResult> => {
          if (!wav || done) return { error: "none" };
          const res = await fetch("/api/tutor/listen", { method: "POST", headers: { "content-type": "audio/wav" }, body: wav, signal: AbortSignal.any([request.signal, AbortSignal.timeout(15_000)]) });
          if (!res.ok) return { error: res.status === 404 ? "unsupported" : "network" };
          const text = ((await res.json()) as { text?: string }).text?.trim();
          return text ? { text } : { error: "none" };
        })
        .catch((e: unknown): ListenResult => {
          const name = (e as { name?: string }).name;
          return { error: name === "NotAllowedError" || name === "SecurityError" ? "denied" : name === "NotFoundError" || name === "NotReadableError" ? "nomic" : "network" };
        })
        .then(finish);
    });
  }, [audioContext, level]);

  const listen = useCallback((options?: { localOnly?: boolean }): Promise<ListenResult> => {
    const s = r.current, R = recCtor();
    s.finish?.("stopped"); // bé muốn nói thì Lạc im ngay
    s.hear?.abort();
    if (R && s.onDevice === "available") return browserListen(R, true, false);
    // Có máy nghe của mình thì dùng ngay, không bắt bé ngồi đợi trình duyệt tải bộ nghe (có khi không tải được).
    if (s.server.stt && canRecord()) return serverListen();
    if (R && (s.onDevice === "downloadable" || s.onDevice === "downloading")) return browserListen(R, true, true);
    if (R && adultMic && !options?.localOnly) return browserListen(R, false, false);
    return Promise.resolve({ error: "unsupported" });
  }, [browserListen, serverListen]);

  /** Gọi trong lúc bé chạm nút nói: mở sẵn tiếng ra và bộ đo, rồi hỏi lại xem bây giờ nghe được không. */
  const ready = useCallback(async (): Promise<Deaf> => {
    const s = r.current;
    unlock();
    if (typeof AudioContext !== "undefined") void audioContext().resume().catch(() => {});
    const h = (await fetch(API).then((x) => (x.ok ? x.json() : null)).catch(() => null)) as Server | null;
    setServerState({ tts: h?.tts === true, stt: h?.stt === true });
    if (recCtor() && (s.onDevice !== "unavailable" || adultMic)) return null;
    if (!navigator.mediaDevices?.getUserMedia) return "insecure";
    return s.server.stt && canRecord() ? null : "noear";
  }, [unlock, audioContext, setServerState]);

  const canSpeak = mounted && (server.tts || local);
  const canListen = mounted && ((!!recCtor() && (onDevice !== "unavailable" || adultMic)) || (server.stt && canRecord()));
  const canListenLocal = mounted && ((!!recCtor() && onDevice !== "unavailable") || (server.stt && canRecord()));
  return useMemo(() => ({ canSpeak, on, setOn, speaking, speak, stop, unlock, prefetch, canListen, canListenLocal, listening, partial, listen, stopListening, cancelListening, ready, meter }),
    [canSpeak, on, setOn, speaking, speak, stop, unlock, prefetch, canListen, canListenLocal, listening, partial, listen, stopListening, cancelListening, ready, meter]);
}
