// docs/40: mở trang nhật ký cũ bằng mã của con (tối đa 5 phút, gắn phiên này). DELETE: đóng ngay.
//   POST { pin } -> { until }    403 bad_pin (sai), 429 login_locked (sai 5 lần), 409 no_child_pin (con chưa có tài khoản)
//   DELETE       -> { locked: true }
import { getDb } from "../../../../server/db/index.ts";
import { requirePrincipal } from "../../../../server/auth/principal.ts";
import { json, readJson } from "../../../../server/http.ts";
import { privateRoute } from "../../../../server/journal/private-route.ts";
import { lockDiary, unlockDiary } from "../../../../server/journal/private-diary.ts";

export const dynamic = "force-dynamic";
export const POST = privateRoute(async (req) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "child", purpose: "growth_journal" }, db);
  return json(await unlockDiary(db, p, await readJson(req)));
});
export const DELETE = privateRoute((req) => {
  lockDiary(requirePrincipal(req, { role: "child" }, getDb()));
  return json({ locked: true });
});
