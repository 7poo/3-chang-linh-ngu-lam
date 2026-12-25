"use client";
// Vào bài (docs/34 mục 6.1): chọn cách hỏi, gõ đề, đề mẫu, dựng đề bằng hình, chọn một câu.
import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/Icon";
import { StoryBuilder } from "@/components/math/StoryBuilder";
import type { PublicItem } from "@/lib/bank-public";
import { BoardScene, SampleArt } from "./art";
import type { View } from "../view";
import css from "../hoi.module.css";

export function chooseView(o: { photoOn: boolean; build: boolean; review: boolean; note?: ReactNode; onPhoto: (camera: boolean) => void; onType: () => void; onBuild: () => void; onSample: () => void }): View {
  return {
    scene: <BoardScene />,
    say: "Con muốn hỏi kiểu nào?",
    dock: (
      <>
        <div className={css.bigWays}>
          {o.photoOn && <button type="button" className={`${css.way} ${css.wayMain}`} data-cta="" onClick={() => o.onPhoto(true)}><Icon name="camera" size={40} />Chụp bài</button>}
          <button type="button" className={`${css.way} ${o.photoOn ? "" : css.wayMain}`} {...(o.photoOn ? {} : { "data-cta": "" })} onClick={o.onType}><Icon name="edit" size={40} />Gõ đề</button>
          {o.build && <button type="button" className={`${css.way} ${css.wayBuild}`} onClick={o.onBuild}><Icon name="math" size={40} />Dựng đề bằng hình</button>}
        </div>
        <div className={css.centerRow}>
          {o.photoOn && <button type="button" className={css.quiet} onClick={() => o.onPhoto(false)}><Icon name="image" />Chọn ảnh</button>}
          <button type="button" className={css.quiet} onClick={o.onSample}><Icon name="math" />Đề mẫu</button>
          {o.review && <Link className={css.quiet} href="/hoi-bai/luyen?on=1&ky=0"><Icon name="refresh" />Ôn Toán</Link>}
          {o.note}
        </div>
      </>
    ),
  };
}

export function inputView(o: { say: string; safety?: ReactNode; text: string; autoFocus: boolean; busy: boolean; photoNote: boolean; onText: (v: string) => void; onSubmit: () => void; onSample: () => void }): View {
  return {
    scene: <BoardScene pose="hint" />,
    say: <span data-testid="lac-say">{o.say}</span>,
    body: (
      <form id="go-de" className={css.stack} onSubmit={(e) => { e.preventDefault(); o.onSubmit(); }}>
        {o.safety}
        <textarea className={css.textArea} aria-label="Bài toán của con" rows={3} value={o.text} autoFocus={o.autoFocus} maxLength={300}
          placeholder="Ví dụ: An có 5 bút, mua thêm 3 bút." onChange={(e) => o.onText(e.target.value)} />
        {o.text.length > 250 && <p className={css.counter} aria-hidden="true">{o.text.length}/300</p>}
        {o.photoNote && <p className={css.statusPill} role="status"><Icon name="camera" size={18} />Đọc ảnh chưa sẵn sàng.</p>}
      </form>
    ),
    dock: (
      <>
        <button type="submit" form="go-de" className={css.cta} {...(o.safety ? {} : { "data-cta": "" })} disabled={o.busy}><Icon name="check" />{o.busy ? "Đang mở bài…" : "Xong"}</button>
        <div className={css.centerRow}><button type="button" className={css.quiet} onClick={o.onSample}><Icon name="math" />Đề mẫu</button></div>
      </>
    ),
  };
}

export function sampleView(o: { items: PublicItem[]; blurry?: () => void; onPick: (q: PublicItem) => void }): View {
  return {
    grow: true,
    sceneLabel: "Đề mẫu",
    scene: (
      <ul className={css.samples}>
        {o.items.map((q) => (
          <li key={q.id}>
            <button type="button" className={`question ${css.sample}`} onClick={() => o.onPick(q)}><SampleArt text={q.question} /><span>{q.question}</span></button>
          </li>
        ))}
        {o.blurry && <li><button type="button" className={css.sample} onClick={o.blurry}><Icon name="image" size={48} /><span>Ảnh mờ</span></button></li>}
      </ul>
    ),
    say: "Chọn một đề nhé.",
  };
}

export function multiView(parts: string[], onPick: (p: string) => void): View {
  return {
    grow: true,
    sceneLabel: "Các câu",
    scene: <ul className={css.picks}>{parts.map((p) => <li key={p}><button type="button" className={`question ${css.pick}`} onClick={() => onPick(p)}>{p}</button></li>)}</ul>,
    say: "Có nhiều câu. Chọn một câu nhé.",
  };
}

/** Dựng đề bằng hình (docs/34 6.1): máy ghép thành đề đọc được rồi đi đúng đường của đề gõ tay. */
export function buildView(o: { from?: string; busy: boolean; safety?: string; onBuild: (text: string) => void }): View {
  return {
    say: o.safety, // bộ dựng đề tự có câu hỏi từng bước, không thêm câu thứ hai
    body: <StoryBuilder from={o.from} busy={o.busy} onBuild={o.onBuild} />,
  };
}
