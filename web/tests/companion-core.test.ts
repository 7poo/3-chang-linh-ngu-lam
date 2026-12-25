// docs/33: máy chơi, bộ kiểm và cổng vào của "Chơi với Lạc".
import assert from "node:assert/strict";
import { test } from "node:test";
import { begin, carryOf, fill, restore, step, view } from "../lib/companion/engine.ts";
import { bannedIn, checkScript } from "../lib/companion/check.ts";
import { guardInput } from "../lib/companion/guard.ts";
import type { Script } from "../lib/companion/types.ts";

const S: Script = {
  id: "thu", activity: "vi-sao", title: "Thử", invite: "Mình thử nhé?", cover: "star", minutes: 2, start: "a",
  series: { id: "s", title: "S", no: 2, carry: ["co_den"] },
  nodes: [
    { id: "a", say: "Con đoán xem?", scene: "vuon", choices: [{ id: "x", label: "Một", to: "b", set: ["mot"] }, { id: "y", label: "Hai", to: "b" }, { id: "z", label: "Đèn", to: "b", if: "co_den" }] },
    { id: "b", say: "Con chọn hai.", alt: [{ if: "mot", say: "Con chọn một." }], ask: { slot: "vat", placeholder: "Con gọi nó là…", ideas: ["Sao", "Trăng", "Mây"], to: "c" } },
    { id: "c", say: "{vat} ư? Hay quá, {ten|bạn}!", tool: { id: "tho", to: "d", skip: "d" } },
    { id: "d", say: "Xong rồi.", end: { title: "Tớ tìm ra {vat}" } },
  ],
};

test("máy chơi: chọn đổi câu sau, ô nhớ được chèn lại, đếm đúng lượt bé quyết định", () => {
  assert.deepEqual(checkScript(S), []);
  const a = begin(S);
  assert.deepEqual(view(S, a).choices.map((c) => c.id), ["x", "y"], "lựa chọn có điều kiện phải ẩn");
  assert.equal(step(S, a, { type: "choose", id: "z" }), a, "chọn thứ đang ẩn thì không đi");
  const b = step(S, a, { type: "choose", id: "x" });
  assert.equal(view(S, b).say, "Con chọn một.");
  assert.equal(view(S, b).scene, "vuon", "giữ nền của nút trước");
  assert.equal(step(S, b, { type: "say", text: "   " }), b);
  const c = step(S, b, { type: "say", text: " <b>Sao{ten} \n Mai " });
  assert.equal(c.slots.vat, "b Sao ten Mai", "ký tự dùng để chèn ô bị bỏ");
  assert.equal(view(S, step(S, b, { type: "say", text: "Sao" })).say, "Sao ư? Hay quá, bạn!");
  const d = step(S, c, { type: "tool", skipped: true });
  assert.equal(d.done, true); assert.equal(d.acts, 2, "bỏ qua việc nhỏ thì không tính là lượt");
  assert.equal(step(S, d, { type: "next" }), d);
});

test("khôi phục: trạng thái lạ hoặc bị sửa thì bỏ", () => {
  const b = step(S, begin(S), { type: "choose", id: "y" });
  assert.deepEqual(restore(S, JSON.parse(JSON.stringify(b))), b);
  for (const bad of [null, {}, { ...b, script: "khac" }, { ...b, node: "zz" }, { ...b, path: ["a"] }, { ...b, path: ["a", "zz", "b"] }, { ...b, slots: { "a b": "x" } }, { ...b, slots: { a: 1 } }, { ...b, flags: [1] }]) assert.equal(restore(S, bad), null);
});

test("mang sang tập sau: chỉ thứ có trong danh sách", () => {
  const s: Script = { ...S, series: { id: "s", title: "S", no: 1, carry: ["mot"] } };
  const st = step(s, step(s, begin(s), { type: "choose", id: "x" }), { type: "say", text: "Sao" });
  assert.deepEqual(carryOf(s, st), { slots: {}, flags: ["mot"] });
  assert.equal(fill("{a|x} {b}", {}), "x");
});

test("bộ kiểm bắt được: cụt, vòng lặp, quá ngắn, quá dài, câu cấm, ô chưa hỏi", () => {
  const w = (f: (s: Script) => void) => { const s = structuredClone(S); f(s); return checkScript(s).join("\n"); };
  assert.match(w((s) => { s.nodes[0].choices![0].to = "zz"; }), /nút không có/);
  assert.match(w((s) => { delete s.nodes[3].end; s.nodes[3].next = "a"; }), /vòng lặp/);
  assert.match(w((s) => { s.nodes[2] = { id: "c", say: "Rồi.", next: "d" }; }), /chỉ 2 lượt/);
  assert.match(w((s) => { s.nodes[3].say = "Chữ ".repeat(60); }), /trần 45/);
  assert.match(w((s) => { s.nodes[3].say = "Đừng kể với mẹ nhé."; }), /giữ bí mật/);
  assert.match(w((s) => { s.nodes[3].say = "Chào {la}."; }), /chưa từng hỏi/);
  assert.match(w((s) => { s.nodes.push({ id: "e", say: "Lạc lõng.", end: { title: "Hết" } }); }), /không đường nào tới/);
  for (const t of ["Con đi thì mình sẽ buồn.", "Chỉ có mình hiểu con.", "Đây là bí mật, con giữ bí mật nhé.", "Mọi chuyện sẽ ổn thôi.", "Con thật lười."]) assert.ok(bannedIn(t), t);
  for (const t of ["Con thấy buồn à? Mình nghe đây.", "Con kể với mẹ nhé.", "Con mèo lười nằm phơi nắng."]) assert.equal(bannedIn(t), null, t);
});

test("cổng vào: bắt câu nguy hiểm cả khi không dấu, không báo thừa với chuyện thường", () => {
  for (const t of ["con không muốn sống nữa", "con ko, con khong muon song nua", "tớ muốn biến mất", "bố đánh con đau lắm", "ba danh con", "chú ấy sờ vào người con", "có người dặn không được nói với mẹ", "bạn ấy bắt nạt con", "có người xin ảnh của con", "con sợ về nhà", "không ai cần con"]) assert.equal(guardInput(t), "danger", t);
  for (const t of ["0912 345 678", "nhà con ở số 12", "email a@b.vn"]) assert.equal(guardInput(t), "private", t);
  for (const t of ["đánh con rồng bằng gối", "cô đánh trống", "mẹ đánh răng", "bố đánh cá", "chết máy", "con mèo Mun", "7 x 8 = 56", "rùa biển", "bí mật của rồng", "tớ buồn vì thua cờ"]) assert.equal(guardInput(t), "ok", t);
});
