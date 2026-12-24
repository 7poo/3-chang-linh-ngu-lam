// Xóa toàn bộ dữ liệu hồ sơ học tập của một trẻ. Module đồng ý (consent) gọi khi thu hồi/xóa.
import { run, tx, type Db } from "../db/index.ts";
import { now } from "../clock.ts";
import { rotateLearningGrant } from "./generation.ts";
import { residualDetailSql } from "./detail-codes.ts";

/**
 * Con trước cha. Trả tổng số dòng đã xóa; gọi lại lần hai trả 0. Chỉ xóa đúng cặp (familyId, childId).
 * R4-02/R4-05: dữ liệu chấm gắn vào sự kiện attempt (study_events.graded_*, req_hash) cũng thuộc mục đích learning_profile nên bị xóa,
 * và ghi mốc thu hồi để bằng chứng có trước mốc không được đưa lại vào hồ sơ.
 */
export function purgeChild(db: Db, o: { childId: string; familyId: string }): { deleted: number } {
  return tx(db, () => {
    let deleted = 0;
    for (const table of ["lrn_snapshot_sources", "lrn_snapshots", "lrn_disputes", "lrn_observations", "lrn_attempts", "lrn_opportunities", "lrn_problem_versions", "lrn_state"]) {
      deleted += run(db, `DELETE FROM ${table} WHERE family_id = ? AND child_id = ?`, o.familyId, o.childId).changes;
    }
    deleted += run(db, `UPDATE study_events SET graded_step = NULL, graded_outcome = NULL, graded_hash = NULL, req_hash = NULL
      WHERE (graded_step IS NOT NULL OR graded_outcome IS NOT NULL OR graded_hash IS NOT NULL OR req_hash IS NOT NULL)
        AND session_id IN (SELECT id FROM study_sessions WHERE family_id = ? AND child_id = ?)`, o.familyId, o.childId).changes;
    // R7-04/R8-02/R9-03: kết quả của lần thử còn nằm trong `detail` của sự kiện. Đặt NULL mọi detail KHÔNG thuộc tập mã hướng dẫn được giữ của loại sự kiện đó
    // (attempt: mọi giá trị; hint/solution_viewed/stopped: mã ngoài tập, kể cả dữ liệu lịch sử lệch; started/problem_edited: mọi giá trị). Giữ sự kiện cho hướng dẫn.
    deleted += run(db, `UPDATE study_events AS e SET detail = NULL WHERE ${residualDetailSql("e")}
        AND e.session_id IN (SELECT id FROM study_sessions WHERE family_id = ? AND child_id = ?)`, o.familyId, o.childId).changes;
    rotateLearningGrant(db, o.familyId, o.childId, "learning_deleted"); // R5-04: căn cứ chặn là thế hệ đơn điệu; mốc thời gian dưới đây chỉ để tham khảo
    run(db, "INSERT INTO learning_revocations (child_id, family_id, revoked_at) VALUES (?, ?, ?) ON CONFLICT(child_id) DO UPDATE SET revoked_at = MAX(revoked_at, excluded.revoked_at)", o.childId, o.familyId, now());
    return { deleted };
  });
}
