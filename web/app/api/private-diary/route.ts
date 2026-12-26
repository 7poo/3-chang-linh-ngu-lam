import { getDb } from "../../../server/db/index.ts";
import { requirePrincipal } from "../../../server/auth/principal.ts";
import { json, readJson } from "../../../server/http.ts";
import { privateRoute } from "../../../server/journal/private-route.ts";
import { createPrivateDiary, listPrivateDiary } from "../../../server/journal/private-diary.ts";

// docs/40. Đọc (GET) và xóa cần mở khóa trước: POST /api/private-diary/unlock { pin } -> { until }; DELETE cùng đường dẫn để đóng ngay.
//   GET  -> { entries: { id, text, prompt, strokes, createdAt }[] }   403 diary_locked khi chưa mở hay đã quá 5 phút
//   POST { text?, prompt?: "vui"|"buc"|"uoc"|"la", strokes?: { c: "#rrggbb", w: 1..40, p: [x,y,...] 0..1000 }[] } -> 201 { entry }  (không cần mở khóa)
export const dynamic = "force-dynamic";
export const GET = privateRoute((req) => {
  const db = getDb();
  return json({ entries: listPrivateDiary(db, requirePrincipal(req, { role: "child", purpose: "growth_journal" }, db)) });
});
export const POST = privateRoute(async (req) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "child", purpose: "growth_journal" }, db);
  return json({ entry: createPrivateDiary(db, p, await readJson(req, 80 * 1024)) }, { status: 201 });
});
