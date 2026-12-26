// Sân khấu cho đăng nhập, tạo tài khoản, thêm con và các màn chặn: cùng cảnh với trang chào, Lạc lớn phản ứng theo việc đang làm,
// phần nội dung nằm trong một thẻ giấy. Máy tính chia hai bên, điện thoại Lạc ở trên.
import { Scene } from "@/components/scene/Scene";
import s from "./stage.module.css";

export type Mood = "hi" | "think" | "yay" | "oops";
const POSE: Record<Mood, string> = { hi: "welcome", think: "hint", yay: "success", oops: "hint" };

export function AuthStage({ mood = "hi", children }: { mood?: Mood; children: React.ReactNode }) {
  return (
    <div className={s.stage}>
      <Scene />
      <div className={s.side} aria-hidden="true">
        <img key={POSE[mood]} className={s.lac} data-mood={mood} src={`/lac/${POSE[mood]}.webp`} alt="" width={640} height={700} />
      </div>
      <div className={s.main}>
        <div className={s.card}>{children}</div>
      </div>
    </div>
  );
}
