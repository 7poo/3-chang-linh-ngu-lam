// docs/40: thời khóa biểu để soạn cặp. Dùng lại bảng bag_days (migration 970, cột weekday 1..6 = Thứ 2..Thứ 7);
// bảng đó đã nằm trong bước xóa "tasks" nên xóa hồ sơ bé là xóa luôn. Quyền như việc của con: không thuộc mục đích đồng ý nào.
import { all, run, tx, type Db } from "../db/index.ts";
import { errors } from "../http.ts";
import { now } from "../clock.ts";
import type { Principal } from "../auth/principal.ts";
import { assertSessionLive } from "../auth/guard.ts";
import { assertChildInFamily } from "../auth/service.ts";
import type { Timetable, Weekday } from "../../lib/chores/types.ts";

export const SUBJECTS_PER_DAY = 10;
export const SUBJECT_MAX = 30;
const DAYS: readonly Weekday[] = ["2", "3", "4", "5", "6", "7"];

/** Phải gọi trong giao dịch. */
function childFor(db: Db, p: Principal, child: string | null): string {
  assertSessionLive(db, p);
  if (p.role === "child" && child && child !== p.childId) throw errors.notFound("Không tìm thấy hồ sơ trẻ");
  const childId = p.role === "child" ? p.childId! : child;
  if (!childId) throw errors.badRequest("invalid_field", "Thiếu: child");
  assertChildInFamily(db, p.familyId, childId);
  return childId;
}

function rows(db: Db, familyId: string, childId: string): Timetable {
  const days: Timetable["days"] = {};
  for (const r of all<{ weekday: number; subjects: string }>(db, "SELECT weekday, subjects FROM bag_days WHERE family_id = ? AND child_id = ? ORDER BY weekday", familyId, childId)) {
    days[String(r.weekday + 1) as Weekday] = JSON.parse(r.subjects) as string[];
  }
  return { days };
}

function parseDays(value: unknown): [number, string[]][] {
  const bad = () => errors.badRequest("invalid_field", "Thời khóa biểu không hợp lệ");
  if (typeof value !== "object" || value === null || Array.isArray(value)) throw bad();
  return Object.entries(value).map(([day, list]) => {
    if (!DAYS.includes(day as Weekday) || !Array.isArray(list) || list.length > SUBJECTS_PER_DAY) throw bad();
    const names = list.map((x) => {
      const name = typeof x === "string" ? x.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim() : "";
      if (!name || name.length > SUBJECT_MAX) throw bad();
      return name;
    });
    return [Number(day) - 1, [...new Set(names)]];
  });
}

export const readTimetable = (db: Db, p: Principal, child: string | null): Timetable => tx(db, () => rows(db, p.familyId, childFor(db, p, child)));

/** Thay cả thời khóa biểu: thứ nào không gửi lên thì bị bỏ. */
export function writeTimetable(db: Db, p: Principal, child: string | null, body: Record<string, unknown>): Timetable {
  const days = parseDays(body.days);
  return tx(db, () => {
    const childId = childFor(db, p, child);
    run(db, "DELETE FROM bag_days WHERE family_id = ? AND child_id = ?", p.familyId, childId);
    for (const [weekday, subjects] of days) run(db, "INSERT INTO bag_days (family_id, child_id, weekday, subjects, updated_at) VALUES (?, ?, ?, ?, ?)", p.familyId, childId, weekday, JSON.stringify(subjects), now());
    return rows(db, p.familyId, childId);
  });
}
