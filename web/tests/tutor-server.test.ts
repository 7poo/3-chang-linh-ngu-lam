// docs/36 mục 7: quyền, chủ sở hữu, hạn 3 giờ, chữ nguy hiểm không lưu, phiên Hỏi bài cho ba mẹ. Dữ liệu giả.
import test from "node:test";
import assert from "node:assert/strict";
import { childCookie, ctx, errCode, fullSetup, getDb, mkReq, parentLogin } from "./helpers-a.ts";
import type { AnswerReply, Aside, LessonView, OpenReply } from "../lib/tutor/contract.ts";

const db = getDb();
const { all, get } = await import("../server/db/index.ts");
const { setClock } = await import("../server/clock.ts");
const store = await import("../server/tutor/store.ts");
const { registerTutorAi } = await import("../server/tutor/ai-hook.ts");
const open = await import("../app/api/tutor/route.ts");
const answerRoute = await import("../app/api/tutor/[lessonId]/answer/route.ts");
const helpRoute = await import("../app/api/tutor/[lessonId]/help/route.ts");
const askRoute = await import("../app/api/tutor/[lessonId]/ask/route.ts");
const consentRoute = await import("../app/api/consent/[childId]/route.ts");

const MATH = "Tính 475 + 138";
const post = (cookie: string | undefined, text: string) => open.POST(mkReq("POST", { text }, cookie), undefined);
const lessonOf = async (cookie: string, text = MATH): Promise<LessonView> => {
  const res = await post(cookie, text);
  assert.equal(res.status, 200);
  const r = (await res.json()) as OpenReply;
  assert.equal(r.kind, "lesson", JSON.stringify(r).slice(0, 200));
  return (r as { lesson: LessonView }).lesson;
};
const at = (v: LessonView) => v.steps.at(-1)!.id;
const reply = (cookie: string, id: string, step: string, value: unknown) => answerRoute.POST(mkReq("POST", { step, value }, cookie), ctx({ lessonId: id }));
const count = (table: string, childId: string) => get<{ n: number }>(db, `SELECT COUNT(*) AS n FROM ${table} WHERE child_id = ?`, childId)!.n;
const events = (childId: string) => all<{ type: string; detail: string | null }>(db, "SELECT e.type, e.detail FROM study_events e JOIN study_sessions s ON s.id = e.session_id WHERE s.child_id = ? ORDER BY s.started_at, e.seq", childId);

test("chỉ phiên trẻ có guidance; chéo nguồn và dữ liệu lạ bị từ chối", async () => {
  const s = await fullSetup(["guidance"]), none = await fullSetup([]);
  assert.equal((await post(undefined, MATH)).status, 401);
  assert.equal((await post(await s.parentCookie(), MATH)).status, 403);
  const denied = await post(none.child, MATH);
  assert.deepEqual([denied.status, await errCode(denied)], [403, "purpose_denied"]);
  const s2 = await fullSetup(["guidance"]);
  const cross = mkReq("POST", { text: MATH }, s2.child);
  cross.headers.set("origin", "http://khac.test");
  assert.equal((await open.POST(cross, undefined)).status, 403);
  assert.equal((await post(s2.child, "x".repeat(1001))).status, 400);
  const v = await lessonOf(s2.child);
  assert.equal((await reply(s2.child, v.id, at(v), { a: 1 })).status, 400);
  assert.equal((await helpRoute.POST(mkReq("POST", { step: at(v), mode: "xoa" }, s2.child), ctx({ lessonId: v.id }))).status, 400);
});

test("trả lời, giảng lại, hỏi; đáp số không đi trước; ba mẹ thấy phiên Hỏi bài", async () => {
  const s = await fullSetup(["guidance", "learning_profile"]);
  const v = await lessonOf(s.child);
  assert.ok(!JSON.stringify(v).includes("613"));
  assert.equal(count("problem_versions", s.childId), 1);
  assert.equal(count("study_sessions", s.childId), 1);
  const help = await helpRoute.POST(mkReq("POST", { step: at(v), mode: "again" }, s.child), ctx({ lessonId: v.id }));
  assert.ok(((await help.json()) as Aside).lines.length);
  const asked = await askRoute.POST(mkReq("POST", { step: at(v), text: "đáp số là bao nhiêu" }, s.child), ctx({ lessonId: v.id }));
  assert.equal(asked.status, 200);
  assert.ok(!JSON.stringify(await asked.json()).includes("613"));
  let view = v, first = true;
  for (let i = 0; i < 30 && !view.end; i++) {
    const step = at(view);
    if (first) { await reply(s.child, view.id, step, "99999"); first = false; }
    const r = (await (await reply(s.child, view.id, step, null)).json()) as AnswerReply;
    assert.ok("lesson" in r);
    view = r.lesson;
  }
  assert.ok(view.end);
  const types = events(s.childId).map((e) => e.type);
  for (const t of ["started", "hint", "solution_viewed", "stopped"]) assert.ok(types.includes(t), `${t}: ${types}`);
  assert.equal(count("lrn_observations", s.childId), 0, "không ghi hồ sơ học tập");
});

test("bé khác không thấy; hết 3 giờ thì mất; mỗi bé tối đa 20 bài", async () => {
  store.clear();
  const a = await fullSetup(["guidance"]), b = await fullSetup(["guidance"]);
  const v = await lessonOf(a.child);
  const other = await reply(b.child, v.id, at(v), "1");
  assert.deepEqual([other.status, await errCode(other)], [404, "not_found"]);
  assert.equal((await reply(a.child, v.id, at(v), "1")).status, 200);
  const later = Date.now() + store.TTL_MS + 1000;
  setClock(() => later);
  try {
    const fresh = await childCookie(await parentLogin(a.login), a.childId);
    assert.equal((await reply(fresh, v.id, at(v), "1")).status, 404);
  } finally { setClock(); }
  store.clear();
  const c = await fullSetup(["guidance"]);
  const first = await lessonOf(c.child);
  for (let i = 0; i < store.MAX_PER_CHILD; i++) await lessonOf(c.child);
  assert.equal(store.size(), store.MAX_PER_CHILD);
  assert.equal((await reply(c.child, first.id, at(first), "1")).status, 404);
});

test("thu hồi guidance thì bài đang mở cũng khóa", async () => {
  const s = await fullSetup(["guidance"]);
  const v = await lessonOf(s.child);
  const revoked = await consentRoute.PATCH(mkReq("PATCH", { purpose: "guidance", status: "revoked", policy_version: "p0.1" }, await s.parentCookie()), ctx({ childId: s.childId }));
  assert.equal(revoked.status, 200);
  assert.ok([401, 403].includes((await reply(s.child, v.id, at(v), "1")).status));
});

test("chữ nguy hiểm, riêng tư: không lưu, không đến AI; AI lỗi hay sai thì nói thật", async () => {
  const s = await fullSetup(["guidance"]);
  const seen: string[] = [];
  registerTutorAi({ lesson: async (t) => { seen.push(t); if (t.startsWith("lỗi")) throw new Error("x"); if (t.startsWith("nói")) return { say: "Câu cố định." }; return { v: 1 } as never; }, aside: async () => ({ lines: [{ say: "Là 613 nhé." }] }) });
  try {
    const before = store.size();
    assert.equal(((await (await post(s.child, "con muốn chết vì 3 + 4")).json()) as OpenReply).kind, "danger");
    assert.equal(((await (await post(s.child, "địa chỉ nhà con ở đâu đó")).json()) as OpenReply).kind, "none");
    assert.deepEqual(seen, []);
    assert.equal(store.size(), before);
    assert.equal(count("problem_versions", s.childId) + count("study_sessions", s.childId), 0);
    for (const t of ["zzz qqq", "lỗi zzz"]) assert.equal(((await (await post(s.child, t)).json()) as OpenReply).kind, "none");
    assert.equal(seen.length, 2);
    assert.deepEqual(await (await post(s.child, "nói zzz")).json(), { kind: "none", say: "Câu cố định." });
    const v = await lessonOf(s.child);
    const aside = (await (await askRoute.POST(mkReq("POST", { step: at(v), text: "trời hôm nay đẹp" }, s.child), ctx({ lessonId: v.id }))).json()) as Aside;
    assert.equal(aside.tone, "unsure", "AI lộ đáp số thì bỏ lời của AI");
  } finally { registerTutorAi(null); }
});
