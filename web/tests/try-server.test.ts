// "Thử số khác" qua máy chủ: quyền, đáp án không rời máy chủ, sai hai lần thì cho xem cách làm, ghi vào Hành trình.
import test from "node:test";
import assert from "node:assert/strict";
import { ctx, errCode, fullSetup, getDb, mkReq } from "./helpers-a.ts";
import type { OpenReply, TryReply, TryView } from "../lib/tutor/contract.ts";

const db = getDb();
const { all } = await import("../server/db/index.ts");
const open = await import("../app/api/tutor/route.ts");
const tryRoute = await import("../app/api/tutor/[lessonId]/try/route.ts");
const answerRoute = await import("../app/api/tutor/[lessonId]/try/answer/route.ts");

const rows = (childId: string) => all<{ ok: number | null; alone: number; ref: string | null }>(db, "SELECT ok, alone, ref FROM lac_activity WHERE child_id = ? AND kind = 'bai' ORDER BY rowid", childId);
const make = async (cookie: string, id: string) => ((await (await tryRoute.POST(mkReq("POST", {}, cookie), ctx({ lessonId: id }))).json()) as { try: TryView }).try;
const say = async (cookie: string, id: string, value: string) => (await answerRoute.POST(mkReq("POST", { value }, cookie), ctx({ lessonId: id }))).json() as Promise<TryReply>;
const solve = (problem: string) => { const [a, b] = problem.match(/\d+/g)!.map(Number); return String(a / b); };

test("thử số khác: đúng ngay thì tự làm; sai hai lần thì xem cách làm; chéo bé không được", async () => {
  const s = await fullSetup(["guidance", "growth_journal"]), other = await fullSetup(["guidance"]);
  const r = (await (await open.POST(mkReq("POST", { text: "có 24 cái kẹo chia đều cho 6 bạn mỗi bạn được mấy cái" }, s.child), undefined)).json()) as OpenReply;
  assert.equal(r.kind, "lesson");
  const first = r.kind === "lesson" ? r.lesson.id : "";

  const a = await make(s.child, first);
  assert.ok(a.id !== first && a.picture);
  assert.equal(rows(s.childId).length, 0, "chưa làm thì chưa ghi");
  const denied = await tryRoute.POST(mkReq("POST", {}, other.child), ctx({ lessonId: a.id }));
  assert.deepEqual([denied.status, await errCode(denied)], [404, "not_found"]);
  assert.equal((await say(s.child, a.id, "nhiều lắm")).kind, "unread");
  assert.deepEqual(await say(s.child, a.id, solve(a.problem)), { kind: "right" });
  assert.deepEqual(rows(s.childId).map((x) => [x.ok, x.alone]), [[1, 1]]);
  // Phản hồi "đúng" thất lạc, gửi lại: nhận đúng kết quả đã chấm, không ghi thêm.
  const again = await say(s.child, a.id, "1");
  assert.ok(again.kind === "over" && again.right && again.answer.startsWith(solve(a.problem)));
  assert.deepEqual(rows(s.childId).map((x) => [x.ok, x.alone]), [[1, 1]]);

  const b = await make(s.child, a.id);
  assert.deepEqual(await say(s.child, b.id, "999"), { kind: "wrong" });
  const shown = await say(s.child, b.id, "998");
  assert.equal(shown.kind, "shown");
  if (shown.kind === "shown") assert.ok(shown.answer.startsWith(solve(b.problem)) && shown.lines.length);
  assert.deepEqual(rows(s.childId).map((x) => [x.ok, x.alone, x.ref]).at(-1), [0, 0, "xem"]);
  const late = await say(s.child, b.id, "998");
  assert.ok(late.kind === "over" && !late.right && late.lines.length);
  assert.equal(rows(s.childId).length, 2);

  // Bài gốc không phải đề "thử số khác": không chấm ở đường này.
  assert.equal((await answerRoute.POST(mkReq("POST", { value: "4" }, s.child), ctx({ lessonId: first }))).status, 404);
});

test("đề hỏi hai đại lượng không có thẻ một ô số; đề một đại lượng thì có", async () => {
  const s = await fullSetup(["guidance", "growth_journal"]);
  const card = async (text: string) => {
    const r = (await (await open.POST(mkReq("POST", { text }, s.child), undefined)).json()) as OpenReply;
    assert.equal(r.kind, "lesson", text);
    return r.kind === "lesson" ? make(s.child, r.lesson.id) : null;
  };
  for (const text of ["Hình chữ nhật dài 12cm rộng 5cm. Tính chu vi và diện tích.", "Hình vuông cạnh 6 cm. Tính chu vi và diện tích.", "Hình tròn bán kính 3 cm. Tính chu vi và diện tích.",
    "17 : 5", "Có 25 cái kẹo chia đều cho 4 bạn. Hỏi mỗi bạn được mấy cái và còn thừa mấy cái?", "Tổng hai số là 60, số lớn gấp 3 lần số bé. Tìm hai số.",
    "Hiệu hai số là 24, số lớn gấp 4 lần số bé. Tìm hai số đó.", "Tổng hai số là 50, hiệu là 10. Tìm hai số đó.", "135 phút bằng mấy giờ mấy phút",
    "Hình hộp chữ nhật dài 5 cm, rộng 4 cm, cao 3 cm. Tính diện tích xung quanh và thể tích.", "Hình lập phương cạnh 4 cm. Tính diện tích toàn phần và thể tích.",
    "Lan có 12 cái kẹo, Mai có nhiều hơn Lan 3 cái. Hỏi Mai có mấy cái và cả hai bạn có mấy cái?"]) assert.equal(await card(text), null, text);
  for (const text of ["8206 - 3068", "Hình chữ nhật dài 12cm rộng 5cm. Tính diện tích."]) assert.ok(await card(text), text);
  assert.equal(rows(s.childId).length, 0);
});
