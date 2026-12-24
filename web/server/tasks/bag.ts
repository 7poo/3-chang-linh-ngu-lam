// Thời khóa biểu và cặp. Con chỉ đọc/ghi của mình (childId từ phiên); ba mẹ chỉ với con trong gia đình mình.
import { all, get, run, tx, type Db } from "../db/index.ts";
import { errors } from "../http.ts";
import { now } from "../clock.ts";
import type { Principal } from "../auth/principal.ts";
import { assertChildInFamily } from "../auth/service.ts";
import { assertSessionLive } from "../auth/guard.ts";
import { familyDate } from "../summary/service.ts";
import { isItemId, isSubject, nextDay, SUBJECTS, type BagView, type SubjectId } from "../../lib/bag.ts";

/** Trẻ được thao tác: phiên con luôn là chính con (bỏ qua child_id client gửi). */
function childOf(db: Db, p: Principal, requested: unknown): string {
  const id = p.role === "child" ? p.childId : typeof requested === "string" ? requested : "";
  if (!id) throw errors.badRequest("invalid_field", "Thiếu child_id");
  assertChildInFamily(db, p.familyId, id);
  return id;
}

export function getBag(db: Db, p: Principal, requested?: unknown): BagView {
  const childId = childOf(db, p, requested);
  const days: BagView["days"] = {};
  for (const r of all<{ weekday: number; subjects: string }>(db, "SELECT weekday, subjects FROM bag_days WHERE family_id = ? AND child_id = ?", p.familyId, childId)) days[r.weekday] = JSON.parse(r.subjects) as SubjectId[];
  const packed = get<{ for_date: string; items: string }>(db, "SELECT for_date, items FROM bag_packed WHERE family_id = ? AND child_id = ?", p.familyId, childId);
  return { days, packed: packed ? { for_date: packed.for_date, items: JSON.parse(packed.items) as string[] } : null };
}

function write<T>(db: Db, p: Principal, requested: unknown, fn: (childId: string) => T): T {
  return tx(db, () => {
    assertSessionLive(db, p);
    return fn(childOf(db, p, requested));
  });
}

export function setDay(db: Db, p: Principal, body: Record<string, unknown>): { weekday: number; subjects: SubjectId[] } {
  const { weekday, subjects } = body;
  if (typeof weekday !== "number" || !Number.isInteger(weekday) || weekday < 1 || weekday > 6) throw errors.unprocessable("invalid_field", "Thứ phải từ 2 đến 7");
  if (!Array.isArray(subjects) || subjects.length > SUBJECTS.length || !subjects.every(isSubject)) throw errors.unprocessable("invalid_field", "Môn học không hợp lệ");
  const list = SUBJECTS.map((s) => s.id).filter((id) => subjects.includes(id));
  return write(db, p, body.child_id, (childId) => {
    run(db, "INSERT INTO bag_days (family_id, child_id, weekday, subjects, updated_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT(child_id, weekday) DO UPDATE SET subjects = excluded.subjects, updated_at = excluded.updated_at",
      p.familyId, childId, weekday, JSON.stringify(list), now());
    return { weekday, subjects: list };
  });
}

export function setPacked(db: Db, p: Principal, body: Record<string, unknown>): { for_date: string; items: string[] } {
  const { for_date, items } = body;
  if (for_date !== nextDay(familyDate(now()))) throw errors.unprocessable("invalid_date", "Chỉ soạn cặp cho ngày mai");
  if (!Array.isArray(items) || items.length > 40 || !items.every(isItemId)) throw errors.unprocessable("invalid_field", "Món đồ không hợp lệ");
  const list = [...new Set(items)];
  return write(db, p, body.child_id, (childId) => {
    run(db, "INSERT INTO bag_packed (family_id, child_id, for_date, items, updated_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT(child_id) DO UPDATE SET for_date = excluded.for_date, items = excluded.items, updated_at = excluded.updated_at",
      p.familyId, childId, for_date as string, JSON.stringify(list), now());
    return { for_date: for_date as string, items: list };
  });
}
