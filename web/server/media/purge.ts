import { all, run, tx, type Db } from "../db/index.ts";
import { removeMedia } from "./store.ts";
import { bumpEpoch } from "../learning/service.ts";
import { rotateLearningGrant } from "../learning/generation.ts";

/** Xóa toàn bộ dữ liệu media của một trẻ: tệp ảnh, trích xuất, đề, kết quả, phiên hỏi bài. Idempotent; lỗi tệp thì ném để bên gọi báo và thử lại. */
export function purgeChild(db: Db, o: { childId: string; familyId: string }): { deleted: number } {
  const files = all<{ file_name: string }>(db, "SELECT file_name FROM uploads WHERE child_id = ? AND family_id = ? AND file_name IS NOT NULL", o.childId, o.familyId);
  for (const f of files) removeMedia(f.file_name); // tệp trước, DB sau: lỗi giữa chừng vẫn còn dòng để thử lại
  return tx(db, () => {
    let n = 0;
    // R5-01: phiên nguồn bị xóa thì bằng chứng cũ không còn xác minh được; thế hệ mới chặn chúng. R6-01: grant cũ đóng, grant mới (nếu còn quyền) mở.
    rotateLearningGrant(db, o.familyId, o.childId, "media_deleted");
    // R6-07/R7-03: MỌI dữ liệu học tập dẫn xuất từ media của trẻ bị xóa, kể cả khi phiên nguồn đã mất từ trước (quan sát mồ côi, grant NULL/đã đóng).
    // Không dựa vào việc study_sessions còn tồn tại. Ảnh chụp hồ sơ (snapshot) là dẫn xuất tổng hợp nên xóa để dựng lại.
    const own = [o.familyId, o.childId];
    run(db, "DELETE FROM lrn_snapshot_sources WHERE family_id = ? AND child_id = ?", ...own);
    run(db, "DELETE FROM lrn_snapshots WHERE family_id = ? AND child_id = ?", ...own);
    run(db, "DELETE FROM lrn_disputes WHERE family_id = ? AND child_id = ?", ...own);
    run(db, "DELETE FROM lrn_observations WHERE family_id = ? AND child_id = ?", ...own);
    run(db, "DELETE FROM lrn_attempts WHERE family_id = ? AND child_id = ?", ...own);
    run(db, "DELETE FROM lrn_opportunities WHERE family_id = ? AND child_id = ?", ...own);
    run(db, "DELETE FROM lrn_problem_versions WHERE family_id = ? AND child_id = ?", ...own);
    bumpEpoch(db, o.familyId, o.childId);
    n += run(db, "DELETE FROM study_sessions WHERE child_id = ? AND family_id = ?", o.childId, o.familyId).changes;
    n += run(db, "DELETE FROM problem_versions WHERE child_id = ? AND family_id = ?", o.childId, o.familyId).changes;
    n += run(db, "DELETE FROM uploads WHERE child_id = ? AND family_id = ?", o.childId, o.familyId).changes;
    return { deleted: n };
  });
}
