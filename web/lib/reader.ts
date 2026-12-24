// Điểm nối cho Reader (đọc đề từ ảnh) do người B/C làm. Chưa có Reader thật thì màn Hỏi bài KHÔNG để "Chụp bài" làm nút chính:
// Gõ đề/Đề mẫu là lối chắc chắn chạy. Khi Reader gọi acceptExtraction() thật, build với NEXT_PUBLIC_LAC_READER=1 để trả lại Chụp bài làm nút chính.
// Bản demo (không máy chủ) có luồng đọc giả lập nên coi như sẵn sàng.
export const readerReady = (mode: "api" | "demo"): boolean => mode === "demo" || process.env.NEXT_PUBLIC_LAC_READER === "1";
