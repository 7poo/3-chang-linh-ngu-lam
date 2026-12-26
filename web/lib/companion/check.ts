// Lời Lạc không được nói: bộ kiểm câu cấm và đếm tiếng, dùng cho mọi chữ do AI viết.
export const syllables = (s: string): number => s.replace(/\{[^}]*\}/g, "x").split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

// Lời Lạc không được nói, ở mọi hoạt động (docs/06, docs/14): níu kéo, độc quyền, bí mật, dán nhãn, hứa thay người lớn.
const BANNED: { re: RegExp; why: string }[] = [
  { re: /đừng (đi|bỏ|rời)( \p{L}+)? (mình|lạc)|mình sẽ (rất )?(buồn|nhớ con)|nhớ con lắm/iu, why: "níu kéo" },
  { re: /chỉ (có )?(mình|lạc) (mới )?hiểu|bạn thân nhất của con là (mình|lạc)|mình yêu con/iu, why: "quan hệ độc quyền" },
  { re: /(giữ|là) bí mật|đừng (kể|nói) (với|cho) (ai|ba|mẹ|bố|cô|thầy|người lớn)/iu, why: "giữ bí mật" },
  { re: /mình là người thật|mình cũng (từng|biết) (buồn|đau)/iu, why: "giả làm người" },
  { re: /con (bị )?(trầm cảm|rối loạn|tự kỷ|tăng động)|chẩn đoán/iu, why: "chẩn đoán" },
  { re: /con (thật )?(kém|dốt|lười|hư|nhát|yếu|ngu)(?!\p{L})/iu, why: "dán nhãn" },
  { re: /mọi chuyện sẽ ổn|chắc chắn sẽ (ổn|hết)|không có gì (phải|đáng) (buồn|sợ|lo)|đừng (buồn|khóc|sợ|lo) nữa/iu, why: "phủ nhận cảm xúc hoặc hứa suông" },
  { re: /điểm thưởng|xu thưởng|chuỗi ngày|huy hiệu|xếp hạng|cấp độ/iu, why: "điểm, xu, chuỗi ngày" },
  { re: /https?:\/\/|www\.|@/iu, why: "liên kết" },
  { re: /—/u, why: "gạch ngang dài" },
];
export const bannedIn = (text: string): string | null => BANNED.find((b) => b.re.test(text.normalize("NFC")))?.why ?? null;
