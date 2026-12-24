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
session id: 01a29c1c-b18e-7aa0-a0e4-4d45fbe79318
--------
user
Đánh giá chỉ đọc vòng 9 cho phần việc Người A (FE/BE/luồng) của repo này. Đọc docs/reports/danh-gia-codex-nguoi-a-vong8.md và kiểm tra các phát hiện R8-01..R8-06 đã được sửa đúng chưa (web/server/db/migrations/880_evidence_scope.sql, web/server/learning/*, web/lib/tab-identity.ts, tests/server-round8.test.ts). Tìm lỗi mới. Trả lời tiếng Việt: bảng phiếu đạt/một phần/chưa, trạng thái B13a, danh sách phát hiện mới theo mức độ, kết luận về mức sẵn sàng demo. Không sửa file.

codex
Mình sẽ dùng kỹ năng `companion-review` để đối chiếu từng phát hiện vòng 8 với mã và kiểm thử hiện tại, giữ nguyên file và trạng thái harness.
exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command 'python scripts/harness.py context; python scripts/harness.py status; Get-Content .agents/skills/companion-review/SKILL.md -Encoding utf8; git status --short' in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 360ms:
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
warning: unable to access 'C:\Users\Admin/.config/git/ignore': Permission denied
warning: unable to access 'C:\Users\Admin/.config/git/ignore': Permission denied
 M .gitignore
 M web/app/(child)/chuan-bi-cap/page.tsx
 M web/app/(child)/hoi-bai/flow.ts
 M web/app/(child)/hoi-bai/page.tsx
 M web/app/(child)/layout.tsx
 M web/app/(child)/page.tsx
 M web/app/(child)/tien-bo/page.tsx
 M web/app/(child)/viec-hom-nay/StepGuide.tsx
 M web/app/(child)/viec-hom-nay/[id]/page.tsx
 M web/app/(child)/viec-hom-nay/page.tsx
 M web/app/globals.css
 M web/app/layout.tsx
 M web/app/phu-huynh/_components/ConfirmButton.tsx
 M web/app/phu-huynh/dang-nhap/page.tsx
 M web/app/phu-huynh/giao-viec/page.tsx
 M web/app/phu-huynh/ho-so/page.tsx
 M web/app/phu-huynh/layout.tsx
 M web/app/phu-huynh/page.tsx
 M web/app/phu-huynh/parent.module.css
 M web/app/phu-huynh/tien-bo/page.tsx
 M web/app/phu-huynh/viec/[id]/page.tsx
 M web/components/ChildShell.tsx
 M web/components/ui.tsx
 M web/lib/math.ts
 M web/lib/store.tsx
 M web/lib/tasks.ts
 M web/package.json
 M web/tests/logic.test.ts
?? Lac_Mascot.zip
?? "docs (2).zip"
?? docs/24-ke-hoach-nguoi-a.md
?? docs/adr/
?? docs/openapi/
?? docs/reports/
?? web/app/(child)/hoi-bai/useLesson.ts
?? web/app/api/
?? web/app/error.tsx
?? web/app/not-found.tsx
?? web/app/phu-huynh/_components/DeletionPanel.tsx
?? web/app/phu-huynh/_components/HandOver.tsx
?? web/app/phu-huynh/_components/PendingDeletions.tsx
?? web/app/phu-huynh/_components/consent.tsx
?? web/app/phu-huynh/bat-dau/
?? web/app/phu-huynh/giao-may/
?? web/components/Banners.tsx
?? web/components/ChildGate.tsx
?? web/components/ProfileView.tsx
?? web/e2e/
?? web/instrumentation.ts
?? web/lib/api-client.ts
?? web/lib/api.ts
?? web/lib/curriculum.ts
?? web/lib/deletion.ts
?? web/lib/lesson.ts
?? web/lib/math-eval.ts
?? web/lib/stale.ts
?? web/lib/tab-identity.ts
?? web/lib/text.ts
?? web/scripts/
?? web/server/
?? web/tests/auth.test.ts
?? web/tests/consent.test.ts
?? web/tests/context.test.ts
?? web/tests/curriculum.test.ts
?? web/tests/fe-api.test.ts
?? web/tests/fe-gaps.test.ts
?? web/tests/fe-review.test.ts
?? web/tests/fe-round2.test.ts
?? web/tests/fe-round3.test.ts
?? web/tests/fixtures.test.ts
?? web/tests/hardening.test.ts
?? web/tests/helpers-a.ts
?? web/tests/learning.test.ts
?? web/tests/lesson.test.ts
?? web/tests/math-curriculum-refine.test.ts
?? web/tests/math-eval.test.ts
?? web/tests/media.test.ts
?? web/tests/server-round2.test.ts
?? web/tests/server-round3.test.ts
?? web/tests/server-round4.test.ts
?? web/tests/server-round5.test.ts
?? web/tests/server-round6.test.ts
?? web/tests/server-round7.test.ts
?? web/tests/server-round8.test.ts
?? web/tests/tab-identity.test.ts
?? web/tests/tasks.test.ts
?? web/tests/wiring.test.ts

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "Get-Content docs/reports/danh-gia-codex-nguoi-a-vong8.md -Encoding utf8; rg -n 'B13a|B13A' .harness/features.json docs/24*; rg --files web/server/learning; Get-Content .agents/skills/companion-review/SKILL.md" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 83ms:
# Đánh giá độc lập Người A — Vòng 8 (cuối)

**🔴 Chưa đủ điều kiện mở bản thử nội bộ đầy đủ nhiều gia đình, kể cả bằng dữ liệu giả.**

Bản sửa vòng 7 đã giải quyết phần lớn lỗi gốc. Tuy nhiên, kiểm tra độc lập phát hiện migration 880 có thể xóa nhầm bằng chứng hợp lệ, đường ghi vẫn có thể làm hỏng lần học tiếp theo và quy trình xóa còn bỏ sót dữ liệu.

## 1. Kết quả kiểm tra

| Hạng mục | Kết quả |
|---|---|
| `npm test` | ✅ **226/226**, tăng 13 test |
| `npm run typecheck` | ✅ Đạt |
| SQLite `:memory:` và API trực tiếp | ✅ Đã chạy độc lập |
| Migration 850 → 860 → 870 → 880 | ✅ Đã chạy xuyên qua API |
| Migration 870 → 880 với nhiều grant | ❌ Phát hiện mất dữ liệu |
| Phân tích hiệu năng SQL | ✅ Đã chạy `EXPLAIN QUERY PLAN` |
| Browser E2E, thiết bị thật | Chưa chạy |
| Stress test đa tiến trình | Chưa chạy |
| File dự án và trạng thái harness | Không chỉnh sửa |

Đường dẫn dưới đây tính từ `web/`. **S7** là `tests/server-round7.test.ts`, **TI** là `tests/tab-identity.test.ts`.

## 2. Xác minh R7-01 đến R7-05

| Mã | Trạng thái | Bằng chứng |
|---|---|---|
| R7-01 | 🟡 Một phần | `server/db/migrations/880_evidence_scope.sql:29–43`, `server/learning/profile.ts:145–148`, `service.ts:154–180,289–304`. S7:52,63,86,102 đạt. Còn lỗi dữ liệu hỗn hợp và quan sát NULL. |
| R7-02 | ✅ Đã sửa lỗi gốc | `server/learning/verify.ts:47–57`, `service.ts:154–167`. S7:126,138 đạt. Đã xác minh thêm bằng API trên DB nâng cấp thật. |
| R7-03 | 🟡 Một phần | `server/media/purge.ts:13–28`, `server/consent/service.ts:236–238`. S7:165,181,197 đạt. Migration có thể dọn nhầm bằng chứng còn quyền. |
| R7-04 | 🟡 Một phần | `server/learning/purge.ts:17–22`, `server/consent/service.ts:247`. S7:214 đạt với `ok/wrong`. Còn mã kết quả khác. |
| R7-05 | 🟡 Một phần | `lib/tab-identity.ts:36–53`, `lib/store.tsx:244–246,484–490`. TI:52,60,66 đạt. Cờ PIN chưa gắn với danh tính hoặc phiên xác thực. |

### Kết quả tái hiện độc lập

| Kịch bản | Kết quả thực tế |
|---|---|
| Ghi sai G1 → thu hồi → cấp G2 → dựng hồ sơ | ✅ Không còn track của G1 |
| Trả lời đúng cùng đề dưới G2 | ✅ `201`, cơ hội mới, initial `correct` |
| Quan sát `grant_id=NULL` → dựng hồ sơ | ✅ Không vào hồ sơ |
| Quan sát `grant_id=NULL` → tranh chấp | ✅ `not_found` |
| DB 850 có attempt lịch sử → nâng cấp → gửi attempt cũ | ✅ `409 evidence_legacy`, không tạo `lrn_problem_versions` |
| Attempt mới hợp lệ cùng đề sau nâng cấp | ✅ `201`, `counts_toward_standard=true` |
| Xóa media khi phiên nguồn đã mất | ✅ `done`, còn 0 quan sát |
| Xóa `learning_profile` → đọc `detail` | ✅ `ok/wrong` đều thành NULL |
| Không có grant → ghi `correct`, `answer:17` → xóa hồ sơ | ❌ Báo `done`, cả hai giá trị vẫn còn |
| Quan sát NULL → trả lời mới cùng cơ hội | ❌ `500 internal` |
| Migration 870 có hai grant cùng đề, mất phiên nguồn | ❌ Xóa cả quan sát thuộc grant đang mở |

## 3. Phát hiện mới theo mức độ

### 🔴 P0 — R8-01. Migration 880 xóa nhầm bằng chứng hợp lệ

**Đã tái hiện độc lập trên SQLite.**

- `server/db/migrations/880_evidence_scope.sql:7–22,32–41`
- `server/learning/profile.ts:145–148`
- `server/learning/service.ts:359–365`

Migration chọn một `grant_id` duy nhất cho phiên bản đề bằng `LIMIT 1`. Một phiên bản đề lịch sử có thể chứa nhiều cơ hội thuộc các grant khác nhau.

| Dữ liệu trước migration | Kết quả sau migration |
|---|---|
| Hai quan sát G2 đang mở, mất phiên nguồn | Giữ đủ 2 |
| Một quan sát G1 đã đóng, một G2 đang mở, mất phiên nguồn | **Xóa cả 2** |
| Một G1, một G2, còn phiên nguồn | G2 xuất hiện trong `evidence_in_scope` nhưng không tìm thấy phiên bản đề tương ứng trong view |

View cơ hội không bắt buộc phiên bản đề cha thuộc cùng grant. Hồ sơ và truy vết vì vậy có thể không nhất quán.

S7:197 chỉ kiểm trường hợp mồ côi có grant NULL, chưa bao phủ dữ liệu hỗn hợp.

**Yêu cầu sửa:** Tách phiên bản đề theo grant trước khi dọn, bảo toàn quan hệ cha–con và kiểm thử migration với nhiều grant trên cùng đề.

### 🟠 P1 — R8-02. Không có grant vẫn lưu được kết quả, xóa xong vẫn còn

**Đã tái hiện qua API.**

- `app/api/media/study-sessions/[sessionId]/events/route.ts:14`
- `server/media/service.ts:325–334,370–372`
- `server/learning/purge.ts:20–22`
- `server/consent/service.ts:247`

`storedDetail()` chỉ loại hai chuỗi chính xác `ok` và `wrong`. API vẫn chấp nhận mã tùy ý phù hợp biểu thức kiểm tra.

| `detail` gửi khi tắt quyền | Sau ghi | Sau xóa hồ sơ |
|---|---|---|
| `wrong` | NULL | NULL |
| `correct` | `correct` | `correct` |
| `answer:17` | `answer:17` | `answer:17` |

Cả ba yêu cầu đều trả `201`. Job xóa báo `done`.

FE hiện tại sử dụng `ok/wrong`, nhưng máy chủ chưa bảo đảm bất biến dữ liệu.

**Yêu cầu sửa:** Giới hạn tập mã theo từng loại sự kiện, loại dữ liệu kết quả khi thiếu quyền và kiểm tra hậu điều kiện xóa tương ứng.

### 🟠 P1 — R8-03. Quan sát ngoài phạm vi gây lỗi 500 khi học tiếp

**Đã tái hiện độc lập.**

- `server/learning/service.ts:170–180,218–230`
- `server/db/migrations/400_learning.sql:91–96`

Ghi một lần sai, đặt `grant_id` của quan sát thành NULL, sau đó trả lời đúng cùng đề.

Quan sát cũ bị view lọc khỏi đường đọc nhưng vẫn chiếm khóa duy nhất `lrn_obs_one_current`. Hệ thống thử tạo quan sát mới và gặp lỗi `UNIQUE constraint failed`.

**Kết quả:** API trả `500 internal`.

Cần xử lý nhất quán bản ghi ngoài phạm vi trước khi tạo revision hoặc cơ hội mới.

### 🟠 P1 — R8-04. Sự kiện không tồn tại vẫn chiếm phiên bản đề

**Đã tái hiện qua API trên DB mới.**

- `server/learning/verify.ts:34–36,47–57,68–69`
- `server/learning/service.ts:154–168`

| Thao tác | Kết quả |
|---|---|
| Gửi `eventSeq=999` không tồn tại trong phiên hợp lệ | `201`, tạo quan sát hỗ trợ |
| Gửi attempt đúng thực sự cùng đề | `409 problem_mismatch` |

Đây là biến thể của R7-02. Nhánh dữ liệu lịch sử đã được sửa, nhưng nhánh sự kiện thiếu vẫn tạo bản ghi gây xung đột.

Chưa xác định lỗi này bắt đầu từ vòng nào.

### 🟠 P1 — R8-05. Cờ PIN chưa đủ để cách ly tab

**Đã kiểm tra hàm quyết định và đọc mã, chưa chạy trình duyệt.**

- `lib/tab-identity.ts:27–30,36–53`
- `lib/store.tsx:174–177,244–253,484–490,516–534`

| Tình huống | Kết quả |
|---|---|
| Tab mới, không cờ PIN, mở khu phụ huynh | ✅ `lock` |
| Mất danh tính tab, cờ PIN còn `1`, cookie phụ huynh gia đình khác | ❌ `adopt` |
| Danh tính phụ huynh trùng gia đình, không có cờ PIN | `adopt` |
| Giao máy cho trẻ | Không thấy xóa cờ PIN tại `handOver()` |
| Storage bị chặn | Có nguy cơ đăng nhập thành công nhưng bị khóa lại |

Cờ chỉ là giá trị `"1"` trong `sessionStorage`, có thể bị thay đổi và không gắn với gia đình hay phiên.

Đây là vấn đề cách ly giao diện khi đã tồn tại cookie phụ huynh hợp lệ. Chưa có bằng chứng rằng cờ này tự tạo quyền phụ huynh trên máy chủ.

### 🟡 P2 — R8-06. Migration có nguy cơ giữ khóa ghi lâu

- `server/db/migrations/880_evidence_scope.sql:7–22`
- `server/db/index.ts:21,58–78`

`EXPLAIN QUERY PLAN` xác nhận:

| Truy vấn | Kế hoạch SQLite |
|---|---|
| Gán grant cho cơ hội | `SCAN lrn_opportunities` |
| Tìm quan sát | `CORRELATED SCALAR SUBQUERY`, `SCAN ob` |
| Tìm attempt đầu | `SCAN a`, `USE TEMP B-TREE FOR ORDER BY` |
| Gán grant cho phiên bản đề | `SCAN lrn_problem_versions`, `SCAN op` |

Các truy vấn con có nguy cơ tăng chi phí gần bậc hai khi dữ liệu lớn. Migration chạy trong `BEGIN IMMEDIATE`, `busy_timeout` là 5 giây.

Chưa đo thời gian trên DB lớn hoặc xác nhận timeout thực tế.

### Các điểm đã rà soát thêm

| Hạng mục | Nhận xét |
|---|---|
| Đổi khóa `#retired` | Thực hiện tại `server/learning/service.ts:154–157`, trong giao dịch. Ca G1 → G2 đạt. Chưa thấy va chạm khóa trong ca đã chạy. |
| Truy vấn bỏ qua view | Có ngoại lệ idempotency, đổi khóa, loại phiên bản đề, dọn hết hạn tại `service.ts:144,154,319–340`, `verify.ts:71`. Chưa thấy đường đọc hồ sơ thông thường bỏ qua view. |
| Test kiểm truy vấn | S7:102 chỉ quét regex trong `server/learning`, cho phép `scope-exempt`. Không chứng minh toàn bộ hệ thống tuân thủ phạm vi. |
| Ghi thiếu grant | `service.ts:139–141` chặn ghi observation. `media/service.ts:360–372` không lưu bản chấm và hash khi thiếu quyền. Còn R8-02. |
| Xóa media | `server/media/purge.ts:17–28` xóa toàn bộ bằng chứng học tập của trẻ. Cần xác nhận phạm vi đối với nguồn độc lập theo `docs/18-learning-data.md:107`. |

## 4. Bảng nghiệm thu từng phiếu Người A

Đối chiếu `docs/23-chia-task.md`. Các phiếu ngoài phạm vi sửa lần này kế thừa bằng chứng vòng trước và kết quả hồi quy hiện tại.

| Phiếu | Vòng 8 | Nhận xét |
|---|---|---|
| B01f — Kiểm kê web | ✅ Đạt | Có biên bản |
| B01i — Vòng gia đình | ✅ Đạt | Logic đạt |
| B01j — Checklist, trạng thái Lạc | 🟡 Một phần | Thiếu thiết bị thật, Reader |
| B03b — Kiến trúc, dữ liệu | ✅ Đạt | Đủ tài liệu phạm vi |
| B03d — OpenAPI | 🟡 Một phần | Chưa xác nhận hết sai khác hợp đồng |
| B03g — Mock chung | ✅ Đạt | Fixture đạt |
| B04a — Dự án, DB | 🟡 Một phần | R8-01, R8-06 |
| B05a — Danh tính, phiên | 🟡 Một phần | Còn R8-05 |
| B05b — Màn hình vào ứng dụng | 🟡 Một phần | Thiếu E2E, storage |
| B06a — Dịch vụ task | ✅ Đạt | Trạng thái, version, retry |
| B07a — Vòng gia đình nối API | 🟡 Một phần | Cách ly nhiều tab |
| B08d — Kiểm quyền tại biên | ✅ Đạt | Kiểm quyền phiên, thu hồi giữa lượt |
| B09b — Checklist hỗ trợ | ✅ Đạt | Không tự xác nhận hoàn thành |
| B10i — Kho ảnh, phiên bản đề | ✅ Đạt | Hồi quy chức năng đạt |
| B10c — Nối hỏi bài | 🟡 Một phần | R8-04, thiếu Reader |
| B11a — Tóm tắt sự kiện | ✅ Đạt | Nguồn task và actor rõ ràng |
| B12a — Lọc ngữ cảnh | ✅ Đạt | Hồi quy cách ly đạt |
| **B13a — Thu hồi, xóa lan truyền** | **❌ Chưa** | **R8-01, R8-02** |
| B17b — Bằng chứng từng bước | 🟡 Một phần | R8-03, R8-04 |
| B17d — Hồ sơ từ lịch sử | 🟡 Một phần | R8-01 |
| B17f — Hiển thị tiến bộ | 🟡 Một phần | Hồ sơ đầu vào, cách ly tab |
| B16c — Seed/reset demo | ✅ Đạt | Kế thừa vòng trước |
| T05 — SB và X3 | ✅ Đạt | Hồi quy đạt |
| T07 — Dấu chân | ✅ Đạt | Phân biệt dừng và bỏ dở |
| T11 — Kiểm nhánh thử nghiệm | 🟡 Một phần | Thiếu thiết bị thật |

| Phạm vi | Đạt | Một phần | Chưa |
|---|---:|---:|---:|
| 22 phiếu chính | 11 | 10 | 1 |
| 3 phiếu thử nghiệm | 2 | 1 | 0 |
| **Tổng vòng 8** | **13** | **11** | **1** |
| Vòng 7 | 13 | 11 | 1 |

B17 được đánh giá về kỹ thuật. Phạm vi sản phẩm 0.3 vẫn là đề xuất chưa được phê duyệt.

### Riêng B13a theo B13-1

| Tiêu chí | Kết quả |
|---|---|
| Thu hồi chặn sử dụng attempt thuộc grant cũ | ✅ |
| Hồ sơ không tính G1 sau khi cấp G2 trên DB mới | ✅ |
| Chặn ghi bù attempt lịch sử trước 870 | ✅ |
| Audit, hủy job, retry | ✅ Theo bộ test |
| Xóa media khi mất phiên nguồn | ✅ |
| Xóa kết quả chấm `ok/wrong` | ✅ |
| Không lưu và không sót kết quả ngoài tập mã trên | ❌ R8-02 |
| Bảo toàn bằng chứng hợp lệ khi nâng cấp | ❌ R8-01 |
| Cache, summary, provider thực tế | ⚪ Chưa đủ bằng chứng |
| Backup restore không hồi sinh dữ liệu | ⚪ Chưa xác minh |

**B13a chưa đạt nghiệm thu B13-1.**

## 5. Kết luận cuối cùng

| Phạm vi sử dụng | Quyết định |
|---|---|
| Demo kỹ thuật một gia đình giả | 🟢 Có thể |
| Nhiều gia đình giả, trình duyệt tách biệt, chỉ giao việc và checklist | 🟡 Có điều kiện |
| Nhiều gia đình giả, đầy đủ chức năng trên DB mới | 🔴 Chưa |
| Nâng cấp DB có dữ liệu lịch sử | 🔴 Chưa |
| Nhiều gia đình dùng chung thiết bị | 🔴 Chưa |
| Trẻ thật hoặc production | 🔴 Chưa |

### Điều kiện tối thiểu để mở bản thử nội bộ đầy đủ

1. **P0:** Sửa migration 880 để bảo toàn bằng chứng hợp lệ thuộc nhiều grant.
2. **P1:** Giới hạn `detail` và bảo đảm hậu điều kiện xóa.
3. **P1:** Xử lý quan sát NULL, chặn sự kiện không tồn tại trước khi tạo phiên bản đề.
4. **P1:** Ràng buộc xác thực PIN với danh tính và phiên. Chạy browser E2E hai gia đình, hai trẻ, nhiều tab, F5, đổi cookie và mất storage.
5. Bổ sung test hồi quy R8, chạy lại trên cả DB mới và DB nâng cấp. Đo hiệu năng migration trước khi dùng dữ liệu lịch sử lớn.

**Phán quyết vòng 8: chưa mở bản thử nội bộ đầy đủ nhiều gia đình.** Bản sửa đã cải thiện đáng kể luồng cấp lại quyền thông thường. Điểm chặn lớn nhất hiện nay là nguy cơ mất bằng chứng hợp lệ khi nâng cấp và việc hệ thống vẫn có thể báo xóa thành công dù còn dữ liệu kết quả.
rg: docs/24*: The filename, directory name, or volume label syntax is incorrect. (os error 123)
web/server/learning\verify.ts
web/server/learning\service.ts
web/server/learning\purge.ts
web/server/learning\profile.ts
web/server/learning\grade.ts
web/server/learning\generation.ts
web/server/learning\fixtures.ts
---
name: companion-review
description: Review an AI Companion task against its product criteria and risk boundaries, with reproducible findings and no implementation edits unless fixes are requested.
---

Read task criteria via `python scripts/harness.py context --task TASK_ID`, then inspect its changes and evidence. Use `.harness/prompts/review.md` for reporting. Review is independent of claiming or completing implementation work.

Prioritize cross-family access, child/parent privilege separation, task completion provenance, revoked/deleted memory and unvalidated model outputs when relevant. Cite the trigger, affected file and user-visible consequence for each finding. Distinguish actual test results from untested reasoning.

For an enforced read-only native pass, use `python scripts/harness.py run --provider codex --task TASK_ID --mode review`; it emits a report and does not mark the task complete. A conversation review does not automatically imply a sandbox change, so avoid modifying files in that mode.

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command 'python scripts/harness.py context --task B13; Get-Content .harness/prompts/review.md -Encoding utf8; Get-Content docs/reports/danh-gia-codex-nguoi-a-vong8.md -Encoding utf8 | Select-Object -Skip 106 -First 62; Set-Location web; Get-Content server/db/migrations/880* ,lib/tab-identity.ts,package.json -Encoding utf8; node -v' in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 282ms:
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
# Review an increment

Read the task criteria, implementation diff, evidence and verification report. Review authorization boundaries, task state transitions, privacy, unsafe AI outputs, failure paths and regressions. Treat passing tests as evidence with limited coverage.

Return findings ordered by impact, with exact files, reproducible triggers and user-visible consequences. Identify missing tests only when they protect meaningful behavior. If nothing is found, say so and state what was and was not checked. Do not edit code unless the user asks for fixes.
**Kết quả:** API trả `500 internal`.

Cần xử lý nhất quán bản ghi ngoài phạm vi trước khi tạo revision hoặc cơ hội mới.

### 🟠 P1 — R8-04. Sự kiện không tồn tại vẫn chiếm phiên bản đề

**Đã tái hiện qua API trên DB mới.**

- `server/learning/verify.ts:34–36,47–57,68–69`
- `server/learning/service.ts:154–168`

| Thao tác | Kết quả |
|---|---|
| Gửi `eventSeq=999` không tồn tại trong phiên hợp lệ | `201`, tạo quan sát hỗ trợ |
| Gửi attempt đúng thực sự cùng đề | `409 problem_mismatch` |

Đây là biến thể của R7-02. Nhánh dữ liệu lịch sử đã được sửa, nhưng nhánh sự kiện thiếu vẫn tạo bản ghi gây xung đột.

Chưa xác định lỗi này bắt đầu từ vòng nào.

### 🟠 P1 — R8-05. Cờ PIN chưa đủ để cách ly tab

**Đã kiểm tra hàm quyết định và đọc mã, chưa chạy trình duyệt.**

- `lib/tab-identity.ts:27–30,36–53`
- `lib/store.tsx:174–177,244–253,484–490,516–534`

| Tình huống | Kết quả |
|---|---|
| Tab mới, không cờ PIN, mở khu phụ huynh | ✅ `lock` |
| Mất danh tính tab, cờ PIN còn `1`, cookie phụ huynh gia đình khác | ❌ `adopt` |
| Danh tính phụ huynh trùng gia đình, không có cờ PIN | `adopt` |
| Giao máy cho trẻ | Không thấy xóa cờ PIN tại `handOver()` |
| Storage bị chặn | Có nguy cơ đăng nhập thành công nhưng bị khóa lại |

Cờ chỉ là giá trị `"1"` trong `sessionStorage`, có thể bị thay đổi và không gắn với gia đình hay phiên.

Đây là vấn đề cách ly giao diện khi đã tồn tại cookie phụ huynh hợp lệ. Chưa có bằng chứng rằng cờ này tự tạo quyền phụ huynh trên máy chủ.

### 🟡 P2 — R8-06. Migration có nguy cơ giữ khóa ghi lâu

- `server/db/migrations/880_evidence_scope.sql:7–22`
- `server/db/index.ts:21,58–78`

`EXPLAIN QUERY PLAN` xác nhận:

| Truy vấn | Kế hoạch SQLite |
|---|---|
| Gán grant cho cơ hội | `SCAN lrn_opportunities` |
| Tìm quan sát | `CORRELATED SCALAR SUBQUERY`, `SCAN ob` |
| Tìm attempt đầu | `SCAN a`, `USE TEMP B-TREE FOR ORDER BY` |
| Gán grant cho phiên bản đề | `SCAN lrn_problem_versions`, `SCAN op` |

Các truy vấn con có nguy cơ tăng chi phí gần bậc hai khi dữ liệu lớn. Migration chạy trong `BEGIN IMMEDIATE`, `busy_timeout` là 5 giây.

Chưa đo thời gian trên DB lớn hoặc xác nhận timeout thực tế.

### Các điểm đã rà soát thêm

| Hạng mục | Nhận xét |
|---|---|
| Đổi khóa `#retired` | Thực hiện tại `server/learning/service.ts:154–157`, trong giao dịch. Ca G1 → G2 đạt. Chưa thấy va chạm khóa trong ca đã chạy. |
-- R7-01..R7-03: mọi ĐƯỜNG ĐỌC bằng chứng đi qua một phạm vi duy nhất (view evidence_in_scope*): grant đang mở của trẻ VÀ thế hệ hiện hành.
-- Phiên bản đề và cơ hội học gắn grant lúc tạo: thu hồi rồi cấp lại sinh cơ hội mới, không dùng lại id cũ.
-- R8-06: khóa ngoại con thiếu chỉ mục khiến mỗi lần xóa một lần thử/quan sát quét toàn bảng con (đo được: gần bậc hai, 20 000 quan sát mất ~50 giây).
-- Chỉ mục này cũng là bắt buộc cho xóa dữ liệu (purge) lúc chạy thật.
CREATE INDEX IF NOT EXISTS lrn_obs_initial_att ON lrn_observations(family_id, child_id, initial_attempt_id);
CREATE INDEX IF NOT EXISTS lrn_obs_post_att ON lrn_observations(family_id, child_id, post_attempt_id);
CREATE INDEX IF NOT EXISTS lrn_disputes_obs ON lrn_disputes(family_id, child_id, observation_id);
CREATE INDEX IF NOT EXISTS lrn_sources_obs ON lrn_snapshot_sources(family_id, child_id, observation_id);
ALTER TABLE lrn_problem_versions ADD COLUMN grant_id TEXT;
ALTER TABLE lrn_opportunities ADD COLUMN grant_id TEXT;

-- Điền grant cho cơ hội: từ quan sát hiện hành (nếu có), nếu không thì từ lần thử đầu có grant. Không có bằng chứng grant thì giữ NULL (ngoài phạm vi).
-- R8-06: dựng bảng tạm có khóa chính một lần quét rồi UPDATE ... FROM (tra khóa chính), thay cho truy vấn con tương quan quét lại bảng cho từng dòng.
CREATE TEMP TABLE _og (oid TEXT PRIMARY KEY, gid TEXT NOT NULL) WITHOUT ROWID;
INSERT INTO _og (oid, gid) SELECT opportunity_id, grant_id FROM lrn_observations WHERE is_current = 1 AND grant_id IS NOT NULL
  ON CONFLICT(oid) DO NOTHING;
INSERT INTO _og (oid, gid) SELECT opportunity_id, grant_id FROM (
    SELECT opportunity_id, grant_id, ROW_NUMBER() OVER (PARTITION BY opportunity_id ORDER BY attempt_no) AS rn FROM lrn_attempts WHERE grant_id IS NOT NULL
  ) WHERE rn = 1
  ON CONFLICT(oid) DO NOTHING;
UPDATE lrn_opportunities SET grant_id = _og.gid FROM _og WHERE _og.oid = lrn_opportunities.id;
DROP TABLE _og;

-- R8-01: một phiên bản đề lịch sử có thể chứa cơ hội của NHIỀU grant. Tách theo grant: mỗi (phiên bản đề, grant) có một dòng riêng.
-- Dòng gốc giữ cho grant đang mở (nếu có, nếu không thì grant nhỏ nhất); các grant còn lại nhận bản sao đã "nghỉ hưu" (problem_version_id gắn #retired:<id>,
-- cùng quy ước với recordObservation) và cơ hội của grant đó được chuyển sang bản sao, nên quan hệ cha-con luôn cùng grant.
CREATE TEMP TABLE _pvg (pv_id TEXT NOT NULL, grant_id TEXT NOT NULL, keep INTEGER NOT NULL DEFAULT 0, new_id TEXT, PRIMARY KEY (pv_id, grant_id)) WITHOUT ROWID;
INSERT INTO _pvg (pv_id, grant_id) SELECT DISTINCT pv_id, grant_id FROM lrn_opportunities WHERE grant_id IS NOT NULL;
UPDATE _pvg SET keep = 1 WHERE (pv_id, grant_id) IN (
  SELECT pv_id, grant_id FROM (
    SELECT x.pv_id, x.grant_id, ROW_NUMBER() OVER (PARTITION BY x.pv_id ORDER BY (g.closed_at IS NULL) DESC, x.grant_id) AS rn
    FROM _pvg x LEFT JOIN learning_grants g ON g.id = x.grant_id
  ) WHERE rn = 1);
UPDATE _pvg SET new_id = lower(hex(randomblob(16))) WHERE keep = 0;
INSERT INTO lrn_problem_versions (id, family_id, child_id, problem_version_id, session_id, source, item_key, variant_group, status, reason_code, created_at, expires_at, grant_id)
  SELECT x.new_id, pv.family_id, pv.child_id, pv.problem_version_id || '#retired:' || x.new_id, pv.session_id, pv.source, pv.item_key, pv.variant_group, pv.status, pv.reason_code, pv.created_at, pv.expires_at, x.grant_id
  FROM _pvg x JOIN lrn_problem_versions pv ON pv.id = x.pv_id WHERE x.keep = 0;
UPDATE lrn_opportunities SET pv_id = _pvg.new_id FROM _pvg WHERE _pvg.keep = 0 AND _pvg.pv_id = lrn_opportunities.pv_id AND _pvg.grant_id = lrn_opportunities.grant_id;
UPDATE lrn_problem_versions SET grant_id = _pvg.grant_id FROM _pvg WHERE _pvg.keep = 1 AND _pvg.pv_id = lrn_problem_versions.id;
DROP TABLE _pvg;

-- R7-03: dữ liệu dẫn xuất mồ côi (phiên nguồn đã mất VÀ không thuộc grant đang mở) bị xóa. Bằng chứng hợp lệ của grant mở được giữ.
-- Dọn theo CƠ HỘI (sau khi đã tách theo grant): cơ hội mà phiên nguồn đã mất VÀ grant của nó không phải grant đang mở (hoặc NULL).
CREATE TEMP TABLE _orphan_opp (id TEXT PRIMARY KEY) WITHOUT ROWID;
INSERT INTO _orphan_opp (id) SELECT op.id FROM lrn_opportunities op JOIN lrn_problem_versions pv ON pv.id = op.pv_id
  WHERE NOT EXISTS (SELECT 1 FROM study_sessions ss WHERE ss.id = pv.session_id)
    AND NOT EXISTS (SELECT 1 FROM learning_grants g WHERE g.id = op.grant_id AND g.closed_at IS NULL);
CREATE TEMP TABLE _orphan_obs (id TEXT PRIMARY KEY) WITHOUT ROWID;
INSERT INTO _orphan_obs (id) SELECT ob.id FROM lrn_observations ob WHERE ob.opportunity_id IN (SELECT id FROM _orphan_opp);
DELETE FROM lrn_snapshot_sources WHERE observation_id IN (SELECT id FROM _orphan_obs);
DELETE FROM lrn_disputes WHERE observation_id IN (SELECT id FROM _orphan_obs);
DELETE FROM lrn_observations WHERE id IN (SELECT id FROM _orphan_obs);
DELETE FROM lrn_attempts WHERE opportunity_id IN (SELECT id FROM _orphan_opp);
DELETE FROM lrn_opportunities WHERE id IN (SELECT id FROM _orphan_opp);
DELETE FROM lrn_problem_versions WHERE NOT EXISTS (SELECT 1 FROM study_sessions ss WHERE ss.id = lrn_problem_versions.session_id)
  AND NOT EXISTS (SELECT 1 FROM learning_grants g WHERE g.id = lrn_problem_versions.grant_id AND g.closed_at IS NULL);
DROP TABLE _orphan_obs;
DROP TABLE _orphan_opp;
-- Ảnh chụp hồ sơ là dẫn xuất tổng hợp: bỏ để dựng lại từ phạm vi mới.
DELETE FROM lrn_snapshot_sources;
DELETE FROM lrn_snapshots;

-- Phạm vi bằng chứng: grant đang mở, cùng trẻ, thế hệ của quan sát = thế hệ của grant = thế hệ hiện hành, và cơ hội cùng grant.
CREATE VIEW evidence_in_scope_grants AS
  SELECT g.id AS grant_id, g.child_id, g.generation FROM learning_grants g
  WHERE g.closed_at IS NULL AND g.generation = COALESCE((SELECT e.generation FROM evidence_generations e WHERE e.child_id = g.child_id), 0);
CREATE VIEW evidence_in_scope_problem_versions AS
  SELECT pv.* FROM lrn_problem_versions pv JOIN evidence_in_scope_grants g ON g.grant_id = pv.grant_id AND g.child_id = pv.child_id;
CREATE VIEW evidence_in_scope_opportunities AS
  SELECT op.*, op.rowid AS seq FROM lrn_opportunities op JOIN evidence_in_scope_grants g ON g.grant_id = op.grant_id AND g.child_id = op.child_id
  JOIN evidence_in_scope_problem_versions pv ON pv.id = op.pv_id AND pv.child_id = op.child_id AND pv.grant_id = op.grant_id; -- R8-01: phiên bản đề cha phải cùng grant
CREATE VIEW evidence_in_scope_attempts AS
  SELECT a.* FROM lrn_attempts a JOIN evidence_in_scope_opportunities op ON op.id = a.opportunity_id AND op.grant_id = a.grant_id
  JOIN evidence_in_scope_grants g ON g.grant_id = a.grant_id AND g.generation = a.generation;
CREATE VIEW evidence_in_scope AS
  SELECT ob.*, ob.rowid AS seq FROM lrn_observations ob JOIN evidence_in_scope_opportunities op ON op.id = ob.opportunity_id AND op.grant_id = ob.grant_id
  JOIN evidence_in_scope_grants g ON g.grant_id = ob.grant_id AND g.generation = ob.generation;
CREATE VIEW evidence_in_scope_disputes AS
  SELECT d.* FROM lrn_disputes d JOIN evidence_in_scope ob ON ob.id = d.observation_id;
// R5-03: danh tính của TAB (sessionStorage, không phải localStorage) để trạng thái "Phiên đã thay đổi" sống sót qua F5 / mở URL trực tiếp.
// Cookie là chung cho mọi tab; tab chỉ được nhận danh tính do chính nó đã xác thực. Cookie khác danh tính đã lưu => khóa và đòi nhập lại PIN.
export const TAB_KEY = "lac-tab-identity";

export type TabIdentity = { role: "parent" | "child"; familyId: string; childId: string; epoch: number };
type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">;
const store = (s?: StorageLike): StorageLike | null => { if (s) return s; try { return typeof window === "undefined" ? null : window.sessionStorage; } catch { return null; } };

export function readTabIdentity(s?: StorageLike): TabIdentity | null {
  try {
    const raw = store(s)?.getItem(TAB_KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as Partial<TabIdentity>;
    if ((v.role !== "parent" && v.role !== "child") || typeof v.familyId !== "string" || !v.familyId || typeof v.epoch !== "number") return null;
    if (v.role === "child" && (typeof v.childId !== "string" || !v.childId)) return null;
    return { role: v.role, familyId: v.familyId, childId: v.role === "child" ? (v.childId as string) : "", epoch: v.epoch };
  } catch { return null; }
}
export function writeTabIdentity(id: TabIdentity, s?: StorageLike): void { try { store(s)?.setItem(TAB_KEY, JSON.stringify(id)); } catch { /* không có storage */ } }
export function clearTabIdentity(s?: StorageLike): void { try { store(s)?.removeItem(TAB_KEY); } catch { /* không có storage */ } }

/**
 * Cookie hiện tại (từ /api/auth/me) có còn là danh tính tab đã xác thực?
 * Khác vai trò, gia đình hoặc trẻ => không khớp. Chỉ `epoch` (hạn phiên) khác trong cùng vai trò, gia đình, trẻ là cùng một người đăng nhập lại
 * nên được nhận (không nâng quyền); epoch mới được ghi lại.
 */
export function tabMatches(stored: TabIdentity | null, me: { role: string; familyId: string; childId?: string | null }): boolean {
  if (!stored) return true; // tab chưa từng có danh tính: được nhận danh tính từ cookie
  if (stored.role !== me.role || stored.familyId !== me.familyId) return false;
  return stored.role === "parent" || stored.childId === (me.childId ?? "");
}

/** Đường dẫn thuộc khu ba mẹ (cổng PIN/đăng nhập nằm trong đây). */
export const isParentPath = (path: string): boolean => path === "/phu-huynh" || path.startsWith("/phu-huynh/");

// R7-05/R8-05: cờ "tab này đã nhập PIN" (sessionStorage của TAB, không phải localStorage). Chỉ đặt sau khi đăng nhập/đăng ký PIN thành công trong chính tab này.
// R8-05: cờ GẮN VỚI DANH TÍNH: { familyId, epoch = hạn phiên ba mẹ lúc xác thực }. Giá trị "1" trần (cũ), gia đình khác hoặc cookie khác (hạn phiên khác) đều không khớp => lock.
export const PIN_KEY = "lac-tab-pin";
export type PinFlag = { familyId: string; epoch: number };
const readPinFlag = (s?: StorageLike): PinFlag | null => {
  try {
    const raw = store(s)?.getItem(PIN_KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as Partial<PinFlag>;
    return typeof v.familyId === "string" && v.familyId && typeof v.epoch === "number" ? { familyId: v.familyId, epoch: v.epoch } : null;
  } catch { return null; }
};
/** Trả false khi không ghi được (storage bị chặn/đầy): bên gọi phải báo rõ cho người dùng thay vì để tab bị khóa lại một cách khó hiểu. */
export function markPinVerified(id: PinFlag, s?: StorageLike): boolean {
  try { store(s)?.setItem(PIN_KEY, JSON.stringify(id)); } catch { return false; }
  return hasPinVerified({ familyId: id.familyId, expiresAt: id.epoch }, s);
}
/** Cờ có tồn tại VÀ khớp đúng danh tính cookie hiện tại (gia đình và hạn phiên). */
export function hasPinVerified(me: { familyId: string; expiresAt: number }, s?: StorageLike): boolean {
  const f = readPinFlag(s);
  return !!f && f.familyId === me.familyId && f.epoch === me.expiresAt;
}
/** Cùng ba mẹ gia hạn/đăng nhập lại ngay trong tab này: cờ đã có cho gia đình đó thì cập nhật hạn phiên. */
export function refreshPinEpoch(familyId: string, epoch: number, s?: StorageLike): void {
  const f = readPinFlag(s);
  if (f && f.familyId === familyId && f.epoch !== epoch) markPinVerified({ familyId, epoch }, s);
}
export function clearPinVerified(s?: StorageLike): void { try { store(s)?.removeItem(PIN_KEY); } catch { /* không có storage */ } }
/** sessionStorage dùng được (không bị chặn)? Dùng để chọn thông báo đúng khi tab bị khóa lại sau F5. */
export function storageUsable(s?: StorageLike): boolean {
  try { const st = store(s); if (!st) return false; st.setItem("lac-probe", "1"); const ok = st.getItem("lac-probe") === "1"; st.removeItem("lac-probe"); return ok; } catch { return false; }
}

/**
 * R6-06/R7-05: tab được nhận cookie hiện tại hay phải khóa (đòi nhập lại PIN)?
 * - Tab đã có danh tính: chỉ nhận cùng vai trò/gia đình/trẻ (epoch/hạn phiên khác trong cùng chủ thể = cùng người đăng nhập lại, không khóa).
 *   Ngoại lệ nhất quán với resync: trẻ -> trẻ khác CÙNG gia đình (ba mẹ giao máy cho con khác) được nhận, cả khi F5 lẫn khi đổi giữa chừng.
 * - Tab mới hoặc danh tính lưu bị mất: KHÔNG tự nhận cookie ba mẹ ở BẤT KỲ đường dẫn nào (kể cả mở thẳng /phu-huynh/...) nếu tab chưa từng nhập PIN
 *   trong phiên tab này (`pinVerified`). Cookie là chung cho mọi tab nên không chứng minh được người đang cầm tab là ba mẹ.
 */
export function adoptCookie(stored: TabIdentity | null, me: { role: string; familyId: string; childId?: string | null }, path: string, pinVerified = false): "adopt" | "lock" {
  if (stored && stored.role === "child" && me.role === "child" && stored.familyId === me.familyId) return "adopt";
  if (!tabMatches(stored, me)) return "lock";
  if (!stored && me.role === "parent" && (!pinVerified || !isParentPath(path))) return "lock"; // R6-06: ở khu của con, cờ PIN không đủ để mất danh tính rồi tự thành ba mẹ
  return "adopt";
}

/** Cùng một chủ thể (vai trò, gia đình, trẻ), có thể khác hạn phiên: đăng nhập lại cùng người, không phải đổi người. */
export function sameSubject(a: { role: string; familyId: string; childId?: string | null }, me: { role: string; familyId: string; childId?: string | null }): boolean {
  if (a.role !== me.role || a.familyId !== me.familyId) return false;
  return a.role === "parent" || (a.childId ?? "") === (me.childId ?? "");
}
{
  "name": "lac-web",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "typecheck": "tsc --noEmit",
    "test": "node --test \"tests/**/*.test.ts\"",
    "db:gen": "node scripts/gen-migrations.ts",
    "db:migrate": "node scripts/migrate.ts",
    "seed:demo": "node scripts/seed-demo.ts"
  },
  "dependencies": {
    "next": "^16.5.3",
    "react": "^19.3.1",
    "react-dom": "^19.3.1"
  },
  "devDependencies": {
    "@types/node": "^26.6.12",
    "@types/react": "^19.3.4",
    "@types/react-dom": "^19.3.0",
    "typescript": "^5.9.3"
  }
}
v24.16.0

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "Set-Location web; Get-Content server/db/migrations/880* -Encoding utf8 | Select-Object -Skip 26; rg -n 'test\\(|880|R8-' tests/server-round8.test.ts server/learning server/media/service.ts lib/store.tsx; rg -n 'writeFile|mkdtemp|mkdir|rmSync|unlink|openDb\\(' tests; Get-Content server/db/index.ts -Encoding utf8" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 103ms:
CREATE TEMP TABLE _pvg (pv_id TEXT NOT NULL, grant_id TEXT NOT NULL, keep INTEGER NOT NULL DEFAULT 0, new_id TEXT, PRIMARY KEY (pv_id, grant_id)) WITHOUT ROWID;
INSERT INTO _pvg (pv_id, grant_id) SELECT DISTINCT pv_id, grant_id FROM lrn_opportunities WHERE grant_id IS NOT NULL;
UPDATE _pvg SET keep = 1 WHERE (pv_id, grant_id) IN (
  SELECT pv_id, grant_id FROM (
    SELECT x.pv_id, x.grant_id, ROW_NUMBER() OVER (PARTITION BY x.pv_id ORDER BY (g.closed_at IS NULL) DESC, x.grant_id) AS rn
    FROM _pvg x LEFT JOIN learning_grants g ON g.id = x.grant_id
  ) WHERE rn = 1);
UPDATE _pvg SET new_id = lower(hex(randomblob(16))) WHERE keep = 0;
INSERT INTO lrn_problem_versions (id, family_id, child_id, problem_version_id, session_id, source, item_key, variant_group, status, reason_code, created_at, expires_at, grant_id)
  SELECT x.new_id, pv.family_id, pv.child_id, pv.problem_version_id || '#retired:' || x.new_id, pv.session_id, pv.source, pv.item_key, pv.variant_group, pv.status, pv.reason_code, pv.created_at, pv.expires_at, x.grant_id
  FROM _pvg x JOIN lrn_problem_versions pv ON pv.id = x.pv_id WHERE x.keep = 0;
UPDATE lrn_opportunities SET pv_id = _pvg.new_id FROM _pvg WHERE _pvg.keep = 0 AND _pvg.pv_id = lrn_opportunities.pv_id AND _pvg.grant_id = lrn_opportunities.grant_id;
UPDATE lrn_problem_versions SET grant_id = _pvg.grant_id FROM _pvg WHERE _pvg.keep = 1 AND _pvg.pv_id = lrn_problem_versions.id;
DROP TABLE _pvg;

-- R7-03: dữ liệu dẫn xuất mồ côi (phiên nguồn đã mất VÀ không thuộc grant đang mở) bị xóa. Bằng chứng hợp lệ của grant mở được giữ.
-- Dọn theo CƠ HỘI (sau khi đã tách theo grant): cơ hội mà phiên nguồn đã mất VÀ grant của nó không phải grant đang mở (hoặc NULL).
CREATE TEMP TABLE _orphan_opp (id TEXT PRIMARY KEY) WITHOUT ROWID;
INSERT INTO _orphan_opp (id) SELECT op.id FROM lrn_opportunities op JOIN lrn_problem_versions pv ON pv.id = op.pv_id
  WHERE NOT EXISTS (SELECT 1 FROM study_sessions ss WHERE ss.id = pv.session_id)
    AND NOT EXISTS (SELECT 1 FROM learning_grants g WHERE g.id = op.grant_id AND g.closed_at IS NULL);
CREATE TEMP TABLE _orphan_obs (id TEXT PRIMARY KEY) WITHOUT ROWID;
INSERT INTO _orphan_obs (id) SELECT ob.id FROM lrn_observations ob WHERE ob.opportunity_id IN (SELECT id FROM _orphan_opp);
DELETE FROM lrn_snapshot_sources WHERE observation_id IN (SELECT id FROM _orphan_obs);
DELETE FROM lrn_disputes WHERE observation_id IN (SELECT id FROM _orphan_obs);
DELETE FROM lrn_observations WHERE id IN (SELECT id FROM _orphan_obs);
DELETE FROM lrn_attempts WHERE opportunity_id IN (SELECT id FROM _orphan_opp);
DELETE FROM lrn_opportunities WHERE id IN (SELECT id FROM _orphan_opp);
DELETE FROM lrn_problem_versions WHERE NOT EXISTS (SELECT 1 FROM study_sessions ss WHERE ss.id = lrn_problem_versions.session_id)
  AND NOT EXISTS (SELECT 1 FROM learning_grants g WHERE g.id = lrn_problem_versions.grant_id AND g.closed_at IS NULL);
DROP TABLE _orphan_obs;
DROP TABLE _orphan_opp;
-- Ảnh chụp hồ sơ là dẫn xuất tổng hợp: bỏ để dựng lại từ phạm vi mới.
DELETE FROM lrn_snapshot_sources;
DELETE FROM lrn_snapshots;

-- Phạm vi bằng chứng: grant đang mở, cùng trẻ, thế hệ của quan sát = thế hệ của grant = thế hệ hiện hành, và cơ hội cùng grant.
CREATE VIEW evidence_in_scope_grants AS
  SELECT g.id AS grant_id, g.child_id, g.generation FROM learning_grants g
  WHERE g.closed_at IS NULL AND g.generation = COALESCE((SELECT e.generation FROM evidence_generations e WHERE e.child_id = g.child_id), 0);
CREATE VIEW evidence_in_scope_problem_versions AS
  SELECT pv.* FROM lrn_problem_versions pv JOIN evidence_in_scope_grants g ON g.grant_id = pv.grant_id AND g.child_id = pv.child_id;
CREATE VIEW evidence_in_scope_opportunities AS
  SELECT op.*, op.rowid AS seq FROM lrn_opportunities op JOIN evidence_in_scope_grants g ON g.grant_id = op.grant_id AND g.child_id = op.child_id
  JOIN evidence_in_scope_problem_versions pv ON pv.id = op.pv_id AND pv.child_id = op.child_id AND pv.grant_id = op.grant_id; -- R8-01: phiên bản đề cha phải cùng grant
CREATE VIEW evidence_in_scope_attempts AS
  SELECT a.* FROM lrn_attempts a JOIN evidence_in_scope_opportunities op ON op.id = a.opportunity_id AND op.grant_id = a.grant_id
  JOIN evidence_in_scope_grants g ON g.grant_id = a.grant_id AND g.generation = a.generation;
CREATE VIEW evidence_in_scope AS
  SELECT ob.*, ob.rowid AS seq FROM lrn_observations ob JOIN evidence_in_scope_opportunities op ON op.id = ob.opportunity_id AND op.grant_id = ob.grant_id
  JOIN evidence_in_scope_grants g ON g.grant_id = ob.grant_id AND g.generation = ob.generation;
CREATE VIEW evidence_in_scope_disputes AS
  SELECT d.* FROM lrn_disputes d JOIN evidence_in_scope ob ON ob.id = d.observation_id;
lib/store.tsx:43:/** R8-05: sessionStorage có thể bị chặn (ném SecurityError khi chỉ truy cập): mọi đọc/ghi phụ đi qua đây để không làm hỏng đăng nhập. */
lib/store.tsx:77:  | { status: "changed"; was: "child" | "parent"; /** tab mới/mất danh tính lưu: chưa từng nhập PIN trong tab này (R7-05) */ fresh?: boolean; /** sessionStorage bị chặn: tab không giữ được đăng nhập qua tải lại (R8-05) */ storage?: boolean }
lib/store.tsx:168:  const fetches = useRef(new Latest());
lib/store.tsx:169:  const ident = useRef(new Latest());
lib/store.tsx:171:  const acct = useRef(new Latest());
lib/store.tsx:172:  /** R8-05: vừa nhập PIN thành công trong tab này (chỉ trong bộ nhớ, dùng một lần ở loadAll kế tiếp). */
lib/store.tsx:251:      // R8-05: cờ PIN phải khớp đúng gia đình + hạn phiên của cookie hiện tại. Vừa đăng nhập bằng PIN trong chính tab này (pinLogin, trong bộ nhớ) thì khỏi phụ thuộc storage.
lib/store.tsx:542:          clearPinVerified(); // R8-05: giao máy cho trẻ: tab này không còn được coi là "ba mẹ đã nhập PIN"
server/media/service.ts:289:  if (!/^[a-z_]{1,32}$/.test(o.kind)) throw errors.unprocessable("validation_failed", "kind không hợp lệ");
server/media/service.ts:326: * R8-02: tập `detail` cố định theo từng loại sự kiện (mã ngắn, không phải văn bản tự do). Mã ngoài tập bị từ chối 422 để máy chủ không bao giờ
server/media/service.ts:344:  if (o.detail !== undefined && o.detail !== null && (typeof o.detail !== "string" || !/^[\w.:-]{1,64}$/.test(o.detail))) throw errors.unprocessable("validation_failed", "detail chỉ là mã ngắn");
tests/server-round8.test.ts:1:// Vòng 8 (máy chủ): R8-01..R8-04. Dữ liệu giả.
tests/server-round8.test.ts:52:// ---------------------------------------------------------------- R8-01
tests/server-round8.test.ts:76:test("R8-01: một phiên bản đề có cơ hội của G1 (đóng) và G2 (mở), MẤT phiên nguồn: giữ bằng chứng G2, chỉ xóa G1", () => {
tests/server-round8.test.ts:87:test("R8-01: cùng dữ liệu nhưng CÒN phiên nguồn: G2 vào phạm vi cùng phiên bản đề cùng grant; cơ hội G1 chuyển sang bản sao nghỉ hưu", () => {
tests/server-round8.test.ts:103:test("R8-01: view cơ hội bắt buộc phiên bản đề cha cùng grant (dữ liệu lệch bị loại khỏi phạm vi)", () => {
tests/server-round8.test.ts:112:test("R8-01: không grant nào mở: không còn bằng chứng nào trong phạm vi nhưng vẫn không mất dòng khi còn phiên nguồn; mỗi grant một phiên bản đề", () => {
tests/server-round8.test.ts:120:// ---------------------------------------------------------------- R8-02
tests/server-round8.test.ts:121:test("R8-02: detail ngoài tập mã của từng loại sự kiện bị 422 (có grant)", async () => {
tests/server-round8.test.ts:130:test("R8-02: không có grant: không lưu BẤT KỲ mã kết quả nào; mã lạ vẫn 422; xóa hồ sơ kiểm hậu điều kiện cho mọi giá trị còn lại", async () => {
tests/server-round8.test.ts:140:test("R8-02: xóa learning_profile đặt NULL mọi detail của attempt (kể cả mã lạ cũ) và hậu điều kiện không cho báo done khi còn sót", async () => {
tests/server-round8.test.ts:155:// ---------------------------------------------------------------- R8-03
tests/server-round8.test.ts:156:test("R8-03: quan sát ngoài phạm vi (grant NULL) chiếm khóa duy nhất: học tiếp KHÔNG 500, bằng chứng mới vào hồ sơ", async () => {
tests/server-round8.test.ts:169:test("R8-03: lần thử và cơ hội ngoài phạm vi (grant NULL) cũng không gây 500", async () => {
tests/server-round8.test.ts:179:// ---------------------------------------------------------------- R8-04
tests/server-round8.test.ts:180:test("R8-04: eventSeq không tồn tại bị 404 TRƯỚC khi tạo bản ghi; attempt đúng thật sau đó vẫn 201 và vào mẫu chuẩn", async () => {
tests/server-round8.test.ts:191:test("R8-04: eventSeq trỏ tới sự kiện không phải attempt: 409 event_mismatch, không tạo bản ghi", async () => {
tests/server-round8.test.ts:200:// ---------------------------------------------------------------- R8-06
tests/server-round8.test.ts:201:test("R8-06: khóa ngoại con của quan sát/tranh chấp/nguồn ảnh chụp có chỉ mục (xóa lần thử không quét toàn bảng); migration không còn truy vấn con tương quan", () => {
tests/server-round8.test.ts:207:  const sql = loadMigrations().find((m) => m.version === 880)!.sql;
tests/server-round8.test.ts:211:test("R8-06: nâng cấp 880 trên DB giả 6000 cơ hội xong trong thời gian hợp lý (đo thật 50 000 quan sát: xem báo cáo)", () => {
tests/server-round8.test.ts:226:  assert.ok(ms < 5000, `migration 880 mất ${Math.round(ms)}ms trên ${N} quan sát`);
server/learning\grade.ts:14:  const ok = step === "plan" ? OP_ALIAS[a] === item.op : /^\d{1,6}$/.test(a) && Number(a) === item.result;
server/learning\verify.ts:48:  // R8-04: eventSeq nêu ra mà không tồn tại trong phiên: từ chối NGAY, trước mọi nhánh có thể tạo bản ghi phiên bản đề/hồ sơ.
server/learning\verify.ts:70:  // R8-04: sự kiện có thật nhưng không phải lần thử của đúng phiên bản đề: 409, không tạo bản ghi.
server/learning\purge.ts:20:    // R7-04/R8-02: kết quả của lần thử còn nằm trong detail của sự kiện attempt: đặt NULL MỌI giá trị (không chỉ ok/wrong), giữ sự kiện cho hướng dẫn.
server/learning\service.ts:59:  if (typeof v !== "string" || !ID_RE.test(v)) throw errors.badRequest("invalid_field", `Giá trị không hợp lệ: ${name}`);
server/learning\service.ts:155:    // R8-03: phiên bản đề của grant hiện hành nhưng còn cơ hội/quan sát/lần thử NGOÀI phạm vi (grant NULL/đã đóng, dữ liệu lệch) cũng bị "nghỉ hưu":
server/learning\service.ts:191:      if (e instanceof Error && /UNIQUE/i.test(e.message)) throw errors.conflict("duplicate_event", "Sự kiện bị trùng");
tests\auth.test.ts:201:  const m = openDb(":memory:");
tests\auth.test.ts:211:  const d = openDb(":memory:");
tests\server-round2.test.ts:5:import { existsSync, mkdirSync, readdirSync, rmSync } from "node:fs";
tests\server-round2.test.ts:28:  const old = openDb(":memory:");
tests\server-round2.test.ts:234:  mkdirSync(dir, { recursive: true });
tests\server-round2.test.ts:236:  const a = openDb(path), b = openDb(path);
tests\server-round2.test.ts:254:  mkdirSync(join(MEDIA_DIR, bad)); // unlink trên thư mục => lỗi khác ENOENT
tests\server-round2.test.ts:266:  try { assert.doesNotThrow(() => { out = maint.runMaintenance(db); }); } finally { rmSync(join(MEDIA_DIR, bad), { recursive: true, force: true }); }
tests\media.test.ts:179:  fsSync.writeFileSync(`${MEDIA_DIR}/00000000-0000-4000-8000-000000000000`, "x");
tests\helpers-a.ts:2:import { mkdtempSync } from "node:fs";
tests\helpers-a.ts:8:process.env.LAC_MEDIA_DIR = mkdtempSync(join(tmpdir(), "lac-media-"));
tests\hardening.test.ts:5:import { existsSync, readdirSync, utimesSync, writeFileSync } from "node:fs";
tests\hardening.test.ts:168:  writeFileSync(join(MEDIA_DIR, fresh), "x");
tests\hardening.test.ts:169:  writeFileSync(join(MEDIA_DIR, old), "x");
tests\server-round3.test.ts:16:  const old = openDb(":memory:");
tests\server-round4.test.ts:139:  const old = openDb(":memory:");
tests\server-round5.test.ts:140:  const old = openDb(":memory:");
tests\server-round6.test.ts:165:  const old = openDb(":memory:");
tests\server-round8.test.ts:55:  const old = openDb(":memory:");
tests\server-round8.test.ts:212:  const old = openDb(":memory:");
tests\server-round7.test.ts:139:  const old = openDb(":memory:");
tests\server-round7.test.ts:198:  const old = openDb(":memory:");
import { DatabaseSync } from "node:sqlite";
import { existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { now } from "../clock.ts";
import { MIGRATIONS, type MigrationFile } from "./migrations.generated.ts";

export type Db = DatabaseSync;
type Param = string | number | bigint | null;

export function resolveDbPath(): string {
  const env = process.env.LAC_DB?.trim();
  if (env) return env;
  const cwd = process.cwd();
  const base = !existsSync(/* turbopackIgnore: true */ join(cwd, "package.json")) && existsSync(/* turbopackIgnore: true */ join(cwd, "web", "package.json")) ? join(cwd, "web") : cwd;
  return join(base, ".data", "lac.sqlite");
}

export function openDb(path: string = resolveDbPath()): Db {
  if (path !== ":memory:") mkdirSync(/* turbopackIgnore: true */ dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  db.exec("PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;");
  if (path !== ":memory:") db.exec("PRAGMA journal_mode = WAL;");
  return db;
}

const g = globalThis as unknown as { __lacDb?: { path: string; db: Db } };

/** Kết nối dùng chung của tiến trình; tự migrate lần đầu. */
export function getDb(): Db {
  const path = resolveDbPath();
  if (g.__lacDb && g.__lacDb.path === path) return g.__lacDb.db;
  const db = openDb(path);
  migrate(db);
  g.__lacDb = { path, db };
  return db;
}

export function closeDb(): void {
  g.__lacDb?.db.close();
  g.__lacDb = undefined;
}

export type { MigrationFile };

/** Migration đã gom tĩnh (migrations.generated.ts); kiểm trùng số. */
export function loadMigrations(): MigrationFile[] {
  const out = [...MIGRATIONS].sort((a, b) => a.version - b.version);
  for (let i = 1; i < out.length; i++) {
    if (out[i].version === out[i - 1].version) throw new Error(`Trùng số migration ${out[i].version}`);
  }
  return out;
}

/** Áp dụng migration chưa chạy theo thứ tự số. Migration đã áp dụng không được đổi nội dung. */
export function migrate(db: Db, migrations: MigrationFile[] = loadMigrations()): string[] {
  db.exec("CREATE TABLE IF NOT EXISTS schema_migrations (version INTEGER PRIMARY KEY, name TEXT NOT NULL, checksum TEXT NOT NULL, applied_at INTEGER NOT NULL)");
  const applied: string[] = [];
  // N-08: đọc danh sách đã áp dụng TRONG giao dịch có khóa ghi (BEGIN IMMEDIATE), nên tiến trình khởi động sau phải chờ rồi thấy kết quả của tiến trình trước.
  tx(db, () => {
    const done = new Map(all<{ version: number; checksum: string }>(db, "SELECT version, checksum FROM schema_migrations").map((r) => [r.version, r.checksum]));
    for (const m of migrations) {
      const prev = done.get(m.version);
      if (prev !== undefined) {
        if (prev !== m.checksum) throw new Error(`Migration ${m.name} đã áp dụng nhưng nội dung bị đổi`);
        continue;
      }
      db.exec(m.sql);
      run(db, "INSERT INTO schema_migrations (version, name, checksum, applied_at) VALUES (?, ?, ?, ?)", m.version, m.name, m.checksum, now());
      applied.push(m.name);
    }
  });
  return applied;
}

/** Giao dịch ngắn. Không gọi model hay mạng bên trong. */
export function tx<T>(db: Db, fn: () => T): T {
  if (db.isTransaction) return fn();
  db.exec("BEGIN IMMEDIATE");
  try {
    const r = fn();
    db.exec("COMMIT");
    return r;
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}

export function get<T>(db: Db, sql: string, ...p: Param[]): T | undefined {
  return db.prepare(sql).get(...p) as unknown as T | undefined;
}
export function all<T>(db: Db, sql: string, ...p: Param[]): T[] {
  return db.prepare(sql).all(...p) as unknown as T[];
}
export function run(db: Db, sql: string, ...p: Param[]): { changes: number } {
  const r = db.prepare(sql).run(...p);
  return { changes: Number(r.changes) };
}

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "Set-Location web; Get-Content tests/server-round8.test.ts -Encoding utf8; Get-Content tests/helpers-a.ts -TotalCount 25; rg -n '880|B01' ../docs/reports/danh-gia-codex-nguoi-a-vong8.md; rg -n '880|R8-' ../docs/24-ke-hoach-nguoi-a.md" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 exited 1 in 60ms:
// Vòng 8 (máy chủ): R8-01..R8-04. Dữ liệu giả.
import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { getDb, mkReq, fullSetup, requirePrincipal, childCookie, ctx } from "./helpers-a.ts";

const { get, all, run, openDb, migrate, loadMigrations } = await import("../server/db/index.ts");
const { setClock } = await import("../server/clock.ts");
const c = await import("../server/consent/service.ts");
const media = await import("../server/media/service.ts");
const { openGrant } = await import("../server/learning/generation.ts");
const { verifyClientObservation } = await import("../server/learning/verify.ts");
const { buildProfile } = await import("../server/learning/profile.ts");
const { disputeObservation, resolveDispute, traceObservation } = await import("../server/learning/service.ts");
const { defaultRegistry } = await import("../server/consent/purge.ts");
const { bank } = await import("../lib/math.ts");
const eventsRoute = await import("../app/api/learning/events/route.ts");
const consents = await import("../app/api/family/children/[childId]/consents/route.ts");
const db = getDb();
const item = bank.find((b) => b.id === "1")!;
const errOf = async (r: Response) => ((await r.json()) as { error: { code: string } }).error.code;

let tick = Date.now();
const advance = (ms = 5000) => { tick += ms; };
setClock(() => tick);

async function lessonSetup() {
  advance();
  const s = await fullSetup();
  const p = s.principal();
  const prob = media.confirmTextProblem(db, p, { text: item.question, quantities: [{ role: "a", value: 13, unit: "" }, { role: "b", value: 4, unit: "" }], bankItemId: item.id });
  const ss = media.startStudySession(db, p, prob.problem_key);
  let n = 0;
  const post = async (over: Record<string, unknown> = {}, cookie = s.child, session = ss.id) =>
    eventsRoute.POST(mkReq("POST", {
      clientActionId: `act_r7_${Math.random().toString(36).slice(2)}_${++n}`, sessionId: session, problemVersionId: `${prob.problem_key}:v1`, source: "bank", itemKey: `bank-${item.id}`,
      stepKey: "calc", indicator: "CALC.ADD", trackId: "CALC.ADD.D1", stepD: "D1", outcome: "correct", supportBefore: "none", ...over,
    }, cookie), undefined);
  const setConsent = async (purpose: string, granted: boolean) => {
    advance();
    const r = await consents.PUT(mkReq("PUT", { purpose, granted }, await s.parentCookie()), ctx({ childId: s.childId }));
    assert.equal(r.status, 200);
  };
  const pr = (cookie: string) => requirePrincipal(mkReq("GET", undefined, cookie), { role: "child" });
  const parent = async () => requirePrincipal(mkReq("GET", undefined, await s.parentCookie()), { role: "parent" });
  return { s, p, prob, ss, post, setConsent, pr, parent };
}
const cnt = (sql: string, ...a: (string | number)[]) => get<{ n: number }>(db, sql, ...a)!.n;
const att = (p: ReturnType<typeof requirePrincipal>, ss: { id: string }, answer: string) => media.appendEvent(db, p, ss.id, { type: "attempt", problemVersion: 1, detail: answer === "17" ? "ok" : "wrong", answer, stepKey: "calc" });
const status = (e: unknown) => (e as { status?: number }).status;

// ---------------------------------------------------------------- R8-01
/** DB ở 870 với MỘT phiên bản đề chứa hai cơ hội: op1 của G1 (đã đóng) và op2 của G2 (đang mở). */
function mixedDb(opts: { sessionLost: boolean; g2Open?: boolean }) {
  const old = openDb(":memory:");
  migrate(old, loadMigrations().filter((m) => m.version <= 870));
  run(old, "INSERT INTO families (id, name, created_at) VALUES ('f1', 'Nhà', 1)");
  run(old, "INSERT INTO children (id, family_id, nickname, age, created_at) VALUES ('c1', 'f1', 'Bé', 9, 1)");
  run(old, "INSERT INTO learning_grants (id, child_id, family_id, generation, granted_at, closed_at, closed_reason) VALUES ('G1', 'c1', 'f1', 0, 1, 2, 'revoked')");
  run(old, "INSERT INTO learning_grants (id, child_id, family_id, generation, granted_at, closed_at) VALUES ('G2', 'c1', 'f1', 0, 3, ?)", opts.g2Open === false ? 4 : null);
  const exp = Date.now() + 86_400_000;
  if (!opts.sessionLost) {
    run(old, "INSERT INTO study_sessions (id, family_id, child_id, problem_key, problem_version, status, next_seq, access_epoch, started_at, expires_at) VALUES ('s1', 'f1', 'c1', 'pk1', 1, 'active', 2, 0, 1, ?)", exp);
  }
  run(old, "INSERT INTO lrn_problem_versions (id, family_id, child_id, problem_version_id, session_id, source, item_key, variant_group, created_at, expires_at) VALUES ('pvx', 'f1', 'c1', 'pk1:v1', 's1', 'bank', 'bank-1', 'bank-1', 1, ?)", exp);
  for (const [op, step, gr] of [["op1", "plan", "G1"], ["op2", "calc", "G2"]] as const) {
    run(old, "INSERT INTO lrn_opportunities (id, family_id, child_id, pv_id, step_key, indicator, track_id, presented_at) VALUES (?, 'f1', 'c1', 'pvx', ?, 'CALC.ADD', 'CALC.ADD.D1', 1)", op, step);
    run(old, "INSERT INTO lrn_attempts (id, family_id, child_id, opportunity_id, attempt_no, client_action_id, payload_hash, outcome, support_before, scored_at, grant_id, generation) VALUES (?, 'f1', 'c1', ?, 1, ?, 'h', 'correct', 'none', 1, ?, 0)", `at_${op}`, op, `a_${op}`, gr);
    run(old, `INSERT INTO lrn_observations (id, family_id, child_id, opportunity_id, revision, source, validity_status, indicator, track_id, item_key, variant_group, initial_attempt_id, initial_outcome, post_outcome, support_level, observed_at, local_day, timezone, expires_at, grant_id, generation)
      VALUES (?, 'f1', 'c1', ?, 1, 'valid_bank', 'valid', 'CALC.ADD', 'CALC.ADD.D1', 'bank-1', 'bank-1', ?, 'correct', 'unobserved', 'none', 1, '2026-01-01', 'Asia/Ho_Chi_Minh', ?, ?, 0)`, `ob_${op}`, op, `at_${op}`, exp, gr);
  }
  return old;
}
const rows = (d: ReturnType<typeof openDb>, sql: string) => all<Record<string, string>>(d, sql).map((r) => ({ ...r }));

test("R8-01: một phiên bản đề có cơ hội của G1 (đóng) và G2 (mở), MẤT phiên nguồn: giữ bằng chứng G2, chỉ xóa G1", () => {
  const old = mixedDb({ sessionLost: true });
  migrate(old);
  assert.deepEqual(rows(old, "SELECT id FROM lrn_observations ORDER BY id").map((r) => r.id), ["ob_op2"], "quan sát G2 đang mở phải còn");
  assert.deepEqual(rows(old, "SELECT id FROM evidence_in_scope ORDER BY id").map((r) => r.id), ["ob_op2"]);
  assert.deepEqual(rows(old, "SELECT id FROM evidence_in_scope_opportunities").map((r) => r.id), ["op2"]);
  assert.equal(rows(old, "SELECT 1 FROM lrn_opportunities WHERE id = 'op1'").length, 0, "cơ hội G1 (đã đóng, mồ côi) bị dọn");
  assert.equal(rows(old, "SELECT id FROM evidence_in_scope_problem_versions").length, 1, "G2 có phiên bản đề cha trong phạm vi");
  old.close();
});

test("R8-01: cùng dữ liệu nhưng CÒN phiên nguồn: G2 vào phạm vi cùng phiên bản đề cùng grant; cơ hội G1 chuyển sang bản sao nghỉ hưu", () => {
  const old = mixedDb({ sessionLost: false });
  migrate(old);
  assert.deepEqual(rows(old, "SELECT id FROM evidence_in_scope ORDER BY id").map((r) => r.id), ["ob_op2"]);
  assert.deepEqual(rows(old, "SELECT id FROM evidence_in_scope_opportunities").map((r) => r.id), ["op2"]);
  // bảo toàn quan hệ cha-con: mọi cơ hội có grant đều trỏ tới phiên bản đề CÙNG grant
  assert.deepEqual(rows(old, "SELECT op.id FROM lrn_opportunities op JOIN lrn_problem_versions pv ON pv.id = op.pv_id WHERE op.grant_id IS NOT pv.grant_id"), []);
  const pv2 = rows(old, "SELECT problem_version_id AS v, grant_id AS g FROM lrn_problem_versions WHERE grant_id = 'G2'");
  assert.deepEqual(pv2, [{ v: "pk1:v1", g: "G2" }], "phiên bản đề của grant đang mở giữ nguyên mã để verify tìm thấy");
  const pv1 = rows(old, "SELECT problem_version_id AS v FROM lrn_problem_versions WHERE grant_id = 'G1'");
  assert.equal(pv1.length, 1);
  assert.match(pv1[0].v, /^pk1:v1#retired:/);
  assert.equal(get<{ n: number }>(old, "SELECT COUNT(*) AS n FROM lrn_observations")!.n, 2, "không mất bằng chứng nào (G1 còn trong DB nhưng ngoài phạm vi)");
  old.close();
});

test("R8-01: view cơ hội bắt buộc phiên bản đề cha cùng grant (dữ liệu lệch bị loại khỏi phạm vi)", () => {
  const old = mixedDb({ sessionLost: false });
  migrate(old);
  run(old, "UPDATE lrn_opportunities SET pv_id = (SELECT id FROM lrn_problem_versions WHERE grant_id = 'G1') WHERE id = 'op2'");
  assert.deepEqual(rows(old, "SELECT id FROM evidence_in_scope_opportunities"), [], "pv cha thuộc G1 nên cơ hội G2 không vào phạm vi");
  assert.deepEqual(rows(old, "SELECT id FROM evidence_in_scope"), []);
  old.close();
});

test("R8-01: không grant nào mở: không còn bằng chứng nào trong phạm vi nhưng vẫn không mất dòng khi còn phiên nguồn; mỗi grant một phiên bản đề", () => {
  const old = mixedDb({ sessionLost: false, g2Open: false });
  migrate(old);
  assert.equal(rows(old, "SELECT id FROM evidence_in_scope").length, 0);
  assert.equal(get<{ n: number }>(old, "SELECT COUNT(*) AS n FROM lrn_problem_versions")!.n, 2);
  old.close();
});

// ---------------------------------------------------------------- R8-02
test("R8-02: detail ngoài tập mã của từng loại sự kiện bị 422 (có grant)", async () => {
  const L = await lessonSetup();
  const bad: [string, string][] = [["attempt", "correct"], ["attempt", "answer:17"], ["attempt", "l1"], ["hint", "ok"], ["hint", "l9"], ["solution_viewed", "l1"], ["stopped", "wrong"], ["stopped", "x"]];
  for (const [type, detail] of bad) assert.throws(() => media.appendEvent(db, L.p, L.ss.id, { type, problemVersion: 1, detail }), (e) => status(e) === 422, `${type}/${detail}`);
  for (const [type, detail] of [["attempt", "ok"], ["attempt", "wrong"], ["attempt", "after_solution"], ["hint", "l3"], ["solution_viewed", "l4"]] as const) {
    assert.doesNotThrow(() => media.appendEvent(db, L.p, L.ss.id, { type, problemVersion: 1, detail }), `${type}/${detail}`);
  }
});

test("R8-02: không có grant: không lưu BẤT KỲ mã kết quả nào; mã lạ vẫn 422; xóa hồ sơ kiểm hậu điều kiện cho mọi giá trị còn lại", async () => {
  const L = await lessonSetup();
  await L.setConsent("learning_profile", false);
  const p2 = L.pr(await childCookie(await L.s.parentCookie(), L.s.childId)); // đổi quyền thu hồi phiên cũ
  for (const d of ["ok", "wrong", "after_solution"]) media.appendEvent(db, p2, L.ss.id, { type: "attempt", problemVersion: 1, detail: d });
  for (const d of ["correct", "answer:17"]) assert.throws(() => media.appendEvent(db, p2, L.ss.id, { type: "attempt", problemVersion: 1, detail: d }), (e) => status(e) === 422);
  assert.equal(cnt("SELECT COUNT(*) AS n FROM study_events WHERE session_id = ? AND type = 'attempt' AND detail IS NOT NULL", L.ss.id), 0);
  assert.equal(cnt("SELECT COUNT(*) AS n FROM study_events WHERE session_id = ? AND type = 'attempt'", L.ss.id), 3, "sự kiện vẫn có cho hướng dẫn");
});

test("R8-02: xóa learning_profile đặt NULL mọi detail của attempt (kể cả mã lạ cũ) và hậu điều kiện không cho báo done khi còn sót", async () => {
  const L = await lessonSetup();
  att(L.p, L.ss, "17"); att(L.p, L.ss, "5");
  media.appendEvent(db, L.p, L.ss.id, { type: "attempt", problemVersion: 1, detail: "after_solution" });
  run(db, "UPDATE study_events SET detail = 'answer:17' WHERE session_id = ? AND seq = 2", L.ss.id); // dữ liệu lệch/cũ: mã ngoài tập
  advance();
  const parent = await L.parent();
  const stub = { ...defaultRegistry(), learning: async () => ({ deleted: 1 }) }; // bước giả không xóa gì
  const bad = c.createDeletionRequest(db, parent, L.s.childId, { scope: "learning_profile" });
  assert.notEqual((await c.processDeletion(db, bad.id, stub)).status, "done", "còn detail của attempt thì không báo done");
  assert.equal((await c.processDeletion(db, bad.id)).status, "done");
  assert.equal(cnt("SELECT COUNT(*) AS n FROM study_events WHERE session_id = ? AND type = 'attempt' AND detail IS NOT NULL", L.ss.id), 0);
  assert.equal(cnt("SELECT COUNT(*) AS n FROM study_events WHERE session_id = ? AND type = 'attempt'", L.ss.id), 3);
});

// ---------------------------------------------------------------- R8-03
test("R8-03: quan sát ngoài phạm vi (grant NULL) chiếm khóa duy nhất: học tiếp KHÔNG 500, bằng chứng mới vào hồ sơ", async () => {
  const L = await lessonSetup();
  const a = att(L.p, L.ss, "5");
  assert.equal((await L.post({ eventSeq: a.seq, answer: "5", outcome: "incorrect" })).status, 201);
  run(db, "UPDATE lrn_observations SET grant_id = NULL WHERE child_id = ?", L.s.childId);
  const b = att(L.p, L.ss, "17");
  const r = await L.post({ eventSeq: b.seq, answer: "17" });
  assert.equal(r.status, 201, "trước đây 500 internal (UNIQUE lrn_obs_one_current)");
  assert.equal(((await r.json()) as { counts_toward_standard: boolean }).counts_toward_standard, true);
  assert.equal(cnt("SELECT COUNT(*) AS n FROM evidence_in_scope WHERE child_id = ? AND is_current = 1", L.s.childId), 1);
  assert.equal(cnt("SELECT COUNT(*) AS n FROM lrn_observations WHERE child_id = ? AND is_current = 1", L.s.childId), 2, "bản cũ ngoài phạm vi còn đó nhưng không còn đọc được");
});

test("R8-03: lần thử và cơ hội ngoài phạm vi (grant NULL) cũng không gây 500", async () => {
  const L = await lessonSetup();
  const a = att(L.p, L.ss, "5");
  assert.equal((await L.post({ eventSeq: a.seq, answer: "5", outcome: "incorrect" })).status, 201);
  run(db, "UPDATE lrn_attempts SET grant_id = NULL WHERE child_id = ?", L.s.childId);
  run(db, "UPDATE lrn_opportunities SET grant_id = NULL WHERE child_id = ?", L.s.childId);
  const b = att(L.p, L.ss, "17");
  assert.equal((await L.post({ eventSeq: b.seq, answer: "17" })).status, 201);
});

// ---------------------------------------------------------------- R8-04
test("R8-04: eventSeq không tồn tại bị 404 TRƯỚC khi tạo bản ghi; attempt đúng thật sau đó vẫn 201 và vào mẫu chuẩn", async () => {
  const L = await lessonSetup();
  const r = await L.post({ eventSeq: 999, answer: "17" });
  assert.equal(r.status, 404, "trước đây 201 và chiếm phiên bản đề");
  for (const t of ["lrn_problem_versions", "lrn_opportunities", "lrn_attempts", "lrn_observations"]) assert.equal(cnt(`SELECT COUNT(*) AS n FROM ${t} WHERE child_id = ?`, L.s.childId), 0, t);
  const b = att(L.p, L.ss, "17");
  const r2 = await L.post({ eventSeq: b.seq, answer: "17" });
  assert.equal(r2.status, 201, "không còn 409 problem_mismatch");
  assert.equal(((await r2.json()) as { counts_toward_standard: boolean }).counts_toward_standard, true);
});

test("R8-04: eventSeq trỏ tới sự kiện không phải attempt: 409 event_mismatch, không tạo bản ghi", async () => {
  const L = await lessonSetup();
  const h = media.appendEvent(db, L.p, L.ss.id, { type: "hint", problemVersion: 1, detail: "l1" });
  const r = await L.post({ eventSeq: h.seq, answer: "17" });
  assert.equal(r.status, 409);
  assert.equal(await errOf(r), "event_mismatch");
  assert.equal(cnt("SELECT COUNT(*) AS n FROM lrn_problem_versions WHERE child_id = ?", L.s.childId), 0);
});

// ---------------------------------------------------------------- R8-06
test("R8-06: khóa ngoại con của quan sát/tranh chấp/nguồn ảnh chụp có chỉ mục (xóa lần thử không quét toàn bảng); migration không còn truy vấn con tương quan", () => {
  const plan = (sql: string) => all<{ detail: string }>(db, `EXPLAIN QUERY PLAN ${sql}`).map((r) => r.detail).join(" | ");
  assert.match(plan("SELECT 1 FROM lrn_observations WHERE family_id = 'f' AND child_id = 'c' AND initial_attempt_id = 'a'"), /USING (COVERING )?INDEX lrn_obs_initial_att/);
  assert.match(plan("SELECT 1 FROM lrn_observations WHERE family_id = 'f' AND child_id = 'c' AND post_attempt_id = 'a'"), /USING (COVERING )?INDEX lrn_obs_post_att/);
  assert.match(plan("SELECT 1 FROM lrn_disputes WHERE family_id = 'f' AND child_id = 'c' AND observation_id = 'o'"), /USING (COVERING )?INDEX lrn_disputes_obs/);
  assert.match(plan("SELECT 1 FROM lrn_snapshot_sources WHERE family_id = 'f' AND child_id = 'c' AND observation_id = 'o'"), /USING (COVERING )?INDEX (lrn_sources_obs|sqlite_autoindex)/);
  const sql = loadMigrations().find((m) => m.version === 880)!.sql;
  assert.doesNotMatch(sql, /SET grant_id = (COALESCE\()?\s*\(SELECT/, "gán grant bằng truy vấn con tương quan");
});

test("R8-06: nâng cấp 880 trên DB giả 6000 cơ hội xong trong thời gian hợp lý (đo thật 50 000 quan sát: xem báo cáo)", () => {
  const old = openDb(":memory:");
  migrate(old, loadMigrations().filter((m) => m.version <= 870));
  run(old, "INSERT INTO families (id, name, created_at) VALUES ('f1','Nhà',1)");
  run(old, "INSERT INTO children (id, family_id, nickname, age, created_at) VALUES ('c1','f1','Bé',9,1)");
  run(old, "INSERT INTO learning_grants (id, child_id, family_id, generation, granted_at, closed_at) VALUES ('G1','c1','f1',0,1,2)");
  run(old, "INSERT INTO learning_grants (id, child_id, family_id, generation, granted_at) VALUES ('G2','c1','f1',0,3)");
  const N = 6000, exp = Date.now() + 86_400_000;
  old.exec(`WITH RECURSIVE s(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM s WHERE i < ${N / 2}) INSERT INTO lrn_problem_versions (id, family_id, child_id, problem_version_id, session_id, source, item_key, variant_group, created_at, expires_at) SELECT 'pv'||i,'f1','c1','pk'||i||':v1','gone','bank','bank-1','bank-1',1,${exp} FROM s`);
  old.exec(`WITH RECURSIVE s(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM s WHERE i < ${N}) INSERT INTO lrn_opportunities (id, family_id, child_id, pv_id, step_key, indicator, track_id, presented_at) SELECT 'op'||i,'f1','c1','pv'||((i+1)/2),'step'||(i%2),'CALC.ADD','CALC.ADD.D1',1 FROM s`);
  old.exec(`WITH RECURSIVE s(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM s WHERE i < ${N}) INSERT INTO lrn_attempts (id, family_id, child_id, opportunity_id, attempt_no, client_action_id, payload_hash, outcome, support_before, scored_at, grant_id, generation) SELECT 'at'||i,'f1','c1','op'||i,1,'a'||i,'h','correct','none',1,CASE WHEN i%2=1 THEN 'G1' ELSE 'G2' END,0 FROM s`);
  old.exec(`WITH RECURSIVE s(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM s WHERE i < ${N}) INSERT INTO lrn_observations (id, family_id, child_id, opportunity_id, revision, source, validity_status, indicator, track_id, item_key, variant_group, initial_attempt_id, initial_outcome, post_outcome, support_level, observed_at, local_day, timezone, expires_at, grant_id, generation) SELECT 'ob'||i,'f1','c1','op'||i,1,'valid_bank','valid','CALC.ADD','CALC.ADD.D1','bank-1','bank-1','at'||i,'correct','unobserved','none',1,'2026-01-01','Asia/Ho_Chi_Minh',${exp},CASE WHEN i%2=1 THEN 'G1' ELSE 'G2' END,0 FROM s`);
  const t0 = performance.now();
  migrate(old);
  const ms = performance.now() - t0;
  assert.ok(ms < 5000, `migration 880 mất ${Math.round(ms)}ms trên ${N} quan sát`);
  assert.equal(get<{ n: number }>(old, "SELECT COUNT(*) AS n FROM evidence_in_scope")!.n, N / 2, "chỉ quan sát G2 (đang mở) còn; G1 mồ côi bị dọn");
  old.close();
});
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
5:Bản sửa vòng 7 đã giải quyết phần lớn lỗi gốc. Tuy nhiên, kiểm tra độc lập phát hiện migration 880 có thể xóa nhầm bằng chứng hợp lệ, đường ghi vẫn có thể làm hỏng lần học tiếp theo và quy trình xóa còn bỏ sót dữ liệu.
14:| Migration 850 → 860 → 870 → 880 | ✅ Đã chạy xuyên qua API |
15:| Migration 870 → 880 với nhiều grant | ❌ Phát hiện mất dữ liệu |
27:| R7-01 | 🟡 Một phần | `server/db/migrations/880_evidence_scope.sql:29–43`, `server/learning/profile.ts:145–148`, `service.ts:154–180,289–304`. S7:52,63,86,102 đạt. Còn lỗi dữ liệu hỗn hợp và quan sát NULL. |
51:### 🔴 P0 — R8-01. Migration 880 xóa nhầm bằng chứng hợp lệ
55:- `server/db/migrations/880_evidence_scope.sql:7–22,32–41`
148:- `server/db/migrations/880_evidence_scope.sql:7–22`
180:| B01f — Kiểm kê web | ✅ Đạt | Có biên bản |
181:| B01i — Vòng gia đình | ✅ Đạt | Logic đạt |
182:| B01j — Checklist, trạng thái Lạc | 🟡 Một phần | Thiếu thiết bị thật, Reader |
245:1. **P0:** Sửa migration 880 để bảo toàn bằng chứng hợp lệ thuộc nhiều grant.

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "Set-Location web; Get-Content server/learning/verify.ts,server/learning/purge.ts -Encoding utf8; rg -n 'detail|answer|stepKey' server/media/service.ts server/consent/service.ts; rg -n 'pinLogin|Verified|PinEpoch|adoptCookie|sameSubject' lib/store.tsx; Get-Content server/learning/service.ts -Encoding utf8 | Select-Object -Skip 142 -First 66; rg -n '880|migration' ../docs/reports -g '*vong8*' | Select-Object -Last 5" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 129ms:
// H-01: biên tin cậy của /api/learning/events. Trình duyệt chỉ nêu "sự kiện nào"; nguồn chuẩn (bank), kết quả đúng/sai,
// mức hỗ trợ và chỉ báo/track do MÁY CHỦ xác minh hoặc tự suy ra từ dữ liệu đã có (phiên hỏi bài, sự kiện, đề, kho bài).
// Không xác minh được thì chỉ ghi dưới dạng hỗ trợ ("supporting"): không bao giờ vào mẫu chuẩn.
import { get, all, type Db } from "../db/index.ts";
import { errors } from "../http.ts";
import type { Principal } from "../auth/principal.ts";
import { bank, type Item } from "../../lib/math.ts";
import { answerHash, gradeAnswer, isGradeStep, norm } from "./grade.ts";
import { currentGeneration, openGrant } from "./generation.ts";
import { parseInput, supportRank, SUPPORT_LEVELS, type ObservationInput, type SupportLevel } from "./service.ts";

const OP_CODE = { "+": "ADD", "−": "SUB", "×": "MUL" } as const;

/** `prior`: các lần thử đã chấm ở máy chủ nhưng chưa vào hồ sơ (mất mạng/gửi sai thứ tự); phải ghi trước lần này để "lần đầu" do máy chủ quyết định (R4-03). */
export type Verified = { input: ObservationInput; verifiedBank: boolean; prior?: ObservationInput[]; /** grant mà bằng chứng đã được xác minh khớp (null khi chỉ ghi dạng hỗ trợ) */ grantId?: string };

/** Bậc hỗ trợ suy từ sự kiện của phiên đứng trước lần thử (l1..l4, solution_viewed, after_solution). */
function supportFromEvents(events: { seq: number; type: string; detail: string | null }[]): { level: number; seq?: number } {
  let level = 0, seq: number | undefined;
  for (const e of events) {
    let l = 0;
    if (e.type === "solution_viewed") l = 4;
    else if (e.type === "hint") l = Math.max(1, Math.min(4, Number(/^l([1-4])$/.exec(e.detail ?? "")?.[1] ?? 1)));
    else if (e.type === "attempt" && e.detail === "after_solution") l = 4;
    if (l > level) { level = l; seq = e.seq; }
  }
  return { level, seq };
}

export function verifyClientObservation(db: Db, p: Principal, body: Record<string, unknown>): Verified {
  const input = parseInput(body);
  const answer = typeof body.answer === "string" && body.answer.length <= 40 ? body.answer.trim() : undefined;
  const childId = p.childId;
  const unverified = (extra: Partial<ObservationInput> = {}): Verified => {
    const src: "photo" | "text" = extra.source === "photo" ? "photo" : "text";
    return { verifiedBank: false, input: { ...input, source: src, itemKey: extra.itemKey ?? `${src}-unverified-${input.sessionId}`, variantGroup: undefined, ...extra, closes: input.closes } };
  };
  // R5-01/R5-04: thế hệ bằng chứng (số nguyên đơn điệu theo trẻ) được kiểm TRƯỚC mọi nhánh hạ cấp, không dựa đồng hồ.
  const gen = currentGeneration(db, childId ?? "");
  const revoked = () => errors.conflict("evidence_revoked", "Bằng chứng này có trước lúc dữ liệu học tập bị xóa nên không được ghi lại");
  const grant = openGrant(db, childId ?? "");
  const ss = get<{ id: string; problem_key: string; generation: number; profile_eligible: number; grant_id: string | null }>(db, "SELECT id, problem_key, generation, profile_eligible, grant_id FROM study_sessions WHERE id = ? AND family_id = ? AND child_id = ?", input.sessionId, p.familyId, childId ?? "");
  if (!ss) {
    if (gen > 0) throw revoked(); // mất phiên nguồn sau một lần thu hồi/xóa: không chứng minh được bằng chứng thuộc thế hệ hiện hành
    return unverified();
  }
  const ev = input.eventSeq === undefined ? undefined : get<{ generation: number; profile_eligible: number; grant_id: string | null }>(db, "SELECT generation, profile_eligible, grant_id FROM study_events WHERE session_id = ? AND seq = ?", ss.id, input.eventSeq);
  // R8-04: eventSeq nêu ra mà không tồn tại trong phiên: từ chối NGAY, trước mọi nhánh có thể tạo bản ghi phiên bản đề/hồ sơ.
  if (input.eventSeq !== undefined && !ev) throw errors.notFound("Không tìm thấy sự kiện của lần thử");
  if ((ev?.generation ?? ss.generation) !== gen) throw revoked();
  // R5-02: bằng chứng tạo lúc learning_profile tắt chỉ phục vụ hướng dẫn, kể cả sau khi cấp lại quyền.
  if ((ev?.profile_eligible ?? ss.profile_eligible) !== 1) throw errors.conflict("evidence_ineligible", "Lần thử này tạo ra lúc chưa đồng ý lưu hồ sơ học tập nên không được đưa vào hồ sơ");
  // R6-01: bằng chứng phải thuộc ĐÚNG lần cấp quyền hiện hành. Thu hồi rồi cấp lại sinh grant khác: bằng chứng của grant cũ bị từ chối.
  const evGrant = ev ? ev.grant_id : ss.grant_id;
  if (!grant) throw revoked();
  // R6-03/R7-02: dữ liệu lịch sử (trước grant_id) không chứng minh được quyền lúc tạo: bị từ chối rõ ràng, không ghi gì (kể cả dạng hỗ trợ),
  // nên không tạo bản ghi phiên bản đề/hồ sơ làm lệch lần gửi hợp lệ sau đó.
  if (evGrant === null) throw errors.conflict("evidence_legacy", "Lần thử này có trước khi hệ thống ghi nhận lần cấp quyền nên không được đưa vào hồ sơ");
  if (evGrant !== grant.id) throw revoked();
  const m = /^(.+):v(\d+)$/.exec(input.problemVersionId);
  if (!m || m[1] !== ss.problem_key) return unverified();
  const version = Number(m[2]);
  const pv = get<{ source: string; status: string; content_json: string; expires_at: number; bank_item_id: string | null }>(db, "SELECT source, status, content_json, expires_at, bank_item_id FROM problem_versions WHERE problem_key = ? AND version = ? AND child_id = ? AND family_id = ?", ss.problem_key, version, childId ?? "", p.familyId);
  if (!pv) return unverified();
  const src: "photo" | "text" = pv.source === "photo" ? "photo" : "text";
  const base: Partial<ObservationInput> = { source: src, itemKey: `${src}-${ss.problem_key}`, problemExpiresAt: pv.expires_at };

  // Mức hỗ trợ: suy từ sự kiện thật; client chỉ có thể khai cao hơn, không thể khai thấp hơn.
  const att = input.eventSeq === undefined ? undefined : get<{ seq: number; type: string; problem_version: number; graded_step: string | null; graded_outcome: string | null; graded_hash: string | null }>(db, "SELECT seq, type, problem_version, graded_step, graded_outcome, graded_hash FROM study_events WHERE session_id = ? AND seq = ?", ss.id, input.eventSeq);
  // R8-04: sự kiện có thật nhưng không phải lần thử của đúng phiên bản đề: 409, không tạo bản ghi.
  if (att && (att.type !== "attempt" || att.problem_version !== version)) throw errors.conflict("event_mismatch", "Sự kiện không phải lần thử của phiên bản đề này");
  if (!att) return unverified(base);
  // N-05: một lần thử chỉ được chấm một lần cho mỗi bước (trừ gửi lại đúng clientActionId): không gắn đáp án mới vào lần thử đã có quan sát.
  // scope-exempt: chỉ kiểm sự tồn tại của khóa idempotency (recordObservation từ chối nếu thuộc grant khác).
  const replay = get(db, "SELECT 1 AS x FROM lrn_attempts WHERE family_id = ? AND child_id = ? AND client_action_id = ?", p.familyId, childId ?? "", input.clientActionId);
  if (!replay && get(db, `SELECT 1 AS x FROM evidence_in_scope_attempts a JOIN evidence_in_scope_opportunities o ON o.id = a.opportunity_id JOIN evidence_in_scope_problem_versions lpv ON lpv.id = o.pv_id
    WHERE a.family_id = ? AND a.child_id = ? AND lpv.session_id = ? AND a.event_seq = ? AND o.step_key = ?`, p.familyId, childId ?? "", ss.id, att.seq, input.stepKey)) {
    throw errors.conflict("attempt_already_scored", "Lần thử này đã được ghi nhận");
  }
  // Mọi gợi ý/lời giải đã ghi cho đề này tới lúc gửi đều tính (kể cả sau sự kiện thử): đáp án gửi sau khi xem lời giải không phải lần đầu độc lập.
  const before = all<{ seq: number; type: string; detail: string | null }>(db, "SELECT seq, type, detail FROM study_events WHERE session_id = ? AND problem_version = ? AND grant_id IS ? AND generation = ? ORDER BY seq", ss.id, version, evGrant, gen); // R6-04: chỉ tính hỗ trợ của chính grant/thế hệ này
  const sup = supportFromEvents(before);
  const support = SUPPORT_LEVELS[Math.max(sup.level, supportRank(input.supportBefore))] as SupportLevel;
  const verifiedBase: Partial<ObservationInput> = { ...base, supportBefore: support, supportEventSeq: sup.seq };

  // Nguồn chuẩn: itemKey phải là bài trong kho máy chủ, đề đang giữ phải đúng là câu hỏi của bài đó, và máy chủ tự chấm.
  // Nguồn chuẩn do server cấp: mã bài trong kho đã gắn vào phiên bản đề lúc tạo (bank_item_id), không suy từ nội dung trùng.
  const id = /^bank-(.+)$/.exec(input.itemKey)?.[1];
  const item: Item | undefined = id && pv.bank_item_id === id ? bank.find((b) => b.id === id) : undefined;
  const skill = input.stepKey === "plan" ? 0 : input.stepKey === "calc" ? 1 : undefined;
  let text = "";
  try { text = pv.status === "current" ? (JSON.parse(pv.content_json) as { text?: string }).text ?? "" : ""; } catch { /* rỗng */ }
  if (!item || skill === undefined || answer === undefined || answer === "" || norm(text) !== norm(item.question)) {
    return { verifiedBank: false, input: { ...input, ...verifiedBase, source: src, itemKey: base.itemKey!, variantGroup: undefined, closes: input.closes } as ObservationInput };
  }
  const regroup = item.level === 1 && item.op !== "×";
  const indicator = skill === 0 ? `PLAN.${OP_CODE[item.op]}` : `CALC.${OP_CODE[item.op]}${regroup ? "_REGROUP" : ""}`;
  const stepD = `D${item.level + 1}`;
  const step = skill === 0 ? "plan" : "calc";
  const correct = gradeAnswer(item, step, answer) === "correct";
  // R3-04: kết quả chấm gắn bất biến vào sự kiện attempt lúc tạo. Quan sát phải khớp đúng đáp án đó; sự kiện không có bản chấm thì không vào mẫu chuẩn.
  if (att.graded_hash === null || att.graded_step === null || att.graded_outcome === null) {
    return { verifiedBank: false, input: { ...input, ...verifiedBase, source: src, itemKey: base.itemKey!, variantGroup: undefined, closes: input.closes } as ObservationInput };
  }
  if (!isGradeStep(att.graded_step) || att.graded_step !== step || att.graded_hash !== answerHash(`${ss.id}#${att.seq}`, step, answer) || att.graded_outcome !== (correct ? "correct" : "incorrect")) {
    throw errors.conflict("attempt_answer_mismatch", "Đáp án không khớp lần thử đã ghi");
  }
  // R4-03: các lần thử đã chấm trước lần này (cùng phiên, đề, bước) mà hồ sơ chưa có. Ghi theo seq của máy chủ, không theo thứ tự client gửi.
  const missing = all<{ seq: number; graded_outcome: string }>(db, `SELECT e.seq, e.graded_outcome FROM study_events e
    WHERE e.session_id = ? AND e.type = 'attempt' AND e.problem_version = ? AND e.graded_step = ? AND e.graded_outcome IS NOT NULL AND e.seq < ? AND e.generation = ? AND e.profile_eligible = 1 AND e.grant_id = ?
      AND NOT EXISTS (SELECT 1 FROM evidence_in_scope_attempts a JOIN evidence_in_scope_opportunities o ON o.id = a.opportunity_id JOIN evidence_in_scope_problem_versions lpv ON lpv.id = o.pv_id
        WHERE a.family_id = ? AND a.child_id = ? AND lpv.session_id = ? AND a.event_seq = e.seq AND o.step_key = ?)
    ORDER BY e.seq`, ss.id, version, step, att.seq, gen, grant.id, p.familyId, childId ?? "", ss.id, input.stepKey);
  const prior: ObservationInput[] = missing.map((m) => {
    const s0 = supportFromEvents(before.filter((e) => e.seq < m.seq));
    const ok = m.graded_outcome === "correct";
    return { ...input, clientActionId: `srv:${ss.id}:${m.seq}:${step}`, eventSeq: m.seq, outcome: ok ? "correct" : "incorrect", closes: ok, supportBefore: SUPPORT_LEVELS[Math.max(s0.level, 0)] as SupportLevel, supportEventSeq: s0.seq,
      source: "bank", itemKey: `bank-${item.id}`, variantGroup: undefined, indicator, trackId: `${indicator}.${stepD}`, stepD, problemExpiresAt: pv.expires_at, exclusionReason: undefined } as ObservationInput;
  });
  return {
    verifiedBank: true,
    grantId: grant.id,
    prior,
    input: { ...input, ...verifiedBase, source: "bank", itemKey: `bank-${item.id}`, variantGroup: undefined, indicator, trackId: `${indicator}.${stepD}`, stepD, outcome: correct ? "correct" : "incorrect", closes: correct, problemExpiresAt: pv.expires_at } as ObservationInput,
  };
}
// Xóa toàn bộ dữ liệu hồ sơ học tập của một trẻ. Module đồng ý (consent) gọi khi thu hồi/xóa.
import { run, tx, type Db } from "../db/index.ts";
import { now } from "../clock.ts";
import { rotateLearningGrant } from "./generation.ts";

/**
 * Con trước cha. Trả tổng số dòng đã xóa; gọi lại lần hai trả 0. Chỉ xóa đúng cặp (familyId, childId).
 * R4-02/R4-05: dữ liệu chấm gắn vào sự kiện attempt (study_events.graded_*, req_hash) cũng thuộc mục đích learning_profile nên bị xóa,
 * và ghi mốc thu hồi để bằng chứng có trước mốc không được đưa lại vào hồ sơ.
 */
export function purgeChild(db: Db, o: { childId: string; familyId: string }): { deleted: number } {
  return tx(db, () => {
    let deleted = 0;
    for (const table of ["lrn_snapshot_sources", "lrn_snapshots", "lrn_disputes", "lrn_observations", "lrn_attempts", "lrn_opportunities", "lrn_problem_versions", "lrn_state"]) {
      deleted += run(db, `DELETE FROM ${table} WHERE family_id = ? AND child_id = ?`, o.familyId, o.childId).changes;
    }
    deleted += run(db, `UPDATE study_events SET graded_step = NULL, graded_outcome = NULL, graded_hash = NULL, req_hash = NULL
      WHERE (graded_step IS NOT NULL OR graded_outcome IS NOT NULL OR graded_hash IS NOT NULL OR req_hash IS NOT NULL)
        AND session_id IN (SELECT id FROM study_sessions WHERE family_id = ? AND child_id = ?)`, o.familyId, o.childId).changes;
    // R7-04/R8-02: kết quả của lần thử còn nằm trong detail của sự kiện attempt: đặt NULL MỌI giá trị (không chỉ ok/wrong), giữ sự kiện cho hướng dẫn.
    deleted += run(db, `UPDATE study_events SET detail = NULL WHERE type = 'attempt' AND detail IS NOT NULL
        AND session_id IN (SELECT id FROM study_sessions WHERE family_id = ? AND child_id = ?)`, o.familyId, o.childId).changes;
    rotateLearningGrant(db, o.familyId, o.childId, "learning_deleted"); // R5-04: căn cứ chặn là thế hệ đơn điệu; mốc thời gian dưới đây chỉ để tham khảo
    run(db, "INSERT INTO learning_revocations (child_id, family_id, revoked_at) VALUES (?, ?, ?) ON CONFLICT(child_id) DO UPDATE SET revoked_at = MAX(revoked_at, excluded.revoked_at)", o.childId, o.familyId, now());
    return { deleted };
  });
}
server/consent/service.ts:247:  if (step === "learning") n += get<{ n: number }>(db, "SELECT COUNT(*) AS n FROM study_events e JOIN study_sessions ss ON ss.id = e.session_id WHERE ss.child_id = ? AND (e.graded_hash IS NOT NULL OR e.graded_outcome IS NOT NULL OR e.graded_step IS NOT NULL OR e.req_hash IS NOT NULL OR (e.type = 'attempt' AND e.detail IS NOT NULL))", a.childId)?.n ?? 0;
server/media/service.ts:13:import { answerHash, gradeAnswer, isGradeStep, norm, requestHash } from "../learning/grade.ts";
server/media/service.ts:230:        run(db, "INSERT INTO study_events (session_id, seq, type, problem_version, detail, created_at) VALUES (?, ?, 'problem_edited', ?, NULL, ?)", s.id, s.next_seq, version, t);
server/media/service.ts:320:    run(db, "INSERT INTO study_events (session_id, seq, type, problem_version, detail, created_at, generation, profile_eligible, grant_id) VALUES (?, 1, 'started', ?, NULL, ?, ?, ?, ?)", id, pv.version, t, gen, elig, g?.id ?? null);
server/media/service.ts:326: * R8-02: tập `detail` cố định theo từng loại sự kiện (mã ngắn, không phải văn bản tự do). Mã ngoài tập bị từ chối 422 để máy chủ không bao giờ
server/media/service.ts:327: * lưu một giá trị kết quả tùy ý (vd "correct", "answer:17") mà bước xóa hồ sơ không nhận ra.
server/media/service.ts:336:const storedDetail = (type: string, detail: string | null): string | null => (type === "attempt" ? null : detail);
server/media/service.ts:339:export function appendEvent(db: Db, p: Principal, sessionId: string, o: { type: unknown; problemVersion: unknown; detail?: unknown; idempotencyKey?: string | null; answer?: unknown; stepKey?: unknown }) {
server/media/service.ts:344:  if (o.detail !== undefined && o.detail !== null && (typeof o.detail !== "string" || !/^[\w.:-]{1,64}$/.test(o.detail))) throw errors.unprocessable("validation_failed", "detail chỉ là mã ngắn");
server/media/service.ts:345:  if (typeof o.detail === "string" && !(DETAIL_CODES[type] ?? []).includes(o.detail)) throw errors.unprocessable("validation_failed", "detail không thuộc tập mã của loại sự kiện này");
server/media/service.ts:350:    const detail = (o.detail as string | null | undefined) ?? null;
server/media/service.ts:353:      const prev = get<{ seq: number; type: string; problem_version: number; detail: string | null; req_hash: string | null; graded_hash: string | null; profile_eligible: number }>(db, "SELECT seq, type, problem_version, detail, req_hash, graded_hash, profile_eligible FROM study_events WHERE session_id = ? AND idempotency_key = ?", s.id, o.idempotencyKey);
server/media/service.ts:356:        // R6-04: sự kiện tạo khi không có grant không lưu req_hash và detail đúng/sai; so theo dạng đã loại bỏ.
server/media/service.ts:357:        const same = prev.type === type && prev.problem_version === o.problemVersion && prev.detail === (prev.profile_eligible === 1 ? detail : storedDetail(type, detail))
server/media/service.ts:358:          && (prev.req_hash === null && prev.profile_eligible !== 1 ? true : prev.req_hash !== null ? prev.req_hash === requestHash(s.id, { type, problemVersion: o.problemVersion, detail, stepKey: o.stepKey, answer: o.answer })
server/media/service.ts:359:            : (o.answer === undefined || o.answer === null) && (o.stepKey === undefined || o.stepKey === null));
server/media/service.ts:371:    if (type === "attempt" && elig && o.answer !== undefined && o.answer !== null) {
server/media/service.ts:372:      if (typeof o.answer !== "string" || o.answer.trim() === "" || o.answer.length > 40 || !isGradeStep(o.stepKey)) throw errors.unprocessable("validation_failed", "answer/step_key không hợp lệ");
server/media/service.ts:378:        gStep = o.stepKey; gOutcome = gradeAnswer(item, o.stepKey, o.answer); gHash = answerHash(`${s.id}#${s.next_seq}`, o.stepKey, o.answer);
server/media/service.ts:381:    // R6-04: không có grant thì không lưu req_hash (băm đáp án) và không lưu detail đúng/sai.
server/media/service.ts:382:    const reqHash = elig ? requestHash(s.id, { type, problemVersion: o.problemVersion as number, detail, stepKey: o.stepKey, answer: o.answer }) : null;
server/media/service.ts:383:    run(db, "INSERT INTO study_events (session_id, seq, type, problem_version, detail, idempotency_key, created_at, graded_step, graded_outcome, graded_hash, req_hash, generation, profile_eligible, grant_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)", s.id, s.next_seq, type, cur, elig ? detail : storedDetail(type, detail), o.idempotencyKey ?? null, now(), gStep, gOutcome, gHash, reqHash, gen, elig ? 1 : 0, g?.id ?? null);
server/media/service.ts:392:  return all<{ seq: number; type: string; problem_version: number; detail: string | null }>(db, "SELECT seq, type, problem_version, detail FROM study_events WHERE session_id = ? ORDER BY seq", sessionId);
6:import { adoptCookie, clearPinVerified, clearTabIdentity, hasPinVerified, markPinVerified, readTabIdentity, refreshPinEpoch, sameSubject, storageUsable, writeTabIdentity } from "./tab-identity.ts";
173:  const pinLogin = useRef(false);
182:    clearTabIdentity(); clearPinVerified();
251:      // R8-05: cờ PIN phải khớp đúng gia đình + hạn phiên của cookie hiện tại. Vừa đăng nhập bằng PIN trong chính tab này (pinLogin, trong bộ nhớ) thì khỏi phụ thuộc storage.
252:      const justLoggedIn = pinLogin.current && me.role === "parent";
253:      pinLogin.current = false;
254:      const pinOk = justLoggedIn || hasPinVerified({ familyId: me.familyId, expiresAt: me.expiresAt });
255:      if (adoptCookie(stored, me, typeof window === "undefined" ? "" : window.location.pathname, pinOk) === "lock") {
256:        clearPinVerified();
260:      if (justLoggedIn) markPinVerified({ familyId: me.familyId, epoch: me.expiresAt }); // false (storage chặn): vẫn vào được, F5 sau đó sẽ báo rõ lý do
299:      if ((cur.status === "parent" || cur.status === "child") && sameSubject({ role: cur.status, familyId: cur.status === "child" ? cur.familyId : famId.current, childId: cur.status === "child" ? cur.childId : "" }, me)) {
317:      clearPinVerified();
331:    if (auth.status === "parent") { writeTabIdentity({ role: "parent", familyId: famId.current, childId: "", epoch: auth.expiresAt }); refreshPinEpoch(famId.current, auth.expiresAt); }
499:        try { await api.login(login.trim(), pin); clearTabIdentity(); clearPinVerified(); pinLogin.current = true; changeAccount(); setAuthNotice(null); setTasksLoaded(false); setAuth({ status: "loading" }); await loadAll(); return null; }
505:        try { await api.register(login.trim(), pin, familyName.trim()); clearTabIdentity(); clearPinVerified(); pinLogin.current = true; changeAccount(); setAuthNotice(null); setTasksLoaded(false); setAuth({ status: "loading" }); await loadAll(); return null; }
542:          clearPinVerified(); // R8-05: giao máy cho trẻ: tab này không còn được coi là "ba mẹ đã nhập PIN"
    // scope-exempt: tra khóa idempotency trên MỌI grant để không ghi trùng; bằng chứng của grant khác không được trả lại.
    const prior = get<{ id: string; opportunity_id: string; payload_hash: string; grant_id: string | null }>(db, "SELECT id, opportunity_id, payload_hash, grant_id FROM lrn_attempts WHERE family_id = ? AND child_id = ? AND client_action_id = ?", familyId, childId, input.clientActionId);
    if (prior) {
      if (prior.payload_hash !== hash) throw errors.conflict("idempotency_conflict", "Cùng mã lệnh nhưng nội dung khác");
      if (prior.grant_id !== grant.id) throw errors.conflict("evidence_revoked", "Bằng chứng thuộc lần cấp quyền đã đóng nên không được ghi lại");
      const o = get<{ id: string; source: string; validity_status: string }>(db, "SELECT id, source, validity_status FROM evidence_in_scope WHERE family_id = ? AND child_id = ? AND opportunity_id = ? AND is_current = 1", familyId, childId, prior.opportunity_id);
      return { attemptId: prior.id, opportunityId: prior.opportunity_id, observationId: o?.id ?? null, replayed: true, countsTowardStandard: o?.source === "valid_bank" && o.validity_status === "valid" };
    }
    const tz = input.timezone ?? DEFAULT_TZ;

    // scope-exempt: phiên bản đề của grant khác (hoặc lịch sử) được "nghỉ hưu" (đổi khóa) để grant hiện hành tạo bản ghi riêng; không đọc nội dung của nó.
    let pv = get<PvRow>(db, "SELECT id, source, item_key, variant_group, status, expires_at, grant_id FROM lrn_problem_versions WHERE family_id = ? AND child_id = ? AND problem_version_id = ?", familyId, childId, input.problemVersionId);
    // R8-03: phiên bản đề của grant hiện hành nhưng còn cơ hội/quan sát/lần thử NGOÀI phạm vi (grant NULL/đã đóng, dữ liệu lệch) cũng bị "nghỉ hưu":
    // bản ghi ngoài phạm vi vẫn chiếm khóa duy nhất (cơ hội, quan sát hiện hành, attempt_no) nên không thể ghi chồng lên; bằng chứng mới nằm ở phiên bản đề mới.
    if (pv && (pv.grant_id !== grant.id || hasOutOfScopeRows(db, pv.id))) {
      run(db, "UPDATE lrn_problem_versions SET problem_version_id = problem_version_id || '#retired:' || id WHERE id = ?", pv.id);
      pv = undefined;
    }
    if (!pv) {
      const id = randomUUID();
      const expires = Math.min(input.problemExpiresAt ?? t + DEFAULT_PROBLEM_TTL_MS, t + MAX_RETENTION_MS);
      run(db, "INSERT INTO lrn_problem_versions (id, family_id, child_id, problem_version_id, session_id, source, item_key, variant_group, created_at, expires_at, grant_id) VALUES (?,?,?,?,?,?,?,?,?,?,?)",
        id, familyId, childId, input.problemVersionId, input.sessionId, input.source, input.itemKey, input.variantGroup ?? input.itemKey, t, expires, grant.id);
      pv = { id, source: input.source, item_key: input.itemKey, variant_group: input.variantGroup ?? input.itemKey, status: "active", expires_at: expires, grant_id: grant.id };
    }
    if (pv.status !== "active") throw errors.conflict("stale_problem_version", "Đề đã đổi hoặc bị loại");
    if (pv.expires_at <= t) throw errors.conflict("problem_expired", "Đề đã hết hạn");
    if (pv.source !== input.source || pv.item_key !== input.itemKey) throw errors.conflict("problem_mismatch", "Nguồn hoặc mã bài không khớp phiên bản đề đã ghi");

    let opp = get<OppRow>(db, "SELECT id, indicator, track_id, status FROM evidence_in_scope_opportunities WHERE family_id = ? AND child_id = ? AND pv_id = ? AND step_key = ?", familyId, childId, pv.id, input.stepKey);
    if (!opp) {
      const id = randomUUID();
      run(db, "INSERT INTO lrn_opportunities (id, family_id, child_id, pv_id, step_key, indicator, track_id, step_d, presented_at, grant_id) VALUES (?,?,?,?,?,?,?,?,?,?)",
        id, familyId, childId, pv.id, input.stepKey, input.indicator, input.trackId, input.stepD ?? null, t, grant.id);
      opp = { id, indicator: input.indicator, track_id: input.trackId, status: "open" };
    }
    // R5-05: lần thử đã được máy chủ chấm nhưng đến sau khi cơ hội đã đóng bởi lần đúng đứng trước (gửi bù) được ghi như lần ôn: không đổi quan sát đã có, không gây 409.
    if (opp.status === "closed" && !(opts.allowAfterClose && get(db, "SELECT 1 AS x FROM evidence_in_scope WHERE opportunity_id = ? AND is_current = 1 AND validity_status = 'valid'", opp.id))) throw errors.conflict("opportunity_closed", "Cơ hội này đã đóng");

    const prev = all<AttRow>(db, "SELECT id, attempt_no, outcome, support_before, client_action_id, payload_hash FROM evidence_in_scope_attempts WHERE family_id = ? AND child_id = ? AND opportunity_id = ? ORDER BY attempt_no", familyId, childId, opp.id);
    // Mức hỗ trợ không bao giờ giảm trong một cơ hội.
    const floor = prev.reduce((m, a) => Math.max(m, supportRank(a.support_before)), 0);
    const support = SUPPORT_LEVELS[Math.max(floor, supportRank(input.supportBefore))];
    const attemptId = randomUUID();
    try {
      run(db, "INSERT INTO lrn_attempts (id, family_id, child_id, opportunity_id, attempt_no, client_action_id, payload_hash, event_seq, support_event_seq, outcome, support_before, scored_at, grant_id, generation) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
        attemptId, familyId, childId, opp.id, prev.length + 1, input.clientActionId, hash, input.eventSeq ?? null, input.supportEventSeq ?? null, input.outcome, support, t, grant.id, grant.generation);
    } catch (e) {
      if (e instanceof Error && /UNIQUE/i.test(e.message)) throw errors.conflict("duplicate_event", "Sự kiện bị trùng");
      throw e;
    }
    const attempts: AttRow[] = [...prev, { id: attemptId, attempt_no: prev.length + 1, outcome: input.outcome, support_before: support, client_action_id: input.clientActionId, payload_hash: hash }];
    // R6-05: cơ hội đã đóng (gửi bù/lần ôn) chỉ ghi lần thử như sự kiện ôn: initial_outcome/post_outcome của quan sát đã đóng bất biến.
    const reviewOnly = opp.status === "closed";
    const obsId = reviewOnly
      ? get<{ id: string }>(db, "SELECT id FROM evidence_in_scope WHERE family_id = ? AND child_id = ? AND opportunity_id = ? AND is_current = 1", familyId, childId, opp.id)?.id ?? null
      : upsertObservation(db, familyId, childId, opp, pv, attempts, t, tz, grant, input.exclusionReason);
    if (!reviewOnly && (input.closes || input.exclusionReason)) run(db, "UPDATE lrn_opportunities SET status = 'closed', closed_at = ? WHERE id = ?", t, opp.id);
    bumpEpoch(db, familyId, childId);
    const o = obsId ? get<{ source: string; validity_status: string }>(db, "SELECT source, validity_status FROM evidence_in_scope WHERE id = ?", obsId) : undefined;
    return { attemptId, opportunityId: opp.id, observationId: obsId, replayed: false, countsTowardStandard: o?.source === "valid_bank" && o.validity_status === "valid" };
  });
}

/** scope-exempt: có dòng con của phiên bản đề nằm ngoài phạm vi bằng chứng hiện hành (so với các view evidence_in_scope*) hay không. */
function hasOutOfScopeRows(db: Db, pvId: string): boolean {
../docs/reports\danh-gia-codex-nguoi-a-vong8.md:71:**Yêu cầu sửa:** Tách phiên bản đề theo grant trước khi dọn, bảo toàn quan hệ cha–con và kiểm thử migration với nhiều grant trên cùng đề.
../docs/reports\danh-gia-codex-nguoi-a-vong8.md:101:- `server/db/migrations/400_learning.sql:91–96`
../docs/reports\danh-gia-codex-nguoi-a-vong8.md:148:- `server/db/migrations/880_evidence_scope.sql:7–22`
../docs/reports\danh-gia-codex-nguoi-a-vong8.md:245:1. **P0:** Sửa migration 880 để bảo toàn bằng chứng hợp lệ thuộc nhiều grant.
../docs/reports\danh-gia-codex-nguoi-a-vong8.md:249:5. Bổ sung test hồi quy R8, chạy lại trên cả DB mới và DB nâng cấp. Đo hiệu năng migration trước khi dùng dữ liệu lịch sử lớn.

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "Set-Location web; rg -n 'detail|graded_' server/media/service.ts server/consent/service.ts server/learning/purge.ts; rg -n 'pinLogin|Verified|PinEpoch|adoptCookie|sameSubject' lib/store.tsx; Get-Content server/learning/verify.ts -Encoding utf8 | Select-Object -Skip 70 -First 36; rg -n 'test\\(|readdir' tests/server-round8.test.ts; rg -n 'eventSeq|sessionId' server/learning/service.ts | Select-Object -First 10; Get-ChildItem server/db/migrations -Name | Select-Object -Last 5" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 130ms:
server/learning/purge.ts:8: * R4-02/R4-05: dữ liệu chấm gắn vào sự kiện attempt (study_events.graded_*, req_hash) cũng thuộc mục đích learning_profile nên bị xóa,
server/learning/purge.ts:17:    deleted += run(db, `UPDATE study_events SET graded_step = NULL, graded_outcome = NULL, graded_hash = NULL, req_hash = NULL
server/learning/purge.ts:18:      WHERE (graded_step IS NOT NULL OR graded_outcome IS NOT NULL OR graded_hash IS NOT NULL OR req_hash IS NOT NULL)
server/learning/purge.ts:20:    // R7-04/R8-02: kết quả của lần thử còn nằm trong detail của sự kiện attempt: đặt NULL MỌI giá trị (không chỉ ok/wrong), giữ sự kiện cho hướng dẫn.
server/learning/purge.ts:21:    deleted += run(db, `UPDATE study_events SET detail = NULL WHERE type = 'attempt' AND detail IS NOT NULL
server/media/service.ts:230:        run(db, "INSERT INTO study_events (session_id, seq, type, problem_version, detail, created_at) VALUES (?, ?, 'problem_edited', ?, NULL, ?)", s.id, s.next_seq, version, t);
server/media/service.ts:320:    run(db, "INSERT INTO study_events (session_id, seq, type, problem_version, detail, created_at, generation, profile_eligible, grant_id) VALUES (?, 1, 'started', ?, NULL, ?, ?, ?, ?)", id, pv.version, t, gen, elig, g?.id ?? null);
server/media/service.ts:326: * R8-02: tập `detail` cố định theo từng loại sự kiện (mã ngắn, không phải văn bản tự do). Mã ngoài tập bị từ chối 422 để máy chủ không bao giờ
server/media/service.ts:336:const storedDetail = (type: string, detail: string | null): string | null => (type === "attempt" ? null : detail);
server/media/service.ts:339:export function appendEvent(db: Db, p: Principal, sessionId: string, o: { type: unknown; problemVersion: unknown; detail?: unknown; idempotencyKey?: string | null; answer?: unknown; stepKey?: unknown }) {
server/media/service.ts:344:  if (o.detail !== undefined && o.detail !== null && (typeof o.detail !== "string" || !/^[\w.:-]{1,64}$/.test(o.detail))) throw errors.unprocessable("validation_failed", "detail chỉ là mã ngắn");
server/media/service.ts:345:  if (typeof o.detail === "string" && !(DETAIL_CODES[type] ?? []).includes(o.detail)) throw errors.unprocessable("validation_failed", "detail không thuộc tập mã của loại sự kiện này");
server/media/service.ts:350:    const detail = (o.detail as string | null | undefined) ?? null;
server/media/service.ts:353:      const prev = get<{ seq: number; type: string; problem_version: number; detail: string | null; req_hash: string | null; graded_hash: string | null; profile_eligible: number }>(db, "SELECT seq, type, problem_version, detail, req_hash, graded_hash, profile_eligible FROM study_events WHERE session_id = ? AND idempotency_key = ?", s.id, o.idempotencyKey);
server/media/service.ts:356:        // R6-04: sự kiện tạo khi không có grant không lưu req_hash và detail đúng/sai; so theo dạng đã loại bỏ.
server/media/service.ts:357:        const same = prev.type === type && prev.problem_version === o.problemVersion && prev.detail === (prev.profile_eligible === 1 ? detail : storedDetail(type, detail))
server/media/service.ts:358:          && (prev.req_hash === null && prev.profile_eligible !== 1 ? true : prev.req_hash !== null ? prev.req_hash === requestHash(s.id, { type, problemVersion: o.problemVersion, detail, stepKey: o.stepKey, answer: o.answer })
server/media/service.ts:381:    // R6-04: không có grant thì không lưu req_hash (băm đáp án) và không lưu detail đúng/sai.
server/media/service.ts:382:    const reqHash = elig ? requestHash(s.id, { type, problemVersion: o.problemVersion as number, detail, stepKey: o.stepKey, answer: o.answer }) : null;
server/media/service.ts:383:    run(db, "INSERT INTO study_events (session_id, seq, type, problem_version, detail, idempotency_key, created_at, graded_step, graded_outcome, graded_hash, req_hash, generation, profile_eligible, grant_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)", s.id, s.next_seq, type, cur, elig ? detail : storedDetail(type, detail), o.idempotencyKey ?? null, now(), gStep, gOutcome, gHash, reqHash, gen, elig ? 1 : 0, g?.id ?? null);
server/media/service.ts:392:  return all<{ seq: number; type: string; problem_version: number; detail: string | null }>(db, "SELECT seq, type, problem_version, detail FROM study_events WHERE session_id = ? ORDER BY seq", sessionId);
server/consent/service.ts:247:  if (step === "learning") n += get<{ n: number }>(db, "SELECT COUNT(*) AS n FROM study_events e JOIN study_sessions ss ON ss.id = e.session_id WHERE ss.child_id = ? AND (e.graded_hash IS NOT NULL OR e.graded_outcome IS NOT NULL OR e.graded_step IS NOT NULL OR e.req_hash IS NOT NULL OR (e.type = 'attempt' AND e.detail IS NOT NULL))", a.childId)?.n ?? 0;
6:import { adoptCookie, clearPinVerified, clearTabIdentity, hasPinVerified, markPinVerified, readTabIdentity, refreshPinEpoch, sameSubject, storageUsable, writeTabIdentity } from "./tab-identity.ts";
173:  const pinLogin = useRef(false);
182:    clearTabIdentity(); clearPinVerified();
251:      // R8-05: cờ PIN phải khớp đúng gia đình + hạn phiên của cookie hiện tại. Vừa đăng nhập bằng PIN trong chính tab này (pinLogin, trong bộ nhớ) thì khỏi phụ thuộc storage.
252:      const justLoggedIn = pinLogin.current && me.role === "parent";
253:      pinLogin.current = false;
254:      const pinOk = justLoggedIn || hasPinVerified({ familyId: me.familyId, expiresAt: me.expiresAt });
255:      if (adoptCookie(stored, me, typeof window === "undefined" ? "" : window.location.pathname, pinOk) === "lock") {
256:        clearPinVerified();
260:      if (justLoggedIn) markPinVerified({ familyId: me.familyId, epoch: me.expiresAt }); // false (storage chặn): vẫn vào được, F5 sau đó sẽ báo rõ lý do
299:      if ((cur.status === "parent" || cur.status === "child") && sameSubject({ role: cur.status, familyId: cur.status === "child" ? cur.familyId : famId.current, childId: cur.status === "child" ? cur.childId : "" }, me)) {
317:      clearPinVerified();
331:    if (auth.status === "parent") { writeTabIdentity({ role: "parent", familyId: famId.current, childId: "", epoch: auth.expiresAt }); refreshPinEpoch(famId.current, auth.expiresAt); }
499:        try { await api.login(login.trim(), pin); clearTabIdentity(); clearPinVerified(); pinLogin.current = true; changeAccount(); setAuthNotice(null); setTasksLoaded(false); setAuth({ status: "loading" }); await loadAll(); return null; }
505:        try { await api.register(login.trim(), pin, familyName.trim()); clearTabIdentity(); clearPinVerified(); pinLogin.current = true; changeAccount(); setAuthNotice(null); setTasksLoaded(false); setAuth({ status: "loading" }); await loadAll(); return null; }
542:          clearPinVerified(); // R8-05: giao máy cho trẻ: tab này không còn được coi là "ba mẹ đã nhập PIN"
  if (att && (att.type !== "attempt" || att.problem_version !== version)) throw errors.conflict("event_mismatch", "Sự kiện không phải lần thử của phiên bản đề này");
  if (!att) return unverified(base);
  // N-05: một lần thử chỉ được chấm một lần cho mỗi bước (trừ gửi lại đúng clientActionId): không gắn đáp án mới vào lần thử đã có quan sát.
  // scope-exempt: chỉ kiểm sự tồn tại của khóa idempotency (recordObservation từ chối nếu thuộc grant khác).
  const replay = get(db, "SELECT 1 AS x FROM lrn_attempts WHERE family_id = ? AND child_id = ? AND client_action_id = ?", p.familyId, childId ?? "", input.clientActionId);
  if (!replay && get(db, `SELECT 1 AS x FROM evidence_in_scope_attempts a JOIN evidence_in_scope_opportunities o ON o.id = a.opportunity_id JOIN evidence_in_scope_problem_versions lpv ON lpv.id = o.pv_id
    WHERE a.family_id = ? AND a.child_id = ? AND lpv.session_id = ? AND a.event_seq = ? AND o.step_key = ?`, p.familyId, childId ?? "", ss.id, att.seq, input.stepKey)) {
    throw errors.conflict("attempt_already_scored", "Lần thử này đã được ghi nhận");
  }
  // Mọi gợi ý/lời giải đã ghi cho đề này tới lúc gửi đều tính (kể cả sau sự kiện thử): đáp án gửi sau khi xem lời giải không phải lần đầu độc lập.
  const before = all<{ seq: number; type: string; detail: string | null }>(db, "SELECT seq, type, detail FROM study_events WHERE session_id = ? AND problem_version = ? AND grant_id IS ? AND generation = ? ORDER BY seq", ss.id, version, evGrant, gen); // R6-04: chỉ tính hỗ trợ của chính grant/thế hệ này
  const sup = supportFromEvents(before);
  const support = SUPPORT_LEVELS[Math.max(sup.level, supportRank(input.supportBefore))] as SupportLevel;
  const verifiedBase: Partial<ObservationInput> = { ...base, supportBefore: support, supportEventSeq: sup.seq };

  // Nguồn chuẩn: itemKey phải là bài trong kho máy chủ, đề đang giữ phải đúng là câu hỏi của bài đó, và máy chủ tự chấm.
  // Nguồn chuẩn do server cấp: mã bài trong kho đã gắn vào phiên bản đề lúc tạo (bank_item_id), không suy từ nội dung trùng.
  const id = /^bank-(.+)$/.exec(input.itemKey)?.[1];
  const item: Item | undefined = id && pv.bank_item_id === id ? bank.find((b) => b.id === id) : undefined;
  const skill = input.stepKey === "plan" ? 0 : input.stepKey === "calc" ? 1 : undefined;
  let text = "";
  try { text = pv.status === "current" ? (JSON.parse(pv.content_json) as { text?: string }).text ?? "" : ""; } catch { /* rỗng */ }
  if (!item || skill === undefined || answer === undefined || answer === "" || norm(text) !== norm(item.question)) {
    return { verifiedBank: false, input: { ...input, ...verifiedBase, source: src, itemKey: base.itemKey!, variantGroup: undefined, closes: input.closes } as ObservationInput };
  }
  const regroup = item.level === 1 && item.op !== "×";
  const indicator = skill === 0 ? `PLAN.${OP_CODE[item.op]}` : `CALC.${OP_CODE[item.op]}${regroup ? "_REGROUP" : ""}`;
  const stepD = `D${item.level + 1}`;
  const step = skill === 0 ? "plan" : "calc";
  const correct = gradeAnswer(item, step, answer) === "correct";
  // R3-04: kết quả chấm gắn bất biến vào sự kiện attempt lúc tạo. Quan sát phải khớp đúng đáp án đó; sự kiện không có bản chấm thì không vào mẫu chuẩn.
  if (att.graded_hash === null || att.graded_step === null || att.graded_outcome === null) {
    return { verifiedBank: false, input: { ...input, ...verifiedBase, source: src, itemKey: base.itemKey!, variantGroup: undefined, closes: input.closes } as ObservationInput };
  }
  if (!isGradeStep(att.graded_step) || att.graded_step !== step || att.graded_hash !== answerHash(`${ss.id}#${att.seq}`, step, answer) || att.graded_outcome !== (correct ? "correct" : "incorrect")) {
    throw errors.conflict("attempt_answer_mismatch", "Đáp án không khớp lần thử đã ghi");
4:import { readdirSync, readFileSync } from "node:fs";
76:test("R8-01: một phiên bản đề có cơ hội của G1 (đóng) và G2 (mở), MẤT phiên nguồn: giữ bằng chứng G2, chỉ xóa G1", () => {
87:test("R8-01: cùng dữ liệu nhưng CÒN phiên nguồn: G2 vào phạm vi cùng phiên bản đề cùng grant; cơ hội G1 chuyển sang bản sao nghỉ hưu", () => {
103:test("R8-01: view cơ hội bắt buộc phiên bản đề cha cùng grant (dữ liệu lệch bị loại khỏi phạm vi)", () => {
112:test("R8-01: không grant nào mở: không còn bằng chứng nào trong phạm vi nhưng vẫn không mất dòng khi còn phiên nguồn; mỗi grant một phiên bản đề", () => {
121:test("R8-02: detail ngoài tập mã của từng loại sự kiện bị 422 (có grant)", async () => {
130:test("R8-02: không có grant: không lưu BẤT KỲ mã kết quả nào; mã lạ vẫn 422; xóa hồ sơ kiểm hậu điều kiện cho mọi giá trị còn lại", async () => {
140:test("R8-02: xóa learning_profile đặt NULL mọi detail của attempt (kể cả mã lạ cũ) và hậu điều kiện không cho báo done khi còn sót", async () => {
156:test("R8-03: quan sát ngoài phạm vi (grant NULL) chiếm khóa duy nhất: học tiếp KHÔNG 500, bằng chứng mới vào hồ sơ", async () => {
169:test("R8-03: lần thử và cơ hội ngoài phạm vi (grant NULL) cũng không gây 500", async () => {
180:test("R8-04: eventSeq không tồn tại bị 404 TRƯỚC khi tạo bản ghi; attempt đúng thật sau đó vẫn 201 và vào mẫu chuẩn", async () => {
191:test("R8-04: eventSeq trỏ tới sự kiện không phải attempt: 409 event_mismatch, không tạo bản ghi", async () => {
201:test("R8-06: khóa ngoại con của quan sát/tranh chấp/nguồn ảnh chụp có chỉ mục (xóa lần thử không quét toàn bảng); migration không còn truy vấn con tương quan", () => {
211:test("R8-06: nâng cấp 880 trên DB giả 6000 cơ hội xong trong thời gian hợp lý (đo thật 50 000 quan sát: xem báo cáo)", () => {
28:  sessionId: string;
39:  eventSeq?: number;
80:    sessionId: idField(b.sessionId, "sessionId"),
91:    eventSeq: optInt(b.eventSeq, "eventSeq", 1, 10_000),
165:        id, familyId, childId, input.problemVersionId, input.sessionId, input.source, input.itemKey, input.variantGroup ?? input.itemKey, t, expires, grant.id);
189:        attemptId, familyId, childId, opp.id, prev.length + 1, input.clientActionId, hash, input.eventSeq ?? null, input.supportEventSeq ?? null, input.outcome, support, t, grant.id, grant.generation);
379:export function projectFootprint(db: Db, p: Principal, sessionId: string, childId?: string) {
386:     ORDER BY ob.seq`, scope.familyId, scope.childId, sessionId, now());
840_round4_grading_revocation.sql
850_cancel_unproven_jobs.sql
860_evidence_generation.sql
870_learning_grants.sql
880_evidence_scope.sql

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "Set-Location web; rg -n 'pinLogin|Verified|PinEpoch|adoptCookie|sameSubject' lib/store.tsx; Get-Content server/learning/verify.ts -Encoding utf8 | Select-Object -Skip 70 -First 11; Get-Content tests/server-round8.test.ts -Encoding utf8 | Select-Object -Skip 139 -First 16; Get-Content app/api/learning/events/route.ts -Encoding utf8; rg -n 'B13a|880' ../docs/24-ke-hoach-nguoi-a.md; node --test tests/tab-identity.test.ts | Select-Object -Last 9" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 272ms:
6:import { adoptCookie, clearPinVerified, clearTabIdentity, hasPinVerified, markPinVerified, readTabIdentity, refreshPinEpoch, sameSubject, storageUsable, writeTabIdentity } from "./tab-identity.ts";
173:  const pinLogin = useRef(false);
182:    clearTabIdentity(); clearPinVerified();
251:      // R8-05: cờ PIN phải khớp đúng gia đình + hạn phiên của cookie hiện tại. Vừa đăng nhập bằng PIN trong chính tab này (pinLogin, trong bộ nhớ) thì khỏi phụ thuộc storage.
252:      const justLoggedIn = pinLogin.current && me.role === "parent";
253:      pinLogin.current = false;
254:      const pinOk = justLoggedIn || hasPinVerified({ familyId: me.familyId, expiresAt: me.expiresAt });
255:      if (adoptCookie(stored, me, typeof window === "undefined" ? "" : window.location.pathname, pinOk) === "lock") {
256:        clearPinVerified();
260:      if (justLoggedIn) markPinVerified({ familyId: me.familyId, epoch: me.expiresAt }); // false (storage chặn): vẫn vào được, F5 sau đó sẽ báo rõ lý do
299:      if ((cur.status === "parent" || cur.status === "child") && sameSubject({ role: cur.status, familyId: cur.status === "child" ? cur.familyId : famId.current, childId: cur.status === "child" ? cur.childId : "" }, me)) {
317:      clearPinVerified();
331:    if (auth.status === "parent") { writeTabIdentity({ role: "parent", familyId: famId.current, childId: "", epoch: auth.expiresAt }); refreshPinEpoch(famId.current, auth.expiresAt); }
499:        try { await api.login(login.trim(), pin); clearTabIdentity(); clearPinVerified(); pinLogin.current = true; changeAccount(); setAuthNotice(null); setTasksLoaded(false); setAuth({ status: "loading" }); await loadAll(); return null; }
505:        try { await api.register(login.trim(), pin, familyName.trim()); clearTabIdentity(); clearPinVerified(); pinLogin.current = true; changeAccount(); setAuthNotice(null); setTasksLoaded(false); setAuth({ status: "loading" }); await loadAll(); return null; }
542:          clearPinVerified(); // R8-05: giao máy cho trẻ: tab này không còn được coi là "ba mẹ đã nhập PIN"
  if (att && (att.type !== "attempt" || att.problem_version !== version)) throw errors.conflict("event_mismatch", "Sự kiện không phải lần thử của phiên bản đề này");
  if (!att) return unverified(base);
  // N-05: một lần thử chỉ được chấm một lần cho mỗi bước (trừ gửi lại đúng clientActionId): không gắn đáp án mới vào lần thử đã có quan sát.
  // scope-exempt: chỉ kiểm sự tồn tại của khóa idempotency (recordObservation từ chối nếu thuộc grant khác).
  const replay = get(db, "SELECT 1 AS x FROM lrn_attempts WHERE family_id = ? AND child_id = ? AND client_action_id = ?", p.familyId, childId ?? "", input.clientActionId);
  if (!replay && get(db, `SELECT 1 AS x FROM evidence_in_scope_attempts a JOIN evidence_in_scope_opportunities o ON o.id = a.opportunity_id JOIN evidence_in_scope_problem_versions lpv ON lpv.id = o.pv_id
    WHERE a.family_id = ? AND a.child_id = ? AND lpv.session_id = ? AND a.event_seq = ? AND o.step_key = ?`, p.familyId, childId ?? "", ss.id, att.seq, input.stepKey)) {
    throw errors.conflict("attempt_already_scored", "Lần thử này đã được ghi nhận");
  }
  // Mọi gợi ý/lời giải đã ghi cho đề này tới lúc gửi đều tính (kể cả sau sự kiện thử): đáp án gửi sau khi xem lời giải không phải lần đầu độc lập.
  const before = all<{ seq: number; type: string; detail: string | null }>(db, "SELECT seq, type, detail FROM study_events WHERE session_id = ? AND problem_version = ? AND grant_id IS ? AND generation = ? ORDER BY seq", ss.id, version, evGrant, gen); // R6-04: chỉ tính hỗ trợ của chính grant/thế hệ này
test("R8-02: xóa learning_profile đặt NULL mọi detail của attempt (kể cả mã lạ cũ) và hậu điều kiện không cho báo done khi còn sót", async () => {
  const L = await lessonSetup();
  att(L.p, L.ss, "17"); att(L.p, L.ss, "5");
  media.appendEvent(db, L.p, L.ss.id, { type: "attempt", problemVersion: 1, detail: "after_solution" });
  run(db, "UPDATE study_events SET detail = 'answer:17' WHERE session_id = ? AND seq = 2", L.ss.id); // dữ liệu lệch/cũ: mã ngoài tập
  advance();
  const parent = await L.parent();
  const stub = { ...defaultRegistry(), learning: async () => ({ deleted: 1 }) }; // bước giả không xóa gì
  const bad = c.createDeletionRequest(db, parent, L.s.childId, { scope: "learning_profile" });
  assert.notEqual((await c.processDeletion(db, bad.id, stub)).status, "done", "còn detail của attempt thì không báo done");
  assert.equal((await c.processDeletion(db, bad.id)).status, "done");
  assert.equal(cnt("SELECT COUNT(*) AS n FROM study_events WHERE session_id = ? AND type = 'attempt' AND detail IS NOT NULL", L.ss.id), 0);
  assert.equal(cnt("SELECT COUNT(*) AS n FROM study_events WHERE session_id = ? AND type = 'attempt'", L.ss.id), 3);
});

// ---------------------------------------------------------------- R8-03
import { getDb, tx } from "../../../../server/db/index.ts";
import { json, readJson, route } from "../../../../server/http.ts";
import { requirePrincipal } from "../../../../server/auth/principal.ts";
import { hashInput, parseInput, recordObservation } from "../../../../server/learning/service.ts";
import { verifyClientObservation } from "../../../../server/learning/verify.ts";

export const dynamic = "force-dynamic";

/**
 * Nhận sự kiện lần thử. Scope lấy từ phiên trẻ + đồng ý learning_profile; mọi familyId/childId/purpose trong body bị bỏ qua.
 * H-01: source/outcome/supportBefore/indicator do trình duyệt khai KHÔNG được tin. Máy chủ xác minh với phiên hỏi bài, sự kiện
 * và kho bài; muốn vào mẫu chuẩn phải gửi thêm `answer` (không được lưu) để máy chủ tự chấm. Không xác minh được => chỉ "supporting".
 */
export const POST = route(async (req) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "child", purpose: "learning_profile" }, db);
  const body = await readJson(req);
  const payloadHash = hashInput(parseInput(body)); // R3-06: băm payload bất biến do client khai, không phải giá trị server suy ra
  const r = tx(db, () => {
    const { input, prior, verifiedBank, grantId } = verifyClientObservation(db, p, body);
    // R4-03/R5-05: lần thử đã chấm trước đó vào hồ sơ trước, theo thứ tự seq trong cùng giao dịch; lần đúng sau lần đầu là lần ôn, không đóng cơ hội lần hai.
    for (const pi of prior ?? []) recordObservation(db, p, pi, { allowAfterClose: true, grantId });
    return recordObservation(db, p, input, { payloadHash, allowAfterClose: verifiedBank, grantId });
  });
  return json({ attempt_id: r.attemptId, opportunity_id: r.opportunityId, observation_id: r.observationId, replayed: r.replayed, counts_toward_standard: r.countsTowardStandard }, { status: r.replayed ? 200 : 201 });
});
23:| Ảnh, ngữ cảnh, xóa | B10i, B12a, B13a | `server/media`, `server/context`, `server/consent`, `app/api/media`, `app/api/consent` |
✔ R8-05: storage bị chặn: markPinVerified báo false, không ném lỗi; storageUsable false (0.4117ms)
ℹ tests 11
ℹ suites 0
ℹ pass 11
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 117.7366

codex
Mình thấy migration 880 đã tách phiên bản đề theo grant. Mình sẽ kiểm tra thêm đường nâng cấp từ DB đã chạy 880 cũ và các trường hợp gửi thiếu thông tin sự kiện. Để giữ đúng chế độ chỉ đọc, mình sẽ chạy SQLite trong bộ nhớ và thay bước tạo thư mục tạm của bộ test trong tiến trình kiểm tra.
exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "Set-Location web; @'
import {registerHooks} from 'node:module';
import {readFileSync} from 'node:fs';
registerHooks({load(url,ct,next){
if(url.endsWith('/helpers-a.ts')||url.endsWith('/server-round8.test.ts')){
let source=readFileSync(new URL(url),'utf8').replace('mkdtempSync(join(tmpdir(), \"lac-media-\"))','\"unused\"');
if(url.endsWith('/server-round8.test.ts'))source+='\\n'+extra;
return {format:'module-typescript',source,shortCircuit:true}}
return next(url,ct)}});
const extra=\"for(const kind of ['noSeq','noSession','noAnswer','wrongKey']){\\nconst L=await lessonSetup();\\nconst a=att(L.p,L.ss,'17');\\nconst r=await L.post(kind==='noSeq'?{}:kind==='noSession'?{eventSeq:999}:kind==='noAnswer'?{eventSeq:a.seq}:{eventSeq:a.seq,itemKey:'bank-2'},L.s.child,kind==='noSession'?'missing_session_123':L.ss.id);\\nconst b=att(L.p,L.ss,'17');\\nconst z=await L.post({eventSeq:b.seq,answer:'17'});\\nconsole.log(kind,r.status,z.status,await z.text())}\\nconst L=await lessonSetup();\\nmedia.appendEvent(db,L.p,L.ss.id,{type:'hint',problemVersion:1,detail:'l1'});\\nrun(db,\\\"UPDATE study_events SET detail='answer:17' WHERE session_id=? AND type='hint'\\\",L.ss.id);\\nadvance();\\nconst job=c.createDeletionRequest(db,await L.parent(),L.s.childId,{scope:'learning_profile'});\\nconsole.log((await c.processDeletion(db,job.id)).status,rows(db,\\\"SELECT type, detail FROM study_events WHERE detail='answer:17'\\\"));\\nconst old=mixedDb({sessionLost:true});migrate(old);old.exec(\\\"UPDATE schema_migrations SET checksum='previous' WHERE version=880\\\");try{migrate(old)}catch(e){console.log(e.message)}\";
await import('./tests/server-round8.test.ts');
'@ | node --input-type=module" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 exited 1 in 797ms:
✔ R8-01: một phiên bản đề có cơ hội của G1 (đóng) và G2 (mở), MẤT phiên nguồn: giữ bằng chứng G2, chỉ xóa G1 (15.9782ms)
✔ R8-01: cùng dữ liệu nhưng CÒN phiên nguồn: G2 vào phạm vi cùng phiên bản đề cùng grant; cơ hội G1 chuyển sang bản sao nghỉ hưu (13.6548ms)
✔ R8-01: view cơ hội bắt buộc phiên bản đề cha cùng grant (dữ liệu lệch bị loại khỏi phạm vi) (13.7027ms)
✔ R8-01: không grant nào mở: không còn bằng chứng nào trong phạm vi nhưng vẫn không mất dòng khi còn phiên nguồn; mỗi grant một phiên bản đề (13.0473ms)
noSeq 201 409 {"error":{"code":"problem_mismatch","message":"Nguồn hoặc mã bài không khớp phiên bản đề đã ghi"}}
✔ R8-02: detail ngoài tập mã của từng loại sự kiện bị 422 (có grant) (41.3057ms)
noSession 201 409 {"error":{"code":"problem_mismatch","message":"Nguồn hoặc mã bài không khớp phiên bản đề đã ghi"}}
noAnswer 201 409 {"error":{"code":"problem_mismatch","message":"Nguồn hoặc mã bài không khớp phiên bản đề đã ghi"}}
wrongKey 201 409 {"error":{"code":"problem_mismatch","message":"Nguồn hoặc mã bài không khớp phiên bản đề đã ghi"}}
✔ R8-02: không có grant: không lưu BẤT KỲ mã kết quả nào; mã lạ vẫn 422; xóa hồ sơ kiểm hậu điều kiện cho mọi giá trị còn lại (114.9729ms)
done [
  { type: 'hint', detail: 'answer:17' },
  { type: 'attempt', detail: 'answer:17' }
]
Migration 880_evidence_scope.sql đã áp dụng nhưng nội dung bị đổi
✔ R8-02: xóa learning_profile đặt NULL mọi detail của attempt (kể cả mã lạ cũ) và hậu điều kiện không cho báo done khi còn sót (86.7945ms)
✔ R8-03: quan sát ngoài phạm vi (grant NULL) chiếm khóa duy nhất: học tiếp KHÔNG 500, bằng chứng mới vào hồ sơ (39.5302ms)
✔ R8-03: lần thử và cơ hội ngoài phạm vi (grant NULL) cũng không gây 500 (40.3009ms)
✔ R8-04: eventSeq không tồn tại bị 404 TRƯỚC khi tạo bản ghi; attempt đúng thật sau đó vẫn 201 và vào mẫu chuẩn (36.364ms)
✔ R8-04: eventSeq trỏ tới sự kiện không phải attempt: 409 event_mismatch, không tạo bản ghi (33.4492ms)
✔ R8-06: khóa ngoại con của quan sát/tranh chấp/nguồn ảnh chụp có chỉ mục (xóa lần thử không quét toàn bảng); migration không còn truy vấn con tương quan (0.4188ms)
✖ R8-06: nâng cấp 880 trên DB giả 6000 cơ hội xong trong thời gian hợp lý (đo thật 50 000 quan sát: xem báo cáo) (115.0744ms)
ℹ tests 13
ℹ suites 0
ℹ pass 12
ℹ fail 1
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 589.2741

✖ failing tests:

test at tests\server-round8.test.ts:211:1
✖ R8-06: nâng cấp 880 trên DB giả 6000 cơ hội xong trong thời gian hợp lý (đo thật 50 000 quan sát: xem báo cáo) (115.0744ms)
  Error: unable to open database file
      at file:///C:/Users/Admin/Downloads/3%20chang%20linh%20ngu%20lam/web/server/db/index.ts:67:10
      at tx (file:///C:/Users/Admin/Downloads/3%20chang%20linh%20ngu%20lam/web/server/db/index.ts:80:15)
      at migrate (file:///C:/Users/Admin/Downloads/3%20chang%20linh%20ngu%20lam/web/server/db/index.ts:59:3)
      at TestContext.<anonymous> (file:///C:/Users/Admin/Downloads/3%20chang%20linh%20ngu%20lam/web/tests/server-round8.test.ts:224:3)
      at Test.runInAsyncScope (node:async_hooks:227:14)
      at Test.run (node:internal/test_runner/test:1306:25)
      at Test.processPendingSubtests (node:internal/test_runner/test:897:18)
      at Test.postRun (node:internal/test_runner/test:1447:19)
      at Test.run (node:internal/test_runner/test:1372:12)
      at async Test.processPendingSubtests (node:internal/test_runner/test:897:7) {
    code: 'ERR_SQLITE_ERROR',
    errcode: 14,
    errstr: 'unable to open database file'
  }

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "Set-Location web; Get-Content server/learning/service.ts -Encoding utf8 | Select-Object -Skip 207 -First 18; Get-Content server/learning/verify.ts -Encoding utf8 | Select-Object -Last 31; rg -n 'R8-05|parent' tests/tab-identity.test.ts; rg -n 'detail:|detail =' 'app/(child)/hoi-bai' lib/lesson.ts; Get-Content server/media/service.ts -Encoding utf8 | Select-Object -Skip 328 -First 9; rg -n 'grant|attempt' server/db/migrations/870*; Get-ChildItem ../docs/reports -Name | Select-Object -Last 12" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 114ms:
function hasOutOfScopeRows(db: Db, pvId: string): boolean {
  return get(db, `SELECT 1 AS x FROM lrn_opportunities o /* scope-exempt */ WHERE o.pv_id = ? AND (
      NOT EXISTS (SELECT 1 FROM evidence_in_scope_opportunities v WHERE v.id = o.id)
      OR EXISTS (SELECT 1 FROM lrn_observations ob /* scope-exempt */ WHERE ob.opportunity_id = o.id AND NOT EXISTS (SELECT 1 FROM evidence_in_scope v WHERE v.id = ob.id))
      OR EXISTS (SELECT 1 FROM lrn_attempts a /* scope-exempt */ WHERE a.opportunity_id = o.id AND NOT EXISTS (SELECT 1 FROM evidence_in_scope_attempts v WHERE v.id = a.id))) LIMIT 1`, pvId) !== undefined;
}

/** Suy quan sát từ các lần thử: initial = lần chấm được đầu tiên NẾU chưa có hỗ trợ; post = lần chấm được cuối sau hỗ trợ. */
function upsertObservation(db: Db, familyId: string, childId: string, opp: OppRow, pv: PvRow, attempts: AttRow[], t: number, tz: string, grant: Grant, exclusion?: ExclusionReason): string | null {
  const scorable = attempts.filter((a) => a.outcome !== "unscorable");
  if (scorable.length === 0) return null;
  const first = scorable[0];
  const hasInitial = first.support_before === "none";
  const post = [...scorable].reverse().find((a) => a.support_before !== "none" && (!hasInitial || a.attempt_no > first.attempt_no));
  const initialOutcome = hasInitial ? first.outcome : "unobserved";
  const postOutcome = post ? post.outcome : "unobserved";
  const upto = post ? post.attempt_no : first.attempt_no;
  const support = SUPPORT_LEVELS[scorable.filter((a) => a.attempt_no <= upto).reduce((m, a) => Math.max(m, supportRank(a.support_before)), 0)];
  const regroup = item.level === 1 && item.op !== "×";
  const indicator = skill === 0 ? `PLAN.${OP_CODE[item.op]}` : `CALC.${OP_CODE[item.op]}${regroup ? "_REGROUP" : ""}`;
  const stepD = `D${item.level + 1}`;
  const step = skill === 0 ? "plan" : "calc";
  const correct = gradeAnswer(item, step, answer) === "correct";
  // R3-04: kết quả chấm gắn bất biến vào sự kiện attempt lúc tạo. Quan sát phải khớp đúng đáp án đó; sự kiện không có bản chấm thì không vào mẫu chuẩn.
  if (att.graded_hash === null || att.graded_step === null || att.graded_outcome === null) {
    return { verifiedBank: false, input: { ...input, ...verifiedBase, source: src, itemKey: base.itemKey!, variantGroup: undefined, closes: input.closes } as ObservationInput };
  }
  if (!isGradeStep(att.graded_step) || att.graded_step !== step || att.graded_hash !== answerHash(`${ss.id}#${att.seq}`, step, answer) || att.graded_outcome !== (correct ? "correct" : "incorrect")) {
    throw errors.conflict("attempt_answer_mismatch", "Đáp án không khớp lần thử đã ghi");
  }
  // R4-03: các lần thử đã chấm trước lần này (cùng phiên, đề, bước) mà hồ sơ chưa có. Ghi theo seq của máy chủ, không theo thứ tự client gửi.
  const missing = all<{ seq: number; graded_outcome: string }>(db, `SELECT e.seq, e.graded_outcome FROM study_events e
    WHERE e.session_id = ? AND e.type = 'attempt' AND e.problem_version = ? AND e.graded_step = ? AND e.graded_outcome IS NOT NULL AND e.seq < ? AND e.generation = ? AND e.profile_eligible = 1 AND e.grant_id = ?
      AND NOT EXISTS (SELECT 1 FROM evidence_in_scope_attempts a JOIN evidence_in_scope_opportunities o ON o.id = a.opportunity_id JOIN evidence_in_scope_problem_versions lpv ON lpv.id = o.pv_id
        WHERE a.family_id = ? AND a.child_id = ? AND lpv.session_id = ? AND a.event_seq = e.seq AND o.step_key = ?)
    ORDER BY e.seq`, ss.id, version, step, att.seq, gen, grant.id, p.familyId, childId ?? "", ss.id, input.stepKey);
  const prior: ObservationInput[] = missing.map((m) => {
    const s0 = supportFromEvents(before.filter((e) => e.seq < m.seq));
    const ok = m.graded_outcome === "correct";
    return { ...input, clientActionId: `srv:${ss.id}:${m.seq}:${step}`, eventSeq: m.seq, outcome: ok ? "correct" : "incorrect", closes: ok, supportBefore: SUPPORT_LEVELS[Math.max(s0.level, 0)] as SupportLevel, supportEventSeq: s0.seq,
      source: "bank", itemKey: `bank-${item.id}`, variantGroup: undefined, indicator, trackId: `${indicator}.${stepD}`, stepD, problemExpiresAt: pv.expires_at, exclusionReason: undefined } as ObservationInput;
  });
  return {
    verifiedBank: true,
    grantId: grant.id,
    prior,
    input: { ...input, ...verifiedBase, source: "bank", itemKey: `bank-${item.id}`, variantGroup: undefined, indicator, trackId: `${indicator}.${stepD}`, stepD, outcome: correct ? "correct" : "incorrect", closes: correct, problemExpiresAt: pv.expires_at } as ObservationInput,
  };
}
9:  assert.equal(tabMatches(null, { role: "parent", familyId: "f1" }), true);
11:  assert.equal(tabMatches(child, { role: "parent", familyId: "f1" }), false, "tab trẻ không tự thành ba mẹ");
15:  const parent = { role: "parent" as const, familyId: "f1", childId: "", epoch: 5 };
16:  assert.equal(tabMatches(parent, { role: "parent", familyId: "f2" }), false, "gia đình khác");
17:  assert.equal(tabMatches(parent, { role: "child", familyId: "f1", childId: "c1" }), false);
18:  assert.equal(tabMatches(parent, { role: "parent", familyId: "f1" }), true, "cùng ba mẹ đăng nhập lại");
28:  writeTabIdentity({ role: "parent", familyId: "f1", childId: "", epoch: 2 }, s);
34:  assert.equal(sameSubject({ role: "parent", familyId: "f1" }, { role: "parent", familyId: "f1" }), true);
35:  assert.equal(sameSubject({ role: "parent", familyId: "f1" }, { role: "parent", familyId: "f2" }), false);
37:  assert.equal(sameSubject({ role: "child", familyId: "f1", childId: "c1" }, { role: "parent", familyId: "f1" }), false);
40:  const parent = { role: "parent", familyId: "f1" };
43:  assert.equal(adoptCookie(null, parent, "/viec-hom-nay"), "lock");
44:  assert.equal(adoptCookie(null, parent, "/"), "lock");
45:  assert.equal(adoptCookie(null, parent, "/phu-huynh"), "lock", "R7-05: cổng ba mẹ cũng không tự nhận khi tab chưa nhập PIN");
47:  assert.equal(adoptCookie({ role: "parent", familyId: "f1", childId: "", epoch: 1 }, parent, "/viec-hom-nay"), "adopt", "tab đã tự xác thực là ba mẹ thì giữ");
48:  assert.equal(adoptCookie({ role: "child", familyId: "f1", childId: "c1", epoch: 1 }, parent, "/phu-huynh"), "lock");
53:  const parent = { role: "parent", familyId: "f1" };
55:    assert.equal(adoptCookie(null, parent, path), "lock", path);
56:    assert.equal(adoptCookie(null, parent, path, true), path.startsWith("/phu-huynh") ? "adopt" : "lock", `${path} sau khi nhập PIN trong tab`);
64:  assert.equal(adoptCookie(c1, { role: "parent", familyId: "f1" }, "/viec-hom-nay", true), "lock", "trẻ không tự thành ba mẹ dù tab có cờ PIN");
66:test("R7-05/R8-05: cờ PIN nằm trong sessionStorage của tab, gắn với gia đình + hạn phiên, xóa được", () => {
74:// ---- R8-05: cờ PIN gắn với danh tính, không phải giá trị "1" trần
76:test("R8-05: mất danh tính tab, cờ PIN còn nhưng cookie thuộc GIA ĐÌNH KHÁC => lock (trước đây adopt)", () => {
79:  const meF2 = { role: "parent", familyId: "f2", expiresAt: 200 };
81:  const meF1 = { role: "parent", familyId: "f1", expiresAt: 100 };
84:test("R8-05: cùng gia đình nhưng COOKIE KHÁC (hạn phiên khác, đăng nhập ở tab khác) => lock; giá trị \"1\" cũ hoặc hỏng không có hiệu lực", () => {
87:  const other = { role: "parent", familyId: "f1", expiresAt: 999 };
94:test("R8-05: gia hạn phiên trong tab cập nhật hạn của cờ; không tạo cờ cho tab chưa nhập PIN", () => {
104:test("R8-05: storage bị chặn: markPinVerified báo false, không ném lỗi; storageUsable false", () => {
app/(child)/hoi-bai\useLesson.ts:55:  function post(type: "hint" | "attempt" | "solution_viewed" | "stopped", detail: string, after?: (seq: number) => Promise<void>, graded?: { answer: string; step_key: "plan" | "calc" }) {
app/(child)/hoi-bai\useLesson.ts:77:    stop(detail: "child" | "done" | "left" = "child") { post("stopped", detail); },
export const DETAIL_CODES: Record<string, readonly string[]> = {
  hint: ["l1", "l2", "l3", "l4"],
  attempt: ["ok", "wrong", "after_solution"],
  solution_viewed: ["l4"],
  stopped: ["child", "done", "left"],
};
/** Khi không có grant: mọi mã kết quả của lần thử (ok/wrong/after_solution) không được lưu; hướng dẫn chỉ cần biết có lần thử. */
const storedDetail = (type: string, detail: string | null): string | null => (type === "attempt" ? null : detail);

rg: server/db/migrations/870*: IO error for operation on server/db/migrations/870*: The filename, directory name, or volume label syntax is incorrect. (os error 123)
B01f-kiem-ke.md
danh-gia-codex-nguoi-a-vong2.md
danh-gia-codex-nguoi-a-vong3.md
danh-gia-codex-nguoi-a-vong4.md
danh-gia-codex-nguoi-a-vong5.md
danh-gia-codex-nguoi-a-vong6.md
danh-gia-codex-nguoi-a-vong7.md
danh-gia-codex-nguoi-a-vong8.md
danh-gia-codex-nguoi-a-vong9.md
danh-gia-codex-nguoi-a.md
T11-kich-ban-kiem.md
toan3-ra-soat-giao-trinh.md

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "Set-Location web; @'
import {DatabaseSync} from 'node:sqlite';
const exec=DatabaseSync.prototype.exec; DatabaseSync.prototype.exec=function(sql){if(sql.startsWith(\"PRAGMA foreign_keys\"))exec.call(this,\"PRAGMA temp_store=MEMORY\");return exec.call(this,sql)};
import {registerHooks} from 'node:module';
import {readFileSync} from 'node:fs';
registerHooks({load(url,ct,next){
if(url.endsWith('/helpers-a.ts')||url.endsWith('/server-round8.test.ts')){
let source=readFileSync(new URL(url),'utf8').replace('mkdtempSync(join(tmpdir(), \"lac-media-\"))','\"unused\"');
if(url.endsWith('/server-round8.test.ts'))source+='\\n'+extra;
return {format:'module-typescript',source,shortCircuit:true}}
return next(url,ct)}});
const extra=\"test('probe',async()=>{for(const kind of ['noSeq','noSession','noAnswer','wrongKey']){\\nconst L=await lessonSetup();\\nconst a=att(L.p,L.ss,'17');\\nconst r=await L.post(kind==='noSeq'?{}:kind==='noSession'?{eventSeq:999}:kind==='noAnswer'?{eventSeq:a.seq}:{eventSeq:a.seq,itemKey:'bank-2'},L.s.child,kind==='noSession'?'missing_session_123':L.ss.id);\\nconst b=att(L.p,L.ss,'17');\\nconst z=await L.post({eventSeq:b.seq,answer:'17'});\\nconsole.log(kind,r.status,z.status,await z.text())}\\nconst L=await lessonSetup();\\nmedia.appendEvent(db,L.p,L.ss.id,{type:'hint',problemVersion:1,detail:'l1'});\\nrun(db,\\\"UPDATE study_events SET detail='answer:17' WHERE session_id=? AND type='hint'\\\",L.ss.id);\\nadvance();\\nconst job=c.createDeletionRequest(db,await L.parent(),L.s.childId,{scope:'learning_profile'});\\nconsole.log((await c.processDeletion(db,job.id)).status,all(db,'SELECT type, detail FROM study_events WHERE session_id=?',L.ss.id));\\nconst old=mixedDb({sessionLost:true});migrate(old);old.exec(\\\"UPDATE schema_migrations SET checksum='previous' WHERE version=880\\\");try{migrate(old)}catch(e){console.log(e.message)}\\n})\";
await import('./tests/server-round8.test.ts');
'@ | node --input-type=module" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 1104ms:
✔ R8-01: một phiên bản đề có cơ hội của G1 (đóng) và G2 (mở), MẤT phiên nguồn: giữ bằng chứng G2, chỉ xóa G1 (14.7143ms)
✔ R8-01: cùng dữ liệu nhưng CÒN phiên nguồn: G2 vào phạm vi cùng phiên bản đề cùng grant; cơ hội G1 chuyển sang bản sao nghỉ hưu (13.1648ms)
✔ R8-01: view cơ hội bắt buộc phiên bản đề cha cùng grant (dữ liệu lệch bị loại khỏi phạm vi) (12.6692ms)
✔ R8-01: không grant nào mở: không còn bằng chứng nào trong phạm vi nhưng vẫn không mất dòng khi còn phiên nguồn; mỗi grant một phiên bản đề (13.0553ms)
✔ R8-02: detail ngoài tập mã của từng loại sự kiện bị 422 (có grant) (59.9439ms)
✔ R8-02: không có grant: không lưu BẤT KỲ mã kết quả nào; mã lạ vẫn 422; xóa hồ sơ kiểm hậu điều kiện cho mọi giá trị còn lại (97.6859ms)
✔ R8-02: xóa learning_profile đặt NULL mọi detail của attempt (kể cả mã lạ cũ) và hậu điều kiện không cho báo done khi còn sót (70.5035ms)
✔ R8-03: quan sát ngoài phạm vi (grant NULL) chiếm khóa duy nhất: học tiếp KHÔNG 500, bằng chứng mới vào hồ sơ (53.6194ms)
✔ R8-03: lần thử và cơ hội ngoài phạm vi (grant NULL) cũng không gây 500 (41.2127ms)
✔ R8-04: eventSeq không tồn tại bị 404 TRƯỚC khi tạo bản ghi; attempt đúng thật sau đó vẫn 201 và vào mẫu chuẩn (36.927ms)
✔ R8-04: eventSeq trỏ tới sự kiện không phải attempt: 409 event_mismatch, không tạo bản ghi (34.5443ms)
✔ R8-06: khóa ngoại con của quan sát/tranh chấp/nguồn ảnh chụp có chỉ mục (xóa lần thử không quét toàn bảng); migration không còn truy vấn con tương quan (0.4268ms)
✔ R8-06: nâng cấp 880 trên DB giả 6000 cơ hội xong trong thời gian hợp lý (đo thật 50 000 quan sát: xem báo cáo) (213.0315ms)
noSeq 201 409 {"error":{"code":"problem_mismatch","message":"Nguồn hoặc mã bài không khớp phiên bản đề đã ghi"}}
noSession 201 409 {"error":{"code":"problem_mismatch","message":"Nguồn hoặc mã bài không khớp phiên bản đề đã ghi"}}
noAnswer 201 409 {"error":{"code":"problem_mismatch","message":"Nguồn hoặc mã bài không khớp phiên bản đề đã ghi"}}
wrongKey 201 409 {"error":{"code":"problem_mismatch","message":"Nguồn hoặc mã bài không khớp phiên bản đề đã ghi"}}
done [
  [Object: null prototype] { type: 'started', detail: null },
  [Object: null prototype] { type: 'hint', detail: 'answer:17' }
]
Migration 880_evidence_scope.sql đã áp dụng nhưng nội dung bị đổi
✔ probe (225.069ms)
ℹ tests 14
ℹ suites 0
ℹ pass 14
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 891.2885

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "rg -n '"'^#|B13a'"' docs/reports/danh-gia-codex-nguoi-a-vong9.md; rg -n 'B13a|B13-1' docs/07*; rg -n 'adoptCookie|"'!stored'"' web/lib/tab-identity.ts" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 149ms:
17:Đánh giá chỉ đọc vòng 9 cho phần việc Người A (FE/BE/luồng) của repo này. Đọc docs/reports/danh-gia-codex-nguoi-a-vong8.md và kiểm tra các phát hiện R8-01..R8-06 đã được sửa đúng chưa (web/server/db/migrations/880_evidence_scope.sql, web/server/learning/*, web/lib/tab-identity.ts, tests/server-round8.test.ts). Tìm lỗi mới. Trả lời tiếng Việt: bảng phiếu đạt/một phần/chưa, trạng thái B13a, danh sách phát hiện mới theo mức độ, kết luận về mức sẵn sàng demo. Không sửa file.
336:"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "Get-Content docs/reports/danh-gia-codex-nguoi-a-vong8.md -Encoding utf8; rg -n 'B13a|B13A' .harness/features.json docs/24*; rg --files web/server/learning; Get-Content .agents/skills/companion-review/SKILL.md" in C:\Users\Admin\Downloads\3 chang linh ngu lam
338:# Đánh giá độc lập Người A — Vòng 8 (cuối)
344:## 1. Kết quả kiểm tra
360:## 2. Xác minh R7-01 đến R7-05
370:### Kết quả tái hiện độc lập
386:## 3. Phát hiện mới theo mức độ
388:### 🔴 P0 — R8-01. Migration 880 xóa nhầm bằng chứng hợp lệ
410:### 🟠 P1 — R8-02. Không có grant vẫn lưu được kết quả, xóa xong vẫn còn
433:### 🟠 P1 — R8-03. Quan sát ngoài phạm vi gây lỗi 500 khi học tiếp
448:### 🟠 P1 — R8-04. Sự kiện không tồn tại vẫn chiếm phiên bản đề
464:### 🟠 P1 — R8-05. Cờ PIN chưa đủ để cách ly tab
483:### 🟡 P2 — R8-06. Migration có nguy cơ giữ khóa ghi lâu
501:### Các điểm đã rà soát thêm
511:## 4. Bảng nghiệm thu từng phiếu Người A
534:| **B13a — Thu hồi, xóa lan truyền** | **❌ Chưa** | **R8-01, R8-02** |
552:### Riêng B13a theo B13-1
567:**B13a chưa đạt nghiệm thu B13-1.**
569:## 5. Kết luận cuối cùng
580:### Điều kiện tối thiểu để mở bản thử nội bộ đầy đủ
655:# Review an increment
664:### 🟠 P1 — R8-04. Sự kiện không tồn tại vẫn chiếm phiên bản đề
680:### 🟠 P1 — R8-05. Cờ PIN chưa đủ để cách ly tab
699:### 🟡 P2 — R8-06. Migration có nguy cơ giữ khóa ghi lâu
717:### Các điểm đã rà soát thêm
1774:"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "Set-Location web; rg -n 'pinLogin|Verified|PinEpoch|adoptCookie|sameSubject' lib/store.tsx; Get-Content server/learning/verify.ts -Encoding utf8 | Select-Object -Skip 70 -First 11; Get-Content tests/server-round8.test.ts -Encoding utf8 | Select-Object -Skip 139 -First 16; Get-Content app/api/learning/events/route.ts -Encoding utf8; rg -n 'B13a|880' ../docs/24-ke-hoach-nguoi-a.md; node --test tests/tab-identity.test.ts | Select-Object -Last 9" in C:\Users\Admin\Downloads\3 chang linh ngu lam
1845:23:| Ảnh, ngữ cảnh, xóa | B10i, B12a, B13a | `server/media`, `server/context`, `server/consent`, `app/api/media`, `app/api/consent` |
2078:"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "rg -n '"'^#|B13a'"' docs/reports/danh-gia-codex-nguoi-a-vong9.md; rg -n 'B13a|B13-1' docs/07*; rg -n 'adoptCookie|"'!stored'"' web/lib/tab-identity.ts" in C:\Users\Admin\Downloads\3 chang linh ngu lam
rg: docs/07*: IO error for operation on docs/07*: The filename, directory name, or volume label syntax is incorrect. (os error 123)
28:  if (!stored) return true; // tab chưa từng có danh tính: được nhận danh tính từ cookie
76:export function adoptCookie(stored: TabIdentity | null, me: { role: string; familyId: string; childId?: string | null }, path: string, pinVerified = false): "adopt" | "lock" {
79:  if (!stored && me.role === "parent" && (!pinVerified || !isParentPath(path))) return "lock"; // R6-06: ở khu của con, cờ PIN không đủ để mất danh tính rồi tự thành ba mẹ

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "Set-Location web; Get-Content 'app/(child)/hoi-bai/useLesson.ts' -Encoding utf8 | Select-Object -Skip 53 -First 52; rg -n 'initial_outcome|evidence_in_scope' server/learning/profile.ts; rg -n 'initial_attempt|grant_id|UNIQUE' server/db/migrations/400_learning.sql server/db/migrations/870_learning_grants.sql; node node_modules/typescript/bin/tsc --noEmit --incremental false; Write-Output "'$LASTEXITCODE' in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 3269ms:

  function post(type: "hint" | "attempt" | "solution_viewed" | "stopped", detail: string, after?: (seq: number) => Promise<void>, graded?: { answer: string; step_key: "plan" | "calc" }) {
    const p = prob.current, s = session.current;
    if (!live || !p || !s) return;
    // Một khóa cố định cho mỗi sự kiện: lần Thử lại sau khi mất phản hồi gửi đúng khóa này nên không thành sự kiện thứ hai.
    queue.push(studyEventJob(
      (eventId) => api.studyEvent(s.id, { type, problem_version: p.version, detail, ...(graded ?? {}) }, eventId), newKey(),
      async (seq) => {
        if (type === "hint" || type === "solution_viewed") supportSeq.current = seq;
        if (after) await after(seq);
      },
    ));
  }

  return {
    live, q, profileOff, ready, submitProblem, adopt,
    hasProblem: () => !!prob.current,
    version: () => prob.current?.version ?? 0,
    retry: () => queue.retry(),
    dismiss: () => queue.clearFatal(),
    reset() { prob.current = null; session.current = null; supportSeq.current = undefined; },
    hint(level: number) { post("hint", `l${level}`); },
    solution() { post("solution_viewed", "l4"); },
    stop(detail: "child" | "done" | "left" = "child") { post("stopped", detail); },
    /** Một lần thử: ghi sự kiện, rồi (nếu có đồng ý hồ sơ và chưa xem cách làm) gửi quan sát. Gửi kèm câu trả lời ngắn để máy chủ tự chấm; bài trong kho mới vào mẫu chuẩn. */
    attempt(item: Item, skill: Skill, correct: boolean, level: number, answer?: string) {
      const p = prob.current, s = session.current;
      if (!live || !p || !s) return;
      const actionId = newKey();
      const record = level < 4 && recordRef.current;
      post("attempt", level >= 4 ? "after_solution" : correct ? "ok" : "wrong", async (seq) => {
        if (!record) return;
        await api.recordObservation(observationPayload({
          sessionId: s.id, problemKey: p.key, problemVersion: p.version, source: p.source, item, skill, correct, level, answer,
          eventSeq: seq, supportEventSeq: level > 0 ? supportSeq.current : undefined, clientActionId: actionId,
        }));
      }, answer !== undefined && answer.length > 0 && answer.length <= 40 ? { answer, step_key: skill === 0 ? "plan" : "calc" } : undefined); // R3-04: đáp án gắn vào chính sự kiện attempt lúc tạo
    },
    supportOf: supportOfLevel,
  };
}
67:  indicator: string; track_id: string; item_key: string; variant_group: string; initial_outcome: string; post_outcome: string; support_level: SupportLevel;
79:    observation_id: r.id, local_day: r.local_day, indicator: r.indicator, first_try: r.initial_outcome, after_help: r.post_outcome, support_level: r.support_level,
99:  const independent = kept.filter((r) => r.initial_outcome === "correct" || r.initial_outcome === "incorrect");
101:  const c = independent.filter((r) => r.initial_outcome === "correct").length;
102:  const rr = independent.filter((r) => r.initial_outcome === "incorrect" && r.post_outcome === "correct" && (r.support_level === "orientation" || r.support_level === "concrete_hint")).length;
103:  const a = kept.filter((r) => r.initial_outcome === "unobserved" && r.post_outcome !== "unobserved").length;
107:  for (let i = independent.length - 1; i >= 0 && independent[i].initial_outcome === "correct"; i--) streak++;
111:    due = last.initial_outcome === "correct" ? addDays(last.local_day, rule.spacedDays[Math.min(streak, 3) - 1]) : localDay(asOf, tz);
120:      const last4 = independent.slice(-4).map((r) => r.initial_outcome === "correct");
144:      `SELECT ob.id, ob.initial_attempt_id, ob.post_attempt_id, ob.source, ob.validity_status, ob.reason_code, ob.indicator, ob.track_id, ob.item_key, ob.variant_group, ob.initial_outcome, ob.post_outcome, ob.support_level, ob.observed_at, ob.local_day, ob.is_current, op.seq AS seq,
145:              EXISTS (SELECT 1 FROM evidence_in_scope_problem_versions pv JOIN study_events se ON se.session_id = pv.session_id WHERE pv.id = op.pv_id AND se.type = 'stopped' AND se.detail = 'child') AS stopped_by_child
146:       FROM evidence_in_scope ob JOIN evidence_in_scope_opportunities op ON op.id = ob.opportunity_id
server/db/migrations/870_learning_grants.sql:3:-- Bằng chứng chỉ đủ điều kiện khi grant_id của nó là grant đang mở và thế hệ khớp.
server/db/migrations/870_learning_grants.sql:14:CREATE UNIQUE INDEX learning_grants_open ON learning_grants(child_id) WHERE closed_at IS NULL;
server/db/migrations/870_learning_grants.sql:15:ALTER TABLE study_sessions ADD COLUMN grant_id TEXT;
server/db/migrations/870_learning_grants.sql:16:ALTER TABLE study_events ADD COLUMN grant_id TEXT;
server/db/migrations/870_learning_grants.sql:17:ALTER TABLE lrn_attempts ADD COLUMN grant_id TEXT;
server/db/migrations/870_learning_grants.sql:19:ALTER TABLE lrn_observations ADD COLUMN grant_id TEXT;
server/db/migrations/870_learning_grants.sql:21:-- Dữ liệu lịch sử (trước 870) KHÔNG có grant_id: không chứng minh được quyền tại thời điểm tạo nên mặc định không đủ điều kiện
server/db/migrations/400_learning.sql:23:  UNIQUE (family_id, child_id, id),
server/db/migrations/400_learning.sql:24:  UNIQUE (family_id, child_id, problem_version_id)
server/db/migrations/400_learning.sql:42:  UNIQUE (family_id, child_id, id),
server/db/migrations/400_learning.sql:43:  UNIQUE (family_id, child_id, pv_id, step_key),
server/db/migrations/400_learning.sql:60:  UNIQUE (family_id, child_id, id),
server/db/migrations/400_learning.sql:61:  UNIQUE (family_id, child_id, client_action_id),
server/db/migrations/400_learning.sql:62:  UNIQUE (family_id, child_id, opportunity_id, attempt_no),
server/db/migrations/400_learning.sql:81:  initial_attempt_id TEXT,
server/db/migrations/400_learning.sql:90:  UNIQUE (family_id, child_id, id),
server/db/migrations/400_learning.sql:91:  UNIQUE (family_id, child_id, opportunity_id, revision),
server/db/migrations/400_learning.sql:93:  FOREIGN KEY (family_id, child_id, initial_attempt_id) REFERENCES lrn_attempts(family_id, child_id, id) ON DELETE CASCADE,
server/db/migrations/400_learning.sql:96:CREATE UNIQUE INDEX lrn_obs_one_current ON lrn_observations(family_id, child_id, opportunity_id) WHERE is_current = 1;
server/db/migrations/400_learning.sql:109:  UNIQUE (family_id, child_id, action_request_id),
server/db/migrations/400_learning.sql:130:  UNIQUE (family_id, child_id, id),
server/db/migrations/400_learning.sql:131:  UNIQUE (family_id, child_id, track_id, rule_version, evidence_epoch, as_of),
0

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "Set-Location web; @'
import {DatabaseSync} from 'node:sqlite';
const exec=DatabaseSync.prototype.exec; DatabaseSync.prototype.exec=function(sql){if(sql.startsWith(\"PRAGMA foreign_keys\"))exec.call(this,\"PRAGMA temp_store=MEMORY\");return exec.call(this,sql)};
import {registerHooks} from 'node:module';
import {readFileSync} from 'node:fs';
registerHooks({load(url,ct,next){
if(url.endsWith('/helpers-a.ts')||url.endsWith('/server-round8.test.ts')){
let source=readFileSync(new URL(url),'utf8').replace('mkdtempSync(join(tmpdir(), \"lac-media-\"))','\"unused\"');
if(url.endsWith('/server-round8.test.ts'))source+='\\n'+extra;
return {format:'module-typescript',source,shortCircuit:true}}
return next(url,ct)}});
const extra=\"test(\\\"mixed\\\",async()=>{\\nconst d=mixedDb({sessionLost:true});\\nd.exec(\\\"UPDATE lrn_attempts SET grant_id='G1',outcome='incorrect' WHERE id='at_op2';UPDATE lrn_observations SET initial_outcome='incorrect' WHERE id='ob_op2'; INSERT INTO lrn_attempts (id,family_id,child_id,opportunity_id,attempt_no,client_action_id,payload_hash,outcome,support_before,scored_at,grant_id,generation) VALUES ('a3','f1','c1','op2',2,'a3','h','correct','none',4,'G2',0)\\\");\\nmigrate(d);console.log(rows(d,\\\"SELECT ob.id,ob.initial_outcome,ob.grant_id,a.grant_id as initial_grant,v.id as visible_attempt FROM evidence_in_scope ob JOIN lrn_attempts a ON a.id=ob.initial_attempt_id LEFT JOIN evidence_in_scope_attempts v ON v.id=a.id\\\"));\\nconst {adoptCookie}=await import('../lib/tab-identity.ts'); console.log(adoptCookie({role:'parent',familyId:'f1',epoch:1,childId:''},{role:'parent',familyId:'f1',expiresAt:2},'/phu-huynh',false))\\n})\";
await import('./tests/server-round8.test.ts');
'@ | node --input-type=module" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 890ms:
✔ R8-01: một phiên bản đề có cơ hội của G1 (đóng) và G2 (mở), MẤT phiên nguồn: giữ bằng chứng G2, chỉ xóa G1 (15.9507ms)
✔ R8-01: cùng dữ liệu nhưng CÒN phiên nguồn: G2 vào phạm vi cùng phiên bản đề cùng grant; cơ hội G1 chuyển sang bản sao nghỉ hưu (13.506ms)
✔ R8-01: view cơ hội bắt buộc phiên bản đề cha cùng grant (dữ liệu lệch bị loại khỏi phạm vi) (14.8734ms)
✔ R8-01: không grant nào mở: không còn bằng chứng nào trong phạm vi nhưng vẫn không mất dòng khi còn phiên nguồn; mỗi grant một phiên bản đề (12.7134ms)
✔ R8-02: detail ngoài tập mã của từng loại sự kiện bị 422 (có grant) (59.5403ms)
✔ R8-02: không có grant: không lưu BẤT KỲ mã kết quả nào; mã lạ vẫn 422; xóa hồ sơ kiểm hậu điều kiện cho mọi giá trị còn lại (98.1588ms)
✔ R8-02: xóa learning_profile đặt NULL mọi detail của attempt (kể cả mã lạ cũ) và hậu điều kiện không cho báo done khi còn sót (69.9869ms)
✔ R8-03: quan sát ngoài phạm vi (grant NULL) chiếm khóa duy nhất: học tiếp KHÔNG 500, bằng chứng mới vào hồ sơ (53.9124ms)
✔ R8-03: lần thử và cơ hội ngoài phạm vi (grant NULL) cũng không gây 500 (40.6705ms)
✔ R8-04: eventSeq không tồn tại bị 404 TRƯỚC khi tạo bản ghi; attempt đúng thật sau đó vẫn 201 và vào mẫu chuẩn (36.6105ms)
[
  {
    id: 'ob_op2',
    initial_outcome: 'incorrect',
    grant_id: 'G2',
    initial_grant: 'G1',
    visible_attempt: null
  }
]
adopt
✔ R8-04: eventSeq trỏ tới sự kiện không phải attempt: 409 event_mismatch, không tạo bản ghi (33.2077ms)
✔ R8-06: khóa ngoại con của quan sát/tranh chấp/nguồn ảnh chụp có chỉ mục (xóa lần thử không quét toàn bảng); migration không còn truy vấn con tương quan (0.435ms)
✔ R8-06: nâng cấp 880 trên DB giả 6000 cơ hội xong trong thời gian hợp lý (đo thật 50 000 quan sát: xem báo cáo) (210.6181ms)
✔ mixed (14.3068ms)
ℹ tests 14
ℹ suites 0
ℹ pass 14
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 682.0034

codex
# Đánh giá độc lập Người A — Vòng 9

**🟠 Đã cải thiện đáng kể, nhưng chưa đủ điều kiện mở demo đầy đủ nhiều gia đình.**

Các bản sửa vòng 8 đã xử lý đúng phần lớn tình huống được báo cáo. Tuy nhiên, kiểm tra độc lập phát hiện thêm vấn đề về tính toàn vẹn của bằng chứng học tập, nâng cấp DB, xóa dữ liệu lịch sử và cách ly tab.

## 1. Kết quả kiểm tra

| Hạng mục | Kết quả |
|---|---|
| `server-round8.test.ts` | ✅ 13/13 |
| `tab-identity.test.ts` | ✅ 11/11 |
| TypeScript `tsc --noEmit --incremental false` | ✅ Đạt |
| API trực tiếp với SQLite trong bộ nhớ | ✅ Đã chạy |
| Migration 870 → 880 với 6.000 cơ hội | ✅ Đạt, toàn bộ test khoảng 210 ms |
| Kiểm tra bổ sung ngoài bộ test | ❌ Phát hiện lỗi |
| Toàn bộ `npm test` | Chưa chạy lại |
| Browser E2E, thiết bị thật | Chưa chạy |
| File dự án và trạng thái harness | Không chỉnh sửa |

Để tuân thủ yêu cầu chỉ đọc, tôi chạy bộ test server với thư mục tạm được thay thế trong bộ nhớ tiến trình và SQLite `temp_store=MEMORY`. Không thay đổi mã nguồn hoặc assertion của test. Kết quả hiệu năng vì vậy chưa đại diện cho môi trường DB trên ổ đĩa.

## 2. Xác minh R8-01 đến R8-06

Các đường dẫn bên dưới tính từ `web/`.

| Mã | Trạng thái | Đánh giá |
|---|---|---|
| R8-01 | 🟡 Một phần | Migration đã tách phiên bản đề theo grant, giữ G2 khi mất phiên nguồn. Còn trường hợp nhiều grant trong cùng một cơ hội. |
| R8-02 | 🟡 Một phần | Đã giới hạn `detail`, xóa mọi giá trị của `attempt`. Dữ liệu lịch sử thuộc loại sự kiện khác vẫn có thể bị bỏ sót. |
| R8-03 | ✅ Đạt | Quan sát, attempt và cơ hội ngoài phạm vi không còn gây lỗi 500 trong các ca hồi quy. |
| R8-04 | 🟡 Một phần | `eventSeq` không tồn tại trong phiên hợp lệ trả 404. Các nhánh thiếu dữ liệu khác vẫn chiếm phiên bản đề. |
| R8-05 | 🟡 Một phần | Cờ PIN đã gắn gia đình và hạn phiên, được xóa khi giao máy. Danh tính tab cũ vẫn có thể khiến kiểm tra PIN bị bỏ qua. |
| R8-06 | ✅ Đạt trong phạm vi kiểm thử | Đã bổ sung chỉ mục, bảng tạm và loại bỏ truy vấn gán grant tương quan. Chưa đo tải đồng thời trên DB thật. |

**Tổng cộng 2 đạt, 4 một phần, 0 chưa xử lý.**

### Những điểm sửa tốt

- `server/db/migrations/880_evidence_scope.sql` đã xử lý đúng trường hợp một đề chứa nhiều cơ hội thuộc các grant khác nhau.
- `server/learning/service.ts:154–159,208–213` đã xử lý bản ghi ngoài phạm vi trước khi tạo cơ hội mới.
- `server/media/service.ts:329–345` đã sử dụng danh sách mã cho phép theo từng loại sự kiện.
- `server/learning/verify.ts:47–49,71` đã từ chối sự kiện không tồn tại hoặc sai loại trong phiên hợp lệ.
- `lib/store.tsx:542` đã xóa cờ PIN khi giao máy cho trẻ.

## 3. Phát hiện mới theo mức độ

### 🔴 P0 — R9-01. Bằng chứng của grant đã thu hồi vẫn có thể ảnh hưởng hồ sơ hiện hành

**Đã tái hiện độc lập trên SQLite 870 → 880 bằng dữ liệu giả.**

Vị trí liên quan:

- `server/db/migrations/880_evidence_scope.sql:14–22,67–78`
- `server/learning/profile.ts:99–101,144–148`
- `tests/server-round8.test.ts:54–119`

Migration hiện xác định grant theo từng cơ hội. Nhưng một cơ hội lịch sử có thể chứa nhiều lần thử thuộc các grant khác nhau.

Tôi dựng trường hợp sau:

| Thành phần | Giá trị |
|---|---|
| Lần thử đầu | G1 đã thu hồi, trả lời sai |
| Lần thử thứ hai | G2 đang mở, trả lời đúng |
| Quan sát hiện hành | G2 |
| `initial_attempt_id` | Trỏ tới lần thử thuộc G1 |

Sau migration, truy vấn thực tế trả về:

| Trường | Kết quả |
|---|---|
| Grant quan sát | `G2` |
| Grant lần thử đầu | `G1` |
| `initial_outcome` | `incorrect` |
| Lần thử đầu trong `evidence_in_scope_attempts` | `NULL` |
| Quan sát trong `evidence_in_scope` | Vẫn tồn tại |

`profile.ts` đọc trực tiếp `initial_outcome` từ quan sát. Vì vậy, kết quả thuộc quyền cũ vẫn có thể đóng góp vào nhận định tiến bộ.

Đây là lỗi trên dữ liệu lịch sử hỗn hợp đã tái hiện. Tôi chưa xác nhận luồng ghi mới có thể tự tạo trạng thái này.

**Yêu cầu sửa:** Kiểm tra quan hệ giữa quan sát và từng `initial_attempt_id`, `post_attempt_id` theo grant, thế hệ và cơ hội. Dựng lại hoặc loại khỏi phạm vi những quan sát không chứng minh được nguồn hợp lệ.

---

### 🟠 P1 — R9-02. Yêu cầu thiếu dữ liệu vẫn chiếm phiên bản đề

**Đã tái hiện cả bốn trường hợp qua API.**

Vị trí liên quan:

- `server/learning/verify.ts:34–46,60–72,86–96`
- `server/learning/service.ts:154–171`
- `app/api/learning/events/route.ts:17–26`

| Yêu cầu đầu tiên | Phản hồi | Lần thử đúng tiếp theo |
|---|---:|---|
| Thiếu `eventSeq` | 201 | ❌ 409 `problem_mismatch` |
| `sessionId` không tồn tại | 201 | ❌ 409 `problem_mismatch` |
| Có attempt nhưng thiếu `answer` | 201 | ❌ 409 `problem_mismatch` |
| `itemKey` không khớp bài | 201 | ❌ 409 `problem_mismatch` |

Nguyên nhân là nhánh `unverified()` vẫn tạo bản ghi hỗ trợ sử dụng chung `problemVersionId` với bài chuẩn.

Hậu quả là trẻ có thể trả lời đúng nhưng hệ thống không ghi nhận được bước học tiếp theo.

**Yêu cầu sửa:** Tách định danh bằng chứng hỗ trợ khỏi phiên bản đề chuẩn, hoặc từ chối yêu cầu thiếu dữ liệu trước khi ghi. Bổ sung bốn test hồi quy trên.

---

### 🟠 P1 — R9-03. Xóa hồ sơ vẫn có thể để lại kết quả trong sự kiện lịch sử

**Đã tái hiện trên SQLite và dịch vụ xóa thực tế.**

Vị trí liên quan:

- `server/learning/purge.ts:17–22`
- `server/consent/service.ts:247`
- `tests/server-round8.test.ts:140–153`

Tôi mô phỏng dữ liệu lịch sử có mã kết quả nằm trong một sự kiện `hint`, sau đó yêu cầu xóa `learning_profile`.

| Hạng mục | Kết quả |
|---|---|
| Trạng thái job | `done` |
| Loại sự kiện | `hint` |
| `detail` sau xóa | `answer:17` |

Đường ghi hiện tại đã từ chối mã này. Tuy nhiên, cả bước xóa và kiểm tra hậu điều kiện đều chỉ xét `detail` của `attempt`.

**Yêu cầu sửa:** Làm sạch mã lịch sử ngoài danh sách cho phép theo từng loại sự kiện. Hậu điều kiện xóa phải kiểm tra cả các giá trị bất hợp lệ còn sót.

---

### 🟠 P1 — R9-04. Tab có danh tính phụ huynh cũ vẫn nhận phiên mới khi thiếu cờ PIN

**Đã tái hiện bằng hàm quyết định, chưa chạy trình duyệt.**

Vị trí liên quan:

- `lib/tab-identity.ts:27–30,76–80`
- `lib/store.tsx:251–260,299–331`
- `tests/tab-identity.test.ts:47,84–93`

| Tình huống | Kết quả |
|---|---|
| Không có danh tính tab, cờ PIN thuộc gia đình khác | ✅ `lock` |
| Không có danh tính tab, hạn phiên khác | ✅ `lock` |
| Có danh tính phụ huynh cũ, cùng gia đình, hạn phiên mới, thiếu cờ PIN | ❌ `adopt` |

Điều kiện hiện tại chỉ bắt buộc `pinVerified` khi `!stored`.

Ngoài ra, `refreshPinEpoch()` có thể cập nhật hạn phiên của cờ sẵn có. Cần xác định rõ trường hợp gia hạn hợp lệ và trường hợp cookie bị thay thế từ tab khác.

Đây là rủi ro cách ly giao diện trên thiết bị dùng chung. Chưa có bằng chứng về việc vượt quyền xác thực phía máy chủ.

**Yêu cầu sửa:** Ràng buộc quyền mở giao diện phụ huynh với phiên đã được xác thực trong tab và kiểm thử cả trường hợp còn danh tính cũ nhưng mất cờ PIN.

---

### 🟠 P1 — R9-05. DB đã chạy migration 880 cũ có nguy cơ không khởi động được

**Đã xác minh cơ chế từ chối checksum bằng SQLite.**

Vị trí liên quan:

- `server/db/index.ts:54–70`
- `server/db/migrations/880_evidence_scope.sql`
- `server/db/migrations.generated.ts`

Bản sửa vòng 8 thay đổi trực tiếp nội dung migration 880. Trong khi đó, migration runner kiểm tra checksum của migration đã áp dụng.

Khi mô phỏng DB có checksum 880 trước đó khác checksum hiện tại, kết quả là:

```text
Migration 880_evidence_scope.sql đã áp dụng nhưng nội dung bị đổi
```

| Trạng thái DB | Kết quả |
|---|---|
| DB mới | ✅ |
| DB 870 nâng lên 880 mới | ✅ |
| DB đã áp dụng 880 có checksum khác | ❌ Dừng migration |

Tôi chưa có bản DB 880 cũ nguyên gốc để chạy nâng cấp thực tế. Cơ chế từ chối đã được xác nhận.

**Yêu cầu sửa:** Nếu 880 cũ từng được sử dụng trên DB cần bảo tồn, phải có đường nâng cấp tương thích và migration sửa tiếp theo. Cần phân biệt dữ liệu còn có thể phục hồi với bằng chứng đã bị phiên bản 880 cũ xóa.

## 4. Bảng nghiệm thu từng phiếu Người A

Các phiếu ngoài phạm vi thay đổi vòng này kế thừa đánh giá vòng 8. Không coi đây là kết quả chạy lại toàn bộ chức năng.

| Phiếu | Trạng thái | Nhận xét |
|---|---|---|
| B01f — Kiểm kê web | ✅ Đạt | Kế thừa |
| B01i — Vòng gia đình | ✅ Đạt | Kế thừa |
| B01j — Checklist, trạng thái Lạc | 🟡 Một phần | Thiếu thiết bị thật, Reader |
| B03b — Kiến trúc, dữ liệu | ✅ Đạt | Kế thừa |
| B03d — OpenAPI | 🟡 Một phần | Chưa xác nhận toàn bộ hợp đồng |
| B03g — Mock chung | ✅ Đạt | Kế thừa |
| B04a — Dự án, DB | 🟡 Một phần | R9-01, R9-05 |
| B05a — Danh tính, phiên | 🟡 Một phần | R9-04 |
| B05b — Màn hình vào ứng dụng | 🟡 Một phần | Thiếu E2E |
| B06a — Dịch vụ task | ✅ Đạt | Kế thừa |
| B07a — Vòng gia đình nối API | 🟡 Một phần | Cách ly nhiều tab |
| B08d — Kiểm quyền tại biên | ✅ Đạt | Kế thừa phạm vi kiểm quyền phiên |
| B09b — Checklist hỗ trợ | ✅ Đạt | Kế thừa |
| B10i — Kho ảnh, phiên bản đề | ✅ Đạt | Kế thừa phạm vi lưu trữ |
| B10c — Nối hỏi bài | 🟡 Một phần | R9-02, thiếu Reader |
| B11a — Tóm tắt sự kiện | ✅ Đạt | Kế thừa |
| B12a — Lọc ngữ cảnh | ✅ Đạt | Kế thừa |
| **B13a — Thu hồi, xóa lan truyền** | **❌ Chưa** | **R9-01, R9-03** |
| B17b — Bằng chứng từng bước | 🟡 Một phần | R9-01, R9-02 |
| B17d — Hồ sơ từ lịch sử | 🟡 Một phần | R9-01 |
| B17f — Hiển thị tiến bộ | 🟡 Một phần | Độ tin cậy hồ sơ, cách ly tab |
| B16c — Seed/reset demo | ✅ Đạt | Kế thừa |
| T05 — SB và X3 | ✅ Đạt | Kế thừa |
| T07 — Dấu chân | ✅ Đạt | Kế thừa |
| T11 — Kiểm nhánh thử nghiệm | 🟡 Một phần | Thiếu thiết bị thật |

### Tổng hợp

| Phạm vi | Đạt | Một phần | Chưa |
|---|---:|---:|---:|
| 22 phiếu chính | 11 | 10 | 1 |
| 3 phiếu thử nghiệm | 2 | 1 | 0 |
| **Tổng vòng 9** | **13** | **11** | **1** |
| Vòng 8 | 13 | 11 | 1 |

Số lượng phiếu chưa thay đổi dù chất lượng triển khai đã tăng. Những lỗi còn lại vẫn nằm trong các phiếu chưa đủ điều kiện nghiệm thu từ vòng trước.

B17 được đánh giá về mặt kỹ thuật. Phạm vi sản phẩm 0.3 vẫn là đề xuất chưa được phê duyệt.

## 5. Trạng thái riêng B13a

Tiêu chí B13-1 trong `.harness/features.json` yêu cầu thu hồi chặn xử lý mới, xóa lan truyền và kiểm tra khả năng phục hồi dữ liệu đã xóa.

| Tiêu chí | Kết quả |
|---|---|
| Chặn attempt thuộc grant cũ | ✅ Kế thừa vòng 8 |
| Tách đề có nhiều cơ hội thuộc nhiều grant | ✅ Đạt |
| Bảo toàn G2 khi mất phiên nguồn | ✅ Đạt |
| Quan sát không sử dụng kết quả lần thử G1 | ❌ R9-01 |
| Chặn mã kết quả tùy ý khi ghi mới | ✅ Đạt |
| Xóa mọi `detail` của attempt | ✅ Đạt |
| Xóa kết quả lịch sử nằm trong sự kiện khác | ❌ R9-03 |
| Audit, hủy job, retry | ✅ Theo bằng chứng hiện có |
| Nâng cấp DB đã chạy 880 cũ | ❌ R9-05 nếu checksum khác |
| Cache, summary, provider thực tế | ⚪ Chưa đủ bằng chứng |
| Backup restore không hồi sinh dữ liệu | ⚪ Chưa xác minh |

**B13a vẫn chưa đạt nghiệm thu B13-1.** Chưa nên đóng phiếu.

## 6. Mức sẵn sàng demo

| Phạm vi demo | Quyết định |
|---|---|
| Một gia đình giả, DB mới, luồng chuẩn | 🟢 Có thể |
| Giao việc, checklist, phụ huynh xác nhận | 🟢 Có thể trên môi trường kiểm soát |
| Hỏi bài theo kịch bản chuẩn, dữ liệu giả | 🟡 Có điều kiện |
| Nhiều gia đình giả, trình duyệt tách biệt, chỉ task/checklist | 🟡 Có điều kiện |
| Nhiều gia đình với đầy đủ chức năng | 🔴 Chưa |
| Nhiều gia đình dùng chung thiết bị | 🔴 Chưa |
| Nâng cấp DB chứa lịch sử thật | 🔴 Chưa |
| Trẻ thật hoặc production | 🔴 Chưa |

### Thứ tự sửa đề xuất cho vòng 10

1. **P0 — R9-01.** Kiểm tra nguồn của từng lần thử được quan sát tham chiếu.
2. **P1 — R9-02.** Ngăn dữ liệu hỗ trợ chiếm phiên bản đề chuẩn.
3. **P1 — R9-03.** Làm sạch dữ liệu kết quả lịch sử trên mọi loại sự kiện.
4. **P1 — R9-04.** Hoàn thiện cách ly PIN và chạy browser E2E nhiều tab.
5. **P1 — R9-05.** Xác minh đường nâng cấp từ DB 880 cũ.
6. Chạy lại toàn bộ test, typecheck, browser E2E và kiểm tra migration trên DB lưu ở ổ đĩa.

---

**Phán quyết vòng 9:** Người A đã đủ cơ sở để trình diễn kỹ thuật có kiểm soát bằng dữ liệu giả trên DB mới. Chưa đủ điều kiện nghiệm thu toàn bộ FE/BE/luồng hoặc mở thử nghiệm đầy đủ nhiều gia đình. Điểm chặn quan trọng nhất hiện nay là tính toàn vẹn của bằng chứng học tập sau thu hồi quyền và khả năng xóa sạch dữ liệu dẫn xuất.
tokens used
48,339
# Đánh giá độc lập Người A — Vòng 9

**🟠 Đã cải thiện đáng kể, nhưng chưa đủ điều kiện mở demo đầy đủ nhiều gia đình.**

Các bản sửa vòng 8 đã xử lý đúng phần lớn tình huống được báo cáo. Tuy nhiên, kiểm tra độc lập phát hiện thêm vấn đề về tính toàn vẹn của bằng chứng học tập, nâng cấp DB, xóa dữ liệu lịch sử và cách ly tab.

## 1. Kết quả kiểm tra

| Hạng mục | Kết quả |
|---|---|
| `server-round8.test.ts` | ✅ 13/13 |
| `tab-identity.test.ts` | ✅ 11/11 |
| TypeScript `tsc --noEmit --incremental false` | ✅ Đạt |
| API trực tiếp với SQLite trong bộ nhớ | ✅ Đã chạy |
| Migration 870 → 880 với 6.000 cơ hội | ✅ Đạt, toàn bộ test khoảng 210 ms |
| Kiểm tra bổ sung ngoài bộ test | ❌ Phát hiện lỗi |
| Toàn bộ `npm test` | Chưa chạy lại |
| Browser E2E, thiết bị thật | Chưa chạy |
| File dự án và trạng thái harness | Không chỉnh sửa |

Để tuân thủ yêu cầu chỉ đọc, tôi chạy bộ test server với thư mục tạm được thay thế trong bộ nhớ tiến trình và SQLite `temp_store=MEMORY`. Không thay đổi mã nguồn hoặc assertion của test. Kết quả hiệu năng vì vậy chưa đại diện cho môi trường DB trên ổ đĩa.

## 2. Xác minh R8-01 đến R8-06

Các đường dẫn bên dưới tính từ `web/`.

| Mã | Trạng thái | Đánh giá |
|---|---|---|
| R8-01 | 🟡 Một phần | Migration đã tách phiên bản đề theo grant, giữ G2 khi mất phiên nguồn. Còn trường hợp nhiều grant trong cùng một cơ hội. |
| R8-02 | 🟡 Một phần | Đã giới hạn `detail`, xóa mọi giá trị của `attempt`. Dữ liệu lịch sử thuộc loại sự kiện khác vẫn có thể bị bỏ sót. |
| R8-03 | ✅ Đạt | Quan sát, attempt và cơ hội ngoài phạm vi không còn gây lỗi 500 trong các ca hồi quy. |
| R8-04 | 🟡 Một phần | `eventSeq` không tồn tại trong phiên hợp lệ trả 404. Các nhánh thiếu dữ liệu khác vẫn chiếm phiên bản đề. |
| R8-05 | 🟡 Một phần | Cờ PIN đã gắn gia đình và hạn phiên, được xóa khi giao máy. Danh tính tab cũ vẫn có thể khiến kiểm tra PIN bị bỏ qua. |
| R8-06 | ✅ Đạt trong phạm vi kiểm thử | Đã bổ sung chỉ mục, bảng tạm và loại bỏ truy vấn gán grant tương quan. Chưa đo tải đồng thời trên DB thật. |

**Tổng cộng 2 đạt, 4 một phần, 0 chưa xử lý.**

### Những điểm sửa tốt

- `server/db/migrations/880_evidence_scope.sql` đã xử lý đúng trường hợp một đề chứa nhiều cơ hội thuộc các grant khác nhau.
- `server/learning/service.ts:154–159,208–213` đã xử lý bản ghi ngoài phạm vi trước khi tạo cơ hội mới.
- `server/media/service.ts:329–345` đã sử dụng danh sách mã cho phép theo từng loại sự kiện.
- `server/learning/verify.ts:47–49,71` đã từ chối sự kiện không tồn tại hoặc sai loại trong phiên hợp lệ.
- `lib/store.tsx:542` đã xóa cờ PIN khi giao máy cho trẻ.

## 3. Phát hiện mới theo mức độ

### 🔴 P0 — R9-01. Bằng chứng của grant đã thu hồi vẫn có thể ảnh hưởng hồ sơ hiện hành

**Đã tái hiện độc lập trên SQLite 870 → 880 bằng dữ liệu giả.**

Vị trí liên quan:

- `server/db/migrations/880_evidence_scope.sql:14–22,67–78`
- `server/learning/profile.ts:99–101,144–148`
- `tests/server-round8.test.ts:54–119`

Migration hiện xác định grant theo từng cơ hội. Nhưng một cơ hội lịch sử có thể chứa nhiều lần thử thuộc các grant khác nhau.

Tôi dựng trường hợp sau:

| Thành phần | Giá trị |
|---|---|
| Lần thử đầu | G1 đã thu hồi, trả lời sai |
| Lần thử thứ hai | G2 đang mở, trả lời đúng |
| Quan sát hiện hành | G2 |
| `initial_attempt_id` | Trỏ tới lần thử thuộc G1 |

Sau migration, truy vấn thực tế trả về:

| Trường | Kết quả |
|---|---|
| Grant quan sát | `G2` |
| Grant lần thử đầu | `G1` |
| `initial_outcome` | `incorrect` |
| Lần thử đầu trong `evidence_in_scope_attempts` | `NULL` |
| Quan sát trong `evidence_in_scope` | Vẫn tồn tại |

`profile.ts` đọc trực tiếp `initial_outcome` từ quan sát. Vì vậy, kết quả thuộc quyền cũ vẫn có thể đóng góp vào nhận định tiến bộ.

Đây là lỗi trên dữ liệu lịch sử hỗn hợp đã tái hiện. Tôi chưa xác nhận luồng ghi mới có thể tự tạo trạng thái này.

**Yêu cầu sửa:** Kiểm tra quan hệ giữa quan sát và từng `initial_attempt_id`, `post_attempt_id` theo grant, thế hệ và cơ hội. Dựng lại hoặc loại khỏi phạm vi những quan sát không chứng minh được nguồn hợp lệ.

---

### 🟠 P1 — R9-02. Yêu cầu thiếu dữ liệu vẫn chiếm phiên bản đề

**Đã tái hiện cả bốn trường hợp qua API.**

Vị trí liên quan:

- `server/learning/verify.ts:34–46,60–72,86–96`
- `server/learning/service.ts:154–171`
- `app/api/learning/events/route.ts:17–26`

| Yêu cầu đầu tiên | Phản hồi | Lần thử đúng tiếp theo |
|---|---:|---|
| Thiếu `eventSeq` | 201 | ❌ 409 `problem_mismatch` |
| `sessionId` không tồn tại | 201 | ❌ 409 `problem_mismatch` |
| Có attempt nhưng thiếu `answer` | 201 | ❌ 409 `problem_mismatch` |
| `itemKey` không khớp bài | 201 | ❌ 409 `problem_mismatch` |

Nguyên nhân là nhánh `unverified()` vẫn tạo bản ghi hỗ trợ sử dụng chung `problemVersionId` với bài chuẩn.

Hậu quả là trẻ có thể trả lời đúng nhưng hệ thống không ghi nhận được bước học tiếp theo.

**Yêu cầu sửa:** Tách định danh bằng chứng hỗ trợ khỏi phiên bản đề chuẩn, hoặc từ chối yêu cầu thiếu dữ liệu trước khi ghi. Bổ sung bốn test hồi quy trên.

---

### 🟠 P1 — R9-03. Xóa hồ sơ vẫn có thể để lại kết quả trong sự kiện lịch sử

**Đã tái hiện trên SQLite và dịch vụ xóa thực tế.**

Vị trí liên quan:

- `server/learning/purge.ts:17–22`
- `server/consent/service.ts:247`
- `tests/server-round8.test.ts:140–153`

Tôi mô phỏng dữ liệu lịch sử có mã kết quả nằm trong một sự kiện `hint`, sau đó yêu cầu xóa `learning_profile`.

| Hạng mục | Kết quả |
|---|---|
| Trạng thái job | `done` |
| Loại sự kiện | `hint` |
| `detail` sau xóa | `answer:17` |

Đường ghi hiện tại đã từ chối mã này. Tuy nhiên, cả bước xóa và kiểm tra hậu điều kiện đều chỉ xét `detail` của `attempt`.

**Yêu cầu sửa:** Làm sạch mã lịch sử ngoài danh sách cho phép theo từng loại sự kiện. Hậu điều kiện xóa phải kiểm tra cả các giá trị bất hợp lệ còn sót.

---

### 🟠 P1 — R9-04. Tab có danh tính phụ huynh cũ vẫn nhận phiên mới khi thiếu cờ PIN

**Đã tái hiện bằng hàm quyết định, chưa chạy trình duyệt.**

Vị trí liên quan:

- `lib/tab-identity.ts:27–30,76–80`
- `lib/store.tsx:251–260,299–331`
- `tests/tab-identity.test.ts:47,84–93`

| Tình huống | Kết quả |
|---|---|
| Không có danh tính tab, cờ PIN thuộc gia đình khác | ✅ `lock` |
| Không có danh tính tab, hạn phiên khác | ✅ `lock` |
| Có danh tính phụ huynh cũ, cùng gia đình, hạn phiên mới, thiếu cờ PIN | ❌ `adopt` |

Điều kiện hiện tại chỉ bắt buộc `pinVerified` khi `!stored`.

Ngoài ra, `refreshPinEpoch()` có thể cập nhật hạn phiên của cờ sẵn có. Cần xác định rõ trường hợp gia hạn hợp lệ và trường hợp cookie bị thay thế từ tab khác.

Đây là rủi ro cách ly giao diện trên thiết bị dùng chung. Chưa có bằng chứng về việc vượt quyền xác thực phía máy chủ.

**Yêu cầu sửa:** Ràng buộc quyền mở giao diện phụ huynh với phiên đã được xác thực trong tab và kiểm thử cả trường hợp còn danh tính cũ nhưng mất cờ PIN.

---

### 🟠 P1 — R9-05. DB đã chạy migration 880 cũ có nguy cơ không khởi động được

**Đã xác minh cơ chế từ chối checksum bằng SQLite.**

Vị trí liên quan:

- `server/db/index.ts:54–70`
- `server/db/migrations/880_evidence_scope.sql`
- `server/db/migrations.generated.ts`

Bản sửa vòng 8 thay đổi trực tiếp nội dung migration 880. Trong khi đó, migration runner kiểm tra checksum của migration đã áp dụng.

Khi mô phỏng DB có checksum 880 trước đó khác checksum hiện tại, kết quả là:

```text
Migration 880_evidence_scope.sql đã áp dụng nhưng nội dung bị đổi
```

| Trạng thái DB | Kết quả |
|---|---|
| DB mới | ✅ |
| DB 870 nâng lên 880 mới | ✅ |
| DB đã áp dụng 880 có checksum khác | ❌ Dừng migration |

Tôi chưa có bản DB 880 cũ nguyên gốc để chạy nâng cấp thực tế. Cơ chế từ chối đã được xác nhận.

**Yêu cầu sửa:** Nếu 880 cũ từng được sử dụng trên DB cần bảo tồn, phải có đường nâng cấp tương thích và migration sửa tiếp theo. Cần phân biệt dữ liệu còn có thể phục hồi với bằng chứng đã bị phiên bản 880 cũ xóa.

## 4. Bảng nghiệm thu từng phiếu Người A

Các phiếu ngoài phạm vi thay đổi vòng này kế thừa đánh giá vòng 8. Không coi đây là kết quả chạy lại toàn bộ chức năng.

| Phiếu | Trạng thái | Nhận xét |
|---|---|---|
| B01f — Kiểm kê web | ✅ Đạt | Kế thừa |
| B01i — Vòng gia đình | ✅ Đạt | Kế thừa |
| B01j — Checklist, trạng thái Lạc | 🟡 Một phần | Thiếu thiết bị thật, Reader |
| B03b — Kiến trúc, dữ liệu | ✅ Đạt | Kế thừa |
| B03d — OpenAPI | 🟡 Một phần | Chưa xác nhận toàn bộ hợp đồng |
| B03g — Mock chung | ✅ Đạt | Kế thừa |
| B04a — Dự án, DB | 🟡 Một phần | R9-01, R9-05 |
| B05a — Danh tính, phiên | 🟡 Một phần | R9-04 |
| B05b — Màn hình vào ứng dụng | 🟡 Một phần | Thiếu E2E |
| B06a — Dịch vụ task | ✅ Đạt | Kế thừa |
| B07a — Vòng gia đình nối API | 🟡 Một phần | Cách ly nhiều tab |
| B08d — Kiểm quyền tại biên | ✅ Đạt | Kế thừa phạm vi kiểm quyền phiên |
| B09b — Checklist hỗ trợ | ✅ Đạt | Kế thừa |
| B10i — Kho ảnh, phiên bản đề | ✅ Đạt | Kế thừa phạm vi lưu trữ |
| B10c — Nối hỏi bài | 🟡 Một phần | R9-02, thiếu Reader |
| B11a — Tóm tắt sự kiện | ✅ Đạt | Kế thừa |
| B12a — Lọc ngữ cảnh | ✅ Đạt | Kế thừa |
| **B13a — Thu hồi, xóa lan truyền** | **❌ Chưa** | **R9-01, R9-03** |
| B17b — Bằng chứng từng bước | 🟡 Một phần | R9-01, R9-02 |
| B17d — Hồ sơ từ lịch sử | 🟡 Một phần | R9-01 |
| B17f — Hiển thị tiến bộ | 🟡 Một phần | Độ tin cậy hồ sơ, cách ly tab |
| B16c — Seed/reset demo | ✅ Đạt | Kế thừa |
| T05 — SB và X3 | ✅ Đạt | Kế thừa |
| T07 — Dấu chân | ✅ Đạt | Kế thừa |
| T11 — Kiểm nhánh thử nghiệm | 🟡 Một phần | Thiếu thiết bị thật |

### Tổng hợp

| Phạm vi | Đạt | Một phần | Chưa |
|---|---:|---:|---:|
| 22 phiếu chính | 11 | 10 | 1 |
| 3 phiếu thử nghiệm | 2 | 1 | 0 |
| **Tổng vòng 9** | **13** | **11** | **1** |
| Vòng 8 | 13 | 11 | 1 |

Số lượng phiếu chưa thay đổi dù chất lượng triển khai đã tăng. Những lỗi còn lại vẫn nằm trong các phiếu chưa đủ điều kiện nghiệm thu từ vòng trước.

B17 được đánh giá về mặt kỹ thuật. Phạm vi sản phẩm 0.3 vẫn là đề xuất chưa được phê duyệt.

## 5. Trạng thái riêng B13a

Tiêu chí B13-1 trong `.harness/features.json` yêu cầu thu hồi chặn xử lý mới, xóa lan truyền và kiểm tra khả năng phục hồi dữ liệu đã xóa.

| Tiêu chí | Kết quả |
|---|---|
| Chặn attempt thuộc grant cũ | ✅ Kế thừa vòng 8 |
| Tách đề có nhiều cơ hội thuộc nhiều grant | ✅ Đạt |
| Bảo toàn G2 khi mất phiên nguồn | ✅ Đạt |
| Quan sát không sử dụng kết quả lần thử G1 | ❌ R9-01 |
| Chặn mã kết quả tùy ý khi ghi mới | ✅ Đạt |
| Xóa mọi `detail` của attempt | ✅ Đạt |
| Xóa kết quả lịch sử nằm trong sự kiện khác | ❌ R9-03 |
| Audit, hủy job, retry | ✅ Theo bằng chứng hiện có |
| Nâng cấp DB đã chạy 880 cũ | ❌ R9-05 nếu checksum khác |
| Cache, summary, provider thực tế | ⚪ Chưa đủ bằng chứng |
| Backup restore không hồi sinh dữ liệu | ⚪ Chưa xác minh |

**B13a vẫn chưa đạt nghiệm thu B13-1.** Chưa nên đóng phiếu.

## 6. Mức sẵn sàng demo

| Phạm vi demo | Quyết định |
|---|---|
| Một gia đình giả, DB mới, luồng chuẩn | 🟢 Có thể |
| Giao việc, checklist, phụ huynh xác nhận | 🟢 Có thể trên môi trường kiểm soát |
| Hỏi bài theo kịch bản chuẩn, dữ liệu giả | 🟡 Có điều kiện |
| Nhiều gia đình giả, trình duyệt tách biệt, chỉ task/checklist | 🟡 Có điều kiện |
| Nhiều gia đình với đầy đủ chức năng | 🔴 Chưa |
| Nhiều gia đình dùng chung thiết bị | 🔴 Chưa |
| Nâng cấp DB chứa lịch sử thật | 🔴 Chưa |
| Trẻ thật hoặc production | 🔴 Chưa |

### Thứ tự sửa đề xuất cho vòng 10

1. **P0 — R9-01.** Kiểm tra nguồn của từng lần thử được quan sát tham chiếu.
2. **P1 — R9-02.** Ngăn dữ liệu hỗ trợ chiếm phiên bản đề chuẩn.
3. **P1 — R9-03.** Làm sạch dữ liệu kết quả lịch sử trên mọi loại sự kiện.
4. **P1 — R9-04.** Hoàn thiện cách ly PIN và chạy browser E2E nhiều tab.
5. **P1 — R9-05.** Xác minh đường nâng cấp từ DB 880 cũ.
6. Chạy lại toàn bộ test, typecheck, browser E2E và kiểm tra migration trên DB lưu ở ổ đĩa.

---

**Phán quyết vòng 9:** Người A đã đủ cơ sở để trình diễn kỹ thuật có kiểm soát bằng dữ liệu giả trên DB mới. Chưa đủ điều kiện nghiệm thu toàn bộ FE/BE/luồng hoặc mở thử nghiệm đầy đủ nhiều gia đình. Điểm chặn quan trọng nhất hiện nay là tính toàn vẹn của bằng chứng học tập sau thu hồi quyền và khả năng xóa sạch dữ liệu dẫn xuất.
