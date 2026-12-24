// R8-02/R9-03: tập mã `detail` cố định theo từng loại sự kiện hỏi bài (mã ngắn, không phải văn bản tự do).
// Dùng chung cho đường GHI (media/service) và đường XÓA (learning/purge + hậu điều kiện của bước `learning`) để hai bên không lệch nhau.
export const DETAIL_CODES: Record<string, readonly string[]> = {
  hint: ["l1", "l2", "l3", "l4"],
  attempt: ["ok", "wrong", "after_solution"],
  solution_viewed: ["l4"],
  stopped: ["child", "done", "left"],
};

/**
 * Mã được GIỮ lại sau khi xóa hồ sơ học tập: chỉ mã điều khiển hướng dẫn (mức gợi ý, lý do dừng). Mã kết quả của lần thử (ok/wrong/after_solution)
 * không bao giờ được giữ; loại sự kiện không có mã nào (started, problem_edited) cũng không giữ gì.
 */
export const KEPT_DETAIL_CODES: Record<string, readonly string[]> = { hint: DETAIL_CODES.hint, solution_viewed: DETAIL_CODES.solution_viewed, stopped: DETAIL_CODES.stopped };

/** Điều kiện SQL: dòng study_events (bí danh `alias`) có detail KHÔNG thuộc tập được giữ (cần làm sạch/còn sót). Mã là hằng số nội bộ nên nối chuỗi an toàn. */
export function residualDetailSql(alias = "e"): string {
  const kept = Object.entries(KEPT_DETAIL_CODES).map(([t, codes]) => `(${alias}.type = '${t}' AND ${alias}.detail IN (${codes.map((c) => `'${c}'`).join(",")}))`).join(" OR ");
  return `(${alias}.detail IS NOT NULL AND NOT (${kept}))`;
}
