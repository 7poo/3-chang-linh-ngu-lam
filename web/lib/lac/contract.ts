// docs/38: hợp đồng chung giữa máy chủ và giao diện của màn "Lạc" và "Xưởng trò chơi".
// Mọi thứ mô hình viết ra đều đi qua cổng kiểm (lib/xuong/spec.ts, server/lac/*) trước khi thành các kiểu dưới đây.

// ---------- Trò chuyện: POST /api/lac/chat ----------
export type Turn = { who: "con" | "lac"; text: string };
/** `image`: mã ảnh đã qua /api/media (quyền `photo`), không phải dữ liệu ảnh. */
/** docs/40 "Hỏi Lạc": con đang ở việc nào, bước nào. Chỉ là dữ liệu; lượt này không tạo bài, không đánh dấu xong. */
export type Chore = { title: string; step: string };
export type ChatRequestBody = { text: string; history: Turn[]; image?: string; chore?: Chore };
/** Trả NDJSON, mỗi dòng một sự kiện. Luôn kết thúc bằng `done`. */
export type ChatEvent =
  | { t: "say"; text: string }              // một câu TRỌN VẸN đã qua cổng kiểm; giao diện nối thêm và đọc ngay
  | { t: "answer"; text: string }           // đáp số bài tập, giao diện che lại, chạm một cái là hiện
  | { t: "lesson"; id: string; title: string } // bài chào mời, mở bằng GET /api/tutor/{id}; phiên học chỉ được ghi lúc mở
  | { t: "draw"; svg: string; alt: string } // hình Lạc vẽ cho câu này, đã làm sạch
  | { t: "make"; idea: string }             // bé muốn dựng hoặc đổi trò chơi: giao diện chuyển sang xưởng với ý này
  | { t: "chips"; items: string[] }         // tối đa 3 câu bé có thể chạm thay vì gõ
  | { t: "adult" }                          // mở lối "Tìm người lớn"
  | { t: "off"; reason: "no_ai" | "consent" | "quota" | "busy" | "error"; text: string }
  | { t: "done" };

// ---------- Xưởng trò chơi ----------
// Suy nghĩ là cách chơi, không phải câu hỏi chèn vào giữa: bấm bừa thì thua, nghĩ thì thắng (docs/38, mục "Mưu").
// hứng lọc/gom cho vừa · cổng số ("con số lớn lên") · đá trên suối ("bước nhảy") · ghép cặp/xếp thứ tự · vẽ đường đi · tìm thủ phạm.
// Mỗi mưu đi với sân hợp nó (lib/xuong/spec.ts, kindFor): luat/tu → hung; tinh → chay hoặc bat; day → nhay hoặc bat.
export const GAME_KINDS = ["hung", "chay", "nhay", "bat", "duong", "tham_tu", "mat_ma", "can"] as const;
export type GameKind = (typeof GAME_KINDS)[number];
export const TWISTS = ["to_dan", "nho_dan", "nhanh_dan", "trong_luc_nhe", "ban_dem", "rung_lac", "nhan_doi", "nam_cham"] as const;
export type Twist = (typeof TWISTS)[number];

export type Thing = {
  id: string;            // "a".."f"
  name: string;          // 1–24 ký tự
  look: string;          // lời tả để vẽ, tối đa 120 ký tự
  good: boolean;         // chạm vào là được điểm hay là mất tim
  points: number;        // good: 1..5, xấu: 0
  size: number;          // 0.6..1.6
  rate: number;          // 0.2..1, độ hay gặp
};
export type Boss = { name: string; look: string; at: number /* giây xuất hiện, 8..40 */; throws: string /* id của Thing xấu */ };
/** BẮT BUỘC ở mọi trò. Mô hình chỉ chọn loại và mức; số, từ, câu đố, đáp án đều do MÃ sinh và kiểm. */
export type Brain =
  | { t: "luat"; rule: "chia_het" | "boi" | "chan_le" | "lon_hon" | "phan_so" | "tong_bang"; n: number } // chỉ lấy thứ đúng luật
  | { t: "tinh"; op: "cong" | "tru" | "nhan" | "chia"; table?: number; max: number }                      // tính trước: cổng số, ghép cặp
  | { t: "day"; rule: "cong_deu" | "nhan_deu" | "xen_ke" | "tang_dan" }                                    // quy luật ẩn của đá có cá sấu, hoặc xếp thứ tự
  | { t: "tu"; group: string }                                                                             // nhóm từ trong kho đã kiểm (lib/xuong/words.ts)
  | { t: "duong"; size: 4 | 5 | 6; pick: number }                                                          // lập đường đi trước rồi mới chạy (kind "duong")
  | { t: "suy_luan"; suspects: 4 | 6 | 8 }                                                                 // loại trừ theo manh mối (kind "tham_tu")
  | { t: "mat_ma" }                                                                                        // đoán dãy hình qua phản hồi (kind "mat_ma")
  | { t: "can" };                                                                                          // chia nhóm lên cân tìm món khác (kind "can")
/** "Đố lại người nhà": đề bé tự ra. Mã (cleanSpec) kiểm có lời giải rồi mới nhận; có đề riêng thì chơi đúng một bàn. */
export type Custom =
  | { t: "tham_tu"; seed: number; n: 4 | 6 | 8; culprit: number; clues: string[] /* câu manh mối, 2..4, chỉ đúng một bạn khớp */ }
  | { t: "duong"; size: 4 | 5; start: number; exit: number; walls: number[]; items: number[] }
  | { t: "chay"; seed: number; start: number; target: number }
  | { t: "mat_ma"; code: number[] /* 3..4 hình, mỗi số 0..5 */ }
  | { t: "can"; n: 6 | 9; odd: number; heavy: boolean };
export type GameSpec = {
  custom?: Custom;
  v: 1; title: string; kind: GameKind;
  hero: { name: string; look: string };
  things: Thing[];       // 2..5, ít nhất một tốt; kind hung/chay/bat có ít nhất một xấu
  boss?: Boss; brain: Brain; level: 1 | 2 | 3 | 4 | 5; twists: Twist[]; // tối đa 2
  sky: string; ground: string; // #rrggbb
  speed: 1 | 2 | 3 | 4 | 5; lives: 1 | 2 | 3 | 4 | 5; seconds: number; // 20..60
  win: string; lose: string; hello: string; // mỗi câu tối đa 20 tiếng
  more: string[];        // đúng 3 ý đổi trò, bé chạm là đổi luôn
};
/** Khóa: "hero", "boss" hoặc id của Thing. Giá trị: SVG đã làm sạch, viewBox 0 0 200 200. */
export type Sprites = Record<string, string>;
export type SavedGame = { id: string; spec: GameSpec; sprites: Sprites; best: number; plays: number; updatedAt: number };

// POST /api/lac/game   {idea, from?: GameSpec, topic?: string /* điều vừa nói ở màn Lạc, tối đa 120 ký tự */}      -> {spec, fresh?: true /* câu chuyện mới: không giữ gì của trò cũ */} | {off, text}
// POST /api/lac/sprite {look}                        -> {svg} | {off}
// GET  /api/lac/games                                -> {games: SavedGame[]}   (mới nhất trước, tối đa 12)
// PUT  /api/lac/games  {id?, spec, sprites, best}    -> {id, title /* đề của bé được đặt tên "Đề của <bé>" */}
// DELETE /api/lac/games?id=
