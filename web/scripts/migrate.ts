import { migrate, openDb, resolveDbPath } from "../server/db/index.ts";

const path = resolveDbPath();
const db = openDb(path);
const applied = migrate(db);
console.log(`DB ${path}: ${applied.length ? "đã áp dụng " + applied.join(", ") : "đã ở phiên bản mới nhất"}`);
db.close();
