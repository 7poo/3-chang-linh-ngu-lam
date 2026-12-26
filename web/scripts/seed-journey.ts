// docs/40: nhà GIẢ để xem thử Hôm nay và Hành trình: Bống ba tháng dày dữ liệu, Tí mới dùng ba ngày. Ghi vào đúng tệp database được chỉ định.
// Dùng: node scripts/seed-journey.ts <đường-dẫn.sqlite> [YYYY-MM-DD là "hôm nay"]. Chạy lại thì dựng lại nhà giả này, không đụng nhà khác.
// Đồng ý AI ghi cho nhà cung cấp đang cấu hình trong môi trường (đọc thêm .env.local nếu có; không in gì từ đó). Không tạo ảnh.
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { DIARY_RETENTION_MS } from "../server/journal/private-diary.ts";
import { get, migrate, openDb, run, tx, type Db } from "../server/db/index.ts";
import { hashPin } from "../server/auth/crypto.ts";
import { demoActs } from "../lib/lac/journey-client.ts";
import { providerTag } from "../server/auth/principal.ts";
import { addDays, vnDay, type Act } from "../lib/lac/journey.ts";
import { SAMPLES } from "../lib/xuong/samples.ts";
import { cleanSpec, spriteSlots } from "../lib/xuong/spec.ts";
import type { Sprites } from "../lib/lac/contract.ts";

export const JOURNEY_DEMO = {
  familyId: "demo-journey-family", parentId: "demo-journey-parent", childId: "demo-journey-child",
  login: "demo-hanhtrinh", pin: "246810", childLogin: "demo-hanh", childPin: "1357",
  newChildId: "demo-journey-new", newChildLogin: "demo-moi", newChildPin: "1357",
} as const;
const { familyId, parentId, childId, newChildId } = JOURNEY_DEMO;

function assertAllowed(env: NodeJS.ProcessEnv = process.env): void {
  if (env.NODE_ENV === "production" || env.LAC_ENV === "real") throw new Error("Từ chối: dữ liệu giả không được ghi ở production hoặc LAC_ENV=real");
}

/** Sáu trò mẫu chơi được thật; mỗi điều đã tập ứng đúng một trò. */
const SAMPLE_OF: Record<string, string> = { "nghi.phan_loai": "mau-dino", "nghi.duong": "mau-meo", "nghi.suy_luan": "mau-ca", "nghi.day": "mau-ech", "nghi.mat_ma": "mau-matma", "nghi.can": "mau-can" };
const sampleById = (id: string) => SAMPLES.find((x) => x.id === id)!;

/** Tháng đầu (cách 62–89 ngày), trước đoạn 60 ngày của demoActs. */
function olderActs(today: string): Act[] {
  const out: Act[] = [];
  let n = 0;
  const add = (ago: number, time: string, kind: Act["kind"], label: string, more: Partial<Act> = {}) => {
    const day = addDays(today, -ago);
    out.push({ id: `old_${++n}`, kind, day, at: Date.parse(`${day}T${time}:00+07:00`), label, by: kind === "ghi" ? "ba_me" : kind === "ke" || kind === "tam_trang" || kind === "viec" ? "con" : "app", ...more });
  };
  const bai = (ago: number, skill: string, label: string, ok: boolean, alone: boolean, level = 2) => add(ago, "19:05", "bai", label, { skill, ok, alone, level, variant: `old_${n}` });
  const van = (ago: number, skill: string, level: number, ok: boolean) => add(ago, "18:00", "van", "Trò", { skill, level, ok, alone: ok, variant: `old_${n}` });
  const viec = (ago: number, category: string, label: string) => add(ago, "17:30", "viec", label, { skill: `tu_lap.${category}`, ok: true, alone: true, ref: `demo_task_old_${ago}` });
  bai(89, "toan.cong", "Đặt tính cộng", true, false);
  viec(88, "viec_nha", "Tưới cây");
  bai(85, "hoc.tieng_viet", "Tìm từ chỉ hoạt động", true, true);
  van(83, "nghi.can", 1, false);
  add(82, "19:30", "hoi", "Vì sao lá đổi màu?", { field: "cay_coi" });
  bai(80, "toan.cong", "Đặt tính cộng", true, true);
  viec(79, "viec_nha", "Gấp quần áo");
  van(77, "nghi.can", 1, true);
  add(76, "20:00", "tam_trang", "Tâm trạng", { mood: "hao_hung" });
  bai(74, "hoc.tieng_anh", "Gọi tên con vật bằng tiếng Anh", true, false);
  van(72, "nghi.mat_ma", 1, true);
  viec(70, "viec_nha", "Rửa bát");
  bai(69, "toan.chia", "Chia có dư", false, false);
  add(67, "19:20", "hoi", "Khủng long màu gì?", { field: "con_vat" });
  van(66, "nghi.can", 2, true);
  bai(64, "hoc.khoa_hoc", "Ba thể của nước", true, true);
  viec(63, "viec_nha", "Tưới cây");
  bai(62, "toan.chia", "Chia có dư", true, false);
  // Vài việc lặp lại gần đây để mục Tự lập có điều "hay làm".
  for (const ago of [21, 14]) viec(ago, "cap", "Soạn cặp");
  for (const ago of [12, 7, 2]) viec(ago, "viec_nha", "Tưới cây");
  return out;
}

/** Trò tự tính nhanh không có trò mẫu: chuyển sang Mật mã. Ván trò trỏ thẳng vào trò mẫu cùng loại nghĩ. */
function playable(a: Act): Act {
  const skill = a.skill === "nghi.tinh" ? "nghi.mat_ma" : a.skill;
  if (a.kind !== "van") return { ...a, skill };
  const sample = sampleById(SAMPLE_OF[skill!]);
  return { ...a, skill, ref: sample.id, label: sample.spec.title };
}

/** Trò và đề của con nằm trên kệ: bản sao nguyên vẹn một trò mẫu nên mở ra chơi được. */
function shelf(db: Db, child: string, a: Act, index: number): string {
  const sample = SAMPLES[index % SAMPLES.length];
  const spec = cleanSpec(sample.spec);
  if (!spec) throw new Error(`Trò mẫu ${sample.id} không qua được kiểm tra`);
  const sprites: Sprites = {};
  for (const { key } of spriteSlots(spec)) if (sample.sprites[key]) sprites[key] = sample.sprites[key];
  run(db, "INSERT INTO lac_games (id, family_id, child_id, spec, sprites, best, plays, updated_at) VALUES (?, ?, ?, ?, ?, 0, 1, ?)", a.ref!, familyId, child, JSON.stringify(spec), JSON.stringify(sprites), a.at);
  return spec.title;
}

function record(db: Db, child: string, acts: Act[]): void {
  const games = new Map<string, string>();
  for (const raw of acts) {
    if (raw.kind === "viec") task(db, child, raw);
    else if (raw.kind === "tam_trang" || raw.kind === "ke" || raw.kind === "ghi") entry(db, child, raw);
    else {
      let a = playable(raw);
      if (a.ref && (a.kind === "tro" || a.kind === "de")) {
        if (!games.has(a.ref)) games.set(a.ref, shelf(db, child, a, games.size));
        if (a.kind === "tro") a = { ...a, label: games.get(a.ref)! };
      }
      const bit = (v: boolean | undefined) => (v === undefined ? null : v ? 1 : 0);
      run(db, "INSERT INTO lac_activity (id, family_id, child_id, kind, skill, field, label, ok, alone, level, ref, variant, dedupe, day, at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        `act_${child}_${a.id}`, familyId, child, a.kind, a.skill ?? null, a.field ?? null, a.label, bit(a.ok), bit(a.alone), a.level ?? null, a.ref ?? null, a.variant ?? null, `seed:${a.id}`, a.day, a.at);
    }
  }
}

function profile(db: Db, child: string, name: string, login: string, pinHash: string, start: number): void {
  run(db, "INSERT INTO children (id, family_id, nickname, age, created_at) VALUES (?, ?, ?, 9, ?)", child, familyId, name, start);
  for (const [purpose, granted] of [["guidance", 1], ["photo", 1], ["learning_profile", 0], ["growth_journal", 1], ["companion", 1], ["companion_ai", 1], ["tutor_ai", 1]] as const)
    run(db, "INSERT INTO consents (child_id, purpose, granted, version, updated_at, updated_by) VALUES (?, ?, ?, 1, ?, 'seed-journey')", child, purpose, granted, start);
  // Đồng ý AI gắn đúng nhà cung cấp đang cấu hình; không cấu hình thì không có ai nhận dữ liệu.
  ["photo", "companion_ai", "tutor_ai"].forEach((purpose, i) =>
    run(db, "INSERT INTO consent_ledger (family_id, child_id, purpose, status, policy_version, sequence, actor_session, created_at) VALUES (?, ?, ?, 'granted', ?, ?, 'seed-journey', ?)", familyId, child, purpose, `demo-local${providerTag() ?? ""}`, i + 1, start));
  run(db, "INSERT INTO child_accounts (child_id, family_id, login, pin_hash, session_minutes, created_at, pin_changed_at) VALUES (?, ?, ?, ?, 30, ?, ?)", child, familyId, login, pinHash, start, start);
}

function timetable(db: Db, child: string, days: string[][], at: number): void {
  days.forEach((subjects, i) => run(db, "INSERT INTO bag_days (family_id, child_id, weekday, subjects, updated_at) VALUES (?, ?, ?, ?, ?)", familyId, child, i + 1, JSON.stringify(subjects), at));
}

/** `minutes` phút học của một ngày, chia nhịp 15 giây như API. */
function study(db: Db, child: string, day: string, minutes: number, end: number): void {
  for (let i = 0; i < minutes * 4; i++)
    run(db, "INSERT INTO lac_study_time (id, family_id, child_id, day, seconds, at) VALUES (?, ?, ?, ?, 15, ?)", `demo-study-${child}-${day}-${i}`, familyId, child, day, end - i * 15000);
}

function privatePage(db: Db, child: string, id: string, at: number, prompt: string, text: string, strokes: unknown = null): void {
  run(db, "INSERT INTO private_diary_entries (id, family_id, child_id, text, prompt, strokes, created_at, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    id, familyId, child, text, prompt, strokes ? JSON.stringify(strokes) : null, at, at + DIARY_RETENTION_MS);
}

export async function seedJourney(db: Db, today: string = vnDay(Date.now())): Promise<{ acts: number }> {
  assertAllowed();
  const pinHash = await hashPin(JOURNEY_DEMO.pin, Buffer.alloc(16, 11));
  const childPinHash = await hashPin(JOURNEY_DEMO.childPin, Buffer.alloc(16, 13));
  const newPinHash = await hashPin(JOURNEY_DEMO.newChildPin, Buffer.alloc(16, 17));
  // Việc của "hôm nay" không được nằm ở giờ chưa tới.
  const now = Date.now();
  const past = (a: Act, i: number) => (a.at > now ? { ...a, at: now - (200 - i) * 1000 } : a);
  const acts = [...olderActs(today), ...demoActs(today)].sort((x, y) => x.at - y.at).map(past);
  const start = acts[0].at - 86_400_000;
  const at = (ago: number, time: string) => Math.min(now - 60_000, Date.parse(`${addDays(today, -ago)}T${time}:00+07:00`));
  const n = (ago: number, time: string, kind: Act["kind"], label: string, more: Partial<Act> = {}): Act =>
    ({ id: `moi_${ago}_${time}`, kind, day: addDays(today, -ago), at: at(ago, time), label, by: kind === "viec" || kind === "tam_trang" ? "con" : "app", ...more });
  const fresh: Act[] = [
    n(2, "18:00", "hoi", "Vì sao mèo kêu rừ rừ?", { field: "con_vat" }),
    n(1, "19:00", "bai", "Phép trừ có nhớ", { skill: "toan.tru", ok: true, alone: false, level: 2, variant: "moi_1" }),
    n(1, "19:20", "van", "Trò", { skill: "nghi.duong", level: 1, ok: true, alone: false }),
    n(0, "07:30", "viec", "Cất giày lên kệ", { skill: "tu_lap.viec_nha", ok: true, alone: true, ref: "demo_task_moi" }),
    n(0, "08:00", "tam_trang", "Tâm trạng", { mood: "vui" }),
  ];
  tx(db, () => {
    run(db, "DELETE FROM families WHERE id = ? AND is_demo = 1", familyId);
    if (get(db, "SELECT 1 AS x FROM families WHERE id = ?", familyId)) throw new Error("Id nhà giả đã bị dùng bởi dữ liệu không phải demo");
    run(db, "INSERT INTO families (id, name, is_demo, created_at) VALUES (?, 'Nhà Hành trình', 1, ?)", familyId, start);
    run(db, "INSERT INTO parents (id, family_id, login, pin_hash, created_at) VALUES (?, ?, ?, ?, ?)", parentId, familyId, JOURNEY_DEMO.login, pinHash, start);
    profile(db, childId, "Bống", JOURNEY_DEMO.childLogin, childPinHash, start);
    profile(db, newChildId, "Tí", JOURNEY_DEMO.newChildLogin, newPinHash, at(3, "08:00"));
    record(db, childId, acts);
    record(db, newChildId, fresh);
    // Lời ba mẹ đáp và một lá thư con chưa mở.
    run(db, "UPDATE journal_entries SET parent_reply = 'tu_hao', child_unread = 0 WHERE child_id = ? AND author = 'child' AND text <> '' AND happened_on < ?", childId, addDays(today, -10));
    for (const [ago, text, unread] of [[20, "Mẹ thấy con tự soạn cặp mà không cần nhắc. Mẹ vui lắm.", 0], [1, "Tối nay con kể mẹ nghe về trò con mới làm nhé.", 1]] as const) {
      const t = at(ago, "21:00");
      run(db, "INSERT INTO journal_entries (id, family_id, child_id, author, kind, aspect, text, visibility, happened_on, created_at, updated_at, child_unread) VALUES (?, ?, ?, 'parent', 'moment', 'tam_tu', ?, 'shared', ?, ?, ?, ?)",
        `jrn_thu_${ago}`, familyId, childId, text, addDays(today, -ago), t, t, unread);
    }
    timetable(db, childId, [["Toán", "Tiếng Việt", "Tiếng Anh"], ["Toán", "Tiếng Việt", "Khoa học", "Mỹ thuật"], ["Tiếng Việt", "Toán", "Thể dục"], ["Toán", "Tiếng Anh", "Lịch sử và Địa lí", "Âm nhạc"], ["Toán", "Tiếng Việt", "Tin học"]], now);
    timetable(db, newChildId, [["Toán", "Tiếng Việt"], ["Toán", "Tiếng Anh"], ["Tiếng Việt", "Mỹ thuật"], ["Toán", "Khoa học"], ["Tiếng Việt", "Thể dục"]], now);
    // Phút học giả: 12 phút hôm nay, các ngày trước 6 đến 22 phút, mỗi tuần nghỉ hai ngày.
    for (let ago = 0; ago < 90; ago++) if (ago === 0 || ago % 7 < 5) study(db, childId, addDays(today, -ago), ago === 0 ? 12 : 6 + ((ago * 7) % 17), ago === 0 ? now : at(ago, "19:30"));
    study(db, newChildId, addDays(today, -1), 7, at(1, "19:30"));
    privatePage(db, childId, "demo-page-1", at(12, "20:45"), "vui", "Hôm nay con thắng được ván Phá án, vui ghê.");
    privatePage(db, childId, "demo-page-2", at(5, "20:45"), "uoc", "Con ước cuối tuần cả nhà đi vườn thú.");
    privatePage(db, childId, "demo-page-3", at(1, "20:45"), "la", "", [{ c: "#6d4aa8", w: 6, p: [100, 700, 300, 300, 500, 700, 700, 300, 900, 700] }, { c: "#1c7a43", w: 4, p: [100, 850, 900, 850] }]);
    // Việc đang chờ làm không phải là một hoạt động đã hoàn thành.
    for (const [id, child, title, category] of [["demo_task_today_bag", childId, "Chuẩn bị cặp đi học", "cap"], ["demo_task_today_cay", childId, "Tưới cây", "viec_nha"], ["demo_task_today_new", newChildId, "Gấp quần áo", "viec_nha"]] as const)
      run(db, "INSERT INTO tasks (id, family_id, child_id, title, kind, status, due_date, version, category, origin, created_at, updated_at) VALUES (?, ?, ?, ?, ?, 'assigned', ?, 2, ?, 'parent', ?, ?)",
        id, familyId, child, title, category === "cap" ? "cap" : "hoc", today, category, now, now);
  });
  return { acts: acts.length + 4 }; // số dòng của Bống: hoạt động, hai lá thư, hai việc đang chờ
}

function task(db: Db, childId: string, a: Act): void {
  const id = a.ref!, confirmed = a.ok === true;
  const category = a.skill?.slice("tu_lap.".length) ?? "viec_nha";
  run(db, "INSERT INTO tasks (id, family_id, child_id, title, kind, status, due_date, version, category, origin, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    id, familyId, childId, a.label, category === "cap" ? "cap" : "hoc", confirmed ? "parent_confirmed" : "child_reported_done", a.day, confirmed ? 3 : 2, category, a.mine ? "child" : "parent", a.at - 3600_000, a.at);
  const event = (actor: "child" | "parent", type: string, version: number, at: number) =>
    run(db, "INSERT INTO task_events (id, task_id, family_id, child_id, actor, type, version_after, at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)", `evt_${id}_${version}`, id, familyId, childId, actor, type, version, at);
  event("child", "child_report_done", 2, a.at);
  if (confirmed) event("parent", "parent_confirm", 3, a.at + 60_000);
}

function entry(db: Db, childId: string, a: Act): void {
  const parent = a.kind === "ghi", mood = a.kind === "tam_trang";
  run(db, "INSERT INTO journal_entries (id, family_id, child_id, author, kind, aspect, mood, text, visibility, happened_on, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    `jrn_${a.id}`, familyId, childId, parent ? "parent" : "child", mood ? "mood" : "moment", parent ? "ki_nang" : "tam_tu", a.mood ?? null, a.text ?? "", parent ? "shared" : "parents", a.day, a.at, a.at);
}

async function main() {
  const [path, today] = process.argv.slice(2);
  if (!path) throw new Error("Cần chỉ định database: node scripts/seed-journey.ts <đường-dẫn.sqlite> [YYYY-MM-DD]");
  if (today && !/^\d{4}-\d{2}-\d{2}$/.test(today)) throw new Error("Ngày phải dạng YYYY-MM-DD");
  assertAllowed();
  if (existsSync(".env.local")) process.loadEnvFile(".env.local"); // chỉ để biết nhà cung cấp AI nào đang cấu hình
  assertAllowed();
  const db = openDb(resolve(path));
  migrate(db);
  const { acts } = await seedJourney(db, today);
  db.close();
  console.log(`Đã ghi ${acts} việc giả vào ${resolve(path)}. Ba mẹ: ${JOURNEY_DEMO.login} / ${JOURNEY_DEMO.pin}; Bống: ${JOURNEY_DEMO.childLogin} / ${JOURNEY_DEMO.childPin}; Tí: ${JOURNEY_DEMO.newChildLogin} / ${JOURNEY_DEMO.newChildPin} (dữ liệu giả).`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((e) => { console.error(e instanceof Error ? e.message : e); process.exitCode = 1; });
}
