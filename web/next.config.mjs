// Cờ chế độ được chốt lúc build (mặc định "api") để mã chỉ dành cho bản demo (chấm tại chỗ, có đáp án) bị loại khỏi bundle chế độ máy chủ.
// docs/38: màn cũ đã bỏ. Đường dẫn đã lưu hay đã ghim vẫn tới được chỗ đúng.
const MOVED = [
  ...["/choi/:path*", "/tien-bo/:path*", "/chuan-bi-cap", "/hoi-bai/:path*", "/viec-hom-nay/:path*", "/gioi-thieu"].map((source) => [source, "/"]),
  ...["/phu-huynh/tien-bo", "/phu-huynh/viec/:path*", "/phu-huynh/xem-truoc", "/phu-huynh/giao-may"].map((source) => [source, "/phu-huynh"]),
  ["/phu-huynh/ho-so/:path*", "/phu-huynh/cai-dat"],
].map(([source, destination]) => ({ source, destination, permanent: false }));

export default { distDir: process.env.LAC_DIST_DIR || ".next", reactStrictMode: true, redirects: async () => MOVED, devIndicators: false, env: { NEXT_PUBLIC_LAC_MODE: process.env.NEXT_PUBLIC_LAC_MODE ?? "api" } };
