"use client";
// Đầu trang chung khu của bé (docs/32 6.0): trái là lối ra, giữa là tên màn, phải là Nghe và Tìm người lớn.
import Link from "next/link";
import type { ReactNode, Ref } from "react";
import { Icon } from "@/components/Icon";
import { HearButton } from "./HearButton";
import c from "./child.module.css";

type Props = {
  title: string;
  /** Lối ra bằng liên kết (nút tròn có mũi tên). */
  back?: string;
  /** Lối ra bằng hàm, cùng dáng nút tròn; dùng khi quay lại trong cùng trang. */
  onBack?: () => void;
  backLabel?: string;
  /** Kết thúc việc đang làm dở: nút có chữ "Dừng". */
  onExit?: () => void;
  exitLabel?: string;
  /** Câu Lạc đọc khi bé bấm Nghe. */
  say?: string;
  adult?: boolean;
  /** Tên màn do người dùng đặt (tên việc...). */
  userTitle?: boolean;
  titleRef?: Ref<HTMLHeadingElement>;
  children?: ReactNode;
};

export function KidHeader({ title, back, onBack, backLabel = "Quay lại", onExit, exitLabel = "Dừng", say, adult = true, userTitle, titleRef, children }: Props) {
  return (
    <header className={c.head}>
      {onExit ? (
        <button type="button" className={c.exit} onClick={onExit}><Icon name="close" size={22} />{exitLabel}</button>
      ) : onBack ? (
        <button type="button" className={`icon-btn ${c.round}`} aria-label={backLabel} onClick={onBack}><Icon name="back" size={28} /></button>
      ) : back ? (
        <Link href={back} className={`icon-btn ${c.round}`} aria-label={backLabel}><Icon name="back" size={28} /></Link>
      ) : null}
      <h1 className={c.title} tabIndex={-1} ref={titleRef} data-user-text={userTitle ? "" : undefined}>{title}</h1>
      <div className={c.actions}>
        {children}
        <HearButton text={say ?? ""} />
        {adult && <Link href="/gioi-thieu/nguoi-lon" className={`icon-btn ${c.round}`} aria-label="Tìm người lớn" title="Tìm người lớn"><Icon name="hand" size={26} /></Link>}
      </div>
    </header>
  );
}
