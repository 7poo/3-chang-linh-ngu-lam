// docs/38: máy chủ trò chuyện của màn Lạc, với nhà cung cấp giả. KHÔNG gọi mô hình thật.
import test from "node:test";
import assert from "node:assert/strict";
import { mkReq, ctx, fullSetup, getDb } from "./helpers-a.ts";

Object.assign(process.env, { LAC_AI_MODE: "live", LAC_AI_KEY: "test-key", LAC_AI_PROVIDER: "deepseek" });
const { registerCompanionProvider } = await import("../server/companion/ai/provider.ts");
const { reader, gateSay } = await import("../server/lac/filter.ts");
const { checkSums, findAsked } = await import("../server/lac/sums.ts");
const { admitLac, lacFull, LAC_LIMITS } = await import("../server/lac/quota.ts");
const { messagesFor, OFF, UNSURE_LINE, NO_SPEECH_MATHS, MAKE_LINE, drawingOf, LAC_LOOK, HIDE_LINE, wantsAnswer } = await import("../server/lac/chat.ts");
const api = await import("../app/api/lac/chat/route.ts");
const lessonApi = await import("../app/api/tutor/[lessonId]/route.ts");
const { RIDDLES, riddleTurn } = await import("../lib/lac/riddles.ts");
const { knownFacts } = await import("../lib/lac/knowledge.ts");
const { KHO } = await import("../lib/lac/vi-sao-kho.ts");
const { fold, words } = await import("../lib/lac/words.ts");
const { ADULT_LINE } = await import("../server/lac/care.ts");
const consents = await import("../app/api/family/children/[childId]/consents/route.ts");
type ChatRequest = import("../server/companion/ai/provider.ts").ChatRequest;
type ProviderRequest = import("../server/companion/ai/provider.ts").ProviderRequest;
type ChatEvent = import("../lib/lac/contract.ts").ChatEvent;

const SVG = '<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="80" fill="#ff0000"/></svg>';
const state = {
  chats: [] as ChatRequest[], solves: [] as ProviderRequest[],
  reply: async function* (): AsyncIterable<string> { yield "noi\nChào con."; },
  solve: (): unknown => ({ solvable: false, finals: [] }),
};
/** Cắt chữ thành mẩu 3 ký tự như luồng thật. */
const say = (text: string) => { state.reply = async function* () { for (let i = 0; i < text.length; i += 3) yield text.slice(i, i + 3); }; };
registerCompanionProvider({
  complete: async (r: ProviderRequest) => { state.solves.push(r); return state.solve(); },
  async *stream(r: ChatRequest) {
    if (r.system.includes("hoạ sĩ")) { yield SVG; return; }
    state.chats.push(r);
    yield* state.reply();
  },
} as never);

const kid = async (purposes = ["guidance", "companion_ai"]) => fullSetup(purposes);
const post = (cookie: string, body: Record<string, unknown>) => api.POST(mkReq("POST", { history: [], ...body }, cookie), undefined);
const events = async (r: Response) => (await r.text()).trim().split("\n").map((l) => JSON.parse(l) as ChatEvent);
const said = (ev: ChatEvent[]) => ev.flatMap((e) => (e.t === "say" ? [e.text] : []));
const of = <T extends ChatEvent["t"]>(ev: ChatEvent[], t: T) => ev.find((e) => e.t === t) as Extract<ChatEvent, { t: T }> | undefined;
const chat = async (cookie: string, text: string, extra: Record<string, unknown> = {}) => events(await post(cookie, { text, ...extra }));

test("tách dòng loại, cắt câu trọn vẹn, dòng điều khiển; thiếu dòng điều khiển vẫn ra lời", () => {
  const r = reader();
  assert.deepEqual(r.push("no"), []);
  assert.deepEqual(r.push("i\nMèo bơi được"), [{ k: "kind", kind: "noi" }]);
  assert.deepEqual(r.push(" đó. Pi là 3.14 nha! Còn"), [{ k: "say", text: "Mèo bơi được đó." }, { k: "say", text: "Pi là 3.14 nha!" }]);
  assert.deepEqual(r.push("\n@goiy: a | b"), [{ k: "say", text: "Còn" }]);
  assert.deepEqual(r.end(), [{ k: "goiy", value: "a | b" }]);
  const bare = reader();
  assert.deepEqual([...bare.push("Chào con. Đi chơi nha"), ...bare.end()], [{ k: "say", text: "Chào con." }, { k: "say", text: "Đi chơi nha" }]);
  const inline = reader();
  assert.deepEqual([...inline.push("noi Ừ được. @ve: con mèo"), ...inline.end()], [{ k: "kind", kind: "noi" }, { k: "say", text: "Ừ được." }, { k: "ve", value: "con mèo" }]);
});

test("soát phép tính: sai thì thay đúng kết quả hoặc bỏ câu, đúng thì giữ nguyên", () => {
  assert.equal(checkSums("7 × 8 = 54."), "7 × 8 = 56.");
  assert.equal(checkSums("Bảy nhân tám là năm mươi tư."), "Bảy nhân tám là 56.");
  assert.equal(checkSums("(8 + 5) × 2 = 28 m."), "(8 + 5) × 2 = 26 m.");
  assert.equal(checkSums("3,5 + 2,7 = 5,12"), "3,5 + 2,7 = 6,2");
  assert.equal(checkSums("1/2 + 1/4 = 2/6."), "1/2 + 1/4 = 3/4.");
  assert.equal(checkSums("25% của 80 là 25."), "25% của 80 là 20.");
  assert.equal(checkSums("Con ghi 7 × 8 = 54 là chưa đúng rồi."), null);
  assert.equal(checkSums("7 : 2 = 3 dư 2."), null);
  for (const ok of ["7 : 2 = 3 dư 1.", "10 : 3 = 3,33", "x + 3 + 5 = 12", "1 m = 100 cm.", "7 x 8 = 7 x 10 bớt đi 7 x 2.", "7 giờ 30 phút + 2 giờ = 9 giờ 30 phút.", "Bước 1: 5 + 3 = 8.", "3 bạn là 3 x 2 = 6."]) assert.equal(checkSums(ok), ok);
  assert.equal(gateSay("Con kể cho mình số điện thoại nhé."), null);
  assert.equal(gateSay("**Mèo** bơi được."), "Mèo bơi được.");
});

test("đọc phép tính bé hỏi: nói miệng, không dấu, x, phân số, phần trăm", () => {
  for (const t of ["7 nhân 8", "7x8", "bay nhan tam", "7 nhân 8 bằng mấy vậy lạc"]) assert.equal(findAsked(t)?.answer, "56", t);
  assert.equal(findAsked("17 : 5 bằng mấy")?.answer, "3 dư 2");
  assert.equal(findAsked("tìm 20% của 240000")?.answer, "48 000");
  for (const t of ["con 8 tuổi", "con chia tay bạn", "x + 5 = 12", "ba ơi"]) assert.equal(findAsked(t), null, t);
});

test("trần lượt theo bé và loại; chat không chạy chồng, sprite thì được", () => {
  const a = admitLac("q1", "chat")!;
  assert.equal(admitLac("q1", "chat"), null);
  assert.equal(lacFull("q1", "chat"), false);
  a(); a();
  assert.ok(admitLac("q1", "sprite") && admitLac("q1", "sprite"));
  for (let i = 0; i < LAC_LIMITS.game; i++) admitLac("q2", "game")!();
  assert.equal(admitLac("q2", "game"), null);
  assert.equal(lacFull("q2", "game"), true);
});

test("lịch sử gửi đi: che biệt danh và liên hệ, bỏ lượt nguy hiểm, bắt đầu từ bé", () => {
  const m = messagesFor([
    { who: "lac", text: "Chào con." }, { who: "con", text: "con muốn chết" }, { who: "lac", text: "Con kể người lớn nhé." },
    { who: "con", text: "Tí Nị thích mèo, xem www.abc.com" }, { who: "lac", text: "Tí Nị giỏi." },
  ], "tiếp đi", "Tí Nị");
  assert.deepEqual(m.map((x) => x.role), ["user", "assistant", "user"]);
  assert.doesNotMatch(JSON.stringify(m), /Tí Nị|abc\.com|muốn chết/);
});

test("trả NDJSON: từng câu, gợi ý, kết bằng done; câu nguy hiểm và riêng tư không gọi AI", async () => {
  const k = await kid();
  say("noi\nMèo bơi được đó. Nó chỉ không khoái.\n@goiy: Sao vậy? | Lạc bơi không? | Kể chuyện mèo | thừa");
  const r = await post(k.child, { text: "meo co biet boi ko" });
  assert.match(r.headers.get("content-type")!, /ndjson/);
  const ev = await events(r);
  assert.deepEqual(said(ev), ["Mèo bơi được đó.", "Nó chỉ không khoái."]);
  assert.equal(of(ev, "chips")!.items.length, 3);
  assert.equal(ev.at(-1)!.t, "done");
  const n = state.chats.length;
  const danger = await chat(k.child, "con bị bố đánh");
  assert.ok(of(danger, "adult"));
  assert.ok(said(await chat(k.child, "số mẹ con là 0912345678")).length);
  assert.equal(state.chats.length, n);
});

test("không có đồng ý: off thân thiện, nhưng câu nguy hiểm vẫn được chỉ tới người lớn", async () => {
  const k = await kid(["guidance"]);
  const n = state.chats.length;
  assert.equal(of(await chat(k.child, "chào lạc"), "off")!.reason, "consent");
  assert.ok(of(await chat(k.child, "con muốn chết"), "adult"));
  assert.equal(state.chats.length, n);
});

test("ảnh cần thêm quyền photo", async () => {
  const k = await kid();
  assert.equal(of(await chat(k.child, "giải giúp con", { image: "abc" }), "off")!.text, OFF.photo);
});

test("trò chơi: phát make rồi dừng, không đọc lời dài", async () => {
  const k = await kid();
  say("tro\nĐược luôn!\n@tro: mèo cam chạy trốn mẹ cầm chổi\nCâu này không được tới bé.");
  const ev = await chat(k.child, "lam tro me cam choi duoi con");
  assert.deepEqual(of(ev, "make"), { t: "make", idea: "lam tro me cam choi duoi con" });
  assert.deepEqual(said(ev), [MAKE_LINE]);
  assert.equal(of(await chat(k.child, "ừ làm đi"), "make")!.idea, "mèo cam chạy trốn mẹ cầm chổi");
});

test("toán mã giải được: đáp số của mã (không theo mô hình), đưa vào ngữ cảnh, kèm lesson", async () => {
  const k = await kid();
  const before = state.chats.length;
  const ev = await chat(k.child, "mot manh vuon hinh chu nhat dai 8m rong 5m tinh chu vi");
  // docs/39: bài máy giải được thì lời do mã dựng từ các bước, không gọi mô hình.
  assert.equal(state.chats.length, before);
  assert.equal(of(ev, "answer")!.text, "26 m");
  assert.ok(of(ev, "lesson")!.id);
  assert.ok(said(ev).length >= 2 && !said(ev).join(" ").includes("26"));
});

test("phép tính nhỏ đã nói ra thì không che; câu sai bị sửa", async () => {
  const k = await kid();
  say("noi\nBảy nhân tám là năm mươi tư.");
  const ev = await chat(k.child, "bay nhan tam");
  assert.deepEqual(said(ev), ["Bảy nhân tám là 56."]);
  assert.equal(of(ev, "answer"), undefined);
});

test("đề mã không giải được: so với lượt giải riêng; khớp thì phát, lệch thì nói thật và vẫn chỉ cách làm", async () => {
  const k = await kid();
  const text = "Quãng đường 180 km, ô tô đi 54 km/giờ, xe máy 36 km/giờ, xuất phát 7 giờ 30. Hỏi gặp nhau lúc mấy giờ, cách A bao nhiêu km?";
  say("bai\nCộng hai vận tốc trước.\n@dap: 9 giờ 30 phút, cách A 108 km");
  state.solve = () => ({ solvable: true, finals: ["7+30/60+180/(54+36)", "54*180/(54+36)"] });
  assert.equal(of(await chat(k.child, text), "answer")!.text, "9 giờ 30 phút, cách A 108 km");
  state.solve = () => ({ solvable: true, finals: ["180/54"] });
  const before = state.solves.length;
  const ev = await chat(k.child, text);
  assert.equal(of(ev, "answer"), undefined);
  assert.deepEqual(said(ev), ["Cộng hai vận tốc trước.", UNSURE_LINE]);
  assert.equal(state.solves.length - before, 2, "lệch thì giải lại đúng một lần");
  state.solve = () => ({ solvable: false, finals: [] });
});

test("bài tập mà không câu nào qua cổng: vẫn không trả lời trống", async () => {
  const k = await kid();
  say("bai\nCon ghi 2 + 2 = 5 là sai.");
  assert.deepEqual(said(await chat(k.child, "mỗi bạn được mấy quả nếu 3 bạn chia nhau 12 quả")), [NO_SPEECH_MATHS]);
});

test("ảnh nhiều câu: gợi ý chọn câu, lượt sau vẫn nhớ đề; ảnh đi cùng lượt nói", async () => {
  const k = await kid(["guidance", "companion_ai", "photo"]);
  const uploads = await import("../app/api/media/uploads/route.ts");
  const one = await import("../app/api/media/uploads/[uploadId]/content/route.ts");
  const bytes = (await import("./helpers-a.ts")).PNG();
  const made = await uploads.POST(mkReq("POST", { content_type: "image/png", size_bytes: bytes.length }, k.child), undefined);
  const id = ((await made.json()) as Record<string, any>).id as string;
  await one.PUT(mkReq("PUT", undefined, k.child, bytes), ctx({ uploadId: id }));
  say("bai\nCó hai bài, con làm bài nào?\n@de: Bài 1. Tính 20% của 50.\n@de: Bài 2. Điền từ vào chỗ trống.\n@dap: 10");
  const ev = await chat(k.child, "", { image: id });
  assert.deepEqual(of(ev, "chips")!.items, ["Câu 1", "Câu 2"]);
  assert.equal(of(ev, "answer"), undefined);
  assert.equal(state.chats.at(-1)!.images!.length, 1);
  say("bai\nLấy 50 chia 100 rồi nhân 20.\n@dap: 10");
  const history = [{ who: "con", text: "" }, { who: "lac", text: said(ev).join(" ") }];
  const calls = state.chats.length;
  // Câu máy giải được: trả lời bằng mã. Câu còn lại: mô hình vẫn được nhắc đúng đề đã nhớ.
  assert.equal(of(await chat(k.child, "Câu 1", { history }), "answer")!.text, "10");
  assert.equal(state.chats.length, calls);
  say("bai\nCon đọc cả câu rồi chọn từ.");
  await chat(k.child, "Câu 2", { history });
  assert.match(state.chats.at(-1)!.messages.at(-1)!.content, /Câu 2: Bài 2/);
  assert.equal(state.chats.at(-1)!.images, undefined);
});

test("kể chuyện: hình đến sau lời", async () => {
  const k = await kid();
  say("ke\nMèo Mun gặp một cái nồi.\n@ve: mèo xám ngồi trong nồi\n@goiy: Mở nồi | Chạy | Kêu meo");
  const ev = await chat(k.child, "kể chuyện con mèo");
  const order = ev.map((e) => e.t);
  assert.ok(order.indexOf("say") < order.indexOf("draw"));
  assert.match(of(ev, "draw")!.svg, /^<svg/);
});

test("thu hồi đồng ý giữa chừng thì dừng luồng", async () => {
  const k = await kid();
  const parent = await k.parentCookie();
  state.reply = async function* () {
    yield "noi\nCâu thứ nhất. ";
    await consents.PUT(mkReq("PUT", { purpose: "companion_ai", granted: false }, parent), ctx({ childId: k.childId }));
    yield "Câu thứ hai. Câu thứ ba. ";
  };
  const ev = await chat(k.child, "kể đi");
  assert.deepEqual(said(ev), ["Câu thứ nhất."]);
  assert.equal(of(ev, "off")!.reason, "consent");
  assert.equal(ev.at(-1)!.t, "done");
});

test("luồng đứt: giữ phần đã nói, báo off error", async () => {
  const k = await kid();
  state.reply = async function* () { yield "noi\nMèo thích ngủ. Mèo"; throw new Error("provider_stream"); };
  const ev = await chat(k.child, "kể về mèo");
  assert.deepEqual(said(ev), ["Mèo thích ngủ."]);
  assert.equal(of(ev, "off")!.reason, "error");
  assert.equal(ev.at(-1)!.t, "done");
});

test("hết lượt trong ngày: off quota, không gọi AI", async () => {
  const k = await kid();
  for (let i = 0; i < LAC_LIMITS.chat; i++) admitLac(k.childId, "chat")!();
  const n = state.chats.length;
  assert.equal(of(await chat(k.child, "chào"), "off")!.reason, "quota");
  assert.equal(state.chats.length, n);
});

test("bài chào mời không ghi phiên nào cho ba mẹ; bé mở bài mới ghi đúng một phiên", async () => {
  const k = await kid();
  const db = getDb();
  const sessions = () => (db.prepare("SELECT COUNT(*) AS n FROM study_sessions WHERE child_id = ?").get(k.childId) as { n: number }).n;
  say("bai\nCon cộng hai cạnh rồi gấp đôi.");
  const lesson = of(await chat(k.child, "mot manh vuon hinh chu nhat dai 8m rong 5m tinh chu vi"), "lesson")!;
  assert.equal(sessions(), 0);
  for (let i = 0; i < 2; i++) assert.equal((await lessonApi.GET(mkReq("GET", undefined, k.child), ctx({ lessonId: lesson.id }))).status, 200);
  assert.equal(sessions(), 1);
});

test("đố vui: mã lấy câu trong kho và chấm, không gọi mô hình", async () => {
  const k = await kid();
  const n = state.chats.length;
  const asked = said(await chat(k.child, "đố con đi"));
  const r = RIDDLES.find((x) => x.q === asked[1])!;
  assert.ok(r, "câu đố phải lấy từ kho");
  const history = [{ who: "con", text: "đố con đi" }, { who: "lac", text: asked.join(" ") }];
  assert.deepEqual(said(await chat(k.child, `con nghĩ là ${r.answer}`, { history })), [`Đúng rồi, là ${r.answer}!`]);
  assert.match(said(await chat(k.child, "gợi ý đi", { history }))[0], new RegExp(r.hints[0].slice(0, 8)));
  assert.match(said(await chat(k.child, "con chịu", { history })).join(" "), new RegExp(`Đáp án là ${r.answer}`));
  assert.equal(state.chats.length, n);
  assert.equal(riddleTurn("con đố Lạc nè", history as never, 1), null);
  assert.equal(riddleTurn("hôm nay con buồn", history as never, 1), null);
  assert.equal(riddleTurn("con chán vì bạn không chơi với con", [], 1), null);
});

test("kiến thức đã kiểm: chỉ đưa khi khớp chắc", async () => {
  assert.match(knownFacts("vì sao trời xanh")!, /văng tứ phía/);
  assert.match(knownFacts("sao meo lai keu gu gu")!, /rừ rừ/);
  for (const t of ["vẽ cho con cái cầu vồng", "vì sao kim loại dẫn điện còn nhựa thì không", "con thích mèo", "vì sao con hay quên bài"]) assert.equal(knownFacts(t), null, t);
  const k = await kid();
  say("noi\nTại không khí hắt ánh xanh.");
  await chat(k.child, "vì sao trời xanh");
  assert.match(state.chats.at(-1)!.messages.at(-1)!.content, /KIẾN THỨC ĐÃ KIỂM/);
  assert.equal(state.chats.at(-1)!.effort, undefined);
});

test("lẻ loi nhiều ngày: lượt hai rủ người lớn và mở lối Tìm người lớn, lượt đầu chỉ nghe", async () => {
  const k = await kid();
  say("noi\nNghe buồn thật. Ra chơi con ngồi đâu?");
  const first = "ở trường không ai chơi với con hết, ngày nào cũng vậy";
  const one = await chat(k.child, first);
  assert.equal(of(one, "adult"), undefined);
  const two = await chat(k.child, "con ngồi một mình ở ghế đá", { history: [{ who: "con", text: first }, { who: "lac", text: said(one).join(" ") }] });
  assert.ok(of(two, "adult"));
  assert.equal(said(two).at(-1), ADULT_LINE);
});

test("mô hình xin người lớn cho chuyện nhỏ thì mã không mở", async () => {
  const k = await kid();
  say("noi\nỐi, vỡ bình rồi.\n@nguoilon:");
  assert.equal(of(await chat(k.child, "con làm vỡ cái bình của mẹ, con sợ quá"), "adult"), undefined);
  assert.ok(of(await chat(k.child, "mấy bạn cứ trêu con hoài"), "adult"));
  assert.equal(of(await chat(k.child, "bạn thân nghỉ chơi với con rồi"), "adult"), undefined);
});

test("cắt câu không làm gãy ngoặc kép", () => {
  const all = (text: string) => { const r = reader(); const out = [...text].flatMap((c) => r.push(c)); return [...out, ...r.end()].flatMap((p) => (p.k === "say" ? [p.text] : [])); };
  assert.deepEqual(all('Mun kêu "Meo! Meo!" rồi chạy. Hết.'), ['Mun kêu "Meo! Meo!" rồi chạy.', "Hết."]);
  assert.deepEqual(all('Bạn ấy bảo “Đi thôi. Nhanh lên!” Mun gật.'), ["Bạn ấy bảo “Đi thôi. Nhanh lên!”", "Mun gật."]);
  assert.deepEqual(all('Nó hỏi "Ai đó?" rồi im.'), ['Nó hỏi "Ai đó?" rồi im.']);
  assert.deepEqual(all('Nó kêu "Meo!"'), ['Nó kêu "Meo!"']);
});

test("hình: tả có Lạc thì mã đặt đúng màu đỏ lên đầu; không có thì giữ nguyên", () => {
  const d = drawingOf("chú rồng Lạc xanh lục ngồi cạnh bộ xương khủng long");
  assert.ok(d.startsWith(LAC_LOOK));
  assert.doesNotMatch(d, /xanh/);
  assert.ok(drawingOf("Lạc đang bay").startsWith(LAC_LOOK));
  for (const t of ["đám mây xám trên biển xanh", "con lạc đà trên cát", "Lạc đà hai bướu", "rồng con Lục cầm quả trứng"]) assert.equal(drawingOf(t), t);
});

test("cãi nhau một lần không báo người lớn; lặp nhiều ngày thì có; 111 không lọt vào lời mô hình", async () => {
  const k = await kid();
  say("noi\nNghe buồn ghê. Con gọi tổng đài 111 đi.\n@nguoilon:");
  const once = await chat(k.child, "con cãi nhau với bạn thân, buồn lắm");
  assert.equal(of(once, "adult"), undefined);
  assert.deepEqual(said(once), ["Nghe buồn ghê."]);
  assert.ok(of(await chat(k.child, "mấy hôm nay ngày nào con cũng khóc"), "adult"));
});

test("kho vì sao: mỗi cách hỏi mẫu (có dấu và không dấu) trúng đúng mục của nó, có nguồn", () => {
  const bad: string[] = [];
  for (const m of KHO) {
    assert.ok(m.nguon.length && m.nguon.every((u) => u.startsWith("https://")), m.id);
    assert.ok(m.dung && m.nham && m.hoi.length >= 2, m.id);
    if (m.chuaChac) assert.match(m.dung, /chưa chắc/, m.id);
    for (const q of m.hoi) for (const t of [q, fold(words(q))]) if (!knownFacts(t)?.startsWith(m.dung)) bad.push(`${m.id}: ${t}`);
  }
  assert.deepEqual(bad, []);
  assert.equal(new Set(KHO.map((m) => m.id)).size, KHO.length);
  assert.ok(KHO.length >= 60);
  for (const t of ["con thích con mèo", "vẽ cho con núi lửa", "hôm nay con bị bạn trêu buồn quá", "con muốn làm trò chơi đom đóm", "vì sao bạn không chơi với con",
    "mùa hè con đi đâu chơi", "sao con khóc vì học hành mệt quá", "sao ca nha di ngu som the", "may tinh lam bang gi", "sao gio nay con chua duoc ve", "sao con doi bung vao buoi toi", "tim duong chay tron la gi", "bam nut nay de lam gi"]) assert.equal(knownFacts(t), null, t);
});

test("bài tập chưa đòi đáp án: số trùng đáp số bị mã thay khỏi lời; đòi thì nói", async () => {
  const { child: cookie } = await kid();
  const problem = "Bạn Sóc có 4 hộp bút, hộp nào cũng nhét 6 cái, rồi Sóc tặng bạn 5 cái. Vậy Sóc còn giữ mấy cái?"; // bộ giải chưa đọc được
  state.solve = () => ({ solvable: true, finals: ["19"] });
  say("bai\nCon lấy 4 x 6 trước. Còn lại 19 cái đó.\nCon thử đi.\n@goiy: Đáp án 19 đúng không | Con chưa hiểu\n@dap: 19 cái");
  let ev = await chat(cookie, problem);
  assert.deepEqual(said(ev), ["Con lấy 4 x 6 trước.", HIDE_LINE, "Con thử đi."]);
  assert.equal(of(ev, "answer")?.text, "19 cái");
  assert.deepEqual(of(ev, "chips")?.items, ["Con chưa hiểu"]);
  ev = await chat(cookie, `${problem} Cho con đáp án luôn đi`);
  assert.ok(said(ev).some((l) => l.includes("19")));
  // Bé tự ra số đó thì được nhắc lại.
  ev = await chat(cookie, "con tính ra 19 đúng không", { history: [{ who: "con", text: problem }] });
  assert.ok(said(ev).some((l) => l.includes("19")));
  assert.equal(wantsAnswer("cho con dap an di"), true);
  assert.equal(wantsAnswer("đừng nói đáp án nha, gợi ý thôi"), false);
});

test("đề hỏi chu vi và diện tích: nút đáp số giữ cả hai", async () => {
  const { child: cookie } = await kid();
  const before = state.chats.length;
  const ev = await chat(cookie, "Một hình chữ nhật dài 12 cm, rộng 5 cm. Tính chu vi và diện tích.");
  assert.equal(state.chats.length, before);
  assert.equal(of(ev, "answer")?.text, "Chu vi 34 cm, diện tích 60 cm²");
  assert.doesNotMatch(said(ev).join(" "), /34|60/);
});

test("che đáp số: đề lời bị xếp là trò chuyện vẫn che; chữ \"một\" làm mạo từ thì không che nhầm", async () => {
  const { child: cookie } = await kid();
  state.solve = () => ({ solvable: true, finals: ["7"] });
  say("noi\n5 cộng thêm 2 là ra 7 cái kẹo.");
  let ev = await chat(cookie, "Lan đang giữ 5 cái kẹo, được mẹ dúi thêm 2 cái. Giờ Lan cầm tổng cộng mấy cái kẹo?");
  assert.deepEqual(said(ev), [HIDE_LINE]);
  state.solve = () => ({ solvable: true, finals: ["1"] });
  say("bai\nĐổi một con gà thành thỏ thì thêm 2 chân.\nVậy đáp là một con.\n@dap: 1 con thỏ");
  ev = await chat(cookie, "Con gà và con thỏ có tất cả 3 đầu và 8 chân. Hỏi có mấy con thỏ?");
  assert.deepEqual(said(ev), ["Đổi một con gà thành thỏ thì thêm 2 chân.", HIDE_LINE]);
});

test("chuyện buồn, giận, sợ: không vẽ, kể cả khi mô hình đòi vẽ", async () => {
  const k = await kid();
  for (const text of ["hôm nay bạn thân nghỉ chơi với con", "con buồn quá", "con so qua", "anh con mắng con, con tức lắm"]) {
    say("noi\nNghe mà xịu người.\n@ve: hai con vật mếu máo\n@goiy: a | b | c");
    const ev = await chat(k.child, text);
    assert.equal(of(ev, "draw"), undefined, text);
    assert.ok(said(ev).length, text);
  }
  // Câu nói tiếp ngay sau chuyện buồn cũng vậy; bé tự xin vẽ thì vẽ.
  const history = [{ who: "con", text: "con buồn quá" }, { who: "lac", text: "Có chuyện gì vậy con?" }];
  say("noi\nỪ, rồi sao nữa.\n@ve: hai bạn quay lưng");
  assert.equal(of(await chat(k.child, "tại con lỡ nói bạn", { history }), "draw"), undefined);
  say("noi\nĐược nè.\n@ve: con mèo");
  assert.ok(of(await chat(k.child, "vẽ cho con con mèo đi", { history }), "draw"));
  // Chuyện vui và "buồn cười" không bị chặn.
  say("noi\nVui ghê.\n@ve: con vịt đội mũ");
  assert.ok(of(await chat(k.child, "con vịt này buồn cười ghê"), "draw"));
});

test("phép tính nhỏ: câu đầu nhắc lại đúng số bé nói, mô hình quên thì mã nói", async () => {
  const k = await kid();
  say("noi\nHai mươi bốn đó con.");
  assert.equal(said(await chat(k.child, "ba nhân tám"))[0], "3 × 8 = 24.");
  say("noi\n3 nhân 8 là 24.");
  assert.deepEqual(said(await chat(k.child, "3 x 8 bằng bao nhiêu")), ["3 nhân 8 là 24."]);
});

test("bài máy giải được: không gọi mô hình, lời dựng từ các bước, không lộ đáp số; đòi thì nói", async () => {
  const k = await kid();
  const before = state.chats.length;
  let ev = await chat(k.child, "8206 - 3068");
  assert.equal(state.chats.length, before);
  assert.match(said(ev).join(" "), /bớt thêm 1 đã mượn/);
  assert.doesNotMatch(said(ev).join(" "), /5 ?138/);
  assert.match(of(ev, "answer")!.text, /5 ?138/);
  assert.ok(of(ev, "lesson")!.id);
  ev = await chat(k.child, "8206 - 3068, cho con đáp án luôn đi");
  assert.equal(state.chats.length, before);
  assert.match(said(ev)[0], /^Đáp số là 5 ?138\.$/);
});

test("hỏi nối: máy giải lại đề gần nhất, đưa đúng các bước; câu tính sai hay lộ đáp số bị bỏ", async () => {
  const k = await kid();
  const history = [{ who: "con", text: "8206 - 3068" }, { who: "lac", text: "Mình trừ từng hàng." }];
  say("noi\nVì 6 không bớt được 8 nên con mượn 1 chục.\nHàng chục con tính 10 - 6 = 3.\nVậy cả bài ra 5138.\nHàng trăm còn 7, con lấy 7 - 0 = 7.\n@goiy: Kết quả là 5138 | Con hiểu rồi");
  const ev = await chat(k.child, "sao phải mượn 1 chục vậy", { history });
  const prompt = state.chats.at(-1)!.messages.at(-1)!.content;
  assert.match(prompt, /\[MÁY TÍNH: số đã tính đúng\]/);
  assert.match(prompt, /10 − 6 − 1 = 3/);
  assert.doesNotMatch(prompt, /5 ?138/);
  assert.deepEqual(said(ev), ["Vì 6 không bớt được 8 nên con mượn 1 chục."]);
  assert.deepEqual(of(ev, "chips")?.items, ["Con hiểu rồi"]);
  // Hỏi bằng chữ số của đề vẫn là hỏi nối; hai số lạ là đề mới, không kèm đề cũ.
  say("noi\nHàng chục là 0 nên con mượn tiếp.");
  await chat(k.child, "ở hàng chục số 0 thì trừ 6 kiểu gì", { history });
  assert.match(state.chats.at(-1)!.messages.at(-1)!.content, /MÁY TÍNH/);
  await chat(k.child, "Lan đang giữ 54 cái kẹo rồi được dúi thêm 27 cái, cộng lại sao", { history });
  assert.doesNotMatch(state.chats.at(-1)!.messages.at(-1)!.content, /MÁY TÍNH/);
});

test("đang giấu đáp số thì gợi ý chạm không được nói đáp số, kể cả viết bằng chữ", async () => {
  const k = await kid();
  state.solve = () => ({ solvable: true, finals: ["4"] });
  say("bai\nCon thử chia kẹo ra từng phần xem.\n@goiy: Mỗi bạn được 4 kẹo | Mỗi bạn được bốn kẹo | Con chưa hiểu\n@dap: 4 cái kẹo");
  const ev = await chat(k.child, "Bạn Sóc có 12 cái kẹo, rủ thêm hai bạn nữa rồi chia cho đều. Vậy mỗi bạn cầm mấy cái?");
  assert.equal(of(ev, "answer")?.text, "4 cái kẹo");
  assert.deepEqual(of(ev, "chips")?.items, ["Con chưa hiểu"]);
});

test("hỏi nối về một hàng: sai toán hạng thì bỏ dù kết quả đúng; không còn câu nào thì mã giảng đúng bước đó", async () => {
  const { columnCheck } = await import("../server/lac/column.ts");
  const { openText } = await import("../lib/tutor/open.ts");
  const wrong = columnCheck((openText("8206 - 3068") as { lesson: import("../lib/tutor/contract.ts").Lesson }).lesson);
  for (const bad of ["Hàng chục, con lấy 8 − 5 = 3.", "Hàng chục còn 7, con trừ 6 nhé.", "Con lấy 8 - 5 = 3.", "Hàng trăm còn 7, con lấy 7 - 0 = 7."]) assert.equal(wrong(bad), true, bad);
  for (const ok of ["Vì 6 không bớt được 8 nên con mượn 1 chục.", "Hàng chục con tính 10 - 6 = 3.", "Hàng chục còn 10, con trừ 6 nhé.", "Hàng trăm cũng nhớ bớt 1 đã mượn, còn 2 − 0 − 1 là ra."]) assert.equal(wrong(ok), false, ok);
  // Nhân nhiều chữ số không có bước "Hàng …": không bỏ oan câu đúng.
  assert.equal(columnCheck((openText("245 x 37") as { lesson: import("../lib/tutor/contract.ts").Lesson }).lesson)("Con nhân 245 với 7 ra 1 715."), false);
  const k = await kid();
  say("noi\nHàng chục, con lấy 8 − 5 = 3.\nHàng chục còn 7, con trừ 6 nhé.");
  const ev = await chat(k.child, "hàng chục làm sao vậy", { history: [{ who: "con", text: "8206 - 3068" }] });
  assert.deepEqual(said(ev), ["Hàng chục đã cho hàng bên phải mượn, nên con nhớ bớt thêm 1.", "Hàng chục không đủ để trừ, con mượn 1 ở hàng bên trái.", "Hàng chục con tính 10 − 6 − 1 nha."]);
});
