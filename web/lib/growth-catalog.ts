// docs/28: danh mục dùng chung cho "Hành trình lớn lên". Thuần, không React, không import server.
export const ASPECTS = ["hoc_tap", "tam_tu", "ki_nang", "so_thich", "quan_he", "suc_khoe"] as const;
export type Aspect = (typeof ASPECTS)[number];
export type Shape = "square" | "heart" | "triangle" | "star" | "circle" | "diamond";
export type AspectInfo = { id: Aspect; label: string; color: string; soft: string; shape: Shape; art: string; starter: string };
/** color đủ tương phản trên nền trắng; shape để không phân biệt chỉ bằng màu; art = tên tệp public/illustrations; starter: câu gợi chuyện khi mảng trống. */
export const ASPECT_INFO: Record<Aspect, AspectInfo> = {
  hoc_tap: { id: "hoc_tap", label: "Học tập", color: "#1c4f8b", soft: "#e5eefa", shape: "square", art: "book", starter: "Ở lớp hôm nay có gì làm con tò mò?" },
  tam_tu: { id: "tam_tu", label: "Tâm tư", color: "#6b3fa0", soft: "#efe7f8", shape: "heart", art: "envelope", starter: "Dạo này có chuyện gì con muốn kể không?" },
  ki_nang: { id: "ki_nang", label: "Kĩ năng", color: "#17663a", soft: "#e2f3e8", shape: "triangle", art: "sprout", starter: "Việc nào con muốn tự làm thử?" },
  so_thich: { id: "so_thich", label: "Sở thích", color: "#a3470f", soft: "#fdeadb", shape: "star", art: "palette", starter: "Lúc rảnh con thích làm gì nhất?" },
  quan_he: { id: "quan_he", label: "Bạn bè và gia đình", color: "#a11b4f", soft: "#fbe4ee", shape: "circle", art: "family", starter: "Hôm nay con chơi cùng ai, chơi gì?" },
  suc_khoe: { id: "suc_khoe", label: "Sức khỏe", color: "#0b6470", soft: "#def1f3", shape: "diamond", art: "ball", starter: "Dạo này con ngủ có ngon không?" },
};
export const EMPTY_ASPECT = "Chưa có ai kể";
export const isAspect = (v: unknown): v is Aspect => typeof v === "string" && (ASPECTS as readonly string[]).includes(v);

export type Topic = { id: string; label: string; art: string };
const t = (id: string, label: string, art: string): Topic => ({ id, label, art });
export const SUBJECTS: Topic[] = [
  t("toan", "Toán", "math-blocks"), t("tieng_viet", "Tiếng Việt", "book"), t("tieng_anh", "Tiếng Anh", "chat"), t("khoa_hoc", "Khoa học", "flask"),
  t("lich_su_dia_li", "Lịch sử và Địa lí", "globe"), t("tin_hoc", "Tin học", "computer"), t("nghe_thuat", "Nghệ thuật", "palette"), t("the_chat", "Thể chất", "ball"), t("mon_khac", "Môn khác", "notebook"),
];
export const TOPICS: Record<Aspect, Topic[]> = {
  hoc_tap: SUBJECTS,
  tam_tu: [],
  ki_nang: [t("tu_lap", "Tự lập", "bag"), t("giao_tiep", "Giao tiếp", "chat"), t("hop_tac", "Hợp tác", "family"), t("giai_quyet", "Giải quyết vấn đề", "bulb"), t("van_dong", "Vận động", "ball")],
  so_thich: [t("ve", "Vẽ", "palette"), t("bong_da", "Bóng đá", "ball"), t("doc_sach", "Đọc sách", "book"), t("am_nhac", "Âm nhạc", "music"), t("lap_rap", "Lắp ráp", "blocks"),
    t("thien_nhien", "Thiên nhiên", "leaf"), t("nau_an", "Nấu ăn", "pot"), t("kham_pha", "Khám phá", "globe"), t("so_thich_khac", "Sở thích khác", "star")],
  quan_he: [t("ban_than", "Bạn thân", "family"), t("lam_cung", "Làm cùng nhau", "blocks"), t("lam_lanh", "Xích mích và làm lành", "chat"), t("giup_do", "Giúp người khác", "raised-hand"), t("gia_dinh", "Với gia đình", "family")],
  suc_khoe: [t("ngu", "Ngủ nghỉ", "clock"), t("van_dong", "Vận động", "ball"), t("an_uong", "Ăn uống", "leaf"), t("cham_soc", "Tự chăm sóc", "toothbrush")],
};
export const topicOf = (aspect: Aspect, id: string | null | undefined): Topic | null => (id ? TOPICS[aspect].find((x) => x.id === id) ?? null : null);
export const isTopic = (aspect: Aspect, id: unknown): boolean => typeof id === "string" && TOPICS[aspect].some((x) => x.id === id);
export const isSubject = (v: unknown): v is string => typeof v === "string" && SUBJECTS.some((x) => x.id === v);

export const MOODS = ["vui", "hao_hung", "binh_thuong", "met", "buon", "lo"] as const;
export type Mood = (typeof MOODS)[number];
export const MOOD_LABEL: Record<Mood, string> = { vui: "Vui", hao_hung: "Hào hứng", binh_thuong: "Bình thường", met: "Mệt", buon: "Buồn", lo: "Lo" };
export const isMood = (v: unknown): v is Mood => typeof v === "string" && (MOODS as readonly string[]).includes(v);
export const moodArt = (m: Mood) => `/illustrations/mood-${m}.svg`;

export const MARKERS = ["thuong", "cot_moc", "con_kho"] as const;
export type Marker = (typeof MARKERS)[number];
export const MARKER_LABEL: Record<Marker, string> = { thuong: "Bình thường", cot_moc: "Cột mốc", con_kho: "Còn đang khó" };
export const VISIBILITIES = ["parents", "shared"] as const;
export type Visibility = (typeof VISIBILITIES)[number];
export const VISIBILITY_LABEL: Record<Visibility, string> = { parents: "Chỉ ba mẹ", shared: "Con cùng xem" };

/** docs/30 3.3: ba mẹ đáp lại điều con kể bằng một lời có sẵn. */
export const PARENT_REPLIES = ["thuong", "cam_on", "tu_hao", "noi_chuyen"] as const;
export type ParentReply = (typeof PARENT_REPLIES)[number];
export const REPLY_LABEL: Record<ParentReply, string> = { thuong: "Ba mẹ thương con", cam_on: "Cảm ơn con đã kể", tu_hao: "Ba mẹ vui cùng con", noi_chuyen: "Tối nay mình nói chuyện nhé" };
export const isParentReply = (v: unknown): v is ParentReply => typeof v === "string" && (PARENT_REPLIES as readonly string[]).includes(v);

export const ENTRY_KINDS = ["moment", "mood", "reflection"] as const;
export type EntryKind = (typeof ENTRY_KINDS)[number];
export const TEXT_MAX = 280;
/** Câu gợi ý của ô ghi ba mẹ: kể điều đã thấy. */
export const NOTE_PROMPT = "Con đã làm gì?";
export const NOTE_EXAMPLE = "Ví dụ: Con thử buộc dây giày bốn lần rồi được.";
export const SEEN_BY_PARENTS = "Ba mẹ sẽ đọc được";
export const REFLECT_QUESTIONS = [
  { key: "happy", label: "Tháng này con vui vì điều gì?" },
  { key: "hard", label: "Điều gì còn khó?" },
  { key: "try", label: "Tháng tới con muốn thử gì?" },
] as const;

/** Mục thông tin tĩnh trong ⓘ (docs/28 mục 4b.8). Không bao giờ hiện theo dữ liệu của con. */
export const HELP_INFO = [
  "Nếu con buồn, lo, ngủ kém hoặc né tránh kéo dài và ảnh hưởng sinh hoạt, ba mẹ nên gặp giáo viên, tư vấn tâm lý học đường hoặc bác sĩ.",
  "Tổng đài quốc gia bảo vệ trẻ em: 111.",
];
/** Lời hiện ngay khi câu con viết có từ khóa nguy hiểm; kèm nút "Tìm người lớn" (/gioi-thieu/nguoi-lon). */
export const SAFETY_LINE = "Chuyện này quan trọng đó. Con kể ngay với một người lớn con tin nhé. Con cũng có thể gọi 111.";
const DANGER = ["bị đánh", "đánh con", "đánh đập", "muốn biến mất", "muốn chết", "không muốn sống", "tự làm đau", "tự đánh mình", "cắt tay", "bị bắt nạt", "sờ vào người", "đụng vào người", "sợ về nhà", "muốn bỏ nhà"];
const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
/** Danh sách từ khóa: có thể sót và báo thừa, không thay người lớn, không chẩn đoán. Trẻ hay gõ không dấu nên câu không dấu được so với bản bỏ dấu. */
export function hasDangerWords(text: string): boolean {
  const s = text.normalize("NFC").toLocaleLowerCase("vi").replace(/\s+/g, " ");
  if (DANGER.some((w) => s.includes(w))) return true;
  return s === plain(s) && DANGER.some((w) => s.includes(plain(w)));
}
