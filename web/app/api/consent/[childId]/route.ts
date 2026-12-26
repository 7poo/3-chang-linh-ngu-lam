import { getDb } from "../../../../server/db/index.ts";
import { json, readJson, route } from "../../../../server/http.ts";
import { requirePrincipal } from "../../../../server/auth/principal.ts";
import { getConsentState, updateConsent } from "../../../../server/consent/service.ts";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ childId: string }> };

export const GET = route<Ctx>(async (req, ctx) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "parent" }, db);
  const { childId } = await ctx.params;
  return json(getConsentState(db, p, childId));
});

export const PATCH = route<Ctx>(async (req, ctx) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "parent" }, db);
  const { childId } = await ctx.params;
  const b = await readJson(req);
  return json(updateConsent(db, p, childId, { purpose: b.purpose, status: b.status, policyVersion: b.policy_version, aiProvider: b.ai_provider }));
});
