// docs/34 mục 4: đoán HÌNH của một việc theo tên, để "Quét nhà" có cây chổi chứ không phải quyển vở. Chỉ để vẽ:
// không ghi vào dữ liệu, không đổi loại việc, không dùng cho quyền hay nhắc "Làm cùng người lớn".
import { CATEGORY_INFO, categoryOf, type TaskCategory } from "./task-catalog.ts";
import { wordsOf } from "./task-templates.ts";

type Rule = [art: string, scene: TaskCategory, words: string];
/** Lấy luật ĐẦU TIÊN có cụm khớp nguyên từ. Cụm dài, rõ nghĩa đứng trước. */
const RULES: Rule[] = [
  ["bag", "cap", "soạn cặp,chuẩn bị cặp,xếp cặp,cặp sách,đồ đi học,đồ đi chơi,đồ thể dục"],
  ["toothbrush", "ca_nhan", "đánh răng,rửa tay,rửa mặt,tắm,gội đầu"],
  ["bottle", "ca_nhan", "uống nước"],
  ["clock", "ca_nhan", "đi ngủ,dậy sớm,buổi sáng"],
  ["shirt", "viec_nha", "gấp quần áo,quần áo,gấp chăn,gấp chăn màn,phơi đồ,cất đồ"],
  ["shoe", "viec_nha", "xếp giày,giày dép"],
  ["leaf", "viec_nha", "tưới cây,chăm cây,nhổ cỏ,tưới rau"],
  ["pot", "viec_nha", "nấu,nhặt rau,dọn cơm,rửa bát,rửa chén,dọn mâm,bày mâm"],
  ["broom", "viec_nha", "quét,lau,dọn,đổ rác,hút bụi,gọn gàng"],
  ["math-blocks", "hoc", "toán,bảng nhân,bảng chia,phép cộng,phép trừ,phép nhân,phép chia,tính nhẩm"],
  ["globe", "hoc", "tiếng anh,địa lí,địa lý"],
  ["flask", "hoc", "khoa học,thí nghiệm"],
  ["pencil", "hoc", "tập viết,luyện chữ,chính tả,tập làm văn,viết bài,viết đoạn"],
  ["book", "doc", "đọc"],
  ["blocks", "sang_tao", "lego,xếp hình,lắp ghép"],
  ["music", "sang_tao", "đàn,hát,nhạc,múa"],
  ["palette", "sang_tao", "vẽ,tô màu,làm thiệp,thủ công,cắt dán,nặn"],
  ["ball", "van_dong", "thể dục,tập thể dục,đá bóng,nhảy dây,chạy bộ,cầu lông,vận động"],
  ["envelope", "gia_dinh", "viết thư"],
  ["family", "gia_dinh", "ông bà,ba mẹ,bố mẹ,gia đình,em bé"],
];
const PHRASES = RULES.map(([art, scene, words]) => ({ art, scene, keys: words.split(",").map((w) => wordsOf(w)) }));
const has = (typed: string[], key: string[]) => typed.some((_, i) => key.every((k, j) => typed[i + j] === k));

type Named = { title?: string; kind: "hoc" | "cap"; category?: TaskCategory | null };
function guess(t: Named): { art: string; scene: TaskCategory } | null {
  const typed = wordsOf(t.title ?? "");
  // Đã có loại do người chọn thì chỉ nhận hình cùng loại ("Đọc bảng nhân" loại Đọc sách vẫn là quyển sách).
  return PHRASES.find((r) => (!t.category || r.scene === t.category) && r.keys.some((k) => has(typed, k))) ?? null;
}
/** Tên tệp hình trong public/illustrations (không đuôi). */
export const taskArt = (t: Named): string => guess(t)?.art ?? CATEGORY_INFO[categoryOf(t)].art;
/** Cảnh để làm việc này: theo loại đã chọn; việc chưa có loại thì đoán từ tên. */
export const taskScene = (t: Named): TaskCategory => t.category ?? guess(t)?.scene ?? categoryOf(t);
