WARNING: This thread is configured to ask a human for approval. `codex exec` runs non-interactively and immediately rejects approval requests it receives.
- To review requests yourself, run this turn from the TUI.
- To change the thread's saved reviewer, pass `--config 'approvals_reviewer="auto_review"'` to `codex exec resume`.
- To disable approval prompts for this and future turns, pass `--config 'approval_policy="never"'` to `codex exec resume`.
OpenAI Codex v0.179.0
--------
workdir: C:\Users\Admin\Downloads\3 chang linh ngu lam
model: gpt-6.3-astra
provider: openai
approval: on-request
sandbox: read-only
reasoning effort: medium
reasoning summaries: none
session id: 01a29c87-bdd5-7782-a779-c6d8deb13cbd
--------
user
Đánh giá chỉ đọc vòng 15 cho phần việc Người A (FE/BE/luồng). Đọc phần cuối docs/reports/danh-gia-codex-nguoi-a-vong14.md và kiểm tra R14-01 đã sửa đúng chưa (web/server/learning/service.ts hàm deriveOutcome, upsertObservation, projectFootprint; web/tests/server-round14.test.ts). Tìm lỗi mới. Trả lời tiếng Việt, NGẮN GỌN: dòng 'Tổng vòng 15' (đạt/một phần/chưa trên 25 phiếu), B13a, phát hiện mới theo mức độ, mức sẵn sàng demo. Không sửa file.

codex
Mình sẽ dùng kỹ năng `companion-review` để đối chiếu R14-01 với mã và kiểm thử, giữ nguyên file và trạng thái harness.
exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command 'python scripts/harness.py context; python scripts/harness.py status; Get-Content .agents/skills/companion-review/SKILL.md; Get-Content -Encoding UTF8 docs/reports/danh-gia-codex-nguoi-a-vong14.md -Tail 40' in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 339ms:
{
  "project": "AI Companion; children 8–12; mobile-first web; Vietnamese",
  "read_first": "AGENTS.md",
  "active_task": null,
  "ready_tasks": [
    "B01"
  ],
  "rules": [
    "Use synthetic data",
    "One active task per checkout",
    "Verify before complete",
    "Harness checks do not validate application behavior"
  ]
}
{
  "active_task": null,
  "tasks": [
    {
      "id": "H00",
      "status": "done",
      "ready": false,
      "unmet_dependencies": [],
      "title": "Harness dùng chung cho Codex và Claude Code"
    },
    {
      "id": "H01",
      "status": "done",
      "ready": false,
      "unmet_dependencies": [],
      "title": "Tích hợp Codex native: config, hooks, skills và verification"
    },
    {
      "id": "B01",
      "status": "paused",
      "ready": true,
      "unmet_dependencies": [],
      "title": "Phỏng vấn, prototype learning/việc mẫu, nhân vật"
    },
    {
      "id": "B02",
      "status": "pending",
      "ready": false,
      "unmet_dependencies": [
        "B01"
      ],
      "title": "Benchmark provider text/vision/OCR/reasoning"
    },
    {
      "id": "B03",
      "status": "pending",
      "ready": false,
      "unmet_dependencies": [
        "B02"
      ],
      "title": "Chốt ADR phạm vi, stack, auth, storage và provider"
    },
    {
      "id": "B04",
      "status": "pending",
      "ready": false,
      "unmet_dependencies": [
        "B03"
      ],
      "title": "Khung app, CI, migration và staging"
    },
    {
      "id": "B05",
      "status": "pending",
      "ready": false,
      "unmet_dependencies": [
        "B04"
      ],
      "title": "Auth phụ huynh, hồ sơ và phiên trẻ"
    },
    {
      "id": "B06",
      "status": "pending",
      "ready": false,
      "unmet_dependencies": [
        "B05"
      ],
      "title": "Task service và máy trạng thái"
    },
    {
      "id": "B07",
      "status": "pending",
      "ready": false,
      "unmet_dependencies": [
        "B06",
        "B01"
      ],
      "title": "Vòng lặp gia đình không AI"
    },
    {
      "id": "B08",
      "status": "pending",
      "ready": false,
      "unmet_dependencies": [
        "B02",
        "B05"
      ],
      "title": "LLM gateway, orchestrator và safety"
    },
    {
      "id": "B09",
      "status": "pending",
      "ready": false,
      "unmet_dependencies": [
        "B07",
        "B08"
      ],
      "title": "Checklist sinh hoạt mẫu"
    },
    {
      "id": "B10",
      "status": "pending",
      "ready": false,
      "unmet_dependencies": [
        "B08",
        "B05",
        "B01"
      ],
      "title": "Hỏi bài text/ảnh, xác nhận đề và hướng dẫn"
    },
    {
      "id": "B11",
      "status": "pending",
      "ready": false,
      "unmet_dependencies": [
        "B06",
        "B10"
      ],
      "title": "Summary phụ huynh có nguồn"
    },
    {
      "id": "B12",
      "status": "pending",
      "ready": false,
      "unmet_dependencies": [
        "B05",
        "B08",
        "B10"
      ],
      "title": "Context/profile khai báo, quản lý và lọc"
    },
    {
      "id": "B13",
      "status": "pending",
      "ready": false,
      "unmet_dependencies": [
        "B05",
        "B06",
        "B08",
        "B10",
        "B12"
      ],
      "title": "Đồng ý, audit, xóa hồ sơ và retention"
    },
    {
      "id": "B14",
      "status": "pending",
      "ready": false,
      "unmet_dependencies": [
        "B06",
        "B08",
        "B10",
        "B11"
      ],
      "title": "Analytics, quan sát và quota"
    },
    {
      "id": "B15",
      "status": "pending",
      "ready": false,
      "unmet_dependencies": [
        "B07",
        "B09",
        "B10",
        "B11",
        "B12",
        "B13",
        "B14",
        "B17"
      ],
      "title": "Cổng chất lượng trước thí điểm"
    },
    {
      "id": "B16",
      "status": "pending",
      "ready": false,
      "unmet_dependencies": [
        "B15"
      ],
      "title": "Demo và thí điểm kín"
    },
    {
      "id": "B17",
      "status": "pending",
      "ready": false,
      "unmet_dependencies": [
        "B01",
        "B02",
        "B05",
        "B10",
        "B12",
        "B13"
      ],
      "title": "Hồ sơ năng lực Toán và lịch sử tiến bộ"
    }
  ]
}
---
name: companion-review
description: Review an AI Companion task against its product criteria and risk boundaries, with reproducible findings and no implementation edits unless fixes are requested.
---

Read task criteria via `python scripts/harness.py context --task TASK_ID`, then inspect its changes and evidence. Use `.harness/prompts/review.md` for reporting. Review is independent of claiming or completing implementation work.

Prioritize cross-family access, child/parent privilege separation, task completion provenance, revoked/deleted memory and unvalidated model outputs when relevant. Cite the trigger, affected file and user-visible consequence for each finding. Distinguish actual test results from untested reasoning.

For an enforced read-only native pass, use `python scripts/harness.py run --provider codex --task TASK_ID --mode review`; it emits a report and does not mark the task complete. A conversation review does not automatically imply a sandbox change, so avoid modifying files in that mode.
✔ late (71.9821ms)
post 201
active 0
✔ v01 (37.5951ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 309.043

codex
**Tổng vòng 14 — 13 đạt / 11 một phần / 1 chưa đạt (25 phiếu).**

- ✅ **R13-01:** Đã chặn phiên giả trước khi ghi dữ liệu.
- ✅ **R13-02:** Đã tách kết quả và ID lần thử theo phiên trong ca kiểm thử gốc.
- ❌ **B13a:** Chưa đạt B13-1. Vẫn thiếu bằng chứng xóa provider, cache HTTP, backup/restore và migration trên đĩa.

**Phát hiện mới**
- **P2 — R14-01.** `service.ts:188–195,422–430` — Phiên B tự trả lời đúng trước khi A xem gợi ý, nhưng gửi kết quả sau A. Dấu chân B bị ghi thành đúng sau hỗ trợ, mất kết quả tự làm. Đã tái hiện.

**Demo:** 🟢 Đủ demo kỹ thuật có kiểm soát với DB mới, dữ liệu giả. 🔴 Chưa đủ nghiệm thu hoặc thí điểm nhiều gia đình.

**Kiểm chứng:** 2/2 test vòng 13 qua trên SQLite trong RAM, mô phỏng tạo thư mục tạm do sandbox chặn. Chưa chạy E2E. Không sửa file.
tokens used
21,325
**Tổng vòng 14 — 13 đạt / 11 một phần / 1 chưa đạt (25 phiếu).**

- ✅ **R13-01:** Đã chặn phiên giả trước khi ghi dữ liệu.
- ✅ **R13-02:** Đã tách kết quả và ID lần thử theo phiên trong ca kiểm thử gốc.
- ❌ **B13a:** Chưa đạt B13-1. Vẫn thiếu bằng chứng xóa provider, cache HTTP, backup/restore và migration trên đĩa.

**Phát hiện mới**
- **P2 — R14-01.** `service.ts:188–195,422–430` — Phiên B tự trả lời đúng trước khi A xem gợi ý, nhưng gửi kết quả sau A. Dấu chân B bị ghi thành đúng sau hỗ trợ, mất kết quả tự làm. Đã tái hiện.

**Demo:** 🟢 Đủ demo kỹ thuật có kiểm soát với DB mới, dữ liệu giả. 🔴 Chưa đủ nghiệm thu hoặc thí điểm nhiều gia đình.

**Kiểm chứng:** 2/2 test vòng 13 qua trên SQLite trong RAM, mô phỏng tạo thư mục tạm do sandbox chặn. Chưa chạy E2E. Không sửa file.

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "python scripts/harness.py context --task B17; Get-Content .harness/prompts/review.md; Get-Content -Encoding UTF8 web/tests/server-round14.test.ts; rg -n 'deriveOutcome|upsertObservation|projectFootprint|hint|sessionId|attempt' web/server/learning/service.ts; node -v" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 239ms:
{
  "project": "AI Companion; children 8–12; mobile-first web; Vietnamese",
  "read_first": "AGENTS.md",
  "active_task": null,
  "ready_tasks": [
    "B01"
  ],
  "rules": [
    "Use synthetic data",
    "One active task per checkout",
    "Verify before complete",
    "Harness checks do not validate application behavior"
  ],
  "feature": {
    "id": "B17",
    "title": "Hồ sơ năng lực Toán và lịch sử tiến bộ",
    "depends_on": [
      "B01",
      "B02",
      "B05",
      "B10",
      "B12",
      "B13"
    ],
    "docs": [
      "docs/02-prd-mvp.md",
      "docs/05-data-and-memory.md",
      "docs/06-safety-and-privacy.md",
      "docs/07-delivery-plan.md",
      "docs/08-evaluation-and-demo.md",
      "docs/15-learning-profile.md",
      "docs/17-math-assessment.md",
      "docs/18-learning-data.md",
      "docs/19-practice-ranking.md",
      "docs/20-learning-harness.md",
      "docs/21-textbook-reference.md"
    ],
    "checks": [
      "repository"
    ],
    "requires_application_check": true,
    "criteria": [
      {
        "id": "B17-1",
        "text": "Có mapping chương trình/task bank/rubric được chuyên gia Toán và đo lường review; observation có provenance, skill/difficulty/support level, kết quả trước/sau gợi ý và trạng thái chưa đủ dữ liệu."
      },
      {
        "id": "B17-2",
        "text": "Kiểm tra độ nhất quán, sai lệch OCR/nhóm tuổi, consent và cách trẻ/phụ huynh hiểu hồ sơ; chỉ hiện kết luận/trend khi ngưỡng đã review, không có điểm tổng hoặc xếp hạng."
      }
    ]
  },
  "progress": {
    "status": "pending"
  }
}
# Review an increment

Read the task criteria, implementation diff, evidence and verification report. Review authorization boundaries, task state transitions, privacy, unsafe AI outputs, failure paths and regressions. Treat passing tests as evidence with limited coverage.

Return findings ordered by impact, with exact files, reproducible triggers and user-visible consequences. Identify missing tests only when they protect meaningful behavior. If nothing is found, say so and state what was and was not checked. Do not edit code unless the user asks for fixes.
// Vòng 14 (máy chủ): R14-01. Dữ liệu giả.
import test from "node:test";
import assert from "node:assert/strict";
import { getDb, mkReq, fullSetup, requirePrincipal } from "./helpers-a.ts";

const { get } = await import("../server/db/index.ts");
const { setClock } = await import("../server/clock.ts");
const media = await import("../server/media/service.ts");
const svc = await import("../server/learning/service.ts");
const { bank } = await import("../lib/math.ts");
const eventsRoute = await import("../app/api/learning/events/route.ts");
const db = getDb();
const item = bank.find((b) => b.id === "1")!;

let tick = Date.now() + 20_000_000;
setClock(() => tick);

async function setup() {
  tick += 5000;
  const s = await fullSetup();
  const p = s.principal();
  const prob = media.confirmTextProblem(db, p, { text: item.question, quantities: [{ role: "a", value: 13, unit: "" }, { role: "b", value: 4, unit: "" }], bankItemId: item.id });
  const A = media.startStudySession(db, p, prob.problem_key);
  tick += 10;
  const B = media.startStudySession(db, p, prob.problem_key);
  let n = 0;
  const post = async (sessionId: string, over: Record<string, unknown>) =>
    eventsRoute.POST(mkReq("POST", {
      clientActionId: `act_r14_${Math.random().toString(36).slice(2)}_${++n}`, sessionId, problemVersionId: `${prob.problem_key}:v1`, source: "bank", itemKey: `bank-${item.id}`,
      stepKey: "calc", indicator: "CALC.ADD", trackId: "CALC.ADD.D1", stepD: "D1", outcome: "correct", supportBefore: "none", ...over,
    }, s.child), undefined);
  const att = (id: string, answer: string) => media.appendEvent(db, p, id, { type: "attempt", problemVersion: 1, detail: answer === "17" ? "ok" : "wrong", answer, stepKey: "calc" });
  const parent = async () => requirePrincipal(mkReq("GET", undefined, await s.parentCookie()), { role: "parent" });
  return { s, p, A, B, post, att, parent };
}

/** Sự kiện xảy ra: B đúng không gợi ý; A sai, xem gợi ý, đúng. `bLast`: B gửi sau A (hoặc trước). */
async function scenario(bLast: boolean) {
  const L = await setup();
  const eB = L.att(L.B.id, "17");
  const eA1 = L.att(L.A.id, "99");
  const sendB = async () => assert.equal((await L.post(L.B.id, { eventSeq: eB.seq, answer: "17" })).status, 201);
  if (!bLast) await sendB();
  assert.equal((await L.post(L.A.id, { eventSeq: eA1.seq, answer: "99" })).status, 201);
  media.appendEvent(db, L.p, L.A.id, { type: "hint", problemVersion: 1, detail: "l2" });
  const eA2 = L.att(L.A.id, "17");
  assert.equal((await L.post(L.A.id, { eventSeq: eA2.seq, answer: "17" })).status, 201);
  if (bLast) await sendB();
  const par = await L.parent();
  const fp = (id: string) => svc.projectFootprint(db, par, id, L.s.childId);
  const agg = get<{ n: number }>(db, "SELECT COUNT(*) AS n FROM lrn_observations WHERE child_id = ? AND is_current = 1", L.s.childId)!.n;
  return { fa: fp(L.A.id), fb: fp(L.B.id), agg };
}

for (const bLast of [true, false]) {
  test(`R14-01: B đúng không gợi ý, A xem gợi ý; B gửi ${bLast ? "sau" : "trước"} A: Dấu chân mỗi phiên theo sự kiện của chính phiên`, async () => {
    const { fa, fb, agg } = await scenario(bLast);
    assert.equal(fb.length, 1);
    assert.equal(fb[0].first_try, "correct", "B tự làm đúng");
    assert.equal(fb[0].after_help, "unobserved", "B không dùng hỗ trợ");
    assert.equal(fb[0].support_level, "none");
    assert.equal(fa.length, 1);
    assert.equal(fa[0].first_try, "incorrect");
    assert.equal(fa[0].after_help, "correct");
    assert.equal(fa[0].support_level, "concrete_hint");
    assert.equal(agg, 1, "hồ sơ tổng hợp vẫn một quan sát hiện hành");
  });
}
12:export const SUPPORT_LEVELS = ["none", "orientation", "concrete_hint", "worked_example", "explained_solution"] as const;
28:  sessionId: string;
49:  attemptId: string;
86:    sessionId: idField(b.sessionId, "sessionId"),
118:interface AttRow { id: string; attempt_no: number; outcome: Outcome; support_before: SupportLevel; client_action_id: string; payload_hash: string; event_seq: number | null; session_id: string | null }
121: * R14-01: kết quả của một tập lần thử suy theo THỨ TỰ XẢY RA (event_seq của sự kiện học), không theo thứ tự gửi (attempt_no):
122: * hai phiên cùng đề gửi lệch nhau không đổi kết quả. Thiếu event_seq thì dùng attempt_no. Mức hỗ trợ của từng lần thử là của CHÍNH phiên nó.
124:function deriveOutcome(list: AttRow[]) {
126:    .sort((a, b) => (a.event_seq !== null && b.event_seq !== null && a.event_seq !== b.event_seq ? a.event_seq - b.event_seq : a.attempt_no - b.attempt_no));
139:  indicator: string; track_id: string; item_key: string; variant_group: string; initial_attempt_id: string | null; post_attempt_id: string | null;
168:    const prior = get<{ id: string; opportunity_id: string; payload_hash: string; grant_id: string | null }>(db, "SELECT id, opportunity_id, payload_hash, grant_id FROM lrn_attempts WHERE family_id = ? AND child_id = ? AND client_action_id = ?", familyId, childId, input.clientActionId);
173:      return { attemptId: prior.id, opportunityId: prior.opportunity_id, observationId: o?.id ?? null, replayed: true, countsTowardStandard: o?.source === "valid_bank" && o.validity_status === "valid" };
180:    // bản ghi ngoài phạm vi vẫn chiếm khóa duy nhất (cơ hội, quan sát hiện hành, attempt_no) nên không thể ghi chồng lên; bằng chứng mới nằm ở phiên bản đề mới.
189:        id, familyId, childId, input.problemVersionId, input.sessionId, input.source, input.itemKey, input.variantGroup ?? input.itemKey, t, expires, grant.id);
206:    const prev = all<AttRow>(db, "SELECT id, attempt_no, outcome, support_before, client_action_id, payload_hash, event_seq, COALESCE(session_id, source_session_hint) AS session_id FROM evidence_in_scope_attempts WHERE family_id = ? AND child_id = ? AND opportunity_id = ? ORDER BY attempt_no", familyId, childId, opp.id);
208:    const floor = prev.filter((a) => a.session_id === input.sessionId).reduce((m, a) => Math.max(m, supportRank(a.support_before)), 0);
210:    const attemptId = randomUUID();
212:      run(db, "INSERT INTO lrn_attempts (id, family_id, child_id, opportunity_id, attempt_no, client_action_id, payload_hash, event_seq, support_event_seq, outcome, support_before, scored_at, grant_id, generation, session_id) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
213:        attemptId, familyId, childId, opp.id, prev.length + 1, input.clientActionId, hash, input.eventSeq ?? null, input.supportEventSeq ?? null, input.outcome, support, t, grant.id, grant.generation, input.sessionId);
218:    const attempts: AttRow[] = [...prev, { id: attemptId, attempt_no: prev.length + 1, outcome: input.outcome, support_before: support, client_action_id: input.clientActionId, payload_hash: hash, event_seq: input.eventSeq ?? null, session_id: input.sessionId }];
223:      : upsertObservation(db, familyId, childId, opp, pv, attempts, t, tz, grant, input.exclusionReason);
228:    return { attemptId, opportunityId: opp.id, observationId: obsId, replayed: false, countsTowardStandard: o?.source === "valid_bank" && o.validity_status === "valid" };
235:    `SELECT ob.initial_outcome AS io, ob.post_outcome AS po, ob.initial_attempt_id AS ia, ob.post_attempt_id AS pa,
236:            (SELECT outcome FROM lrn_attempts /* scope-exempt */ WHERE id = ob.initial_attempt_id) AS ioa, (SELECT outcome FROM lrn_attempts /* scope-exempt */ WHERE id = ob.post_attempt_id) AS poa
246:      OR EXISTS (SELECT 1 FROM lrn_attempts a /* scope-exempt */ WHERE a.opportunity_id = o.id AND NOT EXISTS (SELECT 1 FROM evidence_in_scope_attempts v WHERE v.id = a.id))) LIMIT 1`, pvId) !== undefined;
250:function upsertObservation(db: Db, familyId: string, childId: string, opp: OppRow, pv: PvRow, attempts: AttRow[], t: number, tz: string, grant: Grant, exclusion?: ExclusionReason): string | null {
251:  const d = deriveOutcome(attempts);
259:    run(db, "UPDATE lrn_observations SET initial_attempt_id = ?, post_attempt_id = ?, initial_outcome = ?, post_outcome = ?, support_level = ?, validity_status = ?, reason_code = ?, expires_at = ? WHERE id = ?",
265:    initial_attempt_id, post_attempt_id, initial_outcome, post_outcome, support_level, observed_at, local_day, timezone, expires_at, grant_id, generation) VALUES (?,?,?,?,1,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
300:    initial_attempt_id, post_attempt_id, initial_outcome, post_outcome, support_level, observed_at, local_day, timezone, expires_at, grant_id, generation)
302:    initial_attempt_id, post_attempt_id, initial_outcome, post_outcome, support_level, observed_at, local_day, timezone, expires_at, grant_id, generation FROM lrn_observations /* scope-exempt */ WHERE id = ?`,
399:  attempts: { id: string; attempt_no: number; outcome: string; support_before: string; event_seq: number | null; support_event_seq: number | null; role: "initial" | "post" | "other" }[];
410:  const attempts = all<Omit<Trace["attempts"][number], "role"> & { id: string }>(db, "SELECT id, attempt_no, outcome, support_before, event_seq, support_event_seq FROM evidence_in_scope_attempts WHERE opportunity_id = ? ORDER BY attempt_no", ob.opportunity_id)
411:    .map((a) => ({ ...a, role: a.id === ob.initial_attempt_id ? "initial" as const : a.id === ob.post_attempt_id ? "post" as const : "other" as const }));
413:  return { observation: ob, chain, step: { step_key: step.step_key, indicator: step.indicator, track_id: step.track_id, step_d: step.step_d }, problemVersion: pv, attempts };
417: * Phép chiếu cho X3 "Dấu chân" của một phiên. R13-02: kết quả suy từ CHÍNH các lần thử của phiên này (cùng quy tắc upsertObservation),
420:export function projectFootprint(db: Db, p: Principal, sessionId: string, childId?: string) {
426:     WHERE ob.family_id = ? AND ob.child_id = ? AND ob.opportunity_id IN (SELECT a.opportunity_id FROM evidence_in_scope_attempts a WHERE a.family_id = ob.family_id AND a.child_id = ob.child_id AND COALESCE(a.session_id, a.source_session_hint) = ?) AND ob.is_current = 1 AND ob.validity_status = 'valid' AND ob.expires_at > ?
427:     ORDER BY ob.seq`, scope.familyId, scope.childId, sessionId, now());
430:    const mine = all<AttRow>(db, `SELECT id, attempt_no, outcome, support_before, client_action_id, payload_hash, event_seq, COALESCE(session_id, source_session_hint) AS session_id FROM evidence_in_scope_attempts
431:      WHERE family_id = ? AND child_id = ? AND opportunity_id = ? AND COALESCE(session_id, source_session_hint) = ? ORDER BY attempt_no`, scope.familyId, scope.childId, r.opportunity_id, sessionId);
432:    const d = deriveOutcome(mine);
439:      ...(p.role === "parent" ? { initial_attempt_id: hasInitial ? first.id : null, post_attempt_id: post?.id ?? null } : {}),
v24.16.0

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command '$f=Get-Content -Encoding UTF8 web/server/learning/service.ts; $f[123..136]; $f[198..209]; $f[250..264]; $f[431..440]; Get-Content web/tests/helpers-a.ts -Head 32; rg -n '"'eventSeq|supportBefore|seq' web/app/api/learning/events/route.ts web/server/media/service.ts; rg -n 'memory|mkdir|DB_PATH' web/server/db/index.ts; python scripts/harness.py context --task B13" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 258ms:
function deriveOutcome(list: AttRow[]) {
  const scorable = list.filter((a) => a.outcome !== "unscorable")
    .sort((a, b) => (a.event_seq !== null && b.event_seq !== null && a.event_seq !== b.event_seq ? a.event_seq - b.event_seq : a.attempt_no - b.attempt_no));
  if (scorable.length === 0) return null;
  const first = scorable[0];
  const hasInitial = first.support_before === "none";
  let postIdx = -1;
  for (let i = scorable.length - 1; i >= 0; i--) if (scorable[i].support_before !== "none" && (!hasInitial || i > 0)) { postIdx = i; break; }
  const post = postIdx >= 0 ? scorable[postIdx] : undefined;
  const upto = post ? postIdx : 0;
  const support = SUPPORT_LEVELS[scorable.slice(0, upto + 1).reduce((m, a) => Math.max(m, supportRank(a.support_before)), 0)];
  return { first, hasInitial, post, initialOutcome: hasInitial ? first.outcome : "unobserved", postOutcome: post ? post.outcome : "unobserved", support };
}
interface ObsRow {
      run(db, "INSERT INTO lrn_opportunities (id, family_id, child_id, pv_id, step_key, indicator, track_id, step_d, presented_at, grant_id) VALUES (?,?,?,?,?,?,?,?,?,?)",
        id, familyId, childId, pv.id, input.stepKey, input.indicator, input.trackId, input.stepD ?? null, t, grant.id);
      opp = { id, indicator: input.indicator, track_id: input.trackId, status: "open" };
    }
    // R5-05: lần thử đã được máy chủ chấm nhưng đến sau khi cơ hội đã đóng bởi lần đúng đứng trước (gửi bù) được ghi như lần ôn: không đổi quan sát đã có, không gây 409.
    if (opp.status === "closed" && !(opts.allowAfterClose && get(db, "SELECT 1 AS x FROM evidence_in_scope WHERE opportunity_id = ? AND is_current = 1 AND validity_status = 'valid'", opp.id))) throw errors.conflict("opportunity_closed", "Cơ hội này đã đóng");

    const prev = all<AttRow>(db, "SELECT id, attempt_no, outcome, support_before, client_action_id, payload_hash, event_seq, COALESCE(session_id, source_session_hint) AS session_id FROM evidence_in_scope_attempts WHERE family_id = ? AND child_id = ? AND opportunity_id = ? ORDER BY attempt_no", familyId, childId, opp.id);
    // Mức hỗ trợ không bao giờ giảm trong một cơ hội CỦA CHÍNH PHIÊN (R14-01: gợi ý của phiên khác không nâng mức của phiên này).
    const floor = prev.filter((a) => a.session_id === input.sessionId).reduce((m, a) => Math.max(m, supportRank(a.support_before)), 0);
    const support = SUPPORT_LEVELS[Math.max(floor, supportRank(input.supportBefore))];
    const attemptId = randomUUID();
  const d = deriveOutcome(attempts);
  if (!d) return null;
  const { first, hasInitial, post, initialOutcome, postOutcome, support } = d;
  const source = pv.source === "bank" ? "valid_bank" : "supporting";
  const expires = Math.min(t + MAX_RETENTION_MS, pv.expires_at);
  const cur = get<ObsRow>(db, "SELECT * FROM evidence_in_scope WHERE family_id = ? AND child_id = ? AND opportunity_id = ? AND is_current = 1", familyId, childId, opp.id);
  if (cur) {
    if (cur.validity_status !== "valid") return cur.id; // đang tranh chấp hoặc bị loại: không ghi đè
    run(db, "UPDATE lrn_observations SET initial_attempt_id = ?, post_attempt_id = ?, initial_outcome = ?, post_outcome = ?, support_level = ?, validity_status = ?, reason_code = ?, expires_at = ? WHERE id = ?",
      hasInitial ? first.id : null, post?.id ?? null, initialOutcome, postOutcome, support, exclusion ? "excluded" : "valid", exclusion ?? null, expires, cur.id);
    return cur.id;
  }
  const id = randomUUID();
  run(db, `INSERT INTO lrn_observations (id, family_id, child_id, opportunity_id, revision, source, validity_status, reason_code, indicator, track_id, item_key, variant_group,
    initial_attempt_id, post_attempt_id, initial_outcome, post_outcome, support_level, observed_at, local_day, timezone, expires_at, grant_id, generation) VALUES (?,?,?,?,1,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    const d = deriveOutcome(mine);
    if (!d) continue;
    const { first, hasInitial, post } = d;
    out.push({
      observation_id: r.id, step_key: r.step_key, indicator: r.indicator, track_id: r.track_id,
      first_try: d.initialOutcome, after_help: d.postOutcome, support_level: d.support,
      counts_toward_standard: r.source === "valid_bank",
      ...(p.role === "parent" ? { initial_attempt_id: hasInitial ? first.id : null, post_attempt_id: post?.id ?? null } : {}),
    });
  }
// Helper dÃ¹ng chung cho media/context/consent test. Pháº£i import trÆ°á»›c má»i module server.
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

process.env.LAC_DB = ":memory:";
process.env.LAC_SESSION_SECRET = "test-secret-test-secret-test-secret-123";
process.env.LAC_MEDIA_DIR = mkdtempSync(join(tmpdir(), "lac-media-"));
delete process.env.LAC_ENV;

export const { getDb } = await import("../server/db/index.ts");
const reg = await import("../app/api/auth/register/route.ts");
const children = await import("../app/api/family/children/route.ts");
const consents = await import("../app/api/family/children/[childId]/consents/route.ts");
const session = await import("../app/api/family/children/[childId]/session/route.ts");
export const { requirePrincipal } = await import("../server/auth/principal.ts");

let n = 0;
export const mkReq = (method: string, body?: unknown, cookie?: string, raw?: Uint8Array, url = "http://x.test/api") =>
  new Request(url, {
    method,
    headers: { ...(body ? { "content-type": "application/json" } : raw ? { "content-type": "application/octet-stream" } : {}), ...(cookie ? { cookie } : {}) },
    body: raw ? (raw as unknown as BodyInit) : body ? JSON.stringify(body) : undefined,
  });
export const cookieOf = (r: Response) => (r.headers.get("set-cookie") ?? "").split(";")[0];
export const ctx = <T extends Record<string, string>>(o: T) => ({ params: Promise.resolve(o) });
export const errCode = async (r: Response) => ((await r.json()) as { error: { code: string } }).error.code;
export const MEDIA_DIR = process.env.LAC_MEDIA_DIR!;

export const PNG = (extra = 16) => Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(extra, 1)]);
export const JPEG = () => Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(20, 2)]);

web/server/media/service.ts:230:      for (const s of all<{ id: string; next_seq: number }>(db, "SELECT id, next_seq FROM study_sessions WHERE problem_key = ? AND status = 'active'", key)) {
web/server/media/service.ts:231:        run(db, "INSERT INTO study_events (session_id, seq, type, problem_version, detail, created_at) VALUES (?, ?, 'problem_edited', ?, NULL, ?)", s.id, s.next_seq, version, t);
web/server/media/service.ts:232:        run(db, "UPDATE study_sessions SET next_seq = next_seq + 1, problem_version = ? WHERE id = ?", version, s.id);
web/server/media/service.ts:320:    run(db, "INSERT INTO study_sessions (id, family_id, child_id, problem_key, problem_version, status, next_seq, access_epoch, started_at, expires_at, generation, profile_eligible, grant_id) VALUES (?, ?, ?, ?, ?, 'active', 2, ?, ?, ?, ?, ?, ?)", id, p.familyId, childId, problemKey, pv.version, p.accessEpoch, t, t + PROBLEM_TTL_MS, gen, elig, g?.id ?? null);
web/server/media/service.ts:321:    run(db, "INSERT INTO study_events (session_id, seq, type, problem_version, detail, created_at, generation, profile_eligible, grant_id) VALUES (?, 1, 'started', ?, NULL, ?, ?, ?, ?)", id, pv.version, t, gen, elig, g?.id ?? null);
web/server/media/service.ts:344:    const s = get<{ id: string; problem_key: string; status: string; next_seq: number; expires_at: number }>(db, "SELECT id, problem_key, status, next_seq, expires_at FROM study_sessions WHERE id = ? AND family_id = ? AND child_id = ?", sessionId, p.familyId, childId);
web/server/media/service.ts:348:      // M-01: gửi lại cùng khóa thì trả seq cũ, không ghi thêm. Khóa dùng cho nội dung khác là xung đột.
web/server/media/service.ts:349:      const prev = get<{ seq: number; type: string; problem_version: number; detail: string | null; req_hash: string | null; graded_hash: string | null; profile_eligible: number }>(db, "SELECT seq, type, problem_version, detail, req_hash, graded_hash, profile_eligible FROM study_events WHERE session_id = ? AND idempotency_key = ?", s.id, o.idempotencyKey);
web/server/media/service.ts:357:        return { seq: prev.seq };
web/server/media/service.ts:374:        gStep = o.stepKey; gOutcome = gradeAnswer(item, o.stepKey, o.answer); gHash = answerHash(`${s.id}#${s.next_seq}`, o.stepKey, o.answer);
web/server/media/service.ts:379:    run(db, "INSERT INTO study_events (session_id, seq, type, problem_version, detail, idempotency_key, created_at, graded_step, graded_outcome, graded_hash, req_hash, generation, profile_eligible, grant_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)", s.id, s.next_seq, type, cur, elig ? detail : storedDetail(type, detail), o.idempotencyKey ?? null, now(), gStep, gOutcome, gHash, reqHash, gen, elig ? 1 : 0, g?.id ?? null);
web/server/media/service.ts:380:    run(db, "UPDATE study_sessions SET next_seq = next_seq + 1" + (type === "stopped" ? ", status = 'ended', ended_at = " + now() : "") + " WHERE id = ?", s.id);
web/server/media/service.ts:381:    return { seq: s.next_seq };
web/server/media/service.ts:388:  return all<{ seq: number; type: string; problem_version: number; detail: string | null }>(db, "SELECT seq, type, problem_version, detail FROM study_events WHERE session_id = ? ORDER BY seq", sessionId);
web/app/api/learning/events/route.ts:11: * H-01: source/outcome/supportBefore/indicator do trình duyệt khai KHÔNG được tin. Máy chủ xác minh với phiên hỏi bài, sự kiện
web/app/api/learning/events/route.ts:21:    // R4-03/R5-05: lần thử đã chấm trước đó vào hồ sơ trước, theo thứ tự seq trong cùng giao dịch; lần đúng sau lần đầu là lần ôn, không đóng cơ hội lần hai.
2:import { existsSync, mkdirSync } from "node:fs";
19:  if (path !== ":memory:") mkdirSync(/* turbopackIgnore: true */ dirname(path), { recursive: true });
22:  if (path !== ":memory:") db.exec("PRAGMA journal_mode = WAL;");
{
  "project": "AI Companion; children 8–12; mobile-first web; Vietnamese",
  "read_first": "AGENTS.md",
  "active_task": null,
  "ready_tasks": [
    "B01"
  ],
  "rules": [
    "Use synthetic data",
    "One active task per checkout",
    "Verify before complete",
    "Harness checks do not validate application behavior"
  ],
  "feature": {
    "id": "B13",
    "title": "Đồng ý, audit, xóa hồ sơ và retention",
    "depends_on": [
      "B05",
      "B06",
      "B08",
      "B10",
      "B12"
    ],
    "docs": [
      "docs/05-data-and-memory.md",
      "docs/06-safety-and-privacy.md",
      "docs/07-delivery-plan.md",
      "docs/18-learning-data.md"
    ],
    "checks": [
      "repository"
    ],
    "requires_application_check": true,
    "criteria": [
      {
        "id": "B13-1",
        "text": "Thu hồi chặn xử lý mới; xóa lan truyền DB/media/cache/summary/provider và dữ liệu dẫn xuất; kiểm tra retry, backup restore không hồi sinh dữ liệu đã xóa."
      }
    ]
  },
  "progress": {
    "status": "pending"
  }
}

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "Get-Content web/app/api/learning/events/route.ts; (Get-Content web/server/learning/service.ts)[218..226]; rg -n 'B13a|R14-01' docs -g '"'!**/reports/**'"' | Select-Object -Last 6" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 102ms:
import { getDb, tx } from "../../../../server/db/index.ts";
import { json, readJson, route } from "../../../../server/http.ts";
import { requirePrincipal } from "../../../../server/auth/principal.ts";
import { hashInput, parseInput, recordObservation } from "../../../../server/learning/service.ts";
import { verifyClientObservation } from "../../../../server/learning/verify.ts";

export const dynamic = "force-dynamic";

/**
 * Nháº­n sá»± kiá»‡n láº§n thá»­. Scope láº¥y tá»« phiÃªn tráº» + Ä‘á»“ng Ã½ learning_profile; má»i familyId/childId/purpose trong body bá»‹ bá» qua.
 * H-01: source/outcome/supportBefore/indicator do trÃ¬nh duyá»‡t khai KHÃ”NG Ä‘Æ°á»£c tin. MÃ¡y chá»§ xÃ¡c minh vá»›i phiÃªn há»i bÃ i, sá»± kiá»‡n
 * vÃ  kho bÃ i; muá»‘n vÃ o máº«u chuáº©n pháº£i gá»­i thÃªm `answer` (khÃ´ng Ä‘Æ°á»£c lÆ°u) Ä‘á»ƒ mÃ¡y chá»§ tá»± cháº¥m. KhÃ´ng xÃ¡c minh Ä‘Æ°á»£c => chá»‰ "supporting".
 */
export const POST = route(async (req) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "child", purpose: "learning_profile" }, db);
  const body = await readJson(req);
  const payloadHash = hashInput(parseInput(body)); // R3-06: bÄƒm payload báº¥t biáº¿n do client khai, khÃ´ng pháº£i giÃ¡ trá»‹ server suy ra
  const r = tx(db, () => {
    const { input, prior, verifiedBank, grantId } = verifyClientObservation(db, p, body);
    // R4-03/R5-05: láº§n thá»­ Ä‘Ã£ cháº¥m trÆ°á»›c Ä‘Ã³ vÃ o há»“ sÆ¡ trÆ°á»›c, theo thá»© tá»± seq trong cÃ¹ng giao dá»‹ch; láº§n Ä‘Ãºng sau láº§n Ä‘áº§u lÃ  láº§n Ã´n, khÃ´ng Ä‘Ã³ng cÆ¡ há»™i láº§n hai.
    for (const pi of prior ?? []) recordObservation(db, p, pi, { allowAfterClose: true, grantId });
    return recordObservation(db, p, input, { payloadHash, allowAfterClose: verifiedBank, grantId });
  });
  return json({ attempt_id: r.attemptId, opportunity_id: r.opportunityId, observation_id: r.observationId, replayed: r.replayed, counts_toward_standard: r.countsTowardStandard }, { status: r.replayed ? 200 : 201 });
});
    // R6-05: cÆ¡ há»™i Ä‘Ã£ Ä‘Ã³ng (gá»­i bÃ¹/láº§n Ã´n) chá»‰ ghi láº§n thá»­ nhÆ° sá»± kiá»‡n Ã´n: initial_outcome/post_outcome cá»§a quan sÃ¡t Ä‘Ã£ Ä‘Ã³ng báº¥t biáº¿n.
    const reviewOnly = opp.status === "closed";
    const obsId = reviewOnly
      ? get<{ id: string }>(db, "SELECT id FROM evidence_in_scope WHERE family_id = ? AND child_id = ? AND opportunity_id = ? AND is_current = 1", familyId, childId, opp.id)?.id ?? null
      : upsertObservation(db, familyId, childId, opp, pv, attempts, t, tz, grant, input.exclusionReason);
    if (obsId) assertObservationConsistent(db, obsId);
    if (!reviewOnly && (input.closes || input.exclusionReason)) run(db, "UPDATE lrn_opportunities SET status = 'closed', closed_at = ? WHERE id = ?", t, opp.id);
    bumpEpoch(db, familyId, childId);
    const o = obsId ? get<{ source: string; validity_status: string }>(db, "SELECT source, validity_status FROM evidence_in_scope WHERE id = ?", obsId) : undefined;
docs\adr\ADR-003-005-kien-truc.md:185:- **R14-01.** `recordObservation`: sàn "mức hỗ trợ không giảm" chỉ tính trên các lần thử của CHÍNH phiên (trước đây gộp theo cơ hội nên gợi ý của phiên A nâng mức của phiên B gửi sau). Mức hỗ trợ của mỗi lần thử vì vậy suy từ sự kiện hint/solution_viewed của phiên đó.
docs\openapi\lac.yaml:449:      summary: "Quyền - phiên trẻ có đồng ý learning_profile. Ghi một lần thử. Khóa lạ như familyId, childId, purpose bị bỏ qua. Gửi lại cùng clientActionId trả kết quả cũ (200). Nguồn chuẩn do máy chủ xác minh (xem LearningEventRequest): không xác minh được thì chỉ lưu dạng hỗ trợ và counts_toward_standard=false. Đáp án gắn bất biến với attempt (R3-04): answer chỉ được chấp nhận khi khớp bản chấm đã ghi trong sự kiện attempt lúc tạo (bước và băm đáp án), khác thì 409 attempt_answer_mismatch; attempt không có bản chấm thì không vào mẫu chuẩn. Gửi lại đáp án khác cho cùng eventSeq và bước đã chấm trả 409 attempt_already_scored. Idempotency (R3-06) theo băm của payload bất biến do client gửi (không gồm answer, không gồm giá trị server suy ra): gửi lại nguyên payload sau khi xem lời giải trả 200 replayed với kết quả cũ, khác payload bất biến thì 409 idempotency_conflict; hỗ trợ (gợi ý, lời giải) ghi sau sự kiện thử nhưng trước lúc gửi vẫn tính, nên không còn là lần đầu độc lập. R4-03: \"lần đầu\" do máy chủ quyết định từ lịch sử attempt đã chấm của (phiên, bước, đề): attempt đã chấm có seq nhỏ hơn mà hồ sơ chưa có (mất mạng, gửi sai thứ tự) được ghi trước, nên lần đúng sau lần sai không là đúng độc lập. R4-02: sau khi xóa hồ sơ học tập (hoặc xóa toàn bộ), sự kiện/phiên có trước mốc xóa bị từ chối 409 evidence_revoked, kể cả khi cấp lại phiên hoặc đồng ý; bằng chứng mới sau mốc ghi bình thường. R5: căn cứ chặn là THẾ HỆ bằng chứng đơn điệu theo trẻ (xóa hồ sơ học tập hoặc media tăng thế hệ; không dùng đồng hồ), kiểm trước mọi nhánh hạ cấp: bằng chứng thế hệ cũ hoặc có phiên nguồn đã bị xóa (khi trẻ đã có thu hồi) trả 409 evidence_revoked. Attempt tạo lúc quyền learning_profile đang tắt không lưu bản chấm và không đủ điều kiện hồ sơ, kể cả sau khi cấp lại quyền: 409 evidence_ineligible. Gửi bù nhiều attempt đã chấm được ghi theo seq trong cùng giao dịch; lần đúng sau lần đóng cơ hội là lần ôn, không 409 và không rollback. Nâng cấp CSDL: drain hàng đợi trước khi áp dụng migration 850 (850 hủy mọi job queued/running); migration 860 thêm bảng evidence_generations và cột generation/profile_eligible. R6: bằng chứng gắn vào LẦN CẤP QUYỀN (grant_id, migration 870): mỗi lần cấp learning_profile sinh grant mới; thu hồi, xóa hồ sơ học tập, xóa media và xóa toàn bộ đóng grant và tăng thế hệ trong cùng giao dịch. Sự kiện/phiên/lần thử/quan sát ghi grant_id và thế hệ lúc tạo; chỉ ghi bản chấm và băm đáp án khi grant đang mở VÀ phiên hiện tại có purpose learning_profile (phiên chỉ có guidance thì không, và không lưu detail đúng/sai). Bằng chứng của grant đã đóng (thu hồi rồi cấp lại) trả 409 evidence_revoked. Gợi ý/lời giải của grant hoặc thế hệ khác không tính vào mức hỗ trợ. Bằng chứng lịch sử trước 870 không có grant_id nên không bao giờ vào mẫu chuẩn (chỉ lưu dạng hỗ trợ). Cơ hội đã đóng: lần gửi bù/lần ôn sau đó chỉ ghi như lần thử, initial_outcome/post_outcome của quan sát đã đóng bất biến. Xóa media xóa luôn lần thử/quan sát/ảnh chụp hồ sơ dẫn xuất từ các phiên hỏi bài bị xóa. R7 (migration 880): mọi đường đọc (hồ sơ, truy vết, Dấu chân, tranh chấp/khôi phục, tổng hợp attempt) chỉ thấy bằng chứng trong phạm vi grant đang mở và thế hệ hiện hành (view evidence_in_scope); cơ hội/phiên bản đề gắn grant nên thu hồi rồi cấp lại sinh cơ hội và quan sát MỚI. Attempt lịch sử (không có grant_id) bị từ chối 409 evidence_legacy, không ghi gì (không còn dạng hỗ trợ), nên không gây 409 problem_mismatch cho attempt hợp lệ sau. Tranh chấp/khôi phục/truy vết bằng chứng ngoài phạm vi: 404 hoặc 409 evidence_out_of_scope. Xóa media xóa mọi dữ liệu dẫn xuất kể cả quan sát mồ côi; xóa learning_profile đặt NULL cả detail ok/wrong của sự kiện; bước xóa kiểm hậu điều kiện cả dữ liệu dẫn xuất trước khi báo done. R8 (sửa trực tiếp 880, tiền phát hành): 880 tách phiên bản đề theo grant (mỗi grant một dòng, dòng gốc cho grant đang mở, bản sao nghỉ hưu cho grant khác) rồi mới dọn mồ côi theo cơ hội; view cơ hội bắt buộc phiên bản đề cha cùng grant (R8-01). detail theo tập mã cố định, attempt không lưu detail khi thiếu grant, xóa hồ sơ NULL mọi detail của attempt (R8-02). Phiên bản đề còn dòng con ngoài phạm vi (grant NULL/đã đóng) bị nghỉ hưu để học tiếp không 500 (R8-03). eventSeq nêu ra mà không tồn tại: 404 not_found; sự kiện không phải attempt của đúng phiên bản đề: 409 event_mismatch; cả hai TRƯỚC khi tạo bất kỳ bản ghi nào (R8-04). R9: quan sát chỉ vào phạm vi khi MỖI lần thử nó tham chiếu (initial/post) nằm trong phạm vi (cùng grant, thế hệ, cơ hội), nên kết quả lần thử của grant đã thu hồi không đóng góp hồ sơ hiện hành (R9-01). Bằng chứng chỉ ở dạng hỗ trợ (thiếu eventSeq, phiên lạ, thiếu answer, itemKey lệch) dùng khóa phiên bản đề riêng, không chiếm phiên bản đề chuẩn: attempt đúng thật gửi sau vẫn 201 và vào mẫu chuẩn (R9-02). Xóa hồ sơ học tập NULL mọi detail ngoài tập mã hướng dẫn được giữ của MỌI loại sự kiện (hint l1-l4, solution_viewed l4, stopped child|done|left; attempt/started/problem_edited không giữ detail nào) và hậu điều kiện kiểm cùng tiêu chí (R9-03).  R10: định danh phiên bản đề được chuẩn hóa tại máy chủ (`:v01` thành `:v1`) nên mọi đường vô hiệu hóa khi sửa đề khớp; sửa đề loại cả bằng chứng hỗ trợ (`#support:`) và bản nghỉ hưu của phiên bản cũ; bằng chứng đến muộn cho phiên bản đã bị thay trả 409 stale_problem_version (R10-02). Quan sát chỉ vào phạm vi khi kết quả lưu (initial_outcome/post_outcome) khớp outcome của lần thử nguồn, hoặc là unobserved khi không có nguồn (R10-01). Mỗi lần thử ghi phiên nguồn (session_id); cùng (cơ hội, phiên, eventSeq) chỉ được chấm một lần, kể cả khi hai phiên học dùng chung đề: gửi lại sự kiện đã chấm với clientActionId mới trả 409 attempt_already_scored (R10-04). R11: sửa đề loại cả dữ liệu lịch sử lưu dạng `:v01` (R11-01). Phiên bản đề của chính phiên học không tồn tại (ví dụ v99) trả 404 not_found trước khi tạo bất kỳ bản ghi nào, kể cả dạng hỗ trợ (R11-02). 880 ghi source_session_hint cho lần thử lịch sử trùng để giữ truy vết phiên nguồn (R11-03). R12: problemVersionId sai dạng hoặc có khóa đề không khớp phiên của sự kiện trả 404 not_found, không tạo bản ghi nào, kể cả dạng hỗ trợ (R12-01); Dấu chân của một phiên gồm quan sát có lần thử thuộc phiên đó, kể cả khi đề do phiên khác tạo (R12-02). R13: sessionId phải là phiên học thật của trẻ (máy chủ xác thực); phiên không tồn tại/ngoài phạm vi trả 404 not_found trước mọi bản ghi, kể cả dạng hỗ trợ (R13-01; riêng trẻ đã có thu hồi mà phiên nguồn đã mất vẫn 409 evidence_revoked). Dấu chân của một phiên suy kết quả từ các lần thử của chính phiên đó, không dùng quan sát gộp: hai phiên cùng đề có thể một sai một đúng (R13-02). R14: mức hỗ trợ của lần thử là của CHÍNH phiên (gợi ý của phiên khác không nâng mức), và kết quả suy theo thứ tự xảy ra (event_seq), không theo thứ tự gửi giữa các phiên (R14-01). Không đổi dạng phản hồi."
docs\phan-cong.csv:43:B13a,Triển khai thu hồi và xóa lan truyền,BE,Chờ nhóm,Người A,Chưa nhận,,14,An toàn · Người C,"Chặn ngay theo mục đích, hủy job, dọn DB, object, cache, tóm tắt và dữ liệu phía provider theo khả năng xác nhận.","Có trạng thái xử lý, retry không trùng, không báo xóa xong khi còn lỗi. Ghi audit tối thiểu.",,B13,"B05, B06, B08, B10, B12",B13-1,"05, 06, 18",
docs\phan-cong.csv:44:B13b,Diễn tập khôi phục sau xóa,Ops,Chờ nhóm,Người B,Chưa nhận,,8,QA · Người C,"Mô phỏng lỗi job và khôi phục bản sao bằng dữ liệu giả, áp danh sách đã xóa trước khi phục vụ.","Bằng chứng sau khôi phục không có dữ liệu đã xóa, ca thu hồi giữa phiên đạt. Lặp lại với bảng F15 tại B17.",B13a,B13,"B05, B06, B08, B10, B12",B13-1,"06, 20",
docs\lac.html:408:<td>B11a, B12a, B13a/b · BE + Ops</td>
docs\lac.html:1622:const data=[["B01f", "Kiểm kê web B01 và bản Toán cũ", "FE", "Sẵn sàng", "A", "", "", "4", "B", "Chạy npm test và npm run build trong web/. Từ gốc repo chạy node --test tests/math.test.js. So ảnh B/E trong prototype/ với /hoi-bai, /viec-hom-nay và /phu-huynh trên web ở 360 px.", "Có biên bản tái hiện được, ghi chiều rộng, lỗi và phần đang giả lập. Không xây lại phần đã chạy.", "", "B01", "H00", "B01-1", "03, 15, 17", ""], ["B01c", "Vẽ hai hành trình trên điện thoại", "UX", "Sẵn sàng", "B", "", "", "6", "A", "Dùng bản thử hiện có để vẽ luồng trẻ hỏi bài và phụ huynh giao việc. Thêm trạng thái nhân vật khi chờ, cần giúp, thử lại và dừng.", "Có sơ đồ màn hình, nút chính và đường thoát. Phân biệt trẻ tự báo với người lớn xác nhận.", "", "B01", "H00", "B01-1", "03, 14", ""], ["B01a", "Chốt phạm vi thử đầu tiên", "PO", "Sẵn sàng", "B", "", "", "4", "C", "Ghi một trang gồm nhóm tuổi, lớp, thiết bị, 2 lối vào và mục tiêu quan sát. Đề xuất lớp 3, thử bài một bước trước.", "PO và giáo viên ghi rõ dạng nhận, dạng từ chối, phần chỉ mô phỏng và câu hỏi còn mở.", "", "B01", "H00", "B01-1", "01, 02, 09", ""], ["B01e", "Chuẩn bị kịch bản và phiếu quan sát", "QA", "Sẵn sàng", "B", "", "", "4", "A", "Soạn các ca ảnh rõ, thiếu dữ kiện, sai rồi sửa, dừng, xin giúp, giao việc và phản hồi. Tạo cột mức trợ giúp, điểm vướng, kết quả.", "Mỗi ca có thao tác, kỳ vọng, điều cấm và cách ghi ẩn danh. Tách ca giả khỏi quan sát thật.", "", "B01", "H00", "B01-1, B01-2", "03, 08, 20", ""], ["B01b", "Rà 44 mẫu, chọn bộ ví dụ đầu", "Toán", "Sẵn sàng", "C", "", "", "8", "B", "Lọc CSV ở 21, đánh dấu giữ, sửa, loại theo 17. Đề xuất dùng ảnh B, bài gộp, chia đều và một đề ngoài phạm vi.", "Mỗi ví dụ chọn có đáp án, phép tính hợp lệ, bước cần đo, lý do độ khó và nguồn. Không tự duyệt cả 44 dòng. Có giáo viên tiểu học duyệt danh sách.", "", "B01", "H00", "B01-1", "17, 21", ""], ["B01d", "Soạn quy trình quan sát có đồng ý", "An toàn", "Sẵn sàng", "C", "", "", "4", "A", "Viết lời mời, cách giải thích cho trẻ, quyền dừng, ai được xem, dữ liệu tối thiểu và cách xóa. Xác định người có thẩm quyền duyệt.", "Có mẫu trống và danh sách điều kiện phải được duyệt trước buổi thử. Không đưa dữ liệu trẻ vào repo.", "", "B01", "H00", "B01-2", "06, 16", ""], ["B01g", "Thiết kế bản ghi ca thử giả", "AI", "Sẵn sàng", "C", "", "", "4", "B", "Soạn cấu trúc dữ kiện, vị trí ẩn, bước, kết quả và hành vi cấm. Điền một ca 42 trừ 16 và một ca thiếu số.", "Cả hai ca đọc được bằng JSON, có phiên bản và kỳ vọng từng bước. Không gọi dịch vụ AI ở việc này.", "", "B01", "H00", "B01-1", "08, 13, 20", ""], ["B01i", "Hoàn thiện vòng gia đình trên web", "FE", "", "A", "", "", "5", "B", "Đối chiếu web/ với B01c. Giữ phần đã chạy, sửa chỗ thiếu ở giao việc, Việc hôm nay, báo xong và phản hồi. Chuyển vai chỉ mô phỏng.", "Có thể đi hết vòng giao → nhận → tự báo → xác nhận hoặc mở lại, trạng thái đúng ở cả hai màn hình.", "B01c (B), B01f (A)", "B01", "H00", "B01-1", "02, 03", ""], ["B01j", "Kiểm checklist và trạng thái Lạc", "FE", "", "A", "", "", "5", "B", "Dùng trạng thái do B bàn giao ở B01c. Rà 3–7 bước, tạm dừng, nhờ người lớn, tiếp tục, bàn phím và trình đọc màn hình trên web. Sửa phần thiếu.", "Mỗi bước có một hành động rõ. Dừng và xin giúp hoạt động, nhân vật không che đề hoặc tự hoàn thành việc.", "B01c (B), B01f (A)", "B01", "H00", "B01-1", "03, 14", ""], ["B01m", "Duyệt điều kiện tổ chức buổi thử", "PO", "", "B", "", "", "3", "C", "Trình kịch bản, phạm vi và quy trình cho người có thẩm quyền. Chuẩn bị lịch và cách xác nhận đồng ý của từng người ngoài repo.", "Có xác nhận quy trình được duyệt. Nếu còn thiếu, ghi vướng mắc và chưa tổ chức thử.", "B01a (B), B01d (C), B01e (B)", "B01", "H00", "B01-2", "06, 16", ""], ["B01h", "Chốt cách chấm bộ mẫu", "Toán", "", "C", "", "", "5", "B", "Ánh xạ ví dụ đã chọn vào PLAN và CALC. Thêm ca cho gợi ý trước khi làm và ca đúng sau gợi ý.", "42 − 16 chọn đúng, tính 36 rồi sửa 26 được ghi thành hai bước khác nhau. Đề mờ không bị tính sai. Giáo viên duyệt đáp án, phân biệt chọn dấu với chọn đủ biểu thức.", "B01a (B), B01b (C), B01g (C)", "B01", "H00", "B01-1", "15, 17, 21", ""], ["B01l", "Chạy thử nội bộ trước quan sát", "QA", "", "B", "", "", "5", "C", "Dùng dữ liệu giả đi hai hành trình, thử bàn phím, vùng chạm và dừng. Ghi lại lỗi, sửa và chạy lại ca lỗi.", "Có bản thử ổn định, danh sách lỗi kèm kết quả kiểm lại, không còn lỗi ngăn hoàn thành kịch bản.", "B01e (B), B01h (C), B01i (A), B01j (A)", "B01", "H00", "B01-1", "03, 08, 14", ""], ["B01k", "Đóng gói bộ mẫu nhỏ cho B02", "AI", "", "C", "", "", "8", "A", "Tạo đề chữ, ảnh tự dựng rõ, mờ và nhiều câu, kèm đáp án và ca phải hỏi lại. Lập danh sách phần cần bổ sung ở B02.", "Mở được bộ giả có mã ca, phiên bản, nguồn, đáp án và kỳ vọng. Không tính đây là benchmark đầy đủ.", "B01h (C)", "B01", "H00", "B01-1", "08, 17, 20", ""], ["B01n", "Quan sát người dùng thật", "UX", "", "B", "", "", "6", "C", "Chỉ thực hiện sau khi kiểm đồng ý phù hợp cho từng buổi. Cho thử bằng đề giả, ghi chỗ vướng và mức cần giúp, cho dừng bất cứ lúc nào. B ghi quan sát. A trực sửa lỗi. C kiểm quy trình và điều kiện dừng.", "Có tổng hợp thực tế đã loại thông tin cá nhân, số buổi và giới hạn. Chưa quan sát thì để mở, không dùng kết quả nội bộ thay thế.", "B01l (B), B01m (B)", "B01", "H00", "B01-2", "03, 06, 08", ""], ["B01o", "Quyết định chuyển sang B02", "PO", "", "B", "", "", "3", "C", "Tổng hợp phạm vi, kết quả quan sát, thay đổi cần thiết và vị trí bộ giả. Đối chiếu hai tiêu chí B01.", "Có bằng chứng cho cả hai tiêu chí, ghi phần chưa đạt và người xử lý. Chỉ chuyển sau khi harness xác nhận hoàn tất.", "B01k (C), B01n (B)", "B01", "H00", "B01-1, B01-2", "07, 09, 10", ""], ["B02b", "Xây công cụ so hai đường đọc đề", "AI", "", "B", "", "", "16", "C", "Dựng adapter vision trực tiếp và OCR kèm chuẩn hóa. Dùng chung cấu trúc đầu ra và đồng hồ đo.", "Chạy thử bằng dữ liệu giả, xuất kết quả từng bước, số lần gọi, thời gian, chi phí và lỗi.", "", "B02", "B01", "B02-1", "08, 13, 20", ""], ["B02a", "Hoàn thiện bộ đánh giá và tập giữ lại", "QA", "", "C", "", "", "16", "A", "Từ bộ giả B01, lập ma trận 120 ca đề xuất ở 08. Tách họ biến thể và khóa tập kiểm cuối trước khi đo.", "Có phân bố ca, đáp án đã rà, phiên bản, tiêu chí đạt và cách quản lý ca tranh chấp.", "", "B02", "B01", "B02-1", "08, 20", ""], ["B02c", "Lập bảng điều kiện nhà cung cấp", "An toàn", "", "C", "", "", "6", "B", "Ghi phiên bản model, chính sách lưu, xóa, vị trí xử lý, chuyển dữ liệu và căn cứ từ tài liệu nhà cung cấp.", "Mỗi lựa chọn có nguồn, ngày kiểm và điểm chưa rõ. Không gửi dữ liệu trẻ thật.", "", "B02", "B01", "B02-2", "06, 09", ""], ["B02d", "Đo và đề xuất phương án AI", "AI", "", "C", "", "", "10", "A", "Chạy cùng bộ giả đã khóa trong hạn mức được phép. Tách kết quả mô phỏng khỏi gọi thật. A giữ tập kiểm cuối đã khóa, đối chiếu kết quả chạy với cấu hình. B không chỉnh adapter theo tập này.", "Báo độ đúng, độ phủ, từ chối, lỗi nghiêm trọng, p95 và chi phí theo từng đường. Đề xuất chọn hoặc thu hẹp.", "B02a (C), B02b (B), B02c (C)", "B02", "B01", "B02-1, B02-2", "08, 13", ""], ["B03a", "Chốt phạm vi sản phẩm và F15", "PO", "", "B", "", "", "4", "C", "Viết ADR-001 từ B01–B02. Chọn lớp, dạng toán, vai trò của lịch sử, kết luận năng lực và phần để sau.", "Có người quyết định, căn cứ, phạm vi loại trừ và điều kiện xem lại. Ghi rõ nhánh nào chưa được bật.", "", "B03", "B02", "B03-1", "02, 09, 16", ""], ["B03b", "Chốt kiến trúc và dữ liệu", "BE", "", "A", "", "", "8", "C", "Lập ADR-003 đến 005 về stack, triển khai, phiên, cấp quyền, lưu trữ, xóa và khôi phục.", "Có phương án dự phòng, sơ đồ ranh giới dữ liệu, chủ sở hữu và cách đổi quyết định.", "B03a (B)", "B03", "B02", "B03-1", "04, 05, 09", ""], ["B03d", "Chốt OpenAPI cho phiên và thao tác", "BE", "", "A", "", "", "4", "B", "Gửi B và C schema request, response, lỗi, version, mã gửi lại và quyền từng route theo 04/18.", "Có ca hợp lệ, sai vai trò và version cũ. Không nhận scope tự khai từ client.", "B03a (B)", "B03", "B02", "B03", "04, 13, 18", ""], ["B03e", "Chốt dữ liệu Reader", "AI", "", "B", "", "", "3", "C", "Bàn giao kiểu dữ liệu câu, số, đơn vị, vị trí, vùng mờ và mã lỗi cho A/C.", "Ảnh B, nhiều câu và thiếu số đều qua schema. Không tự điền số.", "B03a (B)", "B03", "B02", "B03", "04, 13, 18", ""], ["B03c", "Chốt đường AI và ngân sách", "AI", "", "C", "", "", "5", "B", "Lập ADR-002 và 006, chọn cấu hình, ngưỡng đo, quota và hành vi khi vượt chi phí.", "Mỗi quyết định có số liệu B02, người duyệt, rủi ro và điều kiện đánh giá lại.", "B03a (B)", "B03", "B02", "B03-1", "08, 09, 13", ""], ["B03f", "Chốt dữ liệu Planner, Tutor và Scorer", "AI", "", "C", "", "", "4", "A", "Viết schema đóng và ví dụ đầu vào, kết quả, mức hỗ trợ và lỗi theo 13/20.", "Từ chối dữ kiện lạ, không gửi đáp án ẩn ra giao diện.", "B03a (B)", "B03", "B02", "B03", "04, 13, 18", ""], ["B03g", "Bàn giao mock dùng chung", "BE", "", "A", "", "", "4", "C", "Ghép ví dụ B03d/e/f thành bộ phản hồi giả cho FE và AI.", "B và C dùng được fixture đúng, thiếu số và bị thu hồi mà không cần DB hoặc provider.", "B03d (A), B03e (B), B03f (C)", "B03", "B02", "B03", "04, 13, 18", ""], ["B03h", "Kiểm tương thích hợp đồng", "QA", "", "B", "", "", "3", "A", "Chạy mẫu Reader → Planner → phản hồi giao diện, ghi phiên bản và lỗi.", "Cả ba người tái hiện được cùng ca 42 − 16 và nhánh hỏi lại.", "B03g (A)", "B03", "B02", "B03", "04, 13, 18", ""], ["B04a", "Dựng dự án và cơ sở dữ liệu", "BE", "", "A", "", "", "12", "B", "Theo ADR, tái sử dụng web/ nếu được chọn. Dựng API, migration, seed giả, hướng dẫn từ checkout sạch và quy ước sở hữu module.", "Hai người tái lập được ứng dụng, tạo DB mới, chạy kiểm tra kết nối và nạp dữ liệu giả.", "", "B04", "B03", "B04-1", "04, 05", ""], ["B04b", "Thiết lập CI và staging", "Ops", "", "B", "", "", "10", "A", "Tách cấu hình môi trường, thêm build, test ứng dụng và quy trình staging có kiểm soát.", "Build tái lập, có bằng chứng chạy staging dữ liệu giả, không lộ khóa ở client. Đăng ký check ứng dụng thật.", "B04a (A)", "B04", "B03", "B04-1", "04, 10", ""], ["B05a", "Tạo danh tính và phiên trẻ", "BE", "", "A", "", "", "14", "C", "Tạo gia đình, hồ sơ, phiên giới hạn và kiểm quyền theo mục đích ở server. Xử lý hết hạn và thu hồi.", "Chuyển về phụ huynh cần xác thực lại, quyền ảnh và AI kiểm trước thao tác.", "", "B05", "B04", "B05-1, B05-2", "04, 05, 06", ""], ["B05b", "Làm màn hình vào ứng dụng", "FE", "", "A", "", "", "8", "B", "Kết nối đăng nhập phụ huynh, tạo hồ sơ, chọn quyền và vào phiên trẻ.", "Thử phiên hết hạn, từ chối quyền, quay lại tài khoản phụ huynh và đổi trẻ.", "B05a (A)", "B05", "B04", "B05-1", "02, 03", ""], ["B05c", "Kiểm tra cách ly gia đình", "QA", "", "B", "", "", "6", "C", "Tạo hai gia đình và hai trẻ cùng nhà. Thử truy cập sai vai trò, sai trẻ và sau thu hồi.", "Có test backend chặn đọc lẫn sửa, không lộ dữ liệu chéo và không xử lý tiếp khi mất quyền.", "B05a (A), B05b (A)", "B05", "B04", "B05-2", "06, 20", ""], ["B06a", "Viết dịch vụ giao việc", "BE", "", "A", "", "", "14", "B", "Lập bảng chuyển trạng thái, quyền actor, bước, pause, help, edit, reopen, cancel. Ghi sự kiện cùng giao dịch.", "Test chuyển đúng và sai, hai yêu cầu đồng thời, retry và version cũ. Không có đường AI đánh dấu hoàn thành.", "", "B06", "B05", "B06-1, B06-2", "02, 04, 05", ""], ["B06b", "Kiểm lịch sử và phản hồi", "QA", "", "C", "", "", "6", "A", "Tái hiện trẻ tự báo, phụ huynh xác nhận rồi mở lại. Kiểm sự kiện và phản hồi hai phía.", "Trạng thái tách bạch, lịch sử không bị ghi đè, gửi lại cùng lệnh không phát sinh sự kiện trùng.", "B06a (A)", "B06", "B05", "B06-1, B06-2", "02, 08", ""], ["B07a", "Nối luồng gia đình với API", "FE", "", "A", "", "", "12", "B", "Thay dữ liệu giả của B01i bằng dịch vụ task. Xử lý tải chậm, xung đột và thử lại.", "Hai vai trò thấy đúng tiến độ sau tải lại, phân biệt rõ luyện tập và nhiệm vụ.", "", "B07", "B06, B01", "B07-1", "03, 04", ""], ["B07b", "Chạy E2E gia đình trên mobile", "QA", "", "C", "", "", "6", "A", "Kiểm giao → làm → tự báo → phản hồi → mở lại với DB thật và AI tắt.", "Có báo cáo chạy trên màn hình nhỏ và kiểm nguyên trạng khi phiên hướng dẫn kết thúc.", "B07a (A)", "B07", "B06, B01", "B07-1", "03, 08", ""], ["B08d", "Kiểm quyền phiên tại biên API", "BE", "", "A", "", "", "5", "B", "Cấp cho C hàm kiểm principal, consent, phiên bản đề và access_epoch trước gọi, trước ghi và trước trả.", "Thu hồi giữa lượt chặn ghi và hiển thị. Không giữ khóa DB trong lúc gọi model.", "", "B08", "B02, B05", "B08", "06, 13", ""], ["B08a", "Dựng gateway và máy trạng thái AI", "AI", "", "C", "", "", "14", "A", "C sở hữu gateway, trình tự các bước AI, schema, thời gian chờ, ngân sách, số lần thử và hủy lượt. Dùng hàm kiểm quyền do A cung cấp ở B08d, dùng mock trước khi ghép.", "Provider giả tái hiện schema sai, timeout, hủy, hết quota. Kết quả cũ không được hiển thị.", "", "B08", "B02, B05", "B08-1", "13, 20", ""], ["B08b", "Nối quyền và điều khiển dừng AI", "AI", "", "C", "", "", "6", "B", "Gắn B08d vào gateway, thử callback cũ. Thêm trace tối thiểu, mẫu dự phòng và cờ tắt từng luồng.", "Mất quyền giữa chừng chặn hiển thị và ghi. Tắt AI vẫn có hướng dẫn tĩnh an toàn.", "B08a (C), B08d (A)", "B08", "B02, B05", "B08-1", "06, 13, 20", ""], ["B08c", "Kiểm đầu vào và đầu ra AI", "QA", "", "B", "", "", "8", "A", "Chạy ca chèn chỉ dẫn, sai đề, hết hạn, lộ đáp án và vượt ngân sách.", "Có test M04, M05, M16, không hiển thị nội dung chưa kiểm, log không chứa đề thật.", "B08a (C), B08b (C)", "B08", "B02, B05", "B08-1", "08, 20", ""], ["B09a", "Duyệt nội dung chuẩn bị cặp", "UX", "", "B", "", "", "4", "C", "Chốt mẫu 3–7 bước, lời nhờ người lớn, tạm dừng, gợi ý hợp lệ và trạng thái nhân vật.", "Có mẫu versioned, người duyệt và phương án không AI, không mở sang việc ngoài danh mục.", "", "B09", "B07, B08", "B09-1", "03, 14", ""], ["B09b", "Tích hợp checklist có hỗ trợ", "FE", "", "A", "", "", "10", "B", "Nối template với phiên độc lập và phiên từ nhiệm vụ. Thử mất AI, quay lại và kết thúc.", "Cả hai lối chạy được khi AI lỗi. Bước cập nhật đúng và không tự xác nhận task.", "B09a (B)", "B09", "B07, B08", "B09-1", "03, 13", ""], ["B10i", "Kho ảnh và phiên bản đề", "BE", "", "A", "", "", "7", "C", "A kiểm quyền, MIME, kích thước, TTL, lưu đề đã xác nhận và vô hiệu kết quả cũ. Cấp API cho B.", "Có test ảnh sai trẻ, sửa đề, hết hạn và callback trễ. Không giữ tệp sau hạn.", "", "B10", "B08, B05, B01", "B10", "04, 13, 20", ""], ["B10b", "Reader và OCR", "AI", "", "B", "", "", "10", "C", "B nhận ảnh đã qua kiểm tra, trả danh sách câu và vùng chưa chắc theo B03e. Làm trước bằng mock, ghép B10i tại B10c. Không ghi DB trực tiếp.", "Ảnh mờ được hỏi lại. Nhiều câu cho chọn. Không gọi giải trước xác nhận.", "", "B10", "B08, B05, B01", "B10-1", "04, 05, 13", ""], ["B10j", "Camera và xác nhận đề", "FE", "", "B", "", "", "6", "A", "Dùng mock B03g dựng khối nhập chữ/ảnh, cắt, chọn câu, sửa và xác nhận cho A ghép.", "Có đường gõ chữ khi từ chối camera. Đổi đề yêu cầu xác nhận lại.", "", "B10", "B08, B05, B01", "B10", "04, 13, 20", ""], ["B10a", "Giải đề chữ và kiểm lời giải", "AI", "", "C", "", "", "20", "B", "Xây parser, đối chiếu vai trò dữ kiện, mẫu được phép, độ khó và evaluator số học. Thử đề thiếu dữ kiện. Bàn giao validator, bộ chấm PLAN/CALC và test đáp án tương đương.", "Đúng số nhưng sai quan hệ vẫn bị từ chối. Có test biên, không tự điền dữ kiện hoặc gán nhãn trẻ.", "", "B10", "B08, B05, B01", "B10-1", "13, 17, 20", ""], ["B10k", "Hướng dẫn từng bước", "AI", "", "C", "", "", "6", "B", "Kết nối Tutor với lời giải đã kiểm, mức trợ giúp, câu hỏi kiểm hiểu và lối dừng.", "Gợi ý đúng bước, không lộ đáp án sớm. Mất model dùng được mẫu đã duyệt.", "B10a (C)", "B10", "B08, B05, B01", "B10", "04, 13, 20", ""], ["B10c", "Nối trải nghiệm hỏi bài", "FE", "", "A", "", "", "9", "B", "Ghép khối nhập liệu của B, API phiên và Tutor của C. Cho thử, xin gợi ý, xem cách làm và dừng. Ghi thứ tự sự kiện ở server.", "Bản mobile xử lý được lỗi mạng, thiếu số, nhiều đề. Không lộ đáp án ở bước đang hỏi.", "B10b (B), B10i (A), B10j (B), B10k (C)", "B10", "B08, B05, B01", "B10-1", "03, 14, 20", ""], ["B10d", "Kiểm luồng học đầu cuối", "QA", "", "C", "", "", "8", "A", "Chạy ca M01–M09 và M16 trong phạm vi phiên, ghi rõ phần hồ sơ còn chờ B17.", "Có bằng chứng chữ và ảnh qua validator, từ chối đúng, sự kiện đúng thứ tự, file hết hạn được xóa.", "B10c (A)", "B10", "B08, B05, B01", "B10-1", "08, 20", ""], ["B11a", "Dựng tóm tắt từ sự kiện", "BE", "", "A", "", "", "8", "C", "Nối task và phiên đúng quyền, lấy các trường cho phép, tách tự báo và xác nhận.", "Mọi dòng truy ngược được về sự kiện, không lộ ảnh, chat hoặc suy diễn tính cách.", "", "B11", "B06, B10", "B11-1", "04, 05, 06", ""], ["B11b", "Hiển thị tiến độ phụ huynh", "FE", "", "B", "", "", "6", "C", "Làm bộ lọc ngày, trạng thái chưa có hoạt động, mở lại và phản hồi.", "Kiểm trên di động với hai trẻ, không hiện dữ liệu của trẻ còn lại.", "B11a (A)", "B11", "B06, B10", "B11-1", "03, 08", ""], ["B12a", "Lọc ngữ cảnh trước khi gọi AI", "BE", "", "A", "", "", "8", "C", "Chỉ nạp khai báo đúng scope và mục đích cùng dữ liệu phiên tối thiểu.", "Test không đưa snapshot, suy diễn hoặc dữ liệu ngoài quyền vào prompt. Sửa hoặc xóa có hiệu lực lượt kế.", "", "B12", "B05, B08, B10", "B12-1", "05, 13", ""], ["B12b", "Cho quản lý dữ liệu khai báo", "FE", "", "B", "", "", "6", "C", "Hiện nguồn thông tin, chỉnh sửa và xóa tùy chọn. Kiểm tra phiên đang mở.", "Người dùng thấy kết quả sau tải lại, quyền trẻ và phụ huynh đúng theo ADR.", "B12a (A)", "B12", "B05, B08, B10", "B12-1", "03, 05", ""], ["B13a", "Triển khai thu hồi và xóa lan truyền", "BE", "", "A", "", "", "14", "C", "Chặn ngay theo mục đích, hủy job, dọn DB, object, cache, tóm tắt và dữ liệu phía provider theo khả năng xác nhận.", "Có trạng thái xử lý, retry không trùng, không báo xóa xong khi còn lỗi. Ghi audit tối thiểu.", "", "B13", "B05, B06, B08, B10, B12", "B13-1", "05, 06, 18", ""], ["B13b", "Diễn tập khôi phục sau xóa", "Ops", "", "B", "", "", "8", "C", "Mô phỏng lỗi job và khôi phục bản sao bằng dữ liệu giả, áp danh sách đã xóa trước khi phục vụ.", "Bằng chứng sau khôi phục không có dữ liệu đã xóa, ca thu hồi giữa phiên đạt. Lặp lại với bảng F15 tại B17.", "B13a (A)", "B13", "B05, B06, B08, B10, B12", "B13-1", "06, 20", ""], ["B14a", "Lập dashboard vận hành", "Ops", "", "B", "", "", "10", "A", "Thu sự kiện tối thiểu theo stage, định nghĩa tử và mẫu số, hiển thị chi phí, p95, lỗi, quota.", "Số liệu khớp lượt giả đã biết, không có đề, chat hoặc khóa trong log.", "", "B14", "B06, B08, B10, B11", "B14-1", "05, 08", ""], ["B14b", "Thử cảnh báo và dừng từng luồng", "QA", "", "C", "", "", "4", "A", "Mô phỏng vượt hạn mức, provider lỗi và tắt một tính năng.", "Đúng cảnh báo, đúng nhánh dừng, luồng độc lập khác vẫn dùng được. Có hướng dẫn phục hồi.", "B14a (B)", "B14", "B06, B08, B10, B11", "B14-1", "06, 08, 13", ""], ["B17a", "Chuẩn bị danh mục và xin duyệt rubric", "Toán", "", "C", "", "", "16", "B", "Chọn tập hẹp từ 44 mẫu, đối chiếu chương trình, nguồn, đáp án tương đương, độ khó và nhóm bài so sánh.", "Có manifest đúng phiên bản và hai phê duyệt độc lập từ chuyên gia Toán và đo lường. C soạn, B kiểm hồ sơ bàn giao. Chưa đủ thì không phát hành.", "", "B17", "B01, B02, B05, B10, B12, B13", "B17-1", "15, 17, 21", ""], ["B17b", "Lưu bằng chứng theo từng bước", "BE", "", "A", "", "", "16", "C", "Tạo bảng phiên bản bài, cơ hội, lần thử, observation và nguồn snapshot. Kiểm khóa ghép và ghi lặp.", "Ca ảnh B tạo hai quan sát hỗ trợ, không tăng mẫu chuẩn. Tách lần đầu, sau gợi ý và bài bị loại.", "B17a (C)", "B17", "B01, B02, B05, B10, B12, B13", "B17-1", "17, 18, 20", ""], ["B17c", "Đặt điều kiện bật kết luận và ôn tập", "Đo lường", "", "C", "", "", "10", "B", "Soạn ADR-007/008 với chuyên gia Toán. Định nghĩa cách chấm đôi, bất đồng, sai lệch OCR và kiểm hiểu nhãn. Gửi A bộ ví dụ K1–K4 và quy tắc tính, điều kiện loại, ngưỡng chưa đủ bằng chứng.", "Có quyết định về từng cờ, tiêu chí và kế hoạch đo. Khi chưa kiểm định giữ chưa đủ dữ liệu, tắt xu hướng.", "B17a (C)", "B17", "B01, B02, B05, B10, B12, B13", "B17-1, B17-2", "08, 09, 15, 19", ""], ["B17d", "Dựng hồ sơ từ lịch sử đủ quyền", "BE", "", "A", "", "", "12", "C", "Tính N, C, R, A, chống lặp biến thể, lịch sử và nguồn. Tính lại khi tranh chấp, hết hạn hoặc xóa.", "Ví dụ K1–K4 đúng từng ngày. Loại K2 còn N=3, C=2. Không có điểm tổng và không kết luận nếu chưa duyệt.", "B17b (A), B17c (C)", "B17", "B01, B02, B05, B10, B12, B13", "B17-1, B17-2", "18, 19", ""], ["B17f", "Hiển thị tiến bộ cho trẻ và phụ huynh", "FE", "", "A", "", "", "12", "B", "Lọc bước làm, kiến thức, chủ đề. Hiện nguồn, trợ giúp, báo sai, lịch sử và ôn tùy chọn sau cờ.", "Hai vai trò xem đúng quyền. Một quan sát không bị đếm ba lần. Không hiện nhãn khi chưa đủ bằng chứng.", "B17d (A)", "B17", "B01, B02, B05, B10, B12, B13", "B17-2", "03, 15, 19", ""], ["B17e", "Thử thuật toán chọn bài bằng dữ liệu giả", "AI", "", "C", "", "", "10", "B", "Cài luật xếp bài độc lập model, lọc scope, ưu tiên, lịch ôn, lý do và trường hợp hết bài. Chạy ngoại tuyến theo ADR-008.", "M11–M15 ổn định, không trùng, không có quyền thì không đọc hồ sơ. Tắt nhánh thật nếu chưa duyệt.", "B17d (A)", "B17", "B01, B02, B05, B10, B12, B13", "B17-2", "19, 20", ""], ["B17g", "Kiểm hồ sơ, xóa và khả năng hiểu", "QA", "", "B", "", "", "12", "C", "Chạy M06–M15, kiểm lại xóa nguồn và quyền với bảng mới. Đối chiếu kết quả hai người chấm và bằng chứng UX hợp lệ. C kiểm chéo việc tính lại và xóa do A triển khai. Người có chuyên môn xác nhận kết quả đánh giá.", "Báo sai lệch theo nhóm, kết quả kiểm hiểu thực tế và cờ phải tắt. Thiếu bằng chứng thì giữ tiêu chí mở.", "B17e (C), B17f (A)", "B17", "B01, B02, B05, B10, B12, B13", "B17-1, B17-2", "08, 15, 20", ""], ["B15a", "Tổng kiểm trước thí điểm", "QA", "", "B", "", "", "16", "C", "Chạy kiểm ứng dụng, mobile, khả năng tiếp cận, quyền, đánh giá AI và hồ sơ. Gắn kết quả với từng tiêu chí.", "Có báo cáo theo phiên bản, không còn lỗi nghiêm trọng trong bộ ca chốt. Lỗi quan trọng chặn quyết định mở.", "", "B15", "B07, B09, B10, B11, B12, B13, B14, B17", "B15-1", "06, 08, 20", ""], ["B15b", "Rà điều kiện vận hành và xử lý sự cố", "An toàn", "", "C", "", "", "8", "B", "Kiểm lại điều kiện nhà cung cấp, rà soát pháp lý phù hợp, đầu mối sự cố, dừng khẩn và khôi phục.", "Có người trực, cách liên hệ, điều kiện dừng, bằng chứng diễn tập và đầu việc ngoài kỹ thuật còn thiếu.", "", "B15", "B07, B09, B10, B11, B12, B13, B14, B17", "B15-2", "06, 09, 16", ""], ["B15c", "Ghi quyết định mở hoặc hoãn", "PO", "", "B", "", "", "3", "A", "B tổng hợp B15a/b. A xác nhận phần ứng dụng và dữ liệu, C xác nhận AI và an toàn. Ghi người có thẩm quyền quyết định, từng cờ được bật và điều kiện xem lại.", "Biên bản có bằng chứng cho từng cổng. Thiếu điều kiện thì không thử với trẻ thật.", "B15a (B), B15b (C)", "B15", "B07, B09, B10, B11, B12, B13, B14, B17", "B15-1, B15-2", "07, 08, 16", ""], ["B16c", "Seed và reset demo", "BE", "", "A", "", "", "3", "C", "Bàn giao cho B bộ dữ liệu giả có nhãn và lệnh reset ở môi trường demo riêng.", "Chạy hai lần có cùng trạng thái. Chặn dùng với môi trường thật.", "", "B16", "B15", "B16", "08", ""], ["B16a", "Chuẩn bị demo có thể chạy lại", "PO", "", "B", "", "", "5", "A", "Dùng bộ B16c diễn tập trẻ tự hỏi, phụ huynh giao, lỗi ảnh và hồ sơ thiếu bằng chứng. Gắn nhãn mô phỏng và bản dự phòng theo 08.", "Reset tái lập, có kịch bản dự phòng và mô tả trung thực phần mô phỏng. Không dùng dữ liệu thật.", "B16c (A)", "B16", "B15", "B16-1", "03, 08", ""], ["B16b", "Điều phối thử kín nếu được phép", "PO", "", "B", "", "", "6", "A", "Kiểm quyết định cho phép, đồng ý và khả năng dừng trước từng đợt. Phân công theo dõi, tổng hợp và xử lý sự cố.", "Chỉ chạy khi mọi điều kiện đạt. Ghi kết quả, tử và mẫu số cùng giới hạn, hoặc lý do hoãn. Không tự mở thí điểm.", "B16a (B)", "B16", "B15", "B16-1", "06, 07, 08", ""], ["T01", "Chọn phạm vi X1–X4 và nhãn demo", "PO", "", "B", "", "", "2", "C", "Chọn cảnh sẽ thử với dữ liệu giả, ghi phần nào chạy, phần nào chỉ có bản vẽ. Tách X5/X6 khỏi lịch diễn tập.", "Ghi rõ nhánh nào chạy, nhánh nào chỉ có bản vẽ.", "B01a (B)", "Thử nghiệm", "", "Thử nghiệm", "22, 08", ""], ["T02", "Soạn hai lỗi 42 − 16 và thẻ 3 nhóm 4 bút", "Toán", "", "C", "", "", "4", "A", "Soạn hai lỗi 42 − 16, thẻ 3 nhóm 4 bút và câu đồng hành cho X4. Nhờ giáo viên rà nội dung trước khi cho trẻ thử.", "Có lời giải đúng, phản ví dụ và cách giải thích cho từng nhánh.", "T01 (B)", "Thử nghiệm", "", "Thử nghiệm", "22, 08", ""], ["T03", "Vẽ X1–X4 từ làm thử đến thẻ gia đình", "UX", "", "B", "", "", "4", "A", "Bàn giao sơ đồ màn hình cho A và bộ trạng thái đúng, sai, thử lại, nghỉ cho C.", "Có chọn thay kéo, xem lời giải, dừng và thiếu dữ liệu.", "T02 (C)", "Thử nghiệm", "", "Thử nghiệm", "22, 08", ""], ["T04", "Đặc tả ánh xạ hai ca giả sang mẫu hỗ trợ", "AI", "", "C", "", "", "5", "B", "Viết logic chọn mẫu X1 và đáp án thẻ Dạy Lạc X2 đã rà, giao B bộ dữ kiện, phương án sai, phản hồi đúng và thao tác kết thúc. Không chấm trò chơi vào hồ sơ.", "Chọn cộng và tính 36 dẫn tới hai mẫu khác nhau, ca thiếu số hỏi lại.", "T02 (C)", "Thử nghiệm", "", "Thử nghiệm", "22, 08", ""], ["T05", "Lập ví dụ sự kiện phiên SB và quy tắc X3", "BE", "", "A", "", "", "4", "C", "Lập bộ sự kiện giả SB, OP, OC và hai kết quả chiếu cho X3. Kiểm cả trường hợp thiếu quyền.", "Truy ra A1–A3, thiếu quyền không có bản ghi hồ sơ.", "T04 (C)", "Thử nghiệm", "", "Thử nghiệm", "22, 08", ""], ["T06", "Dựng X1 và X2 trên điện thoại bằng mẫu giả", "FE", "", "B", "", "", "10", "C", "B dùng mẫu T04 để dựng thao tác chuyển nhãn, tách số, tìm lỗi và xếp nhóm. Có nút thay kéo thả, dừng và hiện lời giải đúng.", "Tổng hai vùng luôn 42, tìm lỗi xong thấy lời giải đúng, nghỉ được.", "T03 (B), T04 (C)", "Thử nghiệm", "", "Thử nghiệm", "22, 08", ""], ["T08", "Soạn hai lịch sử giả kiểm X5", "Đo lường", "", "C", "", "", "4", "A", "C chuẩn bị hai lịch sử và quy tắc mời tự thử cho A kiểm tra. Chưa bật cá nhân hóa thật.", "Chỉ so bài tương đương, luôn xin trợ giúp được, có ca thiếu quyền.", "T05 (A)", "Thử nghiệm", "", "Thử nghiệm", "22, 08", ""], ["T07", "X3 · Dựng Dấu chân từ sự kiện giả", "FE", "", "A", "", "", "6", "B", "A ghép lịch sử lần đầu và sau hỗ trợ, ghi rõ trường hợp bỏ dở. B nhận dữ kiện tối thiểu để dựng X4.", "Hiện đúng hỗ trợ và nguồn, không tự chuyển việc, không lộ chat.", "T05 (A), T06 (B)", "Thử nghiệm", "", "Thử nghiệm", "22, 08", ""], ["T09", "Thử X6 trong tab", "FE", "", "B", "", "", "6", "A", "Hiện một hoa sau chặng đủ điều kiện, mở lại dấu chân từ hoa trong tab.", "Một chặng đủ điều kiện chỉ có một hoa kể cả bấm lại.", "T07 (A)", "Thử nghiệm", "", "Thử nghiệm", "22, 08", ""], ["T14", "X4 · Một phút cùng con", "FE", "", "B", "", "", "4", "A", "Ghép thẻ gợi ý cho phụ huynh từ nguồn giả T07. C cung cấp mẫu đã rà ở T02.", "Không lộ chat, không tự tạo việc, có cách bỏ qua.", "T07 (A)", "Thử nghiệm", "", "Thử nghiệm", "22, 08", ""], ["T10", "Kiểm chia sẻ, quyền dừng và dữ liệu demo", "An toàn", "", "C", "", "", "3", "B", "Đối chiếu hai vai, thử rời phiên, kiểm tra nội dung xuất hiện trong thẻ và bản ghi.", "Đổi vai không lộ dữ liệu, mô phỏng được ghi rõ, không có dữ liệu trẻ thật.", "T14 (B)", "Thử nghiệm", "", "Thử nghiệm", "22, 08", ""], ["T11", "Chạy hai nhánh lỗi, thiếu số, xem đáp án và dừng", "QA", "", "A", "", "", "5", "C", "Kiểm cả hai phiên trên mobile, đề thiếu số, xem đáp án trước, tải lại, dừng và đổi vai.", "Ghi kết quả từng nhánh, thiết bị, lỗi còn lại và bước tái hiện.", "T07 (A), T10 (C)", "Thử nghiệm", "", "Thử nghiệm", "22, 08", ""], ["T12", "Chuẩn bị bản dự phòng khi mất mạng", "Ops", "", "B", "", "", "2", "A", "Ghi lại đường đi đã kiểm, thử mở ngoại tuyến. Đặt nhãn đoạn ghi sẵn và xóa thông tin không cần thiết.", "Mở được bản ghi có nhãn và dữ liệu giả, không chứa khóa.", "T11 (A)", "Thử nghiệm", "", "Thử nghiệm", "22, 08", ""], ["T13", "Diễn tập theo kịch bản 5 phút", "PO", "", "B", "", "", "2", "C", "Đo thời gian, phân vai thuyết trình, chạy dự phòng và chốt các cảnh đủ bằng chứng theo 08.", "Có thời lượng, phần chưa làm và quyết định giữ hoặc bỏ từng cảnh.", "T12 (B)", "Thử nghiệm", "", "Thử nghiệm", "22, 08", ""], ["V01", "So sánh STT/TTS tiếng Việt", "AI", "", "B", "", "", "10", "C", "Bảng so độ đúng, độ trễ, chi phí và điều kiện lưu âm thanh, chạy trên giọng giả hoặc người lớn.", "Có số đo riêng cho đọc và nhận giọng, điều kiện lưu/xóa và quyết định có tiếp tục hay không. Chỉ dùng dữ liệu tổng hợp hoặc người lớn có đồng ý.", "B03a (B), B03c (C)", "Voice", "", "Voice", "06, 09", ""], ["V02", "Dựng dịch vụ voice vào ra", "AI", "", "B", "", "", "16", "A", "Tích hợp TTS trước. Chỉ mở STT khi đã duyệt quyền micro, mục đích và điều kiện nhà cung cấp. Qua gateway, không ghi âm vào log.", "Có timeout, giới hạn chi phí, đường lùi sang gõ chữ; âm thanh không lưu lại.", "V01 (B), B08b (C)", "Voice", "", "Voice", "06, 09", ""], ["V03", "Làm nút nói và phát giọng đọc", "FE", "", "B", "", "", "12", "A", "Thu âm bấm để nói, sửa câu nhận sai, phát lại và dừng trên điện thoại.", "Trẻ xác nhận chữ trước khi gửi; từ chối micro vẫn dùng được.", "V02 (B), B10c (A)", "Voice", "", "Voice", "06, 09", ""], ["V04", "Kiểm thử voice và dữ liệu âm thanh", "QA", "", "C", "", "", "10", "A", "Ca ồn, nói ngọng, im lặng, mất mạng, từ chối micro, thu hồi đồng ý.", "Có kết quả bộ giả, thử thu hồi giữa lượt và bằng chứng xóa ở mọi nơi xử lý. Chưa xác minh được thì tắt nhánh.", "V03 (B)", "Voice", "", "Voice", "06, 09", ""]];

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "Set-Location web
@'
import fs from \"node:fs\";
import {syncBuiltinESMExports,registerHooks} from \"node:module\";
fs.mkdtempSync=x=>x;
syncBuiltinESMExports();
registerHooks({load(url,ctx,next){if(url.endsWith(\"server-round14.test.ts\"))return {format:\"module-typescript\",shortCircuit:true,source:fs.readFileSync(new URL(url),\"utf8\").replace(\"const agg =\", 'console.log(bLast,get(db,\"SELECT initial_outcome,post_outcome,support_level FROM lrn_observations WHERE child_id=?\",L.s.childId)); const agg =')};return next(url,ctx)}});
await import(\"./tests/server-round14.test.ts\");
'@ | node --input-type=module" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 407ms:
true [Object: null prototype] {
  initial_outcome: 'incorrect',
  post_outcome: 'correct',
  support_level: 'concrete_hint'
}
✔ R14-01: B đúng không gợi ý, A xem gợi ý; B gửi sau A: Dấu chân mỗi phiên theo sự kiện của chính phiên (122.6679ms)
false [Object: null prototype] {
  initial_outcome: 'correct',
  post_outcome: 'unobserved',
  support_level: 'none'
}
✔ R14-01: B đúng không gợi ý, A xem gợi ý; B gửi trước A: Dấu chân mỗi phiên theo sự kiện của chính phiên (81.3898ms)
ℹ tests 2
ℹ suites 0
ℹ pass 2
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 207.7153

codex
**Tổng vòng 15 — 13 đạt / 11 một phần / 1 chưa đạt (25 phiếu).**

- ✅ **R14-01:** Đã sửa đúng Dấu chân từng phiên. 2/2 test vòng 14 qua.
- ❌ **B13a:** Chưa đạt B13-1. Còn thiếu bằng chứng xóa provider, cache HTTP, backup/restore và migration trên đĩa.

**Phát hiện mới**

- **P2 — R15-01.** `service.ts:124–126,219–223,250–260` — Cùng lịch sử sự kiện nhưng đảo thứ tự gửi khiến hồ sơ tổng hợp đổi từ đúng độc lập sang sai rồi đúng sau gợi ý. Đã tái hiện. Test hiện chỉ kiểm số lượng quan sát tổng hợp.

**Demo:** 🟢 Đủ demo kỹ thuật có kiểm soát, DB mới và dữ liệu giả. 🔴 Chưa đủ nghiệm thu hoặc thí điểm nhiều gia đình.

Kiểm thử trên SQLite RAM, mô phỏng thư mục tạm. Chưa chạy E2E. Không sửa file.
tokens used
23,952
**Tổng vòng 15 — 13 đạt / 11 một phần / 1 chưa đạt (25 phiếu).**

- ✅ **R14-01:** Đã sửa đúng Dấu chân từng phiên. 2/2 test vòng 14 qua.
- ❌ **B13a:** Chưa đạt B13-1. Còn thiếu bằng chứng xóa provider, cache HTTP, backup/restore và migration trên đĩa.

**Phát hiện mới**

- **P2 — R15-01.** `service.ts:124–126,219–223,250–260` — Cùng lịch sử sự kiện nhưng đảo thứ tự gửi khiến hồ sơ tổng hợp đổi từ đúng độc lập sang sai rồi đúng sau gợi ý. Đã tái hiện. Test hiện chỉ kiểm số lượng quan sát tổng hợp.

**Demo:** 🟢 Đủ demo kỹ thuật có kiểm soát, DB mới và dữ liệu giả. 🔴 Chưa đủ nghiệm thu hoặc thí điểm nhiều gia đình.

Kiểm thử trên SQLite RAM, mô phỏng thư mục tạm. Chưa chạy E2E. Không sửa file.
