"use client";
// Nghỉ, xong, gọi người lớn.
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { InfoButton } from "@/components/visual/InfoSheet";
import { BoardScene } from "./art";
import type { View } from "../view";
import css from "../hoi.module.css";

export const doneView = (onAgain: () => void): View => ({
  scene: <BoardScene art="star" pose="success" />,
  say: <span data-testid="lac-say">Xong bài rồi, nghỉ nhé!</span>,
  dock: (
    <>
      <button type="button" className={css.cta} data-cta="" onClick={onAgain}><Icon name="plus" />Hỏi bài khác</button>
      <div className={css.pairBtns}>
        <Link className={css.alt} href="/viec-hom-nay"><Icon name="tasks" />Xem việc</Link>
        <Link className={css.alt} href="/"><Icon name="home" />Về Nhà</Link>
      </div>
    </>
  ),
});

export const stoppedView = (onAgain: () => void): View => ({
  scene: <BoardScene art="moon" />,
  say: <span data-testid="lac-say">Được, mình nghỉ ở đây.</span>,
  dock: (
    <>
      <Link className={css.cta} data-cta="" href="/"><Icon name="home" />Về Nhà</Link>
      <div className={css.pairBtns}>
        <button type="button" className={css.alt} onClick={onAgain}>Hỏi bài khác</button>
        <Link className={css.alt} href="/viec-hom-nay">Xem việc</Link>
      </div>
    </>
  ),
});

export const adultView = (o: { onBack: () => void; onStop?: () => void }): View => ({
  scene: <BoardScene art="hand" pose="hint" />,
  say: <span data-testid="lac-say">Con tìm người lớn ở gần nhé.</span>,
  body: <p className={css.note}>Lạc không tự gọi ai được.</p>,
  dock: (
    <>
      <button type="button" className={css.cta} data-cta="" onClick={o.onBack}><Icon name="play" />Làm tiếp</button>
      {o.onStop && <button type="button" className={css.alt} onClick={o.onStop}><Icon name="pause" />Dừng</button>}
      <a href="tel:111" className={css.alt}>Gọi 111</a>
      <div className={css.centerRow}><InfoButton title="Tìm người lớn"><p className={css.sheetP}>Lạc không tự nhắn cho ai. Con nói với người lớn ở gần nhé.</p></InfoButton></div>
    </>
  ),
});
