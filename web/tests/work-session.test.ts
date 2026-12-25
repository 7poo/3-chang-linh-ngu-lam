import test from "node:test";
import assert from "node:assert/strict";
import { choose, clearSession, countTo, due, elapsed, left, loadSession, modesFor, parseSession, run, saveSession, setRing, stop, EMPTY_SESSION } from "../lib/work-session.ts";
import { FACES, LINES, lineFor } from "../lib/work-lines.ts";
import { TASK_CATEGORIES } from "../lib/task-catalog.ts";

const MIN = 60_000;
const store = () => {
  const m = new Map<string, string>();
  return { m, getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) };
};

test("mỗi loại cảnh có đúng ba kiểu làm", () => {
  for (const k of ["hoc", "doc", "sang_tao"] as const) assert.deepEqual(modesFor(k), ["t10", "t15", "free"]);
  for (const k of ["viec_nha", "cap", "ca_nhan", "khac", "gia_dinh"] as const) assert.deepEqual(modesFor(k), ["tham_tu", "thuyen_truong", "thuong"]);
  assert.deepEqual(modesFor("van_dong"), ["c10", "c20", "tu"]);
  assert.equal(countTo("c10"), 10);
  assert.equal(countTo("c20"), 20);
  assert.equal(countTo("tu"), 0);
});

test("vòng thời gian: chạy theo mốc giờ, nghỉ thì dừng, hết giờ chỉ là 'due'", () => {
  let s = run(choose("t10"), 1000);
  assert.equal(s.ring, 10);
  assert.equal(left(s, 1000 + 5 * MIN), 0.5);
  assert.equal(run(s, 99 * MIN), s, "đang chạy thì không đặt lại mốc");
  s = stop(s, 1000 + 2 * MIN);
  assert.equal(elapsed(s, 1000 + 60 * MIN), 2 * MIN, "nghỉ một giờ không tính");
  s = run(s, 100 * MIN);
  assert.equal(due(s, 100 * MIN + 7 * MIN), false);
  assert.equal(due(s, 100 * MIN + 8 * MIN), true);
  assert.equal(left(s, 500 * MIN), 0, "không âm");
  assert.equal(elapsed(s, 0), 2 * MIN, "đồng hồ máy lùi không làm âm");
  assert.equal(left(choose("free"), 5), null);
  assert.equal(left(choose("tham_tu"), 5), null);
});

test("chỉ làm 2 phút: đặt vòng mới từ đầu, giữ kiểu làm; bỏ vòng thì hết hẹn giờ", () => {
  const s = setRing(run(choose("tham_tu"), 0), 2, 30 * MIN);
  assert.equal(s.mode, "tham_tu");
  assert.equal(left(s, 31 * MIN), 0.5);
  assert.equal(due(s, 32 * MIN), true);
  assert.equal(left(setRing(s, 0, 33 * MIN), 40 * MIN), null);
});

test("lưu theo việc, chỉ mã và số; dữ liệu lạ bị bỏ", () => {
  const st = store();
  saveSession("a", run(choose("t15"), 500), st);
  saveSession("b", { ...choose("thuyen_truong"), title: "chữ của bé" } as never, st);
  assert.deepEqual(loadSession("a", st), { mode: "t15", ring: 15, ran: 0, since: 500 });
  assert.deepEqual(Object.keys(JSON.parse(st.m.get("lac.viec.b")!)), ["mode", "ring", "ran", "since"]);
  assert.deepEqual(loadSession("c", st), EMPTY_SESSION);
  clearSession("a", st);
  assert.deepEqual(loadSession("a", st), EMPTY_SESSION);
  for (const bad of ["x", "null", "{}", '{"mode":"la","ring":0,"ran":0,"since":null}', '{"mode":null,"ring":99,"ran":0,"since":null}', '{"mode":null,"ring":0,"ran":-1,"since":null}', '{"mode":null,"ring":0,"ran":0,"since":"1"}'])
    assert.equal(parseSession(bad), null, bad);
  const broken = { getItem: () => { throw new Error("chặn"); }, setItem: () => { throw new Error("chặn"); }, removeItem: () => { throw new Error("chặn"); } };
  assert.deepEqual(loadSession("a", broken), EMPTY_SESSION);
  saveSession("a", EMPTY_SESSION, broken);
  clearSession("a", broken);
});

test("lời Lạc: mỗi vai và loại việc ≥ 6 câu khác nhau, ngắn, không hứa thưởng, không bịa đã thấy", () => {
  for (const voice of ["tham_tu", "thuyen_truong", ...TASK_CATEGORIES] as const) {
    const lines = LINES[voice];
    assert.ok(lines.length >= 6, voice);
    assert.equal(new Set(lines).size, lines.length, voice);
  }
  for (const line of [...Object.values(LINES).flat(), ...FACES.map((f) => f.reply)]) {
    assert.ok(line.split(/\s+/).length <= 12, line);
    assert.doesNotMatch(line, /thưởng|quà|phần thưởng|sao vàng|mình thấy con|con vừa|giỏi quá|—/i, line);
  }
});

test("lời Lạc xoay tất định theo bước, không lặp liền nhau", () => {
  const ids = ["n1", "n2", "n3", "n4", "n5", "n6", "n7"];
  for (const voice of Object.keys(LINES) as (keyof typeof LINES)[]) {
    const said = ids.map((id) => lineFor(voice, ids, id));
    assert.deepEqual(said, ids.map((id) => lineFor(voice, ids, id)));
    said.forEach((line, i) => i && assert.notEqual(line, said[i - 1], voice));
  }
});
