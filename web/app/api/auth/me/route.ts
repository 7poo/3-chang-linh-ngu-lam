import { json, route } from "../../../../server/http.ts";
import { getDb } from "../../../../server/db/index.ts";
import { getChildProfile } from "../../../../server/auth/service.ts";
import { requirePrincipal } from "../../../../server/auth/principal.ts";

export const dynamic = "force-dynamic";

// Trả principal do server suy ra từ cookie; mọi tham số client gửi bị bỏ qua.
export const GET = route((req) => {
  const p = requirePrincipal(req, { role: ["parent", "child"] });
  // Trẻ chỉ nhận biệt danh và nhóm tuổi của chính mình (không có tuổi chính xác, không có id gia đình khác).
  const child = p.role === "child" ? getChildProfile(getDb(), p.familyId, p.childId!) : null;
  return json({ nickname: child?.nickname ?? null, ageBand: child?.ageBand ?? null, familyId: p.familyId, role: p.role, childId: p.childId ?? null, purposes: p.purposes, expiresAt: p.expiresAt });
});
