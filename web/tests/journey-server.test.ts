// docs/39 nghiệm thu, phần máy chủ: qua route thật, nhà cung cấp AI giả. Dữ liệu giả.
import test from "node:test";
import assert from "node:assert/strict";
import { childCookie, ctx, errCode, fullSetup, getDb, mkReq, newChild, parentLogin, requirePrincipal } from "./helpers-a.ts";

Object.assign(process.env, { LAC_AI_MODE: "live", LAC_AI_KEY: "test-key", LAC_AI_PROVIDER: "deepseek" });
const { registerCompanionProvider } = await import("../server/companion/ai/provider.ts");
const { all, get, run } = await import("../server/db/index.ts");
const playRoute = await import("../app/api/lac/journey/play/route.ts");
const { setClock } = await import("../server/clock.ts");
const journey = await import("../app/api/lac/journey/route.ts");
const dayRoute = await import("../app/api/lac/journey/day/route.ts");
const helloRoute = await import("../app/api/lac/journey/hello/route.ts");
const chatRoute = await import("../app/api/lac/chat/route.ts");
const gamesRoute = await import("../app/api/lac/games/route.ts");
const tutorRoute = await import("../app/api/tutor/route.ts");
const answerRoute = await import("../app/api/tutor/[lessonId]/answer/route.ts");
const help = await import("../app/api/tutor/[lessonId]/help/route.ts");
const mine = await import("../app/api/journal/mine/route.ts");
const tasksRoute = await import("../app/api/tasks/route.ts");
const actions = await import("../app/api/tasks/[taskId]/actions/route.ts");
const consents = await import("../app/api/family/children/[childId]/consents/route.ts");
const del = await import("../server/consent/service.ts");
const { find } = await import("../server/tutor/store.ts");
const { values } = await import("../lib/tutor/check.ts");
const { fmt } = await import("../lib/tutor/num.ts");
const { resetJourneyRate, WRITE_LIMIT, DAY_CAP, topicOf } = await import("../server/lac/journey.ts");
const { SAMPLES } = await import("../lib/xuong/samples.ts");
type DayView = import("../lib/lac/journey.ts").DayView;
type JourneyView = import("../lib/lac/journey.ts").JourneyView;
const tree = (p: import("../lib/lac/journey.ts").Plant) => { assert.ok(p.form === "cay"); return p; };

const db = getDb();
let reply = "noi\nTrời xanh vì nắng bị tán ra.";
registerCompanionProvider({
  complete: async () => ({ solvable: false, finals: [] }),
  async *stream() { yield reply; },
} as never);

const ALL = ["guidance", "companion", "companion_ai", "growth_journal"];
let k = 0;
const newKey = () => `journey-key-${++k}-000000`;
const send = (method: string, cookie: string, body?: unknown, url?: string, key?: string) => {
  const r = mkReq(method, body, cookie, undefined, url);
  if (key) r.headers.set("idempotency-key", key);
  return r;
};
const setup = async (purposes = ALL) => { resetJourneyRate(); const s = await fullSetup(purposes); return { ...s, parent: await s.parentCookie() }; };
const rows = (childId: string) => all<{ kind: string; label: string; skill: string | null; field: string | null; ok: number | null; alone: number | null; ref: string | null }>(db, "SELECT kind, label, skill, field, ok, alone, ref FROM lac_activity WHERE child_id = ? ORDER BY at, rowid", childId);
const ask = async (cookie: string, text: string, history: unknown[] = []) => {
  const r = await chatRoute.POST(mkReq("POST", { text, history }, cookie), undefined);
  return await r.text();
};
const openLesson = async (cookie: string, text: string) => {
  const r = await tutorRoute.POST(mkReq("POST", { text }, cookie), undefined);
  const body = (await r.json()) as { kind: string; lesson: { id: string } };
  assert.equal(body.kind, "lesson", JSON.stringify(body));
  return body.lesson.id;
};
/** Trả lời mọi bước: đúng (lấy đáp án ở máy chủ), hoặc "xem" (xin chỉ luôn), hoặc dừng sau n bước. */
async function solve(cookie: string, id: string, mode: "right" | "show" = "right", steps = 99) {
  const p = requirePrincipal(mkReq("GET", undefined, cookie), { role: "child" });
  const lesson = find(p, id).state.lesson, vals = values(lesson);
  for (const st of lesson.steps.filter((s) => s.ask).slice(0, steps)) {
    const a = st.ask!;
    const value = mode === "show" ? null : a.kind === "number" ? fmt(vals.get(a.answer)!, lesson.nums.find((n) => n.id === a.answer)?.as).replaceAll(" ", "") : a.kind === "choice" ? a.answer : a.answer;
    const r = await answerRoute.POST(mkReq("POST", { step: st.id, value }, cookie), ctx({ lessonId: id }));
    assert.equal(r.status, 200);
    if (mode === "right") assert.equal(((await r.json()) as { ok: boolean }).ok, true, st.id);
  }
}
const view = async (cookie: string, childId?: string, q = "") => {
  const r = await journey.GET(send("GET", cookie, undefined, `http://x.test/api/lac/journey?${childId ? `child=${childId}&` : ""}${q}`), undefined);
  assert.equal(r.status, 200, await r.clone().text());
  return (await r.json()) as JourneyView;
};
const dayOf = async (cookie: string, childId?: string) => {
  const r = await dayRoute.GET(send("GET", cookie, undefined, `http://x.test/api?${childId ? `child=${childId}` : ""}`), undefined);
  assert.equal(r.status, 200, await r.clone().text());
  return (await r.json()) as DayView;
};
const post = (cookie: string, body: Record<string, unknown>) => journey.POST(mkReq("POST", body, cookie), undefined);
const playBody = (extra: Record<string, unknown> = {}): Record<string, unknown> => ({ kind: "van", key: newKey(), brain: "luat", level: 2, won: true, errors: 0, gameId: "mau-dino", seed: ++k, ...extra });
const start = async (cookie: string, b: Record<string, unknown>) => playRoute.POST(mkReq("POST", { key: b.key, brain: b.brain, level: b.level, ...(b.gameId ? { gameId: b.gameId } : {}) }, cookie), undefined);
/** Một ván đúng đường: xin mã, chơi đủ lâu (lùi giờ bắt đầu thay vì đợi), rồi báo kết quả. */
const play = async (cookie: string, extra: Record<string, unknown> = {}) => {
  const b = playBody(extra), r = await start(cookie, b);
  const ticket = r.status === 201 ? ((await r.json()) as { ticket: string }).ticket : undefined;
  if (ticket) run(db, "UPDATE lac_play SET at = at - 60000 WHERE id = ?", ticket);
  return post(cookie, { ...b, ...(ticket ? { ticket } : {}) });
};
const spec = () => ({ ...SAMPLES[0].spec, title: "Mèo Hứng Sao" });
const saveGame = (cookie: string, body: Record<string, unknown>) => gamesRoute.PUT(mkReq("PUT", body, cookie), undefined);
async function reportTask(s: { parent: string; child: string; childId: string }, title: string, confirm: boolean) {
  let cur = (await (await tasksRoute.POST(send("POST", s.parent, { child_id: s.childId, title, category: "viec_nha", due_date: new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10) }, undefined, newKey()), undefined)).json()) as { id: string; version: number; status: string };
  const act = async (cookie: string, action: string) => {
    const r = await actions.POST(send("POST", cookie, { action, expected_version: cur.version, client_action_id: newKey() }), ctx({ taskId: cur.id }));
    assert.equal(r.status, 200, await r.clone().text());
    cur = await r.json();
  };
  if (cur.status === "draft") await act(s.parent, "assign");
  await act(s.child, "start");
  await act(s.child, "child_report_done");
  if (confirm) await act(s.parent, "parent_confirm");
}

test("một ngày: hỏi, làm bài, dựng và chơi trò, báo việc, chọn tâm trạng đều tự hiện, đúng thứ tự, cho cả con và ba mẹ", async () => {
  const s = await setup();
  await ask(s.child, "Vì sao trời màu xanh?");
  await solve(s.child, await openLesson(s.child, "48 x 6 = ?"));
  const game = (await (await saveGame(s.child, { spec: spec(), sprites: {}, best: 0 })).json()) as { id: string };
  await saveGame(s.child, { id: game.id, spec: spec(), sprites: {}, best: 3, played: true }); // lưu lại không đẻ thêm
  assert.equal((await play(s.child, { gameId: game.id })).status, 201);
  await reportTask(s, "Quét nhà", false);
  assert.equal((await mine.POST(send("POST", s.child, { kind: "mood", mood: "vui" }, undefined, newKey()), undefined)).status, 201);
  assert.equal((await mine.POST(send("POST", s.child, { kind: "mood", mood: "met", text: "Hơi mệt." }, undefined, newKey()), undefined)).status, 201);

  const mineDay = await dayOf(s.child);
  assert.deepEqual(mineDay.acts.map((a) => a.kind), ["hoi", "bai", "tro", "van", "viec", "tam_trang", "tam_trang"]);
  assert.equal(mineDay.acts[0].label, "Vì sao trời xanh?");
  assert.equal(mineDay.acts[0].field, "troi_dat");
  assert.deepEqual([mineDay.acts[1].skill, mineDay.acts[1].ok, mineDay.acts[1].alone], ["toan.nhan", true, true]);
  assert.ok(mineDay.acts[1].variant);
  assert.equal(mineDay.acts[3].label, "Mèo Hứng Sao");
  assert.equal(mineDay.acts[4].ok, undefined, "con báo chưa phải ba mẹ xác nhận");
  assert.equal(mineDay.acts[4].skill, undefined);
  assert.equal(mineDay.acts[4].cat, "viec_nha");
  assert.deepEqual(mineDay.moods.map((m) => [m.mood, m.text]), [["vui", undefined], ["met", "Hơi mệt."]], "mọi lần trong ngày, không lấy lần cuối làm đại diện");
  assert.ok(mineDay.ask);

  const parent = await parentLogin(s.login);
  const theirs = await dayOf(parent, s.childId);
  assert.deepEqual(theirs.acts.map((a) => a.id), mineDay.acts.map((a) => a.id));
  const month = await view(parent, s.childId);
  assert.equal(month.on, true);
  assert.deepEqual(month.plants.map((p) => p.skill).sort(), ["lam.tro", "nghi.phan_loai", "toan.nhan"]);
  assert.equal(month.curious[0].field, "troi_dat");
  assert.deepEqual(month.feelings.map((f) => f.mood), ["vui", "met"]);

  const hello = (await (await helloRoute.GET(send("GET", s.child), undefined)).json()) as { hello: { text: string }; next: { text: string; open: { kind: string; ref: string } }[] };
  assert.ok(hello.hello.text.startsWith("Hôm nay"), hello.hello.text);
  assert.ok(hello.next.length >= 1 && hello.next.length <= 3);
  assert.ok(hello.next.some((n) => n.open.kind === "game" && n.open.ref === game.id));
});

test("chuyện buồn, riêng tư, nguy hiểm, tán gẫu: không có dấu vết nào", async () => {
  const s = await setup();
  reply = "noi\nMình nghe con đây.";
  for (const text of [
    "Con buồn quá, bạn thân nghỉ chơi với con rồi", "Vì sao mẹ hay mắng con?", "Tớ sợ lắm, vì sao trời lại có sấm?", "Ba mẹ con ly hôn thì sao?",
    "Không ai chơi với con", "Con bị bắt nạt ở lớp", "Số điện thoại mẹ là 0912345678", "Chào Lạc nha", "Hôm nay con ăn kem đó", "Bạn ấy là ai thế?",
  ]) await ask(s.child, text);
  // Câu nói tiếp ngay sau chuyện buồn cũng không ghi.
  await ask(s.child, "Thế là sao hả bạn, con mèo nhà mình chết rồi", [{ who: "con", text: "Con khóc cả tối" }]);
  assert.deepEqual(rows(s.childId), []);
  const parent = await s.parentCookie();
  const v = await view(parent, s.childId);
  assert.deepEqual([v.days, v.curious, v.plants, v.milestones], [[], [], [], []]);
  assert.ok(!JSON.stringify(v).includes("mắng"));
});

test("hỏi: chỉ lĩnh vực cố định và nhãn từ kho; không khớp kho thì chỉ tên lĩnh vực; nghi ngờ thì thôi; hỏi lại trong ngày không nhân đôi", async () => {
  const s = await setup();
  reply = "noi\nĐể mình kể nhé.";
  const at = (text: string, o: Partial<Parameters<typeof topicOf>[0]> = {}) => topicOf({ text, history: [], kind: "noi", maths: false, adult: false, ...o });
  assert.deepEqual(at("Con voi ăn gì thế, vì sao nó to thế nào?"), { field: "con_vat", label: "Con vật" });
  assert.equal(at("vi sao con voi to the"), null, "không dấu mà không khớp kho: nghi ngờ thì thôi");
  assert.equal(at("Con voi của tớ tên là Bo"), null, "không phải câu hỏi");
  assert.equal(at("Vì sao trời màu xanh?", { adult: true }), null);
  assert.equal(at("Vì sao trời màu xanh?", { kind: "ke" }), null);
  await ask(s.child, "Vì sao trời màu xanh?");
  await ask(s.child, "sao bầu trời xanh vậy?");
  assert.equal(rows(s.childId).length, 1);
  assert.ok(!JSON.stringify(rows(s.childId)).includes("vậy"), "không lưu câu con nói");
});

test("xem giải không lên bậc; làm lại cùng đề chỉ tính một lần; ba đề khác nhau ở hai ngày mới ra hoa và không mất", async () => {
  const s = await setup();
  const viewed = await openLesson(s.child, "36 x 7 = ?");
  await solve(s.child, viewed, "show", 1);
  assert.equal(rows(s.childId)[0].ref, "chi-xem");
  let v = await view(s.child);
  assert.deepEqual(v.plants, [], "chỉ xem thì chưa có cây");
  const d = await dayOf(s.child);
  assert.equal(d.acts[0].skill, undefined);

  // Làm lại ĐÚNG đề vừa xem giải thì không phải tự làm; đề số khác thì tính (kiểm ở dưới).
  await solve(s.child, await openLesson(s.child, "36 x 7 = ?"));
  assert.deepEqual(rows(s.childId).map((r) => r.alone), [0, 0]);
  const DAY = 86_400_000, base = Date.now();
  try {
    // Ngày sau (vẫn trong hạn phiên): cùng đề ba lần chỉ là một bằng chứng.
    for (const [ahead, problems] of [[1, ["24 x 3 = ?", "24 x 3 = ?", "24 x 3 = ?"]], [2, ["31 x 4 = ?"]]] as const) {
      setClock(() => base + ahead * DAY);
      const child = await childCookie(await parentLogin(s.login), s.childId);
      for (const t of problems) await solve(child, await openLesson(child, t));
    }
    setClock(() => base + 3 * DAY);
    const parent = await parentLogin(s.login);
    v = await view(parent, s.childId, "");
    let nhan = tree(v.plants.find((p) => p.skill === "toan.nhan")!);
    assert.equal(nhan.stage, 2, nhan.line);
    const child = await childCookie(parent, s.childId);
    await solve(child, await openLesson(child, "52 x 6 = ?"));
    nhan = tree((await view(child)).plants.find((p) => p.skill === "toan.nhan")!);
    assert.equal(nhan.stage, 3, nhan.line);
    assert.equal(nhan.best!.level, 2);
    // Đề khó hơn mà chưa được: không "còn vướng", hoa vẫn còn.
    const hard = await openLesson(child, "214 x 36 = ?");
    const p = requirePrincipal(mkReq("GET", undefined, child), { role: "child" });
    const step = find(p, hard).state.lesson.steps.find((x) => x.ask?.kind === "number")!;
    for (const st of find(p, hard).state.lesson.steps.filter((x) => x.ask)) {
      if (st.id !== step.id) await answerRoute.POST(mkReq("POST", { step: st.id, value: st.ask!.kind === "choice" ? st.ask!.answer : null }, child), ctx({ lessonId: hard }));
      else { await answerRoute.POST(mkReq("POST", { step: st.id, value: "1" }, child), ctx({ lessonId: hard })); break; }
    }
    nhan = tree((await view(child)).plants.find((p) => p.skill === "toan.nhan")!);
    assert.deepEqual([nhan.stage, nhan.trying], [3, 3], nhan.line);
  } finally { setClock(); }
});

test("bài tự làm: đáp án con gõ được sai tối đa 1 lần; sai 2 lần, xin gợi ý hay câu chọn có sẵn thì không", async () => {
  const s = await setup();
  const attempt = async (text: string, wrong: number, hint = false) => {
    const id = await openLesson(s.child, text);
    const p = requirePrincipal(mkReq("GET", undefined, s.child), { role: "child" });
    const lesson = find(p, id).state.lesson, asks = lesson.steps.filter((x) => x.ask), last = asks[asks.length - 1];
    await solve(s.child, id, "right", asks.length - 1);
    if (hint) await help.POST(mkReq("POST", { step: last.id, mode: "split" }, s.child), ctx({ lessonId: id }));
    for (let i = 0; i < wrong; i++) await answerRoute.POST(mkReq("POST", { step: last.id, value: String(90001 + i) }, s.child), ctx({ lessonId: id }));
    const value = fmt(values(lesson).get((last.ask as { answer: string }).answer)!);
    await answerRoute.POST(mkReq("POST", { step: last.id, value }, s.child), ctx({ lessonId: id }));
    return { typed: last.ask!.kind === "number", row: rows(s.childId).at(-1)! };
  };
  const one = await attempt("48 x 6 = ?", 1);
  assert.ok(one.typed);
  assert.deepEqual([one.row.ok, one.row.alone], [1, 1]);
  const two = await attempt("57 x 4 = ?", 2);
  assert.deepEqual([two.row.ok, two.row.alone], [1, 0]);
});

test("bấm bừa không lên hoa: thắng nhiều lỗi, ván ít hơn 3 câu đố, thiếu số liệu, có gợi ý đều không tính tự làm", async () => {
  const s = await setup();
  await play(s.child, { errors: 2 });
  await play(s.child, { gameId: "mau-meo", brain: "duong", level: 1 }); // bàn chỉ có 2 câu đố
  await play(s.child, { gameId: undefined, puzzles: 9 }); // không tìm ra trò: không tin số trình duyệt gửi
  await play(s.child, { errors: undefined });
  await play(s.child, { seed: undefined });
  await play(s.child, { hint: true });
  await play(s.child, { won: false, errors: 3 });
  await play(s.child, { errors: 1 });
  assert.deepEqual(rows(s.childId).map((r) => r.alone), [0, 0, 0, 0, 0, 0, 0, 1]);
  // Trò đã cất: số câu đố do máy chủ tính, không tin trình duyệt. Đề tự ra chỉ một bàn.
  const own = await setup();
  const custom = { ...SAMPLES[0].spec, title: "Đề của con", brain: { t: "tinh", op: "cong", max: 40 }, kind: "chay", custom: { t: "chay", seed: 7, start: 3, target: 20 } };
  const saved = (await (await saveGame(own.child, { spec: custom, sprites: {}, best: 0 })).json()) as { id: string };
  await play(own.child, { gameId: saved.id, brain: "tinh", puzzles: 9 });
  assert.equal(rows(own.childId).at(-1)!.alone, 0);
  const DAY = 86_400_000, base = Date.now();
  const other = await setup();
  try {
    for (const ahead of [0, 1]) {
      setClock(() => base + ahead * DAY);
      const child = await childCookie(await parentLogin(other.login), other.childId);
      for (let i = 0; i < 3; i++) await play(child, { seed: undefined, brain: "tinh", gameId: undefined });
    }
    setClock(() => base + DAY);
    const tinh = (await view(await parentLogin(other.login), other.childId)).plants[0];
    assert.equal(tree(tinh).stage, 2, "không rõ bàn nào thì không tính tự làm");
    assert.ok(rows(other.childId).every((r) => r.alone === 0));
  } finally { setClock(); }
});

test("POST: kẹp giá trị, chống ghi lặp bằng key, giới hạn tần suất, không nhận bài và mã trò của người khác", async () => {
  const s = await setup();
  const key = newKey();
  assert.equal((await play(s.child, { key, level: 99, errors: -5, seed: 1 })).status, 201);
  assert.equal((await play(s.child, { key, level: 1, seed: 2 })).status, 200);
  assert.deepEqual(all(db, "SELECT level FROM lac_activity WHERE child_id = ?", s.childId).map((r) => (r as { level: number }).level), [5]);
  assert.equal((await post(s.child, { kind: "bai", key: newKey() })).status, 422);
  assert.equal((await play(s.child, { brain: "la" })).status, 400);
  assert.equal((await play(s.child, { won: "có" })).status, 400);
  const other = await setup();
  const theirs = (await (await saveGame(other.child, { spec: spec(), sprites: {}, best: 0 })).json()) as { id: string };
  await play(s.child, { gameId: theirs.id });
  assert.ok(rows(s.childId).every((r) => r.ref !== theirs.id && r.label !== "Mèo Hứng Sao"));
  resetJourneyRate();
  for (let i = 0; i < WRITE_LIMIT; i++) assert.equal((await play(s.child)).status, 201);
  assert.equal((await play(s.child)).status, 429);
  resetJourneyRate();
});

test("đề con tự ra chỉ tính một lần dù vừa lưu vào kệ vừa gọi POST; trò mẫu nguyên bản không tính là con dựng", async () => {
  const s = await setup();
  await saveGame(s.child, { spec: SAMPLES[0].spec, sprites: {}, best: 0 });
  assert.deepEqual(rows(s.childId), []);
  const own = { ...SAMPLES[0].spec, title: "Đề của con", brain: { t: "tinh", op: "cong", max: 40 }, kind: "chay", custom: { t: "chay", seed: 7, start: 3, target: 20 } };
  const saved = await saveGame(s.child, { spec: own, sprites: {}, best: 0 });
  assert.equal(saved.status, 200, await saved.clone().text());
  await post(s.child, { kind: "de", key: newKey(), brain: "tinh" });
  assert.deepEqual(rows(s.childId).map((r) => [r.kind, r.label]), [["de", "Đề cổng số"]]);
});

test("nhà khác và con khác không đọc được; chưa đồng ý thì không ghi, không hiện", async () => {
  const a = await setup();
  await ask(a.child, "Vì sao trời màu xanh?");
  const b = await setup();
  for (const route of [journey, dayRoute]) assert.equal((await route.GET(send("GET", b.parent, undefined, `http://x.test/api?child=${a.childId}`), undefined)).status, 404);
  assert.equal((await journey.GET(send("GET", b.child, undefined, `http://x.test/api?child=${a.childId}`), undefined)).status, 404);
  const sib = await childCookie(await parentLogin(a.login), await newChild(await parentLogin(a.login), ALL));
  assert.equal((await journey.GET(send("GET", sib, undefined, `http://x.test/api?child=${a.childId}`), undefined)).status, 404);
  assert.deepEqual((await view(sib)).days, []);

  const off = await setup(["guidance", "companion", "companion_ai"]);
  await ask(off.child, "Vì sao trời màu xanh?");
  await saveGame(off.child, { spec: spec(), sprites: {}, best: 0 });
  await solve(off.child, await openLesson(off.child, "48 x 6 = ?"));
  assert.equal(await errCode(await play(off.child)), "purpose_denied");
  assert.deepEqual(rows(off.childId), []);
  const v = await view(off.child);
  assert.deepEqual([v.on, v.days], [false, []]);
  assert.deepEqual(await (await helloRoute.GET(send("GET", off.child), undefined)).json(), { hello: null, next: [] });
  assert.equal((await view(await off.parentCookie(), off.childId)).on, false);
});

test("tắt quyền thì xóa và ngừng ghi; bật lại không hồi sinh; xóa hồ sơ con và xóa nhà đều xóa", async () => {
  const s = await setup();
  await ask(s.child, "Vì sao trời màu xanh?");
  assert.equal(rows(s.childId).length, 1);
  let parent = await s.parentCookie();
  const toggle = (granted: boolean) => consents.PUT(mkReq("PUT", { purpose: "growth_journal", granted }, parent), ctx({ childId: s.childId }));
  assert.equal((await toggle(false)).status, 200);
  assert.equal(rows(s.childId).length, 0);
  assert.equal((await toggle(true)).status, 200);
  assert.deepEqual((await view(parent, s.childId)).days, []);
  // Phiên con cũ đã hết hiệu lực: không ghi thêm được.
  assert.equal((await play(s.child)).status, 401);
  const child = await childCookie(parent, s.childId);
  await play(child);
  assert.equal(rows(s.childId).length, 1);
  parent = await parentLogin(s.login);
  const p = requirePrincipal(mkReq("GET", undefined, parent), { role: "parent" });
  const done = await del.processDeletion(db, del.createDeletionRequest(db, p, s.childId, { scope: "child_all" }).id);
  assert.equal(done.status, "done", JSON.stringify(done.steps));
  assert.equal(rows(s.childId).length, 0);

  const t = await setup();
  await play(t.child);
  const family = get<{ family_id: string }>(db, "SELECT family_id FROM children WHERE id = ?", t.childId)!.family_id;
  db.prepare("DELETE FROM families WHERE id = ?").run(family);
  assert.equal(rows(t.childId).length, 0);
});

test("ngày tính theo giờ Việt Nam", async () => {
  const s = await setup();
  try {
    setClock(() => Date.parse("2030-03-01T16:59:00Z"));
    let child = await childCookie(await parentLogin(s.login), s.childId);
    await play(child);
    setClock(() => Date.parse("2030-03-01T17:01:00Z"));
    child = await childCookie(await parentLogin(s.login), s.childId);
    await play(child);
    assert.deepEqual((await view(child)).days.map((d) => [d.day, d.n]), [["2030-03-01", 1], ["2030-03-02", 1]]);
  } finally { setClock(); }
});

test("đề số khác sau khi xem lời giải vẫn tính tự làm", async () => {
  const s = await setup();
  await solve(s.child, await openLesson(s.child, "36 x 7 = ?"), "show", 1);
  await solve(s.child, await openLesson(s.child, "43 x 6 = ?"));
  assert.deepEqual(rows(s.childId).map((r) => r.alone), [0, 1]);
});

test("mã ván: số câu đố và loại nghĩ từ trò mẫu hay trò đã cất; ván nhanh hay không có mã thì chỉ là đã làm đúng; một mã ghi một lần; lưu số lỗi", async () => {
  const s = await setup();
  const last = () => get<{ skill: string; ok: number; alone: number; level: number; errors: number | null; label: string; ref: string | null }>(db, "SELECT skill, ok, alone, level, errors, label, ref FROM lac_activity WHERE child_id = ? ORDER BY rowid DESC LIMIT 1", s.childId)!;
  // Nhanh bất thường: báo kết quả ngay sau khi xin mã.
  let b = playBody();
  let ticket = ((await (await start(s.child, b)).json()) as { ticket: string }).ticket;
  assert.equal((await post(s.child, { ...b, ticket })).status, 201);
  assert.deepEqual([last().ok, last().alone], [1, 0]);
  // Không có mã ván.
  await post(s.child, playBody({ errors: 1 }));
  assert.deepEqual([last().alone, last().errors], [0, 1]);
  // Đủ lâu: tự làm; loại nghĩ và mức theo mã ván, không theo lời báo sau.
  b = playBody();
  ticket = ((await (await start(s.child, b)).json()) as { ticket: string }).ticket;
  run(db, "UPDATE lac_play SET at = at - 60000 WHERE id = ?", ticket);
  await post(s.child, { ...b, brain: "tinh", level: 5, ticket });
  assert.deepEqual([last().skill, last().level, last().alone, last().errors], ["nghi.phan_loai", 2, 1, 0]);
  const before = rows(s.childId).length;
  assert.equal((await post(s.child, { ...b, key: newKey(), ticket })).status, 200);
  assert.equal(rows(s.childId).length, before, "gửi lại cùng mã ván không ghi đôi");
  // Trò cất sau lúc ván bắt đầu: nhận tên trò, nhưng ván đó không tính tự làm.
  b = playBody({ gameId: undefined, brain: "luat" });
  ticket = ((await (await start(s.child, b)).json()) as { ticket: string }).ticket;
  run(db, "UPDATE lac_play SET at = at - 60000 WHERE id = ?", ticket);
  const saved = (await (await saveGame(s.child, { spec: spec(), sprites: {}, best: 0 })).json()) as { id: string };
  await post(s.child, { ...b, gameId: saved.id, ticket });
  assert.deepEqual([last().label, last().ref, last().alone], ["Mèo Hứng Sao", saved.id, 1]);
  // Mã ván của bé khác không dùng được.
  const other = await setup();
  b = playBody();
  ticket = ((await (await start(other.child, b)).json()) as { ticket: string }).ticket;
  run(db, "UPDATE lac_play SET at = at - 60000 WHERE id = ?", ticket);
  await post(s.child, { ...playBody(), ticket });
  assert.equal(last().alone, 0);
  // Chưa đồng ý thì không cấp mã.
  const off = await setup(["guidance", "companion"]);
  assert.equal((await start(off.child, playBody())).status, 403);
});

test("client: gửi hỏng thì giữ lại và gửi lại đúng một kết quả; đổi người thì bỏ", async () => {
  const { startPlay, recordPlay, flushPlays } = await import("../lib/lac/journey-client.ts");
  const { setExpectedIdentity } = await import("../lib/api.ts");
  const sent: Record<string, unknown>[] = [];
  let down = true;
  const fake = (async (path: string, init: { body: string }) => {
    if (path.endsWith("/play")) return new Response(JSON.stringify({ ticket: "play_1" }), { status: 201 });
    if (down) throw new TypeError("offline");
    sent.push(JSON.parse(init.body) as Record<string, unknown>);
    return new Response(JSON.stringify({ recorded: true }), { status: 201 });
  }) as unknown as typeof fetch;
  const p = startPlay({ brain: "luat", level: 2, gameId: "mau-dino" }, fake);
  assert.equal(await recordPlay(p, { won: true, errors: 0, seed: 3 }, fake), false);
  down = false;
  await flushPlays(fake);
  await flushPlays(fake);
  assert.equal(sent.length, 1);
  assert.deepEqual([sent[0].ticket, sent[0].key, sent[0].gameId], ["play_1", p.key, "mau-dino"]);
  // Đổi trẻ trước khi gửi được: bỏ, không ghi nhầm người.
  setExpectedIdentity({ status: "child", familyId: "f", childId: "a", expiresAt: 1 } as never);
  down = true;
  const q = startPlay({ brain: "luat", level: 1 }, fake);
  await recordPlay(q, { won: true, errors: 0 }, fake);
  setExpectedIdentity({ status: "child", familyId: "f", childId: "b", expiresAt: 2 } as never);
  down = false;
  await flushPlays(fake);
  assert.equal(sent.length, 1);
  setExpectedIdentity(null);
});

test("tắt rồi bật lại quyền: ván xong trước lần bật không được ghi lại; trình duyệt bỏ khỏi hàng đợi", async () => {
  const s = await setup();
  const t0 = Date.now();
  try {
    const b = playBody();
    const ticket = ((await (await start(s.child, b)).json()) as { ticket: string }).ticket;
    // Ba mẹ tắt rồi bật lại sau đó một phút.
    setClock(() => t0 + 60_000);
    const parent = await parentLogin(s.login);
    for (const granted of [false, true]) assert.equal((await consents.PUT(mkReq("PUT", { purpose: "growth_journal", granted }, parent), ctx({ childId: s.childId }))).status, 200);
    setClock(() => t0 + 120_000);
    const child = await childCookie(await parentLogin(s.login), s.childId);
    // Ván xong lúc t0 (gửi muộn 120 giây).
    const late = await post(child, { ...b, ticket, ago: 120_000 });
    assert.equal(late.status, 409);
    assert.equal(rows(s.childId).length, 0);
    assert.equal((await post(child, playBody({ ago: 30_000 }))).status, 201, "ván xong sau khi bật lại thì ghi");
  } finally { setClock(); }

  const { startPlay, recordPlay, flushPlays } = await import("../lib/lac/journey-client.ts");
  let calls = 0, down = true;
  const fake = (async (path: string, init: { body: string }) => {
    if (path.endsWith("/play")) return new Response(JSON.stringify({ ticket: "play_1" }), { status: 201 });
    if (down) throw new TypeError("offline");
    calls++;
    assert.ok((JSON.parse(init.body) as { ago: number }).ago >= 0);
    return new Response(JSON.stringify({ error: { code: "stale_consent", message: "cũ" } }), { status: 409 });
  }) as unknown as typeof fetch;
  await recordPlay(startPlay({ brain: "luat", level: 1 }, fake), { won: true, errors: 0 }, fake);
  down = false;
  await flushPlays(fake);
  await flushPlays(fake);
  assert.equal(calls, 1, "bị từ chối thì bỏ, không gửi mãi");
});

test("chạm trần trong ngày: nói thật là không ghi", async () => {
  const s = await setup();
  const family = get<{ family_id: string }>(db, "SELECT family_id FROM children WHERE id = ?", s.childId)!.family_id;
  const today = new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10);
  for (let i = 0; i < DAY_CAP; i++) run(db, "INSERT INTO lac_activity (id, family_id, child_id, kind, label, dedupe, day, at) VALUES (?, ?, ?, 'hoi', 'x', ?, ?, ?)", `cap_${s.childId}_${i}`, family, s.childId, `cap:${i}`, today, Date.now());
  const r = await post(s.child, playBody());
  assert.deepEqual([r.status, await r.json()], [200, { recorded: false, replayed: false }]);
  const puzzle = await post(s.child, { kind: "de", key: newKey(), brain: "tinh" });
  assert.equal(((await puzzle.json()) as { recorded: boolean }).recorded, false);
  assert.equal(rows(s.childId).length, DAY_CAP);
});
