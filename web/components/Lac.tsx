// Linh vật Lạc. Ảnh chỉ để trang trí: mọi trạng thái phải có chữ đi kèm.
export type LacPose = "avatar" | "welcome" | "hint" | "success";
export function Lac({ pose = "welcome", size = 160, className = "" }: { pose?: LacPose; size?: number; className?: string }) {
  return <img src={`/lac/${pose}.webp`} alt="" className={`lac ${className}`} style={{ width: size }} />;
}
/** Lạc kèm bong bóng lời thoại. */
export function LacSays({ pose = "hint", children, size = 112 }: { pose?: LacPose; children: React.ReactNode; size?: number }) {
  return (
    <div className="says">
      <Lac pose={pose} size={size} />
      <div className="bubble" role="status">{children}</div>
    </div>
  );
}
