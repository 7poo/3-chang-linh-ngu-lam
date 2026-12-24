// Cờ chế độ được chốt lúc build (mặc định "api") để mã chỉ dành cho bản demo (chấm tại chỗ, có đáp án) bị loại khỏi bundle chế độ máy chủ.
export default { distDir: process.env.LAC_DIST_DIR || ".next", reactStrictMode: true, devIndicators: false, env: { NEXT_PUBLIC_LAC_MODE: process.env.NEXT_PUBLIC_LAC_MODE ?? "api" } };
