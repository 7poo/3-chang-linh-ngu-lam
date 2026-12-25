// docs/34 mục 5: hợp đồng "Căn phòng của tớ". Thuần, không React, không import server. Danh sách đóng: ngoài các mã này máy chủ từ chối.
// Mọi lựa chọn mở sẵn từ đầu: không giá, không khóa, không đếm.
export const WALLS = ["kem", "troi", "la", "hong", "dem"] as const;
/** Cảnh ngoài cửa sổ: tên tệp trong public/companion/scenes. */
export const VIEWS = ["vuon", "bai-bien", "rung", "lang-may", "troi-sao", "bien-dem"] as const;
export const RUGS = ["do", "bien", "co", "sao"] as const;
/** Đồ Lạc mặc; null là không mặc gì thêm. */
export const WEARS = ["khan", "mu", "kinh", "no"] as const;
export type Wall = (typeof WALLS)[number];
export type RoomView = (typeof VIEWS)[number];
export type Rug = (typeof RUGS)[number];
export type Wear = (typeof WEARS)[number];

/** Chín chỗ đặt: ba khung tường, bốn chỗ kệ, hai chỗ sàn. Đồ nào cũng đặt được ở mọi chỗ. */
export const SPOTS = ["tuong-1", "tuong-2", "tuong-3", "ke-1", "ke-2", "ke-3", "ke-4", "san-1", "san-2"] as const;
export type Spot = (typeof SPOTS)[number];
/** Đồ chơi có sẵn: tên hình trong public/companion/props hoặc public/illustrations (propSrc trong arts.ts). */
export const TOYS = ["khung-long", "meo-mun", "rai-ca", "bach-tuoc", "den-long", "cai-dieu", "bong-bong", "banh-may", "ruong", "ban-do", "ball", "blocks", "music", "globe"] as const;
export type Toy = (typeof TOYS)[number];

/** "do:khung-long" · "tranh:<id>" · "viec:<taskId>" · "truyen:<scriptId>" · "thu:<entryId>" */
export type Ref = `${"do" | "tranh" | "viec" | "truyen" | "thu"}:${string}`;
export type RoomState = { wall: Wall; view: RoomView; rug: Rug; wear: Wear | null; spots: Partial<Record<Spot, Ref>> };
export const EMPTY_ROOM: RoomState = { wall: "kem", view: "vuon", rug: "do", wear: null, spots: { "ke-3": "do:khung-long" } };

/** Nét vẽ, không phải ảnh. c: màu 0–7; w: cỡ bút 0–2; p: [x, y, x, y...] số nguyên, x 0–1000, y 0–750. */
export type Stroke = { c: number; w: number; p: number[] };
export type Drawing = { id: string; day: string; strokes: Stroke[] };
export const DRAW_W = 1000, DRAW_H = 750;
export const DRAW_COLORS = ["#253653", "#e8392b", "#ff8748", "#ffc53d", "#3fa66b", "#3a78c2", "#8a63d2", "#8a5a33"] as const;
export const DRAW_WIDTHS = [8, 18, 40] as const;
export const MAX_DRAWINGS = 12, MAX_STROKES = 300, MAX_POINTS = 6000;

/** Một món đã tra ra. Món không còn (việc bị xóa, truyện bị quên) thì không có trong bảng và chỗ đó coi như trống. */
export type Thing = { ref: Ref; kind: "do" | "tranh" | "viec" | "truyen" | "thu"; art: string; title: string; day: string | null; strokes?: Stroke[] };
export type RoomBundle = { remember: boolean; room: RoomState; drawings: Drawing[]; things: Partial<Record<Ref, Thing>> };

/*
  GET    /api/companion/room                    → RoomBundle   phiên con; chưa có quyền companion: remember false, EMPTY_ROOM, danh sách rỗng
  PUT    /api/companion/room      { room }      → { ok }       cần companion; ref phải là món CÓ THẬT của chính bé này
  POST   /api/companion/drawings  { strokes }   → { drawing }  cần companion; quá MAX_DRAWINGS thì 409 too_many_drawings
  DELETE /api/companion/drawings?id=ID          → { ok }       xóa tranh và gỡ khỏi phòng
*/
/** useRoom(mode, enabled) trong lib/companion/room-client.ts. Chưa có quyền hoặc bản demo thì giữ trong tab. */
export type RoomApi = {
  data: RoomBundle | null;
  failed: boolean;
  saveError: boolean;
  reload(): Promise<void>;
  /** Hiện ngay, ghi sau (gộp các lần đổi liền nhau). */
  save(room: RoomState): void;
  /** Trả id tranh mới, hoặc null khi đầy hay hỏng. */
  addDrawing(strokes: Stroke[]): Promise<string | null>;
  dropDrawing(id: string): Promise<boolean>;
};
