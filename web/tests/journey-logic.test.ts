// docs/39: luật thuần của Hành trình và bộ dữ liệu giả 60 ngày.
import test from "node:test";
import assert from "node:assert/strict";
import { addDays, aloneWin, dayViewOf, freshProblem, journeyViewOf, lessonSkill, nextFor, pairsOf, plantsOf, GROUPS, type Act, type Plant } from "../lib/lac/journey.ts";
const tree = (p: Plant) => { assert.ok(p.form === "cay"); return p; };
import { demoActs, demoJourney, DEMO_TODAY } from "../lib/lac/journey-client.ts";
import { openText } from "../lib/tutor/open.ts";
import { openDb, migrate, get, all } from "../server/db/index.ts";
import { seedJourney, JOURNEY_DEMO } from "../scripts/seed-journey.ts";

let n = 0;
const at = (day: string) => Date.parse(`${day}T19:00:00+07:00`);
const van = (day: string, level: number, ok: boolean, alone = ok, variant = `v${++n}`): Act =>
  ({ id: `a${++n}`, kind: "van", day, at: at(day) + n, skill: "nghi.tinh", label: "Cổng số", level, ok, alone, variant, ref: "g1", by: "app" });

test("dữ liệu giả 60 ngày: đủ sáu nhóm, Sáng tạo và Tự lập là danh sách không có bậc, có ngày trống", () => {
  const d = demoJourney();
  const v = d.view();
  assert.deepEqual([...new Set(v.plants.map((p) => p.group))].sort(), GROUPS.map((g) => g.id).sort());
  for (const p of v.plants) {
    assert.equal(p.form, p.group === "sang_tao" || p.group === "tu_lap" ? "dem" : "cay");
    if (p.form === "dem") assert.ok(p.n > 0 && !("stage" in p) && !("best" in p));
    assert.doesNotMatch(p.line, /%|điểm|giỏi|kém|thành thạo|lùi/);
  }
  assert.deepEqual(v.plants.filter((p) => p.group === "suy_luan" || p.group === "ke_hoach").map((p) => p.name), ["Suy luận · Phá án", "Lập kế hoạch · Trò vẽ đường"]);
  assert.ok(v.plants.some((p) => p.form === "cay" && p.best) && v.plants.some((p) => p.form === "cay" && p.trying));
  assert.ok(v.feelings.length >= 5);
  for (const day of v.days) assert.deepEqual(Object.keys(day).sort(), ["day", "kinds", "n"], "không gán tâm trạng cho cả ngày");
  assert.ok(v.days.length < 50, "có ngày không chia sẻ, không làm gì");
  assert.ok(v.milestones.length && v.pairs.length && d.next.length && d.hello);
  assert.deepEqual(demoActs(), demoActs(), "cố định");
  assert.deepEqual(journeyViewOf([], "2026-01-01", "2026-01-31").plants, []);
  assert.deepEqual(nextFor([], at(DEMO_TODAY)), []);
});

test("trò tự làm: thắng, từ 3 câu đố, sai tối đa 1, không gợi ý; thiếu số nào thì không", () => {
  assert.equal(aloneWin(3, 0), true);
  assert.equal(aloneWin(3, 1), true);
  assert.equal(aloneWin(3, 2), false);
  assert.equal(aloneWin(2, 0), false);
  assert.equal(aloneWin(null, 0), false);
  assert.equal(aloneWin(3, null), false);
  assert.equal(aloneWin(3, 0, true), false);
});

test("hoa: ba đề khác nhau, hai ngày, cùng mức trở lên; lặp đề và thiếu dấu vân không tính; là sự kiện có ngày, không mất", () => {
  const same = [van("2026-01-01", 2, true, true, "x"), van("2026-01-02", 2, true, true, "x"), van("2026-01-03", 2, true, true, "x")];
  assert.equal(tree(plantsOf(same)[0]).stage, 2);
  assert.equal(tree(plantsOf([1, 2, 3].map(() => van("2026-01-01", 2, true)))[0]).stage, 2, "một ngày chưa đủ");
  const blind = [1, 2, 3].map((d) => ({ ...van(`2026-01-0${d}`, 2, true), variant: undefined }));
  assert.equal(tree(plantsOf(blind)[0]).stage, 2);
  const mixed = [van("2026-12-12", 2, true), van("2026-12-13", 1, true), van("2026-12-13", 3, true), van("2026-12-14", 2, true)];
  const p = tree(plantsOf(mixed)[0]);
  assert.deepEqual(p.best, { level: 2, from: "2026-12-12", to: "2026-12-14", kept: false });
  assert.equal(p.line, "12–14/12, con tự làm đúng 3 đề khác nhau");
  // Trượt ở mức khó hơn: "đang thử", không nói thụt lùi; trượt mức đã qua thì hoa vẫn còn.
  const hard = tree(plantsOf([...mixed, van("2026-12-20", 4, false)])[0]);
  assert.deepEqual([hard.stage, hard.trying], [3, 4]);
  assert.match(hard.line, /đang thử mức 4/);
  const easy = tree(plantsOf([...mixed, van("2026-12-20", 1, false)])[0]);
  assert.deepEqual([easy.stage, easy.trying, easy.best?.to], [3, undefined, "2026-12-14"]);
});

test("dấu 'sau một tuần': tự làm đúng một đề MỚI, cùng mức hoặc cao hơn, cách ngày đạt hoa ít nhất 7 ngày", () => {
  const flower = [van("2026-01-01", 2, true, true, "a"), van("2026-01-02", 2, true, true, "b"), van("2026-01-03", 2, true, true, "c")];
  const kept = (...more: Act[]) => tree(plantsOf([...flower, ...more])[0]).best!.kept;
  assert.equal(kept(van("2026-01-09", 2, true)), false, "mới 6 ngày sau ngày đạt hoa");
  assert.equal(kept(van("2026-01-10", 2, true)), true);
  assert.equal(kept(van("2026-01-10", 1, true)), false, "mức thấp hơn");
  assert.equal(kept(van("2026-01-10", 2, true, false)), false, "không tự làm");
  assert.equal(kept(van("2026-01-10", 2, true, true, "a")), false, "đề cũ");
  assert.equal(kept(van("2026-01-03", 2, false, false, "d"), van("2026-01-10", 2, true, true, "d")), false, "đề đã gặp trước đó");
});

test("Hồi đó ↔ Bây giờ không bao giờ ghép ra vẻ thụt lùi", () => {
  assert.deepEqual(pairsOf([van("2026-01-01", 3, true), van("2026-01-20", 1, true)]), []);
  assert.deepEqual(pairsOf([van("2026-01-01", 2, true), van("2026-01-20", 2, false)]), []);
  const up = pairsOf([van("2026-01-01", 1, false), van("2026-01-20", 3, true)]);
  assert.deepEqual([up[0].then.level, up[0].now.level], [1, 3]);
});

test("tiếp nối: nối với việc thật, tối đa 3, không lặp một câu hai ngày liền, đề mới máy đọc được", () => {
  const acts = demoActs();
  let before: string[] = [];
  for (const x of nextFor(acts, at(DEMO_TODAY) + 3600_000)) assert.ok(x.open && ["game", "lesson", "idea"].includes(x.open.kind) && x.open.ref);
  for (const p of demoJourney().view().plants) if (p.next) assert.ok(p.next.text && p.next.open.ref);
  for (let i = 0; i < 10; i++) {
    const texts = nextFor(acts, at(addDays(DEMO_TODAY, i)) + 3600_000).map((x) => x.text);
    assert.ok(texts.length <= 3);
    assert.deepEqual(texts.filter((t) => before.includes(t)), []);
    before = texts;
  }
  for (const k of ["cong", "tru", "nhan", "chia"]) for (let i = 0; i < 40; i++) {
    const problem = freshProblem(`toan.${k}`, addDays("2026-01-01", i))!;
    const found = openText(problem);
    assert.ok(found?.kind === "lesson", problem);
    assert.equal(lessonSkill(found.lesson.kind, found.lesson.subject), `toan.${k}`, problem);
  }
});

test("tâm trạng: giữ đủ từng lần trong ngày; 'Những lúc con kể' chỉ có lần thật", () => {
  assert.deepEqual(dayViewOf(demoActs(), DEMO_TODAY).moods.map((m) => m.mood), ["vui", "met"]);
  const v = demoJourney().view();
  assert.deepEqual(v.feelings.filter((f) => f.day === DEMO_TODAY).map((f) => f.mood), ["vui", "met"]);
  assert.equal(v.feelings.length, demoActs().filter((a) => a.kind === "tam_trang").length);
});

test("câu hỏi tối nay mời kể cách làm, không kiểm tra lỗi", () => {
  const failed = [van("2026-01-01", 3, false)];
  assert.equal(dayViewOf(failed, "2026-01-01").ask, null);
  assert.match(dayViewOf([van("2026-01-01", 3, true)], "2026-01-01").ask!, /bằng cách nào/);
});

test("seed ghi đúng database được chỉ định, chạy lại không nhân đôi", async () => {
  const db = openDb(":memory:");
  migrate(db);
  const a = await seedJourney(db, "2026-12-26");
  await seedJourney(db, "2026-12-26");
  const count = (t: string) => get<{ n: number }>(db, `SELECT COUNT(*) AS n FROM ${t} WHERE child_id = ?`, JOURNEY_DEMO.childId)!.n;
  assert.equal(count("lac_activity") + count("journal_entries") + count("tasks"), a.acts);
  assert.ok(count("lac_games") > 0);
  assert.equal(all(db, "SELECT 1 FROM families").length, 1);
  db.close();
});

test("đề số khác: bộ giải đọc được, đúng dạng, đúng cỡ số, ở mọi ngày và mức", async () => {
  const { openText } = await import("../lib/tutor/open.ts");
  const { freshProblem, lessonSkill, numberLevel, addDays } = await import("../lib/lac/journey.ts");
  for (const skill of ["toan.cong", "toan.tru", "toan.nhan", "toan.chia", "toan.phan_so", "toan.hinh"]) {
    for (let level = 1; level <= 5; level++) for (let d = 0; d < 30; d++) {
      const text = freshProblem(skill, addDays("2026-12-01", d), level)!;
      const opened = openText(text);
      assert.ok(opened?.kind === "lesson", `${skill} mức ${level}: ${text}`);
      assert.equal(lessonSkill(opened.lesson.kind, opened.lesson.subject), skill, text);
      const given = opened.lesson.nums.flatMap((n) => ("quote" in n ? [Number(n.value.replace(",", "."))] : []));
      // Phân số và hình học không đo được bằng cỡ số ở các mức cao; bốn phép tính thì đúng mức.
      if (skill !== "toan.phan_so" && skill !== "toan.hinh") assert.equal(numberLevel(given), level, text);
      else assert.ok(numberLevel(given) <= Math.max(2, level), text);
    }
  }
});

test("lời chào và việc tiếp nối mở đúng bài, đúng mức; câu về điều con hỏi không gượng", async () => {
  const { helloOf, nextFor } = await import("../lib/lac/journey.ts");
  const at = Date.parse("2026-12-25T10:00:00+07:00"), now = at + 86_400_000;
  const act = (o: Record<string, unknown>) => ({ id: "x", at, day: "2026-12-25", by: "app" as const, label: "Bàn", ...o }) as never;
  const van = helloOf([act({ kind: "van", skill: "nghi.suy_luan", level: 2, ok: true, ref: "mau-ca" })], "2026-12-26")!;
  assert.deepEqual(van.open, { kind: "game", ref: "mau-ca", level: 3 });
  const bai = helloOf([act({ kind: "bai", skill: "toan.nhan", level: 3, ok: true })], "2026-12-26")!;
  assert.deepEqual([bai.open!.kind, bai.open!.level], ["lesson", 3]);
  assert.match(bai.open!.ref, /^\d{3} x \d = \?$/);
  const hoi = act({ kind: "hoi", field: "con_vat", label: "Vì sao mèo kêu rừ rừ?" });
  for (const t of [now, now + 86_400_000]) {
    const n = nextFor([hoi], t)[0];
    assert.doesNotMatch(n.text, /thủ phạm|"/);
    assert.equal(n.open.kind, "idea");
  }
});

test("đúng mà chưa đủ căn cứ tự làm thì ghi Đã làm đúng", async () => {
  const { actLine, plantsOf } = await import("../lib/lac/journey.ts");
  const a = { id: "1", kind: "bai" as const, at: 1, day: "2026-12-01", skill: "toan.cong", label: "Phép cộng", ok: true, alone: false, by: "app" as const };
  assert.equal(actLine(a), "Đã làm đúng: Phép cộng");
  assert.equal(plantsOf([a])[0].line, "Đã làm đúng");
});

test("vườn buổi này chỉ ở trong bộ nhớ trang: đổi trẻ, đổi quyền, trả máy là mất; không đụng storage", async () => {
  const session = await import("../components/journey/session.ts");
  const { setExpectedIdentity } = await import("../lib/api.ts");
  const g = globalThis as { window?: unknown };
  // Đụng vào storage là ném lỗi, nên bài này đỏ nếu có ai dùng lại.
  g.window = { dispatchEvent: () => true, get sessionStorage(): never { throw new Error("không dùng storage"); }, get localStorage(): never { throw new Error("không dùng storage"); } };
  const who = (childId: string, expiresAt: number) => setExpectedIdentity({ status: "child", familyId: "f", childId, expiresAt } as never);
  const play = () => session.noteSessionPlay({ brain: "luat", level: 2, won: true, errors: 0, seed: 1, puzzles: 3, label: "Bàn" });
  try {
    who("a", 1); play(); session.leaveForLac({ send: "x" });
    assert.equal(session.sessionActs().length, 1);
    who("b", 1);
    assert.deepEqual([session.sessionActs(), session.takeForLac()], [[], null]);
    play(); who("b", 2);
    assert.deepEqual(session.sessionActs(), []);
    play(); setExpectedIdentity(null);
    assert.deepEqual(session.sessionActs(), []);
  } finally { setExpectedIdentity(null); delete g.window; }
});
