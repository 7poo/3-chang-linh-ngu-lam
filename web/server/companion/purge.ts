// Xóa dữ liệu "Chơi với Lạc" của một bé (gồm phòng và tranh, docs/34): khi thu hồi đồng ý companion, khi con bấm "Quên hết" và khi xóa toàn bộ hồ sơ. Không kiểm quyền ở đây.
import { run, tx, type Db } from "../db/index.ts";

export const COMPANION_TABLES = ["companion_runs", "companion_games", "companion_memory", "companion_follow_up", "companion_rooms", "companion_drawings", "lac_games"] as const;

export function purgeChild(db: Db, o: { childId: string; familyId: string }): { deleted: number } {
  return tx(db, () => ({ deleted: COMPANION_TABLES.reduce((n, t) => n + run(db, `DELETE FROM ${t} WHERE family_id = ? AND child_id = ?`, o.familyId, o.childId).changes, 0) }));
}
