"use client";
// Hỏi bài (docs/36): một ô hỏi như ô chat, rồi Lạc vừa nói vừa viết từng bước vào vở. Phần cũ (diễn bằng hạt, đọc ảnh) ở /hoi-bai/luyen.
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { Lac } from "@/components/Lac";
import { Loading } from "@/components/ui";
import { KidHeader } from "@/components/child/KidHeader";
import { AskScreen, type Reply } from "@/components/tutor/AskScreen";
import { LessonScreen } from "@/components/tutor/LessonScreen";
import { takeOver, usePhotoReady } from "@/components/tutor/photo";
import { WorkPad } from "@/components/tutor/WorkPad";
import { GROUPS } from "@/components/tutor/suggestions";
import { failLine } from "@/components/tutor/words";
import css from "@/components/tutor/tutor.module.css";
import { hasDangerWords, SAFETY_LINE } from "@/lib/growth-catalog";
import { useStore } from "@/lib/store";
import type { LessonView, OpenReply, TutorClient } from "@/lib/tutor/contract";
import { useSpeech } from "@/lib/tutor/useSpeech";
import { MATHS_STUCK, numbersIn } from "@/lib/tutor/workpad";

// Phần cũ từng nằm ở /hoi-bai: liên kết cũ mang các tham số này vẫn phải tới đúng chỗ.
const OLD = ["on", "mau", "anh", "go"];

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <Loader />
    </Suspense>
  );
}

function Loader() {
  const params = useSearchParams();
  const router = useRouter();
  const { ready, consent } = useStore();
  const old = OLD.some((k) => params.has(k));
  // Liên kết chụp bài từ nơi khác (Nhà) cũng học tiếp ở màn mới.
  useEffect(() => { if (old) router.replace(`/hoi-bai/luyen?${params.toString()}${params.has("anh") ? "&ve=giang" : ""}`); }, [old, params, router]);
  if (!ready || old) return <Loading />;
  if (!consent.guidance) {
    return (
      <div className={css.askPage}>
        <KidHeader title="Hỏi bài" say="Nhờ ba mẹ bật Hỏi bài nhé." />
        <div className={css.hello}><Lac pose="hint" size={132} /><h2>Nhờ ba mẹ bật Hỏi bài nhé.</h2></div>
        <Link className={css.primary} href="/viec-hom-nay"><Icon name="tasks" />Xem việc</Link>
        <Link className={css.secondary} href="/"><Icon name="home" />Về Nhà</Link>
      </div>
    );
  }
  // ?de= chỉ mở đề mẫu có sẵn: chữ bé tự gõ không bao giờ đi qua địa chỉ trang.
  const de = params.get("de")?.trim() ?? "";
  return <Tutor sample={GROUPS.flat().some((s) => s.text === de) ? de : ""} />;
}

/** Bản demo chạy ngay trong trình duyệt; bản thật gọi máy chủ. Nạp động để gói thật không mang theo bộ soạn bài. */
async function loadClient(): Promise<TutorClient> {
  const m = await import("@/lib/tutor/client");
  return process.env.NEXT_PUBLIC_LAC_MODE === "demo" ? m.localClient : m.serverClient;
}

function Tutor({ sample }: { sample: string }) {
  const photo = usePhotoReady();
  const voice = useSpeech();
  const [client, setClient] = useState<TutorClient | null>(null);
  // Đề vừa xác nhận từ ảnh (nếu có) đứng trước đề mẫu.
  const [first] = useState(() => takeOver() || sample);
  const [text, setText] = useState(first);
  const [reading, setReading] = useState<string | null>(null);
  const [reply, setReply] = useState<Reply>(null);
  const [lesson, setLesson] = useState<{ view: LessonView; n: number } | null>(null);
  const [twinError, setTwinError] = useState("");
  const [twinBusy, setTwinBusy] = useState(false);
  // Đề máy chưa chắc cách giải: bé tính cùng Lạc; bài "xem cách tính" mở đè lên rồi quay lại đúng chỗ.
  const [work, setWork] = useState<string | null>(null);
  const [showError, setShowError] = useState("");
  const count = useRef(0);
  const call = useRef<AbortController | null>(null);
  const v = useRef(voice);
  useEffect(() => { v.current = voice; });
  useEffect(() => { void loadClient().then(setClient); }, []);
  useEffect(() => () => { call.current?.abort(); }, []);

  async function ask(q: string): Promise<OpenReply | null> {
    if (!client) return null;
    call.current?.abort();
    const c = (call.current = new AbortController());
    try {
      const r = await client.open(q, { signal: c.signal });
      return c.signal.aborted ? null : r;
    } catch (e) {
      if (c.signal.aborted) return null;
      throw e;
    }
  }

  const show = (view: LessonView) => { setLesson({ view, n: ++count.current }); setReply(null); setTwinError(""); };

  async function send(raw: string) {
    const q = raw.trim();
    if (!q || !client || reading !== null) return;
    v.current.stop(); setText(q); setReply(null);
    // Chữ nguy hiểm: mở lối tìm người lớn ngay, không gửi đi đâu.
    if (hasDangerWords(q)) { setReply({ kind: "danger", say: SAFETY_LINE }); return; }
    // Câu đầu tiên phải phát ngay trong cú chạm thì trình duyệt mới cho Lạc nói tiếp về sau.
    if (v.current.on) void v.current.speak("Để mình xem đề nhé.");
    setReading(q);
    try {
      const r = await ask(q);
      if (!r) return;
      if (r.kind === "lesson") { show(r.lesson); setText(""); }
      else if (r.kind === "none" && r.say === MATHS_STUCK && numbersIn(q).length >= 2) { v.current.stop(); setWork(q); setText(""); }
      else {
        setReply(r);
        if (r.kind === "clarify" && r.fill) setText(r.fill);
        if (v.current.on && v.current.canSpeak) void v.current.speak(r.say);
      }
    } catch (e) {
      setReply({ kind: "error", say: failLine(e) });
    } finally {
      setReading(null);
    }
  }

  // Có đề đến sẵn thì mở thẳng bài, đúng một lần.
  const opened = useRef(false);
  useEffect(() => { if (client && first && !opened.current) { opened.current = true; void send(first); } }, [client]); // eslint-disable-line react-hooks/exhaustive-deps

  async function twin(q: string) {
    setTwinBusy(true); setTwinError("");
    try {
      const r = await ask(q);
      if (r?.kind === "lesson") show(r.lesson);
      else if (r) setTwinError(r.say);
    } catch (e) {
      setTwinError(failLine(e));
    } finally {
      setTwinBusy(false);
    }
  }

  async function showHow(expression: string) {
    setShowError("");
    try {
      const r = await ask(expression);
      if (r?.kind === "lesson") show(r.lesson);
      else if (r) setShowError(r.say);
    } catch (e) {
      setShowError(failLine(e));
    }
  }

  const back = () => { v.current.stop(); call.current?.abort(); setLesson(null); setTwinBusy(false); };
  const leave = (keep: string) => { v.current.stop(); call.current?.abort(); setWork(null); setShowError(""); setLesson(null); setReply(null); setReading(null); setTwinBusy(false); setText(keep); };

  const screen = lesson && client ? (
    <LessonScreen key={lesson.n} first={lesson.view} client={client} voice={voice} backLabel={work === null ? undefined : "Về chỗ đang tính"}
      onNew={work === null ? () => leave("") : back} onEdit={work === null ? leave : back} onTwin={(q) => void twin(q)} twinBusy={twinBusy} twinError={twinError} />
  ) : null;
  if (work !== null) {
    return (
      <>
        <div hidden={screen !== null}>
          <WorkPad key={work} text={work} voice={voice} active={screen === null} onNew={() => leave("")} onEdit={leave} onShow={(x) => void showHow(x)} showError={showError} />
        </div>
        {screen}
      </>
    );
  }
  if (screen) return screen;
  return <AskScreen text={text} onText={(t) => { setText(t); if (reply?.kind !== "clarify") setReply(null); }} onSend={(q) => void send(q)} reading={reading} reply={reply} voice={voice} photoOn={photo === true} />;
}
