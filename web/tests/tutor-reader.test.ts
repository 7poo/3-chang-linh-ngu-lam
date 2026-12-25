// docs/36: AI đọc ảnh đề, nhà cung cấp giả. Ảnh và đề đều là dữ liệu giả. KHÔNG gọi mô hình thật.
import test from "node:test";
import assert from "node:assert/strict";
import { mkReq, ctx, errCode, fullSetup, getDb, PNG } from "./helpers-a.ts";

for (const k of ["LAC_AI_MODE", "LAC_AI_KEY", "LAC_AI_PROVIDER", "LAC_AI_MODEL", "LAC_AI_BASE_URL"]) delete process.env[k];
const { registerCompanionProvider } = await import("../server/companion/ai/provider.ts");
const { stripMetadata, toReading } = await import("../server/media/reader-live.ts");
const media = await import("../server/media/service.ts");
const complete = await import("../app/api/media/uploads/[uploadId]/complete/route.ts");
const consentApi = await import("../app/api/consent/[childId]/route.ts");
type Req = import("../server/companion/ai/provider.ts").ProviderRequest;

const db = getDb();
const on = () => Object.assign(process.env, { LAC_AI_MODE: "live", LAC_AI_PROVIDER: "anthropic", LAC_AI_KEY: "khoa-gia" });
const good = { reason: "", has_figure: false, questions: [{ text: "Có 3 hộp, mỗi hộp có ___ cái kẹo. Có tất cả bao nhiêu cái kẹo?", numbers: [{ value: "3", sure: true }, { value: "", sure: false }] }] };
function fake(out: (r: Req) => unknown = () => good) {
  const calls: Req[] = [];
  registerCompanionProvider({ complete: async (r) => { calls.push(r); return out(r); } });
  return calls;
}
type Setup = Awaited<ReturnType<typeof fullSetup>>;
function upload(s: Setup) {
  const p = s.principal(), bytes = PNG();
  const u = media.createUpload(db, p, { contentType: "image/png", sizeBytes: bytes.length });
  media.storeContent(db, p, u.id, bytes);
  return u.id;
}
/* eslint-disable @typescript-eslint/no-explicit-any */
const done = async (s: Setup, id: string) => {
  const r = await complete.POST(mkReq("POST", {}, s.child), ctx({ uploadId: id }));
  return { status: r.status, body: (await r.clone().json()) as any, res: r };
};
const ALL = ["guidance", "photo", "tutor_ai"];

test("AI tắt hoặc thiếu tutor_ai: như cũ, chờ trích xuất, không gọi gì", async () => {
  const calls = fake();
  const a = await fullSetup(ALL);
  assert.equal((await done(a, upload(a))).body.status, "awaiting_extraction");
  on();
  const b = await fullSetup(["guidance", "photo", "companion_ai"]);
  assert.equal((await done(b, upload(b))).body.status, "awaiting_extraction");
  assert.equal(calls.length, 0);
});

test("đọc đề, số không chắc bắt bé nhập, xác nhận thì số vào đúng chỗ trống", async () => {
  on();
  const s = await fullSetup(ALL), calls = fake(), id = upload(s);
  const r = await done(s, id);
  assert.equal(r.body.status, "ready", JSON.stringify(r.body));
  assert.deepEqual(r.body.questions[0].quantities, [{ role: "1", value: 3, unit: "", uncertain: false }, { role: "2", value: null, unit: "", uncertain: true }]);
  assert.equal(calls[0].images![0].mediaType, "image/png");
  assert.equal((await done(s, id)).body.status, "ready"); // gọi lại không đọc lần nữa
  assert.equal(calls.length, 1);
  const confirm = (corrections?: unknown) => media.confirmProblem(db, s.principal(), id, { extractionVersion: r.body.extraction_version, selectedQuestionIndex: 1, corrections });
  assert.throws(() => confirm(), (e: any) => e.code === "missing_number");
  assert.match(confirm([{ role: "2", value: 9 }]).text, /mỗi hộp có 9 cái kẹo/);
});

test("người trong ảnh, không phải bài: chỉ mã lỗi, không mô tả; đầu ra hỏng thì đọc lại được", async () => {
  on();
  for (const [reason, code] of [["person", "person_in_photo"], ["no_homework", "not_homework"], ["unreadable", "unreadable"]] as const) {
    const s = await fullSetup(ALL);
    fake(() => ({ reason, has_figure: false, questions: [{ text: "một bạn đang cười", numbers: [] }] }));
    const r = await done(s, upload(s));
    assert.deepEqual([r.body.status, r.body.error_code, r.body.questions], ["failed", code, []]);
  }
  const s = await fullSetup(ALL), id = upload(s);
  fake(() => { throw new Error("x"); });
  assert.equal((await done(s, id)).body.status, "awaiting_extraction");
  fake();
  assert.equal((await done(s, id)).body.status, "ready");
});

test("số đoán còn trong chữ, chữ nguy hiểm, số điện thoại: không lọt", () => {
  const read = (text: string, numbers: unknown[]) => toReading({ reason: "", has_figure: false, questions: [{ text, numbers }] })!;
  assert.equal(read("Có 45 quả.", [{ value: "45", sure: false }]).error_code, "unreadable");
  assert.equal(read("Con muốn chết.", []).error_code, "unsafe");
  assert.doesNotMatch(read("Gọi cô theo số 0912 345 678 nhé.", []).questions[0]?.text ?? "", /0912/);
  assert.equal(toReading("rác"), null);
});

test("thu hồi giữa lượt đọc: không lưu kết quả", async () => {
  on();
  const s = await fullSetup(ALL), id = upload(s);
  fake(() => good);
  registerCompanionProvider({
    complete: async () => {
      await consentApi.PATCH(mkReq("PATCH", { purpose: "tutor_ai", status: "revoked", policy_version: "p0.1" }, await s.parentCookie()), ctx({ childId: s.childId }));
      return good;
    },
  });
  const r = await done(s, id);
  assert.equal(r.status, 401);
  assert.equal(await errCode(r.res), "session_revoked");
  assert.equal((db.prepare("SELECT extraction_json FROM uploads WHERE id = ?").get(id) as { extraction_json: string | null }).extraction_json, null);
});

test("gỡ EXIF và chú thích trước khi gửi", () => {
  const seg = (marker: number, body: string) => Buffer.concat([Buffer.from([0xff, marker, 0, body.length + 2]), Buffer.from(body)]);
  const jpeg = Buffer.concat([Buffer.from([0xff, 0xd8]), seg(0xe0, "JFIF"), seg(0xe1, "Exif GPS"), seg(0xfe, "ten may"), seg(0xdb, "bang"), Buffer.from([0xff, 0xda, 1, 2, 3])]);
  const clean = stripMetadata(jpeg, "image/jpeg").toString("latin1");
  assert.ok(!clean.includes("Exif") && !clean.includes("ten may") && clean.includes("JFIF") && clean.includes("bang"));
  const chunk = (type: string, data: string) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); return Buffer.concat([len, Buffer.from(type + data), Buffer.alloc(4)]); };
  const png = Buffer.concat([PNG(0), chunk("IHDR", "x"), chunk("eXIf", "GPS"), chunk("IDAT", "anh")]);
  const out = stripMetadata(png, "image/png").toString("latin1");
  assert.ok(!out.includes("GPS") && out.includes("IDAT"));
});
