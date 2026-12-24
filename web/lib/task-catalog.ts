// Danh mục loại việc nhà giao cho bé (docs/27 mục 4). Thuần, không React, không import server: dùng chung cho máy chủ, giao diện và kiểm thử.
// `category` là lớp MỚI nằm trên `kind` cũ ("hoc" | "cap"). kind vẫn giữ để tương thích dữ liệu và luật 3–7 bước của việc soạn cặp.
export const TASK_CATEGORIES = ["hoc", "doc", "cap", "viec_nha", "ca_nhan", "van_dong", "sang_tao", "gia_dinh", "khac"] as const;
export type TaskCategory = (typeof TASK_CATEGORIES)[number];
export const isTaskCategory = (v: unknown): v is TaskCategory => typeof v === "string" && (TASK_CATEGORIES as readonly string[]).includes(v);

export type CategoryInfo = { id: TaskCategory; label: string; art: string; kind: "hoc" | "cap" };
/** label: tên hiện cho ba mẹ và bé. art: tên tệp trong public/illustrations (không đuôi). Thứ tự cố định, không xếp hạng. */
export const CATEGORY_INFO: Record<TaskCategory, CategoryInfo> = {
  hoc: { id: "hoc", label: "Học bài", art: "notebook", kind: "hoc" },
  doc: { id: "doc", label: "Đọc sách", art: "book", kind: "hoc" },
  cap: { id: "cap", label: "Chuẩn bị cặp", art: "bag", kind: "cap" },
  viec_nha: { id: "viec_nha", label: "Việc nhà", art: "broom", kind: "hoc" },
  ca_nhan: { id: "ca_nhan", label: "Tự chăm sóc", art: "toothbrush", kind: "hoc" },
  van_dong: { id: "van_dong", label: "Vận động", art: "ball", kind: "hoc" },
  sang_tao: { id: "sang_tao", label: "Sáng tạo", art: "palette", kind: "hoc" },
  gia_dinh: { id: "gia_dinh", label: "Cùng gia đình", art: "family", kind: "hoc" },
  khac: { id: "khac", label: "Việc khác", art: "star", kind: "hoc" },
};
/** Việc cũ chưa có category: suy từ kind, không đoán từ tiêu đề. */
export const categoryOf = (t: { kind: "hoc" | "cap"; category?: TaskCategory | null }): TaskCategory => t.category ?? (t.kind === "cap" ? "cap" : "hoc");

export type StepDraft = { label: string; hint: string };
/** Kết quả POST /api/tasks/suggest. source="ai": mô hình soạn. source="template": mẫu soạn sẵn (AI tắt, lỗi hoặc quá hạn). Không bao giờ tự tạo việc. */
export type TaskSuggestion = {
  title: string; category: TaskCategory; steps: StepDraft[];
  /** Việc có dao, bếp, điện, nước nóng, hóa chất, ra đường... : ba mẹ cần ở cạnh. */
  needs_adult: boolean;
  source: "ai" | "template";
};
export const SUGGEST_LIMITS = { textMax: 200, titleMax: 80, stepMin: 3, stepMax: 7, labelMax: 60, hintMax: 120 } as const;
