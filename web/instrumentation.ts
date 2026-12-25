// Next.js chạy register() một lần khi máy chủ khởi động: bật bộ dọn dữ liệu hết hạn (ảnh, đề, bằng chứng) theo lịch.
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { ensureMaintenance } = await import("./server/maintenance.ts");
  ensureMaintenance();
  (await import("./server/tutor/ai/index.ts")).register(); // AI giảng bài: tự tắt khi chưa có khóa hay đồng ý
  if (process.env.LAC_INSECURE_COOKIES === "1") {
    const bar = "!".repeat(72);
    console.warn(`\n${bar}\n CẢNH BÁO: LAC_INSECURE_COOKIES=1, cookie phiên KHÔNG có Secure.\n Chỉ dùng thử trong mạng nhà với DỮ LIỆU GIẢ. KHÔNG dùng khi triển khai thật (hãy dùng HTTPS).\n${bar}\n`);
  }
}
