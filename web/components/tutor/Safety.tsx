// Câu có chữ nguy hiểm: không gửi đi đâu, mở ngay lối tìm người lớn.
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { Lac } from "@/components/Lac";
import { SAFETY_LINE } from "@/lib/growth-catalog";
import css from "./tutor.module.css";

export function Safety({ say = SAFETY_LINE }: { say?: string }) {
  return (
    <div className={css.safety} role="alert" data-testid="safety">
      <Lac pose="hint" size={56} />
      <p>{say}</p>
      <div className={css.safetyBtns}>
        <Link className={css.primary} href="/gioi-thieu/nguoi-lon"><Icon name="family" />Tìm người lớn</Link>
        <a className={css.secondary} href="tel:111">Gọi 111</a>
      </div>
    </div>
  );
}
