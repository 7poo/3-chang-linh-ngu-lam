// Logic thuần phía trình duyệt của trang Hỏi bài: lựa chọn phép tính; so khớp đề mẫu chỉ còn cho bản demo (chế độ máy chủ dùng `grading` của máy chủ). KHÔNG có đáp án, phép tính đúng hay gợi ý theo bài:
// chấm, gợi ý và cách làm do máy chủ trả (server/learning/lesson.ts) sau khi kiểm bước hoặc ghi sự kiện xin xem.
import { bank, photos, type PublicItem } from "../../../../lib/bank-public.ts";
import { hasBlank } from "../../../../lib/lesson.ts";
import { pictureFrom, STORIES, type StoryKind } from "../../../../lib/math-act.ts";
import { hasNumber } from "../../../../lib/text.ts";

/** Lạc đáp ngay trên màn gõ đề khi chữ bé gõ chưa phải một đề (docs/32 6.5); null là vào bài được. Từ nguy hiểm được bắt TRƯỚC, ở trang. */
export function typedReply(raw: string): string | null {
  const s = raw.trim();
  if (!s) return "Con gõ đề vào ô nhé.";
  if (hasNumber(s) && !hasBlank(s)) return null;
  if (s.length <= 3) return "Mình mới nhận được mấy chữ ngắn thôi. Con gõ đề toán có số nhé.";
  if (/^(chào|hello|hi|alo|ê|ơi)(?!\p{L})/iu.test(s)) return "Chào con! Con muốn giải bài toán nào? Gõ đề vào ô nhé.";
  if (/(là ai|người thật|robot|máy tính)/i.test(s)) return "Mình là Lạc, chương trình máy tính giúp con học Toán từng bước.";
  return "Con gõ đề toán có các con số nhé, ví dụ 24 : 4.";
}

/** N-05: chỉ đề lấy từ kho (có trong ngân hàng bài) mới gửi mã bài để máy chủ tính vào mẫu chuẩn. Gõ tay/ảnh không gửi. */
export const bankIdOf = (item: PublicItem, source: "bank" | "photo" | "text"): string | undefined =>
  source === "bank" && bank.some((b) => b.id === item.id) ? item.id : undefined;

const normalize = (s: string) => s.normalize("NFC").trim().replace(/\s+/g, " ").toLocaleLowerCase("vi");

/** Chỉ nhận đề trùng một đề đã kiểm. Không khớp thì không đoán. */
export const matchItem = (text: string) => [...photos, ...bank].find((q) => normalize(q.question) === normalize(text));

export const ops = [["+", "Cộng"], ["−", "Trừ"], ["×", "Nhân"], [":", "Chia"]] as const;

/**
 * docs/34 mục 6: chỉ đề KỂ CHUYỆN có đúng hai số, và ít nhất một kiểu chuyện dựng được hình, mới mời bé diễn.
 * Phép tính trơn ("36 : 6") vào thẳng tính. Chỉ đọc số có trong đề, không biết phép đúng.
 */
export function storyNumbers(text: string): [number, number] | null {
  const n = text.match(/\d+/g);
  if (n?.length !== 2 || !/\p{L}{2,}/u.test(text) || /\d\s*[+−×*:÷/-]\s*\d/.test(text)) return null;
  const [a, b] = [Number(n[0]), Number(n[1])];
  return STORIES.some((k) => pictureFrom(k as StoryKind, a, b)) ? [a, b] : null;
}
