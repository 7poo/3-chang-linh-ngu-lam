import { DatabaseSync } from "node:sqlite";
import { existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { now } from "../clock.ts";
import { MIGRATIONS, type MigrationFile } from "./migrations.generated.ts";

export type Db = DatabaseSync;
type Param = string | number | bigint | null;

export function resolveDbPath(): string {
  const env = process.env.LAC_DB?.trim();
  if (env) return env;
  const cwd = process.cwd();
  const base = !existsSync(/* turbopackIgnore: true */ join(cwd, "package.json")) && existsSync(/* turbopackIgnore: true */ join(cwd, "web", "package.json")) ? join(cwd, "web") : cwd;
  return join(base, ".data", "lac.sqlite");
}

export function openDb(path: string = resolveDbPath()): Db {
  if (path !== ":memory:") mkdirSync(/* turbopackIgnore: true */ dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  db.exec("PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;");
  if (path !== ":memory:") db.exec("PRAGMA journal_mode = WAL;");
  return db;
}

const g = globalThis as unknown as { __lacDb?: { path: string; db: Db } };

/** Kết nối dùng chung của tiến trình; tự migrate lần đầu. */
export function getDb(): Db {
  const path = resolveDbPath();
  if (g.__lacDb && g.__lacDb.path === path) return g.__lacDb.db;
  const db = openDb(path);
  migrate(db);
  g.__lacDb = { path, db };
  return db;
}

export function closeDb(): void {
  g.__lacDb?.db.close();
  g.__lacDb = undefined;
}

export type { MigrationFile };

/** Migration đã gom tĩnh (migrations.generated.ts); kiểm trùng số. */
export function loadMigrations(): MigrationFile[] {
  const out = [...MIGRATIONS].sort((a, b) => a.version - b.version);
  for (let i = 1; i < out.length; i++) {
    if (out[i].version === out[i - 1].version) throw new Error(`Trùng số migration ${out[i].version}`);
  }
  return out;
}

/** Áp dụng migration chưa chạy theo thứ tự số. Migration đã áp dụng không được đổi nội dung. */
export function migrate(db: Db, migrations: MigrationFile[] = loadMigrations()): string[] {
  db.exec("CREATE TABLE IF NOT EXISTS schema_migrations (version INTEGER PRIMARY KEY, name TEXT NOT NULL, checksum TEXT NOT NULL, applied_at INTEGER NOT NULL)");
  const applied: string[] = [];
  // N-08: đọc danh sách đã áp dụng TRONG giao dịch có khóa ghi (BEGIN IMMEDIATE), nên tiến trình khởi động sau phải chờ rồi thấy kết quả của tiến trình trước.
  tx(db, () => {
    const done = new Map(all<{ version: number; checksum: string }>(db, "SELECT version, checksum FROM schema_migrations").map((r) => [r.version, r.checksum]));
    for (const m of migrations) {
      const prev = done.get(m.version);
      if (prev !== undefined) {
        if (prev !== m.checksum) throw new Error(`Migration ${m.name} đã áp dụng nhưng nội dung bị đổi`);
        continue;
      }
      db.exec(m.sql);
      run(db, "INSERT INTO schema_migrations (version, name, checksum, applied_at) VALUES (?, ?, ?, ?)", m.version, m.name, m.checksum, now());
      applied.push(m.name);
    }
  });
  return applied;
}

/** Giao dịch ngắn. Không gọi model hay mạng bên trong. */
export function tx<T>(db: Db, fn: () => T): T {
  if (db.isTransaction) return fn();
  db.exec("BEGIN IMMEDIATE");
  try {
    const r = fn();
    db.exec("COMMIT");
    return r;
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}

export function get<T>(db: Db, sql: string, ...p: Param[]): T | undefined {
  return db.prepare(sql).get(...p) as unknown as T | undefined;
}
export function all<T>(db: Db, sql: string, ...p: Param[]): T[] {
  return db.prepare(sql).all(...p) as unknown as T[];
}
export function run(db: Db, sql: string, ...p: Param[]): { changes: number } {
  const r = db.prepare(sql).run(...p);
  return { changes: Number(r.changes) };
}
