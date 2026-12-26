// docs/40: thời khóa biểu.
//   GET /api/timetable?child=<id>                  -> { days: { "2"?: string[], ..., "7"?: string[] } }   ("2" = Thứ Hai ... "7" = Thứ Bảy)
//   PUT /api/timetable?child=<id>  body { days }   -> { days }   (thay cả thời khóa biểu; tối đa 10 môn mỗi ngày, 30 ký tự)
// Con bỏ ?child= được (chỉ của mình); ba mẹ bắt buộc ?child= và chỉ con trong nhà.
import { getDb } from "../../../server/db/index.ts";
import { requirePrincipal } from "../../../server/auth/principal.ts";
import { json, readJson, route } from "../../../server/http.ts";
import { readTimetable, writeTimetable } from "../../../server/tasks/timetable.ts";

export const dynamic = "force-dynamic";
const child = (req: Request) => new URL(req.url).searchParams.get("child");

export const GET = route((req) => {
  const db = getDb();
  return json(readTimetable(db, requirePrincipal(req, { role: ["child", "parent"] }, db), child(req)));
});
export const PUT = route(async (req) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: ["child", "parent"] }, db);
  return json(writeTimetable(db, p, child(req), await readJson(req)));
});
