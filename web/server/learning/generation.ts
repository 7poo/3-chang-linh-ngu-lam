// Thế hệ bằng chứng và lần cấp quyền (grant) theo trẻ. Không phụ thuộc đồng hồ.
// - generation: số nguyên tăng đơn điệu khi thu hồi/xóa hồ sơ học tập hoặc media.
// - grant: mỗi lần cấp learning_profile sinh một grant_id mới; thu hồi đóng grant và tăng generation CÙNG giao dịch.
import { randomUUID } from "node:crypto";
import { get, run, type Db } from "../db/index.ts";
import { now } from "../clock.ts";
import { resolveSession, type Principal } from "../auth/principal.ts";

export const currentGeneration = (db: Db, childId: string): number =>
  get<{ generation: number }>(db, "SELECT generation FROM evidence_generations WHERE child_id = ?", childId)?.generation ?? 0;

export function bumpGeneration(db: Db, familyId: string, childId: string): number {
  run(db, "INSERT INTO evidence_generations (child_id, family_id, generation) VALUES (?, ?, 1) ON CONFLICT(child_id) DO UPDATE SET generation = generation + 1", childId, familyId);
  return currentGeneration(db, childId);
}

export interface Grant { id: string; generation: number }

/** Grant learning_profile đang mở (đọc DB) hoặc null. */
export const openGrant = (db: Db, childId: string): Grant | null =>
  get<Grant>(db, "SELECT id, generation FROM learning_grants WHERE child_id = ? AND closed_at IS NULL", childId) ?? null;

/** Gọi khi cấp learning_profile: nếu chưa có grant mở thì tạo grant mới ở thế hệ hiện hành. */
export function openLearningGrant(db: Db, familyId: string, childId: string): Grant {
  const cur = openGrant(db, childId);
  if (cur) return cur;
  const id = randomUUID();
  run(db, "INSERT INTO learning_grants (id, child_id, family_id, generation, granted_at) VALUES (?, ?, ?, ?, ?)", id, childId, familyId, currentGeneration(db, childId), now());
  return { id, generation: currentGeneration(db, childId) };
}

/** Thu hồi/xóa: đóng grant đang mở và tăng thế hệ trong cùng giao dịch của bên gọi. */
export function closeLearningGrant(db: Db, familyId: string, childId: string, reason: string): void {
  run(db, "UPDATE learning_grants SET closed_at = ?, closed_reason = ? WHERE child_id = ? AND closed_at IS NULL", now(), reason, childId);
  bumpGeneration(db, familyId, childId);
}

/** Xóa dữ liệu học tập khi quyền vẫn đang bật: đóng grant cũ, tăng thế hệ, mở grant mới (bằng chứng cũ không dùng lại được). */
export function rotateLearningGrant(db: Db, familyId: string, childId: string, reason: string): void {
  const had = openGrant(db, childId) !== null;
  closeLearningGrant(db, familyId, childId, reason);
  if (had) openLearningGrant(db, familyId, childId);
}

/**
 * Điều kiện ghi bằng chứng hồ sơ (R6-02): grant đang mở VÀ phiên hiện tại (đọc lại DB) có purpose learning_profile.
 * Chỉ bảng consents là chưa đủ: phiên chỉ được cấp `guidance` không được tạo bằng chứng hồ sơ.
 */
export function evidenceGrant(db: Db, p: Principal): Grant | null {
  const g = p.childId ? openGrant(db, p.childId) : null;
  if (!g) return null;
  const r = resolveSession(db, p.role, p.sessionId);
  if (!r.ok || !r.principal.purposes.includes("learning_profile")) return null;
  return g;
}
