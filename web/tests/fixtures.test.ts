// ĐỀ XUẤT B03g. Kiểm fixture giả đọc được và khớp khóa bắt buộc trong docs/openapi/lac.yaml.
// Không đọc YAML đầy đủ: chỉ quét dòng theo quy ước của file (required một dòng, operationId một dòng).
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

const yaml = readFileSync(new URL("../../docs/openapi/lac.yaml", import.meta.url), "utf8").split(/\r?\n/);

type Spec = { required: Map<string, string[]>; ops: Map<string, Set<number>>; paths: string[] };
function scan(lines: string[]): Spec {
  const required = new Map<string, string[]>();
  const ops = new Map<string, Set<number>>();
  const paths: string[] = [];
  let inSchemas = false, schema = "", op = "";
  for (const line of lines) {
    if (/^  schemas:\s*$/.test(line)) { inSchemas = true; continue; }
    if (/^\S/.test(line) && !/^components:/.test(line)) inSchemas = false;
    const p = line.match(/^  (\/api\/\S+):\s*$/);
    if (p) paths.push(p[1]);
    const o = line.match(/^      operationId:\s*(\w+)\s*$/);
    if (o) { op = o[1]; ops.set(op, new Set()); continue; }
    const code = line.match(/^        "(\d{3})":/);
    if (code && op) ops.get(op)!.add(Number(code[1]));
    if (inSchemas) {
      const s = line.match(/^    (\w+):\s*$/);
      if (s) schema = s[1];
      const r = line.match(/^      required: \[(.*)\]\s*$/);
      if (r && schema) required.set(schema, r[1].split(",").map((x) => x.trim()).filter(Boolean));
    }
  }
  return { required, ops, paths };
}

const spec = scan(yaml);
const dir = new URL("../server/fixtures/", import.meta.url);
type Case = { id: string; operationId: string; case: string; status: number; schema: string; body: Record<string, unknown> };
const files = readdirSync(dir).filter((f) => f.endsWith(".json"));
const cases: Case[] = files.flatMap((f) => {
  const j = JSON.parse(readFileSync(new URL(f, dir), "utf8")) as { proposal: string; cases: Case[] };
  assert.ok(j.proposal, `${f} phải ghi rõ là đề xuất`);
  return j.cases;
});

test("YAML có đủ nhóm route theo kế hoạch (không có agent) và schema lỗi", () => {
  for (const g of ["auth", "family", "tasks", "media", "consent", "learning", "summary", "health"])
    assert.ok(spec.paths.some((p) => p.startsWith(`/api/${g}`)), `thiếu nhóm /api/${g}`);
  assert.deepEqual(spec.required.get("Error"), ["code", "message"]);
  assert.ok(!spec.paths.some((p) => p.startsWith("/api/agent")), "nhóm /api/agent thuộc người B/C, không có ở đây");
  assert.ok(spec.ops.size >= 30);
});

test("Fixture đọc được, id duy nhất, khớp operationId, mã HTTP và khóa bắt buộc", () => {
  assert.ok(cases.length > 0);
  assert.equal(new Set(cases.map((c) => c.id)).size, cases.length, "id fixture trùng");
  for (const c of cases) {
    assert.ok(spec.ops.has(c.operationId), `${c.id}: operationId lạ ${c.operationId}`);
    assert.ok(spec.ops.get(c.operationId)!.has(c.status), `${c.id}: YAML không khai báo ${c.status}`);
    const req = spec.required.get(c.schema);
    assert.ok(req, `${c.id}: schema lạ ${c.schema}`);
    for (const k of req) assert.ok(k in c.body, `${c.id}: thiếu khóa ${k}`);
    if (c.schema === "ErrorResponse") {
      const err = c.body.error as Record<string, unknown>;
      for (const k of spec.required.get("Error")!) assert.ok(k in err, `${c.id}: lỗi thiếu ${k}`);
    }
  }
});

test("Có các ca bắt buộc: hợp lệ, sai vai trò, version cũ, thiếu số, bị thu hồi, trường lạ", () => {
  const kinds = new Set(cases.map((c) => c.case));
  for (const k of ["valid", "wrong_role", "stale_version", "missing_number", "revoked", "unknown_field"])
    assert.ok(kinds.has(k), `thiếu ca ${k}`);
});

test("Ca thiếu số giữ số rỗng, ca trường lạ bị từ chối 400, fixture không chứa khóa bí mật", () => {
  const miss = cases.find((c) => c.case === "missing_number" && c.schema === "ProblemExtraction")!;
  const qs = (miss.body.questions as { quantities: { value: number | null }[] }[]).flatMap((q) => q.quantities);
  assert.ok(qs.some((q) => q.value === null), "phải có số null, không tự điền");
  for (const c of cases.filter((x) => x.case === "unknown_field")) assert.equal(c.status, 400);
  for (const c of cases.filter((x) => x.case === "stale_version")) assert.equal(c.status, 409);
  assert.ok(!/api[_-]?key|password|secret/i.test(JSON.stringify(cases)));
});
