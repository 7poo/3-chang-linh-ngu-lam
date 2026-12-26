// docs/38: kệ trò và các đường /api/lac/{game,sprite,games}: quyền, cách ly gia đình, làm sạch khi lưu, vòng đời dữ liệu. Dữ liệu giả.
import test from "node:test";
import assert from "node:assert/strict";
import { childCookie, ctx, errCode, fullSetup, getDb, mkReq, parentLogin } from "./helpers-a.ts";
import { SAMPLES } from "../lib/xuong/samples.ts";
import type { SavedGame } from "../lib/lac/contract.ts";

const db = getDb();
const { get, run } = await import("../server/db/index.ts");
const gamesRoute = await import("../app/api/lac/games/route.ts");
const gameRoute = await import("../app/api/lac/game/route.ts");
const spriteRoute = await import("../app/api/lac/sprite/route.ts");
const consentRoute = await import("../app/api/consent/[childId]/route.ts");
const del = await import("../server/consent/service.ts");
const { requirePrincipal } = await import("../server/auth/principal.ts");
const { registerCompanionProvider } = await import("../server/companion/ai/provider.ts");

const sample = SAMPLES[0];
const URL0 = "http://x.test/api/lac/games";
const count = (childId: string) => get<{ n: number }>(db, "SELECT COUNT(*) AS n FROM lac_games WHERE child_id = ?", childId)!.n;
const put = (cookie: string, body: unknown) => gamesRoute.PUT(mkReq("PUT", body, cookie, undefined, URL0), undefined);
const list = async (cookie: string, query = "") => {
  const r = await gamesRoute.GET(mkReq("GET", undefined, cookie, undefined, URL0 + query), undefined);
  return { status: r.status, games: r.status === 200 ? ((await r.json()) as { games: SavedGame[] }).games : [] };
};
const save = async (cookie: string, extra: Record<string, unknown> = {}) => {
  const r = await put(cookie, { spec: sample.spec, sprites: sample.sprites, best: 7, ...extra });
  assert.equal(r.status, 200);
  return ((await r.json()) as { id: string }).id;
};

test("lưu, đọc, sửa, xóa; spec và hình được làm sạch lại khi lưu", async () => {
  const a = await fullSetup(["companion"]);
  const id = await save(a.child, {
    spec: { ...sample.spec, title: "<img src=x onerror=1>", speed: 50, script: "x" },
    sprites: { hero: '<svg viewBox="0 0 200 200" onload="alert(1)"><script>x</script><circle r="5"/></svg>', boss: "rác", la: sample.sprites.hero }, best: -3,
  });
  let [g] = (await list(a.child)).games;
  assert.equal(g.id, id);
  assert.ok(!/<script|<img|onload/.test(JSON.stringify(g)));
  assert.deepEqual([Object.keys(g.sprites), g.spec.speed, g.best, g.plays], [["hero"], 5, 0, 0]);
  assert.equal(await save(a.child, { id, best: 12, played: true }), id);
  [g] = (await list(a.child)).games;
  assert.deepEqual([g.best, g.plays, count(a.childId)], [12, 1, 1]);
  assert.equal((await gamesRoute.DELETE(mkReq("DELETE", undefined, a.child, undefined, `${URL0}?id=${id}`), undefined)).status, 200);
  assert.equal(count(a.childId), 0);
  assert.equal((await put(a.child, { spec: {}, sprites: {} })).status, 422);
});

test("tối đa 12 trò, trò cũ nhất bị bỏ", async () => {
  const a = await fullSetup(["companion"]);
  const ids: string[] = [];
  for (let i = 0; i < 14; i++) ids.push(await save(a.child));
  const { games } = await list(a.child);
  assert.equal(games.length, 12);
  assert.equal(count(a.childId), 12);
  assert.ok(!games.some((g) => g.id === ids[0] || g.id === ids[1]));
});

test("cách ly: bé nhà khác không đọc, không sửa, không xóa được; ba mẹ chỉ đọc con nhà mình", async () => {
  const a = await fullSetup(["companion"]), b = await fullSetup(["companion"]);
  const id = await save(a.child);
  assert.deepEqual((await list(b.child)).games, []);
  assert.deepEqual((await list(b.child, `?child=${a.childId}`)).games, [], "phiên con bỏ qua ?child");
  const stolen = await save(b.child, { id, best: 99 });
  assert.notEqual(stolen, id);
  await gamesRoute.DELETE(mkReq("DELETE", undefined, b.child, undefined, `${URL0}?id=${id}`), undefined);
  assert.equal((await list(a.child)).games[0].best, 7);

  const parentB = await parentLogin(b.login);
  assert.ok([403, 404].includes((await list(parentB, `?child=${a.childId}`)).status));
  const parentA = await parentLogin(a.login);
  assert.equal((await list(parentA, `?child=${a.childId}`)).games[0].id, id);
  assert.equal((await list(parentA)).status, 400);
  assert.equal((await put(parentA, { spec: sample.spec, sprites: {} })).status, 403);
  assert.throws(() => run(db, "UPDATE lac_games SET child_id = ? WHERE id = ?", b.childId, id), /child_family_mismatch/);
  const fam = get<{ family_id: string }>(db, "SELECT family_id FROM children WHERE id = ?", b.childId)!.family_id;
  assert.throws(() => run(db, "INSERT INTO lac_games (id, family_id, child_id, spec, sprites, best, plays, updated_at) VALUES ('x', ?, ?, '{}', '{}', 0, 0, 1)", fam, a.childId), /child_family_mismatch/);
});

test("không có đồng ý companion: không lưu được, kệ rỗng; thu hồi thì xóa sạch", async () => {
  const none = await fullSetup([]);
  const r = await put(none.child, { spec: sample.spec, sprites: {} });
  assert.deepEqual([r.status, await errCode(r)], [403, "purpose_denied"]);
  assert.deepEqual((await list(none.child)).games, []);
  assert.equal((await gamesRoute.GET(mkReq("GET", undefined, undefined, undefined, URL0), undefined)).status, 401);

  const a = await fullSetup(["companion"]);
  await save(a.child);
  const parent = await parentLogin(a.login);
  const patched = await consentRoute.PATCH(mkReq("PATCH", { purpose: "companion", status: "revoked", policy_version: "p0.1" }, parent), ctx({ childId: a.childId }));
  assert.equal(patched.status, 200);
  assert.equal(count(a.childId), 0);
});

test("xóa hồ sơ trẻ xóa luôn kệ trò", async () => {
  const a = await fullSetup(["companion"]);
  await save(a.child);
  const parent = requirePrincipal(mkReq("GET", undefined, await a.parentCookie()), { role: "parent" });
  const req = del.createDeletionRequest(db, parent, a.childId, { scope: "child_all" });
  await del.processDeletion(db, req.id);
  assert.equal(count(a.childId), 0);
});

test("dựng trò và vẽ hình: cần companion_ai; ý nguy hiểm không tới mô hình; biệt danh không gửi đi", async () => {
  const seen: string[] = [];
  registerCompanionProvider({
    complete: async () => null,
    async *stream(req: { system: string; messages: { content: string }[] }) {
      seen.push(req.messages[0].content);
      yield req.system.startsWith("Bạn là hoạ sĩ") ? sample.sprites.hero : JSON.stringify(sample.spec);
    },
  } as never);
  process.env.LAC_AI_MODE = "live"; process.env.LAC_AI_PROVIDER = "deepseek"; process.env.LAC_AI_KEY = "khoa-gia";
  const post = async (route: typeof gameRoute, cookie: string, body: unknown) => {
    const r = await route.POST(mkReq("POST", body, cookie), undefined);
    return { status: r.status, body: (await r.json()) as { off?: string; spec?: unknown; svg?: string } };
  };
  try {
    const no = await fullSetup(["companion"]);
    assert.equal((await post(gameRoute, no.child, { idea: "mèo" })).body.off, "consent");
    assert.equal((await post(spriteRoute, no.child, { look: "mèo" })).body.off, "consent");
    assert.equal(seen.length, 0);

    const a = await fullSetup(["companion_ai"]);
    assert.equal((await post(gameRoute, a.child, { idea: "tớ muốn chết" })).body.off, "adult");
    assert.equal((await post(gameRoute, a.child, { idea: "số tớ 0912345678" })).body.off, "private");
    assert.equal(seen.length, 0);
    const first = await post(gameRoute, a.child, { idea: "game của Bé thử" });
    assert.ok(first.body.spec, JSON.stringify(first));
    assert.ok(!seen[0].includes("Bé thử"), seen[0]);
    assert.ok((await post(gameRoute, a.child, { idea: "thêm trùm", from: sample.spec })).body.spec);
    assert.ok((await post(spriteRoute, a.child, { look: "mèo cam" })).body.svg!.startsWith("<svg"));
    assert.equal((await post(gameRoute, a.child, { idea: "x", from: {} })).status, 422);
    assert.equal((await post(gameRoute, await a.parentCookie(), { idea: "mèo" })).status, 403);
  } finally {
    registerCompanionProvider(null);
    delete process.env.LAC_AI_MODE; delete process.env.LAC_AI_PROVIDER; delete process.env.LAC_AI_KEY;
  }
});

test("đề bé tự ra được cất dưới tên bé; đề không có lời giải bị bỏ khỏi trò", async () => {
  const a = await fullSetup(["companion"]);
  const nickname = get<{ nickname: string }>(db, "SELECT nickname FROM children WHERE id = ?", a.childId)!.nickname;
  const maze = { t: "duong", size: 4, start: 12, exit: 3, walls: [5], items: [0, 15] };
  const spec = { ...sample.spec, kind: "duong", brain: { t: "duong", size: 4, pick: 2 }, title: "Đề của con", custom: maze };
  const r = await put(a.child, { spec, sprites: sample.sprites });
  assert.equal(((await r.json()) as { title: string }).title, `Đề của ${nickname}`);
  await save(a.child, { spec: { ...spec, custom: { ...maze, walls: [8, 13] } } });
  const { games } = await list(a.child);
  assert.deepEqual(games.map((g) => [g.spec.title, g.spec.custom?.t]), [[`Đề của ${nickname}`, undefined], [`Đề của ${nickname}`, "duong"]]);
});
