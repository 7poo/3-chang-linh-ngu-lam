/** Nhà giả ghi "[DEMO]" trong tên (server). Màn của ba mẹ không hiện chữ đó: thay bằng nhãn "Dữ liệu mẫu" ở đầu trang. */
export const plainName = (name: string): string => name.replace(/^\s*\[DEMO\]\s*/i, "");
/** Nhà giả: máy chủ cho biết trong danh sách con (is_demo). */
export const isSample = (kid: { isDemo?: boolean }): boolean => !!kid.isDemo;
