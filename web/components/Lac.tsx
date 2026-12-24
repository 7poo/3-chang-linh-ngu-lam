// Linh vật Lạc. Mặc định trang trí (alt rỗng); truyền `alt` khi ảnh mang thông tin.
export type LacPose = "avatar" | "welcome" | "hint" | "success";
export function Lac({ pose = "welcome", size = 160, className = "", alt = "" }: { pose?: LacPose; size?: number; className?: string; alt?: string }) {
  return <img src={`/lac/${pose}.webp`} alt={alt} aria-hidden={alt ? undefined : true} className={`lac ${className}`} style={{ width: size }} />;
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
