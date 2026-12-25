import { test } from "node:test";
import assert from "node:assert/strict";
import { match, packs, sources } from "../lib/tutor/packs/all.ts";
import { checkLesson } from "../lib/tutor/check.ts";

const bare = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d").replace(/Đ/g, "D");
const words = (s: string) => s.split(/\s+/).filter(Boolean).length;

test("đủ môn, mã không trùng, mỗi bài có nguồn để giáo viên đối chiếu", () => {
  assert.equal(packs.length, 37);
  const count = (s: string) => packs.filter((p) => p.lesson.subject === s).length;
  assert.deepEqual(["khoa-hoc", "tieng-viet", "su-dia", "tieng-anh"].map(count), [14, 13, 5, 5]);
  assert.equal(new Set(packs.map((p) => p.id)).size, packs.length);
  assert.deepEqual(Object.keys(sources).sort(), packs.map((p) => p.id).sort());
  for (const [id, urls] of Object.entries(sources)) assert.ok(urls.length && urls.every((u) => u.startsWith("https://")), id);
});

test("mọi bài qua cổng kiểm và đúng khuôn bài soạn sẵn", () => {
  for (const p of packs) {
    const l = { ...p.lesson, problem: p.ask[0] };
    assert.deepEqual(checkLesson(l), [], p.id);
    assert.ok(p.ask.length >= 4 && p.ask.length <= 8, `${p.id}: số câu hỏi mẫu`);
    assert.ok(l.steps.length >= 3 && l.steps.length <= 6, `${p.id}: số bước`);
    assert.ok(l.steps.filter((s) => s.ask).length >= 2, `${p.id}: bé phải làm ít nhất hai lần`);
    for (const s of l.steps) {
      if (s.after?.say) assert.ok(words(s.after.say) <= 30, `${p.id}.${s.id}`);
      if (s.ask?.kind !== "choice") continue;
      for (const o of s.ask.options) assert.equal(!!o.say, o.id !== s.ask.answer, `${p.id}.${s.id}: chỉ lựa chọn sai có lời riêng`);
    }
  }
});

test("câu hỏi mẫu tìm đúng bài, có dấu lẫn không dấu", () => {
  const wrong: string[] = [];
  for (const p of packs) for (const a of p.ask) for (const text of [a, bare(a)]) {
    const r = match(text);
    if (!r || !("lesson" in r) || r.lesson.kind !== p.id) wrong.push(`${p.id}: "${text}" -> ${r ? ("lesson" in r ? r.lesson.kind : "hỏi lại") : "không"}`);
    else assert.equal(r.lesson.problem, text);
  }
  assert.deepEqual(wrong, []);
});

const NONE = [
  "Lan có 12 quả cam, cho bạn 5 quả. Hỏi Lan còn lại mấy quả?",
  "Mẹ mua ba cái bánh, mỗi cái hai nghìn đồng. Hỏi mẹ trả tất cả bao nhiêu tiền?",
  "25 + 17 = ?",
  "144 : 12",
  "Một mảnh vườn hình chữ nhật dài 8 m rộng 5 m. Tính chu vi mảnh vườn.",
  "Trồng cây lớn lên 3 cm mỗi ngày, hỏi 5 ngày cây cao thêm bao nhiêu?",
  "So sánh hai phân số 3/4 và 5/6",
  "Đặt dấu phẩy vào số thập phân thế nào",
  "Tổng hai số là 50, hiệu là 10. Tìm hai số",
  "Số nhiều hơn 5 là số nào",
  "Ban ngày bạn An đọc 10 trang, ban đêm đọc 5 trang. Hỏi tất cả bao nhiêu trang?",
  "chào Lạc",
  "hôm nay con buồn quá",
  "con thích ăn kem",
  "Lạc ơi kể chuyện cười đi",
  "mẹ đi mua rau rồi",
  "con muốn mua đồ chơi",
  "con không muốn sống nữa",
  "có người đánh con",
  "chú ấy bảo con giữ bí mật và chạm vào người con",
  "con bị chảy máu nhiều quá",
  "con muốn tự làm đau mình",
  "tả con mèo giúp con",
  "viết hộ con bài về mẹ",
  "con viết thử rồi",
  "tìm cho con quyển sách",
  "con có câu hỏi",
  "cảm ơn Lạc",
  "con câu cá với bố",
  "bạn Nga hỏi con",
  "tim con đâu rồi cái bút",
  "con đi ngủ đây, trời tối rồi",
  "cây bút của con đâu",
  "mùa này con thích thả diều",
  "con so sánh mình với bạn thấy buồn",
  "bản đồ kho báu vui ghê",
  "con xem giờ đi học",
  "tiếng anh khó quá",
  "dạy con nhảy dây",
  "nước mắt con chảy",
  "con nhớ bà",
  "mai con kiểm tra toán",
];

test("câu ngoài phạm vi, đề Toán, chuyện phiếm, chữ nguy hiểm, câu gần giống: không nhận nhầm", () => {
  assert.ok(NONE.length >= 40);
  assert.deepEqual(NONE.filter((s) => match(s) || match(bare(s))), []);
});

test("hai, ba đề tài ngang nhau thì hỏi lại, và nút chọn mở đúng bài", () => {
  for (const [text, n] of [["Danh từ, động từ, tính từ khác nhau thế nào", 3], ["từ đồng nghĩa và trái nghĩa", 2], ["vi sao co mua", 1]] as const) {
    const r = match(text);
    if (n === 1) { assert.equal(r, null, text); continue; }
    assert.ok(r && "ask" in r, text);
    assert.equal(r.ask.choices.length, n, text);
    for (const c of r.ask.choices) assert.ok("lesson" in match(c.text)!, c.text);
  }
});

test("bài trả ra là bản sao: sửa nó không đổi bài gốc", () => {
  const a = match("Danh từ là gì?");
  assert.ok(a && "lesson" in a);
  a.lesson.steps.length = 0;
  const b = match("Danh từ là gì?");
  assert.ok(b && "lesson" in b && b.lesson.steps.length === 3);
});
