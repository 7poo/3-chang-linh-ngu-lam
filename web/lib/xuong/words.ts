// docs/38 "Mưu": kho từ cho trò xếp nhóm. Người viết mã kiểm từng từ; mô hình chỉ được chọn tên nhóm.
// Không từ nào được nằm ở hai nhóm, không từ nhiều nghĩa gây cãi (cam: quả hay màu; bay: con vật hay dụng cụ).
export const WORD_GROUPS = {
  con_vat: { name: "con vật", words: ["con mèo", "con chó", "con voi", "con hổ", "con gà", "con vịt", "con trâu", "con ngựa", "con khỉ", "con thỏ", "con rùa", "con ếch", "con ong", "con kiến", "cá heo", "con gấu", "con hươu", "con sóc"] },
  trai_cay: { name: "trái cây", words: ["quả xoài", "quả chuối", "quả táo", "quả nho", "quả ổi", "quả mít", "quả dứa", "quả na", "quả vải", "quả nhãn", "quả lê", "quả đào", "quả bưởi", "quả mận", "dưa hấu", "đu đủ"] },
  do_hoc_tap: { name: "đồ dùng học tập", words: ["bút chì", "bút mực", "thước kẻ", "cục tẩy", "quyển vở", "quyển sách", "cặp sách", "hộp bút", "com pa", "bảng con", "viên phấn", "màu sáp", "gọt bút chì"] },
  phuong_tien: { name: "xe cộ, tàu thuyền", words: ["xe đạp", "xe máy", "ô tô", "xe buýt", "tàu hỏa", "máy bay", "thuyền buồm", "xe tải", "xe cứu hỏa", "tàu thủy", "trực thăng", "xích lô", "tên lửa"] },
  nghe_nghiep: { name: "nghề nghiệp", words: ["bác sĩ", "giáo viên", "nông dân", "công nhân", "lính cứu hỏa", "đầu bếp", "phi công", "ca sĩ", "họa sĩ", "thợ may", "kỹ sư", "y tá", "ngư dân", "thợ mộc"] },
  do_bep: { name: "đồ trong bếp", words: ["cái nồi", "cái chảo", "cái thìa", "đôi đũa", "cái bát", "cái đĩa", "cái thớt", "bếp ga", "ấm nước", "cái muôi", "cái rổ", "cái chén"] },
  co_the: { name: "bộ phận cơ thể", words: ["bàn tay", "bàn chân", "cái mũi", "đôi mắt", "cái tai", "cái miệng", "đầu gối", "khuỷu tay", "cái cổ", "bờ vai", "cái lưng", "cái bụng"] },
  thoi_tiet: { name: "chuyện thời tiết", words: ["mưa rào", "nắng gắt", "gió mùa", "sương mù", "sấm sét", "cầu vồng", "bão lớn", "tuyết rơi", "mưa phùn", "mây đen"] },
} as const;
export type WordGroup = keyof typeof WORD_GROUPS;
export const isWordGroup = (v: unknown): v is WordGroup => typeof v === "string" && Object.hasOwn(WORD_GROUPS, v);
