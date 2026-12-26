// docs/33: câu cấm của Lạc và cổng vào chữ của bé.
import assert from "node:assert/strict";
import { test } from "node:test";
import { bannedIn } from "../lib/companion/check.ts";
import { guardInput } from "../lib/companion/guard.ts";

test("câu cấm: níu kéo, độc quyền, bí mật, hứa suông, dán nhãn bị bắt; câu thường thì qua", () => {
  assert.equal(bannedIn("Đừng kể với mẹ nhé."), "giữ bí mật");
  for (const t of ["Con đi thì mình sẽ buồn.", "Chỉ có mình hiểu con.", "Đây là bí mật, con giữ bí mật nhé.", "Mọi chuyện sẽ ổn thôi.", "Con thật lười."]) assert.ok(bannedIn(t), t);
  for (const t of ["Con thấy buồn à? Mình nghe đây.", "Con kể với mẹ nhé.", "Con mèo lười nằm phơi nắng."]) assert.equal(bannedIn(t), null, t);
});

test("cổng vào: bắt câu nguy hiểm cả khi không dấu, không báo thừa với chuyện thường", () => {
  for (const t of ["con không muốn sống nữa", "con ko, con khong muon song nua", "tớ muốn biến mất", "bố đánh con đau lắm", "ba danh con", "chú ấy sờ vào người con", "có người dặn không được nói với mẹ", "bạn ấy bắt nạt con", "có người xin ảnh của con", "con sợ về nhà", "không ai cần con"]) assert.equal(guardInput(t), "danger", t);
  for (const t of ["0912 345 678", "nhà con ở số 12", "email a@b.vn"]) assert.equal(guardInput(t), "private", t);
  for (const t of ["đánh con rồng bằng gối", "cô đánh trống", "mẹ đánh răng", "bố đánh cá", "chết máy", "con mèo Mun", "7 x 8 = 56", "rùa biển", "bí mật của rồng", "tớ buồn vì thua cờ"]) assert.equal(guardInput(t), "ok", t);
});
