// Hình riêng cho từng môn (lib/chores SUBJECTS dùng hình đồ vật) và cho vài bước cần hình rõ hơn kịch bản.
export const SUBJECT_ICON: Record<string, string> = {
  "Toán": "toan", "Tiếng Việt": "tieng-viet", "Tiếng Anh": "tieng-anh", "Khoa học": "khoa-hoc", "Lịch sử và Địa lí": "su-dia", "Tin học": "tin-hoc",
  "Đạo đức": "dao-duc", "Công nghệ": "cong-nghe", "Mỹ thuật": "my-thuat", "Âm nhạc": "am-nhac", "Thể dục": "the-duc",
};
export const SUBJECT_TINT: Record<string, string> = {
  "Toán": "#e6f4ff", "Tiếng Việt": "#fff0c2", "Tiếng Anh": "#ffe6df", "Khoa học": "#e7f6dd", "Mỹ thuật": "#f3e6ff",
};

/** Khóa "kịch bản.màn". Không có thì dùng hình của kịch bản. */
export const STEP_ART: Record<string, string[]> = {
  "gap.gap": ["gap-tay"],
  "gap.chong": ["chong-do"],
  "tuoi.tuoi": ["tuoi-goc"],
  "ban.nhin": ["ban-sach"],
  "ca.rac": ["thuc-an-ca", "ca"],
  "ca.lay": ["nhum-it"],
  "bat.up": ["up-bat"],
  "quet.don": ["cat-do"],
  "ke.xep": ["xep-sach"],
};

/** Lựa chọn trong kịch bản dùng chung một mã hình: đổi theo chữ để con phân biệt được bằng mắt. */
export const OPTION_ART: Record<string, string> = { "Áo": "ao", "Quần": "quan", "Lối đi": "nha", "Góc nhà": "goc-nha", "Truyện": "doc-sach", "Một chuyện xảy ra": "ke-lai", "Một điều mới biết": "nhin-lai", "Một nhân vật": "nguoi-lon" };
