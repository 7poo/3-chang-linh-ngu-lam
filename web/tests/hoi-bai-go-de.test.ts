// Màn gõ đề của Hỏi bài (docs/32 6.5): đề có số thì vào bài luôn; còn lại Lạc đáp tại chỗ; từ nguy hiểm được bắt trước mọi thứ.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { typedReply } from "../app/(child)/hoi-bai/luyen/flow.ts";

test("đề có số vào bài luôn; ô trống, lời chào, chữ không số, đề còn chỗ trống thì Lạc đáp", () => {
  assert.equal(typedReply("36 : 6"), null);
  assert.equal(typedReply("An có 13 quả cam, thêm 4 quả. Có bao nhiêu quả?"), null);
  assert.equal(typedReply("   "), "Con gõ đề vào ô nhé.");
  assert.match(typedReply("chào bạn")!, /^Chào con/);
  assert.match(typedReply("bạn là ai")!, /chương trình máy tính/);
  assert.match(typedReply("con thích đá bóng")!, /con số/);
  assert.match(typedReply("An có ___ quả, thêm 4 quả")!, /con số/);
});

test("trang bắt từ nguy hiểm TRƯỚC khi đáp hay gửi đề, ở cả ô gõ đề và màn sửa đề", () => {
  const page = readFileSync(new URL("../app/(child)/hoi-bai/luyen/page.tsx", import.meta.url), "utf8").replace(/\r\n/g, "\n");
  assert.match(page, /function submitTyped\(\) \{\n\s+const s = text\.trim\(\);\n\s+if \(busy \|\| caught\(s\)\) return;/);
  assert.match(page, /function confirm\(\) \{\n\s+if \(caught\(text\)\) return;/);
  assert.match(page, /function caught\(raw: string\) \{\n\s+if \(!hasDangerWords\(raw\)\) return false;/);
});
