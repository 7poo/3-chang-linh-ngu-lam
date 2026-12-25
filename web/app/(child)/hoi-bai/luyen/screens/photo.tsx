"use client";
// Đường ảnh (chỉ khi ba mẹ bật và máy đọc sẵn sàng): chụp, đọc, chọn câu, xem lại đề và số.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/Icon";
import { InfoButton } from "@/components/visual/InfoSheet";
import type { ExtractedQuestion } from "@/lib/api";
import { imageProblem } from "@/lib/lesson";
import { BoardScene } from "./art";
import type { View } from "../view";
import css from "../hoi.module.css";

type Picked = { blob: Blob; url: string } | null;

export function photoView(o: { live: boolean; capture: boolean; busy: boolean; onPick: (p: Picked) => void; onUse: () => void; onType: () => void }): View {
  return { scene: <BoardScene art="photo" />, say: "Chỉ chụp bài toán, đừng chụp mặt hay tên.", body: <PhotoStep {...o} /> };
}

/** Chọn ảnh, kiểm ở máy (loại, cỡ), thu nhỏ nếu nặng. Chế độ api thì ảnh được gửi lên máy chủ khi con bấm “Dùng ảnh này”. */
function PhotoStep({ live, capture, busy, onPick, onUse, onType }: { live: boolean; capture: boolean; busy: boolean; onPick: (p: Picked) => void; onUse: () => void; onType: () => void }) {
  const [url, setUrl] = useState("");
  const [problem, setProblem] = useState("");
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  async function choose(file: File | undefined) {
    setUrl(""); onPick(null);
    if (!file) return setProblem("");
    let blob: Blob = file;
    // Ảnh điện thoại thường nặng hơn giới hạn: thu nhỏ về jpeg trước khi kiểm cỡ.
    if (live && file.type.startsWith("image/") && file.size > 3.5 * 1024 * 1024) blob = (await shrink(file)) ?? file;
    const bad = imageProblem(blob.type, blob.size);
    if (bad) return setProblem(bad);
    setProblem("");
    const u = URL.createObjectURL(blob);
    setUrl(u);
    onPick({ blob, url: u });
  }
  return (
    <div className={css.stack}>
      {url && <img className={css.preview} src={url} alt="Ảnh con vừa chọn" />}
      {problem && <p className={css.errorBox} role="alert">{problem}</p>}
      {url && <button type="button" className={css.cta} data-cta="" disabled={busy} onClick={onUse}><Icon name="check" />{busy ? "Đang gửi…" : "Dùng ảnh này"}</button>}
      <label className={`${url ? css.alt : css.cta} ${css.fileBtn}`} {...(url ? {} : { "data-cta": "" })}>
        <Icon name={capture ? "camera" : "image"} />{url ? (capture ? "Chụp lại" : "Chọn lại") : capture ? "Chụp bài" : "Chọn ảnh"}
        <input type="file" accept="image/png,image/jpeg,image/webp" capture={capture ? "environment" : undefined} onChange={(e) => void choose(e.target.files?.[0])} />
      </label>
      <div className={css.centerRow}>
        <button type="button" className={css.quiet} onClick={onType}><Icon name="edit" />Gõ đề</button>
        <InfoButton title="Ảnh của con">
          <p className={css.sheetP}>{live ? "Ảnh gửi lên máy chủ của Lạc để đọc đề, tự xóa sau tối đa 24 giờ. Ba mẹ tắt được quyền dùng ảnh bất cứ lúc nào." : "Ảnh chỉ nằm trên máy này, không gửi đi."}</p>
        </InfoButton>
      </div>
    </div>
  );
}

async function shrink(file: File): Promise<Blob | null> {
  try {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
    return await new Promise<Blob | null>((r) => c.toBlob(r, "image/jpeg", 0.85));
  } catch { return null; }
}

function Reading({ onDone }: { onDone: () => void }) {
  const done = useRef(onDone);
  useEffect(() => {
    const t = setTimeout(() => done.current(), 1500);
    return () => clearTimeout(t);
  }, []);
  return null;
}
export const readingView = (onDone: () => void): View => ({ scene: <BoardScene art="photo" pose="hint" />, say: "Lạc đang đọc đề…", body: <Reading onDone={onDone} /> });

export const photoFailView = (o: { busy: boolean; onType: () => void; onRetake: () => void; onReread: () => void }): View => ({
  scene: <BoardScene art="photo" pose="hint" />,
  say: "Mình chưa đọc được ảnh. Con gõ đề nhé.",
  dock: (
    <>
      <button type="button" className={css.cta} data-cta="" onClick={o.onType}><Icon name="edit" />Gõ đề</button>
      <div className={css.pairBtns}>
        <button type="button" className={css.alt} onClick={o.onRetake}><Icon name="camera" />Chụp lại</button>
        <button type="button" className={css.alt} disabled={o.busy} onClick={o.onReread}><Icon name="refresh" />Đọc lại</button>
      </div>
    </>
  ),
});

export const photoPickView = (o: { questions: ExtractedQuestion[]; onPick: (q: ExtractedQuestion) => void; onType: () => void }): View => ({
  grow: true,
  sceneLabel: "Các câu",
  scene: <ul className={css.picks}>{o.questions.map((q) => <li key={q.index}><button type="button" className={css.pick} onClick={() => o.onPick(q)}>{q.text}</button></li>)}</ul>,
  say: "Có nhiều câu. Chọn một câu nhé.",
  dock: <div className={css.centerRow}><button type="button" className={css.quiet} onClick={o.onType}><Icon name="edit" />Gõ đề</button></div>,
});

export function photoCheckView(o: {
  pick: ExtractedQuestion; text: string; nums: Record<string, string>; busy: boolean; say: string; safety?: ReactNode; note: ReactNode;
  onText: (v: string) => void; onNums: (v: Record<string, string>) => void; onRetake: () => void; onSubmit: () => void;
}): View {
  return {
    scene: <BoardScene art="photo" pose="hint" />,
    say: o.say,
    body: (
      <form id="xem-anh" className={css.stack} onSubmit={(e) => { e.preventDefault(); o.onSubmit(); }}>
        {o.safety}
        <label className={css.field}>
          <span className={css.label}>Đề bài</span>
          <textarea className={css.textArea} rows={3} value={o.text} onChange={(e) => o.onText(e.target.value)} maxLength={300} required />
        </label>
        <div className={css.stack} role="group" aria-label="Các số trong đề">
          {o.pick.quantities.map((x) => (
            <label key={x.role} className={css.field}>
              <span className={css.label}>{x.unit ? `Số ${x.unit}` : `Số (${x.role})`}{x.value === null && <span className={css.tag}> · còn thiếu</span>}</span>
              <input className={`${css.numField} ${x.value === null && !o.nums[x.role] ? css.missing : ""}`} inputMode="numeric" autoComplete="off" value={o.nums[x.role] ?? ""} aria-invalid={x.value === null && !o.nums[x.role]}
                onChange={(e) => o.onNums({ ...o.nums, [x.role]: e.target.value })} />
            </label>
          ))}
        </div>
      </form>
    ),
    dock: (
      <>
        <div className={css.pairBtns}>
          <button type="button" className={css.alt} onClick={o.onRetake}><Icon name="camera" />Chụp lại</button>
          <button type="submit" form="xem-anh" className={css.cta} data-cta="" disabled={o.busy}><Icon name="check" />{o.busy ? "Đang lưu…" : "Đúng"}</button>
        </div>
        <div className={css.centerRow}>{o.note}</div>
      </>
    ),
  };
}
