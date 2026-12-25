// docs/33 mục 6: Lạc được nhớ GÌ. Danh sách đóng: ngoài các khóa này máy chủ từ chối. Không bao giờ nhớ tâm sự.
export const MEMORY_KEYS = ["con_vat", "mau", "mon_an", "tro_choi", "ten_nhan_vat"] as const;
export type MemoryKey = (typeof MEMORY_KEYS)[number];
export const MEMORY_LABEL: Record<MemoryKey, string> = {
  con_vat: "Con vật con thích", mau: "Màu con thích", mon_an: "Món con thích", tro_choi: "Trò con thích", ten_nhan_vat: "Tên nhân vật của con",
};
export const isMemoryKey = (v: unknown): v is MemoryKey => typeof v === "string" && (MEMORY_KEYS as readonly string[]).includes(v);
export const MEMORY_MAX = 40;

/**
 * Lời hẹn hôm sau hỏi lại. Chỉ lưu MÃ (không lưu câu chuyện) và chỉ khi bé bấm "Mai hỏi tớ nhé".
 * `ask` cố ý chung chung để ai cầm máy cũng không đoán ra chuyện riêng.
 */
export const FOLLOW_UPS = {
  lam_lanh: { ask: "Điều con định nói, con nói được chưa?" },
  nho_nguoi_lon: { ask: "Con đã nói với người lớn chưa?" },
  thu_tho: { ask: "Con có thử thở chậm lại không?" },
  lam_thu: { ask: "Con đã làm thử ở nhà chưa?" },
  hoi_nha: { ask: "Con hỏi người nhà rồi, họ kể gì thế?" },
  tap_noi: { ask: "Câu con tập nói, con dùng được chưa?" },
} as const;
export type FollowUp = keyof typeof FOLLOW_UPS;
export const isFollowUp = (v: unknown): v is FollowUp => typeof v === "string" && Object.hasOwn(FOLLOW_UPS, v);
/** Ba câu đáp cho lời hẹn; "Chưa" luôn ổn, không trách. */
export const FOLLOW_UP_REPLIES = [
  { id: "roi", label: "Rồi", say: "Con làm được rồi. Con thấy thế nào thì nhớ kể người nhà nghe nhé." },
  { id: "chua", label: "Chưa", say: "Chưa cũng không sao. Khi nào sẵn sàng thì con thử." },
  { id: "thoi", label: "Thôi, không hỏi nữa", say: "Được. Mình không hỏi nữa." },
] as const;
