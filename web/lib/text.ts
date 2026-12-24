// Xử lý đề do trẻ nhập hoặc đọc từ ảnh. Thuần, không gọi model.

/** Đề có ít nhất một chữ số không? Không có số thì chưa đủ để hướng dẫn. */
export const hasNumber = (text: string) => /\d/.test(text);

/**
 * Tách một khối chữ thành các câu hỏi riêng khi có nhiều câu (mỗi dòng, hoặc nhiều dấu "?").
 * Trả về một phần tử nếu chỉ có một câu. Câu quá ngắn (như "Bài 1.") bị bỏ.
 */
export function splitQuestions(text: string): string[] {
  const parts = text
    .split(/\n+|(?<=\?)\s+/)
    .map((p) => p.replace(/^\s*(\d+[.)]|[-•*])\s+/, "").trim())
    .filter((p) => p.length >= 8);
  return parts.length > 1 ? parts : [text.trim()];
}
