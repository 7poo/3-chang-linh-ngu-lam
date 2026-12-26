import { getDb } from "../../../../../server/db/index.ts";
import { json, route } from "../../../../../server/http.ts";
import { requirePrincipal } from "../../../../../server/auth/principal.ts";
import { readHello } from "../../../../../server/lac/journey.ts";

export const dynamic = "force-dynamic";

export const GET = route((req) => {
  const db = getDb();
  return json(readHello(db, requirePrincipal(req, { role: "child" }, db)));
});
