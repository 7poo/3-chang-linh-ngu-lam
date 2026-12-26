"use client";
// Phần ba mẹ trong tủ kính: một lúc con kể, khu vườn (mầm, cây, hoa) và việc hôm nay (docs/39).
// Không vẽ lịch cảm xúc, không nói "con giỏi": hoa chỉ có nghĩa là con đã tự làm đúng 3 đề khác nhau.
// Toàn bộ là dữ liệu VÍ DỤ, có dấu "Ví dụ" ngay trên tờ giấy. Không gọi mạng.
import { useEffect, useState } from "react";
import { ActArt, MoodFace, Tree, type TreeStage } from "@/components/scene";
import s from "./peek.module.css";

const PLANTS: { skill: string; stage: TreeStage }[] = [
  // Chỉ bốn nhóm có bậc (docs/39): toán, suy luận, lập kế hoạch, quy luật.
  { skill: "toan.nhan", stage: 3 },
  { skill: "nghi.suy_luan", stage: 2 },
  { skill: "nghi.duong", stage: 1 },
];
const TODAY = ["tro", "bai", "viec", "tam_trang"] as const;

export default function ParentPeek({ halted, still }: { halted: boolean; still: boolean }) {
  // Cây cuối cùng lớn dần để thấy ngay ý "con lớn lên".
  const [grow, setGrow] = useState<TreeStage>(1);
  useEffect(() => {
    if (halted || still) return;
    const t = window.setInterval(() => setGrow((g) => (g === 3 ? 1 : ((g + 1) as TreeStage))), 2200);
    return () => window.clearInterval(t);
  }, [halted, still]);

  return (
    <figure className={s.sheet} data-demo="" aria-label="Ví dụ màn của ba mẹ: một lúc con kể, khu vườn của con và việc hôm nay">
      <span className={s.tag}>Ví dụ</span>
      <b>Những lúc con kể</b>
      <div className={s.told}>
        <MoodFace mood="hao_hung" />
        <p><small>Thứ Ba, 19:40</small>“Con qua được màn khó!”</p>
      </div>
      <b>Khu vườn của con</b>
      <div className={s.garden}>
        {PLANTS.map((p) => <Tree key={p.skill} skill={p.skill} stage={p.stage} />)}
        <span key={still ? 3 : grow} className={s.growing}><Tree skill="nghi.day" stage={still ? 3 : grow} /></span>
      </div>
      <span className={s.note}>Hoa: con tự làm đúng 3 đề khác nhau</span>
      <b>Hôm nay</b>
      <div className={s.today}>{TODAY.map((k) => <ActArt key={k} kind={k} />)}</div>
    </figure>
  );
}
