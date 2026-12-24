// B12a: lọc ngữ cảnh trước khi gọi AI. Danh sách trắng: chỉ (1) khai báo đúng trẻ + đúng mục đích, (2) dữ liệu phiên tối thiểu.
// Cố ý KHÔNG đọc learning_profile_snapshots, observations, hay bất kỳ suy diễn nào; kể cả khi purpose là learning_profile.
import { all, get, type Db } from "../db/index.ts";
import { errors } from "../http.ts";
import { now } from "../clock.ts";
import { checkAccess } from "../auth/guard.ts";
import type { Principal, Purpose } from "../auth/principal.ts";

export { addDeclared, updateDeclared, deleteDeclared, listDeclared } from "./declared.ts";

const MAX_EVENTS = 5;

export interface PromptContext {
  purpose: Purpose;
  accessEpoch: number;
  declared: { scope: string; value: string; source: string }[];
  session: { problemText: string; quantities: { role: string; value: number | null; unit: string }[]; problemVersion: number; recentEvents: string[] } | null;
  /** Khối văn bản đưa vào prompt, dựng từ đúng các trường trên. */
  text: string;
}

/**
 * studySessionId: phiên hỏi bài cần dựng ngữ cảnh (M-05). Có thì chỉ dùng đúng phiên đó (phải của trẻ này, còn active).
 * Không có thì chỉ dùng khi trẻ có đúng MỘT phiên active; nhiều hơn thì không đoán, không đưa đề/sự kiện nào vào ngữ cảnh.
 */
export function buildPromptContext(db: Db, principal: Principal, purpose: Purpose, opts: { studySessionId?: string } = {}): PromptContext {
  if (principal.role !== "child" || !principal.childId) throw errors.forbidden("forbidden_role", "Chỉ phiên trẻ có ngữ cảnh prompt");
  checkAccess(db, principal, { purpose }, "before_call"); // đọc lại DB: epoch, hết hạn, đồng ý
  const childId = principal.childId;
  const declared = all<{ scope: string; value: string; source: string }>(
    db, "SELECT scope, value, source FROM declared_context WHERE child_id = ? AND family_id = ? AND purpose = ? ORDER BY scope, created_at, id", childId, principal.familyId, purpose);

  let session: PromptContext["session"] = null;
  if (purpose === "guidance" || purpose === "photo") {
    const active = all<{ id: string; problem_key: string }>(db, "SELECT id, problem_key FROM study_sessions WHERE child_id = ? AND family_id = ? AND status = 'active' AND expires_at > ? ORDER BY started_at DESC, rowid DESC", childId, principal.familyId, now());
    const s = opts.studySessionId !== undefined ? active.find((x) => x.id === opts.studySessionId) : active.length === 1 ? active[0] : undefined;
    if (s) {
      const pv = get<{ version: number; content_json: string }>(db, "SELECT version, content_json FROM problem_versions WHERE problem_key = ? AND child_id = ? AND status = 'current' AND expires_at > ?", s.problem_key, childId, now());
      if (pv) {
        const c = JSON.parse(pv.content_json) as { text: string; quantities: { role: string; value: number | null; unit: string }[] };
        const ev = all<{ type: string }>(db, "SELECT type FROM study_events WHERE session_id = ? ORDER BY seq DESC LIMIT ?", s.id, MAX_EVENTS).reverse();
        session = { problemText: c.text, quantities: c.quantities.map((q) => ({ role: q.role, value: q.value, unit: q.unit })), problemVersion: pv.version, recentEvents: ev.map((e) => e.type) };
      }
    }
  }

  const lines: string[] = [];
  if (declared.length) lines.push("Khai báo: " + declared.map((d) => `${d.scope}=${d.value}`).join("; "));
  if (session) {
    lines.push(`Đề (v${session.problemVersion}): ${session.problemText}`);
    if (session.recentEvents.length) lines.push("Gần đây: " + session.recentEvents.join(", "));
  }
  return { purpose, accessEpoch: principal.accessEpoch, declared, session, text: lines.join("\n") };
}
