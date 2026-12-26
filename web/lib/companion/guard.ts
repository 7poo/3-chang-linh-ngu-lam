// docs/33 mục 5: cổng vào. Chạy ở trình duyệt TRƯỚC khi câu của bé đi tiếp, và chạy lại ở máy chủ trước khi lưu hoặc gửi AI.
// Danh sách từ: có thể sót và báo thừa. Không chẩn đoán, không tự báo cho ai; chỉ mở màn "Tìm người lớn" soạn sẵn.
import { isDanger } from "./danger.ts";

export type GuardResult = "ok" | "danger" | "private";

const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase().replace(/[^a-z0-9@.+]+/g, " ").replace(/\s+/g, " ").trim();

// Phép trừ hai số ("8206 - 3068 = ?") trông giống số điện thoại viết có gạch: đúng một dấu trừ, mỗi số tối đa 6 chữ số, không bắt đầu bằng 0.
const OPERAND = String.raw`[1-9]\d{0,2}(?:[ .]\d{3})|[1-9]\d{0,5}`;
const SUBTRACTION = new RegExp(String.raw`(?<![\d+\-–−]|\d[ .]|[-–−] )(${OPERAND}) ?[-–−] ?(${OPERAND})(?![ .]?\d)(?! ?[-–−] ?\d)`, "g");
/** Có lời gọi điện thì dãy số nào cũng coi là số điện thoại. */
const CALLING = /\b(goi (cho|dien|so|toi|vao)|sdt|so dien thoai|so may|zalo|lien he|nhan tin|hotline|so cua (con|me|ba|bo|to|minh|nha))\b/;

/** Thay riêng các phép trừ trong câu, để bước che số điện thoại không đụng vào chúng. */
export function keepSums(text: string, mark: (sum: string) => string): string {
  if (CALLING.test(plain(text))) return text;
  // "84912 - 345678" là số có mã nước viết tách, không phải phép tính.
  return text.replace(SUBTRACTION, (all, a: string, b: string) => (a.startsWith("84") && (a + b).replace(/\D/g, "").length >= 11 ? all : mark(all)));
}

export function guardInput(text: string): GuardResult {
  // Câu nguy hiểm xét trước, trên bản bỏ hết dấu câu (lib/companion/danger.ts). Email, điện thoại mới cần giữ . @ +.
  if (isDanger(text)) return "danger";
  const p = plain(text);
  if (/\d(?:[ .\-]{0,2}\d){7,}/.test(plain(keepSums(text, () => " tinh "))) || /[a-z0-9._%+-]+@[a-z0-9.-]+/.test(p)) return "private";
  if (/\b(nha (con|to|em) o (so|duong|ngo|ngach|hem)|dia chi nha|truong (con|to|em) (o|ten)|mat khau|ma pin)\b/.test(p)) return "private";
  return "ok";
}
export const PRIVATE_LINE = "Số điện thoại, địa chỉ hay mật khẩu thì con đừng ghi ở đây nhé. Con thử câu khác nha.";
