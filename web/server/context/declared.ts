// B12a: hồ sơ khai báo. Chỉ ghi giá trị do phụ huynh/trẻ tự khai; không có đường ghi cho suy diễn của model.
import { randomUUID } from "node:crypto";
import { all, get, run, tx, type Db } from "../db/index.ts";
import { errors, HttpError } from "../http.ts";
import { now } from "../clock.ts";
import { assertChildInFamily } from "../auth/service.ts";
import { isPurpose, type Principal, type Purpose } from "../auth/principal.ts";

export const SCOPES = ["age_band", "interest", "style", "accessibility"] as const;
export type Scope = (typeof SCOPES)[number];
export interface Declared { id: string; scope: Scope; purpose: Purpose; value: string; source: "parent" | "child"; revision: number }

// Giá trị tự do chỉ để chứa sở thích/cách trình bày ngắn. Chặn thứ trông như liên lạc hay định danh.
const FORBIDDEN = /(@|https?:|www\.|\d{6,})/i;

function target(db: Db, p: Principal, childId: string): { childId: string; source: "parent" | "child" } {
  if (p.role === "child") {
    if (p.childId !== childId) throw errors.notFound("Không tìm thấy hồ sơ trẻ");
    return { childId, source: "child" };
  }
  assertChildInFamily(db, p.familyId, childId);
  return { childId, source: "parent" };
}

function validate(o: { scope: unknown; purpose: unknown; value: unknown }): { scope: Scope; purpose: Purpose; value: string } {
  if (typeof o.scope !== "string" || !(SCOPES as readonly string[]).includes(o.scope)) throw errors.unprocessable("validation_failed", "scope không hợp lệ");
  if (!isPurpose(o.purpose)) throw errors.unprocessable("validation_failed", "purpose không hợp lệ");
  if (typeof o.value !== "string") throw errors.unprocessable("validation_failed", "value không hợp lệ");
  const value = o.value.trim();
  if (value.length < 1 || value.length > 120 || FORBIDDEN.test(value)) throw errors.unprocessable("validation_failed", "value không hợp lệ");
  return { scope: o.scope as Scope, purpose: o.purpose, value };
}

export function addDeclared(db: Db, p: Principal, childId: string, o: { scope: unknown; purpose: unknown; value: unknown }): Declared {
  const t = target(db, p, childId);
  const v = validate(o);
  const id = randomUUID(), ts = now();
  run(db, "INSERT INTO declared_context (id, family_id, child_id, scope, purpose, value, source, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)", id, p.familyId, t.childId, v.scope, v.purpose, v.value, t.source, ts, ts);
  return get<Declared>(db, "SELECT id, scope, purpose, value, source, revision FROM declared_context WHERE id = ?", id)!;
}

/** Sửa có hiệu lực ở lượt kế vì buildPromptContext đọc lại DB mỗi lượt. */
export function updateDeclared(db: Db, p: Principal, childId: string, id: string, o: { value: unknown }): Declared {
  const t = target(db, p, childId);
  const row = get<{ scope: Scope; purpose: Purpose }>(db, "SELECT scope, purpose FROM declared_context WHERE id = ? AND child_id = ? AND family_id = ?", id, t.childId, p.familyId);
  if (!row) throw errors.notFound("Không tìm thấy khai báo");
  const v = validate({ ...row, value: o.value });
  tx(db, () => run(db, "UPDATE declared_context SET value = ?, source = ?, revision = revision + 1, updated_at = ? WHERE id = ?", v.value, t.source, now(), id));
  return get<Declared>(db, "SELECT id, scope, purpose, value, source, revision FROM declared_context WHERE id = ?", id)!;
}

export function deleteDeclared(db: Db, p: Principal, childId: string, id: string): void {
  const t = target(db, p, childId);
  if (run(db, "DELETE FROM declared_context WHERE id = ? AND child_id = ? AND family_id = ?", id, t.childId, p.familyId).changes === 0) throw errors.notFound("Không tìm thấy khai báo");
}

export function listDeclared(db: Db, p: Principal, childId: string): Declared[] {
  const t = target(db, p, childId);
  return all<Declared>(db, "SELECT id, scope, purpose, value, source, revision FROM declared_context WHERE child_id = ? AND family_id = ? ORDER BY created_at, id", t.childId, p.familyId);
}
