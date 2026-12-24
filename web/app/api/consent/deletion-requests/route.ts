import { getDb } from "../../../../server/db/index.ts";
import { json, route } from "../../../../server/http.ts";
import { requirePrincipal } from "../../../../server/auth/principal.ts";
import { listDeletionRequests } from "../../../../server/consent/service.ts";

export const dynamic = "force-dynamic";

/** N-06: yêu cầu xóa của gia đình, độc lập danh sách trẻ. Mặc định chỉ yêu cầu chưa xong; ?include=done thêm yêu cầu đã hoàn tất. */
export const GET = route(async (req) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "parent" }, db);
  const includeDone = new URL(req.url).searchParams.get("include") === "done";
  return json({ requests: listDeletionRequests(db, p, { includeDone }) });
});
