// Đồ chung của bộ hình tay vẽ: mực viền và khung SVG có nhãn đọc màn hình khi cần.
export const INK = "#33170d";

/** `title`: hình mang thông tin thì truyền nhãn; bỏ trống thì là trang trí (aria-hidden). */
export type ArtProps = { size?: number; title?: string; className?: string };

export function Art({ size = 56, title, className, box = "0 0 64 64", children, ...data }: ArtProps & { box?: string; children: React.ReactNode } & Record<`data-${string}`, string | number | undefined>) {
  return (
    <svg width={size} height={size} viewBox={box} className={className} style={{ flex: "none", maxWidth: "100%" }} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true} {...data}>
      {children}
    </svg>
  );
}
