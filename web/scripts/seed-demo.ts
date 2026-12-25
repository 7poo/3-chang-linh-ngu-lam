// Dữ liệu GIẢ có nhãn [DEMO] cho môi trường demo riêng. Chạy lại luôn ra cùng trạng thái.
import { pathToFileURL } from "node:url";
import { get, migrate, openDb, resolveDbPath, run, tx, type Db } from "../server/db/index.ts";
import { hashPin } from "../server/auth/crypto.ts";

export const DEMO = {
  familyId: "demo-family",
  parentId: "demo-parent",
  childId: "demo-child",
  login: "demo-phuhuynh",
  pin: "246810", // PIN giả công khai, chỉ cho demo
  childLogin: "demo-be", // tài khoản bé GIẢ, công khai, chỉ cho demo (đăng nhập ở /vao trên máy khác)
  childPin: "1357",
  at: Date.UTC(2026, 0, 1),
} as const;

export function assertDemoAllowed(env: NodeJS.ProcessEnv = process.env): void {
  if (env.NODE_ENV === "production" || env.LAC_ENV === "real") {
    throw new Error("Từ chối: seed demo không được chạy với NODE_ENV=production hoặc LAC_ENV=real");
  }
}

export async function seedDemo(db: Db): Promise<void> {
  assertDemoAllowed();
  const pinHash = await hashPin(DEMO.pin, Buffer.alloc(16, 7)); // salt cố định để trạng thái lặp lại được
  const childPinHash = await hashPin(DEMO.childPin, Buffer.alloc(16, 9));
  tx(db, () => {
    run(db, "DELETE FROM families WHERE id = ? AND is_demo = 1", DEMO.familyId);
    if (get(db, "SELECT 1 AS x FROM families WHERE id = ?", DEMO.familyId)) throw new Error("Id demo đã bị dùng bởi dữ liệu không phải demo");
    run(db, "INSERT INTO families (id, name, is_demo, created_at) VALUES (?, ?, 1, ?)", DEMO.familyId, "[DEMO] Gia đình mô phỏng", DEMO.at);
    run(db, "INSERT INTO parents (id, family_id, login, pin_hash, created_at) VALUES (?, ?, ?, ?, ?)", DEMO.parentId, DEMO.familyId, DEMO.login, pinHash, DEMO.at);
    run(db, "INSERT INTO children (id, family_id, nickname, age, created_at) VALUES (?, ?, ?, 9, ?)", DEMO.childId, DEMO.familyId, "[DEMO] Bé Mít", DEMO.at);
    for (const [purpose, granted] of [["guidance", 1], ["photo", 1], ["learning_profile", 0], ["growth_journal", 0], ["companion", 1], ["companion_ai", 0], ["tutor_ai", 0]] as const) {
      run(db, "INSERT INTO consents (child_id, purpose, granted, version, updated_at, updated_by) VALUES (?, ?, ?, 1, ?, 'seed-demo')", DEMO.childId, purpose, granted, DEMO.at);
    }
    // Chỉ dọn tài khoản demo còn sót của gia đình DEMO khác; tên đăng nhập đang thuộc gia đình thật thì từ chối, không xóa.
    run(db, "DELETE FROM child_accounts WHERE login = ? AND family_id IN (SELECT id FROM families WHERE is_demo = 1)", DEMO.childLogin);
    if (get(db, "SELECT 1 AS x FROM child_accounts WHERE login = ?", DEMO.childLogin)) throw new Error("Tên đăng nhập bé demo đã bị dùng bởi gia đình không phải demo");
    run(db, "INSERT INTO child_accounts (child_id, family_id, login, pin_hash, session_minutes, created_at, pin_changed_at) VALUES (?, ?, ?, ?, 30, ?, ?)", DEMO.childId, DEMO.familyId, DEMO.childLogin, childPinHash, DEMO.at, DEMO.at);
  });
}

async function main() {
  assertDemoAllowed();
  const db = openDb();
  migrate(db);
  // Mặc định kèm lịch sử ~2 tuần (việc, lời nhắn, hồ sơ học tập). `npm run seed:demo -- --basic` chỉ tạo gia đình trống.
  if (process.argv.includes("--basic")) await seedDemo(db);
  else {
    const { seedDemoHistory } = await import("./seed-history.ts"); // nạp muộn để tránh vòng import tĩnh
    const s = await seedDemoHistory(db);
    console.log(`Lịch sử demo (ngày ${s.today}): ${s.tasksTotal} việc ${JSON.stringify(s.tasksByStatus)}, ${s.feedback} lời nhắn, ${s.studySessions} phiên hỏi bài, ${s.observations} quan sát ở ${s.tracks.length} bước.`);
  }
  console.log(`Seed demo xong trong ${resolveDbPath()}: đăng nhập ${DEMO.login} / PIN ${DEMO.pin} (dữ liệu giả); bé: ${DEMO.childLogin} / PIN ${DEMO.childPin} ở /vao.`);
  db.close();
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exitCode = 1;
  });
}
