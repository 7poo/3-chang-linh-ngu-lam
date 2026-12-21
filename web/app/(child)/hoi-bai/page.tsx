"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { LacSays } from "@/components/Lac";
import { PageHeader } from "@/components/ui";
import { findItem, observe, photos, type Item, type Skill } from "@/lib/math";
import { useStore } from "@/lib/store";
import { hints, matchItem, ops, stuckChoices, understandingCheck } from "./flow";

type Step = "input" | "photo" | "reading" | "sample" | "blurry" | "confirm" | "unsure" | "stuck" | "solve" | "check" | "done" | "stopped" | "adult";
const HINTED = "xin gợi ý"; // lần đầu không tự làm: trẻ đã xem gợi ý trước khi trả lời

export default function Page() {
  return (
    <Suspense fallback={<p className="muted">Đang mở…</p>}>
      <Loader />
    </Suspense>
  );
}

function Loader() {
  const params = useSearchParams();
  const { ready, consent } = useStore();
  if (!ready) return <p className="muted" role="status">Đang mở…</p>;
  if (!consent.guidance) {
    return (
      <div className="narrow stack">
        <PageHeader title="Hỏi bài" />
        <LacSays>Phần hướng dẫn đang tắt, nên mình dừng ở đây. Con nhờ ba mẹ giúp nhé.</LacSays>
        <Link className="btn primary" href="/">Về trang chính</Link>
      </div>
    );
  }
  return <Flow key={params.toString()} params={new URLSearchParams(params.toString())} />;
}

function Flow({ params }: { params: URLSearchParams }) {
  const store = useStore();
  const { consent } = store;
  const onId = params.get("on");
  const review = onId ? findItem(onId) : undefined;
  const de = params.get("de")?.trim() ?? "";
  const anh = params.get("anh");

  const [step, setStep] = useState<Step>(review ? "solve" : de ? "confirm" : anh && consent.photo ? "photo" : "input");
  const [back, setBack] = useState<Step>("input"); // màn quay lại sau khi gọi người lớn
  const [text, setText] = useState(de);
  const [fromPhoto, setFromPhoto] = useState(false);
  const [capture, setCapture] = useState(anh !== "chon");
  const [item, setItem] = useState<Item | undefined>(review);
  const [skill, setSkill] = useState<Skill>(review && params.get("ky") === "1" ? 1 : 0);
  const [level, setLevel] = useState(0); // mức gợi ý của bước hiện tại
  const [say, setSay] = useState("");
  const [answer, setAnswer] = useState("");
  const [checked, setChecked] = useState(false);

  // Ref để ghi đúng một lần, không phụ thuộc re-render hay StrictMode.
  const session = useRef<string | null>(null);
  const maxLevel = useRef(0);
  const tries = useRef<{ item: Item; skill: Skill; first: string; retry: string | null } | null>(null);

  function ensureSession(q: Item) {
    if (!session.current) {
      const title = q.question.length > 34 ? q.question.slice(0, 33) + "…" : q.question;
      session.current = store.startSession({ title, kind: "hoi-bai" });
    }
    return session.current;
  }
  function flushObservation() {
    const t = tries.current;
    if (!t) return;
    tries.current = null;
    store.addObservation(observe(t.item, t.skill, t.first, t.retry));
  }
  function finish(outcome: "completed" | "ended") {
    flushObservation();
    if (session.current) store.updateSession(session.current, { outcome, supportLevel: maxLevel.current });
    session.current = null;
    maxLevel.current = 0;
  }
  // Rời trang giữa chừng thì phiên được ghi là đã dừng.
  const leave = useRef(finish);
  useEffect(() => { leave.current = finish; });
  useEffect(() => () => leave.current("ended"), []);

  function go(next: Step) {
    setSay("");
    setAnswer("");
    setStep(next);
  }
  function restart() {
    finish("ended");
    setItem(undefined);
    setText("");
    setFromPhoto(false);
    setSkill(0);
    setLevel(0);
    setChecked(false);
    go("input");
  }
  function confirm() {
    const found = matchItem(text);
    if (!found) return go("unsure");
    setItem(found);
    ensureSession(found);
    go("stuck");
  }
  function raiseLevel(q: Item, n: number) {
    const id = ensureSession(q);
    setLevel(n);
    maxLevel.current = Math.max(maxLevel.current, n);
    store.updateSession(id, { supportLevel: maxLevel.current });
  }
  function nextStep(message: string) {
    flushObservation();
    setLevel(0);
    setAnswer("");
    setSay(message);
    if (skill === 0) setSkill(1);
    else setStep("check");
  }
  function attempt(q: Item, value: string) {
    ensureSession(q);
    // Sau khi đã xem cách làm thì câu trả lời không còn là bằng chứng.
    if (level < 4) {
      if (!tries.current) tries.current = { item: q, skill, first: level ? HINTED : value, retry: level ? value : null };
      else tries.current.retry = value;
    }
    const expected = skill === 0 ? q.op : String(q.result);
    if (value === expected) {
      return nextStep(level === 4 ? "Mình cùng đi tiếp nhé." : skill === 0 ? "Con đã chọn đúng phép tính." : "Con đã tính đúng kết quả.");
    }
    setSay("Con đã thử một cách. Mình xem lại cùng gợi ý rồi thử tiếp nhé.");
    if (level === 0) raiseLevel(q, 1);
  }
  function askAdult() {
    if (item && ["stuck", "solve", "check"].includes(step)) {
      store.updateSession(ensureSession(item), { askedAdult: true });
    }
    setBack(step === "reading" ? "photo" : step);
    setStep("adult");
  }
  function stop() {
    finish("ended");
    go("stopped");
  }

  const notice = consent.learningProfile
    ? "Mình sẽ lưu bước con thử và gợi ý con đã xem để con và ba mẹ xem lại."
    : "Lần này mình chỉ cùng làm bài, không lưu bước con thử.";
  const openPhoto = (cam: boolean) => { setCapture(cam); go("photo"); };
  const terminal = step === "done" || step === "stopped" || step === "adult";

  return (
    <div className="narrow stack">
      <PageHeader title={review ? "Bài ôn" : "Hỏi bài"} sub="Bản thử, dữ liệu giả" back="/" />

      {step === "input" && (
        <form className="stack" onSubmit={(e) => { e.preventDefault(); setFromPhoto(false); go("confirm"); }}>
          {onId && !review && <p className="error" role="alert">Mình không tìm thấy bài ôn này. Con nhập đề hoặc chọn đề khác nhé.</p>}
          <LacSays>Con gõ đề toán vào đây, hoặc chụp một bài nhé.</LacSays>
          <label className="field">
            Đề toán của con
            <textarea className="input" value={text} onChange={(e) => setText(e.target.value)} maxLength={300} required />
          </label>
          <button type="submit" className="btn primary" disabled={!text.trim()}>Xem lại đề</button>
          {consent.photo ? (
            <div className="row">
              <button type="button" className="btn" onClick={() => openPhoto(true)}><Icon name="camera" />Chụp bài</button>
              <button type="button" className="btn" onClick={() => openPhoto(false)}><Icon name="image" />Chọn ảnh</button>
              <button type="button" className="btn ghost" onClick={() => go("sample")}>Xem đề mẫu</button>
            </div>
          ) : (
            <>
              <p className="note">Ba mẹ chưa cho phép dùng ảnh, nên con gõ đề nhé.</p>
              <button type="button" className="btn ghost" onClick={() => go("sample")}>Xem đề mẫu</button>
            </>
          )}
        </form>
      )}

      {step === "photo" && consent.photo && (
        <PhotoStep capture={capture} onUse={() => go("reading")} onType={() => go("input")} />
      )}

      {step === "reading" && <Reading onDone={() => go("sample")} onCancel={() => go("photo")} />}

      {step === "sample" && (
        <div className="stack">
          <p className="note">Đây là mô phỏng: bản thử chưa đọc được chữ trong ảnh. Con chọn một đề mẫu để làm tiếp.</p>
          <ul className="list">
            {photos.map((q) => (
              <li key={q.id}>
                <button type="button" className="option" onClick={() => { setText(q.question); setFromPhoto(true); go("confirm"); }}>{q.question}</button>
              </li>
            ))}
            <li><button type="button" className="option" onClick={() => go("blurry")}><Icon name="image" />Mẫu: ảnh mờ, không đọc rõ số</button></li>
          </ul>
          <button type="button" className="btn ghost" onClick={() => go("input")}>Tự gõ đề</button>
        </div>
      )}

      {step === "blurry" && (
        <div className="stack">
          <LacSays>Mình chưa đọc rõ các số trong ảnh, nên mình không đoán. Con chụp lại hoặc gõ đề nhé.</LacSays>
          <p className="muted">Đặt giấy phẳng, đủ sáng, lấy trọn một bài.</p>
          {consent.photo && <button type="button" className="btn primary" onClick={() => openPhoto(true)}><Icon name="camera" />Chụp lại</button>}
          <button type="button" className="btn" onClick={() => go("input")}>Gõ đề</button>
        </div>
      )}

      {step === "confirm" && (
        <form className="stack" onSubmit={(e) => { e.preventDefault(); confirm(); }}>
          <LacSays>{fromPhoto ? "Mình đọc được đề như dưới đây. Con kiểm tra từng số, sai thì sửa nhé." : "Con đọc lại đề. Đúng chưa?"}</LacSays>
          <label className="field">
            Đề bài (sửa được)
            <textarea className="input" value={text} onChange={(e) => setText(e.target.value)} maxLength={300} required />
          </label>
          <p className="note small">{notice}</p>
          <button type="submit" className="btn primary" disabled={!text.trim()}><Icon name="check" />Đúng đề rồi, bắt đầu</button>
          {fromPhoto && consent.photo && <button type="button" className="btn" onClick={() => openPhoto(true)}>Chụp lại</button>}
        </form>
      )}

      {step === "unsure" && (
        <div className="stack">
          <LacSays>Mình chưa chắc về đề này, nên chưa hướng dẫn để tránh chỉ sai. Con sửa đề, chọn đề mẫu hoặc nhờ người lớn nhé.</LacSays>
          <p className="question">{text}</p>
          <button type="button" className="btn primary" onClick={() => go("confirm")}><Icon name="edit" />Sửa đề</button>
          <button type="button" className="btn" onClick={() => go("sample")}>Chọn đề mẫu</button>
        </div>
      )}

      {item && (step === "stuck" || step === "solve" || step === "check") && <p className="question">{item.question}</p>}

      {item && step === "stuck" && (
        <div className="stack">
          <h2>Con đang vướng ở đâu?</h2>
          {stuckChoices.map(([label, reply]) => (
            <button key={label} type="button" className="option" onClick={() => { go("solve"); setSay(reply); }}>{label}</button>
          ))}
          <button type="button" className="btn primary" onClick={() => go("solve")}>Con thử làm luôn</button>
        </div>
      )}

      {item && step === "solve" && (
        <div className="stack">
          {review && <p className="note small">{notice}</p>}
          {say && <LacSays>{say}</LacSays>}
          {level > 0 && (
            <div className="card" aria-live="polite">
              <h3><Icon name="bulb" size={18} /> {level === 4 ? "Cách làm" : `Gợi ý ${level}`}</h3>
              {hints(item, skill).slice(level === 4 ? 3 : 0, level).map((h) => <p key={h}>{h}</p>)}
            </div>
          )}
          {skill === 0 ? (
            <div className="stack" role="group" aria-label="Chọn phép tính">
              <h2>Con chọn phép tính nào?</h2>
              {ops.map(([op, name]) => (
                <button key={op} type="button" className="option" onClick={() => attempt(item, op)}><b aria-hidden="true">{op}</b>{name}</button>
              ))}
            </div>
          ) : (
            <form className="stack" onSubmit={(e) => {
              e.preventDefault();
              const value = answer.trim();
              if (!/^\d+$/.test(value)) return setSay("Con nhập một số nhé.");
              attempt(item, String(Number(value)));
            }}>
              <label className="field">
                {item.a} {item.op} {item.b} bằng bao nhiêu?
                <input className="input" inputMode="numeric" autoComplete="off" value={answer} onChange={(e) => setAnswer(e.target.value)} />
              </label>
              <button type="submit" className="btn primary" disabled={!answer.trim()}>Thử kết quả</button>
            </form>
          )}
          {level < 4 ? (
            <div className="row">
              <button type="button" className="btn gold" onClick={() => raiseLevel(item, level + 1)}><Icon name="bulb" />{level ? "Gợi ý thêm" : "Gợi ý"}</button>
              <button type="button" className="btn ghost" onClick={() => raiseLevel(item, 4)}>Xem cách làm</button>
            </div>
          ) : (
            <button type="button" className="btn" onClick={() => nextStep("Mình cùng đi tiếp nhé.")}>Con xem xong, đi tiếp</button>
          )}
        </div>
      )}

      {item && step === "check" && (() => {
        const check = understandingCheck(item);
        return (
          <form className="stack" onSubmit={(e) => {
            e.preventDefault();
            setChecked(true);
            setSay(Number(answer.trim()) === check.answer && answer.trim() ? `Đúng rồi. ${check.why}` : `Mình cùng xem nhé. ${check.why}`);
          }}>
            {say && <LacSays>{say}</LacSays>}
            <h2>Thử một câu nhỏ (bỏ qua được)</h2>
            <label className="field">
              {check.question}
              <input className="input" inputMode="numeric" autoComplete="off" value={answer} readOnly={checked} onChange={(e) => setAnswer(e.target.value)} />
            </label>
            {!checked && <button type="submit" className="btn primary" disabled={!answer.trim()}>Trả lời</button>}
            <button type="button" className={`btn ${checked ? "primary" : ""}`} onClick={() => { finish("completed"); go("done"); }}>
              {checked ? "Kết thúc" : "Bỏ qua và kết thúc"}
            </button>
          </form>
        );
      })()}

      {step === "done" && (
        <div className="stack">
          <LacSays pose="success">Mình đã kết thúc bài này. Con có thể nghỉ ở đây.</LacSays>
          <Link className="btn primary" href="/">Về trang chính</Link>
          <button type="button" className="btn" onClick={restart}>Hỏi bài khác</button>
          <Link className="btn ghost" href="/tien-bo">Xem tiến bộ</Link>
        </div>
      )}

      {step === "stopped" && (
        <div className="stack">
          <LacSays pose="welcome">Được, con có thể dừng ở đây.</LacSays>
          <Link className="btn primary" href="/">Về trang chính</Link>
          <button type="button" className="btn ghost" onClick={restart}>Hỏi bài khác</button>
        </div>
      )}

      {step === "adult" && (
        <div className="stack">
          <LacSays>Con gọi người lớn đang ở gần để cùng xem nhé.</LacSays>
          <p className="note">Lạc không tự gửi tin nhắn cho ai. Nếu con đang làm một bài, ba mẹ có thể thấy con cần giúp khi mở app.</p>
          <button type="button" className="btn primary" onClick={() => setStep(back)}>Làm tiếp cùng Lạc</button>
          <button type="button" className="btn" onClick={stop}>Dừng</button>
        </div>
      )}

      {!terminal && (
        <div className="row between">
          <button type="button" className="btn" onClick={askAdult}><Icon name="help" />Con cần người lớn</button>
          <button type="button" className="btn ghost" onClick={stop}><Icon name="pause" />Dừng</button>
        </div>
      )}
    </div>
  );
}

/** Ảnh chỉ xem trước trên máy, không tải lên đâu. */
function PhotoStep({ capture, onUse, onType }: { capture: boolean; onUse: () => void; onType: () => void }) {
  const [url, setUrl] = useState("");
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  return (
    <div className="stack">
      <LacSays>Chụp một bài thôi nhé. Đừng để mặt, tên hay địa chỉ lọt vào ảnh.</LacSays>
      <label className="field">
        {capture ? "Chụp ảnh bài toán" : "Chọn ảnh bài toán"}
        <input
          className="input" type="file" accept="image/*" capture={capture ? "environment" : undefined}
          onChange={(e) => { const file = e.target.files?.[0]; setUrl(file ? URL.createObjectURL(file) : ""); }}
        />
      </label>
      {url && <img src={url} alt="Ảnh con vừa chọn" style={{ maxWidth: "100%", maxHeight: 320, objectFit: "contain" }} />}
      <p className="muted small">Ảnh chỉ hiện trên máy này, không được gửi đi.</p>
      <button type="button" className="btn primary" disabled={!url} onClick={onUse}><Icon name="check" />Dùng ảnh này để đọc đề</button>
      <button type="button" className="btn ghost" onClick={onType}>Gõ đề thay vì chụp</button>
    </div>
  );
}

function Reading({ onDone, onCancel }: { onDone: () => void; onCancel: () => void }) {
  const done = useRef(onDone);
  useEffect(() => {
    const t = setTimeout(() => done.current(), 1500);
    return () => clearTimeout(t);
  }, []);
  return (
    <div className="stack">
      <LacSays>Đang đọc đề… (mô phỏng)</LacSays>
      <button type="button" className="btn" onClick={onCancel}>Hủy</button>
    </div>
  );
}
