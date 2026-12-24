// Xóa dữ liệu task của một trẻ (task, bước, sự kiện, khóa gửi lại). Tóm tắt dựng từ sự kiện nên mất theo.
// Module đồng ý/xóa gọi hàm này; không kiểm quyền ở đây, người gọi đã xác thực phụ huynh re-auth.
import { get, run, tx, type Db } from "../db/index.ts";

export function purgeChild(db: Db, o: { childId: string; familyId: string }): { deleted: number } {
  return tx(db, () => {
    const q = (sql: string) => run(db, sql, o.familyId, o.childId).changes;
    let n = 0;
    n += q("DELETE FROM task_idempotency WHERE family_id = ? AND child_id = ?");
    n += q("DELETE FROM task_events WHERE family_id = ? AND child_id = ?");
    n += q("DELETE FROM task_steps WHERE task_id IN (SELECT id FROM tasks WHERE family_id = ? AND child_id = ?)");
    n += q("DELETE FROM tasks WHERE family_id = ? AND child_id = ?");
    // Thời khóa biểu và cặp (server/tasks/bag.ts).
    n += q("DELETE FROM bag_days WHERE family_id = ? AND child_id = ?");
    n += q("DELETE FROM bag_packed WHERE family_id = ? AND child_id = ?");
    return { deleted: n };
  });
}

export const countChildTasks = (db: Db, familyId: string, childId: string): number =>
  get<{ n: number }>(db, "SELECT COUNT(*) AS n FROM tasks WHERE family_id = ? AND child_id = ?", familyId, childId)?.n ?? 0;
