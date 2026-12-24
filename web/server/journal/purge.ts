// Xóa nhật ký hành trình của một trẻ: dùng khi thu hồi đồng ý growth_journal và khi xóa toàn bộ hồ sơ. Không kiểm quyền ở đây.
import { run, tx, type Db } from "../db/index.ts";

export function purgeChild(db: Db, o: { childId: string; familyId: string }): { deleted: number } {
  return tx(db, () => {
    const q = (sql: string) => run(db, sql, o.familyId, o.childId).changes;
    let n = q("DELETE FROM journal_entries WHERE family_id = ? AND child_id = ?");
    n += q("DELETE FROM journal_idempotency WHERE family_id = ? AND child_id = ?");
    n += q("UPDATE tasks SET liked_at = NULL WHERE family_id = ? AND child_id = ? AND liked_at IS NOT NULL");
    return { deleted: n };
  });
}
