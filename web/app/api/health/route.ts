import { all, getDb } from "../../../server/db/index.ts";
import { insecureCookiesEnabled } from "../../../server/auth/crypto.ts";
import { json, route } from "../../../server/http.ts";

export const dynamic = "force-dynamic";

export const GET = route(() => {
  const db = getDb();
  db.prepare("SELECT 1").get();
  const n = all<{ version: number }>(db, "SELECT version FROM schema_migrations").length;
  return json({ ok: true, db: "ok", migrations: n, ...(insecureCookiesEnabled() ? { insecureCookies: true } : {}) });
});
