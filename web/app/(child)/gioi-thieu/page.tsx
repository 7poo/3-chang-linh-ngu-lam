"use client";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { LacSays } from "@/components/Lac";
import { PageHeader } from "@/components/ui";
import { useStore } from "@/lib/store";
import css from "./gioi-thieu.module.css";

type Row = [art: string, text: string];

function Pictures({ rows }: { rows: Row[] }) {
  return (
    <ul className={css.rows}>
      {rows.map(([art, text]) => <li key={text}><img src={`/illustrations/${art}.svg`} alt="" aria-hidden="true" /><span>{text}</span></li>)}
    </ul>
  );
}

/** docs/30 3.8: ghi đúng theo mã. Phần hỏi bài chỉ tới ba mẹ khi bật hồ sơ luyện tập; lời kể, tim, nhìn lại khi bật Sổ lớn lên. */
export default function About() {
  const { consent } = useStore();
  const seen: Row[] = [
    ["check", "Việc, từng bước, lúc cần giúp"],
    ["cards", "Việc con tự chọn"],
    ...(consent.growthJournal ? [["story", "Chuyện, tâm trạng con gửi"], ["heart", "Tim con thả, điều nhìn lại"]] as Row[] : []),
    ...(consent.learningProfile ? [["math-blocks", "Hỏi bài: số lần, gợi ý, kết quả"]] as Row[] : []),
  ];
  const hidden: Row[] = [
    ["camera", "Ảnh bài, đề con gõ"],
    ...(consent.growthJournal ? [["stop", "Câu con chọn “Không gửi”"], ["envelope", "Con đã mở thư chưa"], ["leaf", "Lúc con thở cùng Lạc"]] as Row[] : []),
  ];
  return (
    <div className="narrow stack">
      <PageHeader title="Lạc là ai?" back="/" />
      <LacSays pose="welcome">Mình là Lạc, trợ lý AI, không phải người thật. Mình có thể nhầm.</LacSays>

      <section className={`${css.box} ${css.seen}`} aria-labelledby="bm-thay">
        <h2 id="bm-thay"><Icon name="eye" size={26} />Ba mẹ thấy</h2>
        <Pictures rows={seen} />
      </section>
      <section className={`${css.box} ${css.hidden}`} aria-labelledby="bm-khong">
        <h2 id="bm-khong"><Icon name="eyeOff" size={26} />Ba mẹ không thấy</h2>
        <Pictures rows={hidden} />
      </section>

      <section className="note" id="can-giup">
        <h2>Tìm người lớn</h2>
        <p>Cần giúp thì tìm ngay người lớn ở gần.</p>
        <p>Hoặc gọi <a href="tel:111">Tổng đài trẻ em 111</a>.</p>
        <p><strong>Lạc không tự gọi ai được.</strong></p>
      </section>

      <p className="muted small">Bản thử, dữ liệu giả, chưa có AI thật.</p>
      <Link href="/hoi-bai" className="btn primary block"><Icon name="math" />Hỏi bài</Link>
    </div>
  );
}
