"use client";
import { useState } from "react";
import { KidHeader } from "@/components/child/KidHeader";
import { Icon, type IconName } from "@/components/Icon";
import { LacSays } from "@/components/Lac";
import { useStore } from "@/lib/store";
import css from "./gioi-thieu.module.css";

type Row = [art: string, text: string];

const SAY = "Mình là Lạc, trợ lý AI, không phải người thật. Mình có thể nhầm.";

function Pictures({ rows }: { rows: Row[] }) {
  return (
    <ul className={css.rows}>
      {rows.map(([art, text]) => <li key={text}><img src={`/illustrations/${art}.svg`} alt="" aria-hidden="true" /><span>{text}</span></li>)}
    </ul>
  );
}

/** Một ô bấm mở; hai ô mở đóng độc lập, mặc định đóng. */
function Fold({ id, icon, title, rows, tone }: { id: string; icon: IconName; title: string; rows: Row[]; tone: string }) {
  const [open, setOpen] = useState(false);
  return (
    <section className={`${css.box} ${tone}`}>
      <h2>
        <button type="button" className={css.fold} aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
          <Icon name={icon} size={28} /><span>{title}</span><span className={css.mark}><Icon name="chevron" size={22} /></span>
        </button>
      </h2>
      <div id={id} className={css.body} hidden={!open}><Pictures rows={rows} /></div>
    </section>
  );
}

/** docs/30 3.8 và docs/33 mục 6: ghi đúng theo mã. Phần hỏi bài chỉ tới ba mẹ khi bật hồ sơ luyện tập; lời kể, tim, nhìn lại khi bật Sổ lớn lên. */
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
    ["star", "Con chơi gì với mình"],
    ["palette", "Phòng của con và tranh con vẽ"],
    ...(consent.growthJournal ? [["stop", "Câu con chọn “Không gửi”"], ["envelope", "Con đã mở thư chưa"], ["leaf", "Lúc con thở cùng Lạc"]] as Row[] : []),
  ];
  return (
    <div className="narrow stack">
      <KidHeader title="Lạc là ai?" back="/" say={SAY} />
      <div className={css.say}><LacSays pose="welcome">{SAY}</LacSays></div>
      <Fold id="bm-thay" icon="eye" title="Ba mẹ thấy gì" rows={seen} tone={css.seen} />
      <Fold id="bm-khong" icon="eyeOff" title="Ba mẹ không thấy gì" rows={hidden} tone={css.hidden} />
      <Fold id="bm-choi" icon="smileStar" title="Khi chơi" rows={[
        ["book", "Lạc nhớ truyện và điều con dặn, nếu ba mẹ bật"],
        ["chat", "Chuyện ở “Nói với Lạc” không được lưu"],
      ]} tone={css.seen} />
      <p className="muted small">Bản thử, dữ liệu giả, chưa có AI thật.</p>
    </div>
  );
}
