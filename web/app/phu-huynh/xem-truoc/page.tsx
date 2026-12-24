"use client";
// PH15: bản minh họa ~25 giây về trải nghiệm của con. Dữ liệu giả, cố định trong mã.
// Không gọi API, không ghi gì vào máy chủ hay kho dữ liệu, không tạo phiên của bé. Không suy diễn cảm xúc hay năng lực của trẻ.
import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon, type IconName } from "@/components/Icon";
import { Lac, type LacPose } from "@/components/Lac";
import { readerReady } from "@/lib/reader";
import { StepDots } from "@/components/visual/StepDots";

const SCENE_MS = 5000;
const SCENES: { icon: IconName; pose: LacPose; title: string; line: string; dots?: number; chip?: string }[] = [
  readerReady("api")
    ? { icon: "camera", pose: "welcome", title: "Con chụp bài", line: "Con tự chọn ảnh đề bài, rồi xác nhận đề trước khi làm." }
    : { icon: "bulb", pose: "welcome", title: "Con hỏi bài", line: "Con nhập đề bài, rồi xác nhận đề trước khi làm. Chụp ảnh đề sắp có." },
  { icon: "bulb", pose: "hint", title: "Lạc gợi ý từng bước", line: "“Bài hỏi gì nhỉ? Con thử tìm số ban đầu.”" },
  { icon: "tasks", pose: "hint", title: "Con tự đánh dấu từng bước", line: "Việc nhỏ, từng bước một.", dots: 2 },
  { icon: "clock", pose: "welcome", title: "Con báo xong", line: "Việc chuyển sang chờ ba mẹ xác nhận.", chip: "Chờ xác nhận" },
  { icon: "shield", pose: "success", title: "Ba mẹ xác nhận", line: "Chỉ khi ba mẹ xác nhận, việc mới tính là đã xong.", chip: "Đã xác nhận" },
];

export default function Preview() {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(true);
  const last = i === SCENES.length - 1;
  useEffect(() => {
    if (!playing || last) return;
    const t = setTimeout(() => setI((x) => x + 1), SCENE_MS);
    return () => clearTimeout(t);
  }, [playing, last, i]);
  const sc = SCENES[i];
  return (
    <div className="stack narrow" style={{ gap: 12 }}>
      <header className="page-head">
        <Link href="/phu-huynh" className="icon-btn" aria-label="Quay lại"><Icon name="back" /></Link>
        <h1>Trải nghiệm của con</h1>
      </header>
      <p className="note" role="note">Bản minh họa, không ghi dữ liệu.</p>
      <section className="card stack center" aria-live="polite" aria-label={`Cảnh ${i + 1} trên ${SCENES.length}`} style={{ alignItems: "center", textAlign: "center", minHeight: 260 }}>
        <Lac pose={sc.pose} size={96} />
        <h2 style={{ margin: 0, display: "flex", alignItems: "center", gap: 8 }}><Icon name={sc.icon} size={26} />{sc.title}</h2>
        <p style={{ margin: 0 }}>{sc.line}</p>
        {sc.dots ? <StepDots size="md" total={3} completed={sc.dots} label={`${sc.dots} trên 3 bước`} /> : null}
        {sc.chip ? <span className="chip">{sc.chip}</span> : null}
      </section>
      <div className="row" style={{ justifyContent: "center", gap: 8 }}>
        {last
          ? <button type="button" className="btn" onClick={() => { setI(0); setPlaying(true); }}><Icon name="refresh" size={18} />Xem lại từ đầu</button>
          : <button type="button" className="btn" aria-pressed={!playing} onClick={() => setPlaying(!playing)}>{playing ? "Tạm dừng" : "Tiếp tục"}</button>}
        {i > 0 && <button type="button" className="btn" onClick={() => setI(i - 1)}>Cảnh trước</button>}
        {!last && <button type="button" className="btn" onClick={() => setI(i + 1)}>Cảnh sau</button>}
      </div>
      <Link className="btn primary block" href="/phu-huynh/giao-viec">Giao việc đầu tiên</Link>
    </div>
  );
}
