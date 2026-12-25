// Gom server/db/migrations/*.sql thành module tĩnh server/db/migrations.generated.ts (bundler không cần đọc thư mục lúc chạy).
// Chạy lại sau khi thêm migration: npm run db:gen. tests/auth.test.ts kiểm module khớp với file .sql.
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { canonicalMigrationSql } from "./migration-sql.ts";

const dir = new URL("../server/db/migrations/", import.meta.url);
const items = readdirSync(dir)
  .map((name) => ({ name, m: /^(\d{3})_[\w-]+\.sql$/.exec(name) }))
  .filter((x) => x.m)
  .map((x) => {
    const sql = canonicalMigrationSql(x.name, readFileSync(new URL(x.name, dir), "utf8"));
    return { version: Number(x.m![1]), name: x.name, sql, checksum: createHash("sha256").update(sql).digest("hex") };
  })
  .sort((a, b) => a.version - b.version);
for (let i = 1; i < items.length; i++) if (items[i].version === items[i - 1].version) throw new Error(`Trùng số migration ${items[i].version}`);

const out = `// TỰ SINH bởi scripts/gen-migrations.ts — không sửa tay. Nguồn: server/db/migrations/*.sql
export interface MigrationFile { version: number; name: string; sql: string; checksum: string }
export const MIGRATIONS: MigrationFile[] = ${JSON.stringify(items, null, 2)};
`;
writeFileSync(new URL("../server/db/migrations.generated.ts", import.meta.url), out);
console.log(`Đã ghi ${items.length} migration`);
