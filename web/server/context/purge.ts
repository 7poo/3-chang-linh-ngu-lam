import { run, type Db } from "../db/index.ts";

export function purgeChild(db: Db, o: { childId: string; familyId: string }): { deleted: number } {
  return { deleted: run(db, "DELETE FROM declared_context WHERE child_id = ? AND family_id = ?", o.childId, o.familyId).changes };
}
