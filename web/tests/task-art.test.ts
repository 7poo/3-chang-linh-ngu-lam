import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { taskArt, taskScene } from "../lib/task-art.ts";
import { ILLUSTRATIONS } from "../components/visual/logic-b.ts";
import { TASK_TEMPLATES } from "../lib/task-templates.ts";

test("hình theo tên việc khi chưa có loại", () => {
  const art = (title: string) => taskArt({ title, kind: "hoc" });
  assert.equal(art("Quét nhà"), "broom");
  assert.equal(art("Đọc một truyện"), "book");
  assert.equal(art("Ôn bảng nhân 6"), "math-blocks");
  assert.equal(art("Gấp quần áo"), "shirt");
  assert.equal(art("Bài tập về nhà"), "notebook");
  assert.equal(taskScene({ title: "Quét nhà", kind: "hoc" }), "viec_nha");
  assert.equal(taskScene({ title: "Việc bí mật", kind: "hoc" }), "hoc");
});
test("loại do người chọn luôn thắng tên", () => {
  assert.equal(taskArt({ title: "Đọc bảng nhân", kind: "hoc", category: "doc" }), "book");
  assert.equal(taskScene({ title: "Quét nhà", kind: "hoc", category: "gia_dinh" }), "gia_dinh");
  assert.equal(taskArt({ title: "Quét nhà", kind: "hoc", category: "gia_dinh" }), "family");
});
test("khớp nguyên từ: Đọc lập, Vẽ vời không kéo nhầm", () => {
  assert.equal(taskArt({ title: "Độc lập một mình", kind: "hoc" }), "notebook");
});
test("mọi việc mẫu đều ra hình có thật", () => {
  for (const t of TASK_TEMPLATES) {
    const a = taskArt({ title: t.title({}), kind: "hoc", category: t.category });
    assert.ok((ILLUSTRATIONS as readonly string[]).includes(a), `${t.id}: ${a}`);
    assert.ok(existsSync(new URL(`../public/illustrations/${a}.svg`, import.meta.url)), a);
  }
});
