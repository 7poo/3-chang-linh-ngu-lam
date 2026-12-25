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
  | { gradable: false; reason: AskAgainReason; message: string; split?: TwoStepSplit };

/**
 * Bài hai bước tách thành hai bài một bước (docs/34 mục 6.6). Chỉ có khi reason = two_step_pending và đề thuộc bốn dạng máy đọc được.
 * KHÔNG chứa phép tính hay kết quả nào: `then` có chỗ trống {x}, giao diện điền bằng số bé vừa tính ĐÚNG ở bài thứ nhất.
 */
export type TwoStepSplit = {
  /** Hai lối của "Cần tìm gì trước?", thứ tự ổn định theo đề. */
  options: [string, string];
  /** Lối nên tìm trước (0 hoặc 1). Chỉ là thứ tự làm, không phải đáp án. */
  first: 0 | 1;
  /** Đề bài thứ nhất, máy chủ chấm được. */
  start: string;
  /** Đề bài thứ hai, `{x}` là số vừa tìm. */
  then: string;
};
