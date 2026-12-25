// docs/31: Lạc đáp khi con hỏi tự do. Tất định, không lộ kết quả, không lưu câu hỏi. Dữ liệu giả.
import test from "node:test";
import assert from "node:assert/strict";
import { getDb, mkReq, ctx, fullSetup } from "./helpers-a.ts";
import { bank, photos } from "../lib/math.ts";
import { pictureOf, reply, retell } from "../server/learning/tutor.ts";
import { resolveProblemSpec } from "../server/learning/lesson-core.ts";
import { bits, canFindAsk, countNumbers, pieces } from "../lib/read-problem.ts";
import { speakable, understand, vnNumber } from "../lib/talk.ts";

const media = await import("../server/media/service.ts");
const lessonRoute = await import("../app/api/media/study-sessions/[sessionId]/lesson/route.ts");
const db = getDb();
const ASKS = ["con chưa hiểu đề", "vẽ cho con xem", "tại sao", "đáp án là gì", "13 + 4 bằng mấy", "làm hộ con", "tất cả là gì", "gấp là gì", "con mệt quá", "bạn là ai", "hôm nay trời đẹp", "xin chào"];

test("không lời đáp hay hình nào chứa kết quả của đề (trừ khi trùng số đã có trong đề)", () => {
  for (const it of [...photos, ...bank]) for (const q of ASKS) {
    const r = reply(it, it.question, q);
    const seen = (JSON.stringify(r).match(/\d+/g) ?? []).map(Number).filter((n) => n !== r.help);
    if (![it.a, it.b].includes(it.result)) assert.ok(!seen.includes(it.result), `đề ${it.id}, hỏi "${q}": ${JSON.stringify(r)}`);
  }
});
test("nhận đúng ý, kể cả từ có dấu ở cuối (vẽ, khó)", () => {
  const it = bank[0], k = (q: string) => reply(it, it.question, q).kind;
  assert.equal(k("vẽ đi"), "draw"); assert.equal(k("bài này khó quá"), "lost"); assert.equal(k("k hiểu"), "lost");
  assert.equal(k("tại sao vậy"), "why"); assert.equal(k("bạn là người thật à"), "who"); assert.equal(k("cho con đáp án"), "answer");
  assert.equal(k("chia đều là gì"), "word"); assert.equal(k("con chán lắm"), "tired"); assert.equal(k("con khủng long"), "unknown");
  assert.equal(k("con bị bắt nạt"), "safety"); assert.match(reply(it, it.question, "con bị bắt nạt").say, /111/);
});
test("hình đúng quan hệ của đề, chỉ dùng số trong đề", () => {
  const pic = (t: string) => { const r = resolveProblemSpec(t); assert.ok(r.ok, t); return pictureOf(r.spec.item, t); };
  assert.deepEqual(pic(bank[0].question), { kind: "join", parts: [13, 4] });
  assert.deepEqual(pic(bank[4].question), { kind: "rest", whole: 18, part: 5 });
  assert.deepEqual(pic(bank[8].question), { kind: "groups", groups: 3, each: 5 });
  assert.deepEqual(pic(bank[11].question), { kind: "share", whole: 18, parts: 3 });
  assert.deepEqual(pic("Có 36 bút, mỗi hộp 6 bút. Cần mấy hộp?"), { kind: "fit", whole: 36, each: 6 });
  assert.deepEqual(pic("Lan có 12 bút, Mai có nhiều hơn Lan 5 bút. Mai có bao nhiêu bút?"), { kind: "more", base: 12, diff: 5 });
  assert.deepEqual(pic("Lan có 12 bút, Mai có ít hơn Lan 5 bút. Mai có bao nhiêu bút?"), { kind: "less", base: 12, diff: 5 });
  assert.deepEqual(pic("Lan có 6 bông hoa. Số hoa của Mai gấp 3 lần số hoa của Lan. Mai có mấy bông hoa?"), { kind: "groups", groups: 3, each: 6 });
  assert.match(retell({ kind: "groups", groups: 3, each: 6 }), /3 nhóm.*6/);
});
test("tách đề: câu hỏi, số, đề một câu", () => {
  const q = bank[0].question;
  assert.deepEqual(pieces(q).map((p) => p.ask), [false, true]);
  assert.equal(pieces(q).map((p) => p.text).join(""), q); assert.equal(bits(q).map((x) => x.text).join(""), q);
  assert.equal(countNumbers(q), 2); assert.ok(canFindAsk(q)); assert.ok(!canFindAsk("36 : 6"));
  assert.ok(canFindAsk("Có 24 quả cam chia đều vào 4 hộp, mỗi hộp mấy quả?"));
});
test("hiểu câu nói: số chữ, phép tính, còn lại là câu hỏi", () => {
  for (const [s, n] of [["mười bảy", 17], ["hai mươi tư", 24], ["hai mươi mốt", 21], ["ba mươi lăm", 35], ["một trăm linh năm", 105], ["hai trăm mười ba", 213], ["mười", 10], ["không", 0], ["một nghìn", 1000], ["17", 17]] as const) assert.equal(vnNumber(s), n, s);
  for (const s of ["", "mươi", "bảy tám", "năm quả cam", "mươi hai"]) assert.equal(vnNumber(s), null, s);
  assert.deepEqual(understand("Con chọn phép cộng ạ"), { type: "op", value: "+" });
  assert.deepEqual(understand("kết quả là mười bảy"), { type: "number", value: "17" });
  assert.deepEqual(understand("con không hiểu"), { type: "ask", value: "con không hiểu" });
  assert.equal(speakable("Tính 13 + 4 = ? rồi 24 : 6"), "Tính 13 cộng 4 bằng ? rồi 24 chia 6");
});
test("ask qua HTTP: ghi mức gợi ý, không lưu câu hỏi, chặn sai quyền và quá dài", async () => {
  const s = await fullSetup(), p = s.principal(), it = bank[2];
  const prob = media.confirmTextProblem(db, p, { text: it.question, quantities: [{ role: "a", value: 1, unit: "" }], bankItemId: it.id });
  const ss = media.startStudySession(db, p, prob.problem_key);
  const act = async (cookie: string, body: Record<string, unknown>) => { const r = await lessonRoute.POST(mkReq("POST", { problem_version: 1, action: "ask", step: "plan", ...body }, cookie), ctx({ sessionId: ss.id })); return { status: r.status, body: (await r.json()) as Record<string, any> }; };
  const events = () => (db.prepare("SELECT type, detail FROM study_events WHERE session_id = ? AND type = 'hint'").all(ss.id) as { detail: string }[]).map((e) => e.detail);
  const chat = await act(s.child, { text: "xin chào" });
  assert.equal(chat.status, 200); assert.equal(chat.body.seq, undefined); assert.deepEqual(events(), []);
  const secret = "con chưa hiểu zzqx";
  const lost = await act(s.child, { text: secret });
  assert.equal(lost.body.kind, "lost"); assert.equal(typeof lost.body.seq, "number"); assert.deepEqual(events(), ["l2"], "giúp thì phải ghi là có giúp");
  for (const { name } of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all() as { name: string }[]) assert.ok(!JSON.stringify(db.prepare(`SELECT * FROM "${name}"`).all(), (_k, v) => (typeof v === "bigint" ? String(v) : v)).includes("zzqx"), `câu hỏi của con nằm trong bảng ${name}`);
  assert.equal((await act(s.child, { text: "a".repeat(201) })).status, 422);
  assert.equal((await act(s.child, { text: " " })).status, 422);
  assert.ok([401, 403].includes((await act(await s.parentCookie(), { text: "xin chào" })).status));
});

test("chia đều (hỏi mỗi phần) khác chia nhóm (hỏi số nhóm): lời kể và hình đúng loại", () => {
  const item = { ...bank[0], a: 24, b: 4, op: ":" as const, result: 6 };
  const kind = (text: string) => pictureOf(item, text).kind;
  for (const text of [
    "Lan có 24 cái kẹo, chia đều cho 4 bạn. Hỏi mỗi bạn được mấy cái kẹo?",
    "Cô xếp đều 24 quyển vở vào 4 ngăn. Hỏi mỗi ngăn được bao nhiêu quyển?",
    "Có 24 quả cam, chia đều vào 4 hộp. Mỗi hộp có bao nhiêu quả cam?",
  ]) assert.equal(kind(text), "share", text);
  for (const text of [
    "Có 24 quả cam, xếp vào các hộp, mỗi hộp 4 quả. Hỏi được mấy hộp?",
    "Chia 24 cái kẹo, mỗi bạn được 4 cái. Hỏi chia được mấy bạn?",
  ]) assert.equal(kind(text), "fit", text);
});
