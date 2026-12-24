// Hợp đồng DTO "đề này có chấm được không" (docs/26, FIX-00 mục 1). CHỈ có kiểu, không có giá trị chạy và không import gì.
// An toàn cho mã client: tuyệt đối KHÔNG có phép tính đúng, biểu thức đúng hay kết quả. Máy chủ điền, giao diện chỉ đọc.

/** Lý do chưa chấm được. `two_step_pending` dành cho đề 2 bước / chia có dư (hoãn sang chặng sau, docs/26 mục 2.3). */
export type AskAgainReason =
  | "missing_number" | "out_of_range" | "needs_figure" | "unit_unsupported"
  | "not_recognized" | "ambiguous" | "not_exact" | "invalid" | "two_step_pending";

/** Một bước giao diện phải hỏi: `op` = chọn phép tính, `integer` = nhập số nguyên. */
export type ProblemStepSpec = { key: "plan" | "calc"; label: string; input: "op" | "integer" };

export type ProblemGradingView =
  | { gradable: true; scope: "bank" | "parsed"; level: 0 | 1; topic: string; knowledge: string; steps: ProblemStepSpec[] }
  | { gradable: false; reason: AskAgainReason; message: string };
