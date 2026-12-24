import { getDb } from "../../../../../../server/db/index.ts";
import { errors, json, readJson, route } from "../../../../../../server/http.ts";
import { isPurpose, requirePrincipal } from "../../../../../../server/auth/principal.ts";
import { assertChildInFamily, listChildren } from "../../../../../../server/auth/service.ts";
import { updateConsent } from "../../../../../../server/consent/service.ts";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ childId: string }> };

// BL-02: một đường duy nhất đổi đồng ý (updateConsent): tăng epoch, ghi sổ cái + audit, hủy job. policy_version tùy chọn.
export const PUT = route<Ctx>(async (req, ctx) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "parent" }, db);
  const { childId } = await ctx.params;
  const b = await readJson(req);
  if (!isPurpose(b.purpose) || typeof b.granted !== "boolean") throw errors.badRequest("invalid_field", "Cần purpose hợp lệ và granted boolean");
  assertChildInFamily(db, p.familyId, childId);
  updateConsent(db, p, childId, { purpose: b.purpose, status: b.granted ? "granted" : "revoked", policyVersion: typeof b.policy_version === "string" ? b.policy_version : "p0.1" });
  return json({ child: listChildren(db, p.familyId).find((c) => c.id === childId) });
});
