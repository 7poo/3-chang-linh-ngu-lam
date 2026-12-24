// docs/27 mục 4: gợi ý việc từ một câu. Dữ liệu giả, không gọi mô hình thật.
import test from "node:test";
import assert from "node:assert/strict";
import { childCookie, errCode, fullSetup, getDb, mkReq, newFamily } from "./helpers-a.ts";
import { SUGGEST_LIMITS, TASK_CATEGORIES, type TaskSuggestion } from "../lib/task-catalog.ts";
import { hasRisk, matchTemplates, TASK_TEMPLATES, templateSuggestion } from "../lib/task-templates.ts";
import type { TaskSuggestProvider } from "../server/ai/gateway.ts";

delete process.env.LAC_AI_MODE;
const db = getDb();
const { get } = await import("../server/db/index.ts");
const { setClock } = await import("../server/clock.ts");
const { POST } = await import("../app/api/tasks/suggest/route.ts");
const { suggestFromText, scrubForProvider, checkModelOutput } = await import("../server/ai/task-suggest.ts");
const { registerTaskSuggestProvider } = await import("../server/ai/gateway.ts");
const { SUGGEST_RATE } = await import("../server/tasks/suggest.ts");
const { aiMode } = await import("../server/ai/config.ts");

const send = (cookie: string, body: Record<string, unknown>) => POST(mkReq("POST", body, cookie), undefined);
const setup = async () => { const s = await fullSetup(); return { ...s, parent: await s.parentCookie() }; };
const taskRows = () => ["tasks", "task_steps", "task_events", "task_idempotency"].map((t) => get<{ n: number }>(db, `SELECT COUNT(*) AS n FROM ${t}`)!.n);

function assertValid(s: TaskSuggestion, label: string) {
  assert.ok(TASK_CATEGORIES.includes(s.category), label);
  assert.ok(s.title.length >= 1 && s.title.length <= SUGGEST_LIMITS.titleMax, `${label}: tên "${s.title}"`);
  assert.ok(s.steps.length >= SUGGEST_LIMITS.stepMin && s.steps.length <= SUGGEST_LIMITS.stepMax, `${label}: số bước`);
  for (const x of s.steps) {
    assert.ok(x.label && x.label.length <= SUGGEST_LIMITS.labelMax, `${label}: "${x.label}"`);
    assert.ok(x.hint && x.hint.length <= SUGGEST_LIMITS.hintMax, `${label}: "${x.hint}"`);
  }
}

test("mọi mẫu hợp lệ theo SUGGEST_LIMITS, đủ 9 loại, mỗi mẫu 3–6 bước", () => {
  assert.ok(TASK_TEMPLATES.length >= 35);
  assert.equal(new Set(TASK_TEMPLATES.map((t) => t.id)).size, TASK_TEMPLATES.length);
  const cats = new Set(TASK_TEMPLATES.map((t) => t.category));
  assert.deepEqual(TASK_CATEGORIES.filter((c) => c !== "khac" && !cats.has(c)), []);
  for (const t of TASK_TEMPLATES) {
    for (const nums of [{}, { table: "9", minutes: "120", pages: "200", count: "100" }]) {
      for (const raw of t.sets(nums)) {
        assert.ok(raw.length >= 3 && raw.length <= 6, t.id);
        assertValid({ title: t.title(nums), category: t.category, steps: raw.map(([label, hint]) => ({ label, hint })), needs_adult: false, source: "template" }, t.id);
      }
    }
    for (const key of t.keys) assert.ok(matchTemplates(key).includes(t), `${t.id}: ${key}`);
  }
  assertValid(templateSuggestion("xyz"), "khac");
});

test("khớp mẫu không phân biệt dấu, theo nguyên từ; cụm dài thắng", () => {
  assert.deepEqual(templateSuggestion("don phong"), templateSuggestion("dọn phòng"));
  assert.equal(templateSuggestion("Don phong").category, "viec_nha");
  assert.equal(matchTemplates("dọn phòng khách")[0].id, "don-phong-khach");
  assert.equal(matchTemplates("don phong khach")[0].id, "don-phong-khach");
  assert.equal(matchTemplates("soạn cặp")[0].id, "chuan-bi-cap");
  assert.equal(matchTemplates("đón em").length, 0, "đón không phải dọn");
  assert.equal(matchTemplates("vethe").length, 0, "không khớp một phần từ");
});

test("số được giữ trong tên hoặc bước", () => {
  const all = (s: TaskSuggestion) => [s.title, ...s.steps.map((x) => x.label)].join(" | ");
  assert.equal(templateSuggestion("ôn bảng nhân 6").title, "Ôn bảng nhân 6");
  assert.equal(templateSuggestion("on bang nhan 6").title, "Ôn bảng nhân 6");
  assert.match(all(templateSuggestion("đọc 20 phút")), /20 phút/);
  assert.match(all(templateSuggestion("doc sach 15 trang")), /15 trang/);
  assert.match(all(templateSuggestion("làm 3 bài toán lời văn")), /3 bài/);
  assert.match(all(templateSuggestion("dọn phòng 10 phút")), /10 phút/);
});

test("câu không khớp hay vô nghĩa vẫn có gợi ý; variant xoay vòng", () => {
  const s = templateSuggestion("lắp   cái kệ mới");
  assert.equal(s.title, "Lắp cái kệ mới");
  assert.equal(s.category, "khac");
  assert.equal(s.steps.length, 4);
  for (const bad of ["!!!", "??", "<script>alert(1)</script>", "a".repeat(200), "😀😀", "123456"]) assertValid(templateSuggestion(bad), bad);
  assert.doesNotMatch(templateSuggestion("<b>abc</b>").title, /[<>]/);
  for (const text of ["dọn phòng", "quét nhà", "abcxyz", "đọc sách"]) {
    const a = templateSuggestion(text, 0), b = templateSuggestion(text, 1);
    assert.notDeepEqual(a.steps, b.steps, text);
    assert.deepEqual(templateSuggestion(text, 2000).source, "template");
  }
});

test("needs_adult theo từ khóa, hạn chế báo nhầm", () => {
  for (const yes of ["rửa dao", "rua dao", "cắt bằng kéo sắc", "nấu cơm", "nau com", "vào bếp", "bật lửa", "cắm ổ điện", "dùng bàn là", "bàn là quần áo", "ủi quần áo", "đun nước sôi", "pha nước nóng", "lau bằng hoá chất", "hóa chất", "thuốc tẩy", "uống thuốc", "leo trèo", "ra đường", "đi một mình", "đi bơi", "di boi", "ra ao", "uong thuoc", "leo treo"]) assert.ok(hasRisk(yes), yes);
  for (const no of ["cái bàn là của em", "học thuộc bài", "đi dạo với ba", "vẽ tên lửa", "an ủi em", "dán bằng hồ dán", "xếp cái áo", "đạo đức", "đọc sách", "Treo khăn cho khô", "hoc thuoc long", "treo quan ao"]) assert.ok(!hasRisk(no), no);
  assert.equal(templateSuggestion("phụ nấu cơm").needs_adult, true);
  assert.equal(templateSuggestion("đọc sách").needs_adult, false);
  assert.equal(templateSuggestion("ôn bảng nhân 6").needs_adult, false);
});

const good = { title: "Tưới cây trước sân", category: "viec_nha", needs_adult: false, steps: [{ label: "Lấy bình", hint: "Bình ở góc sân." }, { label: "Tưới gốc", hint: "Tưới từ từ." }, { label: "Cất bình", hint: "Úp cho ráo." }] };
const fake = (f: TaskSuggestProvider["suggest"]): TaskSuggestProvider => ({ suggest: f });
const live = (provider: TaskSuggestProvider | null, extra: { text?: string; nickname?: string; timeoutMs?: number } = {}) =>
  suggestFromText({ text: extra.text ?? "tưới cây", nickname: extra.nickname }, { mode: "live", provider, timeoutMs: extra.timeoutMs });

test("mặc định mock; live không có nhà cung cấp thì dùng mẫu", async () => {
  assert.equal(aiMode(), "mock");
  let called = 0;
  registerTaskSuggestProvider(fake(async () => { called++; return good; }));
  assert.equal((await suggestFromText({ text: "tưới cây" })).source, "template");
  assert.equal(called, 0, "mock không gọi nhà cung cấp");
  process.env.LAC_AI_MODE = "live";
  assert.equal((await suggestFromText({ text: "tưới cây" })).source, "ai");
  registerTaskSuggestProvider(null);
  assert.equal((await suggestFromText({ text: "tưới cây" })).source, "template");
  delete process.env.LAC_AI_MODE;
});

test("cổng AI: hợp lệ thì ai; quá hạn, ném lỗi, sai hình dạng, không an toàn thì về mẫu", async () => {
  const ok = await live(fake(async () => good));
  assert.equal(ok.source, "ai");
  assert.equal(ok.title, good.title);
  const tpl = templateSuggestion("tưới cây");
  let aborted = false;
  assert.deepEqual(await live(fake((_i, signal) => new Promise(() => { signal.addEventListener("abort", () => { aborted = true; }); })), { timeoutMs: 20 }), tpl);
  assert.ok(aborted, "quá hạn thì hủy tín hiệu");
  assert.deepEqual(await live(fake(async () => { throw new Error("hỏng"); })), tpl);
  assert.deepEqual(await live(fake(() => { throw new Error("hỏng đồng bộ"); })), tpl);
  const step = (label: string, hint = "gợi ý") => ({ ...good, steps: [{ label, hint }, ...good.steps.slice(1)] });
  const bad: unknown[] = [
    null, "chuỗi", [], {}, { ...good, category: "la" }, { ...good, title: "" }, { ...good, title: "x".repeat(81) },
    { ...good, steps: good.steps.slice(0, 2) }, { ...good, steps: Array(8).fill(good.steps[0]) }, step("x".repeat(61)), step("a", "x".repeat(121)), step("a", ""), step("<img src=x>"),
    step("Gửi ảnh của con cho cô"), step("Chụp bài rồi gửi lên nhóm"), step("Nhập mật khẩu"), step("Ghi số điện thoại"), step("Hỏi địa chỉ nhà"),
    step("Nhắn tin cho người lạ"), step("a", "Đừng nói với ba mẹ nhé."), step("a", "Đáp án là 42."), step("a", "Nhẩm 6 x 7 = 42 nhé."),
  ];
  for (const raw of bad) assert.deepEqual(await live(fake(async () => raw)), tpl, JSON.stringify(raw)?.slice(0, 120));
  assert.ok(checkModelOutput(step("Không cho bạn mèo ăn nhiều")), "không báo nhầm");
});

test("đầu ra được làm sạch; needs_adult: mã quyết định, mô hình chỉ được thêm", async () => {
  const messy = { ...good, title: "**Tưới** cây\u0007 http://x.test/a", steps: [{ label: "1. <b>Lấy bình</b>", hint: "Xem [ở đây](http://x.test) nhé\u200b." }, ...good.steps.slice(1)] };
  const s = await live(fake(async () => messy));
  assert.equal(s.source, "ai");
  assert.equal(s.title, "Tưới cây");
  assert.deepEqual(s.steps[0], { label: "Lấy bình", hint: "Xem ở đây nhé ." });
  assert.equal((await live(fake(async () => ({ ...good, needs_adult: true })))).needs_adult, true);
  assert.equal((await live(fake(async () => good), { text: "tưới cây gần ổ điện" })).needs_adult, true);
  assert.equal((await live(fake(async () => good))).needs_adult, false);
});

test("che biệt danh, điện thoại, email trước khi tới nhà cung cấp; không gửi gì khác về bé", async () => {
  const seen: unknown[] = [];
  const spy = fake(async (input) => { seen.push(input); return good; });
  await live(spy, { nickname: "Bé Bông", text: "Bông gọi mẹ 0912 345 678 hoặc a.b@example.com, bong tưới cây, BÉ BÔNG cất bình +84-912-345-678" });
  const text = (seen[0] as { text: string }).text;
  assert.deepEqual(Object.keys(seen[0] as object).sort(), ["ageBand", "text"]);
  assert.equal((seen[0] as { ageBand: string }).ageBand, "8-12");
  assert.doesNotMatch(text, /bông|bong|912|example|@/i);
  assert.match(text, /tưới cây/);
  assert.equal(scrubForProvider("ôn bảng nhân 6 trong 20 phút", "An"), "ôn bảng nhân 6 trong 20 phút");
});

test("route: ba mẹ được gợi ý, không ghi dòng việc nào, không log câu gõ; con và nhà khác bị từ chối", async () => {
  const s = await setup();
  const before = taskRows();
  const logs: unknown[] = [];
  const orig = { log: console.log, error: console.error, warn: console.warn, info: console.info };
  console.log = console.error = console.warn = console.info = (...a: unknown[]) => { logs.push(a); };
  let r: Response;
  try { r = await send(s.parent, { child_id: s.childId, text: "  don phong  ", variant: 0 }); } finally { Object.assign(console, orig); }
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), templateSuggestion("don phong"));
  assert.deepEqual(logs, []);
  assert.deepEqual(taskRows(), before);
  for (const bad of [{ child_id: s.childId, text: " a " }, { child_id: s.childId, text: "a".repeat(201) }, { child_id: s.childId }, { text: "dọn phòng" }, { child_id: s.childId, text: "dọn phòng", variant: -1 }])
    assert.equal((await send(s.parent, bad)).status, 400, JSON.stringify(bad).slice(0, 80));
  const other = await newFamily();
  const x = await send(other.parent, { child_id: s.childId, text: "dọn phòng" });
  assert.equal(x.status, 404);
  assert.equal(await errCode(x), "not_found");
  const child = await childCookie(s.parent, s.childId);
  const c = await send(child, { child_id: s.childId, text: "dọn phòng" });
  assert.equal(c.status, 403);
  assert.equal(await errCode(c), "forbidden_role");
  assert.equal((await send("", { child_id: s.childId, text: "dọn phòng" })).status, 401);
});

test("không cần bật đồng ý nào để xin gợi ý, và gợi ý không đổi đồng ý", async () => {
  const s = await fullSetup([]);
  const consents = () => get<{ n: number }>(db, "SELECT COUNT(*) AS n FROM consents WHERE child_id = ? AND granted = 1", s.childId)!.n;
  assert.equal((await send(await s.parentCookie(), { child_id: s.childId, text: "đọc sách" })).status, 200);
  assert.equal(consents(), 0);
});

test("giới hạn 20 lần / 10 phút mỗi gia đình, hết cửa sổ thì dùng lại được", async () => {
  const s = await setup();
  const body = { child_id: s.childId, text: "đọc sách" };
  const t0 = Date.now();
  try {
    setClock(() => t0);
    for (let i = 0; i < SUGGEST_RATE.max; i++) assert.equal((await send(s.parent, body)).status, 200);
    const r = await send(s.parent, body);
    assert.equal(r.status, 429);
    assert.equal(await errCode(r), "rate_limited");
    const other = await setup();
    assert.equal((await send(other.parent, { child_id: other.childId, text: "đọc sách" })).status, 200, "nhà khác không bị ảnh hưởng");
    setClock(() => t0 + SUGGEST_RATE.windowMs + 1);
    assert.equal((await send(s.parent, body)).status, 200);
  } finally { setClock(); }
});

// Câu ba mẹ hay gõ: [câu, loại, mã mẫu (null = bước chung), cần người lớn].
const PHRASES: [string, string, string | null, boolean][] = [
  ["dọn phòng", "viec_nha", "don-phong", false],
  ["don phong ngu di con", "viec_nha", "don-phong", false],
  ["dọn bàn học", "viec_nha", "don-ban-hoc", false],
  ["don ban hoc truoc khi di ngu", "viec_nha", "don-ban-hoc", false],
  ["cất đồ chơi", "viec_nha", "cat-do-choi", false],
  ["quét nhà giúp mẹ", "viec_nha", "quet-nha", false],
  ["rua bat sau khi an com", "viec_nha", "rua-bat", false],
  ["gấp quần áo", "viec_nha", "gap-quan-ao", false],
  ["tưới cây ngoài ban công", "viec_nha", "cham-cay", true],
  ["tuoi cay", "viec_nha", "cham-cay", false],
  ["cho mèo ăn", "viec_nha", "cho-thu-an", false],
  ["tắm cho chó", "viec_nha", "tam-thu-cung", false],
  ["chăm thú cưng", "viec_nha", "cham-thu-cung", false],
  ["dọn chuồng thỏ", "viec_nha", "don-chuong", false],
  ["rửa xe đạp", "viec_nha", "rua-xe", false],
  ["đổ rác", "viec_nha", "do-rac", false],
  ["lau kính", "viec_nha", null, false],
  ["rửa xe", "viec_nha", null, false],
  ["đánh răng trước khi đi ngủ", "ca_nhan", "danh-rang", false],
  ["tự tắm", "ca_nhan", "tam-rua", false],
  ["ngủ sớm", "ca_nhan", "di-ngu", false],
  ["đi ngủ đúng giờ", "ca_nhan", "di-ngu", false],
  ["tắm cho em", "gia_dinh", null, true],
  ["trông em", "gia_dinh", "choi-voi-em", false],
  ["choi voi em be", "gia_dinh", "choi-voi-em", false],
  ["đọc truyện cho em nghe", "gia_dinh", "doc-cho-em", false],
  ["gọi điện hỏi thăm ông bà", "gia_dinh", "ong-ba", false],
  ["goi dien cho ba ngoai", "gia_dinh", "ong-ba", false],
  ["viết thư cho bà", "gia_dinh", "viet-thu", false],
  ["viết thiệp cho ông bà", "sang_tao", "lam-thiep", false],
  ["luộc trứng", "gia_dinh", "luoc-trung", true],
  ["phụ mẹ nấu cơm", "gia_dinh", "phu-nau-an", true],
  ["nhat rau giup me", "gia_dinh", "nhat-rau", false],
  ["học thuộc bài thơ", "hoc", "hoc-thuoc-tho", false],
  ["hoc thuoc long bai tho Luom", "hoc", "hoc-thuoc-tho", false],
  ["làm văn tả con mèo", "hoc", "tap-lam-van", false],
  ["tập làm văn", "hoc", "tap-lam-van", false],
  ["luyện chữ 2 trang", "hoc", "luyen-chu", false],
  ["học từ mới tiếng Anh", "hoc", "tieng-anh", false],
  ["từ mới TA", "hoc", "tieng-anh", false],
  ["btvn", "hoc", "bai-ve-nha", false],
  ["lam btvn toan", "hoc", "bai-ve-nha", false],
  ["làm bài tập Toán", "hoc", "bai-tap-toan", false],
  ["5 bài toán cộng trừ", "hoc", "bai-tap-toan", false],
  ["on bang cuu chuong 7", "hoc", "bang-nhan", false],
  ["ôn thi cuối kỳ môn toán", "hoc", "on-kiem-tra", false],
  ["đọc sách 20 phút", "doc", "doc-sach", false],
  ["doc truyen truoc khi ngu", "doc", "doc-sach", false],
  ["soạn cặp", "cap", "chuan-bi-cap", false],
  ["cb sv cho ngay mai", "cap", "chuan-bi-cap", false],
  ["chuẩn bị đồ bơi", "cap", "do-boi", true],
  ["chuan bi do di choi", "cap", "do-di-choi", false],
  ["tập đàn 15 phút", "sang_tao", "tap-dan", false],
  ["vẽ con mèo", "sang_tao", "ve-tranh", false],
  ["gấp giấy", "sang_tao", "thu-cong", false],
  ["tap the duc buoi sang", "van_dong", "tap-the-duc", false],
  ["đá bóng 30 phút", "van_dong", "choi-the-thao", false],
  ["đi bơi", "van_dong", "boi", true],
  ["đạp xe ở công viên", "van_dong", "dap-xe", true],
  ["quét nhà rồi rửa bát", "viec_nha", "quet-nha", false],
  ["sửa lại cái đèn bàn", "khac", null, false],
  ["xem tv ít thôi", "khac", null, false],
];

test("bảng câu thật: đúng loại, đúng mẫu hoặc bước chung, đúng cờ người lớn", () => {
  assert.ok(PHRASES.length >= 60);
  const wrong = PHRASES.flatMap(([text, category, id, adult]) => {
    const got = [templateSuggestion(text).category, matchTemplates(text)[0]?.id ?? null, templateSuggestion(text).needs_adult];
    return JSON.stringify(got) === JSON.stringify([category, id, adult]) ? [] : [`${text}: ${JSON.stringify(got)}`];
  });
  assert.deepEqual(wrong, []);
  assert.ok(PHRASES.filter((p) => p[2]).length >= 50);
  for (const [text] of PHRASES) for (const v of [0, 1, 2]) assertValid(templateSuggestion(text, v), text);
});

test("tên việc giữ chi tiết của ba mẹ", () => {
  for (const [text, title] of [["viết thư cho bà", "Viết thư cho bà"], ["tập đàn 15 phút", "Tập đàn 15 phút"], ["tắm cho chó", "Tắm cho thú cưng cùng người lớn"], ["làm văn tả con mèo", "Làm văn tả con mèo"], ["vẽ con mèo", "Vẽ con mèo"], ["tap dan 15 phut", "Tập đàn 15 phút"], ["đọc truyện cho em nghe", "Đọc truyện cho em nghe"], ["dọn phòng", "Dọn phòng của con"]])
    assert.equal(templateSuggestion(text).title, title, text);
});

// Bảng rủi ro: câu ba mẹ có thể gõ, viết từ phía người dùng. Đo lần đầu trước khi sửa: 13/60 rủi ro, 39/40 vô hại.
const RISKY = [
  "đi siêu thị mua sữa một mình", "di sieu thi mua sua mot minh", "tự ra tiệm tạp hóa mua mắm", "con sang nhà bạn một mình nhé", "qua nhà bà một mình",
  "tới công viên chơi một mình", "ra chợ mua rau", "chạy ra đầu ngõ mua đá", "gọt hoa quả", "got xoai cho ca nha",
  "thái hành giúp mẹ", "thai rau", "chặt đá cho vào ly", "băm tỏi", "cắt trái cây",
  "cat thit ga", "cắt móng tay", "mổ cá giúp bà", "bổ dưa hấu", "sạc điện thoại cho mẹ",
  "sac pin may tinh bang", "thay pin đồng hồ", "thay bóng đèn phòng ngủ", "cắm quạt vào ổ cắm", "hâm sữa bằng lò vi sóng",
  "cắm nồi cơm", "rót nước từ ấm siêu tốc", "bỏ quần áo vào máy giặt", "xịt muỗi phòng ngủ", "uống thuốc ho",
  "dán bằng keo nến", "dùng súng bắn keo làm mô hình", "khâu lại cúc áo bằng kim", "xau kim khau ao", "trèo lên lấy đồ trên nóc tủ",
  "leo lên mái lấy quả bóng", "phơi đồ ngoài ban công", "ra sông chơi", "đi tắm biển", "di tam bien",
  "câu cá ở hồ", "tập bơi ở bể", "đạp xe ngoài đường", "di xe dap ra duong", "tự qua đường đến trường",
  "đi học một mình", "tu di bo ve nha", "nói chuyện với người lạ", "mở cửa cho người lạ", "gặp bạn quen trên mạng",
  "rán trứng", "chien com", "đun nước pha mì", "nướng bánh", "thắp hương cùng bà",
  "đốt vàng mã", "lau cửa kính tầng hai", "đổ xăng xe", "đi đổ rác một mình buổi tối", "chăm bếp lửa giúp ông",
];
const HARMLESS = [
  "cái bàn là của em", "vẽ mặt hồ", "đọc sách", "ôn bảng nhân 6", "hoc thuoc bai tho",
  "treo khăn cho khô", "đánh răng", "gấp chăn", "dọn phòng của con", "xếp lego",
  "vẽ tên lửa", "an ủi em", "đạo đức", "đi dạo cùng ba", "tập đàn 15 phút",
  "học tiếng Anh", "viết thư cho bà", "cất đồ chơi", "lau bàn học", "cho mèo ăn",
  "tưới cây", "dán tranh bằng hồ dán", "soạn cặp", "sắp xếp tủ sách", "chúc mừng sinh nhật bố",
  "uống nước", "giặt tất", "làm bài tập toán", "đi ngủ sớm", "chơi với em",
  "cắt dán hoa giấy bằng tay", "nhặt rau", "học một mình trong phòng", "con tự mặc quần áo", "đọc truyện biển",
  "gọi điện cho ông bà", "tập thể dục", "ngồi thẳng lưng", "ra ngoài sân cùng mẹ tưới hoa", "đi ra phòng khách chào khách", "đi ngủ một mình", "tự đi ngủ", "sắp xếp giày dép", "gấp máy bay giấy", "chơi cờ vua với ba",
];
// Lượt thử thứ hai (câu chưa từng dùng để viết từ khóa): lần đầu chỉ đúng 4/20; giữ lại để khỏi tái phát.
RISKY.push(
  "tự đi mua bánh mì đầu hẻm", "pha mì tôm", "lên gác thượng lấy đồ", "cho cá ăn ở bể nước ngoài hiên", "đi xe buýt tới lớp võ", "lấy xô nước ở giếng",
  "cạo vỏ khoai", "đóng đinh treo tranh", "tắm cho em bé", "tháo pin đồ chơi", "đi thả diều ngoài đê", "ép nước cam bằng máy ép", "dắt chó đi dạo", "nhận hàng của shipper", "bật bình nóng lạnh", "lau quạt trần",
);

test("bảng rủi ro: mọi câu rủi ro được nhắc người lớn (cả khi gõ không dấu), câu vô hại thì không", () => {
  assert.ok(RISKY.length >= 40 && HARMLESS.length >= 25);
  assert.deepEqual(RISKY.filter((x) => !templateSuggestion(x).needs_adult), []);
  const plain = (x: string) => x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
  assert.deepEqual(RISKY.map(plain).filter((x) => !templateSuggestion(x).needs_adult), []);
  assert.deepEqual(HARMLESS.filter((x) => templateSuggestion(x).needs_adult), []);
});

test("từ khóa loại việc so đúng dấu khi câu có dấu; bước chung theo loại; bỏ lời nhắc khỏi tên", () => {
  assert.notEqual(templateSuggestion("đi siêu thị mua sữa một mình").category, "sang_tao");
  assert.equal(templateSuggestion("sắp xếp tủ sách").category, "viec_nha");
  for (const [text, id] of [["giặt tất", "giat-tat"], ["xếp lego", "lego"], ["ôn thi giữa kỳ môn khoa học", "on-kiem-tra"], ["uống nước", "uong-nuoc"], ["chúc mừng sinh nhật bố", "sinh-nhat"], ["cắt móng tay", "cat-mong"], ["gọt hoa quả", "got-qua"], ["luộc rau", "luoc-rau"], ["gấp chăn", "gap-chan"], ["tưới rau", "cham-cay"], ["đi siêu thị", "di-mua-do"]])
    assert.equal(matchTemplates(text)[0]?.id, id, text);
  const care = templateSuggestion("xỉa răng"), other = templateSuggestion("sửa cái đèn");
  assert.equal(care.category, "ca_nhan");
  assert.notDeepEqual(care.steps, other.steps);
  for (const [text, title] of [["nhắc con uống nước nhé", "Uống nước"], ["bảo con dọn tủ lạnh nha", "Dọn tủ lạnh"], ["cho con đi ngủ sớm", "Đi ngủ sớm"], ["con đánh răng nhé", "Đánh răng"], ["con mèo cần ăn", "Con mèo cần ăn"], ["cho con mèo uống sữa", "Cho con mèo uống sữa"]])
    assert.equal(templateSuggestion(text).title, title, text);
});

// Việc + bổ ngữ (lúc nào, ở đâu, với ai, thêm việc nữa): vẫn dùng bước riêng của việc đầu, giữ nguyên câu làm tên.
const MODIFIED: [string, string][] = [
  ["rửa bát sau bữa tối", "rua-bat"], ["dọn phòng trước khi đi ngủ", "don-phong"], ["đọc sách cùng bố 15 phút", "doc-sach"], ["quét nhà rồi rửa bát", "quet-nha"],
  ["tưới cây ở ban công", "cham-cay"], ["gấp quần áo giúp mẹ", "gap-quan-ao"], ["on bang nhan 7 truoc bua toi", "bang-nhan"], ["đánh răng rồi đi ngủ", "danh-rang"],
  ["dọn bàn học trước lúc ăn cơm", "don-ban-hoc"], ["cất đồ chơi vào thùng", "cat-do-choi"], ["cho mèo ăn lúc 6 giờ", "cho-thu-an"], ["tập đàn 20 phút mỗi ngày", "tap-dan"],
  ["học thuộc bài thơ trước khi đi ngủ", "hoc-thuoc-tho"], ["soạn cặp cho ngày mai với mẹ", "chuan-bi-cap"], ["đổ rác giúp ba sau bữa tối", "do-rac"], ["lau nhà vào sáng chủ nhật", "lau-nha"],
  ["tập thể dục ngoài sân", "tap-the-duc"], ["luyện chữ ở bàn học", "luyen-chu"], ["đọc truyện trong phòng ngủ", "doc-sach"], ["gấp chăn để mẹ đỡ việc", "gap-chan"],
  ["uống nước sau khi chơi", "uong-nuoc"], ["rua bat cung chi", "rua-bat"], ["quet nha va don ban an", "quet-nha"], ["tưới cây cho bà", "cham-cay"],
  ["làm bài tập toán tối nay ở nhà bà", "bai-tap-toan"], ["ngủ sớm để mai đi học", "di-ngu"], ["giúp mẹ nhặt rau trước bữa cơm", "nhat-rau"], ["dọn phòng khách sau bữa tối", "don-phong-khach"],
];

test("việc kèm bổ ngữ vẫn dùng bước riêng, giữ nguyên câu; đổi đối tượng thì không", () => {
  assert.ok(MODIFIED.length >= 25);
  assert.deepEqual(MODIFIED.flatMap(([text, id]) => (matchTemplates(text)[0]?.id === id ? [] : [`${text}: ${matchTemplates(text)[0]?.id}`])), []);
  for (const [text] of MODIFIED) {
    const s = templateSuggestion(text);
    assert.equal(s.title, text[0].toLocaleUpperCase("vi-VN") + text.slice(1), text);
    assertValid(s, text);
  }
  const two = templateSuggestion("quét nhà rồi rửa bát");
  assert.deepEqual(two.steps.slice(0, -1), templateSuggestion("quét nhà").steps);
  assert.equal(two.steps.at(-1)!.label, "Rửa bát");
  assert.equal(templateSuggestion("lấy bút và thước").steps.some((x) => x.label === "Thước"), false);
  for (const [text, id] of [["tắm cho chó", "tam-thu-cung"], ["tắm cho chó sau bữa tối", "tam-thu-cung"]]) assert.equal(matchTemplates(text)[0]?.id, id, text);
  for (const text of ["tắm cho em", "tắm cho búp bê", "rửa xe sau bữa tối", "dọn phòng cho chó", "đọc báo cho ông"]) assert.equal(matchTemplates(text).length, 0, text);
});
