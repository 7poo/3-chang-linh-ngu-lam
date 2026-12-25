import { getDb } from "../../../../server/db/index.ts";
import { json, route } from "../../../../server/http.ts";
import { requirePrincipal } from "../../../../server/auth/principal.ts";
import { providerFor } from "../../../../server/tutor/ai/index.ts";

export const dynamic = "force-dynamic";

// AI giảng bài và đọc ảnh có dùng được cho bé này không (cờ máy chủ + khóa + đồng ý). Màn hình dùng để hiện nút chụp.
export const GET = route(async (req) => {
  const p = requirePrincipal(req, { role: "child", purpose: "guidance" }, getDb());
  const ai = providerFor(p) !== null;
  return json({ ai, photo: ai && p.purposes.includes("photo") });
});
