// Logic thuần phía trình duyệt của trang Hỏi bài: lựa chọn phép tính; so khớp đề mẫu chỉ còn cho bản demo (chế độ máy chủ dùng `grading` của máy chủ). KHÔNG có đáp án, phép tính đúng hay gợi ý theo bài:
// chấm, gợi ý và cách làm do máy chủ trả (server/learning/lesson.ts) sau khi kiểm bước hoặc ghi sự kiện xin xem.
import { bank, photos, type PublicItem } from "../../../lib/bank-public.ts";

/** N-05: chỉ đề lấy từ kho (có trong ngân hàng bài) mới gửi mã bài để máy chủ tính vào mẫu chuẩn. Gõ tay/ảnh không gửi. */
export const bankIdOf = (item: PublicItem, source: "bank" | "photo" | "text"): string | undefined =>
  source === "bank" && bank.some((b) => b.id === item.id) ? item.id : undefined;

const normalize = (s: string) => s.normalize("NFC").trim().replace(/\s+/g, " ").toLocaleLowerCase("vi");

/** Chỉ nhận đề trùng một đề đã kiểm. Không khớp thì không đoán. */
export const matchItem = (text: string) => [...photos, ...bank].find((q) => normalize(q.question) === normalize(text));

export const ops = [["+", "Cộng"], ["−", "Trừ"], ["×", "Nhân"], [":", "Chia"]] as const;
