import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { abilityLines, findUnfinishedTwin, isLocalHost, photoCardLine, clearPermsAnswered, consentPatch, grantedOf, markPermsAnswered, permsAnswered, stepFor, unsavedKeys } from "../lib/onboarding.ts";
import type { ApiChild } from "../lib/api.ts";

const kid = (consents: ApiChild["consents"]): ApiChild => ({ id: "c1", nickname: "An", age: 9, consents });
const G = (on: boolean) => ({ granted: on, version: 2 });
const g = (guidance: boolean, photo: boolean, learningProfile: boolean) => ({ guidance, photo, learningProfile });
const w = globalThis as unknown as { window?: unknown };

test("PH07: bước thiết lập khôi phục từ dữ liệu máy chủ và cờ đã trả lời", () => {
  assert.equal(stepFor(undefined), 2, "chưa có hồ sơ -> bước hồ sơ");
  assert.equal(stepFor(kid({}), false), 3, "có hồ sơ, chưa trả lời quyền -> bước quyền");
  assert.equal(stepFor(kid({ guidance: G(false) }), false), 3, "quyền đã thu hồi không tính là đã trả lời");
  assert.equal(stepFor(kid({ photo: G(true) }), true), 4, "đã trả lời xong -> bước thiết bị");
});

test("PH07 hồi quy: lưu quyền một phần bị gián đoạn (có quyền bật nhưng chưa xác nhận xong) -> tải lại về bước quyền, không sang thiết bị", () => {
  const partial = kid({ guidance: G(true), photo: G(false), learning_profile: G(false) });
  assert.equal(stepFor(partial, false), 3);
  assert.deepEqual(grantedOf(partial), g(true, false, false), "bước quyền hiện đúng trạng thái máy chủ để ba mẹ xác nhận");
});

test("PH07 hồi quy: localStorage bị chặn/mất -> về bước quyền với trạng thái máy chủ, không tạo dữ liệu sai, không ném lỗi", () => {
  w.window = { localStorage: { getItem() { throw new Error("blocked"); }, setItem() { throw new Error("blocked"); } } };
  try {
    assert.equal(permsAnswered("c1"), false);
    assert.doesNotThrow(() => markPermsAnswered("c1"));
    assert.equal(stepFor(kid({ guidance: G(true) })), 3);
  } finally { delete w.window; }
});

test("PH07: cờ đã trả lời chỉ đặt khi gọi markPermsAnswered (sau khi máy chủ ghi đủ), theo từng hồ sơ", () => {
  const store = new Map<string, string>();
  w.window = { localStorage: { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) } };
  try {
    assert.equal(stepFor(kid({})), 3);
    markPermsAnswered("c1");
    assert.equal(stepFor(kid({})), 4);
    assert.equal(permsAnswered("c2"), false);
  } finally { delete w.window; }
});

test("PH10: grantedOf tách riêng quyền ảnh và lưu tiến bộ", () => {
  const x = grantedOf(kid({ guidance: { granted: true, version: 1 }, learning_profile: { granted: true, version: 2 } }));
  assert.deepEqual(x, g(true, false, true));
  assert.deepEqual(grantedOf(undefined), g(false, false, false));
});

test("PH10 hồi quy (P0): consentPatch gồm cả TẮT, không chỉ bật", () => {
  assert.deepEqual(consentPatch(g(false, false, false), g(true, false, true)), { guidance: false, learningProfile: false }, "Để tất cả tắt thu hồi mọi quyền đã cấp");
  assert.deepEqual(consentPatch(g(true, false, true), g(true, true, true)), { photo: false }, "tắt một công tắc rồi lưu chỉ thu hồi đúng quyền đó");
  assert.deepEqual(consentPatch(g(true, true, false), g(false, false, false)), { guidance: true, photo: true });
  assert.deepEqual(consentPatch(g(true, false, false), g(true, false, false)), {}, "không đổi thì không gọi máy chủ");
});

test("PH10 hồi quy (P0 vòng 27): trạng thái máy chủ không chắc (have = null) -> gửi tường minh cả ba giá trị, kể cả khi toàn tắt", () => {
  assert.deepEqual(consentPatch(g(false, false, false), null), { guidance: false, photo: false, learningProfile: false }, "tắt hết khi không chắc vẫn PATCH cả ba, không bỏ qua");
  assert.deepEqual(consentPatch(g(true, false, true), null), { guidance: true, photo: false, learningProfile: true });
});

test("PH07 hồi quy (P1a vòng 27): clearPermsAnswered bỏ cờ -> tải lại giữa chừng về bước quyền", () => {
  const store = new Map<string, string>();
  w.window = { localStorage: { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) } };
  try {
    markPermsAnswered("c1");
    assert.equal(stepFor(kid({})), 4);
    clearPermsAnswered("c1");
    assert.equal(permsAnswered("c1"), false);
    assert.equal(stepFor(kid({})), 3);
  } finally { delete w.window; }
  w.window = { localStorage: { getItem() { throw new Error("blocked"); }, setItem() { throw new Error("blocked"); }, removeItem() { throw new Error("blocked"); } } };
  try { assert.doesNotThrow(() => clearPermsAnswered("c1")); } finally { delete w.window; }
});

test("PH10 (P1c vòng 27): bảng tổ hợp quyền x Reader — tóm tắt mô tả đúng khả năng thực sự của bé", () => {
  for (const guidance of [false, true]) for (const photo of [false, true]) for (const learningProfile of [false, true]) for (const reader of [false, true]) {
    const L = abilityLines({ guidance, photo, learningProfile }, reader);
    const label = JSON.stringify({ guidance, photo, learningProfile, reader });
    assert.equal(L.length, 4, label);
    const [see, ask, pic, learn] = L;
    assert.equal(see.ok, true, label);
    assert.equal(ask.ok, guidance, `hỏi bài chỉ khi có Hướng dẫn ${label}`);
    assert.equal(learn.ok, learningProfile, label);
    // Chụp ảnh chỉ được hứa khi: có Hướng dẫn + quyền ảnh + Reader sẵn sàng.
    assert.equal(pic.ok, guidance && photo && reader, `ảnh ${label}`);
    assert.equal(/Chụp ảnh đề bài/.test(pic.text), guidance && photo && reader, label);
    // Không bao giờ nói "nhập đề bằng chữ" khi bé không hỏi bài được.
    if (!guidance) assert.doesNotMatch(pic.text, /bằng chữ/, `thiếu Hướng dẫn mà vẫn hứa gõ chữ ${label}`);
    if (guidance && photo && !reader) assert.match(pic.text, /sắp có/, label);
    if (guidance && !photo) assert.match(pic.text, /Chỉ nhập đề bằng chữ/, label);
  }
});

test("PH10 (P1c vòng 28): đủ 16 tổ hợp — không câu nào hứa điều chưa dùng được; thẻ ảnh không nói bé gõ chữ khi Hướng dẫn tắt", () => {
  for (const guidance of [false, true]) for (const photo of [false, true]) for (const learningProfile of [false, true]) for (const reader of [false, true]) {
    const label = JSON.stringify({ guidance, photo, learningProfile, reader });
    const pic = abilityLines({ guidance, photo, learningProfile }, reader)[2];
    // Reader chưa sẵn sàng: không câu nào nói ảnh "dùng được sau khi bật Hướng dẫn" hay "Chụp ảnh đề bài".
    if (!reader) {
      assert.doesNotMatch(pic.text, /dùng được sau khi bật|Chụp ảnh đề bài/, `hứa ảnh khi Reader chưa sẵn sàng ${label}`);
      assert.equal(pic.ok, false, label);
    }
    if (!guidance) assert.doesNotMatch(pic.text, /bằng chữ/, label);
    // Lời hứa "sau khi bật Hướng dẫn" chỉ đúng khi Reader sẵn sàng + ảnh bật + Hướng dẫn tắt.
    if (/sau khi bật Hướng dẫn/.test(pic.text)) assert.ok(reader && photo && !guidance, label);
    const card = photoCardLine(guidance, reader, "BASE");
    assert.equal(card === "BASE", reader, label);
    if (!guidance) assert.doesNotMatch(card, /gõ đề bằng chữ/, `thẻ ảnh ${label}`);
    else if (!reader) assert.match(card, /gõ đề bằng chữ/, label);
  }
});

test("P1.3 vòng 30: isLocalHost nhận localhost, *.localhost, 127.x, ::1, 0.0.0.0; không nhận địa chỉ mạng", () => {
  for (const h of ["localhost", "LOCALHOST", "lac.localhost", "a.b.localhost", "localhost.", "127.0.0.1", "127.1.2.3", "[::1]", "::1", "0.0.0.0"]) assert.equal(isLocalHost(h), true, h);
  for (const h of ["192.168.1.20", "10.0.0.5", "may-lac.lan.test", "lac.example.com", "notlocalhost", "localhost.evil.com", "1270.0.0.1", "128.0.0.1"]) assert.equal(isLocalHost(h), false, h);
});

test("P1.2 vòng 30: findUnfinishedTwin chỉ gợi ý hồ sơ y hệt, chưa trả lời quyền, chưa quyền nào bật", () => {
  const k = (id: string, nickname: string, age: number, consents: ApiChild["consents"] = {}): ApiChild => ({ id, nickname, age, consents });
  const none = () => false;
  assert.equal(findUnfinishedTwin([k("a", "Mít", 9)], " mít ", 9, none)?.id, "a", "không phân biệt hoa thường/khoảng trắng");
  assert.equal(findUnfinishedTwin([k("a", "Mít", 10)], "Mít", 9, none), undefined, "khác tuổi: bé khác");
  assert.equal(findUnfinishedTwin([k("a", "Mít", 9)], "Bi", 9, none), undefined, "khác tên: bé khác");
  assert.equal(findUnfinishedTwin([k("a", "Mít", 9)], "Mít", 9, (id) => id === "a"), undefined, "đã trả lời bước quyền: hồ sơ đã dùng, không gợi ý");
  assert.equal(findUnfinishedTwin([k("a", "Mít", 9, { guidance: { granted: true, version: 1 } })], "Mít", 9, none), undefined, "đã có quyền bật: hồ sơ đã dùng");
  assert.equal(findUnfinishedTwin([k("a", "Mít", 9, { guidance: { granted: false, version: 2 } })], "Mít", 9, none)?.id, "a", "quyền chỉ từng thu hồi vẫn là chưa dùng");
});

test("P1.1 vòng 30: wiring - setConsent nhận childId tường minh, trang thiết lập truyền id bé và hiện lựa chọn muốn khi lưu lỗi", () => {
  const store = readFileSync(new URL("../lib/store.tsx", import.meta.url), "utf8");
  const page = readFileSync(new URL("../app/phu-huynh/bat-dau/page.tsx", import.meta.url), "utf8");
  assert.match(store, /async setConsent\(patch, childId\)/);
  assert.match(store, /const id = childId \?\? live\.current\.activeChildId;/, "ưu tiên id truyền vào, không đọc activeChildId đang có thể đổi");
  assert.match(page, /setConsent\(changed, childId\)/, "saveOnce ghi theo childId của bé đang thiết lập");
  assert.match(page, /setLocal\(want\);\s*if \(ok\)/, "lưu lỗi: công tắc hiển thị đúng lựa chọn muốn để thử lại không cấp lại quyền đã thu hồi");
  assert.match(page, /findUnfinishedTwin/, "P1.2: đối chiếu hồ sơ trước khi tạo lại");
});

test("Vòng 31 P1.3: unsavedKeys rỗng khi máy chủ đã khớp lựa chọn (PATCH mất phản hồi không thành lỗi giả)", () => {
  assert.deepEqual(unsavedKeys(["guidance", "photo"], g(true, false, false), g(true, false, false)), []);
  assert.deepEqual(unsavedKeys(["guidance", "photo"], g(true, true, false), g(true, false, false)), ["photo"]);
});

test("Vòng 31: wiring - không bắt lỗi đối chiếu thành null, đồng bộ store khi dùng lại, ẩn nút tạo cũ, khóa điều hướng khi lưu, sửa biệt danh", () => {
  const store = readFileSync(new URL("../lib/store.tsx", import.meta.url), "utf8");
  const page = readFileSync(new URL("../app/phu-huynh/bat-dau/page.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(page, /api\.family\(\)\.catch\(\(\) => null\);\s*\n\s*const t = /, "P1.2a: lỗi đối chiếu không được thành null rồi tạo tiếp");
  assert.match(page, /Chưa kiểm tra được hồ sơ đã có\. Thử lại\./);
  assert.match(page, /await refreshFamily\(\)/, "P1.2b: đồng bộ store trước khi sang bước quyền");
  assert.match(page, /\{!twin && <button type="submit"/, "P1.2c: ẩn nút Tạo hồ sơ khi hỏi dùng lại");
  assert.match(page, /disabled=\{saving_\} onClick/, "P1.3: khóa Quay lại khi đang lưu");
  assert.match(page, /renameChild/);
  assert.match(store, /refreshFamily\(\): Promise<ApiChild\[\] \| null>/);
});

test("Vòng 32 P1.1: wiring - lưu quyền là KHÓA (không xếp hàng ngầm): nút và công tắc khóa khi lưu, nhãn 'Đang lưu…', 'Để tất cả tắt' hiện công tắc tắt ngay", () => {
  const page = readFileSync(new URL("../app/phu-huynh/bat-dau/page.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(page, /queued/, "không còn hàng đợi ngầm");
  assert.match(page, /if \(!childId \|\| saving\.current\) return;/, "lần bấm lặp bị bỏ qua đồng bộ");
  assert.match(page, /className="btn primary block" disabled=\{busy \|\| saving_\}/, "nút Lưu khóa khi đang lưu");
  assert.match(page, /className="btn block" disabled=\{busy \|\| saving_\} onClick[\s\S]*?\}>\{pressed === "off" \? "Đang lưu…" : "Để tất cả tắt"\}/, "nút Để tất cả tắt khóa và đổi nhãn");
  assert.match(page, /className=\{a\.sw\} disabled=\{busy \|\| saving_\}/, "công tắc khóa khi đang lưu");
  assert.match(page, /setLocal\(want\)/, "công tắc hiện ngay lựa chọn đang lưu");
});

test("Vòng 32 P2.2: ageBand ở máy chủ chỉ nhận hai nhóm và đặt tuổi đại diện, nên màn thiết lập KHÔNG có nút sửa tuổi (tránh ghi sai tuổi chính xác)", () => {
  const page = readFileSync(new URL("../app/phu-huynh/bat-dau/page.tsx", import.meta.url), "utf8");
  const api = readFileSync(new URL("../lib/api.ts", import.meta.url), "utf8");
  assert.doesNotMatch(page, /ageBand/);
  assert.doesNotMatch(api, /ageBand/);
});
