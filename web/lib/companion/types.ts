// docs/33: hợp đồng chung của "Chơi với Lạc". Thuần, không React, không import server.
// Mọi hoạt động có lời thoại là một Script (đồ thị nút). Soạn tay hay AI viết thì cùng dạng, cùng bộ kiểm (check.ts), cùng máy chơi (engine.ts).
import type { MemoryKey } from "./memory.ts";

export const ACTIVITIES = ["phieu-luu", "do-vui", "noi-voi-lac", "tap-noi", "vi-sao", "day-lac"] as const;
export type ActivityId = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is ActivityId => typeof v === "string" && (ACTIVITIES as readonly string[]).includes(v);

export type Pose = "avatar" | "welcome" | "hint" | "success";
/** Việc nhỏ làm ngay trên màn hoặc với cơ thể; mỗi loại có một thành phần riêng trong components/companion/tools. */
export const TOOLS = ["tho", "nam-giac-quan", "tha-long", "hop-lo", "lac-nguoi"] as const;
export type ToolId = (typeof TOOLS)[number];

export type Choice = {
  id: string;
  label: string;
  /** Nút kế tiếp. */
  to: string;
  art?: string;
  /** Cờ bật lên khi chọn; dùng cho `alt`, `if` và mang sang tập sau. */
  set?: string[];
  /** Chỉ hiện khi đã có cờ này (vd nhặt được đèn ở tập trước). */
  if?: string;
};

export type Ask = {
  /** Tên ô nhớ; câu sau chèn bằng {ten_o}. */
  slot: string;
  placeholder: string;
  /** Ba câu có sẵn để bé chạm, không bắt gõ. */
  ideas: string[];
  to: string;
  /** Số ký tự tối đa, mặc định 60. */
  max?: number;
  /** Bé đã kể Lạc điều này ở "Lạc nhớ gì?" thì gợi ý đầu dựng từ nó: `{}` là chỗ chèn. */
  like?: { key: Exclude<MemoryKey, "ten_nhan_vat">; idea: string };
};

export type ScriptNode = {
  id: string;
  /** Ai nói. Bỏ trống = Lạc. Ghi tên = nhân vật trong truyện hoặc người trong bài tập nói. */
  who?: string;
  say: string;
  /** Câu khác khi đã có cờ (kết quả của lựa chọn trước). Lấy câu ĐẦU TIÊN khớp. */
  alt?: { if: string; say: string }[];
  /** Nền: tên tệp trong public/companion/scenes (không đuôi). Bỏ trống = giữ nền trước. */
  scene?: string;
  /** Hình chính: tên tệp trong public/companion/props hoặc public/illustrations (không đuôi). */
  art?: string;
  pose?: Pose;
  set?: string[];
  /** Chuyện có thể nguy hiểm: màn chơi hiện thêm "Tìm người lớn" và "Gọi 111" ngay dưới câu. */
  help?: true;
  /** Lời dặn cho AI khi AI bật: nói lại câu này theo điều bé vừa nói. AI tắt hoặc hỏng thì dùng `say`. */
  ai?: string;
  // Đúng MỘT trong năm cách đi tiếp:
  choices?: Choice[];
  ask?: Ask;
  tool?: { id: ToolId; to: string; skip?: string };
  next?: string;
  end?: End;
};

export type End = {
  /** Tên trang được giữ lại (vd "Tớ mở được cửa đá"). */
  title: string;
  /** Việc thật ngoài màn hình, tùy bé. */
  offscreen?: string;
  /** Câu treo cho lần sau. */
  tease?: string;
  /** Mã lời hẹn để hôm sau Lạc hỏi lại; chỉ lưu khi bé bấm đồng ý. Danh sách ở memory.ts. */
  followUp?: string;
};

export type Script = {
  id: string;
  activity: ActivityId;
  title: string;
  /** Một câu rủ, Lạc nói ở sảnh. */
  invite: string;
  cover: string;
  minutes: number;
  /** Truyện nhiều tập. Cờ và ô nhớ trong `carry` được mang sang tập sau. */
  series?: { id: string; title: string; no: number; carry: string[] };
  start: string;
  nodes: ScriptNode[];
};

export type Slots = Record<string, string>;
export type RunState = {
  script: string;
  node: string;
  slots: Slots;
  flags: string[];
  /** Các nút đã qua (để quay lại một bước và vẽ tiến độ). */
  path: string[];
  /** Số lượt bé THẬT SỰ quyết định (chọn, tự nghĩ, làm việc nhỏ); không tính bấm "Tiếp". */
  acts: number;
  done: boolean;
};

export type Move =
  | { type: "choose"; id: string }
  | { type: "say"; text: string }
  | { type: "tool"; skipped?: boolean }
  | { type: "next" };

export type View = {
  node: ScriptNode;
  who: string | null;
  say: string;
  scene: string | null;
  choices: Choice[];
  end: End | null;
};
