// docs/38: "Bài con đã mở" cho ba mẹ. Chỉ tên dạng bài và phép tính dựng từ số của đề (không gọi AI, không trả đề con gõ,
// không nói con đã hiểu hay chưa). Quyền: ba mẹ đúng nhà, và đồng ý "guidance" còn bật.
import { all, get, type Db } from "../db/index.ts";
import { errors } from "../http.ts";
import { now } from "../clock.ts";
import type { Principal } from "../auth/principal.ts";
import { assertChildInFamily } from "../auth/service.ts";
import { openText } from "../../lib/tutor/open.ts";
import { sumOf, topicName } from "../../lib/tutor/parent-view.ts";

export type OpenedLesson = { title: string; ask: string; at: number };
export const MAX_SHOWN = 5;

export function recentLessons(db: Db, p: Principal, childId: string | null): { lessons: OpenedLesson[] } {
  if (p.role !== "parent") throw errors.forbidden("forbidden_role", "Chỉ ba mẹ xem được");
  if (!childId) throw errors.badRequest("invalid_field", "Thiếu: child");
  assertChildInFamily(db, p.familyId, childId);
  if (get<{ granted: number }>(db, "SELECT granted FROM consents WHERE child_id = ? AND purpose = 'guidance'", childId)?.granted !== 1) return { lessons: [] };
  const rows = all<{ content_json: string; started_at: number }>(db,
    `SELECT v.content_json, s.started_at FROM study_sessions s JOIN problem_versions v ON v.problem_key = s.problem_key AND v.version = s.problem_version AND v.child_id = s.child_id
     WHERE s.family_id = ? AND s.child_id = ? AND v.expires_at > ? ORDER BY s.started_at DESC, s.rowid DESC LIMIT 30`, p.familyId, childId, now());
  const out: OpenedLesson[] = [];
  for (const r of rows) {
    const text = (JSON.parse(r.content_json) as { text?: unknown }).text;
    if (typeof text !== "string") continue;
    const found = openText(text);
    const lesson = found?.kind === "lesson" ? found.lesson : null;
    const title = lesson ? topicName(lesson.title) : "Bài toán Lạc giảng";
    // Không đưa đề mẫu (twin): con chưa hề thấy đề đó.
    const ask = (lesson && sumOf(lesson)) ?? "Hỏi con: “Con kể cho ba mẹ nghe cách làm bài đó được không?”";
    if (out.some((x) => x.title === title && x.ask === ask)) continue;
    out.push({ title, ask, at: r.started_at });
    if (out.length === MAX_SHOWN) break;
  }
  return { lessons: out };
}
