Reading prompt from stdin...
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
session id: 01a29f35-d9dc-71d0-a8c6-35421641a592
--------
user
Đánh giá chỉ đọc VÒNG 20 (chấm lại) UX/UI sau vòng sửa theo review vòng 18 của bạn (docs/reports/danh-gia-codex-ux-vong18.md, mục 5 "SỬA TIẾP"). Mười ảnh chụp mới 390×844 (full page, dữ liệu demo seed 36 việc) đính kèm: ph-hom-nay, ph-tien-bo, ph-giao-viec, ph-gia-dinh, ph-giao-may (ba mẹ); be-nha, be-hoi-bai, be-viec, be-cua-to, be-chuan-bi-cap (bé). Đọc báo cáo: docs/reports/ux-vong19-ba-me.md, ux-vong19-be.md, ux-vong19-dem-chu.md, ux-vong20-ton-dong.md (bảng đếm chữ chuẩn, bộ đếm web/e2e/_wordcount.py) và docs/23-chia-task.md. Kiểm cả mã web/app/phu-huynh/**, web/app/(child)/**, web/components/visual/**.
Chấm NGHIÊM, trung thực, như vòng 18: (1) bảng 10 màn: chữ/chiều cao so ngưỡng, CTA, trực quan, kết quả (đạt/một phần/chưa) + điểm /10; nêu lỗi còn nhìn thấy trong ảnh; (2) từng mục SỬA TIẾP của bạn (P0.1, P1.1–P1.8, P2.1, P2.2) đã xử lý đúng chưa (đạt/một phần/chưa, 1 dòng lý do); (3) lỗi UX luồng/a11y còn lại; (4) bất biến (đáp án không lộ ở API mode, bé tự báo ≠ ba mẹ xác nhận, hai tài khoản độc lập, không điểm tổng/xếp hạng); (5) docs/23 khớp thực tế chưa; (6) KẾT LUẬN: điểm tổng /10, sẵn sàng demo cho người dùng tự dùng chưa, và nếu CHƯA thì danh sách SỬA TIẾP ngắn theo ưu tiên (file, thay đổi, nghiệm thu). Tiếng Việt, ngắn gọn, có bảng; KHÔNG sửa file.

codex
Mình sẽ dùng skill `companion-review` để đối chiếu 10 ảnh với tiêu chí vòng 18, bộ đếm chữ và mã hiện tại. Mình chỉ đọc, không sửa file hay thay đổi trạng thái công việc.
exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command '[Console]::OutputEncoding = [Text.Encoding]::UTF8; python scripts/harness.py context; python scripts/harness.py status; Get-Content -Encoding UTF8 .agents/skills/companion-review/SKILL.md; git status --short' in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 352ms:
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
 M docs/03-user-experience.md
 M docs/09-decisions-and-open-questions.md
 M docs/14-companion-design.md
 M docs/23-chia-task.md
 M web/app/(child)/chuan-bi-cap/page.tsx
 M web/app/(child)/gioi-thieu/page.tsx
 M web/app/(child)/hoi-bai/flow.ts
 M web/app/(child)/hoi-bai/page.tsx
 M web/app/(child)/layout.tsx
 M web/app/(child)/page.tsx
 M web/app/(child)/tien-bo/page.tsx
 M web/app/(child)/viec-hom-nay/StepGuide.tsx
 M web/app/(child)/viec-hom-nay/[id]/page.tsx
 M web/app/(child)/viec-hom-nay/guide.module.css
 M web/app/(child)/viec-hom-nay/page.tsx
 M web/app/globals.css
 M web/app/layout.tsx
 M web/app/phu-huynh/_components/ConfirmButton.tsx
 M web/app/phu-huynh/_components/format.ts
 M web/app/phu-huynh/dang-nhap/page.tsx
 M web/app/phu-huynh/giao-viec/page.tsx
 M web/app/phu-huynh/ho-so/page.tsx
 M web/app/phu-huynh/layout.tsx
 M web/app/phu-huynh/page.tsx
 M web/app/phu-huynh/parent.module.css
 M web/app/phu-huynh/tien-bo/page.tsx
 M web/app/phu-huynh/viec/[id]/page.tsx
 M web/components/ChildShell.tsx
 M web/components/Icon.tsx
 M web/components/Lac.tsx
 M web/components/ui.tsx
 M web/lib/math.ts
 M web/lib/store.tsx
 M web/lib/tasks.ts
 M web/next.config.mjs
 M web/package.json
 M web/tests/logic.test.ts
?? .tmp-wc.sqlite
?? .tmp-wc.sqlite-shm
?? .tmp-wc.sqlite-wal
?? Lac_Mascot.zip
?? "docs (2).zip"
?? docs/24-ke-hoach-nguoi-a.md
?? docs/adr/
?? docs/openapi/
?? docs/reports/
?? web/app/(child)/chuan-bi-cap/cap.module.css
?? web/app/(child)/gioi-thieu/nguoi-lon/
?? web/app/(child)/hoi-bai/hoi.module.css
?? web/app/(child)/hoi-bai/parts.tsx
?? web/app/(child)/hoi-bai/useLesson.ts
?? web/app/(child)/nha.module.css
?? web/app/(child)/tien-bo/cua-to.module.css
?? web/app/(child)/viec-hom-nay/TaskGroup.tsx
?? web/app/(child)/viec-hom-nay/groups.ts
?? web/app/(child)/viec-hom-nay/viec.module.css
?? web/app/api/
?? web/app/error.tsx
?? web/app/not-found.tsx
?? web/app/phu-huynh/_components/ChildAccountPanel.tsx
?? web/app/phu-huynh/_components/ConfirmAct.tsx
?? web/app/phu-huynh/_components/DeletionPanel.tsx
?? web/app/phu-huynh/_components/HandOver.tsx
?? web/app/phu-huynh/_components/PendingDeletions.tsx
?? web/app/phu-huynh/_components/ProgressSummary.tsx
?? web/app/phu-huynh/_components/consent.tsx
?? web/app/phu-huynh/bat-dau/
?? web/app/phu-huynh/giao-may/
?? web/app/phu-huynh/giaoviec.module.css
?? web/app/phu-huynh/ho-so/du-lieu/
?? web/app/phu-huynh/phA.module.css
?? web/app/vao/
?? web/build.log
?? web/components/Banners.tsx
?? web/components/ChildGate.tsx
?? web/components/ChildHistory.tsx
?? web/components/ChildLoginForm.tsx
?? web/components/HandBack.tsx
?? web/components/ProfileView.tsx
?? web/components/visual/
?? web/e2e/
?? web/instrumentation.ts
?? web/lib/activity-series.ts
?? web/lib/api-client.ts
?? web/lib/api.ts
?? web/lib/bank-public.ts
?? web/lib/child-home.ts
?? web/lib/curriculum.ts
?? web/lib/deletion.ts
?? web/lib/demo-profile.ts
?? web/lib/lesson-demo.ts
?? web/lib/lesson.ts
?? web/lib/math-eval.ts
?? web/lib/overview.ts
?? web/lib/stale.ts
?? web/lib/tab-identity.ts
?? web/lib/text.ts
?? web/public/illustrations/
?? web/scripts/
?? web/server/
?? web/tests/activity-series.test.ts
?? web/tests/auth.test.ts
?? web/tests/child-home.test.ts
?? web/tests/child-task-groups.test.ts
?? web/tests/consent.test.ts
?? web/tests/context.test.ts
?? web/tests/curriculum.test.ts
?? web/tests/fe-api.test.ts
?? web/tests/fe-gaps.test.ts
?? web/tests/fe-review.test.ts
?? web/tests/fe-round16.test.ts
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
?? web/tests/overview-counts.test.ts
?? web/tests/overview.test.ts
?? web/tests/progress-view.test.ts
?? web/tests/seed-history.test.ts
?? web/tests/server-child-account.test.ts
?? web/tests/server-round10.test.ts
?? web/tests/server-round11.test.ts
?? web/tests/server-round12.test.ts
?? web/tests/server-round13.test.ts
?? web/tests/server-round14.test.ts
?? web/tests/server-round2.test.ts
?? web/tests/server-round3.test.ts
?? web/tests/server-round4.test.ts
?? web/tests/server-round5.test.ts
?? web/tests/server-round6.test.ts
?? web/tests/server-round7.test.ts
?? web/tests/server-round8.test.ts
?? web/tests/server-round9.test.ts
?? web/tests/server-ui-round16-lesson.test.ts
?? web/tests/server-ui-round16-tasks.test.ts
?? web/tests/server-ui-round16.test.ts
?? web/tests/server-ui-round19.test.ts
?? web/tests/tab-identity.test.ts
?? web/tests/tasks.test.ts
?? web/tests/visual-b-logic.test.ts
?? web/tests/visual-status.test.ts
?? web/tests/wiring.test.ts

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "[Console]::OutputEncoding = [Text.Encoding]::UTF8; Get-Content -Encoding UTF8 .agents/skills/companion-review/SKILL.md,docs/reports/danh-gia-codex-ux-vong18.md; rg -n 'B01|B07|B10|B11|B12' .harness/features.json" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 174ms:
---
name: companion-review
description: Review an AI Companion task against its product criteria and risk boundaries, with reproducible findings and no implementation edits unless fixes are requested.
---

Read task criteria via `python scripts/harness.py context --task TASK_ID`, then inspect its changes and evidence. Use `.harness/prompts/review.md` for reporting. Review is independent of claiming or completing implementation work.

Prioritize cross-family access, child/parent privilege separation, task completion provenance, revoked/deleted memory and unvalidated model outputs when relevant. Cite the trigger, affected file and user-visible consequence for each finding. Distinguish actual test results from untested reasoning.

For an enforced read-only native pass, use `python scripts/harness.py run --provider codex --task TASK_ID --mode review`; it emits a report and does not mark the task complete. A conversation review does not automatically imply a sandbox change, so avoid modifying files in that mode.
Reading prompt from stdin...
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
session id: 01a29ede-99a0-7201-a046-cb7cbcbe334c
--------
user
Đánh giá chỉ đọc CUỐI CÙNG (vòng 18) về UX/UI sau khi các lập trình viên đã sửa theo đặc tả của bạn (docs/reports/ux-it-chu-dac-ta.md). Người dùng nhận xét trước đó: "quá nhiều chữ, thiếu trực quan, trải nghiệm rất tệ". Mười ảnh chụp mới 390×844 (full page, dữ liệu demo seed) đính kèm: ph-hom-nay, ph-tien-bo, ph-giao-viec, ph-gia-dinh, ph-giao-may (ba mẹ); be-nha, be-hoi-bai, be-viec, be-cua-to, be-chuan-bi-cap (bé). Đọc thêm: docs/reports/ux-it-chu-ket-qua-dev-a.md, -dev-b.md, -dev-c.md, -giao-viec.md, -hoi-bai.md và docs/23-chia-task.md (PH1–PH5, BE01–BE18, bảng kiểm). Mã: web/app/phu-huynh/**, web/app/(child)/**, web/components/visual/**.
Hãy chấm NGHIÊM và trung thực: (1) mỗi trong 10 màn: đạt/một phần/chưa theo đúng tiêu chí đặc tả của bạn (ngân sách chữ, một CTA, chiều cao ≤1,5 viewport, hiểu bằng hình), nêu lỗi còn lại nhìn thấy trong ảnh (chữ thừa, đoạn dài, nút cạnh tranh, bố cục lệch, trang dài, ô trống xấu, tương phản, chữ nhỏ); (2) lỗi UX luồng và a11y còn lại; (3) bất biến: đáp án không lộ trong client, bé tự báo ≠ ba mẹ xác nhận, hai tài khoản độc lập, không điểm tổng/xếp hạng; (4) tài liệu docs/23 có khớp giao diện thực không (nêu chỗ lệch); (5) kết luận: sẵn sàng demo cho người dùng chưa? và danh sách SỬA TIẾP theo thứ tự ưu tiên, mỗi mục ghi file, thay đổi cụ thể, tiêu chí nghiệm thu. Trả lời tiếng Việt, ngắn gọn, có bảng; KHÔNG sửa file.

codex
Mình sẽ dùng skill `companion-review` để đối chiếu 10 ảnh với đặc tả, mã và tài liệu. Mình chỉ đọc, giữ nguyên file và trạng thái công việc.
exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command '[Console]::OutputEncoding=[Text.Encoding]::UTF8; python scripts/harness.py context; python scripts/harness.py status; Get-Content -Encoding utf8 .agents/skills/companion-review/SKILL.md; git status --short' in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 328ms:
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
 M docs/03-user-experience.md
 M docs/09-decisions-and-open-questions.md
 M docs/14-companion-design.md
 M docs/23-chia-task.md
 M web/app/(child)/chuan-bi-cap/page.tsx
 M web/app/(child)/hoi-bai/flow.ts
 M web/app/(child)/hoi-bai/page.tsx
 M web/app/(child)/layout.tsx
 M web/app/(child)/page.tsx
 M web/app/(child)/tien-bo/page.tsx
 M web/app/(child)/viec-hom-nay/StepGuide.tsx
 M web/app/(child)/viec-hom-nay/[id]/page.tsx
 M web/app/(child)/viec-hom-nay/guide.module.css
 M web/app/(child)/viec-hom-nay/page.tsx
 M web/app/globals.css
 M web/app/layout.tsx
 M web/app/phu-huynh/_components/ConfirmButton.tsx
 M web/app/phu-huynh/_components/format.ts
 M web/app/phu-huynh/dang-nhap/page.tsx
 M web/app/phu-huynh/giao-viec/page.tsx
 M web/app/phu-huynh/ho-so/page.tsx
 M web/app/phu-huynh/layout.tsx
 M web/app/phu-huynh/page.tsx
 M web/app/phu-huynh/parent.module.css
 M web/app/phu-huynh/tien-bo/page.tsx
 M web/app/phu-huynh/viec/[id]/page.tsx
 M web/components/ChildShell.tsx
 M web/components/Icon.tsx
 M web/components/Lac.tsx
 M web/components/ui.tsx
 M web/lib/math.ts
 M web/lib/store.tsx
 M web/lib/tasks.ts
 M web/next-env.d.ts
 M web/next.config.mjs
 M web/package.json
 M web/tests/logic.test.ts
?? Lac_Mascot.zip
?? "docs (2).zip"
?? docs/24-ke-hoach-nguoi-a.md
?? docs/adr/
?? docs/openapi/
?? docs/reports/
?? web/app/(child)/chuan-bi-cap/cap.module.css
?? web/app/(child)/hoi-bai/hoi.module.css
?? web/app/(child)/hoi-bai/parts.tsx
?? web/app/(child)/hoi-bai/useLesson.ts
?? web/app/(child)/nha.module.css
?? web/app/(child)/viec-hom-nay/groups.ts
?? web/app/(child)/viec-hom-nay/viec.module.css
?? web/app/api/
?? web/app/error.tsx
?? web/app/not-found.tsx
?? web/app/phu-huynh/_components/ChildAccountPanel.tsx
?? web/app/phu-huynh/_components/ConfirmAct.tsx
?? web/app/phu-huynh/_components/DeletionPanel.tsx
?? web/app/phu-huynh/_components/HandOver.tsx
?? web/app/phu-huynh/_components/PendingDeletions.tsx
?? web/app/phu-huynh/_components/ProgressSummary.tsx
?? web/app/phu-huynh/_components/consent.tsx
?? web/app/phu-huynh/bat-dau/
?? web/app/phu-huynh/giao-may/
?? web/app/phu-huynh/giaoviec.module.css
?? web/app/phu-huynh/ho-so/du-lieu/
?? web/app/phu-huynh/phA.module.css
?? web/app/vao/
?? web/build.log
?? web/components/Banners.tsx
?? web/components/ChildGate.tsx
?? web/components/ChildHistory.tsx
?? web/components/ChildLoginForm.tsx
?? web/components/HandBack.tsx
?? web/components/ProfileView.tsx
?? web/components/visual/
?? web/e2e/
?? web/instrumentation.ts
?? web/lib/activity-series.ts
?? web/lib/api-client.ts
?? web/lib/api.ts
?? web/lib/bank-public.ts
?? web/lib/child-home.ts
?? web/lib/curriculum.ts
?? web/lib/deletion.ts
?? web/lib/demo-profile.ts
?? web/lib/lesson-demo.ts
?? web/lib/lesson.ts
?? web/lib/math-eval.ts
?? web/lib/overview.ts
?? web/lib/stale.ts
?? web/lib/tab-identity.ts
?? web/lib/text.ts
?? web/public/illustrations/
?? web/scripts/
?? web/server/
?? web/tests/activity-series.test.ts
?? web/tests/auth.test.ts
?? web/tests/child-home.test.ts
?? web/tests/child-task-groups.test.ts
?? web/tests/consent.test.ts
?? web/tests/context.test.ts
?? web/tests/curriculum.test.ts
?? web/tests/fe-api.test.ts
?? web/tests/fe-gaps.test.ts
?? web/tests/fe-review.test.ts
?? web/tests/fe-round16.test.ts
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
?? web/tests/overview-counts.test.ts
?? web/tests/overview.test.ts
?? web/tests/progress-view.test.ts
?? web/tests/seed-history.test.ts
?? web/tests/server-child-account.test.ts
?? web/tests/server-round10.test.ts
?? web/tests/server-round11.test.ts
?? web/tests/server-round12.test.ts
?? web/tests/server-round13.test.ts
?? web/tests/server-round14.test.ts
?? web/tests/server-round2.test.ts
?? web/tests/server-round3.test.ts
?? web/tests/server-round4.test.ts
?? web/tests/server-round5.test.ts
?? web/tests/server-round6.test.ts
?? web/tests/server-round7.test.ts
?? web/tests/server-round8.test.ts
?? web/tests/server-round9.test.ts
?? web/tests/server-ui-round16-lesson.test.ts
?? web/tests/server-ui-round16-tasks.test.ts
?? web/tests/server-ui-round16.test.ts
?? web/tests/tab-identity.test.ts
?? web/tests/tasks.test.ts
?? web/tests/visual-b-logic.test.ts
?? web/tests/visual-status.test.ts
?? web/tests/wiring.test.ts

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "[Console]::OutputEncoding=[Text.Encoding]::UTF8; Get-Content -Encoding utf8 .agents/skills/companion-review/SKILL.md; rg -A12 '\"B01\"' .harness/features.json | Select-Object -First 14; Get-Content -Encoding utf8 docs/reports/ux-it-chu-dac-ta.md" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 239ms:
---
name: companion-review
description: Review an AI Companion task against its product criteria and risk boundaries, with reproducible findings and no implementation edits unless fixes are requested.
---

Read task criteria via `python scripts/harness.py context --task TASK_ID`, then inspect its changes and evidence. Use `.harness/prompts/review.md` for reporting. Review is independent of claiming or completing implementation work.

Prioritize cross-family access, child/parent privilege separation, task completion provenance, revoked/deleted memory and unvalidated model outputs when relevant. Cite the trigger, affected file and user-visible consequence for each finding. Distinguish actual test results from untested reasoning.

For an enforced read-only native pass, use `python scripts/harness.py run --provider codex --task TASK_ID --mode review`; it emits a report and does not mark the task complete. A conversation review does not automatically imply a sandbox change, so avoid modifying files in that mode.
      "id": "B01",
      "title": "Phỏng vấn, prototype learning/việc mẫu, nhân vật",
      "depends_on": [
        "H00"
      ],
      "docs": [
        "docs/01-product-vision.md",
        "docs/02-prd-mvp.md",
        "docs/03-user-experience.md",
        "docs/14-companion-design.md",
        "docs/17-math-assessment.md",
        "docs/21-textbook-reference.md"
      ],
--
# A. Chẩn đoán hiện trạng

| Màn hình | Số từ hiện tại ≈ | Chiều cao | Vấn đề lớn nhất |
|---|---:|---:|---|
| PH – Hôm nay | 210 | 1.656 px | Thông tin quan trọng bị chia thành nhiều thẻ, số đếm khó hiểu |
| PH – Tiến bộ | 850 | 5.505 px | Cùng một dữ liệu được diễn giải hai lần, không có biểu đồ |
| PH – Giao việc | 150 | 1.500 px | Phải đọc hướng dẫn, mẫu, biểu mẫu rồi xem lại nội dung trùng lặp |
| PH – Gia đình | 330 | 2.113 px | Quyền riêng tư và xóa dữ liệu chiếm gần toàn bộ trang |
| PH – Giao máy | 105 | 844 px | Hai lựa chọn đơn giản được diễn giải như tài liệu hướng dẫn |
| Bé – Nhà | 75 | 844 px* | Lạc nhỏ, lời thoại vô nghĩa, quá nhiều lựa chọn ngang cấp |
| Bé – Hỏi bài | 39 | 844 px* | Lời thoại đọc lại chức năng của các nút |
| Bé – Việc | 80+ | >5.000 px** | Việc cũ lấn át việc hôm nay, trạng thái lặp lại |
| Bé – Của tớ | 75+ | ≥844 px* | Dùng giao diện phân tích của người lớn cho trẻ |
| Bé – Soạn cặp | 110 | 844 px* | Bé phải đọc để phân biệt tập thử và việc được giao |

\* Ảnh phía bé cao 844 px vì `.shell .main` có vùng cuộn riêng trong `globals.css:354`. Chưa xác định được toàn bộ chiều cao nội dung từ ảnh.

\** Theo báo cáo demo. Số từ là ước lượng từ nội dung nhìn thấy.

**Bốn vấn đề gốc**

- **Lạm dụng thẻ:** gần như mọi thông tin đều có nền trắng, viền, bo góc và tiêu đề.
- **Lạm dụng lời giải thích:** giao diện liên tục giải thích cách giao diện hoạt động.
- **Thiếu phân cấp:** nút phụ có độ nổi bật gần bằng nút chính.
- **Thiếu hình ảnh mang thông tin:** có icon nhưng phần lớn vẫn phải đọc chữ mới hiểu trạng thái.

---

# B. Đặc tả từng màn hình

## Quy chuẩn áp dụng cho cả 10 màn

| Thuộc tính | Ba mẹ | Bé |
|---|---|---|
| Lề ngang | 16 px | 16 px |
| Khoảng cách khối | 16 px | 16–20 px |
| Tiêu đề | 22–24 px | 24–28 px |
| Nội dung | 16 px | 18 px |
| Nút chính | Cao 52 px | Cao 60–64 px |
| Vùng chạm tối thiểu | 44 × 44 px | 48 × 48 px |
| Icon hành động | 24–32 px | 36–48 px |
| Bo góc | 16 px | 20–24 px |
| Chiều cao mặc định tối đa | 1.266 px | 1.266 px, tính cả vùng cuộn |

### Bảng màu trạng thái

| Trạng thái | Biểu tượng | Nền | Chữ/icon |
|---|---|---|---|
| Cần giúp | Bàn tay giơ lên | `#FFF0D9` | `#92400E` |
| Đang làm | Vòng tiến độ | `#E0EEFF` | `#174985` |
| Tạm nghỉ | Pause | `#F1F0ED` | `#475569` |
| Con báo xong | Đồng hồ | `#EEE8FF` | `#6240A5` |
| Ba mẹ xác nhận | Khiên có dấu ✓ | `#DCF5E8` | `#12613F` |
| Chưa bắt đầu | Vòng tròn rỗng | `#F1F5F9` | `#475569` |
| Xóa dữ liệu | Thùng rác | `#FEECEC` | `#A61B1B` |

Giữ xanh ngọc `#0F766E` cho hành động chính của ba mẹ, xanh dương `#1C4F8B` cho bé. Không dùng màu làm dấu hiệu duy nhất.

---

## 1. PH – Hôm nay

**File:** `web/app/phu-huynh/page.tsx`, `layout.tsx`, `web/lib/overview.ts`.

### BỎ

- “Chào ba mẹ!”
- “Việc con báo là con tự báo. Chỉ việc ba mẹ xác nhận mới tính là xong.”
- “Bước chưa đánh dấu đầu tiên…”
- Thẻ lớn “Lạc kể ba mẹ nghe”.
- “Hiển thị việc có ngày trong khoảng đang tải của máy này…”
- Nút Giao việc lặp với thanh điều hướng khi đã có việc.

### THAY BẰNG

```text
[Avatar] Bé Mít ▾          [📱] [⋯]
         ‹  Hôm nay, 22/12  ›

┌──────────┬──────────┬──────────┐
│    ✋    │    ◷     │    🛡    │
│     1    │     1    │     1    │
│ Cần giúp │ Con báo  │ Xác nhận │
└──────────┴──────────┴──────────┘
        2 việc đang làm

┌───────────────────────────────┐
│ ✋  Ôn bảng nhân 2 và 5       │
│     ● ● ○             2/3     │
│        [ Giúp con ]           │
└───────────────────────────────┘

Việc hôm nay                    5
🎒 Chuẩn bị cặp              ○   ›
📘 Ôn bảng nhân             ✋   ›
📗 Học tiếng Anh            ◷   ›
             Xem thêm

🐉 Hoạt động gần đây           ›
```

- Header 56 px. Đưa đăng xuất vào menu `⋯`, giữ dấu hiệu khu ba mẹ bằng icon khiên.
- Ba ô số cao 96 px, số 34 px. Chạm để lọc danh sách.
- Dòng số dư có thể chạm, dùng “Còn lại 2” nếu gồm nhiều trạng thái.
- Thẻ ưu tiên cao tối đa 152 px. Chỉ một nút chính.
- Không có yêu cầu giúp thì chuyển sang “Xem việc” đang chờ xác nhận. Không có việc thì hiện “Giao việc”.
- Yêu cầu ngày khác nằm trong nhóm riêng có ngày.
- Lạc 40 px cạnh một hoạt động gần nhất. Chạm mở nhật ký và nguồn sự kiện.

### CHỮ CÒN LẠI

`Hôm nay` · `Cần giúp` · `Con báo` · `Đã xác nhận` · `Còn lại` · `Giúp con` · `Việc hôm nay` · `Xem thêm` · `Hoạt động` · `Luyện tập`.

### GỌN CHIỀU DÀI

Mục tiêu **850–1.000 px**. Hiện ba việc, tối đa một yêu cầu nổi bật. Nhật ký mở trong màn riêng hoặc bảng trượt.

### NGHIỆM THU

- ≤65 từ.
- Ba số và nút ưu tiên nằm trong 480 px đầu.
- Tổng ba nhóm cộng phần còn lại bằng tổng việc trong ngày.
- Chạm bộ lọc thấy đúng số việc.

---

## 2. PH – Tiến bộ

**File:** `phu-huynh/tien-bo/page.tsx`, `_components/ProgressSummary.tsx`, `web/components/ProfileView.tsx`.

### BỎ

- “Đây là việc con đã làm trong từng bài, không phải đánh giá năng lực.”
- “Mới có ít quan sát”.
- Toàn bộ danh sách tóm tắt bằng câu “Tự làm đúng ngay…”.
- Mười thẻ lặp “Chưa đủ dữ liệu”.
- Đoạn “Chưa đủ lần tự làm để kết luận…”.
- Khối “Cần biết” dạng bốn đoạn văn. Chuyển nội dung cần thiết vào `ⓘ`.

### THAY BẰNG

```text
Tiến bộ                    ⓘ

[ 7 ngày ] [ 30 ngày ]

  17
  Lượt ghi nhận

  6 ┤             ▇
  4 ┤       ▇     ▇   ▇
  2 ┤   ▇   ▇  ▇  ▇   ▇
  0 └──────────────────────
      T4 T5 T6 T7 CN T2 T3

  ● Tự làm    ● Có gợi ý

Con đã luyện
┌──────────────┬──────────────┐
│  +   Cộng   ›│  −   Trừ    ›│
│  ×   Nhân   ›│              │
└──────────────┴──────────────┘

[ Xem lịch sử ]
```

*Số liệu và chiều cao cột trong sơ đồ chỉ minh họa bố cục.*

- Thay hai khối tổng hợp hiện tại bằng một biểu đồ 7 ngày.
- Gom bước theo phép toán trước, sau đó mới mở “Chọn phép tính”, “Tính kết quả”.
- Mỗi phép toán là ô cao 72 px, ký hiệu 32 px.
- Chạm cột để xem lịch sử ngày đó. Chạm phép toán để lọc.
- Nút báo sai nằm trên từng bản ghi chi tiết.

### CHỮ CÒN LẠI

`Tiến bộ` · `7 ngày` · `30 ngày` · `Lượt ghi nhận` · `Tự làm` · `Có gợi ý` · `Con đã luyện` · `Cộng` · `Trừ` · `Nhân` · `Xem lịch sử` · `Báo sai`.

### GỌN CHIỀU DÀI

Mục tiêu **800–950 px**, giảm khoảng 83% so với ảnh. Chi tiết mở theo lựa chọn, không render toàn bộ lịch sử trong màn chính.

### NGHIỆM THU

- ≤55 từ.
- Biểu đồ và lối vào lịch sử trong màn đầu.
- Không có thẻ bước lặp mặc định.
- Không kết luận năng lực khi B17 chưa được duyệt.

---

## 3. PH – Giao việc

**File:** `phu-huynh/giao-viec/page.tsx`, `parent.module.css`.

### BỎ

- “Chọn mẫu, kiểm tra phần xem trước rồi giao…”
- “Điền sẵn 5 bước, sửa được”.
- “Tự đặt tên việc và các bước”.
- “Hoặc dùng lại việc gần đây của…”
- Ba nút việc gần đây xếp dọc.
- Khối xem trước luôn mở.
- “Lưu nháp: con chưa thấy việc cho đến khi ba mẹ giao.”

### THAY BẰNG

```text
‹  Giao việc                ⋯

[Avatar] Bé Mít ▾

┌──────────────┬──────────────┐
│     🎒 ✓     │      📚      │
│  Chuẩn bị cặp│    Học bài   │
└──────────────┴──────────────┘

Gần đây     [Ôn Toán] [Soạn cặp] →

Tên việc
[ Chuẩn bị cặp cho ngày mai ]

[ Hôm nay ✓ ] [ Mai ] [ 📅 ]

☑ 5 bước                   Sửa ›
👁 Xem trước                   ›

[          Giao việc           ]
             Lưu nháp
```

- Hai hình minh họa 56 px, thẻ cao 112 px.
- Việc gần đây dùng carousel ngang, tối đa năm mẫu.
- Chỉ hiện date picker khi chọn lịch.
- Bấm “Sửa” mở bảng trượt chỉnh checklist, giữ giới hạn bước hiện hành.
- Xem trước lấy trực tiếp dữ liệu form.
- Bỏ `.actionBar` sticky trên điện thoại khi form đã gọn, tránh hai thanh chiếm đáy màn hình.
- Khi gửi khóa nút để tránh giao trùng.

### CHỮ CÒN LẠI

`Giao việc` · `Chuẩn bị cặp` · `Học bài` · `Gần đây` · `Tên việc` · `Hôm nay` · `Mai` · `Chọn ngày` · `Sửa` · `Xem trước` · `Lưu nháp`.

### GỌN CHIỀU DÀI

Mục tiêu **750–900 px**. Chỉnh bước và xem trước theo yêu cầu.

### NGHIỆM THU

- ≤45 từ.
- Nút giao nằm trước mép trên thanh điều hướng ở 390 × 844.
- Giao mẫu có sẵn trong tối đa hai lần chạm từ màn Giao việc.
- Không che ô nhập khi bàn phím mở.

---

## 4. PH – Gia đình

**File:** `phu-huynh/ho-so/page.tsx`, `_components/consent.tsx`, `DeletionPanel.tsx`, `ChildAccountPanel.tsx`.

### BỎ

- Thanh bốn nút điều hướng nội trang.
- “Hồ sơ, thiết bị, quyền và dữ liệu của…”
- “Chưa sửa được biệt danh hay tuổi trong bản này…”
- Tất cả đoạn “Khi bật… Khi tắt…” khỏi giao diện mặc định.
- “Máy chủ chặn mục bị tắt ngay lập tức.”
- Ba nút xóa dữ liệu luôn hiện.
- Khung cảnh báo xóa toàn bộ hồ sơ trên trang chính.

### THAY BẰNG

```text
Gia đình

[🐲] Bé Mít · 9 tuổi          ▾
     + Thêm bé

Thiết bị
📱 Giao máy                    ›
🔑 Tài khoản con               ›

Quyền riêng tư
💬 Hướng dẫn         ⓘ    [●]
📷 Đọc ảnh           ⓘ    [●]
🌱 Lưu tiến bộ       ⓘ    [●]

🗂 Quản lý dữ liệu             ›
↪ Đăng xuất                    ›
```

- Mỗi hàng cao 60–64 px. Chia nhóm bằng khoảng trắng và đường phân cách.
- Toggle 52 × 32 px, có nhãn trạng thái cho trình đọc màn hình.
- `ⓘ` mở bảng giải thích riêng từng quyền.

| Quyền | Nội dung sau khi chạm ⓘ |
|---|---|
| Hướng dẫn | Lạc dùng đề để hướng dẫn từng bước. |
| Đọc ảnh | Con tự chọn ảnh và xác nhận đề. |
| Lưu tiến bộ | Lưu các bước Toán con đã thử. |

- Nêu rõ hậu quả khi thay đổi quyền trước khi xác nhận nếu cần.
- Khi chưa đồng ý, công tắc mặc định tắt.
- Xóa dữ liệu mở màn riêng. Chỉ hiện nút đỏ trong luồng xác nhận cụ thể, kèm đúng tên bé và phạm vi xóa.

### CHỮ CÒN LẠI

`Gia đình` · `Thêm bé` · `Thiết bị` · `Giao máy` · `Tài khoản con` · `Quyền riêng tư` · `Hướng dẫn` · `Đọc ảnh` · `Lưu tiến bộ` · `Quản lý dữ liệu` (tiêu đề hàng, nút dùng `Dữ liệu`) · `Đăng xuất`.

### GỌN CHIỀU DÀI

Mục tiêu **750–900 px**. Màn cài đặt không cần nút chính tô kín.

### NGHIỆM THU

- ≤45 từ.
- Ba quyền nhìn thấy trên màn đầu.
- Không có đoạn diễn giải dưới toggle.
- Tắt quyền thành công phải xóa dữ liệu tương ứng khỏi giao diện ngay.
- Không thể xóa hồ sơ bằng một lần chạm.

---

## 5. PH – Giao máy

**File:** `phu-huynh/giao-may/page.tsx`, `_components/HandOver.tsx`, `web/app/vao/page.tsx`.

### BỎ

- “Chọn cách phù hợp với nhà mình. Đổi cách nào lúc nào cũng được.”
- “Một máy cho cả nhà…”
- “[DEMO] Bé Mít có tài khoản riêng…”
- “Bấm một lựa chọn ở trên để xem tiếp.”

### THAY BẰNG

```text
‹  Giao máy

          [🐲 Bé Mít]

┌─────────────────────────────┐
│ 👨‍👧  📱   Dùng chung        ○ │
│          Trở lại bằng PIN   │
└─────────────────────────────┘

┌─────────────────────────────┐
│ 📱  📱   Máy riêng         ○ │
│          Tài khoản riêng    │
└─────────────────────────────┘

[          Tiếp tục           ]

           Thêm bé
```

- Hai thẻ ngang cao 112 px, hình minh họa 64 px.
- Dùng ảnh một thiết bị có hai người và hai thiết bị tách biệt.
- Chọn bằng radio, không tự chuyển vai.
- Chưa chọn thì nút tiếp tục bị vô hiệu hóa.
- Chọn xong đổi CTA thành “Giao máy” hoặc “Tài khoản”.
- Giữ kiểm tra phiên, PIN và quyền trên máy chủ.

### CHỮ CÒN LẠI

`Giao máy` · `Dùng chung` · `Máy riêng` · `Trở lại bằng PIN` · `Tài khoản riêng` · `Tiếp tục` · `Thêm bé`.

### GỌN CHIỀU DÀI

Mục tiêu **≤844 px**.

### NGHIỆM THU

- ≤32 từ.
- Hai lựa chọn và CTA cùng xuất hiện trước khi cuộn.
- Chọn nhầm phương thức có thể đổi trước khi xác nhận.

---

## 6. Bé – Nhà

**File:** `web/app/(child)/page.tsx`, `web/lib/child-home.ts`, `web/components/Lac.tsx`.

### BỎ

- “Con chạm một nút để bắt đầu nhé.”
- “Hôm nay con muốn Lạc giúp gì?”
- Lặp “Chụp bài hỏi Lạc”, “Chọn ảnh”, “Gõ đề bài” thành ba hành động lớn ngang nhau.
- “Đang tạm nghỉ · ngày… · 1/2 bước”.
- Hai đường dẫn dài cuối trang.

### THAY BẰNG

```text
Chào Mít!                🔒 Trả máy

      [ Lạc vẫy tay 136 px ]
             Cùng học nhé!

┌───────────────────────────────┐
│       📷  Chụp bài            │
└───────────────────────────────┘
        🖼 Chọn ảnh    ✎ Gõ đề

Việc hôm nay                3  ›

┌───────────────────────────────┐
│ 🎒  Chuẩn bị cặp             ›│
│     ● ● ● ○ ○           3/5   │
└───────────────────────────────┘

[ 🧮 Đề mẫu ]     [ 🎒 Soạn cặp ]

ⓘ Lạc là AI         ✋ Cần giúp
```

- Lạc dùng `pose="welcome"` rộng 128–144 px, bỏ thẻ nền xanh cứng bao quanh.
- Lời thoại tối đa một câu, có thể bỏ khi không có thông tin.
- CTA camera cao 64 px, icon 36 px.
- Chọn ảnh và gõ đề dùng nút phụ nền nhẹ.
- Thẻ việc cao 96–112 px, dùng hình đồ vật 56 px và `StepDots`.
- Khi tắt ảnh, chuyển `Gõ đề` thành CTA chính. Khi tắt hướng dẫn, ưu tiên việc được giao.
- Giữ lối xem thông tin AI, quyền riêng tư và tìm người lớn.

### CHỮ CÒN LẠI

`Chào Mít!` · `Trả máy` · `Cùng học nhé!` · `Chụp bài` · `Chọn ảnh` · `Gõ đề` · `Việc hôm nay` · `Đề mẫu` · `Soạn cặp` · `Lạc là AI` · `Cần giúp`.

### GỌN CHIỀU DÀI

Mục tiêu **≤844 px**, ưu tiên không cuộn ở 390 px.

### NGHIỆM THU

- ≤40 từ.
- Thấy Lạc, nút hỏi bài và việc ưu tiên ngay khi mở.
- Không chọn việc hôm qua nếu còn việc mở hôm nay.
- Không tự bắt đầu việc khi chạm thẻ.

---

## 7. Bé – Hỏi bài

**File:** `web/app/(child)/hoi-bai/page.tsx`, `flow.ts`.

### BỎ

- “Con muốn hỏi Lạc bài nào? Chụp, chọn ảnh hoặc gõ đề đều được.”
- Nút “Dừng” ở bước chưa bắt đầu phiên.
- Các lời giải thích lặp chức năng nút.

### THAY BẰNG

```text
‹ Hỏi bài

           [Lạc 144 px]
            Đề đâu nào?

┌──────────────────────────────┐
│                              │
│          📷 64 px            │
│          Chụp bài            │
│                              │
└──────────────────────────────┘

┌─────────────┐ ┌──────────────┐
│     🖼      │ │      ✏️      │
│  Chọn ảnh   │ │    Gõ đề     │
└─────────────┘ └──────────────┘

             🧮 Đề mẫu
```

- Thẻ camera cao 160 px, nền xanh chính, hình camera trắng.
- Hai lựa chọn phụ cao 104 px, icon 40 px.
- Dùng hình minh họa khung chụp giấy ở bước camera.
- Sau OCR, hiển thị đề có thể sửa và một nút `Đúng rồi`.
- Khi ảnh mờ, Lạc nghiêng đầu, CTA `Chụp lại`, phụ `Gõ đề`.
- Khi ảnh bị tắt, ẩn cả hai lối ảnh.
- Nút Dừng xuất hiện khi đã có hoạt động cần dừng.

### CHỮ CÒN LẠI

`Hỏi bài` · `Đề đâu nào?` · `Chụp bài` · `Chọn ảnh` · `Gõ đề` · `Đề mẫu`.

### GỌN CHIỀU DÀI

Mục tiêu **≤844 px**.

### NGHIỆM THU

- ≤24 từ tại bước chọn nguồn.
- Không phải cuộn để chọn bất kỳ nguồn nào.
- Không tự bắt đầu giải sau OCR.
- Không hiện đáp án trong hình, gợi ý ban đầu hoặc xem trước.

---

## 8. Bé – Việc hôm nay

**File:** `web/app/(child)/viec-hom-nay/page.tsx`.

### BỎ

- “Con chọn một việc để làm nhé. Làm từng việc một thôi cũng được.”
- Chip “Đang làm” bên trong nhóm “Đang làm”.
- “Đã xong 2/3 bước”.
- Ba chip trạng thái trên cùng một thẻ.
- Danh sách 23 việc đã xác nhận luôn mở.

### THAY BẰNG

```text
‹ Việc hôm nay

🐲   [● ● ○ ○ ○]    2/5

┌──────────────────────────────┐
│ 📘 Ôn bảng nhân          ✋  │
│    ━━━━━━━━━━░░░░       2/3  │
│         [ Làm tiếp ]         │
└──────────────────────────────┘

🎒 Chuẩn bị cặp            ○  ›
📗 Viết chính tả          2/3 ›

────────────────────────────────
🕘 Việc trước              2  ›
◷  Con đã báo              1  ›
🛡 Ba mẹ duyệt            23  ›
📅 Sắp tới                 3  ›
```

- Nếu có số `2/5` đầu màn, tử số chỉ tính việc ba mẹ xác nhận trong ngày; dùng icon khiên và nhãn `Đã xác nhận` để tránh nhập nhằng với tiến độ bước.
- Một thẻ ưu tiên cao 136 px; các thẻ khác 72–84 px.
- Việc đang tạm nghỉ dùng icon pause, cần giúp dùng bàn tay cam.
- Những việc không thuộc hôm nay gấp mặc định.
- Mở nhóm hiển thị năm việc/lượt, mới nhất trước.
- Tất cả việc cũ hiện `dd/MM`; cùng tên cùng ngày thêm giờ tạo hoặc định danh hiển thị ngắn khi có dữ liệu.

### CHỮ CÒN LẠI

`Việc hôm nay` · `Làm tiếp` · `Bắt đầu` · `Cần giúp` · `Tạm nghỉ` · `Việc trước` · `Con đã báo` · `Ba mẹ duyệt` · `Sắp tới` · `Xem thêm`.

### GỌN CHIỀU DÀI

Mục tiêu **850–1.050 px**, ngay cả khi có 36 việc demo. Tối đa ba việc hôm nay hiện ban đầu.

### NGHIỆM THU

- ≤50 từ khi gấp.
- Không render 23 hàng lịch sử mặc định.
- Mỗi việc xuất hiện đúng một nhóm.
- Không dùng dấu ✓ xanh xác nhận cho việc bé mới tự báo.

---

## 9. Bé – Của tớ

**File:** `web/app/(child)/tien-bo/page.tsx`, `web/components/ProfileView.tsx`, `ChildHistory.tsx`.

### BỎ

- “Xem lại các bước con đã thử. Đây không phải điểm số.”
- “Điều tớ vừa làm”.
- Tab “Theo bước”.
- “Lọc theo bước làm, kiến thức, chủ đề”.
- “Tính kết quả · phép cộng · cơ bản”.
- Toàn bộ chip “Chưa đủ dữ liệu”.
- Các đoạn “Có 1 lần con tự làm ở bước này…”.

### THAY BẰNG

```text
‹ Của tớ                🕘 Lịch sử

        [Lạc chăm mầm cây]

          Những ngày tớ học

     🌱 ── 🌿 ── ○ ── 🌱
                       │
          🌿 ── ○ ── 🌱

          Tớ đã thử

       [ + ] [ − ] [ × ]
       Cộng  Trừ  Nhân

        [ Xem lại ]
```

- Minh họa Lạc cao 120–144 px.
- Đường mầm cây bảy ngày, mỗi điểm 48 px.
- Có hoạt động dùng lá xanh; ngày chưa có hoạt động dùng vòng rỗng.
- Mỗi ngày chỉ một mầm, không tăng thưởng theo số câu đúng.
- Chạm mầm mở việc đã thử ngày đó.
- Phép tính dùng biểu tượng 36 px; chạm để mở lịch sử tương ứng.
- Nút ôn tập chỉ xuất hiện khi đúng quyền và cờ tính năng.

### CHỮ CÒN LẠI

`Của tớ` · `Lịch sử` · `Những ngày tớ học` · `Tớ đã thử` · `Cộng` · `Trừ` · `Nhân` · `Xem lại`.

### GỌN CHIỀU DÀI

Mục tiêu **≤844 px**. Không nhúng danh sách bước phân tích vào trang chính.

### NGHIỆM THU

- ≤32 từ.
- Lịch sử truy cập bằng một chạm.
- Không có điểm tổng, xếp hạng, chuỗi ngày bắt buộc hoặc nhãn năng lực.
- Tắt quyền hồ sơ thì không hiện mầm cây dựa trên dữ liệu cũ.

---

## 10. Bé – Soạn cặp

**File:** `web/app/(child)/chuan-bi-cap/page.tsx`.

### BỎ

- “Tập thử · Không báo cho ba mẹ” trên màn đang lựa chọn việc thật.
- “Danh sách mẫu, Lạc không biết thời khóa biểu của con…”
- “Ba mẹ đã giao việc soạn cặp. Con mở việc đó để lưu tiến độ…”
- “Tập thử không đánh dấu việc được giao.”
- Danh sách ba việc không phân cấp theo ngày.

### THAY BẰNG

```text
‹ Soạn cặp

         [Lạc ôm cặp 136 px]

┌──────────────────────────────┐
│ 🎒  Cặp hôm nay              │
│     ○ ○ ○ ○ ○           0/5  │
│                              │
│       [ Mở việc ]            │
└──────────────────────────────┘

📅 Việc khác                 2 ›

🧸 Tập thử
   Không báo ba mẹ
```

- Mặc định chọn việc cặp đúng hôm nay.
- Việc cũ và tương lai nằm sau “Việc khác”, luôn hiện ngày.
- Nếu không có việc thật, `Tập thử` trở thành CTA chính.
- Trong chế độ tập thử, giữ chip màu vàng xuyên suốt.
- Mỗi bước checklist có một hình đồ vật lớn 96 px: sách, vở, bút, cặp hoặc dấu kiểm.
- Chỉ hiện bước hiện tại và thanh năm chấm.

### CHỮ CÒN LẠI

`Soạn cặp` · `Cặp hôm nay` · `Mở việc` · `Việc khác` · `Tập thử` · `Không báo ba mẹ` · `Làm tiếp` · `Xong bước`.

### GỌN CHIỀU DÀI

Mục tiêu **≤844 px**.

### NGHIỆM THU

- ≤35 từ.
- Việc ngày 22/12 đứng trước 20/12 và 23/12 khi hôm nay là 22/12.
- Vào tập thử không cập nhật bất kỳ trạng thái việc thật nào.
- Hoàn tất checklist không tự tạo xác nhận của ba mẹ.

---

# C. Thành phần dùng chung cần tạo

Đặt trong `web/components/visual/`. Tái sử dụng `Icon.tsx`, `Lac.tsx`, `ui.tsx` hiện có.

| File mới | Props chính | Quy định |
|---|---|---|
| `StatusChip.tsx` | `status, size, iconOnly` | Một icon và tối đa ba từ |
| `BigNumberTile.tsx` | `value, label, icon, tone, selected, onClick` | Số 34 px, bấm để lọc |
| `StepDots.tsx` | `total, completed, current, size` | 3–7 chấm, có nhãn đọc màn hình |
| `ProgressBar.tsx` | `value, max, tone, showCount` | Cao 8–12 px, chỉ phản ánh tiến độ thực |
| `MascotSpeech.tsx` | `pose, text?, size, ageBand` | Tối đa một câu, tám từ |
| `IllustratedAction.tsx` | `illustration, label, variant, onClick, disabled` | Một hình lớn và một nhãn |
| `EmptyState.tsx` | `pose, title, action?` | Hình 120 px, không đoạn văn |
| `ListGroup.tsx` | `title, icon, count, items, initialLimit, renderItem` | Gấp mặc định, thêm năm hàng/lượt |
| `IconToggle.tsx` | `icon, label, checked, pending, onChange, info` | Công tắc và nút thông tin độc lập |
| `InfoSheet.tsx` | `title, children, open, onClose` | Focus trap, đóng bằng Escape, trả focus |
| `TaskVisualRow.tsx` | `task, role, showDate, priority, onOpen` | Hình đồ vật, tên, trạng thái, tiến độ |
| `ActivityChart.tsx` | `days, series, range, onSelectDay` | SVG responsive, có bảng thay thế |
| `GrowthPath.tsx` | `days, selectedDay, onSelectDay` | Bảy điểm hoạt động, không chấm năng lực |
| `visual.module.css` | CSS variables | Màu, kích thước, khoảng cách dùng chung |

### Tài sản hình ảnh

Bổ sung tại `web/public/illustrations/`:

- `bag.svg`, `book.svg`, `pencil.svg`, `notebook.svg`.
- `camera.svg`, `photo.svg`, `math-blocks.svg`.
- `shared-device.svg`, `private-device.svg`.
- `sprout.svg`, `leaf.svg`, `raised-hand.svg`.

Dùng cùng phong cách nét bo tròn, hai đến ba màu mỗi hình. Các emoji trong sơ đồ chỉ là ký hiệu minh họa cho lập trình viên.

`Lac.tsx` hiện có bốn pose `avatar`, `welcome`, `hint`, `success`. Dùng lại trước, bổ sung hình Lạc ôm cặp và chăm cây ở đợt hoàn thiện.

---

# D. Biểu đồ Tiến bộ

## D1. Phía ba mẹ

**Chỉ số chính là số lượt hoạt động học được ghi nhận theo ngày. Không quy đổi thành điểm.**

| Thuộc tính | Đặc tả |
|---|---|
| Loại | Biểu đồ cột chồng |
| Khung | Rộng 100%, cao 216 px |
| Mặc định | Bảy ngày gần nhất, gồm hôm nay |
| Trục X | Thứ hoặc `dd/MM` |
| Trục Y | Số nguyên, bắt đầu từ 0, tối đa bốn vạch |
| Cột | Rộng 24–30 px, bo đỉnh 6 px |
| Tự làm | Xanh ngọc `#0F766E` |
| Có gợi ý | Tím `#7651B5` |
| Chú thích | `Tự làm`, `Có gợi ý` |
| Chạm cột | Mở danh sách quan sát của ngày |
| 30 ngày | Cuộn ngang, giữ độ rộng cột tối thiểu 20 px |

**Nguồn dữ liệu hiện có**

- `GET /api/learning/[childId]/profile`
- `web/lib/api.ts:49–57`
- `web/lib/lesson.ts:146` — `uniqueHistory()`
- `web/server/learning/profile.ts:78–97`

Quy trình tổng hợp:

1. Lấy `uniqueHistory(profile.tracks)` để loại trùng `observation_id`.
2. Nhóm theo `local_day`.
3. Chọn đúng phạm vi bảy hoặc 30 ngày.
4. Dùng `support_level` và quy tắc hỗ trợ hiện hành để phân nhóm.
5. Các lượt chưa xác định mức hỗ trợ hiển thị riêng khi cần, không suy đoán thành tự làm.
6. Tổng cột phải bằng số bản ghi trong lịch sử với cùng bộ lọc.
7. Nếu hiển thị thống kê bằng chứng, dùng riêng `counted === true`, ghi nhãn `Lượt được tính`.

Không cộng `counts.n` với `counts.r`, vì đây không phải hai tập độc lập.

### Trạng thái đặc biệt

| Trạng thái | Hiển thị |
|---|---|
| Tắt quyền | Lạc và ổ khóa, `Đang tắt lưu` |
| Chưa có dữ liệu | Lạc bên chậu cây, `Chưa có hoạt động` |
| Ít dữ liệu | Hiện hoạt động thực có, không kết luận xu hướng |
| Lỗi mạng | Icon đám mây, `Thử lại` |
| Đổi trẻ/thu hồi quyền | Bỏ ngay toàn bộ đồ thị và dữ liệu cũ |

**Phân biệt quan trọng:** Biểu đồ hoạt động có thể hiển thị số lần đã ghi nhận khi được phép. Biểu đồ đánh giá năng lực vẫn chịu điều kiện B17. Cần cập nhật PH4 trước khi triển khai vì tài liệu hiện gắn biểu đồ với trạng thái đủ bằng chứng.

## D2. Phía bé

Dùng `GrowthPath` thay toàn bộ biểu đồ phân tích.

- Bảy nút hình mầm cây nối bằng đường cong SVG.
- Một ngày có hoạt động tương ứng một mầm.
- Không có hoạt động dùng vòng tròn trung tính.
- Hôm nay có viền xanh dương.
- Chạm mầm mở tối đa ba lượt gần nhất.
- Không dùng cây héo, mất sao, chuỗi ngày hoặc so sánh với bạn.
- Tôn trọng `prefers-reduced-motion`.

---

# E. Sửa lỗi dữ liệu

| Ưu tiên | Lỗi và nguyên nhân | File cần sửa | Cách sửa và nghiệm thu |
|---|---|---|---|
| P0 | Ba ô `1/1/1` nhưng tổng năm việc. `bucketOf()` trả `null` cho việc thông thường | `web/lib/overview.ts:10–34`, `phu-huynh/page.tsx` | Thêm nhóm `other`. Mỗi việc hợp lệ thuộc đúng một nhóm. Demo phải ra `1+1+1+2=5` |
| P0 | “Còn 2 yêu cầu khác” có thể gồm ngày khác | `overview.ts:41`, `phu-huynh/page.tsx:79–86` | Tách `needToday` và `carriedOver`, nhóm khác ngày ghi ngày cụ thể |
| P0 | “Luyện tập (0)” đọc `sessions` trên thiết bị | `phu-huynh/page.tsx:85–89,252`, `web/lib/api.ts`, `web/app/api/summary/[childId]/route.ts` | Trong API mode, bỏ số đếm cục bộ. Nếu cần đếm phiên học thật, bổ sung aggregate phía server theo trẻ và ngày, kiểm quyền. Khi chưa có nguồn thì ẩn số |
| P0 | 17 lượt ở tổng hợp lệch số lịch sử | `_components/ProgressSummary.tsx:96–100`, `ProfileView.tsx:142–163` | Dùng cùng selector cho biểu đồ, tổng và lịch sử. Tách rõ lượt hoạt động và lượt được tính |
| P1 | Nhà bé ưu tiên việc dở hôm qua | `web/lib/child-home.ts:6–13` | Lọc việc mở hôm nay trước, rồi mới xét trạng thái; việc cũ chuyển nhóm riêng |
| P1 | Số việc Nhà bé gồm cả quá hạn | `web/lib/child-home.ts:13`, `(child)/page.tsx:17–18` | Thêm `todayOpenCount()`, chỉ đếm `dueDate === today` và trạng thái mở |
| P1 | Danh sách 23 việc trùng tên | `(child)/viec-hom-nay/page.tsx:19–26` | Gấp nhóm, sắp ngày giảm dần, hiện năm việc/lượt, luôn hiện ngày việc cũ |
| P1 | Soạn cặp ưu tiên sai ngày | `(child)/chuan-bi-cap/page.tsx:21` | Sắp đúng hôm nay trước, việc cũ và tương lai xếp riêng |
| P1 | Của tớ lặp thông báo thiếu dữ liệu | `ProfileView.tsx`, `(child)/tien-bo/page.tsx` | Tách giao diện trẻ khỏi danh sách phân tích của phụ huynh |

### Quy tắc chọn việc mới cho Nhà bé

```text
1. Đang làm hôm nay, chưa tạm nghỉ
2. Tạm nghỉ hôm nay
3. Đã giao hôm nay
4. Việc cũ còn mở, có nhãn ngày thật
5. Không có việc → trạng thái trống
```

Việc đã tự báo chuyển vào nhóm chờ ba mẹ. Không đưa việc tương lai lên thẻ ưu tiên.

**Lưu ý cho lập trình viên:** `web/tests/child-home.test.ts` hiện có test yêu cầu ngày sớm hơn được chọn trước. Phải cập nhật quyết định BE02 và sửa test theo quy tắc mới, giữ thêm ca kiểm tra việc tương lai, việc cũ, nháp và hủy.

Không bật `PROFILE_RULE.enabled` để làm đẹp biểu đồ. Không chỉnh seed nhằm che lỗi đếm.

---

# F. Chỉnh `docs/23-chia-task.md`

Số dòng dưới đây theo phiên bản đang có trong workspace.

## F1. Phía ba mẹ

| Mục | Dòng | Nội dung cần viết lại |
|---|---:|---|
| PH1 | 562–566 | Header một hàng, avatar + tên + đổi trẻ + menu. Chốt size số, icon và giới hạn chữ |
| PH2 | 571–579 | Đổi thứ tự thành ba ô số → một yêu cầu → danh sách → hoạt động gấp |
| PH2 | 583–587 | Thêm nhóm còn lại, tách yêu cầu khác ngày, bỏ yêu cầu viết bản tin dài |
| PH3 | 592–596 | Hai mẫu hình, carousel gần đây, preview theo yêu cầu, CTA `Giao việc` |
| PH4 | 601–611 | Phân biệt biểu đồ hoạt động với đánh giá B17. Bỏ danh sách câu tóm tắt mặc định |
| PH5 | 616–618 | Quyền dùng toggle và `ⓘ`; xóa dữ liệu mở màn riêng; giao máy bằng hai hình |
| Bảng kiểm PH | 621–634 | Bổ sung ngân sách chữ, chiều cao, kiểm số đếm và vị trí CTA |

## F2. Phía bé

| Mục | Dòng | Nội dung cần viết lại |
|---|---:|---|
| BE01 | 661–671 | Chuẩn hóa kích thước hình, nút, chấm tiến độ và màu |
| BE02 | 672–699 | Thay sơ đồ Nhà, sửa quy tắc ưu tiên ngày ở dòng 697 |
| BE03 | 701 | Lạc 128–144 px ở màn chính, tối đa 64 px trong danh sách |
| BE04 | 703–705 | Thoại tối đa tám từ, bỏ câu chỉ dẫn lặp nút |
| BE05 | 708–721 | Một CTA camera, hai lựa chọn phụ, xác nhận đề ngắn |
| BE06 | 726–744 | Nhóm việc theo ngày, lịch sử gấp, tiến độ trực quan, tách tập thử |
| BE07 | 745–755 | Phân biệt `Gọi người lớn` và `Gửi yêu cầu` bằng icon, trạng thái gửi thực |
| BE08 | 760–776 | Khung học chỉ có một câu hỏi, một nhóm tương tác và một CTA |
| BE09 | 777 | Minh họa dữ kiện đã kiểm tra, không biểu diễn đáp án chưa trả lời |
| BE10 | 779–787 | Giữ ca mẫu, dùng ký hiệu phép tính lớn và hình đồ vật |
| BE11 | 788 | Phản hồi một câu, tối đa tám từ mỗi lượt |
| BE12 | 790 | Lạc ăn mừng ngắn, một nút `Tiếp tục` |
| BE13 | 792–798 | Giữ cờ thử nghiệm, không thêm nội dung vào luồng mặc định |
| BE14 | 803–811 | Thay danh sách bước bằng đường mầm cây, lịch sử trên đầu |
| BE15 | 813 | Thư ba mẹ dạng phong bì, chỉ mở nội dung khi chạm |
| BE16 | 815–825 | Thêm bảng đối chiếu icon, trạng thái, số đếm giữa hai vai |
| BE17 | 826 | Giữ giọng nói tùy chọn, không phụ thuộc âm thanh để hiểu thao tác |
| BE18 | 829–850 | Bổ sung kiểm ngân sách chữ, chiều cao, một CTA và vùng cuộn nội bộ |

## F3. Ngân sách chữ đưa vào bảng kiểm

| Màn | Tối đa từ | Chiều cao tối đa mặc định |
|---|---:|---:|
| PH – Hôm nay | 65 | 1.000 px |
| PH – Tiến bộ | 55 | 950 px |
| PH – Giao việc | 45 | 900 px |
| PH – Gia đình | 45 | 900 px |
| PH – Giao máy | 32 | 844 px |
| Bé – Nhà | 40 | 844 px |
| Bé – Hỏi bài | 24 | 844 px |
| Bé – Việc | 50 | 1.050 px |
| Bé – Của tớ | 32 | 844 px |
| Bé – Soạn cặp | 35 | 844 px |

### Quy tắc kiểm tự động đề xuất

- Đếm từ hiển thị bằng cách tách khoảng trắng, gồm cả thanh điều hướng, dùng cùng bộ dữ liệu demo.
- Không tính nội dung đã gấp, `aria-label`, văn bản dành riêng cho trình đọc màn hình.
- Nút ≤3 từ, tiêu đề ≤6 từ, mô tả ≤10 từ và một dòng.
- Tối đa một CTA chính trên mỗi trạng thái.
- Không có đoạn văn hướng dẫn dài hơn 12 từ.
- Đo `scrollHeight` của phần tử thực sự cuộn, gồm `.shell .main` phía bé.
- Kiểm 360 × 780, 390 × 844 và 1280 × 800.
- Chữ 200% được phép tăng chiều cao để bảo toàn khả năng đọc.
- Đề toán, nội dung người dùng, thông báo đồng ý và xác nhận xóa phải giữ đủ nghĩa. Giới hạn chữ áp dụng cho giao diện mặc định.

---

# G. Thứ tự triển khai — 3 đợt

Quy ước đường dẫn dưới đây tính từ `web/`. File mới đánh dấu `+`.

## Đợt 1 — Nền tảng và sửa dữ liệu

**Mục tiêu:** chốt logic đếm, bộ thành phần và dữ liệu biểu đồ trước khi sửa màn.

| Người | Sở hữu file | Công việc |
|---|---|---|
| Dev A | `app/globals.css`, `components/Icon.tsx`, `components/visual/visual.module.css`+, `StatusChip.tsx`+, `BigNumberTile.tsx`+, `IconToggle.tsx`+, `InfoSheet.tsx`+ | Hệ màu, cỡ chữ, trạng thái và cài đặt |
| Dev B | `components/Lac.tsx`, `components/visual/StepDots.tsx`+, `ProgressBar.tsx`+, `MascotSpeech.tsx`+, `IllustratedAction.tsx`+, `TaskVisualRow.tsx`+, `ListGroup.tsx`+, `EmptyState.tsx`+, `public/illustrations/*` | Thành phần trực quan, hình ảnh |
| Dev C | `lib/overview.ts`, `lib/child-home.ts`, `lib/activity-series.ts`+, `lib/api.ts`, `app/api/summary/[childId]/route.ts`, `tests/child-home.test.ts`, `tests/activity-series.test.ts`+ | Sửa số đếm, ưu tiên ngày và selector biểu đồ |

**Điều kiện chuyển đợt:** Test selector đạt, thống nhất props, không còn trường hợp dữ liệu chưa tải được hiển thị thành 0.

## Đợt 2 — Thay giao diện 10 màn

| Người | Sở hữu file | Màn phụ trách |
|---|---|---|
| Dev A | `app/phu-huynh/layout.tsx`, `page.tsx`, `parent.module.css`, `giao-viec/page.tsx`, `ho-so/page.tsx`, `giao-may/page.tsx`, `_components/consent.tsx`, `HandOver.tsx`, `DeletionPanel.tsx`, `ChildAccountPanel.tsx`, `app/vao/page.tsx` | Hôm nay, Giao việc, Gia đình, Giao máy |
| Dev B | `app/(child)/page.tsx`, `layout.tsx`, `hoi-bai/page.tsx`, `hoi-bai/flow.ts`, `viec-hom-nay/page.tsx`, `chuan-bi-cap/page.tsx`, `components/ChildShell.tsx` | Nhà, Hỏi bài, Việc, Soạn cặp |
| Dev C | `app/phu-huynh/tien-bo/page.tsx`, `_components/ProgressSummary.tsx`, `app/(child)/tien-bo/page.tsx`, `components/ProfileView.tsx`, `ChildHistory.tsx`, `visual/ActivityChart.tsx`+, `visual/GrowthPath.tsx`+ | Tiến bộ cả hai vai |

Mỗi người thêm CSS module riêng trong thư mục mình sở hữu. Không cùng sửa `globals.css` trong đợt này.

**Điều kiện chuyển đợt:** Đủ 10 màn, đạt ngân sách chữ, đúng một CTA, kiểm được bằng dữ liệu demo 36 việc.

## Đợt 3 — Kiểm thử, tinh chỉnh và tài liệu

| Người | Sở hữu file | Công việc |
|---|---|---|
| Dev A | `tests/parent-ux.spec.ts`+, các file PH đã sở hữu, `docs/23-chia-task.md` | Kiểm ba giây, số đếm, quyền, giao máy, cập nhật toàn bộ tài liệu |
| Dev B | `tests/child-ux.spec.ts`+, các file bé đã sở hữu, `public/illustrations/*` | Kiểm trẻ 8–9 và 10–12, thao tác, hình ảnh, cuộn |
| Dev C | `tests/profile-ux.spec.ts`+, `tests/overview-counts.test.ts`+, các file tiến bộ đã sở hữu, `docs/reports/demo-lich-su.md`, `.harness/config.json` | Kiểm biểu đồ, thu hồi quyền, đối chiếu dữ liệu, đăng ký kiểm thử |

Các file `.spec.ts` là đề xuất kiểm thử trình duyệt, cần đặt theo cấu hình runner thực tế của dự án.

### Cổng nghiệm thu cuối

- [ ] Chụp lại đủ 10 màn với cùng dữ liệu demo.
- [ ] Không màn mặc định nào dài quá 1,5 viewport.
- [ ] Không có hai CTA chính cạnh tranh.
- [ ] Không có thanh hành động che trường nhập hoặc phần tử đang focus.
- [ ] Tổng việc, bộ lọc và danh sách khớp nhau.
- [ ] Không hiển thị số liệu của trẻ trước khi đổi hồ sơ.
- [ ] Bé tự báo và ba mẹ xác nhận có icon, màu, trạng thái riêng.
- [ ] Không lộ đáp án, không điểm tổng, không xếp hạng.
- [ ] Chạy typecheck, test ứng dụng và kiểm thử trình duyệt.
- [ ] Quan sát thực tế theo B01 với quy trình đồng ý phù hợp.

---

**Ưu tiên sửa đầu tiên:** PH – Tiến bộ, Bé – Của tớ và Bé – Việc. Đây là ba màn có vấn đề cấu trúc nghiêm trọng nhất. Tiếp theo là PH – Hôm nay và PH – Gia đình.

Bản đặc tả đề xuất thay đổi cách trình bày và một số quy tắc ưu tiên hiện hành của PH4, BE02 và BE14. Phạm vi hồ sơ Toán B17 vẫn cần quyết định sản phẩm theo `docs/09-decisions-and-open-questions.md`. Các chỉ tiêu UX trên là mục tiêu nghiệm thu đề xuất, chưa phải kết quả thử nghiệm với người dùng thật.

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "[Console]::OutputEncoding=[Text.Encoding]::UTF8; python scripts/harness.py context --task B01; Get-Content .harness/prompts/review.md; rg -A5 '"'^### NGHIỆM'"' docs/reports/ux-it-chu-dac-ta.md; rg -n 'PH[1-5]|BE[01][0-9]|ngân sách|viewport' docs/23-chia-task.md | Select-Object -Last 42; rg '390|px|chưa đo' docs/reports/ux-it-chu-ket-qua*md" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 exited 1 in 238ms:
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
    "id": "B01",
    "title": "Phỏng vấn, prototype learning/việc mẫu, nhân vật",
    "depends_on": [
      "H00"
    ],
    "docs": [
      "docs/01-product-vision.md",
      "docs/02-prd-mvp.md",
      "docs/03-user-experience.md",
      "docs/14-companion-design.md",
      "docs/17-math-assessment.md",
      "docs/21-textbook-reference.md"
    ],
    "checks": [
      "math-prototype",
      "repository"
    ],
    "requires_application_check": false,
    "criteria": [
      {
        "id": "B01-1",
        "text": "Có prototype mobile cho trẻ chủ động hỏi bài Toán, checklist chuẩn bị cặp, phụ huynh giao việc/phản hồi và trạng thái nhân vật; xác định cohort, phạm vi bài Toán và bộ mẫu giả cho benchmark."
      },
      {
        "id": "B01-2",
        "text": "Có ghi nhận quan sát thử nghiệm thật theo quy trình đồng ý phù hợp, gồm điểm khó và mức trợ giúp; nếu chưa thử phải để task chưa hoàn thành, không bịa kết quả."
      }
    ]
  },
  "progress": {
    "status": "paused",
    "owner": "codex",
    "started_at": "2026-12-21T13:18:38.886994+00:00",
    "last_checkpoint": {
      "at": "2026-12-21T13:26:26.314432+00:00",
      "summary": "Phân công lại A/B/C ở docs 23, đồng bộ sổ tay và Excel riêng 88 phiếu. Đã kiểm đồ thị, số giờ, lọc, xuất CSV và Edge 360/1366. Verify đạt 6/6 lần chạy lại. Không đánh dấu hoàn tất việc triển khai.",
      "next": "B01f cho A, B01a/c/e cho B, B01b/d/g cho C. Chốt nhóm và mẫu, rà khả năng tiếp cận, hoàn thiện quy trình và quan sát thật trước nghiệm thu B01.",
      "blocked": null,
      "source_digest": "19a02d22aeccb007536e58e2146ee48355861c5f4feb264f2692deab462161b2"
    }
  }
}
# Review an increment

Read the task criteria, implementation diff, evidence and verification report. Review authorization boundaries, task state transitions, privacy, unsafe AI outputs, failure paths and regressions. Treat passing tests as evidence with limited coverage.

Return findings ordered by impact, with exact files, reproducible triggers and user-visible consequences. Identify missing tests only when they protect meaningful behavior. If nothing is found, say so and state what was and was not checked. Do not edit code unless the user asks for fixes.
### NGHIỆM THU

- ≤65 từ.
- Ba số và nút ưu tiên nằm trong 480 px đầu.
- Tổng ba nhóm cộng phần còn lại bằng tổng việc trong ngày.
- Chạm bộ lọc thấy đúng số việc.
--
### NGHIỆM THU

- ≤55 từ.
- Biểu đồ và lối vào lịch sử trong màn đầu.
- Không có thẻ bước lặp mặc định.
- Không kết luận năng lực khi B17 chưa được duyệt.
--
### NGHIỆM THU

- ≤45 từ.
- Nút giao nằm trước mép trên thanh điều hướng ở 390 × 844.
- Giao mẫu có sẵn trong tối đa hai lần chạm từ màn Giao việc.
- Không che ô nhập khi bàn phím mở.
--
### NGHIỆM THU

- ≤45 từ.
- Ba quyền nhìn thấy trên màn đầu.
- Không có đoạn diễn giải dưới toggle.
- Tắt quyền thành công phải xóa dữ liệu tương ứng khỏi giao diện ngay.
--
### NGHIỆM THU

- ≤32 từ.
- Hai lựa chọn và CTA cùng xuất hiện trước khi cuộn.
- Chọn nhầm phương thức có thể đổi trước khi xác nhận.

--
### NGHIỆM THU

- ≤40 từ.
- Thấy Lạc, nút hỏi bài và việc ưu tiên ngay khi mở.
- Không chọn việc hôm qua nếu còn việc mở hôm nay.
- Không tự bắt đầu việc khi chạm thẻ.
--
### NGHIỆM THU

- ≤24 từ tại bước chọn nguồn.
- Không phải cuộn để chọn bất kỳ nguồn nào.
- Không tự bắt đầu giải sau OCR.
- Không hiện đáp án trong hình, gợi ý ban đầu hoặc xem trước.
--
### NGHIỆM THU

- ≤50 từ khi gấp.
- Không render 23 hàng lịch sử mặc định.
- Mỗi việc xuất hiện đúng một nhóm.
- Không dùng dấu ✓ xanh xác nhận cho việc bé mới tự báo.
--
### NGHIỆM THU

- ≤32 từ.
- Lịch sử truy cập bằng một chạm.
- Không có điểm tổng, xếp hạng, chuỗi ngày bắt buộc hoặc nhãn năng lực.
- Tắt quyền hồ sơ thì không hiện mầm cây dựa trên dữ liệu cũ.
--
### NGHIỆM THU

- ≤35 từ.
- Việc ngày 22/12 đứng trước 20/12 và 23/12 khi hôm nay là 22/12.
- Vào tập thử không cập nhật bất kỳ trạng thái việc thật nào.
- Hoàn tất checklist không tự tạo xác nhận của ba mẹ.
381:  - Bản thử — Xem [BE13](#be-toan) để tách trò chơi khỏi luồng học thật.
444:- [ ] **B03c · Chốt đường AI và ngân sách** (5h)
465:  - Kiểm khu trẻ — Chạy [BE18](#be-kiem), tập trung ca 05–08 với AI tắt.
473:  - Bàn giao — C sở hữu gateway, trình tự các bước AI, schema, thời gian chờ, ngân sách, số lần thử và hủy lượt. Dùng hàm kiểm quyền do A cung cấp ở B08d, dùng mock trước khi ghép.
557:PH1–PH5 gắn với phiếu hiện có. Giữ người làm, người kiểm, phụ thuộc, trạng thái phiếu. Giờ ở bảng đầu tài liệu chưa tính lại. Phạm vi sản phẩm theo [09](../09-decisions-and-open-questions.md). Đặc tả gốc: `docs/reports/ux-it-chu-dac-ta.md`. Số đo thật: `docs/reports/ux-it-chu-ket-qua-dev-a.md`, `-b.md`, `-c.md`.
584:### PH1 · Khung chung và nhận diện — B01c, B05b
609:### PH2 · Hôm nay — B01c, B11b
646:### PH3 · Giao việc và phản hồi — B07a, B07b
676:### PH4 · Tiến bộ — B01c, B17f khi được duyệt
715:### PH5 · Gia đình, tài khoản và giao máy — B05b, B05c
779:Chỉ tiêu chưa đo phải ghi rõ “chưa đo” trong minh chứng. PH3 Giao việc chưa có số đo.
817:BE01–BE18 là các bước trong tài liệu này, không phải mã chạy harness. Giữ người kiểm, trạng thái và phụ thuộc của phiếu gốc. Không tính phần thiết kế lại là đã xong theo dấu tích cũ. Ước lượng lại công sau bản mẫu B01c.
821:| 1 | [BE01–04 · Khung và Nhà](#be-nha) | B01c, B05b | Mở Nhà, chuyển bốn mục, mở Hỏi bài ở hai nhóm tuổi |
822:| 2 | [BE05 · Hỏi bài](#be-de) | B10j, B10b, B10c | Gõ, chụp hoặc chọn ảnh, sửa đề, xác nhận |
823:| 3 | [BE06–07 · Việc và cặp](#be-viec) | B07a, B07b, B09a/b | Làm việc, xin giúp, báo xong |
824:| 4 | [BE08–13 · Học từng bước](#be-toan) | B10c, B10d, T02–T06 | Đúng, sai, gợi ý, kết thúc. X1/X2 ở bản thử riêng |
825:| 5 | [BE14–17 · Của tớ và gia đình](#be-gia-dinh) | B07a, B11b, B17f, T07, T14 | Xem điều đã làm, đọc lời nhắn, đối chiếu hai vai |
826:| 6 | [BE18 · Kiểm tra](#be-kiem) | B01e, B07b, B15 | Chạy ca kiểm, lưu kết quả |
843:### BE01–04 · Khung chung, trang Nhà và Lạc
845:**BE01 · Bộ kiểu riêng cho bé.** `web/app/(child)/layout.tsx`, `web/components/ChildShell.tsx`, `web/app/globals.css`. Đặt biến dưới phần tử bao khu bé. Không đổi lớp dùng chung (`.btn`, `.card`, `.rail`) làm trang ba mẹ đổi theo.
857:**BE02 · Thanh dưới và Nhà** (`web/app/(child)/page.tsx`).
903:**BE03 · Lạc đúng lúc.** `web/components/Lac.tsx`, `web/public/lac`. Nhà dùng `welcome` 128–144 px. Trong danh sách ≤ 64 px. Trong bài `hint` 64–80 px cạnh dữ kiện. `success` chỉ khi có kết quả tương ứng. Khi chờ: hình tĩnh + “Lạc đang đọc…”. Thiếu ảnh thì chữ và nút vẫn chạy. Chuyển cảnh 150–250 ms, tắt khi giảm chuyển động.
905:**BE04 · Thoại ngắn theo tuổi.** Mỗi lượt ≤ 8 từ, một ý. 8–9 tuổi: ưu tiên chạm. 10–12 tuổi: thêm “Vì sao?” sau chạm. Thiếu tuổi thì dùng câu ngắn. Không lặp câu ở tiêu đề, lời Lạc và ghi chú. Không có câu chỉ dẫn lặp tên nút. Ví dụ: “Cam nhiều lên hay ít đi?”. Thông tin ai xem dữ liệu đặt đúng bước liên quan.
910:### BE05 · Hỏi bài, camera và xác nhận đề
940:### BE06–07 · Việc hôm nay, soạn cặp và xin giúp
942:**BE06 · Danh sách → chi tiết → bước → báo xong.** `web/app/(child)/viec-hom-nay/page.tsx`, `groups.ts`, `[id]/page.tsx`, `StepGuide.tsx`, `chuan-bi-cap/page.tsx`. Đối chiếu với `web/lib/tasks.ts` và máy chủ.
991:**BE07 · Tìm người lớn ở gần ≠ gửi yêu cầu.** Tác dụng nằm ngay trên nút bằng biểu tượng và nhãn.
1004:### BE08–13 · Giải Toán từng bước và phản hồi của Lạc
1006:**BE08 · Khung học.** `hoi-bai/page.tsx`, `flow.ts`, `useLesson.ts`. Một câu hỏi, một nhóm tương tác, một nút chính. Chấm bài dùng phần kiểm hiện có, không tạo cách chấm thứ hai trong giao diện.
1023:**BE09 · Hình minh họa.** Chỉ dựng khi kiểm được dữ kiện: mẫu đã duyệt, đúng phép toán, đơn vị, phiên bản đề. Thiếu dữ kiện, số quá lớn, đổi phiên bản hay hình không tải thì về đề chữ. Có mô tả chữ tương đương. Không để đáp án trong nhãn ẩn hay hình trước khi bé xem.
1025:**BE10 · Ca 13 + 4** (ví dụ bổ sung, không thay ca bắt buộc T02–T06).
1034:**BE11 · Phản hồi theo bước.** Một câu ≤ 8 từ mỗi lượt. Chọn trừ: “Cam tăng hay giảm?”, nổi nhóm được thêm. Chọn cộng nhưng tính sai: giữ phép cộng, gợi “Đếm thêm 4 từ 13.” Không đoán nguyên nhân từ một đáp số. Cho thử lại, ví dụ, cách làm hoặc nghỉ. Đổi đề thì xóa lựa chọn, hình, gợi ý, kết quả cũ.
1036:**BE12 · Hoàn thành.** Lạc ăn mừng ngắn, phép tính, một điều quan sát được (“Đúng sau một gợi ý”). Chỉ ghi “tự làm” khi sự kiện xác nhận. 1 nút “Tiếp tục”; câu nhỏ tùy chọn có “Bỏ qua”. Từ việc: quay lại việc, không tự báo xong. Dừng ngang thì ghi đúng là đã dừng.
1038:**BE13 · Thử X1, X2** ([22](../22-hanh-trinh-kham-pha.md)). Cờ thử nghiệm, dữ liệu giả, có nhãn. Không thêm vào luồng mặc định.
1047:### BE14–17 · Của tớ, lời nhắn và kết nối với ba mẹ
1049:**BE14 · Của tớ.** `web/app/(child)/tien-bo/page.tsx`, nhánh bé của `web/components/ProfileView.tsx`. Giao diện ba mẹ theo [PH4](#ph4). Bé không đi qua bộ lọc để biết mình vừa làm gì.
1080:**BE15 · Thư từ ba mẹ.** `task.feedback` ở `viec-hom-nay/[id]/page.tsx`. Có thư thì phong bì ✉ ngay sau tên việc. Nút “Đọc” mở lời nhắn mới nhất (cũ hơn theo thời gian). Hiện nguyên văn dạng chữ, không đọc to mặc định. “Đóng” về đúng bước. Chưa có dữ liệu đã đọc thì dùng “Có lời nhắn”, không đếm thư chưa đọc. Mở thư không đổi trạng thái việc. Lối tắt ở Nhà chỉ mở đúng việc có thư của hồ sơ hiện tại.
1082:**BE16 · Đối chiếu hai vai.** Gia đình giả có hai trẻ, so với [PH2](#ph2) và [PH3](#ph3). Kiểm sau tải lại bằng đúng phiên mỗi vai. Dùng cùng biểu tượng, màu, nhãn ở hai phía.
1093:**BE17 · Đọc hướng dẫn là nhánh tùy chọn.** Chưa bật giọng nói ở bản cơ bản. Khi nhánh V được duyệt: nút 🔊 cạnh câu hiện tại, bấm mới phát, có dừng, đổi bước thì ngắt. Chữ và chạm vẫn dùng được khi âm thanh lỗi. Không xin micro chỉ để phát hướng dẫn. Sticker, hộp thư độc lập, trạng thái đã đọc, trang trí phòng riêng cần chốt phạm vi trước.
1096:### BE18 · Bảng kiểm để bàn giao từng lượt
1108:| 07 · Gia đình | Lời nhắn, đọc, tự báo, xác nhận, mở lại | Khớp bảng BE16, không ghi trùng khi chạm nhanh |
1117:| Ngân sách chữ | Từ ≤ bảng ngân sách phía trên. Nút ≤ 3 từ, tiêu đề ≤ 6 từ, mô tả ≤ 10 từ | `child_words`, `child_ux`, `progress_ux`. Đếm từ nhìn thấy, gồm thanh dưới, bỏ aria-label và nội dung gấp |
rg: docs/reports/ux-it-chu-ket-qua*md: IO error for operation on docs/reports/ux-it-chu-ket-qua*md: The filename, directory name, or volume label syntax is incorrect. (os error 123)

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "[Console]::OutputEncoding=[Text.Encoding]::UTF8; rg -N --no-filename '390|px|từ |Chưa|chưa chạy' docs/reports -g 'ux-it-chu-ket-qua*.md' | ForEach-Object {"'$_.Substring(0,[Math]::Min(220,$_.Length))}; rg -n '"'PH[1-5] ·|≤ [0-9]+ từ|1\\.266|844|ngân sách|Làm tiếp|Xem thêm|Đã xác nhận|Chụp bài' docs/23-chia-task.md | Select-Object -Last 32" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 102ms:
Phạm vi: `web/app/(child)/hoi-bai/` (page.tsx, parts.tsx mới, hoi.module.css mới, flow.ts), một test nguồn và các e2e liên quan. Theo `ux-it-chu-dac-ta.md` mục B7, C, F3, G; BE05, BE08–BE13. Chỉ phần HIỂN THỊ. Chưa thử v
- **Chọn cách hỏi**: Lạc 144 px + "Đề đâu nào?", thẻ camera xanh cao ≥160 px, hai ô Chọn ảnh / Gõ đề cao ≥104 px, "Đề mẫu". Tắt ảnh: Gõ đề thành thẻ chính. Không có nút Dừng khi chưa có phiên (Dừng chỉ hiện khi đã có đề 
- **Xác nhận đề**: đề to (≥22 px), hai nút "Đúng" / "Sửa"; Sửa mở ô chữ tại chỗ. "Ba mẹ thấy gì?" nằm ở ⓘ.
- **Gợi ý**: bóng đèn + 3 chấm nấc + MỘT câu của nấc hiện tại, nằm ngay dưới lời Lạc, phía trên lựa chọn. Sai: Lạc "Chưa đúng. Thử lại nhé." (không đỏ), tự mở gợi ý nấc 1, ô nhập được xóa để thử lại.
Số đo ở 390×844 (từ nhìn thấy, gồm thanh điều hướng, trừ đề toán/bàn phím số): chọn cách hỏi 19; chụp ảnh 21; ảnh chưa đọc được 23; gõ đề 22; xác nhận 13; chọn phép 29; sai phép + gợi ý 43; tính 28; sai kết quả 40; đúng 
Ngân sách tự đặt (F3 chỉ cho 24 từ ở bước chọn nguồn): 24 cho bước chọn/gõ/xác nhận/ảnh; 32 cho chọn phép và tính; 46 khi có gợi ý (câu gợi ý do máy chủ trả dài 10–13 từ); 26 cho màn đúng.
- Selector theo thiết kế mới: `.facts/.eq/input.num-input/.bubble/.hint-card` → `data-testid` (facts, eq, num-input, lac-say, hint); tên nút như trên; câu Lạc "Con đã thử một cách" → "Chưa đúng"; "đã kết thúc bài này" → 
- round2 N-11: câu chào có tên không còn ở Hỏi bài, nên kiểm biệt danh từ máy chủ ở trang Nhà ("Ann"), chặt hơn trước (bỏ nhánh "con").
- Chưa thử máy thật, chưa quan sát trẻ. Bàn phím số chỉ kiểm bằng Chrome mô phỏng cảm ứng.
Ảnh 390×844, 360×780, 1280×800: `docs/reports/ux-it-chu-sau/ph-giao-viec-*.png`, `ph-chi-tiet-*.png` (dữ liệu giả, do `web/e2e/ux_it_chu_giao_viec.e2e.py` sinh; đã xem).
## Số từ và chiều cao (đếm cả thanh điều hướng, bỏ sr-only, aria-label, nội dung `<details>` đang gấp)
| Màn | Từ trước | Từ sau | Ngưỡng | Cao trước | Cao sau (390×844 / 360×780) | Ngưỡng |
Giao việc: nút "Giao cho <tên>" nằm trên thanh điều hướng ở cả 390×844 và 360×780; đúng một nút chính; không có đoạn hướng dẫn > 12 từ.
## Chưa làm / lưu ý trung thực
- `round2` ca "N-11: biệt danh lấy từ máy chủ" (màn của bé, `(child)`) FAIL ở lần chạy cuối; không thuộc phạm vi này, nghi do agent đang sửa màn bé. Chưa điều tra.
- Chưa chụp chế độ demo; chưa đo với chữ 200% cho hai màn này; "Xem lại"/"Mở lại" chọn bước chỉ kiểm chip ở e2e cũ (round16), ảnh chụp "xem lại" dùng việc không có bước.
- **Nhà** (`app/(child)/page.tsx`, `nha.module.css`): tiêu đề + Trả máy; Lạc 136 px (chỉ có lời thoại 1 câu khi chưa có việc); thẻ việc ưu tiên là khối nền đặc duy nhất (hình đồ vật, `StepDots`, chip chỉ-icon cho tạm ngh
- **Chi tiết việc** (`[id]/page.tsx`, `StepGuide.tsx`): chip trạng thái thị giác, nút xin giúp bằng hình bàn tay, `StepDots` + hình đồ vật 96 px cho bước, bước/gợi ý bằng bóng đèn, phong bì cho lời nhắn, tem khi ba mẹ xá
## Số từ giao diện (390×844, dữ liệu demo 36 việc, gồm thanh điều hướng)
| Nhà | 75 | 30 (+9 từ biệt danh/tên việc) | 40 | ≤ 844 px |
| Việc hôm nay | 80+ (>5.000 px) | 29 (+17 từ tên việc) | 50 | ≤ 1.050 px (780 px) |
| Soạn cặp | 110 | 23 (landing), 32 (tập thử) | 35 | ≤ 844 px |
- e2e đạt: `child_words` 52/52, `child_ux` 60/60, `review_fe` 66/66, `wiring` 21/21, `a11y_keyboard` 18/18, `round3` 9/9, `round4` 7/7, `round5` 16/16, `round6` 10/10, `round7` 13/13, `round16` 21/21. (Ba lần chạy riêng;
- Ảnh chụp 360×780, 390×844, 768×1024, 1280×800 trong `docs/reports/ux-it-chu-sau/` (Nhà, Việc, Soạn cặp; thêm nhóm mở, tập thử, xong lượt). Đã xem và sửa: chữ tiêu đề Nhà bị cắt ở 360 px, ô công cụ Soạn cặp xuống dòng, 
`child_ux.e2e.py`: selector thẻ việc `.task-card` thành `[data-testid=home-task]`; nhãn `Không báo cho ba mẹ` thành `Không báo ba mẹ`; Ca 06 tập thử đổi từ bước tuần tự (`Xong bước này`/`Tạm dừng`/`Làm tiếp`) sang chạm 5
## Chưa làm / hạn chế
- Chưa có hình Lạc ôm cặp (dùng Lạc `welcome` cạnh hình cặp); chưa làm cuộn ngang cho danh sách.
- Chưa thử trên máy thật hay với trẻ thật; kích thước chỉ là viewport trình duyệt.
| PH Tiến bộ 390x844 | 21 (≤55) | 856 px (≤950) |
| Bé Của tớ 390x844 | 18 (≤32) | 844 px kể cả vùng cuộn |
Ảnh 390x844, 360x780, 1280x800: `docs/reports/ux-it-chu-sau/`.
- `parent_ux`, `round2`, `wiring`: dừng ở bước KHÁC màn của tôi (đổi trẻ ở PH1, mở việc riêng của Ann, nút "Xóa toàn bộ hồ sơ" của Dev A) nên các ca PH4 sau đó trong parent_ux và ca dispute round2/M-09 wiring CHƯA chạy đ
- Chữ cũ → mới: "Chưa có quan sát nào" → "Chưa có hoạt động"; "Đang tắt lưu tiến bộ" → "Đang tắt lưu"; "Báo chưa đúng" → "Báo sai"; "Xem lịch sử"(bé) → "Lịch sử"; "Lạc là ai" → "Lạc là AI". Kiểm "biểu đồ có >=7 cột/30 cộ
Ảnh chụp 390×844, 360×780, 1280×800: `docs/reports/ux-it-chu-sau/` (dữ liệu giả, sinh bởi `web/e2e/ux_it_chu_a.e2e.py`).
## Số từ và chiều cao (dữ liệu demo 5 việc, đếm cả thanh điều hướng, bỏ sr-only/aria-label)
| Màn | Từ trước (đặc tả A) | Từ sau | Ngưỡng F3 | Cao trước | Cao sau (390) | Ngưỡng |
Đã đo thêm: ba ô số và nút ưu tiên trong 480 px đầu, thẻ ưu tiên ≤152 px, mỗi màn đúng một nút chính (Hôm nay), chạm ô lọc ra đúng số việc, chữ 200% không tràn ngang.
- **Đầu trang** (layout): một hàng 56 px: avatar có khiên, biệt danh (chọn con bằng select ngay tên), Giao máy, menu ⋯ (Đăng xuất; demo: nhắc dữ liệu giả). Bỏ "Chào ba mẹ!", bỏ đoạn trong thanh bên. Màn khóa PIN rút còn 
- **Hôm nay**: ngày ‹ › ; ba `BigNumberTile` lọc (Cần giúp / Con báo / Xác nhận) + dòng "Còn lại N" (đủ 1+1+1+2=5); thẻ ưu tiên 1 nút ("Giúp con" hoặc "Xem việc"); danh sách `ListGroup` + `TaskVisualRow` (3 hàng, "+N", c
## Chưa làm / lưu ý trung thực
- Chưa dùng `groupTasks` cho màn Hôm nay: nhóm của nó theo ngày thực tế (dành cho Việc của bé). Hôm nay gom theo ngày đang xem + "Ngày khác" bằng `listFor`/`carriedOver`, xếp ưu tiên Cần giúp > Con báo > Còn lại > Xác nh
- `MascotSpeech` chỉ dùng ở lời mời giao việc đầu tiên; hoạt động gần nhất dùng Lạc 40 px + nút (không lồng thành phần trong nút).
630:| 3 ô số | Cao 96 px, số 34 px, hình + nhãn ≤ 2 từ | Lọc danh sách. Số khớp danh sách |
643:**Nghiệm thu** — ≤ 65 từ, ≤ 1.000 px. Ba ô số và nút ưu tiên nằm trong 480 px đầu. Tổng ba nhóm + còn lại = tổng việc ngày. Chạm ô lọc ra đúng số việc.
646:### PH3 · Giao việc và phản hồi — B07a, B07b
673:**Nghiệm thu** — ≤ 45 từ, ≤ 900 px. Giao mẫu có sẵn trong ≤ 2 chạm. Nút giao nằm trên thanh dưới ở 390 × 844. Bàn phím mở không che ô nhập.
676:### PH4 · Tiến bộ — B01c, B17f khi được duyệt
712:**Nghiệm thu** — ≤ 55 từ, ≤ 950 px. Biểu đồ và nút lịch sử trong màn đầu. Không xếp hạng, so sánh trẻ.
715:### PH5 · Gia đình, tài khoản và giao máy — B05b, B05c
758:**Nghiệm thu** — Gia đình ≤ 45 từ, ≤ 900 px, ba quyền thấy ngay màn đầu. Giao máy ≤ 32 từ, ≤ 844 px, hai thẻ + nút trước khi cuộn, đổi lựa chọn được trước khi xác nhận.
763:Chạy 360 × 780, 390 × 844, 1280 × 800 với dữ liệu giả. Ghi kích thước, thao tác, kết quả, tên bài kiểm vào minh chứng phiếu.
767:| Ngân sách chữ | Từ hiển thị ≤ bảng trên. Nút ≤ 3 từ, tiêu đề ≤ 6 từ, mô tả ≤ 10 từ | Đếm từ nhìn thấy (gồm thanh dưới, bỏ aria-label, nội dung gấp): `ux_it_chu_a`, `progress_ux` |
792:| StatusChip | Trạng thái 1 biểu tượng + ≤ 3 từ | `web/components/visual/StatusChip.tsx` |
798:| MascotSpeech | Lạc + 1 câu ≤ 8 từ | `web/components/visual/MascotSpeech.tsx` |
830:**Ngân sách chữ và chiều cao (390 × 844, dữ liệu demo 36 việc, tính cả thanh dưới)**
834:| Bé Nhà | 40 | 844 px | 30 từ · ≤ 844 px |
835:| Bé Hỏi bài | 24 | 844 px | chưa đo |
837:| Bé Của tớ | 32 | 844 px | 18 từ · 844 px |
838:| Bé Soạn cặp | 35 | 844 px | 23 từ (32 khi tập thử) |
868:│        📷  Chụp bài         │
883:| Chụp bài | Nút chính cao 64, biểu tượng 36. Chọn ảnh, Gõ đề là nút phụ nền nhẹ |
896:| 5 | Không có việc: trạng thái trống, “Chụp bài” thành nút chính |
905:**BE04 · Thoại ngắn theo tuổi.** Mỗi lượt ≤ 8 từ, một ý. 8–9 tuổi: ưu tiên chạm. 10–12 tuổi: thêm “Vì sao?” sau chạm. Thiếu tuổi thì dùng câu ngắn. Không lặp câu ở tiêu đề, lời Lạc và ghi chú. Không có câu chỉ dẫn lặp tên nút. Ví dụ: “Cam nhiều lên hay ít đi?”. Thông tin ai xem dữ liệu đặt đúng bước liên quan.
920:│       Chụp bài             │
937:**Nghiệm thu** — ≤ 24 từ ở bước chọn, ≤ 844 px, không cuộn để chọn nguồn. Không tự giải sau OCR. Không hiện đáp án trong hình, gợi ý đầu hay xem trước. Thử: camera cấp, từ chối, ảnh mờ, ảnh hai câu, sửa sau xác nhận, thu hồi quyền giữa lúc đọc. Không lưu ảnh hay đề vào báo cáo.
949:│       [ Làm tiếp ]      │
989:**Nghiệm thu** — Việc ≤ 50 từ khi gấp, ≤ 1.050 px kể cả 36 việc demo. Soạn cặp ≤ 35 từ, ≤ 844 px. Việc 22/12 đứng trước 20/12 và 23/12 khi hôm nay là 22/12. Không render 23 hàng lịch sử mặc định. Việc tự báo không dùng khiên xanh. Hoàn tất checklist không tự tạo xác nhận. Vào tập thử không đổi việc thật.
1020:- Sai: thay lời Lạc tại chỗ, không nối đoạn dài. Ở 390 × 844 vẫn thấy câu hỏi và lựa chọn, không bị thanh dưới che. Đề dài: thu gọn, luôn có “Xem đề”.
1034:**BE11 · Phản hồi theo bước.** Một câu ≤ 8 từ mỗi lượt. Chọn trừ: “Cam tăng hay giảm?”, nổi nhóm được thêm. Chọn cộng nhưng tính sai: giữ phép cộng, gợi “Đếm thêm 4 từ 13.” Không đoán nguyên nhân từ một đáp số. Cho thử lại, ví dụ, cách làm hoặc nghỉ. Đổi đề thì xóa lựa chọn, hình, gợi ý, kết quả cũ.
1078:**Nghiệm thu** — ≤ 32 từ, ≤ 844 px kể cả vùng cuộn. Lịch sử một chạm. Tắt quyền hồ sơ thì không hiện mầm từ dữ liệu cũ. Tôn trọng giảm chuyển động.
1098:**Chuẩn bị.** Dữ liệu tổng hợp: bé 9 tuổi, bé 11 tuổi, một gia đình khác để kiểm cách ly; một việc không bước, một việc có bước, một lời nhắn giả; demo 36 việc. Chạy 360 × 780, 390 × 844, 768 × 1024, 1280 × 800. Nếu chỉ giả lập kích thước trong trình duyệt, ghi “chưa thử máy thật”.
1102:| 01 · Nhà | Vào lần đầu, thêm việc, tạm nghỉ, về Nhà | Thấy Lạc, Chụp bài, việc ưu tiên không cần cuộn. “Làm tiếp” về đúng việc. Thanh dưới 4 mục. Không tràn ngang |
1117:| Ngân sách chữ | Từ ≤ bảng ngân sách phía trên. Nút ≤ 3 từ, tiêu đề ≤ 6 từ, mô tả ≤ 10 từ | `child_words`, `child_ux`, `progress_ux`. Đếm từ nhìn thấy, gồm thanh dưới, bỏ aria-label và nội dung gấp |
1118:| Chiều cao | ≤ 1,5 màn hình và ≤ mức theo màn | `scrollHeight` của `.shell .main` (vùng cuộn thật), ở 360 × 780, 390 × 844, 1280 × 800 |

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "[Console]::OutputEncoding=[Text.Encoding]::UTF8; rg '"'^'"\\||chưa đo' docs/reports -g 'ux-it-chu-ket-qua-{dev-a,dev-c,giao-viec}.md' --no-filename | Select-Object -First 30; "'$d=Get-Content -Encoding utf8 docs/23-chia-task.md; $d[532..758] | Where-Object {$_ -match '"'đo|px|chạm|nút|mẫu|nháp|nhận'}; rg -n 'focus|tabIndex' 'web/app/(child)/hoi-bai/page.tsx'; rg -n 'help|reported|confirm|clock|progress' web/components/visual/StatusChip.tsx; rg --files web/server | Select-Object -First 40" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 132ms:
| Màn | Từ trước (đặc tả A) | Từ sau | Ngưỡng F3 | Cao trước | Cao sau (390) | Ngưỡng |
|---|---:|---:|---:|---:|---:|---:|
| PH – Hôm nay | ≈210 | 60 | 65 | 1.656 | 978 | 1.000 |
| PH – Gia đình | ≈330 | 38 | 45 | 2.113 | 844 | 900 |
| PH – Giao máy (màn chọn) | ≈105 | 26 | 32 | 844 | 844 | 844 |
| Đăng nhập ba mẹ | (không đo trước) | 23 | – | – | – | – |
| Vào Lạc `/vao` | (không đo trước) | 17 | – | – | – | – |
| Màn | Từ trước | Từ sau | Ngưỡng | Cao trước | Cao sau (390×844 / 360×780) | Ngưỡng |
|---|---:|---:|---:|---:|---:|---:|
| PH – Giao việc (3 việc gần đây) | ≈150 (đặc tả A) | 45 | 45 | 1.500 | 844 / 819 | 900 |
| Chi tiết – con báo xong | không đo trước | 51 | 60 (nội bộ) | không đo | 877 | 1.266 |
| Chi tiết – cần giúp | không đo trước | 49 | 60 (nội bộ) | không đo | 1.034 | 1.266 |
- Chưa chụp chế độ demo; chưa đo với chữ 200% cho hai màn này; "Xem lại"/"Mở lại" chọn bước chỉ kiểm chip ở e2e cũ (round16), ảnh chụp "xem lại" dùng việc không có bước.
| Màn | Từ (không tính sr-only) | Chiều cao |
|---|---|---|
| PH Tiến bộ 390x844 | 21 (≤55) | 856 px (≤950) |
| Bé Của tớ 390x844 | 18 (≤32) | 844 px kể cả vùng cuộn |
  - Đạt khi — Chọn cộng và tính 36 dẫn tới hai mẫu khác nhau, ca thiếu số hỏi lại.
  - Đo lường · Kiểm A · Chờ phiếu T05 (A)
**Mục tiêu** — Ba mẹ nhìn 5 giây là biết: con nào, có cần giúp không, bấm đâu. Hiểu bằng hình, số và màu kèm biểu tượng, không bằng đoạn chữ. Chi tiết vẫn tra được sau một chạm.
**Điểm xuất phát** — 390 × 844 px, một trẻ, ba việc giả. Bản cũ: Hôm nay 1.656 px, Tiến bộ 5.505 px, Gia đình 2.113 px. Dùng lại tình huống này để so trước và sau.
PH1–PH5 gắn với phiếu hiện có. Giữ người làm, người kiểm, phụ thuộc, trạng thái phiếu. Giờ ở bảng đầu tài liệu chưa tính lại. Phạm vi sản phẩm theo [09](../09-decisions-and-open-questions.md). Đặc tả gốc: `docs/reports/ux-it-chu-dac-ta.md`. Số đo thật: `docs/reports/ux-it-chu-ket-qua-dev-a.md`, `-b.md`, `-c.md`.
| Nút | ≤ 3 từ |
| Mô tả | ≤ 1 dòng, ≤ 10 từ. Không đoạn hướng dẫn quá 12 từ |
| Nút chính | Đúng 1 mỗi trạng thái |
| Chiều cao mặc định | ≤ 1,5 màn hình (≈ 1.266 px ở 844). Chi tiết gấp, mở theo chạm |
| Giải thích dài | Nằm sau `ⓘ` ([InfoSheet](#thanh-phan-chung)), không dưới nút |
| Trạng thái trống | Hình Lạc + 1 nút. Không đoạn văn, không số 0 giả |
| Đề toán, đồng ý, xác nhận xóa | Giữ đủ nghĩa. Ngân sách chữ chỉ áp cho giao diện mặc định |
| Màn | Từ tối đa | Cao tối đa | Đã đo |
| PH Hôm nay | 65 | 1.000 px | 60 từ · 978 px |
| PH Tiến bộ | 55 | 950 px | 21 từ · 856 px |
| PH Giao việc | 45 | 900 px | chưa đo |
| PH Gia đình | 45 | 900 px | 38 từ · 844 px |
| PH Giao máy | 32 | 844 px | 26 từ · 844 px |
### PH1 · Khung chung và nhận diện — B01c, B05b
| Đầu trang | 1 hàng 56 px: avatar có khiên, biệt danh (chọn con tại tên), Giao máy, menu `⋯` (Đăng xuất) |
| Cỡ | Số lớn 34 px, tiêu đề 22–24, nội dung 16, lề 16, bo 16, nút chính cao 52, vùng chạm ≥ 44 |
| Ba mẹ xác nhận | Khiên ✓ | `#DCF5E8` / `#12613F` |
[ ✋ 1 Cần giúp ][ ◷ 1 Con báo ][ 🛡 1 Xác nhận ]
| Phần | Quy cách | Chạm |
| 3 ô số | Cao 96 px, số 34 px, hình + nhãn ≤ 2 từ | Lọc danh sách. Số khớp danh sách |
| Thẻ ưu tiên | Cao ≤ 152 px, 1 nút: “Giúp con” hoặc “Xem việc” | Mở đúng việc |
| Hoạt động | Lạc 40 px + 1 dòng gần nhất | Mở tờ nhật ký có nguồn |
- Mỗi việc đếm đúng một nhóm theo ngày dự kiến và trạng thái hiện tại. Nháp, hủy, luyện tập không tính vào “xác nhận”. Việc mở lại rời nhóm xác nhận.
- Con tự báo (đồng hồ tím) khác ba mẹ xác nhận (khiên xanh) ở hình, màu, nhãn.
**Nghiệm thu** — ≤ 65 từ, ≤ 1.000 px. Ba ô số và nút ưu tiên nằm trong 480 px đầu. Tổng ba nhóm + còn lại = tổng việc ngày. Chạm ô lọc ra đúng số việc.
            Lưu nháp
| Mẫu | 2 thẻ hình cao 112 px. Chọn là điền sẵn 5 bước |
| Gần đây | Hàng cuộn ngang, ≤ 5 mẫu của đúng trẻ. Chép tiêu đề + bước, bỏ lịch sử |
| Ngày | 3 nút; chỉ hiện chọn ngày khi bấm 📅 |
| Nút | 1 chính “Giao việc”, 1 phụ “Lưu nháp”. Khóa khi đang gửi. Lỗi giữ nội dung. Chỉ báo đã giao khi máy chủ nhận |
**Chi tiết việc** `/phu-huynh/viec/[id]` — Trạng thái (chip), người báo, giờ, bước cần giúp ở trên; lịch sử gấp bên dưới. Con tự báo thì có 2 nút: “Xác nhận”, “Xem lại”. Lời động viên mẫu là chip chạm để điền, rồi “Gửi”. Gửi lời nhắn, xem hướng dẫn, kết thúc phiên không tự xác nhận việc.
**Nghiệm thu** — ≤ 45 từ, ≤ 900 px. Giao mẫu có sẵn trong ≤ 2 chạm. Nút giao nằm trên thanh dưới ở 390 × 844. Bàn phím mở không che ô nhập.
Chỉ số là **số lượt hoạt động ghi nhận theo ngày**. Không quy thành điểm, không kết luận năng lực. Đánh giá năng lực vẫn chịu điều kiện B17.
 Ghi nhận 17     Ngày học 5
| Biểu đồ | Cột chồng, cao 216 px, 7 ngày (30 ngày cuộn ngang). Tự làm = xanh đặc, có gợi ý = tím sọc, chưa rõ = xám chấm. Có bảng thay thế |
| Chạm cột | Mở lượt của ngày, kèm “Báo sai” |
| Ô phép tính | Cao 72 px, ký hiệu 32 px, chỉ phép có lượt. Chạm để lọc |
| Lịch sử | Một nút, gập theo phép tính. Không dựng thẻ bước lặp ở màn chính |
| Tắt lưu | Lạc + ổ khóa, “Đang tắt lưu”, nút tới quyền. Không tự bật |
**Nghiệm thu** — ≤ 55 từ, ≤ 950 px. Biểu đồ và nút lịch sử trong màn đầu. Không xếp hạng, so sánh trẻ.
- Mỗi hàng cao 60–64 px. Công tắc 52 × 32 px, có nhãn trạng thái đọc được. Mặc định tắt khi chưa đồng ý.
- Xóa dữ liệu ở màn riêng `/phu-huynh/ho-so/du-lieu`. Nút đỏ chỉ có trong khung xác nhận nêu đúng tên bé và phạm vi. Xóa toàn bộ phải gõ biệt danh. Không xóa bằng một chạm.
| Hai thẻ | Hình thiết bị 64 px, chọn bằng radio, không tự đổi vai |
| Nút | “Tiếp tục” khóa tới khi chọn, rồi thành “Giao máy” hoặc “Tài khoản” |
| Dùng chung | Quyền dạng nhãn, 4 mức thời gian, 1 nút. Không bắt tạo tài khoản bé |
| Máy riêng | Địa chỉ `/vao` (sau `ⓘ`), chip trạng thái, 4 thao tác biểu tượng: Đặt lại PIN, Khóa/Mở khóa, Đăng xuất máy, Xóa. Mỗi thao tác xác nhận có tên bé. PIN hiện một lần |
Đổi vai chỉ sau khi máy chủ xác nhận. Lỗi giữ vai hợp lệ. Quay lại trình duyệt, tải lại, mở thẳng đường dẫn đều phải xác thực lại.
**Nghiệm thu** — Gia đình ≤ 45 từ, ≤ 900 px, ba quyền thấy ngay màn đầu. Giao máy ≤ 32 từ, ≤ 844 px, hai thẻ + nút trước khi cuộn, đổi lựa chọn được trước khi xác nhận.
332:  // Đổi bước thì nút vừa bấm biến mất: đưa focus về vùng nội dung để người dùng bàn phím/trình đọc màn hình không bị mất vị trí.
337:    area.current?.focus({ preventScroll: true });
354:    <div className={css.page} ref={area} tabIndex={-1}>
3: * Props: status (help|working|paused|reported|confirmed|idle|deleting|draft|cancelled), size (sm|md|lg),
web/server\tasks\service.ts
web/server\tasks\purge.ts
web/server\tasks\input.ts
web/server\auth\service.ts
web/server\auth\principal.ts
web/server\auth\guard.ts
web/server\auth\crypto.ts
web/server\auth\child-account.ts
web/server\summary\service.ts
web/server\fixtures\tasks.json
web/server\fixtures\media.json
web/server\fixtures\learning.json
web/server\fixtures\consent.json
web/server\fixtures\auth.json
web/server\media\store.ts
web/server\media\service.ts
web/server\media\purge.ts
web/server\media\mime.ts
web/server\media\http.ts
web/server\maintenance.ts
web/server\db\migrations.generated.ts
web/server\learning\verify.ts
web/server\learning\service.ts
web/server\learning\purge.ts
web/server\learning\profile.ts
web/server\learning\lesson.ts
web/server\learning\lesson-core.ts
web/server\learning\lesson-content.ts
web/server\learning\grade.ts
web/server\learning\generation.ts
web/server\learning\fixtures.ts
web/server\learning\detail-codes.ts
web/server\http.ts
web/server\consent\service.ts
web/server\consent\purge.ts
web/server\clock.ts
web/server\db\migrations\350_declared_context.sql
web/server\db\migrations\300_media.sql
web/server\db\migrations\200_tasks.sql
web/server\db\migrations\100_auth.sql

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "[Console]::OutputEncoding=[Text.Encoding]::UTF8; rg -n 'answer|correct|demo|eval|bank' 'web/app/(child)/hoi-bai' -g '*.ts*' | Select-Object -First 32; rg -n 'confirm|report|requireParent' web/server/tasks/service.ts | Select-Object -Last 16; rg -n 'child_account|independent|role|parent' web/server/auth/guard.ts | Select-Object -Last 14; rg -n 'working:|reported:|clock|shield' web/components/visual; rg -n 'Lạc là|Cần giúp|Làm tiếp|Chụp bài' 'web/app/(child)/page.tsx'; rg -n 'Giao cho|Giao việc cho|recent|template|step|preview' web/app/phu-huynh/giao-viec/page.tsx | Select-Object -Last 18; rg -n 'scrollHeight|split\\(|word' web/e2e -g \"progress_ux*\" -g \"child_words*\" -g \"ux_it_chu_a*\"" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 145ms:
web/app/(child)/hoi-bai\useLesson.ts:3:// Chấm, gợi ý và cách làm do MÁY CHỦ trả (api.lesson); trình duyệt không giữ đáp án. Chế độ demo (không có máy chủ) nạp bản chấm giả riêng.
web/app/(child)/hoi-bai\useLesson.ts:7:import type { PublicItem, Skill } from "@/lib/bank-public";
web/app/(child)/hoi-bai\useLesson.ts:9:export type Source = "bank" | "photo" | "text";
web/app/(child)/hoi-bai\useLesson.ts:27:  async function submitProblem(text: string, source: Source, fromServer?: ApiProblem, bankItemId?: string): Promise<string | null> {
web/app/(child)/hoi-bai\useLesson.ts:39:          ...(bankItemId ? { bank_item_id: bankItemId } : {}),
web/app/(child)/hoi-bai\useLesson.ts:55:  function post(type: "hint" | "attempt" | "solution_viewed" | "stopped", detail: string, after?: (seq: number) => Promise<void>, graded?: { answer: string; step_key: "plan" | "calc" }) {
web/app/(child)/hoi-bai\useLesson.ts:68:  /** Gọi máy chủ (hoặc bản demo) cho một hành động của bài. Lỗi được ném lên để trang báo bằng lời dễ hiểu. */
web/app/(child)/hoi-bai\useLesson.ts:69:  async function act<T>(item: PublicItem, a: { action: "facts" | "check" | "hint" | "quiz"; step?: "plan" | "calc"; answer?: string; level?: number }, demo: (e: typeof import("@/lib/lesson-demo").demoEngine) => T): Promise<T> {
web/app/(child)/hoi-bai\useLesson.ts:75:    if (process.env.NEXT_PUBLIC_LAC_MODE === "demo") return demo((await import("@/lib/lesson-demo")).demoEngine);
web/app/(child)/hoi-bai\useLesson.ts:87:    check: (item: PublicItem, step: "plan" | "calc", answer: string) => act<LessonCheck>(item, { action: "check", step, answer }, (e) => e.check(item.id, step, answer)),
web/app/(child)/hoi-bai\useLesson.ts:102:    quiz: (item: PublicItem, answer: string) => act<{ correct: boolean; why: string }>(item, { action: "quiz", answer }, (e) => e.quiz(item.id, answer)),
web/app/(child)/hoi-bai\useLesson.ts:105:    attempt(item: PublicItem, skill: Skill, correct: boolean, level: number, answer?: string) {
web/app/(child)/hoi-bai\useLesson.ts:110:      post("attempt", level >= 4 ? "after_solution" : correct ? "ok" : "wrong", async (seq) => {
web/app/(child)/hoi-bai\useLesson.ts:113:          sessionId: s.id, problemKey: p.key, problemVersion: p.version, source: p.source, item, skill, correct, level, answer,
web/app/(child)/hoi-bai\useLesson.ts:116:      }, answer !== undefined && answer.length > 0 && answer.length <= 40 ? { answer, step_key: skill === 0 ? "plan" : "calc" } : undefined); // R3-04: đáp án gắn vào chính sự kiện attempt lúc tạo
web/app/(child)/hoi-bai\page.tsx:15:import { findItem, makeObservation, photos, type PublicItem as Item, type Skill } from "@/lib/bank-public";
web/app/(child)/hoi-bai\page.tsx:18:import { bankIdOf, matchItem, ops } from "./flow";
web/app/(child)/hoi-bai\page.tsx:53:function Head({ title, demo, onHelp, onStop }: { title: string; demo?: boolean; onHelp?: () => void; onStop?: () => void }) {
web/app/(child)/hoi-bai\page.tsx:62:      {demo && <p className={css.demoRow}><span className={css.demo}>Bản thử</span></p>}
web/app/(child)/hoi-bai\page.tsx:97:  const [answer, setAnswer] = useState("");
web/app/(child)/hoi-bai\page.tsx:169:    const e = from ? await lesson.adopt(from, src) : await lesson.submitProblem(found.question, src, undefined, bankIdOf(found, src));
web/app/(child)/hoi-bai\page.tsx:185:    void begin(found, review ? "bank" : "text");
web/app/(child)/hoi-bai\page.tsx:194:    source.current = "bank";
web/app/(child)/hoi-bai\page.tsx:195:    const e = await lesson.submitProblem(q.question, "bank", undefined, bankIdOf(q, "bank"));
web/app/(child)/hoi-bai\page.tsx:242:      const corrections: { role?: string; value?: number; text?: string }[] = pick.quantities
web/app/(child)/hoi-bai\page.tsx:244:      if (pickText.trim() !== pick.text) corrections.push({ text: pickText.trim() });
web/app/(child)/hoi-bai\page.tsx:245:      const p = await store.api.confirmPhotoProblem(upId.current, { extraction_version: ex.extraction_version, selected_question_index: pick.index, ...(corrections.length ? { corrections } : {}) });
web/app/(child)/hoi-bai\page.tsx:291:    const ok = verdict.verdict === "correct";
web/app/(child)/hoi-bai\page.tsx:298:    if (verdict.verdict === "correct") {
web/app/(child)/hoi-bai\page.tsx:355:      <Head title={review ? "Bài ôn" : "Hỏi bài"} demo={!live}
web/app/(child)/hoi-bai\page.tsx:563:                  const value = answer.trim();
web/app/(child)/hoi-bai\page.tsx:567:                  <NumInput value={answer} onChange={setAnswer} label={prompt || "Con tính kết quả nhé."} eqText={prompt ? eqText : ""} pad={pad} />
14:  | "assign" | "start" | "pause" | "resume" | "request_help" | "resolve_help" | "child_report_done"
15:  | "parent_confirm" | "reopen" | "reopen_confirmed" | "cancel" | "mark_step_done" | "undo_step" | "ask_hint";
17:const PARENT_ACTIONS = new Set<ApiAction>(["assign", "parent_confirm", "reopen", "reopen_confirmed", "cancel"]);
18:// Trẻ có thể mở lại việc mình đã báo xong (luật applyAction: chỉ từ child_reported_done); không bao giờ tự xác nhận.
19:const CHILD_ACTIONS = new Set<ApiAction>(["reopen", "start", "pause", "resume", "request_help", "resolve_help", "child_report_done", "mark_step_done", "undo_step", "ask_hint"]);
61:const childMayRead = (e: { actor: string; type: string }) => e.actor === "parent" && (e.type === "reopen" || e.type === "reopen_confirmed");
213:    case "parent_confirm": return { type: "confirm" };
216:    case "child_report_done": return { type: "child_report_done" };
221:    case "reopen_confirmed": return { type: "reopen_confirmed", reason: a.reason ?? "", stepId: a.stepId };
233:  if (!allowed.has(a.action)) throw errors.forbidden("forbidden", actor === "child" && a.action === "parent_confirm" ? "Chỉ phụ huynh xác nhận hoàn thành." : "Vai trò này không được thực hiện thao tác");
16:  const r = resolveSession(db, principal.role, principal.sessionId);
34:  const r = resolveSession(db, principal.role, principal.sessionId);
web/components/visual\logic-b.ts:4:  "envelope", "clock", "raised-hand", "check", "camera", "photo", "math-blocks", "stamp", "bulb", "stop",
web/components/visual\visualLogic.ts:12:  working: { icon: "ring", label: "Đang làm", tone: "working" },
web/components/visual\visualLogic.ts:14:  reported: { icon: "clock", label: "Chờ ba mẹ", tone: "reported" },
web/components/visual\visualLogic.ts:15:  confirmed: { icon: "shield", label: "Đã xác nhận", tone: "confirmed" },
60:            <span className={css.go}>{top.status === "in_progress" ? "Làm tiếp" : "Mở việc"}<Icon name="chevron" size={18} /></span>
78:            <IllustratedAction href="/hoi-bai?anh=chup" illustration="camera" label="Chụp bài" aria-label="Chụp bài hỏi Lạc"
99:        <Link href="/gioi-thieu" aria-label="Lạc là trợ lý AI, không phải người thật. Lạc là ai? Ba mẹ thấy gì?"><Icon name="info" size={22} />Lạc là AI</Link>
100:        <Link href="/gioi-thieu#can-giup" aria-label="Con cần người lớn"><Icon name="hand" size={22} />Cần giúp</Link>
151:        {recent.length > 0 && (
152:          <div className={s.recent}>
153:            <span className={s.recentIcon} role="img" aria-label="Gần đây"><Icon name="history" size={24} /></span>
154:            <div className={s.recentRow}>
155:              {recent.map((t) => (
183:          <button type="button" className={s.stepsHead} aria-expanded={stepsOpen} aria-controls="hang-buoc" aria-label={`Sửa ${steps.length} bước`} onClick={() => setStepsOpen(!stepsOpen)}>
185:            <span className="grow">{steps.length} bước</span>
187:            <span className={`${s.caret} ${stepsOpen ? s.caretOpen : ""}`} aria-hidden="true"><Icon name="chevron" size={20} /></span>
189:          {stepsOpen && <div id="hang-buoc" className={s.page} style={{ gap: 8 }}>
190:            <ol className={s.stepRows}>
191:              {steps.map((step, i) => (
192:                <li key={i} className={s.stepRow}>
196:                    <input className="input" value={step} maxLength={100} placeholder={`${i + 1}`}
197:                      onChange={(e) => setSteps(steps.map((x, j) => (j === i ? e.target.value : x)))} />
199:                  <button type="button" className="icon-btn" aria-label={`Bỏ bước ${i + 1}`} onClick={() => setSteps(steps.filter((_, j) => j !== i))}>
205:            <button type="button" className={`btn ${s.addStep}`} aria-label="Thêm bước" disabled={steps.length >= MAX_STEPS} onClick={() => setSteps([...steps, ""])}>
211:        <section className={s.preview} aria-label="Xem trước">
224:          <button type="submit" className={`btn primary ${s.cta}`} disabled={busy}>{busy ? "Đang gửi" : `Giao cho ${name}`}</button>
web/e2e\ux_it_chu_a.e2e.py:115:    if page.locator("input[type=password]").count():
web/e2e\ux_it_chu_a.e2e.py:116:        page.locator("input").first.fill(login); page.locator("input[type=password]").first.fill("123456")
web/e2e\ux_it_chu_a.e2e.py:126:def words(page):
web/e2e\ux_it_chu_a.e2e.py:127:    return len(page.evaluate(WORDS_JS).split())
web/e2e\ux_it_chu_a.e2e.py:131:    return page.evaluate("() => Math.max(document.documentElement.scrollHeight, document.body.scrollHeight)")
web/e2e\ux_it_chu_a.e2e.py:142:    n = words(page); h = page_height(page); vh = page.viewport_size["height"]; w = page.viewport_size["width"]
web/e2e\ux_it_chu_a.e2e.py:216:            check("Đăng nhập: ≤30 từ, một nút chính", len(p2.evaluate(WORDS_JS).split()) <= 30 and p2.locator("main .btn.primary").count() == 1, str(len(p2.evaluate(WORDS_JS).split())))
web/e2e\ux_it_chu_a.e2e.py:219:            check("Vào Lạc (máy bé): ≤30 từ", len(p2.evaluate(WORDS_JS).split()) <= 30, str(len(p2.evaluate(WORDS_JS).split())))
web/e2e\progress_ux.e2e.py:56:  return c.textContent.split(/\\s+/).filter(Boolean).length; }"""
web/e2e\progress_ux.e2e.py:57:HEIGHT = """() => Math.max(document.documentElement.scrollHeight, ...Array.from(document.querySelectorAll('.main, main')).map(e => e.scrollHeight))"""
web/e2e\progress_ux.e2e.py:95:            if page.locator("input[type=password]").count() == 0 and page.get_by_role("link", name="Nhập mã PIN").count():
web/e2e\progress_ux.e2e.py:97:            if page.locator("input[type=password]").count():
web/e2e\progress_ux.e2e.py:98:                page.locator("input").first.fill(LOGIN); page.locator("input[type=password]").first.fill(PIN)
web/e2e\progress_ux.e2e.py:125:            check("Lọc phép tính: ô Ghi nhận đổi theo biểu đồ, bỏ lọc trả lại tổng", ops.first.get_attribute("aria-pressed") == "true" and int(t2.split(": ")[1]) <= len(in7))
web/e2e\child_words.e2e.py:5:  PYTHONIOENCODING=utf-8 LAC_E2E_CHROME="C:/Program Files/Google/Chrome/Application/chrome.exe" python e2e/child_words.e2e.py
web/e2e\child_words.e2e.py:33:    const k = txt.trim().split(/\\s+/).filter((x) => /[\\p{L}\\p{N}]/u.test(x)).length;
web/e2e\child_words.e2e.py:39:HEIGHT_JS = "() => { const m = document.querySelector('.shell .main'); return m ? m.scrollHeight : document.documentElement.scrollHeight; }"
web/e2e\child_words.e2e.py:49:    db = os.path.join(tempfile.mkdtemp(prefix="lac-words-"), "e2e.sqlite")
web/e2e\child_words.e2e.py:83:            C.locator("input").first.fill("demo-be"); C.locator("input[type=password]").first.fill("1357")
web/e2e\child_words.e2e.py:89:                for name, path, max_words, max_h in [("nha", "/", 40, 844), ("viec", "/viec-hom-nay", 50, 1050), ("soan-cap", "/chuan-bi-cap", 35, 844)]:
web/e2e\child_words.e2e.py:92:                    words = wd["ui"]
web/e2e\child_words.e2e.py:96:                        check(f"F3 {name} @{w}: {words} từ giao diện (+{wd['user']} từ nội dung người dùng) (<= {max_words})", words <= max_words)
web/e2e\child_words.e2e.py:108:            check("Nhà: không đoạn hướng dẫn dài (không câu > 12 từ)", C.evaluate("""() => [...document.querySelectorAll('main p, main span, main a')].every(e => e.children.length > 0 || e.textContent.trim().split(/\\s+/).length <= 12)"""))
web/e2e\child_words.e2e.py:113:            tid = (C.locator("[data-testid=home-task]").get_attribute("href") or "").rsplit("/", 1)[-1]
web/e2e\child_words.e2e.py:146:            wd = C.evaluate(WORDS_JS); words = wd["ui"]
web/e2e\child_words.e2e.py:148:            check(f"Soạn cặp (tập thử): {words} từ (<= 35)", words <= 35)

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "[Console]::OutputEncoding=[Text.Encoding]::UTF8; rg -n 'confirm|report|requireParent' web/server/tasks/service.ts | Select-Object -Last 12; rg -n 'child_account|role|parent' web/server/auth/guard.ts | Select-Object -Last 8; rg -n 'working:|reported:|clock|shield' web/components/visual; Get-Content web/lib/lesson-demo.ts -First 14; rg -n 'Lạc là|Cần giúp|Làm tiếp|Chụp bài' 'web/app/(child)/page.tsx'; rg -n 'Giao việc cho|recent|preview|name}' web/app/phu-huynh/giao-viec/page.tsx; rg -n 'ngày|giúp|báo|duyệt|Icon' 'web/app/(child)/viec-hom-nay/page.tsx' | Select-Object -Last 14; rg -n 'font-size|min-height|grid-template' web/components/visual -g \"*Chart*.css\"" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 exited 1 in 153ms:
14:  | "assign" | "start" | "pause" | "resume" | "request_help" | "resolve_help" | "child_report_done"
15:  | "parent_confirm" | "reopen" | "reopen_confirmed" | "cancel" | "mark_step_done" | "undo_step" | "ask_hint";
17:const PARENT_ACTIONS = new Set<ApiAction>(["assign", "parent_confirm", "reopen", "reopen_confirmed", "cancel"]);
18:// Trẻ có thể mở lại việc mình đã báo xong (luật applyAction: chỉ từ child_reported_done); không bao giờ tự xác nhận.
19:const CHILD_ACTIONS = new Set<ApiAction>(["reopen", "start", "pause", "resume", "request_help", "resolve_help", "child_report_done", "mark_step_done", "undo_step", "ask_hint"]);
61:const childMayRead = (e: { actor: string; type: string }) => e.actor === "parent" && (e.type === "reopen" || e.type === "reopen_confirmed");
213:    case "parent_confirm": return { type: "confirm" };
216:    case "child_report_done": return { type: "child_report_done" };
221:    case "reopen_confirmed": return { type: "reopen_confirmed", reason: a.reason ?? "", stepId: a.stepId };
233:  if (!allowed.has(a.action)) throw errors.forbidden("forbidden", actor === "child" && a.action === "parent_confirm" ? "Chỉ phụ huynh xác nhận hoàn thành." : "Vai trò này không được thực hiện thao tác");
16:  const r = resolveSession(db, principal.role, principal.sessionId);
34:  const r = resolveSession(db, principal.role, principal.sessionId);
web/components/visual\logic-b.ts:4:  "envelope", "clock", "raised-hand", "check", "camera", "photo", "math-blocks", "stamp", "bulb", "stop",
web/components/visual\visualLogic.ts:12:  working: { icon: "ring", label: "Đang làm", tone: "working" },
web/components/visual\visualLogic.ts:14:  reported: { icon: "clock", label: "Chờ ba mẹ", tone: "reported" },
web/components/visual\visualLogic.ts:15:  confirmed: { icon: "shield", label: "Đã xác nhận", tone: "confirmed" },
// CHá»ˆ Báº¢N DEMO (NEXT_PUBLIC_LAC_MODE=demo, khÃ´ng cÃ³ mÃ¡y chá»§): cháº¥m táº¡i chá»— vá»›i dá»¯ liá»‡u giáº£. Cháº¿ Ä‘á»™ mÃ¡y chá»§ khÃ´ng bao giá» náº¡p file nÃ y
// (náº¡p Ä‘á»™ng sau cá» build, cÃ³ test kiá»ƒm bundle). CÃ¹ng hÃ¬nh dáº¡ng pháº£n há»“i vá»›i /api/media/study-sessions/:id/lesson.
import { findItem } from "./math.ts";
import { checkView, factsOf, hintView, quizView, type GradeStep } from "../server/learning/lesson-core.ts";
import type { LessonCheck, LessonFacts, LessonHint } from "./api.ts";

const item = (id: string) => { const q = findItem(id); if (!q) throw new Error("KhÃ´ng cÃ³ bÃ i demo " + id); return q; };
export const demoEngine = {
  facts: (id: string): { facts: LessonFacts } => ({ facts: factsOf(item(id)) }),
  check: (id: string, step: GradeStep, answer: string): LessonCheck => checkView(item(id), step, answer),
  hint: (id: string, step: GradeStep, level: number): LessonHint => hintView(item(id), step === "plan" ? 0 : 1, level),
  quiz: (id: string, answer: string) => quizView(item(id), answer),
};
60:            <span className={css.go}>{top.status === "in_progress" ? "Làm tiếp" : "Mở việc"}<Icon name="chevron" size={18} /></span>
78:            <IllustratedAction href="/hoi-bai?anh=chup" illustration="camera" label="Chụp bài" aria-label="Chụp bài hỏi Lạc"
99:        <Link href="/gioi-thieu" aria-label="Lạc là trợ lý AI, không phải người thật. Lạc là ai? Ba mẹ thấy gì?"><Icon name="info" size={22} />Lạc là AI</Link>
100:        <Link href="/gioi-thieu#can-giup" aria-label="Con cần người lớn"><Icon name="hand" size={22} />Cần giúp</Link>
58:  const recent = (() => {
119:          <h1 id="da-giao">{done.draft ? "Đã lưu nháp" : `Đã giao cho ${done.name}`}</h1>
136:        <h1>Giao việc cho {name}</h1>
145:              <span>{t.name}</span>
151:        {recent.length > 0 && (
152:          <div className={s.recent}>
153:            <span className={s.recentIcon} role="img" aria-label="Gần đây"><Icon name="history" size={24} /></span>
154:            <div className={s.recentRow}>
155:              {recent.map((t) => (
211:        <section className={s.preview} aria-label="Xem trước">
215:              <span><Lac pose="avatar" size={24} />{name}</span>
224:          <button type="submit" className={`btn primary ${s.cta}`} disabled={busy}>{busy ? "Đang gửi" : `Giao cho ${name}`}</button>
4:import { Icon } from "@/components/Icon";
22:/** Chip trạng thái chỉ-icon cho hàng gọn: cần giúp > tạm nghỉ. Trạng thái nhóm đã nói lên phần còn lại. */
53:              <span className={css.sumCount} aria-hidden="true"><Icon name="shield" size={22} />{prog.confirmed}/{prog.total}</span>
71:                      <span className={css.go}>{t.status === "in_progress" ? "Làm tiếp" : "Mở việc"}<Icon name="chevron" size={20} /></span>
74:                    chip={<span className={css.side}>{flag(t)}{t.steps.length > 0 && <span>{doneOf(t)}/{t.steps.length}</span>}<Icon name="chevron" size={18} /></span>} />)}
83:            <Group title="Con đã báo" illustration="clock" items={g.reported} link={link} chip={<StatusChip status="reported" iconOnly size="sm" />} />
84:            <Group title="Ba mẹ duyệt" illustration="stamp" items={g.confirmed} link={link} chip={<StatusChip status="confirmed" iconOnly size="sm" />} />
93:/** Nhóm gấp mặc định: tiêu đề + số đếm; mở ra năm việc, "+N" cho năm việc nữa. Luôn hiện ngày. */
102:        chip={<span className={css.side}>{chip ?? flag(t)}<Icon name="chevron" size={18} /></span>} />)} />

codex
Mình thấy số đo trong báo cáo dev dùng các cách đếm khác nhau. Mình sẽ tách số ước tính từ ảnh mới khỏi số dev đã đo, đặc biệt ở Giao việc và các màn có vùng cuộn riêng.
exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "[Console]::OutputEncoding=[Text.Encoding]::UTF8; rg -n 'ring:|clock:|case \"ring\"|case \"clock\"' web/components/Icon.tsx; rg -n 'account|parent_session|child_session' web/server/auth/child-account.ts | Select-Object -Last 10; rg -n 'aria|button|tabIndex' web/components/visual/ActivityChart.tsx | Select-Object -Last 15; rg -n 'Lạc là|Cần giúp|footer|Link|Lịch sử' 'web/app/(child)/tien-bo/page.tsx' web/components/ProfileView.tsx | Select-Object -Last 13; rg -n 'chạm|ngày|thử|tên' docs/reports/ux-it-chu-dac-ta.md | Select-Object -First 28; rg -n 'giao|Giao|mẫu' docs/23-chia-task.md | Where-Object {"'$_ -match '"'"'^6[5-8]'"'}; rg -n 'aria|radio' web/app/phu-huynh/giao-may/page.tsx" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 148ms:
40:  ring: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 7.5a4.5 4.5 0 0 1 4.5 4.5H12Z",
41:  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 7v5l3 2",
142:    "SELECT s.created_at, s.expires_at FROM child_sessions s JOIN children c ON c.id = s.child_id WHERE s.child_id = ? AND s.via_account = 1 AND s.revoked_at IS NULL AND s.expires_at > ? AND s.access_epoch = c.access_epoch ORDER BY s.created_at", childId, t)
161:  const readAcc = () => get<Acc>(db, "SELECT child_id, family_id, pin_hash, disabled, session_minutes, locked_until, failed_attempts FROM child_accounts WHERE login = ?", login);
170:      run(db, "UPDATE child_accounts SET locked_until = ?, failed_attempts = 0 WHERE child_id = ?", now() + LOCK_MS, cur.child_id);
173:    run(db, "UPDATE child_accounts SET failed_attempts = failed_attempts + 1 WHERE child_id = ?", cur.child_id);
191:        if (ok) run(db, "UPDATE child_accounts SET failed_attempts = MAX(0, failed_attempts - 1) WHERE child_id = ?", cur.child_id); // PIN đúng nhưng tài khoản tắt/xóa: trả lại lượt giữ chỗ
192:        else run(db, "UPDATE child_accounts SET locked_until = CASE WHEN failed_attempts >= ? THEN ? ELSE locked_until END, failed_attempts = CASE WHEN failed_attempts >= ? THEN 0 ELSE failed_attempts END WHERE child_id = ?", MAX_FAILS, t + LOCK_MS, MAX_FAILS, cur.child_id);
199:    run(db, "UPDATE child_accounts SET failed_attempts = MAX(0, failed_attempts - ?) WHERE child_id = ?", a.failed_attempts, a.child_id);
202:    run(db, "UPDATE child_sessions SET revoked_at = ?, revoked_reason = 'relogin' WHERE child_id = ? AND via_account = 1 AND revoked_at IS NULL", t, a.child_id);
204:    run(db, "INSERT INTO child_sessions (id, child_id, family_id, created_by, purposes, access_epoch, created_at, expires_at, via_account) VALUES (?, ?, ?, 'child-account', ?, ?, ?, ?, 1)",
206:    audit(db, a.family_id, a.child_id, "child_login", "child-account");
15:  return <span className={`${s.sw} ${cls}`} aria-hidden="true" />;
32:        <div className={s.yaxis} aria-hidden="true">
36:          <div className={s.cols} role="group" aria-label="Số lượt luyện theo ngày" style={{ ["--minw" as string]: chart.range === 30 ? `${30 * 24}px` : "0" }}>
37:            {ticks.map((t) => <span key={t} className={`${s.gridLine} ${t === 0 ? s.gridLine0 : ""}`} style={{ ["--p" as string]: (t / ymax) * 100 }} aria-hidden="true" />)}
39:              <button key={d.day} type="button" disabled={d.total === 0}
41:                aria-pressed={selectedDay === d.day}
42:                aria-label={`${weekdayShort(d.day)} ${dateShort(d.day)}: ${d.total} lượt, ${d.independent} tự làm, ${d.supported} có gợi ý${d.unknown ? `, ${d.unknown} chưa rõ` : ""}`}
54:                <span className={s.xl} aria-hidden="true">{xLabel(d.day, i, chart.days.length, chart.range)}</span>
55:              </button>
web/app/(child)/tien-bo/page.tsx:3:// Tắt quyền hồ sơ: không có mầm cây (không dùng dữ liệu cũ). Lối "Lạc là AI" và "Cần giúp" luôn có.
web/app/(child)/tien-bo/page.tsx:4:import Link from "next/link";
web/app/(child)/tien-bo/page.tsx:30:        <Link href="/" className="icon-btn" aria-label="Quay lại"><Icon name="back" size={28} /></Link>
web/app/(child)/tien-bo/page.tsx:41:        <Link href="/gioi-thieu"><Icon name="shield" size={22} />Lạc là AI</Link>
web/app/(child)/tien-bo/page.tsx:42:        <Link href="/gioi-thieu#can-giup"><Icon name="hand" size={22} />Cần giúp</Link>
web/app/(child)/tien-bo/page.tsx:52:      <Link href="/hoi-bai" className="btn primary">Hỏi bài</Link>
web/app/(child)/tien-bo/page.tsx:106:            <Link href={`/hoi-bai?on=${q.id}&ky=0`} className={`btn ${i === 0 ? "primary" : ""}`}>Thử bài này</Link>
web/components/ProfileView.tsx:121:/** Lịch sử các lượt, nhóm theo phép tính, gấp mặc định. Mở nhóm mới thấy từng lượt. */
14:| Bé – Soạn cặp | 110 | 844 px* | Bé phải đọc để phân biệt tập thử và việc được giao |
40:| Vùng chạm tối thiểu | 44 × 44 px | 48 × 48 px |
71:- “Hiển thị việc có ngày trong khoảng đang tải của máy này…”
104:- Dòng số dư có thể chạm, dùng “Còn lại 2” nếu gồm nhiều trạng thái.
107:- Yêu cầu ngày khác nằm trong nhóm riêng có ngày.
122:- Tổng ba nhóm cộng phần còn lại bằng tổng việc trong ngày.
145:[ 7 ngày ] [ 30 ngày ]
169:- Thay hai khối tổng hợp hiện tại bằng một biểu đồ 7 ngày.
172:- Chạm cột để xem lịch sử ngày đó. Chạm phép toán để lọc.
177:`Tiến bộ` · `7 ngày` · `30 ngày` · `Lượt ghi nhận` · `Tự làm` · `Có gợi ý` · `Con đã luyện` · `Cộng` · `Trừ` · `Nhân` · `Xem lịch sử` · `Báo sai`.
200:- “Tự đặt tên việc và các bước”.
221:[ Chuẩn bị cặp cho ngày mai ]
242:`Giao việc` · `Chuẩn bị cặp` · `Học bài` · `Gần đây` · `Tên việc` · `Hôm nay` · `Mai` · `Chọn ngày` · `Sửa` · `Xem trước` · `Lưu nháp`.
252:- Giao mẫu có sẵn trong tối đa hai lần chạm từ màn Giao việc.
296:| Quyền | Nội dung sau khi chạm ⓘ |
300:| Lưu tiến bộ | Lưu các bước Toán con đã thử. |
304:- Xóa dữ liệu mở màn riêng. Chỉ hiện nút đỏ trong luồng xác nhận cụ thể, kèm đúng tên bé và phạm vi xóa.
320:- Không thể xóa hồ sơ bằng một lần chạm.
386:- “Con chạm một nút để bắt đầu nhé.”
389:- “Đang tạm nghỉ · ngày… · 1/2 bước”.
438:- Không tự bắt đầu việc khi chạm thẻ.
535:- Nếu có số `2/5` đầu màn, tử số chỉ tính việc ba mẹ xác nhận trong ngày; dùng icon khiên và nhãn `Đã xác nhận` để tránh nhập nhằng với tiến độ bước.
540:- Tất cả việc cũ hiện `dd/MM`; cùng tên cùng ngày thêm giờ tạo hoặc định danh hiển thị ngắn khi có dữ liệu.
565:- “Xem lại các bước con đã thử. Đây không phải điểm số.”
580:          Những ngày tớ học
586:          Tớ đã thử
595:- Đường mầm cây bảy ngày, mỗi điểm 48 px.
596:- Có hoạt động dùng lá xanh; ngày chưa có hoạt động dùng vòng rỗng.
66:  - Bàn giao — Lập ADR-003 đến 005 về stack, triển khai, phiên, cấp quyền, lưu trữ, xóa và khôi phục.
651:‹ Giao việc                  ⋯
659:[          Giao việc          ]
666:| Gần đây | Hàng cuộn ngang, ≤ 5 mẫu của đúng trẻ. Chép tiêu đề + bước, bỏ lịch sử |
669:| Nút | 1 chính “Giao việc”, 1 phụ “Lưu nháp”. Khóa khi đang gửi. Lỗi giữ nội dung. Chỉ báo đã giao khi máy chủ nhận |
671:**Chi tiết việc** `/phu-huynh/viec/[id]` — Trạng thái (chip), người báo, giờ, bước cần giúp ở trên; lịch sử gấp bên dưới. Con tự báo thì có 2 nút: “Xác nhận”, “Xem lại”. Lời động viên mẫu là chip chạm để điền, rồi “Gửi”. Gửi lời nhắn, xem hướng dẫn, kết thúc phiên không tự xác nhận việc.
673:**Nghiệm thu** — ≤ 45 từ, ≤ 900 px. Giao mẫu có sẵn trong ≤ 2 chạm. Nút giao nằm trên thanh dưới ở 390 × 844. Bàn phím mở không che ô nhập.
16: * Giao máy: chọn một trong hai cách bằng thẻ có hình (radio), rồi một nút tiếp tục. Chọn không tự chuyển vai.
44:        ? <select value={id} onChange={(e) => setActiveChild(e.target.value)} aria-label="Con nào dùng máy?">{children.map((c) => <option key={c.id} value={c.id}>{c.nickname}</option>)}</select>
54:        <section className={a.sub} aria-label={way === "chung" ? `Dùng chung máy với ${kid.nickname}` : `Máy riêng của ${kid.nickname}`}>
73:            <input type="radio" name="cach" value={o.w} checked={choice === o.w} onChange={() => setChoice(o.w)} />
76:            <span className={a.radioMark} aria-hidden="true">{choice === o.w ? <Icon name="check" size={16} strokeWidth={3} /> : null}</span>
91:      <Link href={back} className="icon-btn" aria-label="Quay lại"><Icon name="back" /></Link>

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command '[Console]::OutputEncoding=[Text.Encoding]::UTF8; $d=Get-Content -Encoding utf8 docs/reports/ux-it-chu-dac-ta.md; $d[413..429];$d[594..603];$d[645..658]; rg -n '"'Lạc là|Cần giúp|footer|Link|Lịch sử' 'web/app/(child)/tien-bo/page.tsx' web/components/ProfileView.tsx | Select-Object -Last 10; rg -n 'cols|\\.xl|font-size: 12|grid-template-columns: repeat\\(3' web/components/visual -g '*.css' | Select-Object -First 14; rg -n 'prog|StepDots' 'web/app/(child)/viec-hom-nay/page.tsx'; rg -n 'Đã xác nhận|Con đã báo|Ba mẹ duyệt|Gửi yêu cầu|Gọi người' docs/23-chia-task.md | Select-Object -Last 10; rg -n 'B17|0.3' docs/09-decisions-and-open-questions.md | Select-Object -First 2" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 142ms:
ⓘ Lạc là AI         ✋ Cần giúp
```

- Lạc dùng `pose="welcome"` rộng 128–144 px, bỏ thẻ nền xanh cứng bao quanh.
- Lời thoại tối đa một câu, có thể bỏ khi không có thông tin.
- CTA camera cao 64 px, icon 36 px.
- Chọn ảnh và gõ đề dùng nút phụ nền nhẹ.
- Thẻ việc cao 96–112 px, dùng hình đồ vật 56 px và `StepDots`.
- Khi tắt ảnh, chuyển `Gõ đề` thành CTA chính. Khi tắt hướng dẫn, ưu tiên việc được giao.
- Giữ lối xem thông tin AI, quyền riêng tư và tìm người lớn.

### CHỮ CÒN LẠI

`Chào Mít!` · `Trả máy` · `Cùng học nhé!` · `Chụp bài` · `Chọn ảnh` · `Gõ đề` · `Việc hôm nay` · `Đề mẫu` · `Soạn cặp` · `Lạc là AI` · `Cần giúp`.

### GỌN CHIỀU DÀI

- Đường mầm cây bảy ngày, mỗi điểm 48 px.
- Có hoạt động dùng lá xanh; ngày chưa có hoạt động dùng vòng rỗng.
- Mỗi ngày chỉ một mầm, không tăng thưởng theo số câu đúng.
- Chạm mầm mở việc đã thử ngày đó.
- Phép tính dùng biểu tượng 36 px; chạm để mở lịch sử tương ứng.
- Nút ôn tập chỉ xuất hiện khi đúng quyền và cờ tính năng.

### CHỮ CÒN LẠI

`Của tớ` · `Lịch sử` · `Những ngày tớ học` · `Tớ đã thử` · `Cộng` · `Trừ` · `Nhân` · `Xem lại`.

🧸 Tập thử
   Không báo ba mẹ
```

- Mặc định chọn việc cặp đúng hôm nay.
- Việc cũ và tương lai nằm sau “Việc khác”, luôn hiện ngày.
- Nếu không có việc thật, `Tập thử` trở thành CTA chính.
- Trong chế độ tập thử, giữ chip màu vàng xuyên suốt.
- Mỗi bước checklist có một hình đồ vật lớn 96 px: sách, vở, bút, cặp hoặc dấu kiểm.
- Chỉ hiện bước hiện tại và thanh năm chấm.

### CHỮ CÒN LẠI

web/app/(child)/tien-bo/page.tsx:3:// Tắt quyền hồ sơ: không có mầm cây (không dùng dữ liệu cũ). Lối "Lạc là AI" và "Cần giúp" luôn có.
web/app/(child)/tien-bo/page.tsx:4:import Link from "next/link";
web/app/(child)/tien-bo/page.tsx:30:        <Link href="/" className="icon-btn" aria-label="Quay lại"><Icon name="back" size={28} /></Link>
web/app/(child)/tien-bo/page.tsx:41:        <Link href="/gioi-thieu"><Icon name="shield" size={22} />Lạc là AI</Link>
web/app/(child)/tien-bo/page.tsx:42:        <Link href="/gioi-thieu#can-giup"><Icon name="hand" size={22} />Cần giúp</Link>
web/app/(child)/tien-bo/page.tsx:52:      <Link href="/hoi-bai" className="btn primary">Hỏi bài</Link>
web/app/(child)/tien-bo/page.tsx:106:            <Link href={`/hoi-bai?on=${q.id}&ky=0`} className={`btn ${i === 0 ? "primary" : ""}`}>Thử bài này</Link>
web/components/ProfileView.tsx:121:/** Lịch sử các lượt, nhóm theo phép tính, gấp mặc định. Mở nhóm mới thấy từng lượt. */
web/components/visual\progress.module.css:20:.cols { position: relative; display: flex; height: 100%; min-width: var(--minw, 0); }
web/components/visual\progress.module.css:31:.xl { flex: none; height: var(--xlab); display: flex; align-items: center; justify-content: center; font-size: .75rem; color: var(--muted); white-space: nowrap; }
web/components/visual\progress.module.css:32:.colSel .xl { color: var(--ink); font-weight: 800; }
web/components/visual\progress.module.css:33:.today .xl { color: #0f766e; font-weight: 800; }
web/components/visual\progress.module.css:40:.ops { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
12:import { StepDots } from "@/components/visual/StepDots";
29:  const prog = todayProgress(tasks, now);
49:          {prog.total > 0 && (
52:              <StepDots total={prog.total} completed={prog.confirmed} label={`Ba mẹ đã xác nhận ${prog.confirmed} trên ${prog.total} việc hôm nay`} />
53:              <span className={css.sumCount} aria-hidden="true"><Icon name="shield" size={22} />{prog.confirmed}/{prog.total}</span>
71:                      <span className={css.go}>{t.status === "in_progress" ? "Làm tiếp" : "Mở việc"}<Icon name="chevron" size={20} /></span>
955: ◷  Con đã báo           1 ›
956: 🛡 Ba mẹ duyệt         23 ›
964:| 4 nhóm gấp | Việc trước · Con đã báo · Ba mẹ duyệt · Sắp tới. Mỗi việc đúng 1 nhóm. Mở hiện 5 hàng + “+N”, mới nhất trước |
3:Cập nhật: 18/12/2026. Đây là nguồn trạng thái quyết định. Đặc tả 0.3 là đề xuất sau rà soát tài liệu, chưa tự động trở thành quyết định đã phê duyệt.
12:| D04 | MVP thể hiện học tập, việc nhà, kết nối phụ huynh | Phạm vi ban đầu; 0.3 đề xuất độ sâu khác nhau và hồ sơ Toán P0 giới hạn, cần chốt |

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "[Console]::OutputEncoding=[Text.Encoding]::UTF8; Get-Content -Encoding utf8 'web/app/(child)/viec-hom-nay/groups.ts' -First 46; (Get-Content web/components/visual/progress.module.css)[20..22]; rg -n 'Cần giúp|Con cần|Lạc là|aria-label' 'web/app/(child)/tien-bo/page.tsx' | Select-Object -First 6; rg -n 'Tập thử|StepDots|current|map\\(' 'web/app/(child)/chuan-bi-cap/page.tsx'; rg -n 'Hoạt động|hoạt động|Còn lại|Luyện tập' web/app/phu-huynh/page.tsx" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 114ms:
import type { Task } from "@/lib/tasks";

/** Mỗi việc hợp lệ (không nháp/hủy) thuộc ĐÚNG một nhóm. Việc con tự báo ≠ ba mẹ xác nhận: hai nhóm riêng. */
export type GroupKey = "today" | "earlier" | "reported" | "confirmed" | "upcoming";
export const GROUP_ORDER: GroupKey[] = ["today", "earlier", "reported", "confirmed", "upcoming"];

const isOpen = (t: Task) => t.status === "assigned" || t.status === "in_progress";

export function groupOf(t: Task, now: string): GroupKey | null {
  if (t.status === "draft" || t.status === "cancelled") return null;
  if (t.status === "child_reported_done") return "reported";
  if (t.status === "parent_confirmed") return "confirmed";
  if (!isOpen(t)) return null;
  return t.dueDate === now ? "today" : t.dueDate < now ? "earlier" : "upcoming";
}

const rank = (t: Task) => (t.status === "in_progress" ? (t.paused ? 1 : 0) : 2);
/** Việc hôm nay: đang làm, tạm nghỉ, rồi mới giao. Các nhóm khác: ngày mới nhất trước (sắp tới: ngày gần nhất trước). */
export function groupTasks(tasks: Task[], now: string): Record<GroupKey, Task[]> {
  const out: Record<GroupKey, Task[]> = { today: [], earlier: [], reported: [], confirmed: [], upcoming: [] };
  for (const t of tasks) { const k = groupOf(t, now); if (k) out[k].push(t); }
  out.today.sort((a, b) => rank(a) - rank(b));
  for (const k of ["earlier", "reported", "confirmed"] as const) out[k].sort((a, b) => b.dueDate.localeCompare(a.dueDate));
  out.upcoming.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  return out;
}

export const shortDate = (d: string) => d.split("-").reverse().slice(0, 2).join("/");

/** Nhãn ngày cho hàng ngoài nhóm hôm nay. Cùng tên cùng ngày: thêm giờ tạo (nếu có) hoặc số thứ tự để phân biệt. */
export function dateLabels(items: Task[]): string[] {
  const seen = new Map<string, number>();
  const total = new Map<string, number>();
  for (const t of items) total.set(t.title + "|" + t.dueDate, (total.get(t.title + "|" + t.dueDate) ?? 0) + 1);
  return items.map((t) => {
    const key = t.title + "|" + t.dueDate;
    const base = shortDate(t.dueDate);
    if ((total.get(key) ?? 0) < 2) return base;
    const n = (seen.get(key) ?? 0) + 1; seen.set(key, n);
    const made = t.events?.[0]?.at;
    const hm = made && !Number.isNaN(Date.parse(made)) ? new Date(made).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", hour12: false }) : "";
    return `${base} · ${hm || "#" + n}`;
  });
}

/** Số đã xác nhận / tổng việc ngày `now` (không tính nháp, hủy). Chỉ ba mẹ xác nhận mới tính là xong. */
.gridLine { position: absolute; left: 0; right: 0; height: 0; border-top: 1px solid #dfe5e1; bottom: calc(var(--xlab) + (100% - var(--xlab)) * var(--p) / 100); }
.gridLine0 { border-top: 2px solid #7a908e; }
.col { position: relative; z-index: 1; flex: 1 1 0; min-width: 20px; display: flex; flex-direction: column; align-items: stretch; padding: 0; border: 0; border-radius: 8px; background: transparent; font: inherit; color: inherit; cursor: pointer; }
3:// Tắt quyền hồ sơ: không có mầm cây (không dùng dữ liệu cũ). Lối "Lạc là AI" và "Cần giúp" luôn có.
30:        <Link href="/" className="icon-btn" aria-label="Quay lại"><Icon name="back" size={28} /></Link>
41:        <Link href="/gioi-thieu"><Icon name="shield" size={22} />Lạc là AI</Link>
42:        <Link href="/gioi-thieu#can-giup"><Icon name="hand" size={22} />Cần giúp</Link>
76:        <section className={s.dayPanel} aria-label={`Ngày ${dateShort(day)}`}>
79:            <button type="button" className={s.closeBtn} aria-label="Đóng" onClick={() => setDaySel(null)}><Icon name="close" size={22} /></button>
10:import { StepDots } from "@/components/visual/StepDots";
70:    guide && setGuide({ ...guide, steps: guide.steps.map((s) => (s.id === stepId ? { ...s, done: !s.done } : s)) });
87:  const current = guide?.steps.find((s) => !s.done);
89:  const tag = <span className={css.tag}><Icon name="play" size={16} />Tập thử · Không báo ba mẹ</span>;
117:                      <StepDots total={todayTask.steps.length} completed={todayTask.steps.filter((s) => s.done).length} size="sm" />
134:              <IllustratedAction illustration="star" label="Tập thử" variant={capTasks.length ? "plain" : "primary"} className={css.wide}
144:            <StepDots total={guide.steps.length} completed={doneN} size="lg" label={`Đã xong ${doneN} trên ${guide.steps.length}`} />
147:          {current ? (
148:            <p className="sr-only">Bước {guide.steps.indexOf(current) + 1}/{guide.steps.length}</p>
156:            {guide.steps.map((s) => (
159:                  className={`${css.tile} ${s.done ? css.tileDone : s === current ? css.tileNow : ""}`}>
168:          {hintOpen && current && hintOpen === current.id && <LacSays pose="hint" size={72}>{current.hint}</LacSays>}
170:            {current
171:              ? <IllustratedAction illustration="bulb" label={hintOpen === current.id ? "Ẩn" : "Gợi ý"} aria-label={hintOpen === current.id ? "Ẩn gợi ý" : "Gợi ý thêm"} aria-expanded={hintOpen === current.id} onClick={() => toggleHint(current.id)} />
110:  // Luyện tập: API mode lấy số phiên do máy chủ đếm; chưa có nguồn (máy chủ cũ) thì ẩn. Demo: đếm trong tab.
125:  const latestText = latestType ? SHORT[latestType] ?? "Có hoạt động mới" : "";
162:  const heading = filter ? { help: "Cần giúp", wait: "Con báo", done: "Xác nhận", other: "Còn lại" }[filter] : isToday ? "Việc hôm nay" : `Việc ngày ${dm(day)}`;
181:          <button type="button" className={a.restLine} aria-pressed={filter === "other"} aria-label={`Còn lại: ${counts.other}`} onClick={() => go(day, filter === "other" ? null : "other")}>
182:            <Icon name="ring" size={20} /><span aria-hidden="true">Còn lại</span><span className={a.restNum} aria-hidden="true">{counts.other}</span>
201:            <p className={a.practice}><Icon name="book" size={24} /><span>Luyện tập</span><span className={a.num}>{practice}</span></p>
206:            <span className="grow">{latestText || "Hoạt động"}</span>
212:      <InfoSheet title="Hoạt động" open={logOpen} onClose={() => setLogOpen(false)}>
217:          ? <EmptyState illustration="clock" title="Chưa có hoạt động" />

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "[Console]::OutputEncoding=[Text.Encoding]::UTF8; (Get-Content web/components/visual/progress.module.css)[20..22]; (Get-Content -Encoding utf8 web/app/phu-huynh/page.tsx)[187..200]; (Get-Content -Encoding utf8 'web/app/(child)/tien-bo/page.tsx')[24..46]; rg -n 'Gọi|Gửi|người lớn|Cần giúp' 'web/app/(child)/gioi-thieu/page.tsx'; rg -n 'Giao|tên|xem trước' docs/reports/ux-it-chu-dac-ta.md | Select-Object -First 15" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 100ms:
.gridLine { position: absolute; left: 0; right: 0; height: 0; border-top: 1px solid #dfe5e1; bottom: calc(var(--xlab) + (100% - var(--xlab)) * var(--p) / 100); }
.gridLine0 { border-top: 2px solid #7a908e; }
.col { position: relative; z-index: 1; flex: 1 1 0; min-width: 20px; display: flex; flex-direction: column; align-items: stretch; padding: 0; border: 0; border-radius: 8px; background: transparent; font: inherit; color: inherit; cursor: pointer; }
            {filter && <button type="button" className={a.chipClear} style={{ alignSelf: "flex-start" }} onClick={() => go(day, null)}><Icon name="close" size={16} />Bỏ lọc</button>}
            {dayList.length === 0 ? (
              <EmptyState illustration="star" title={filter ? "Không có việc ở nhóm này" : "Chưa có việc hôm nay"}
                action={filter ? undefined : <Link className="btn primary" href="/phu-huynh/giao-viec">Giao việc</Link>} />
            ) : (
              <ListGroup key={`${day}-${filter ?? "all"}`} title={heading} items={dayList} keyOf={(t) => t.id} initialLimit={3} step={5} renderItem={(t) => row(t, false)} />
            )}
            {carried.length > 0 && (
              <ListGroup key={`carried-${day}`} title="Ngày khác" items={carried} keyOf={(t) => t.id} initialLimit={3} step={5} defaultOpen={false} renderItem={(t) => row(t, true)} />
            )}
          </section>

          {practice !== undefined && (
            <p className={a.practice}><Icon name="book" size={24} /><span>Luyện tập</span><span className={a.num}>{practice}</span></p>
  const { auth, mode } = useStore();
  const childId = mode === "demo" ? "demo" : auth.status === "child" ? auth.childId : null;
  return (
    <div className={`narrow ${s.page} ${s.kid}`}>
      <header className={s.head}>
        <Link href="/" className="icon-btn" aria-label="Quay lại"><Icon name="back" size={28} /></Link>
        <h1>Của tớ</h1>
        <ChildHistory />
      </header>
      <ProfileView key={childId ?? "none"} role="child" childId={childId}
        offState={<EmptyState illustration="star" title="Cùng học nhé!" />}
        emptyState={<NoLeaf />}>
        {(profile, ctx) => <MyPath profile={profile} onDispute={ctx.onDispute} />}
      </ProfileView>
      <Review />
      <div className={s.foot}>
        <Link href="/gioi-thieu"><Icon name="shield" size={22} />Lạc là AI</Link>
        <Link href="/gioi-thieu#can-giup"><Icon name="hand" size={22} />Cần giúp</Link>
      </div>
    </div>
  );
}

26:          <li>Mình có thể nhầm. Thấy lạ thì con hỏi người lớn nhé.</li>
42:        <h2>Cần giúp gấp?</h2>
43:        <p>Con hãy tìm ngay một người lớn ở gần: ba mẹ, thầy cô hoặc người thân.</p>
7:| PH – Giao việc | 150 | 1.500 px | Phải đọc hướng dẫn, mẫu, biểu mẫu rồi xem lại nội dung trùng lặp |
9:| PH – Giao máy | 105 | 844 px | Hai lựa chọn đơn giản được diễn giải như tài liệu hướng dẫn |
72:- Nút Giao việc lặp với thanh điều hướng khi đã có việc.
106:- Không có yêu cầu giúp thì chuyển sang “Xem việc” đang chờ xác nhận. Không có việc thì hiện “Giao việc”.
192:## 3. PH – Giao việc
198:- “Chọn mẫu, kiểm tra phần xem trước rồi giao…”
200:- “Tự đặt tên việc và các bước”.
203:- Khối xem trước luôn mở.
209:‹  Giao việc                ⋯
228:[          Giao việc           ]
242:`Giao việc` · `Chuẩn bị cặp` · `Học bài` · `Gần đây` · `Tên việc` · `Hôm nay` · `Mai` · `Chọn ngày` · `Sửa` · `Xem trước` · `Lưu nháp`.
246:Mục tiêu **750–900 px**. Chỉnh bước và xem trước theo yêu cầu.
252:- Giao mẫu có sẵn trong tối đa hai lần chạm từ màn Giao việc.
280:📱 Giao máy                    ›
304:- Xóa dữ liệu mở màn riêng. Chỉ hiện nút đỏ trong luồng xác nhận cụ thể, kèm đúng tên bé và phạm vi xóa.

codex
# Đánh giá UX/UI cuối cùng — Vòng 18

**Kết luận: 6,8/10 — Đã cải thiện rõ rệt, nhưng chưa nên chốt giao diện để demo chính thức cho người dùng.**

Phản hồi trước đây *“quá nhiều chữ, thiếu trực quan, trải nghiệm rất tệ”* đã được giải quyết phần lớn ở khía cạnh giảm chữ và chiều dài trang. Tuy nhiên, giao diện vẫn còn ba vấn đề lớn:

- **Phía ba mẹ:** quá nhiều khung viền, một số thông tin lặp và biểu tượng trạng thái khó phân biệt.
- **Phía bé:** hình ảnh đã nhiều hơn nhưng chưa thực sự dẫn dắt hành động. Một số màn vẫn giống bảng quản lý công việc thu nhỏ.
- **Nghiệm thu:** cách đếm chữ giữa các nhóm phát triển chưa thống nhất, khiến một số kết quả đạt trong báo cáo chưa phản ánh đúng ảnh hiện tại.

Tôi đã đối chiếu 10 ảnh mới, đặc tả, các báo cáo triển khai, `docs/23-chia-task.md` và mã nguồn liên quan. Đây là đánh giá chỉ đọc, không sửa file, không chạy lại trình duyệt hoặc bộ kiểm thử.

---

## 1. Chấm từng màn hình

Quy ước: ✅ Đạt · 🟡 Một phần · 🔴 Chưa đạt.

Số chữ có dấu `≈` là ước tính từ ảnh mới, tính cả điều hướng và nội dung nhìn thấy. Chiều cao phía bé tham khảo thêm báo cáo dev vì ảnh full-page không phản ánh đầy đủ vùng cuộn nội bộ.

| Màn hình | Chữ / giới hạn | Cao / giới hạn px | CTA | Trực quan | Kết quả |
|---|---:|---:|:---:|:---:|---|
| PH – Hôm nay | ≈65 / 65 | 1.043 / 1.000 | ✅ | 🟡 | 🟡 6,5 |
| PH – Tiến bộ | ≈35 / 55 | 856 / 950 | ✅ | ✅ | ✅ 8 |
| PH – Giao việc | ≈57 / 45 | 844 / 900 | ✅ | 🟡 | 🔴 5 |
| PH – Gia đình | ≈41 / 45 | 844 / 900 | 🟡 | 🟡 | 🟡 6,5 |
| PH – Giao máy | ≈30 / 32 | 844 / 844 | ✅ | ✅ | ✅ 8 |
| Bé – Nhà | ≈39 / 40 | ≤844* / 844 | 🟡 | 🟡 | 🟡 6 |
| Bé – Hỏi bài | ≈20 / 24 | 844* / 844 | ✅ | ✅ | ✅ 8 |
| Bé – Việc | ≈48 / 50 | 780* / 1.050 | ✅ | 🟡 | 🟡 6,5 |
| Bé – Của tớ | ≈36 / 32** | 844* / 844 | ✅ | ✅ | 🟡 7 |
| Bé – Soạn cặp | ≈23 / 35 | ≤844* / 844 | ✅ | ✅ | ✅ 7,5 |

\* Số đo trong báo cáo dev, chưa đo lại trên phiên bản ảnh mới.  
\** Bao gồm hai liên kết cuối trang tồn tại trong mã nhưng bị khuất ở ảnh.

**Tổng cộng: 4 đạt, 5 một phần, 1 chưa đạt.** Không có màn nào cho thấy tình trạng dài quá 1,5 viewport như trước. Riêng Hôm nay vượt ngưỡng riêng nghiêm ngặt hơn của đặc tả.

### A. Năm màn ba mẹ

| Màn | Làm tốt | Lỗi còn nhìn thấy |
|---|---|---|
| **Hôm nay** | Ba số lớn, màu trạng thái, nút Giúp con nổi bật. Phép cộng 1+1+1+2=5 đúng. | Việc ưu tiên lặp nguyên tên ngay bên dưới. `+2` đứng riêng với viền đứt trông như nút thêm việc. Thanh dưới cắt ngang nội dung ảnh. “Có hoạt động mới” không cho biết hoạt động gì. Chấm bước quá nhỏ. |
| **Tiến bộ** | Biểu đồ thay thế danh sách dài rất hiệu quả. Phân biệt tự làm và có gợi ý bằng cả màu lẫn sọc. | Hai ô Cộng/Trừ nằm trong lưới ba cột, thừa một khoảng trắng bên phải. Nhãn trục, số dưới phép tính quá nhỏ. Cột biểu đồ khó chạm chính xác. |
| **Giao việc** | Mẫu có hình, chọn ngày nhanh, CTA nằm trên thanh điều hướng. | Tên bé xuất hiện **4 lần**. Tiêu đề xuống dòng. Xem trước vẫn mở thường trực dù đặc tả yêu cầu bỏ. Avatar trong xem trước bị bóp méo. Hàng mẫu gần đây bị cắt. `Giao cho [DEMO] Bé Mít` vượt ngân sách nhãn nút. |
| **Gia đình** | Ba quyền thấy ngay, không còn đoạn giải thích dài. | Tên và tuổi xuống dòng thiếu cân đối. Ba khung công tắc dính sát nhau. Ba icon ⓘ đứng rời, nhỏ. Thêm bé nổi bật hơn phần quản lý gia đình. |
| **Giao máy** | Hai hình minh họa giải thích tốt sự khác nhau giữa thiết bị chung và riêng. | Khoảng trống dưới quá lớn, `Thêm bé` lạc ngữ cảnh. Nút Tiếp tục bị vô hiệu hóa có độ tương phản thấp. |

### B. Năm màn bé

| Màn | Làm tốt | Lỗi còn nhìn thấy |
|---|---|---|
| **Nhà** | Lạc đủ lớn, có việc ưu tiên, công cụ học bằng hình. | Lời chào xuống dòng xấu. Vẫn có nhiều lựa chọn cạnh tranh. Thẻ Làm tiếp áp đảo Chụp bài. Icon trong bốn ô công cụ nhỏ so với diện tích ô. Bàn tay cần giúp nhỏ và khó hiểu. |
| **Hỏi bài** | Màn rõ nhất phía bé. Camera lớn, hai phương án phụ, rất ít chữ. | Khung xanh vuông bao toàn bộ vùng nội dung làm giao diện trông như đang được chọn hoặc lỗi focus. “Đề đâu nào?” hơi dư. Phần cuối còn nhiều khoảng trắng. |
| **Việc** | Lịch sử 23 việc đã gấp, việc đang làm nổi bật, tiến độ rõ. | `1/5` đầu màn và `2/3` bên dưới dễ gây nhầm. Thiếu nhãn xác nhận nhìn thấy. Bốn nhóm cuối đều dùng số và icon nhỏ. “Ba mẹ duyệt” dùng hình con dấu/sách, thiếu nhất quán với khiên phía PH. |
| **Của tớ** | Đường mầm cây phù hợp trẻ em, không gây áp lực điểm số. | Đường nối ngày vòng ngược khó đọc thứ tự. T5, T6, CN, T2 khá trừu tượng với trẻ nhỏ. Hai liên kết cuối bị khuất. Có phép Nhân trong khi PH chỉ thấy Cộng/Trừ, cần kiểm cùng phạm vi dữ liệu. |
| **Soạn cặp** | Phân biệt việc thật và tập thử, có hình cặp lớn, CTA rõ. | Hình Lạc và cặp vẫn đứng riêng như hai ảnh ghép. Khoảng trắng dưới lớn. `Không báo ba mẹ` màu vàng dễ giống cảnh báo hoặc khuyến khích giấu ba mẹ. Nên đổi thành `Chỉ tập thử`. |

**Nhận xét thẩm mỹ:** Màu sắc đã nhất quán, nhưng lượng khung bo tròn và viền vẫn quá nhiều. Giao diện sạch hơn đáng kể, song chưa tạo cảm giác một sản phẩm đồng hành có cá tính riêng.

---

## 2. Lỗi UX luồng và accessibility còn lại

| Mức | Phát hiện | Hậu quả |
|---|---|---|
| **P1** | Nhà dùng `Cần giúp` dẫn tới `/gioi-thieu#can-giup`, còn yêu cầu giúp trong việc có thể gửi tới ba mẹ. | Bé dễ tưởng mình đã gửi yêu cầu khi mới mở hướng dẫn. |
| **P1** | Bé – Việc dùng cùng kiểu chấm cho số việc được xác nhận và tiến độ bước. | Bé khó hiểu vì sao đã làm hai bước nhưng chỉ được tính một việc. |
| **P1** | `ActivityChart.tsx` và `progress.module.css` cho phép cột rộng tối thiểu 20px, chế độ 30 ngày phân bổ khoảng 24px/cột. | Không đạt ngưỡng chạm 44px của đặc tả PH. |
| **P1** | `hoi-bai/page.tsx:332–354` tự focus vùng nội dung có `tabIndex={-1}`. | Khung focus bao màn như ảnh, gây nhiễu thị giác. Cần giữ khả năng định hướng bằng bàn phím. |
| **P1** | `aria-label="Con cần người lớn"` khác nhãn nhìn thấy `Cần giúp` tại Nhà. | Người dùng điều khiển bằng giọng nói có thể gặp khó khi gọi tên nút. |
| **P2** | `progress.module.css:31` dùng `.75rem` cho nhãn trục. Các chấm trạng thái ở nhiều màn chỉ khoảng 12–16px. | Khó đọc trên điện thoại nhỏ, đặc biệt với phụ huynh thị lực yếu. |
| **P2** | Thanh dưới cắt nội dung trong ảnh Hôm nay và Của tớ. | Cần kiểm tra phần tử cuối có cuộn ra hoàn toàn và không bị che khi focus. Ảnh full-page chưa đủ để kết luận bị che vĩnh viễn. |

**Điểm cần ghi nhận:** biểu đồ đã có `aria-label` chi tiết, radio Giao máy là input thật, tiến độ xác nhận có mô tả cho trình đọc màn hình. Vấn đề còn lại chủ yếu nằm ở cách thể hiện trực quan và kích thước thao tác.

Chưa có đủ bằng chứng để xác nhận đạt accessibility toàn diện, chữ 200%, bàn phím điện thoại thật hoặc thử nghiệm với trẻ.

---

## 3. Kiểm tra bốn bất biến

| Bất biến | Kết quả | Căn cứ |
|---|---|---|
| Đáp án không lộ trong client | 🟡 **Có điều kiện** | `hoi-bai/useLesson.ts:69–75` dùng máy chủ để chấm ở API mode. Tuy nhiên, chế độ `NEXT_PUBLIC_LAC_MODE=demo` tải `lib/lesson-demo.ts` và bộ chấm tại client. |
| Bé tự báo ≠ ba mẹ xác nhận | ✅ **Đạt ở logic** | `server/tasks/service.ts:17–19,233` tách quyền hành động. `groups.ts` tách hai nhóm. UI vẫn cần làm rõ hơn. |
| Hai tài khoản độc lập | ✅ **Có cơ sở trong mã** | `server/auth/child-account.ts` có tài khoản, PIN và phiên riêng cho bé. `auth/guard.ts` xác thực phiên theo vai. Chưa chạy lại kiểm thử hai thiết bị. |
| Không điểm tổng/xếp hạng | ✅ **Đạt trong phạm vi kiểm tra** | Ghi nhận, ngày học và mầm cây là dữ liệu hoạt động. Không thấy điểm năng lực, bảng xếp hạng hay so sánh trẻ. |

**Lưu ý quan trọng:** dữ liệu demo seed và chế độ chấm bài offline demo là hai khái niệm khác nhau. Có thể demo bằng dữ liệu giả trên API mode để giữ bất biến đáp án. Không nên dùng bản chấm offline để chứng minh đáp án được bảo vệ phía máy chủ.

Phạm vi hồ sơ năng lực Toán B17 vẫn chưa được phê duyệt theo `docs/09-decisions-and-open-questions.md`.

---

## 4. `docs/23-chia-task.md` có khớp thực tế không?

**Khớp phần lớn về cấu trúc, chưa khớp hoàn toàn về chi tiết và bằng chứng nghiệm thu.**

| Mục | Chỗ lệch |
|---|---|
| **PH1–PH2** | Tài liệu ghi ô số cao 96px, ảnh khoảng 80px. Hôm nay được ghi 978px nhưng ảnh mới cao 1.043px. Hoạt động gần nhất vẫn hiện câu chung chung. |
| **PH3** | Tài liệu mô tả tiêu đề và nút `Giao việc`, thực tế lặp tên bé ở nhiều vị trí. Bảng vẫn ghi chưa đo dù đã có báo cáo Giao việc. Báo cáo đó chưa dùng đúng seed ảnh mới. |
| **PH4** | Ô phép tính quy định cao 72px, ảnh khoảng 93px. Lưới cố định ba cột gây khoảng trống. |
| **PH5** | Hàng quyền yêu cầu 60–64px, ảnh khoảng 56px và thiếu khoảng cách. Giao máy cơ bản khớp. |
| **BE01–BE04** | BE02 mô tả Chụp bài là nút chính nhưng bảng ưu tiên lại cho phép việc đang làm chiếm ưu thế. Cần thống nhất quy tắc theo trạng thái. |
| **BE05** | Bảng ngân sách vẫn ghi chưa đo, trong khi báo cáo Hỏi bài đã ghi 19 từ. |
| **BE06–BE07** | Thiếu nhãn xác nhận nhìn thấy bên cạnh `1/5`. Lối trợ giúp ở Nhà chưa phân biệt rõ với gửi yêu cầu thật. Soạn cặp tập thử triển khai nhiều ô cùng lúc, lệch đặc tả gốc chỉ hiện bước hiện tại. |
| **BE08–BE13** | Báo cáo dev ghi gợi ý có thể dài 10–13 từ, trong khi BE11 yêu cầu tối đa 8 từ mỗi lượt. Mười ảnh chưa đủ để nghiệm thu toàn bộ luồng học. |
| **BE14–BE17** | Mầm cây cơ bản đúng. Icon xác nhận hai vai chưa thống nhất theo BE16. Chưa thể nghiệm thu lời nhắn và nhánh giọng nói từ ảnh. |
| **BE18 và bảng kiểm PH** | Cách đếm chữ không đồng nhất. `child_words.e2e.py` tách nội dung người dùng, `progress_ux.e2e.py` đếm từ `textContent` của DOM sao chép, có nguy cơ dính chữ giữa các phần tử. |

Đặc biệt, **18 từ ở Của tớ và 21 từ ở PH Tiến bộ không nên được dùng làm số liệu nghiệm thu cuối** nếu chưa kiểm lại bằng cùng một thuật toán đếm nội dung thực sự nhìn thấy.

---

## 5. SỬA TIẾP — Theo thứ tự ưu tiên

Đường dẫn bên dưới tính từ `web/`, trừ tài liệu.

| Ưu tiên | File | Thay đổi cụ thể | Nghiệm thu |
|---|---|---|---|
| **P0.1** | `app/(child)/hoi-bai/useLesson.ts`, `lib/lesson-demo.ts` | Xác định rõ bản demo người dùng chạy API mode với dữ liệu seed. Kiểm bundle và phản hồi trước khi giải. | Không có đáp án chuẩn hoặc bộ chấm trong client của bản trình diễn. |
| **P1.1** | `app/phu-huynh/giao-viec/page.tsx`, `giaoviec.module.css` | Đổi tiêu đề và CTA thành `Giao việc`. Giữ tên ở header, gấp xem trước, sửa tỷ lệ avatar. | ≤45 từ, ≤900px, tiêu đề một dòng, giao mẫu ≤2 chạm. |
| **P1.2** | `app/(child)/page.tsx`, `nha.module.css` | Rút gọn lời chào. Giảm độ nổi của công cụ phụ. Chọn một CTA chính theo trạng thái việc. Đổi lối trợ giúp thành `Tìm người lớn`. | ≤40 từ, một CTA nổi bật, bé phân biệt được tìm người lớn và gửi yêu cầu. |
| **P1.3** | `app/(child)/viec-hom-nay/page.tsx`, `components/visual/StepDots.tsx` | Thêm nhãn `Đã xác nhận` cạnh khiên, bỏ dãy chấm tổng việc nếu trùng thông tin. Dùng khiên cho nhóm đã duyệt. | Bé phân biệt được `1/5 việc` và `2/3 bước`. Hai vai dùng cùng icon xác nhận. |
| **P1.4** | `app/phu-huynh/page.tsx`, `phA.module.css`, `components/visual/ListGroup.tsx` | Đổi `+2` thành `Xem thêm 2`. Thu gọn việc ưu tiên lặp, hiện hoạt động cụ thể. | ≤65 từ, ≤1.000px, tổng và bộ lọc khớp, phần tử cuối cuộn ra hoàn toàn. |
| **P1.5** | `components/visual/ActivityChart.tsx`, `progress.module.css` | Cột chạm ≥44px, cuộn ngang khi cần, nhãn ≥14px, lưới phép tính tự chia theo số ô. | Hai phép tính phủ đều chiều rộng. Chạm chính xác từng ngày ở cả 7 và 30 ngày. |
| **P1.6** | `app/(child)/hoi-bai/page.tsx`, `hoi.module.css` | Chuyển focus có chủ đích tới tiêu đề hoặc phần tử tương tác phù hợp. Giữ focus bàn phím rõ ràng. | Không có khung xanh bao màn khi mở bằng cảm ứng. Điều hướng bàn phím không mất vị trí. |
| **P1.7** | `app/(child)/tien-bo/page.tsx`, `components/visual/GrowthPath.tsx` | Giảm khoảng cách dọc, làm rõ thứ tự ngày, kiểm tra phạm vi phép tính với PH. | ≤32 từ theo quy tắc thống nhất, ≤844px, thấy đủ hai liên kết cuối. |
| **P2.1** | `app/phu-huynh/ho-so/page.tsx`, `phA.module.css`, `giao-may/page.tsx` | Tách hàng quyền, căn lại hồ sơ, bỏ Thêm bé khỏi màn chọn thiết bị khi không cần. | Hàng quyền 60–64px, vùng chạm ≥44px, bố cục không xuống dòng bất thường. |
| **P2.2** | `app/(child)/chuan-bi-cap/page.tsx` | Đổi nhãn thành `Chỉ tập thử`, thống nhất cách trình bày checklist với đặc tả. | Bé nhận biết tập thử, không cập nhật việc thật, không tự xác nhận. |
| **P1.8** | `e2e/child_words.e2e.py`, `progress_ux.e2e.py`, `ux_it_chu_a.e2e.py`, `ux_it_chu_giao_viec.e2e.py`, `docs/23-chia-task.md` | Dùng chung bộ đếm, cùng seed 36 việc. Báo riêng chữ giao diện và tổng chữ nhìn thấy. Cập nhật số đo mới. | Đo đủ 10 màn tại 360, 390, 1280px. Kiểm vùng cuộn thật, CTA, focus và chữ 200%. |

---

## 6. Quyết định cuối cùng

| Mục đích | Quyết định |
|---|---|
| Demo nội bộ nhóm phát triển | ✅ Sẵn sàng |
| Demo có người hướng dẫn để lấy phản hồi UX | ✅ Có thể, sau khi xác minh API mode |
| Cho phụ huynh và trẻ tự trải nghiệm không hướng dẫn | 🟡 Chưa nên |
| Nghiệm thu UX cuối cùng, đóng B01 | 🔴 Chưa đạt |

**Không cần thiết kế lại toàn bộ.** Cần một vòng chỉnh sửa tập trung vào Giao việc, Nhà, phân biệt trạng thái, khả năng tiếp cận và chuẩn hóa nghiệm thu.

Sau đó nên dừng việc tự đánh giá qua ảnh, chuyển sang quan sát phụ huynh và trẻ 8–9, 10–12 tuổi thực hiện nhiệm vụ với quy trình đồng ý phù hợp. B01-2 vẫn yêu cầu bằng chứng quan sát thật.

**Đánh giá thẳng:** sản phẩm đã thoát khỏi tình trạng giao diện quá nhiều chữ. Điểm yếu hiện tại là người dùng vẫn phải suy nghĩ để hiểu một số biểu tượng và quyết định nên bấm đâu. Đó là vấn đề cần giải quyết trước khi chốt demo.
tokens used
43,510
# Đánh giá UX/UI cuối cùng — Vòng 18

**Kết luận: 6,8/10 — Đã cải thiện rõ rệt, nhưng chưa nên chốt giao diện để demo chính thức cho người dùng.**

Phản hồi trước đây *“quá nhiều chữ, thiếu trực quan, trải nghiệm rất tệ”* đã được giải quyết phần lớn ở khía cạnh giảm chữ và chiều dài trang. Tuy nhiên, giao diện vẫn còn ba vấn đề lớn:

- **Phía ba mẹ:** quá nhiều khung viền, một số thông tin lặp và biểu tượng trạng thái khó phân biệt.
- **Phía bé:** hình ảnh đã nhiều hơn nhưng chưa thực sự dẫn dắt hành động. Một số màn vẫn giống bảng quản lý công việc thu nhỏ.
- **Nghiệm thu:** cách đếm chữ giữa các nhóm phát triển chưa thống nhất, khiến một số kết quả đạt trong báo cáo chưa phản ánh đúng ảnh hiện tại.

Tôi đã đối chiếu 10 ảnh mới, đặc tả, các báo cáo triển khai, `docs/23-chia-task.md` và mã nguồn liên quan. Đây là đánh giá chỉ đọc, không sửa file, không chạy lại trình duyệt hoặc bộ kiểm thử.

---

## 1. Chấm từng màn hình

Quy ước: ✅ Đạt · 🟡 Một phần · 🔴 Chưa đạt.

Số chữ có dấu `≈` là ước tính từ ảnh mới, tính cả điều hướng và nội dung nhìn thấy. Chiều cao phía bé tham khảo thêm báo cáo dev vì ảnh full-page không phản ánh đầy đủ vùng cuộn nội bộ.

| Màn hình | Chữ / giới hạn | Cao / giới hạn px | CTA | Trực quan | Kết quả |
|---|---:|---:|:---:|:---:|---|
| PH – Hôm nay | ≈65 / 65 | 1.043 / 1.000 | ✅ | 🟡 | 🟡 6,5 |
| PH – Tiến bộ | ≈35 / 55 | 856 / 950 | ✅ | ✅ | ✅ 8 |
| PH – Giao việc | ≈57 / 45 | 844 / 900 | ✅ | 🟡 | 🔴 5 |
| PH – Gia đình | ≈41 / 45 | 844 / 900 | 🟡 | 🟡 | 🟡 6,5 |
| PH – Giao máy | ≈30 / 32 | 844 / 844 | ✅ | ✅ | ✅ 8 |
| Bé – Nhà | ≈39 / 40 | ≤844* / 844 | 🟡 | 🟡 | 🟡 6 |
| Bé – Hỏi bài | ≈20 / 24 | 844* / 844 | ✅ | ✅ | ✅ 8 |
| Bé – Việc | ≈48 / 50 | 780* / 1.050 | ✅ | 🟡 | 🟡 6,5 |
| Bé – Của tớ | ≈36 / 32** | 844* / 844 | ✅ | ✅ | 🟡 7 |
| Bé – Soạn cặp | ≈23 / 35 | ≤844* / 844 | ✅ | ✅ | ✅ 7,5 |

\* Số đo trong báo cáo dev, chưa đo lại trên phiên bản ảnh mới.  
\** Bao gồm hai liên kết cuối trang tồn tại trong mã nhưng bị khuất ở ảnh.

**Tổng cộng: 4 đạt, 5 một phần, 1 chưa đạt.** Không có màn nào cho thấy tình trạng dài quá 1,5 viewport như trước. Riêng Hôm nay vượt ngưỡng riêng nghiêm ngặt hơn của đặc tả.

### A. Năm màn ba mẹ

| Màn | Làm tốt | Lỗi còn nhìn thấy |
|---|---|---|
| **Hôm nay** | Ba số lớn, màu trạng thái, nút Giúp con nổi bật. Phép cộng 1+1+1+2=5 đúng. | Việc ưu tiên lặp nguyên tên ngay bên dưới. `+2` đứng riêng với viền đứt trông như nút thêm việc. Thanh dưới cắt ngang nội dung ảnh. “Có hoạt động mới” không cho biết hoạt động gì. Chấm bước quá nhỏ. |
| **Tiến bộ** | Biểu đồ thay thế danh sách dài rất hiệu quả. Phân biệt tự làm và có gợi ý bằng cả màu lẫn sọc. | Hai ô Cộng/Trừ nằm trong lưới ba cột, thừa một khoảng trắng bên phải. Nhãn trục, số dưới phép tính quá nhỏ. Cột biểu đồ khó chạm chính xác. |
| **Giao việc** | Mẫu có hình, chọn ngày nhanh, CTA nằm trên thanh điều hướng. | Tên bé xuất hiện **4 lần**. Tiêu đề xuống dòng. Xem trước vẫn mở thường trực dù đặc tả yêu cầu bỏ. Avatar trong xem trước bị bóp méo. Hàng mẫu gần đây bị cắt. `Giao cho [DEMO] Bé Mít` vượt ngân sách nhãn nút. |
| **Gia đình** | Ba quyền thấy ngay, không còn đoạn giải thích dài. | Tên và tuổi xuống dòng thiếu cân đối. Ba khung công tắc dính sát nhau. Ba icon ⓘ đứng rời, nhỏ. Thêm bé nổi bật hơn phần quản lý gia đình. |
| **Giao máy** | Hai hình minh họa giải thích tốt sự khác nhau giữa thiết bị chung và riêng. | Khoảng trống dưới quá lớn, `Thêm bé` lạc ngữ cảnh. Nút Tiếp tục bị vô hiệu hóa có độ tương phản thấp. |

### B. Năm màn bé

| Màn | Làm tốt | Lỗi còn nhìn thấy |
|---|---|---|
| **Nhà** | Lạc đủ lớn, có việc ưu tiên, công cụ học bằng hình. | Lời chào xuống dòng xấu. Vẫn có nhiều lựa chọn cạnh tranh. Thẻ Làm tiếp áp đảo Chụp bài. Icon trong bốn ô công cụ nhỏ so với diện tích ô. Bàn tay cần giúp nhỏ và khó hiểu. |
| **Hỏi bài** | Màn rõ nhất phía bé. Camera lớn, hai phương án phụ, rất ít chữ. | Khung xanh vuông bao toàn bộ vùng nội dung làm giao diện trông như đang được chọn hoặc lỗi focus. “Đề đâu nào?” hơi dư. Phần cuối còn nhiều khoảng trắng. |
| **Việc** | Lịch sử 23 việc đã gấp, việc đang làm nổi bật, tiến độ rõ. | `1/5` đầu màn và `2/3` bên dưới dễ gây nhầm. Thiếu nhãn xác nhận nhìn thấy. Bốn nhóm cuối đều dùng số và icon nhỏ. “Ba mẹ duyệt” dùng hình con dấu/sách, thiếu nhất quán với khiên phía PH. |
| **Của tớ** | Đường mầm cây phù hợp trẻ em, không gây áp lực điểm số. | Đường nối ngày vòng ngược khó đọc thứ tự. T5, T6, CN, T2 khá trừu tượng với trẻ nhỏ. Hai liên kết cuối bị khuất. Có phép Nhân trong khi PH chỉ thấy Cộng/Trừ, cần kiểm cùng phạm vi dữ liệu. |
| **Soạn cặp** | Phân biệt việc thật và tập thử, có hình cặp lớn, CTA rõ. | Hình Lạc và cặp vẫn đứng riêng như hai ảnh ghép. Khoảng trắng dưới lớn. `Không báo ba mẹ` màu vàng dễ giống cảnh báo hoặc khuyến khích giấu ba mẹ. Nên đổi thành `Chỉ tập thử`. |

**Nhận xét thẩm mỹ:** Màu sắc đã nhất quán, nhưng lượng khung bo tròn và viền vẫn quá nhiều. Giao diện sạch hơn đáng kể, song chưa tạo cảm giác một sản phẩm đồng hành có cá tính riêng.

---

## 2. Lỗi UX luồng và accessibility còn lại

| Mức | Phát hiện | Hậu quả |
|---|---|---|
| **P1** | Nhà dùng `Cần giúp` dẫn tới `/gioi-thieu#can-giup`, còn yêu cầu giúp trong việc có thể gửi tới ba mẹ. | Bé dễ tưởng mình đã gửi yêu cầu khi mới mở hướng dẫn. |
| **P1** | Bé – Việc dùng cùng kiểu chấm cho số việc được xác nhận và tiến độ bước. | Bé khó hiểu vì sao đã làm hai bước nhưng chỉ được tính một việc. |
| **P1** | `ActivityChart.tsx` và `progress.module.css` cho phép cột rộng tối thiểu 20px, chế độ 30 ngày phân bổ khoảng 24px/cột. | Không đạt ngưỡng chạm 44px của đặc tả PH. |
| **P1** | `hoi-bai/page.tsx:332–354` tự focus vùng nội dung có `tabIndex={-1}`. | Khung focus bao màn như ảnh, gây nhiễu thị giác. Cần giữ khả năng định hướng bằng bàn phím. |
| **P1** | `aria-label="Con cần người lớn"` khác nhãn nhìn thấy `Cần giúp` tại Nhà. | Người dùng điều khiển bằng giọng nói có thể gặp khó khi gọi tên nút. |
| **P2** | `progress.module.css:31` dùng `.75rem` cho nhãn trục. Các chấm trạng thái ở nhiều màn chỉ khoảng 12–16px. | Khó đọc trên điện thoại nhỏ, đặc biệt với phụ huynh thị lực yếu. |
| **P2** | Thanh dưới cắt nội dung trong ảnh Hôm nay và Của tớ. | Cần kiểm tra phần tử cuối có cuộn ra hoàn toàn và không bị che khi focus. Ảnh full-page chưa đủ để kết luận bị che vĩnh viễn. |

**Điểm cần ghi nhận:** biểu đồ đã có `aria-label` chi tiết, radio Giao máy là input thật, tiến độ xác nhận có mô tả cho trình đọc màn hình. Vấn đề còn lại chủ yếu nằm ở cách thể hiện trực quan và kích thước thao tác.

Chưa có đủ bằng chứng để xác nhận đạt accessibility toàn diện, chữ 200%, bàn phím điện thoại thật hoặc thử nghiệm với trẻ.

---

## 3. Kiểm tra bốn bất biến

| Bất biến | Kết quả | Căn cứ |
|---|---|---|
| Đáp án không lộ trong client | 🟡 **Có điều kiện** | `hoi-bai/useLesson.ts:69–75` dùng máy chủ để chấm ở API mode. Tuy nhiên, chế độ `NEXT_PUBLIC_LAC_MODE=demo` tải `lib/lesson-demo.ts` và bộ chấm tại client. |
| Bé tự báo ≠ ba mẹ xác nhận | ✅ **Đạt ở logic** | `server/tasks/service.ts:17–19,233` tách quyền hành động. `groups.ts` tách hai nhóm. UI vẫn cần làm rõ hơn. |
| Hai tài khoản độc lập | ✅ **Có cơ sở trong mã** | `server/auth/child-account.ts` có tài khoản, PIN và phiên riêng cho bé. `auth/guard.ts` xác thực phiên theo vai. Chưa chạy lại kiểm thử hai thiết bị. |
| Không điểm tổng/xếp hạng | ✅ **Đạt trong phạm vi kiểm tra** | Ghi nhận, ngày học và mầm cây là dữ liệu hoạt động. Không thấy điểm năng lực, bảng xếp hạng hay so sánh trẻ. |

**Lưu ý quan trọng:** dữ liệu demo seed và chế độ chấm bài offline demo là hai khái niệm khác nhau. Có thể demo bằng dữ liệu giả trên API mode để giữ bất biến đáp án. Không nên dùng bản chấm offline để chứng minh đáp án được bảo vệ phía máy chủ.

Phạm vi hồ sơ năng lực Toán B17 vẫn chưa được phê duyệt theo `docs/09-decisions-and-open-questions.md`.

---

## 4. `docs/23-chia-task.md` có khớp thực tế không?

**Khớp phần lớn về cấu trúc, chưa khớp hoàn toàn về chi tiết và bằng chứng nghiệm thu.**

| Mục | Chỗ lệch |
|---|---|
| **PH1–PH2** | Tài liệu ghi ô số cao 96px, ảnh khoảng 80px. Hôm nay được ghi 978px nhưng ảnh mới cao 1.043px. Hoạt động gần nhất vẫn hiện câu chung chung. |
| **PH3** | Tài liệu mô tả tiêu đề và nút `Giao việc`, thực tế lặp tên bé ở nhiều vị trí. Bảng vẫn ghi chưa đo dù đã có báo cáo Giao việc. Báo cáo đó chưa dùng đúng seed ảnh mới. |
| **PH4** | Ô phép tính quy định cao 72px, ảnh khoảng 93px. Lưới cố định ba cột gây khoảng trống. |
| **PH5** | Hàng quyền yêu cầu 60–64px, ảnh khoảng 56px và thiếu khoảng cách. Giao máy cơ bản khớp. |
| **BE01–BE04** | BE02 mô tả Chụp bài là nút chính nhưng bảng ưu tiên lại cho phép việc đang làm chiếm ưu thế. Cần thống nhất quy tắc theo trạng thái. |
| **BE05** | Bảng ngân sách vẫn ghi chưa đo, trong khi báo cáo Hỏi bài đã ghi 19 từ. |
| **BE06–BE07** | Thiếu nhãn xác nhận nhìn thấy bên cạnh `1/5`. Lối trợ giúp ở Nhà chưa phân biệt rõ với gửi yêu cầu thật. Soạn cặp tập thử triển khai nhiều ô cùng lúc, lệch đặc tả gốc chỉ hiện bước hiện tại. |
| **BE08–BE13** | Báo cáo dev ghi gợi ý có thể dài 10–13 từ, trong khi BE11 yêu cầu tối đa 8 từ mỗi lượt. Mười ảnh chưa đủ để nghiệm thu toàn bộ luồng học. |
| **BE14–BE17** | Mầm cây cơ bản đúng. Icon xác nhận hai vai chưa thống nhất theo BE16. Chưa thể nghiệm thu lời nhắn và nhánh giọng nói từ ảnh. |
| **BE18 và bảng kiểm PH** | Cách đếm chữ không đồng nhất. `child_words.e2e.py` tách nội dung người dùng, `progress_ux.e2e.py` đếm từ `textContent` của DOM sao chép, có nguy cơ dính chữ giữa các phần tử. |

Đặc biệt, **18 từ ở Của tớ và 21 từ ở PH Tiến bộ không nên được dùng làm số liệu nghiệm thu cuối** nếu chưa kiểm lại bằng cùng một thuật toán đếm nội dung thực sự nhìn thấy.

---

## 5. SỬA TIẾP — Theo thứ tự ưu tiên

Đường dẫn bên dưới tính từ `web/`, trừ tài liệu.

| Ưu tiên | File | Thay đổi cụ thể | Nghiệm thu |
|---|---|---|---|
| **P0.1** | `app/(child)/hoi-bai/useLesson.ts`, `lib/lesson-demo.ts` | Xác định rõ bản demo người dùng chạy API mode với dữ liệu seed. Kiểm bundle và phản hồi trước khi giải. | Không có đáp án chuẩn hoặc bộ chấm trong client của bản trình diễn. |
| **P1.1** | `app/phu-huynh/giao-viec/page.tsx`, `giaoviec.module.css` | Đổi tiêu đề và CTA thành `Giao việc`. Giữ tên ở header, gấp xem trước, sửa tỷ lệ avatar. | ≤45 từ, ≤900px, tiêu đề một dòng, giao mẫu ≤2 chạm. |
| **P1.2** | `app/(child)/page.tsx`, `nha.module.css` | Rút gọn lời chào. Giảm độ nổi của công cụ phụ. Chọn một CTA chính theo trạng thái việc. Đổi lối trợ giúp thành `Tìm người lớn`. | ≤40 từ, một CTA nổi bật, bé phân biệt được tìm người lớn và gửi yêu cầu. |
| **P1.3** | `app/(child)/viec-hom-nay/page.tsx`, `components/visual/StepDots.tsx` | Thêm nhãn `Đã xác nhận` cạnh khiên, bỏ dãy chấm tổng việc nếu trùng thông tin. Dùng khiên cho nhóm đã duyệt. | Bé phân biệt được `1/5 việc` và `2/3 bước`. Hai vai dùng cùng icon xác nhận. |
| **P1.4** | `app/phu-huynh/page.tsx`, `phA.module.css`, `components/visual/ListGroup.tsx` | Đổi `+2` thành `Xem thêm 2`. Thu gọn việc ưu tiên lặp, hiện hoạt động cụ thể. | ≤65 từ, ≤1.000px, tổng và bộ lọc khớp, phần tử cuối cuộn ra hoàn toàn. |
| **P1.5** | `components/visual/ActivityChart.tsx`, `progress.module.css` | Cột chạm ≥44px, cuộn ngang khi cần, nhãn ≥14px, lưới phép tính tự chia theo số ô. | Hai phép tính phủ đều chiều rộng. Chạm chính xác từng ngày ở cả 7 và 30 ngày. |
| **P1.6** | `app/(child)/hoi-bai/page.tsx`, `hoi.module.css` | Chuyển focus có chủ đích tới tiêu đề hoặc phần tử tương tác phù hợp. Giữ focus bàn phím rõ ràng. | Không có khung xanh bao màn khi mở bằng cảm ứng. Điều hướng bàn phím không mất vị trí. |
| **P1.7** | `app/(child)/tien-bo/page.tsx`, `components/visual/GrowthPath.tsx` | Giảm khoảng cách dọc, làm rõ thứ tự ngày, kiểm tra phạm vi phép tính với PH. | ≤32 từ theo quy tắc thống nhất, ≤844px, thấy đủ hai liên kết cuối. |
| **P2.1** | `app/phu-huynh/ho-so/page.tsx`, `phA.module.css`, `giao-may/page.tsx` | Tách hàng quyền, căn lại hồ sơ, bỏ Thêm bé khỏi màn chọn thiết bị khi không cần. | Hàng quyền 60–64px, vùng chạm ≥44px, bố cục không xuống dòng bất thường. |
| **P2.2** | `app/(child)/chuan-bi-cap/page.tsx` | Đổi nhãn thành `Chỉ tập thử`, thống nhất cách trình bày checklist với đặc tả. | Bé nhận biết tập thử, không cập nhật việc thật, không tự xác nhận. |
| **P1.8** | `e2e/child_words.e2e.py`, `progress_ux.e2e.py`, `ux_it_chu_a.e2e.py`, `ux_it_chu_giao_viec.e2e.py`, `docs/23-chia-task.md` | Dùng chung bộ đếm, cùng seed 36 việc. Báo riêng chữ giao diện và tổng chữ nhìn thấy. Cập nhật số đo mới. | Đo đủ 10 màn tại 360, 390, 1280px. Kiểm vùng cuộn thật, CTA, focus và chữ 200%. |

---

## 6. Quyết định cuối cùng

| Mục đích | Quyết định |
|---|---|
| Demo nội bộ nhóm phát triển | ✅ Sẵn sàng |
| Demo có người hướng dẫn để lấy phản hồi UX | ✅ Có thể, sau khi xác minh API mode |
| Cho phụ huynh và trẻ tự trải nghiệm không hướng dẫn | 🟡 Chưa nên |
| Nghiệm thu UX cuối cùng, đóng B01 | 🔴 Chưa đạt |

**Không cần thiết kế lại toàn bộ.** Cần một vòng chỉnh sửa tập trung vào Giao việc, Nhà, phân biệt trạng thái, khả năng tiếp cận và chuẩn hóa nghiệm thu.

Sau đó nên dừng việc tự đánh giá qua ảnh, chuyển sang quan sát phụ huynh và trẻ 8–9, 10–12 tuổi thực hiện nhiệm vụ với quy trình đồng ý phù hợp. B01-2 vẫn yêu cầu bằng chứng quan sát thật.

**Đánh giá thẳng:** sản phẩm đã thoát khỏi tình trạng giao diện quá nhiều chữ. Điểm yếu hiện tại là người dùng vẫn phải suy nghĩ để hiểu một số biểu tượng và quyết định nên bấm đâu. Đó là vấn đề cần giải quyết trước khi chốt demo.
63:      "id": "B01",
83:          "id": "B01-1",
87:          "id": "B01-2",
96:        "B01"
217:      "id": "B07",
221:        "B01"
235:          "id": "B07-1",
268:        "B07",
289:      "id": "B10",
294:        "B01"
311:          "id": "B10-1",
317:      "id": "B11",
321:        "B10"
334:          "id": "B11-1",
340:      "id": "B12",
345:        "B10"
358:          "id": "B12-1",
370:        "B10",
371:        "B12"
396:        "B10",
397:        "B11"
419:        "B07",
421:        "B10",
422:        "B11",
423:        "B12",
478:        "B01",
481:        "B10",
482:        "B12",

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command '[Console]::OutputEncoding = [Text.Encoding]::UTF8; python scripts/harness.py context --task B01; Get-Content -Encoding utf8 .harness/prompts/review.md,docs/reports/ux-vong20-ton-dong.md,web/e2e/_wordcount.py; Get-ChildItem docs/reports/ux-vong19* | Select-Object Name,Length' in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 241ms:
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
    "id": "B01",
    "title": "Phỏng vấn, prototype learning/việc mẫu, nhân vật",
    "depends_on": [
      "H00"
    ],
    "docs": [
      "docs/01-product-vision.md",
      "docs/02-prd-mvp.md",
      "docs/03-user-experience.md",
      "docs/14-companion-design.md",
      "docs/17-math-assessment.md",
      "docs/21-textbook-reference.md"
    ],
    "checks": [
      "math-prototype",
      "repository"
    ],
    "requires_application_check": false,
    "criteria": [
      {
        "id": "B01-1",
        "text": "Có prototype mobile cho trẻ chủ động hỏi bài Toán, checklist chuẩn bị cặp, phụ huynh giao việc/phản hồi và trạng thái nhân vật; xác định cohort, phạm vi bài Toán và bộ mẫu giả cho benchmark."
      },
      {
        "id": "B01-2",
        "text": "Có ghi nhận quan sát thử nghiệm thật theo quy trình đồng ý phù hợp, gồm điểm khó và mức trợ giúp; nếu chưa thử phải để task chưa hoàn thành, không bịa kết quả."
      }
    ]
  },
  "progress": {
    "status": "paused",
    "owner": "codex",
    "started_at": "2026-12-21T13:18:38.886994+00:00",
    "last_checkpoint": {
      "at": "2026-12-21T13:26:26.314432+00:00",
      "summary": "Phân công lại A/B/C ở docs 23, đồng bộ sổ tay và Excel riêng 88 phiếu. Đã kiểm đồ thị, số giờ, lọc, xuất CSV và Edge 360/1366. Verify đạt 6/6 lần chạy lại. Không đánh dấu hoàn tất việc triển khai.",
      "next": "B01f cho A, B01a/c/e cho B, B01b/d/g cho C. Chốt nhóm và mẫu, rà khả năng tiếp cận, hoàn thiện quy trình và quan sát thật trước nghiệm thu B01.",
      "blocked": null,
      "source_digest": "19a02d22aeccb007536e58e2146ee48355861c5f4feb264f2692deab462161b2"
    }
  }
}
# Review an increment

Read the task criteria, implementation diff, evidence and verification report. Review authorization boundaries, task state transitions, privacy, unsafe AI outputs, failure paths and regressions. Treat passing tests as evidence with limited coverage.

Return findings ordered by impact, with exact files, reproducible triggers and user-visible consequences. Identify missing tests only when they protect meaningful behavior. If nothing is found, say so and state what was and was not checked. Do not edit code unless the user asks for fixes.
# Vòng 20: xử lý tồn đọng sau vòng 19

Dữ liệu giả. Không đổi trạng thái phiếu.

## 1. BE11, gợi ý ≤ 8 từ mỗi lượt
- `web/server/learning/lesson-content.ts`: viết lại bốn mức gợi ý và lời giải của câu kiểm tra hiểu nhẹ. Mức 1–3 mỗi mức ≤ 8 từ; mức 4 tối đa 2 câu ngắn (phần tính, rồi “Vậy kết quả là …”). Đếm từ: cụm có chữ hoặc số, ký hiệu phép tính không tính.
- `web/lib/math.ts`: gợi ý chủ đề phép trừ rút từ 9 xuống 6 từ.
- Giữ nguyên: mức 1–3 không chứa kết quả (test M-10), đáp án và nội dung dạy chỉ ở máy chủ, máy chủ chấm, giới hạn dò.
- Thay đổi sư phạm nhỏ: ví dụ tương tự bỏ cụm “không phải đáp án của con” (quá dài), chỉ còn “Ví dụ: …”; mức 3 của bước “Tách b thành …” bỏ vế “Tính với … trước”.
- Test mới: `web/tests/server-ui-round19.test.ts` (mọi đề trong kho, cả hai kỹ năng, và câu kiểm tra hiểu nhẹ).
- Bộ chặn bundle (`server-ui-round16-lesson.test.ts`, `round16.e2e.py`, `ux_it_chu_hoi_bai.e2e.py`): giữ mọi chuỗi cũ, thêm các chuỗi mới (“Tính từng bước nhỏ”, “Gộp 3 và 2”, “Bớt 3 khỏi 7”, “Ví dụ: 2 bóng thêm 1”, “Dùng phép cộng”, “Đề cho số nào”). Không hạ kiểm tra.

## 2. data-user-text ở màn ba mẹ
Gắn cho tên bé, tên việc, tên đăng nhập ở `phu-huynh/page.tsx`, `giao-viec`, `viec/[id]`, `giao-may`, `layout.tsx` (ô chọn bé), `ChildAccountPanel`, `DeletionPanel`. Bộ đếm `web/e2e/_wordcount.py` sửa thêm: mục `<option>` đang chọn có thuộc tính này cũng được tính là chữ người dùng.
Chưa gắn: dòng nhật ký có tên việc ghép trong cùng một chuỗi (`phu-huynh/page.tsx` mục hoạt động, `viec/[id]` dòng sự kiện) vì lẫn với chữ giao diện trong một phần tử.

Bảng đếm chuẩn (giao diện + người dùng, độ cao px ở 360 / 390 / 1280):

| Màn | Từ | Cao |
|---|---|---|
| PH Hôm nay | 41 + 23 | 1085 / 1045 / 1000 |
| PH Tiến bộ | 35 + 0 | 857 / 857 / 812 |
| PH Giao việc | 37 + 6 | 783 / 844 / 800 |
| PH Gia đình | 41 + 0 | 836 / 844 / 800 |
| PH Giao máy | 26 + 0 | 780 / 844 / 800 |
| Bé Nhà | 30 + 8 | 780 / 844 / 800 |
| Bé Hỏi bài | 16 + 0 | 780 / 844 / 800 |
| Bé Việc | 32 + 17 | 782 / 844 / 806 |
| Bé Của tớ | 27 + 0 | 780 / 844 / 800 |
| Bé Soạn cặp | 20 + 0 | 780 / 844 / 800 |

PH Hôm nay vẫn cao 1.045 px ở 390 (mức bảng 1.000 px): chưa xử lý trong vòng này.

## 3. Tìm người lớn
Màn mới `web/app/(child)/gioi-thieu/nguoi-lon/page.tsx` (+ `nguoi-lon.module.css`): một hình bàn tay giơ, một dòng “Gọi ba mẹ hoặc thầy cô”, nút “Quay lại”. Không gửi yêu cầu. Hai lối “Tìm người lớn” ở Nhà và Của tớ trỏ tới đây. “Cần giúp” trong từng việc không đổi. Mục `#can-giup` ở `/gioi-thieu` còn nguyên.

## 4. Soạn cặp tập thử
Giữ lưới 5 ô hiện cùng lúc, không đổi code. Lý do: bé thấy đủ 5 món và tiến độ 0/5 ngay, ít bước hơn, khớp khung việc thật. Đặc tả BE07 ghi lại quyết định.

## Kiểm
- `npm test`: 368 đạt, 1 bỏ qua (bundle không có `.next/static`), 0 lỗi. `npm run typecheck` sạch.
- Build riêng ở thư mục `.next-r20` (thêm `distDir: process.env.LAC_DIST_DIR || ".next"` vào `web/next.config.mjs`, mặc định không đổi). KHÔNG đụng `.next`.
- e2e chạy tuần tự trên bản build riêng: `ux_it_chu_hoi_bai` 251/251, `round16` 21/21, đếm chữ chuẩn (bảng trên). Các e2e khác xem báo cáo của lượt giao việc.
"""
Bộ đếm chữ DUY NHẤT cho mọi ca nghiệm thu "ít chữ" (docs/23-chia-task.md, bảng kiểm; F3). Dùng chung, không tự chế cách đếm riêng.

Quy tắc đếm (chuẩn):
  1. Chỉ tính chữ NGƯỜI DÙNG THẤY: bỏ phần tử display:none, visibility:hidden, hidden, opacity:0, nội dung <details> đang gấp (checkVisibility),
     `.sr-only`/`.skip`/phần tử bị cắt <=1px, mọi nhánh aria-hidden="true", <script>/<style>/<svg>/<noscript>, thông báo định tuyến của Next.
     aria-label, title, placeholder KHÔNG được tính (người dùng không thấy). <option> chỉ tính mục đang chọn.
  2. Ranh giới phần tử: xuống dòng ảo ở đầu/cuối mọi phần tử không phải inline (block, flex/grid, inline-block, nút, mục flex-item) và <br>,
     nên "Cộng" + "12" ở hai ô cạnh nhau không bao giờ dính thành một chữ. Chữ trong cùng phần tử inline (ví dụ <b> giữa câu) vẫn liền nhau.
  3. Tách theo khoảng trắng; một "từ" phải có ít nhất một chữ cái hoặc chữ số (ký hiệu lẻ như "+", "›", "·" không tính).
     Số trong ô đếm ("12") là một từ. Thanh điều hướng được tính (là phần màn hình bé/ba mẹ thấy).
  4. Nội dung người dùng (phần tử có thuộc tính data-user-text: biệt danh, tên việc; và selector truyền thêm qua `user_selectors`,
     ví dụ đề bài `.question`) đếm riêng thành user_content_words, vì không do giao diện tạo ra.

Trả về {ui_words, user_content_words, total, text}; total = ui + user_content (hoặc = ui nếu exclude_user=True).
Chạy độc lập (từ web/, sau `npm run build`) để in bảng 10 màn x 3 kích thước với cùng seed demo 36 việc:
  PYTHONIOENCODING=utf-8 LAC_E2E_CHROME="C:/Program Files/Google/Chrome/Application/chrome.exe" python e2e/_wordcount.py
"""
import json, os, secrets, subprocess, sys, tempfile, time, urllib.request

WORDCOUNT_JS = """(userSelectors) => {
  const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'SVG', 'TEMPLATE', 'HEAD']);
  const userSel = ['[data-user-text]', ...(userSelectors || [])].join(',');
  const ui = [], user = [];
  const hiddenBox = (e, s) => {
    const r = e.getBoundingClientRect();
    return (s.position === 'absolute' || s.position === 'fixed') && r.width <= 1 && r.height <= 1 && s.overflow !== 'visible';
  };
  const emit = (bucket, t) => { bucket.push(t); };
  const walk = (n, inUser) => {
    if (n.nodeType === 3) { const t = n.textContent; if (t && t.trim()) emit(inUser ? user : ui, t); return; }
    if (n.nodeType !== 1) return;
    const e = n; const tag = e.tagName.toUpperCase();
    if (SKIP_TAGS.has(tag) || tag.startsWith('NEXT-') || tag === 'NEXTJS-PORTAL') return;
    if (e.hidden || e.getAttribute('aria-hidden') === 'true') return;
    if (e.classList.contains('sr-only') || e.classList.contains('skip')) return;
    if (tag === 'OPTION') { if (e.selected) emit(inUser || e.matches(userSel) ? user : ui, ' ' + e.textContent + ' '); return; }
    if (tag === 'SELECT') { for (const o of e.options) if (o.selected) emit(inUser || o.matches(userSel) ? user : ui, ' ' + o.textContent + ' '); return; }
    if (tag === 'TEXTAREA' || tag === 'INPUT') return;
    if (!e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) return;
    const s = getComputedStyle(e);
    if (hiddenBox(e, s)) return;
    const user2 = inUser || e.matches(userSel);
    const pd = e.parentElement ? getComputedStyle(e.parentElement).display : 'block';
    const sep = s.display !== 'inline' || tag === 'BR' || /flex|grid/.test(pd);
    if (sep) { ui.push('\\n'); user.push('\\n'); }
    for (const c of e.childNodes) walk(c, user2);
    if (sep) { ui.push('\\n'); user.push('\\n'); }
  };
  walk(document.body, false);
  return { ui: ui.join(''), user: user.join('') };
}"""


def _n(text):
    return len([w for w in text.split() if any(ch.isalnum() for ch in w)])


def count_words(page, exclude_user=False, user_selectors=()):
    r = page.evaluate(WORDCOUNT_JS, list(user_selectors))
    ui, user = _n(r["ui"]), _n(r["user"])
    return {"ui_words": ui, "user_content_words": user, "total": ui if exclude_user else ui + user,
            "text": " ".join(r["ui"].split())}


# --------------------------------------------------------------------------------------------------------------------
PORT = 3497
BASE = f"http://localhost:{PORT}"
HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.normpath(os.path.join(HERE, ".."))
SIZES = [(360, 780), (390, 844), (1280, 800)]
PARENT = [("PH Hôm nay", "/phu-huynh"), ("PH Tiến bộ", "/phu-huynh/tien-bo"), ("PH Giao việc", "/phu-huynh/giao-viec"),
          ("PH Gia đình", "/phu-huynh/ho-so"), ("PH Giao máy", "/phu-huynh/giao-may")]
CHILD = [("Bé Nhà", "/"), ("Bé Hỏi bài", "/hoi-bai"), ("Bé Việc", "/viec-hom-nay"), ("Bé Của tớ", "/tien-bo"), ("Bé Soạn cặp", "/chuan-bi-cap")]
HEIGHT_JS = "() => Math.max(document.documentElement.scrollHeight, ...Array.from(document.querySelectorAll('.main, main')).map((e) => e.scrollHeight))"


def start_server():
    db = os.path.join(tempfile.mkdtemp(prefix="lac-wc-"), "e2e.sqlite")
    env = dict(os.environ, LAC_DB=db, LAC_SESSION_SECRET=secrets.token_hex(32))
    env.pop("NODE_ENV", None)
    subprocess.run("node scripts/seed-demo.ts", shell=True, cwd=WEB, env=env, check=True, stdout=subprocess.DEVNULL)
    env["NODE_ENV"] = "production"
    p = subprocess.Popen(f"npx next start -p {PORT}", shell=True, cwd=WEB, env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(60):
        try:
            urllib.request.urlopen(BASE + "/api/health", timeout=2); return p
        except Exception:
            time.sleep(1)
    stop_server(p); raise SystemExit("Máy chủ không lên")


def stop_server(p):
    if p is None: return
    if os.name == "nt": subprocess.run(f"taskkill /PID {p.pid} /T /F", shell=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    else: p.terminate()


def parent_login(page):
    """Cổng PIN giao diện (cookie API chưa đủ nếu có màn khóa): đăng nhập bằng form nếu thấy ô mật khẩu."""
    page.goto(BASE + "/phu-huynh"); page.wait_for_load_state("networkidle"); page.wait_for_timeout(1200)
    if page.get_by_role("link", name="Nhập mã PIN").count():
        page.get_by_role("link", name="Nhập mã PIN").click(); page.wait_for_timeout(800)
    if page.locator("input[type=password]").count():
        page.locator("input").first.fill("demo-phuhuynh"); page.locator("input[type=password]").first.fill("246810")
        page.get_by_role("button", name="Đăng nhập").last.click(); page.wait_for_timeout(2500)


def main():
    from playwright.sync_api import sync_playwright
    srv = start_server()
    rows = []
    try:
        with sync_playwright() as pw:
            exe = os.environ.get("LAC_E2E_CHROME")
            b = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()
            cp = b.new_context(viewport={"width": 390, "height": 844}, locale="vi-VN")
            r = cp.request.fetch(BASE + "/api/auth/login", method="POST", data=json.dumps({"login": "demo-phuhuynh", "pin": "246810"}), headers={"content-type": "application/json"})
            assert r.status == 200, r.status
            cc = b.new_context(viewport={"width": 390, "height": 844}, locale="vi-VN")
            r = cc.request.fetch(BASE + "/api/auth/child-login", method="POST", data=json.dumps({"login": "demo-be", "pin": "1357"}), headers={"content-type": "application/json"})
            assert r.status in (200, 201), r.status
            for ctx, screens in ((cp, PARENT), (cc, CHILD)):
                page = ctx.new_page()
                if screens is PARENT: parent_login(page)
                for name, path in screens:
                    for (w, h) in SIZES:
                        page.set_viewport_size({"width": w, "height": h})
                        page.goto(BASE + path); page.wait_for_load_state("networkidle"); page.wait_for_timeout(1800)
                        # Hỏi bài: đề bài là nội dung người dùng
                        c = count_words(page, user_selectors=[".question"])
                        rows.append((name, w, c["ui_words"], c["user_content_words"], c["total"], page.evaluate(HEIGHT_JS)))
                        if os.environ.get("LAC_E2E_DEBUG"): print(name, w, c["text"])
                page.close()
            b.close()
    finally:
        stop_server(srv)
    print(f"{'Màn':<14}" + "".join(f"| {w:>4}px ui+user (cao) " for w, _ in SIZES))
    by = {}
    for name, w, ui, us, tot, hh in rows: by.setdefault(name, {})[w] = (ui, us, hh)
    for name, d in by.items():
        print(f"{name:<14}" + "".join(f"| {d[w][0]:>3} + {d[w][1]:<3} ({d[w][2]:>4}) " for w, _ in SIZES))


if __name__ == "__main__":
    main()

Name                 Length
----                 ------
ux-vong19-ba-me.md     3571
ux-vong19-be.md        6612
ux-vong19-dem-chu.md   2898



exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "[Console]::OutputEncoding = [Text.Encoding]::UTF8; Get-Content -Encoding utf8 docs/reports/ux-vong19-*.md; Get-Content -Encoding utf8 docs/reports/ux-vong20-ton-dong.md -Tail 6; rg -n 'PH1|BE0[157]|BE1[168]|1.000|844|≤ ?[0-9]+ từ|vòng 20' docs/23-chia-task.md" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 53ms:
# UX vòng 19 — Phía ba mẹ

Nguồn: `danh-gia-codex-ux-vong18.md` mục 1.A, 2, 5 (P1.1, P1.4, P2.1). Ảnh 390×844 mới: `docs/reports/ux-it-chu-sau2/` (ph-hom-nay, ph-gia-dinh, ph-giao-may, ph-giao-viec). Dữ liệu giả.

## Đã sửa
- **Giao việc**: tiêu đề "Giao việc" một dòng; tên bé chỉ còn ở đầu trang và nút "Giao cho <tên>" (tên dài cắt "…"); xem trước gấp sẵn, mở bằng 1 chạm, ảnh đúng tỷ lệ; việc gần đây còn 2 chip trên một hàng, không bị cắt; bớt viền (nền nhạt thay viền).
- **Hôm nay**: việc ưu tiên không lặp trong danh sách (tiêu đề nhóm "Việc khác", huy hiệu = số việc còn lại; đang lọc đúng nhóm của nó thì ẩn thẻ, danh sách hiện đủ); "+2" thành nút liên kết "Xem thêm N" (prop `moreLabel` của `ListGroup`; phía bé giữ "+N"); dòng hoạt động cụ thể ("An báo xong 20:15" / "Đã xác nhận 20:15"); chấm bước cỡ vừa (≥16px).
- **Gia đình**: ba quyền gom một thẻ, hàng 62px có đường ngăn; ⓘ 44×44; tên bé một dòng, tuổi nằm dưới; "Thêm bé" thành liên kết phụ. **Giao máy**: bỏ "Thêm bé"; nút Tiếp tục khóa có chữ/nền tương phản ≥4,5:1; thẻ chọn cao hơn bớt khoảng trống.
- Icon xác nhận ba mẹ vốn đã là khiên ở mọi chỗ phía ba mẹ; giữ nguyên.

## Số đo (build mới, dữ liệu demo)
| Màn | Từ / ngưỡng | Cao / ngưỡng |
|---|---|---|
| Hôm nay | 51 / 65 | 973 / 1.000 |
| Giao việc | 39 / 45 | 844 (360: 783) / 900 |
| Gia đình | 37 / 45 | 844 / 900 |
| Giao máy | 24 / 32 | 844 / 844 |

## Kiểm
`npm test` 367/367; `typecheck` sạch; `build` thành công. E2E đạt: ux_it_chu_a 36/36, ux_it_chu_giao_viec 55/55, parent_ux 152/152, round16 21/21, review_fe 66/66, a11y_keyboard 18/18, child-account 28/28, round2–10 và wiring đều đạt.
`child_words` 51/52: lỗi "Nhà: Lạc 128-144px [120]" thuộc phía bé (không phải phạm vi của tôi, chưa sửa).

## Sửa test (giữ ý nghĩa kiểm, đổi theo giao diện mới)
- parent_ux: xem trước phải bấm mở; kiểm tên bé ở đầu trang + nút giao thay vì trong xem trước; "5 mục" thành "4 mục" cộng thẻ ưu tiên; "+2" thành "Xem thêm 1" kèm kiểm không lặp việc ưu tiên và không viền đứt; regex hoạt động gần nhất theo mẫu "<tên> … giờ".
- round16: tiêu đề "Giao việc cho Bo/Ann" thành tiêu đề "Giao việc" cộng kiểm ô chọn con đúng.
- Thêm kiểm mới vào ux_it_chu_a (không lặp, Xem thêm, hoạt động cụ thể, chấm ≥16px, phần tử cuối không bị thanh dưới che, hàng quyền 60–64, ⓘ ≥44, tên một dòng, Thêm bé phụ, Giao máy không có Thêm bé, tương phản nút khóa) và ux_it_chu_giao_viec (tiêu đề một dòng, tên ≤2 lần, xem trước gấp/1 chạm/không méo, chip không bị cắt).

## Hạn chế
- Chỉ còn 2 việc gần đây (đổi từ 3) để vừa một hàng ở 360px.
- Ảnh full-page vẫn hiện thanh dưới đè lên cuối trang do chụp toàn trang; phép kiểm cuộn thật xác nhận phần tử cuối không bị che.
- Chưa thử trên thiết bị thật, chưa đo chữ 200% ngoài kiểm không tràn ngang.
- Bất biến giữ nguyên (quyền server, PIN/tab-identity, xóa nhiều bước, chống giao nhầm trẻ, bé tự báo khác xác nhận); không sửa phần bé, biểu đồ, StepDots.
# Vòng 19 — phía bé (sửa theo đánh giá Astra vòng 18)

Phạm vi: `web/app/(child)/**`, `web/components/ChildShell.tsx` (không đổi), `web/components/visual/StepDots.tsx`, `GrowthPath.tsx`. Dữ liệu giả (bộ demo, bé `demo-be`). Ảnh mới: `docs/reports/ux-it-chu-sau2/` (390×844).

## P0.1 — Chạy demo ở API mode (đáp án ở máy chủ)

- Không có file `.env*`. `web/next.config.mjs` đặt `NEXT_PUBLIC_LAC_MODE ?? "api"`, `lib/api-client.ts` (`appMode`) và `useLesson.ts` chỉ vào chế độ demo cục bộ khi cờ `=== "demo"` được đặt rõ.
- Kiểm bản dev đang chạy ở cổng 3000: `appMode` được biên dịch thành hằng `"api"` (nhánh demo bị loại), và không có chunk nào chứa `demoEngine` hay `lesson-demo`. Bản build `.next/static` cũng không chứa chúng. Không thêm đường lộ đáp án mới.
- **Cách chạy demo ở API mode:** `cd web && npm run seed:demo` (CSDL giả, bé `demo-be`/`1357`, ba mẹ `demo-phuhuynh`/`246810`), rồi `npm run dev` hoặc `npm run build && npm start`, **không** đặt `NEXT_PUBLIC_LAC_MODE`. Chỉ đặt `NEXT_PUBLIC_LAC_MODE=demo` khi cố ý chạy bản offline không máy chủ (khi đó việc chấm chạy ở trình duyệt, không dùng để chứng minh đáp án được bảo vệ).
- Chưa làm: không quét bundle bằng công cụ riêng ngoài việc đọc chunk dev và `grep` thư mục build.

## Đã sửa

| Mục | Thay đổi | File |
|---|---|---|
| P1.2 Nhà | Lời chào một dòng, tên dài cắt “…”. MỘT CTA chính theo trạng thái: có việc hôm nay thì thẻ việc (“Làm tiếp” khi đang làm, “Bắt đầu” khi chưa), không có thì “Chụp bài” nền đặc. Công cụ phụ nền nhẹ, hình 52 px trong ô dọc, gộp một lưới (3 + 2). “Cần giúp” thành “Tìm người lớn” (nhãn đọc = nhãn thấy), dẫn tới mục chỉ dẫn `#can-giup` (đổi tiêu đề thành “Tìm người lớn”), tách khỏi nút “Cần giúp” gửi yêu cầu thật trong từng việc | `(child)/page.tsx`, `nha.module.css`, `gioi-thieu/page.tsx` |
| P1.3 Việc | Đầu màn: chip khiên “Đã xác nhận” + `1/5 việc` (số việc). Bỏ dãy chấm tổng việc. Tiến độ bước là StepDots lớn kèm `2/3` (kiểu khác). Nhóm “Con đã báo” dùng đồng hồ, “Ba mẹ duyệt” dùng khiên (cùng bộ với phía ba mẹ) qua `TaskGroup` riêng, giữ cấu trúc DOM của ListGroup. `StepDots` thêm tham số `count` | `viec-hom-nay/page.tsx`, `TaskGroup.tsx` (mới), `viec.module.css`, `StepDots.tsx` |
| P1.6 Hỏi bài | Đổi bước thì focus chuyển tới tiêu đề (H1), bỏ `tabIndex` trên vùng bao cả màn; ô nhập đang giữ focus thì giữ nguyên. Khung focus chỉ hiện với bàn phím (`:focus-visible`). Bỏ câu “Đề đâu nào?” khi có quyền chụp ảnh (còn “Con gõ đề nhé.” khi không có) | `hoi-bai/page.tsx`, `hoi.module.css` |
| P1.7 Của tớ | Đường mầm một hàng 7 ô, trái sang phải (cũ → “Nay”), mỗi ô có thứ và số ngày; bố cục riêng `growth.module.css`. Lạc 96 px, giảm khoảng dọc (`cua-to.module.css`). Ô phép tính đếm trong đúng bảy ngày đang hiện, cùng quy tắc `ProgressSummary` phía ba mẹ (trước đây phía bé đếm mọi thời gian nên hiện thêm “Nhân”). Liên kết cuối “Tìm người lớn” | `tien-bo/page.tsx`, `GrowthPath.tsx`, `growth.module.css` (mới), `cua-to.module.css` (mới) |
| P2.2 Soạn cặp | Nhãn “Chỉ tập thử” (chip trung tính, không vàng); bỏ chip lặp ở màn đầu. Lạc và cặp trong MỘT khung nền, cặp chồng lên tay Lạc. Nút trợ giúp trong tập thử: “Tìm người lớn” | `chuan-bi-cap/page.tsx`, `cap.module.css` |
| Tài liệu | `docs/23-chia-task.md`: sơ đồ và bảng BE02, BE06, Soạn cặp, BE14 theo giao diện mới | `docs/23-chia-task.md` |

Bất biến giữ nguyên: đáp án ở máy chủ, “con báo” ≠ “ba mẹ xác nhận” (hai nhóm, đồng hồ và khiên), ChildGate/tab-identity, stale guard, không điểm tổng/xếp hạng/chuỗi ngày.

## e2e đã chỉnh (giữ ý nghĩa, không hạ ngưỡng)

- `child_ux`: nhãn tập thử `Không báo ba mẹ` thành `Chỉ tập thử` (cùng ý: lượt tập không báo ba mẹ).
- `child_words`: chip tập thử đổi tên tương ứng. Ngưỡng Nhà (Lạc 128–144, ≤40 từ, một nút nền đặc) giữ nguyên; tôi đặt lại Lạc 128 px để đạt.
- `progress_ux`: liên kết `Cần giúp` thành `Tìm người lớn` ở màn Của tớ; thêm kiểm: 7 ô nằm một hàng, x tăng dần; hai liên kết cuối không bị thanh dưới che; thêm biến `LAC_E2E_OUT` cho thư mục ảnh (mặc định như cũ).
- `ux_it_chu_hoi_bai`: thêm kiểm: đổi bước bằng chạm thì focus ở H1 và không có khung focus.

## Kết quả kiểm (chạy thật, tuần tự, sau khi các tiến trình e2e khác dừng)

| Kiểm | Kết quả |
|---|---|
| `npm test` | 367/367 đạt |
| `npm run typecheck` | không lỗi |
| `npm run build` | thành công |
| e2e `ux_it_chu_hoi_bai` | 251/251 |
| e2e `child_words` | 52/52 (Nhà 30 từ giao diện, 775 px; Việc 32 từ, 782 px; Soạn cặp 20 từ, 775 px) |
| e2e `child_ux` | 60/60 |
| e2e `a11y_keyboard` | 18/18 |
| e2e `progress_ux` | 36/36 |
| e2e `wiring` | 21/21 |
| e2e `review_fe` | 66/66 |
| e2e `round2` | 41/41 |

Không chạy: `child-account`, `round3`–`round16`, `ux_it_chu_a`, `ux_it_chu_giao_viec` (thuộc hoặc đang do phía khác chạy), và chưa thử trên máy thật hay với trẻ.

## Hạn chế còn lại

- “Tìm người lớn” vẫn dẫn tới trang chỉ dẫn `/gioi-thieu#can-giup`; chưa có màn riêng. Lạc không tự gọi ai (nói rõ ở trang đó).
- Trong hàng việc, tiến độ bước vẫn là số `2/3` (không có chấm) để giữ đủ chỗ cho tên việc; chỉ thẻ ưu tiên dùng StepDots.
- “Soạn cặp tập thử” vẫn hiện cả 5 ô cùng lúc (đặc tả gốc chỉ hiện bước hiện tại); chưa đổi vì e2e và thao tác chạm dựa vào lưới.
- Đường mầm chạm 44 px (không phải 48 px theo bản đặc tả cũ); nhãn ngày 14 px.
- Ảnh full-page không phản ánh vùng cuộn trong `main`; hai liên kết cuối của Của tớ nằm cách thanh dưới 200 px (đã kiểm bằng tọa độ).
# Vòng 19 · Đếm chữ chuẩn, biểu đồ Tiến bộ ba mẹ

Bộ đếm duy nhất: `web/e2e/_wordcount.py` (quy tắc ở docs/23, bảng kiểm). Chạy: `python e2e/_wordcount.py` sau `npm run build`. Dữ liệu: `npm run seed:demo` (36 việc), tài khoản giả. Số từ giống nhau ở 360, 390 và 1280.

## Bảng đếm chữ chuẩn (từ giao diện + nội dung người dùng · cao px; 360 / 390 / 1280)

| Màn | Từ UI + người dùng | Ngưỡng F3 | Cao 360 / 390 / 1280 | Kết quả |
|---|---|---:|---|---|
| PH Hôm nay | 47 + 17 | 65 | 1.085 / 1.045 / 1.000 | Từ đạt. **Cao vượt 1.000 px** ở 360 và 390 |
| PH Tiến bộ | 35 + 0 | 55 | 857 / 857 / 812 | Đạt |
| PH Giao việc | 43 + 0 | 45 | ≤ 780 / ≤ 844 / ≤ 800 | Đạt |
| PH Gia đình | 41 + 0 | 45 | 836 / ≤ 844 / ≤ 800 | Đạt |
| PH Giao máy | 26 + 0 | 32 | ≤ 780 / ≤ 844 / ≤ 800 | Đạt |
| Bé Nhà | 30 + 9 | 40 | ≤ 780 / 775 / ≤ 800 | Đạt |
| Bé Hỏi bài (bước chọn) | 16 + 0 | 24 | ≤ 780 / ≤ 844 / ≤ 800 | Đạt |
| Bé Việc | 32 + 17 | 50 | 782 / 782 / 806 | Đạt |
| Bé Của tớ | 27 + 0 | 32 | ≤ 780 / ≤ 844 / ≤ 844 | Đạt |
| Bé Soạn cặp | 20 + 0 | 35 | ≤ 780 / ≤ 844 / ≤ 800 | Đạt (29 khi tập thử) |

"≤ viewport" nghĩa là nội dung nằm gọn trong màn hình, không cuộn. Không hạ ngưỡng F3 nào. Số cũ 18 (Của tớ) và 21 (PH Tiến bộ) thay bằng 27 và 35 theo cách đếm chuẩn.

## Đã làm
- Biểu đồ: vùng chạm mỗi cột đo 44 × 216 px ở 7 và 30 ngày (30 ngày cuộn ngang trong khung, trang không tràn); nhãn trục, số dưới phép tính 14 px; lưới ô phép tính tự chia (2 ô phủ đều 174 + 174 px ở 390, không còn khoảng trắng).
- Bộ đếm chung thay cách đếm riêng trong `child_words`, `progress_ux`, `ux_it_chu_a`, `ux_it_chu_giao_viec`, `ux_it_chu_hoi_bai` (không đổi ngưỡng, hoi_bai tính đề bài và bàn phím số là nội dung người dùng như trước). `parent_ux` không có ca đếm chữ.
- Docs: xem `ux-it-chu-docs.md`. Ảnh: `docs/reports/ux-it-chu-sau2/` (ph-tien-bo 390, 1280, 30 ngày).

## Kết quả kiểm
`npm test` 367/367 · typecheck sạch · build ok · e2e: progress_ux 34/34, ux_it_chu_a 36/36, ux_it_chu_giao_viec 55/55, ux_it_chu_hoi_bai 249/249, child_words 51/52.

## Ghi nhận trung thực
- child_words FAIL "Nhà: Lạc 128-144px": ảnh Lạc đo 120 px (thay đổi bên màn bé, ngoài phạm vi). Không nới ngưỡng.
- PH Hôm nay cao 1.045 px (> 1.000 px). Màn không thuộc phạm vi này.
- Tên bé ở màn ba mẹ chưa có `data-user-text`, số từ UI ba mẹ hơi cao hơn thực tế.
- Khi chạy, một agent khác build lại `.next` giữa chừng làm bộ đếm gặp trang lỗi; đã đo lại sau khi build ổn định.
Giữ lưới 5 ô hiện cùng lúc, không đổi code. Lý do: bé thấy đủ 5 món và tiến độ 0/5 ngay, ít bước hơn, khớp khung việc thật. Đặc tả BE07 ghi lại quyết định.

## Kiểm
- `npm test`: 368 đạt, 1 bỏ qua (bundle không có `.next/static`), 0 lỗi. `npm run typecheck` sạch.
- Build riêng ở thư mục `.next-r20` (thêm `distDir: process.env.LAC_DIST_DIR || ".next"` vào `web/next.config.mjs`, mặc định không đổi). KHÔNG đụng `.next`.
- e2e chạy tuần tự trên bản build riêng: `ux_it_chu_hoi_bai` 251/251, `round16` 21/21, đếm chữ chuẩn (bảng trên). Các e2e khác xem báo cáo của lượt giao việc.
9:**Đang sửa khu của bé?** Mở [thứ tự code BE01–BE18](#ux-be) hoặc [bảng kiểm từng luồng](#be-kiem).
96:  - Giao diện — Theo [PH1](#ph1) và [PH5](#ph5), cho chọn thiết bị trước khi nhập tài khoản, tách quản lý quyền khỏi thao tác giao máy.
141:  - Giao diện — Ghép [BE05](#be-de) với [BE08–12](#be-toan), bảo toàn phiên bản đề và mức hỗ trợ.
223:  - Bản mẫu ba mẹ — Dựng [PH1–PH5](#ux-ba-me) bằng dữ liệu giả. Ưu tiên ba cảnh Hôm nay, gồm lần đầu mở, con cần giúp và con tự báo xong. Ghi rõ phần nào đang mô phỏng.
228:  - Quan sát trẻ — Dùng [BE18](#be-kiem) cho hai nhóm tuổi, ghi riêng phần cần người lớn nhắc.
307:  - Giao diện — Dựng [BE05](#be-de) gồm các nhánh mất quyền, sửa đề và ảnh nhiều câu.
465:  - Kiểm khu trẻ — Chạy [BE18](#be-kiem), tập trung ca 05–08 với AI tắt.
555:**Điểm xuất phát** — 390 × 844 px, một trẻ, ba việc giả. Bản cũ: Hôm nay 1.656 px, Tiến bộ 5.505 px, Gia đình 2.113 px. Dùng lại tình huống này để so trước và sau.
557:PH1–PH5 gắn với phiếu hiện có. Giữ người làm, người kiểm, phụ thuộc, trạng thái phiếu. Giờ ở bảng đầu tài liệu chưa tính lại. Phạm vi sản phẩm theo [09](../09-decisions-and-open-questions.md). Đặc tả gốc: `docs/reports/ux-it-chu-dac-ta.md`. Số đo thật: `docs/reports/ux-it-chu-ket-qua-dev-a.md`, `-b.md`, `-c.md`.
563:| Tiêu đề | ≤ 6 từ |
564:| Nút | ≤ 3 từ |
565:| Mô tả | ≤ 1 dòng, ≤ 10 từ. Không đoạn hướng dẫn quá 12 từ |
567:| Chiều cao mặc định | ≤ 1,5 màn hình (≈ 1.266 px ở 844). Chi tiết gấp, mở theo chạm |
569:| Trạng thái | Biểu tượng + màu + nhãn ≤ 3 từ, không dùng màu đơn lẻ |
573:**Ngân sách chữ và chiều cao (390 × 844, dữ liệu demo, tính cả thanh điều hướng)**
577:| PH Hôm nay | 65 | 1.000 px | 47 từ (+17 tên việc) · 1.045 px, **vượt 45 px**, còn trong 1,5 màn hình |
579:| PH Giao việc | 45 | 900 px | 43 từ · ≤ 844 px (báo cáo dev: 45 từ · 844 px) |
580:| PH Gia đình | 45 | 900 px | 41 từ · ≤ 844 px |
581:| PH Giao máy | 32 | 844 px | 26 từ · ≤ 844 px |
586:### PH1 · Khung chung và nhận diện — B01c, B05b
632:| 3 ô số | Cao ≥ 80 px (đo 80), số lớn, hình + nhãn ≤ 2 từ | Lọc danh sách. Số khớp danh sách |
645:**Nghiệm thu** — ≤ 65 từ, ≤ 1.000 px. Ba ô số và nút ưu tiên nằm trong 480 px đầu. Tổng ba nhóm + còn lại = tổng việc ngày. Chạm ô lọc ra đúng số việc.
675:**Nghiệm thu** — ≤ 45 từ, ≤ 900 px. Giao mẫu có sẵn trong ≤ 2 chạm. Nút giao nằm trên thanh dưới ở 390 × 844. Bàn phím mở không che ô nhập.
714:**Nghiệm thu** — ≤ 55 từ, ≤ 950 px. Biểu đồ và nút lịch sử trong màn đầu. Không xếp hạng, so sánh trẻ.
760:**Nghiệm thu** — Gia đình ≤ 45 từ, ≤ 900 px, ba quyền thấy ngay màn đầu. Giao máy ≤ 32 từ, ≤ 844 px, hai thẻ + nút trước khi cuộn, đổi lựa chọn được trước khi xác nhận.
765:Chạy 360 × 780, 390 × 844, 1280 × 800 với dữ liệu giả. Ghi kích thước, thao tác, kết quả, tên bài kiểm vào minh chứng phiếu.
769:| Ngân sách chữ | Từ hiển thị ≤ bảng trên. Nút ≤ 3 từ, tiêu đề ≤ 6 từ, mô tả ≤ 10 từ | Chỉ dùng bộ đếm chuẩn (bên dưới): `ux_it_chu_a`, `ux_it_chu_giao_viec`, `progress_ux`, `_wordcount.py` |
800:| StatusChip | Trạng thái 1 biểu tượng + ≤ 3 từ | `web/components/visual/StatusChip.tsx` |
806:| MascotSpeech | Lạc + 1 câu ≤ 8 từ | `web/components/visual/MascotSpeech.tsx` |
825:BE01–BE18 là các bước trong tài liệu này, không phải mã chạy harness. Giữ người kiểm, trạng thái và phụ thuộc của phiếu gốc. Không tính phần thiết kế lại là đã xong theo dấu tích cũ. Ước lượng lại công sau bản mẫu B01c.
829:| 1 | [BE01–04 · Khung và Nhà](#be-nha) | B01c, B05b | Mở Nhà, chuyển bốn mục, mở Hỏi bài ở hai nhóm tuổi |
830:| 2 | [BE05 · Hỏi bài](#be-de) | B10j, B10b, B10c | Gõ, chụp hoặc chọn ảnh, sửa đề, xác nhận |
834:| 6 | [BE18 · Kiểm tra](#be-kiem) | B01e, B07b, B15 | Chạy ca kiểm, lưu kết quả |
838:**Ngân sách chữ và chiều cao (390 × 844, dữ liệu demo 36 việc, tính cả thanh dưới)**
842:| Bé Nhà | 40 | 844 px | 30 từ (+9 nội dung người dùng) · 775 px |
843:| Bé Hỏi bài | 24 | 844 px | 16 từ (bước chọn cách hỏi) · ≤ 844 px. Các bước sau 13–43 từ (`ux_it_chu_hoi_bai`) |
845:| Bé Của tớ | 32 | 844 px | 27 từ · ≤ 844 px (số cũ 18 từ không còn dùng) |
846:| Bé Soạn cặp | 35 | 844 px | 20 từ (29 khi tập thử) · ≤ 844 px |
851:### BE01–04 · Khung chung, trang Nhà và Lạc
853:**BE01 · Bộ kiểu riêng cho bé.** `web/app/(child)/layout.tsx`, `web/components/ChildShell.tsx`, `web/app/globals.css`. Đặt biến dưới phần tử bao khu bé. Không đổi lớp dùng chung (`.btn`, `.card`, `.rail`) làm trang ba mẹ đổi theo.
909:**BE04 · Thoại ngắn theo tuổi.** Mỗi lượt ≤ 8 từ, một ý. 8–9 tuổi: ưu tiên chạm. 10–12 tuổi: thêm “Vì sao?” sau chạm. Thiếu tuổi thì dùng câu ngắn. Không lặp câu ở tiêu đề, lời Lạc và ghi chú. Không có câu chỉ dẫn lặp tên nút. Ví dụ: “Cam nhiều lên hay ít đi?”. Thông tin ai xem dữ liệu đặt đúng bước liên quan.
914:### BE05 · Hỏi bài, camera và xác nhận đề
941:**Nghiệm thu** — ≤ 24 từ ở bước chọn, ≤ 844 px, không cuộn để chọn nguồn. Không tự giải sau OCR. Không hiện đáp án trong hình, gợi ý đầu hay xem trước. Thử: camera cấp, từ chối, ảnh mờ, ảnh hai câu, sửa sau xác nhận, thu hồi quyền giữa lúc đọc. Không lưu ảnh hay đề vào báo cáo.
991:- Tập thử: lưới 5 ô đồ vật (danh sách, sách vở, hộp bút, xếp cặp, kiểm tra) hiện cùng lúc, chạm để đánh dấu hoặc bỏ. Giữ thiết kế này (chốt vòng 20): bé thấy ngay cả 5 món và còn bao nhiêu, ít bước hơn so với từng ô một, và khớp khung 0/5 của việc thật. Đủ 5 ô mới có “Xong lượt tập”. Chip trung tính (không vàng cảnh báo) “Chỉ tập thử” hiện suốt trong lượt tập. Không tạo việc, không báo ba mẹ. Mẫu và gợi ý cục bộ vẫn dùng khi mất mạng hoặc AI lỗi.
994:**Nghiệm thu** — Việc ≤ 50 từ khi gấp, ≤ 1.050 px kể cả 36 việc demo. Soạn cặp ≤ 35 từ, ≤ 844 px. Việc 22/12 đứng trước 20/12 và 23/12 khi hôm nay là 22/12. Không render 23 hàng lịch sử mặc định. Việc tự báo không dùng khiên xanh. Hoàn tất checklist không tự tạo xác nhận. Vào tập thử không đổi việc thật.
996:**BE07 · Tìm người lớn ở gần ≠ gửi yêu cầu.** Tác dụng nằm ngay trên nút bằng biểu tượng và nhãn.
1025:- Sai: thay lời Lạc tại chỗ, không nối đoạn dài. Ở 390 × 844 vẫn thấy câu hỏi và lựa chọn, không bị thanh dưới che. Đề dài: thu gọn, luôn có “Xem đề”.
1039:**BE11 · Phản hồi theo bước.** Một câu ≤ 8 từ mỗi lượt (vòng 20: gợi ý máy chủ đã rút gọn, `tests/server-ui-round19.test.ts` kiểm cả kho; mức 4 tối đa 2 câu, mỗi câu ≤ 8 từ; ký hiệu phép tính không tính là từ). Chọn trừ: “Cam tăng hay giảm?”, nổi nhóm được thêm. Chọn cộng nhưng tính sai: giữ phép cộng, gợi “Đếm thêm 4 từ 13.” Không đoán nguyên nhân từ một đáp số. Cho thử lại, ví dụ, cách làm hoặc nghỉ. Đổi đề thì xóa lựa chọn, hình, gợi ý, kết quả cũ.
1083:**Nghiệm thu** — ≤ 32 từ, ≤ 844 px kể cả vùng cuộn. Lịch sử một chạm. Tắt quyền hồ sơ thì không hiện mầm từ dữ liệu cũ. Tôn trọng giảm chuyển động.
1087:**BE16 · Đối chiếu hai vai.** Gia đình giả có hai trẻ, so với [PH2](#ph2) và [PH3](#ph3). Kiểm sau tải lại bằng đúng phiên mỗi vai. Dùng cùng biểu tượng, màu, nhãn ở hai phía: “Đã xác nhận” luôn là khiên xanh ngọc, “Con báo” luôn là đồng hồ.
1101:### BE18 · Bảng kiểm để bàn giao từng lượt
1103:**Chuẩn bị.** Dữ liệu tổng hợp: bé 9 tuổi, bé 11 tuổi, một gia đình khác để kiểm cách ly; một việc không bước, một việc có bước, một lời nhắn giả; demo 36 việc. Chạy 360 × 780, 390 × 844, 768 × 1024, 1280 × 800. Nếu chỉ giả lập kích thước trong trình duyệt, ghi “chưa thử máy thật”.
1113:| 07 · Gia đình | Lời nhắn, đọc, tự báo, xác nhận, mở lại | Khớp bảng BE16, không ghi trùng khi chạm nhanh |
1122:| Ngân sách chữ | Từ ≤ bảng ngân sách phía trên. Nút ≤ 3 từ, tiêu đề ≤ 6 từ, mô tả ≤ 10 từ | `child_words`, `child_ux`, `progress_ux`. Đếm từ nhìn thấy, gồm thanh dưới, bỏ aria-label và nội dung gấp |
1123:| Chiều cao | ≤ 1,5 màn hình và ≤ mức theo màn | `scrollHeight` của `.shell .main` (vùng cuộn thật), ở 360 × 780, 390 × 844, 1280 × 800 |
1131:- PH Hôm nay cao 1.045 px, vượt mức 1.000 px của bảng (còn trong 1,5 màn hình). Cần gọn thêm hoặc nới mức có lý do.
1132:- Đã xử lý vòng 20: `data-user-text` cho tên bé, tên việc, tên đăng nhập ở màn ba mẹ (PH Hôm nay: 41 từ giao diện + 23 từ người dùng; trước đó bị tính gộp). BE11 gợi ý ≤ 8 từ/lượt. “Tìm người lớn” có màn riêng. Ngân sách 46 từ ở bước gợi ý của `ux_it_chu_hoi_bai` có thể hạ ở vòng sau. Chi tiết: `docs/reports/ux-vong20-ton-dong.md`.

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command '[Console]::OutputEncoding = [Text.Encoding]::UTF8; Get-Content -Encoding utf8 docs/reports/ux-vong19-dem-chu.md; Get-Content -Encoding utf8 docs/reports/ux-vong20-ton-dong.md -Tail 5; $d=Get-Content -Encoding utf8 docs/23-chia-task.md; $d[577..584]; $d[843..848]; $d[996..1001]; rg -n '"'focus|tabIndex' 'web/app/(child)/hoi-bai/page.tsx'; rg -n 'người lớn|can-giup|gioi-thieu|Đã xác nhận|duyệt|Làm tiếp|data-user' 'web/app/(child)' -g 'page.tsx'; rg -n '44|14px|overflow|grid-template|onClick|aria-' web/components/visual/ActivityChart.tsx web/components/visual/progress.module.css" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 96ms:
# Vòng 19 · Đếm chữ chuẩn, biểu đồ Tiến bộ ba mẹ

Bộ đếm duy nhất: `web/e2e/_wordcount.py` (quy tắc ở docs/23, bảng kiểm). Chạy: `python e2e/_wordcount.py` sau `npm run build`. Dữ liệu: `npm run seed:demo` (36 việc), tài khoản giả. Số từ giống nhau ở 360, 390 và 1280.

## Bảng đếm chữ chuẩn (từ giao diện + nội dung người dùng · cao px; 360 / 390 / 1280)

| Màn | Từ UI + người dùng | Ngưỡng F3 | Cao 360 / 390 / 1280 | Kết quả |
|---|---|---:|---|---|
| PH Hôm nay | 47 + 17 | 65 | 1.085 / 1.045 / 1.000 | Từ đạt. **Cao vượt 1.000 px** ở 360 và 390 |
| PH Tiến bộ | 35 + 0 | 55 | 857 / 857 / 812 | Đạt |
| PH Giao việc | 43 + 0 | 45 | ≤ 780 / ≤ 844 / ≤ 800 | Đạt |
| PH Gia đình | 41 + 0 | 45 | 836 / ≤ 844 / ≤ 800 | Đạt |
| PH Giao máy | 26 + 0 | 32 | ≤ 780 / ≤ 844 / ≤ 800 | Đạt |
| Bé Nhà | 30 + 9 | 40 | ≤ 780 / 775 / ≤ 800 | Đạt |
| Bé Hỏi bài (bước chọn) | 16 + 0 | 24 | ≤ 780 / ≤ 844 / ≤ 800 | Đạt |
| Bé Việc | 32 + 17 | 50 | 782 / 782 / 806 | Đạt |
| Bé Của tớ | 27 + 0 | 32 | ≤ 780 / ≤ 844 / ≤ 844 | Đạt |
| Bé Soạn cặp | 20 + 0 | 35 | ≤ 780 / ≤ 844 / ≤ 800 | Đạt (29 khi tập thử) |

"≤ viewport" nghĩa là nội dung nằm gọn trong màn hình, không cuộn. Không hạ ngưỡng F3 nào. Số cũ 18 (Của tớ) và 21 (PH Tiến bộ) thay bằng 27 và 35 theo cách đếm chuẩn.

## Đã làm
- Biểu đồ: vùng chạm mỗi cột đo 44 × 216 px ở 7 và 30 ngày (30 ngày cuộn ngang trong khung, trang không tràn); nhãn trục, số dưới phép tính 14 px; lưới ô phép tính tự chia (2 ô phủ đều 174 + 174 px ở 390, không còn khoảng trắng).
- Bộ đếm chung thay cách đếm riêng trong `child_words`, `progress_ux`, `ux_it_chu_a`, `ux_it_chu_giao_viec`, `ux_it_chu_hoi_bai` (không đổi ngưỡng, hoi_bai tính đề bài và bàn phím số là nội dung người dùng như trước). `parent_ux` không có ca đếm chữ.
- Docs: xem `ux-it-chu-docs.md`. Ảnh: `docs/reports/ux-it-chu-sau2/` (ph-tien-bo 390, 1280, 30 ngày).

## Kết quả kiểm
`npm test` 367/367 · typecheck sạch · build ok · e2e: progress_ux 34/34, ux_it_chu_a 36/36, ux_it_chu_giao_viec 55/55, ux_it_chu_hoi_bai 249/249, child_words 51/52.

## Ghi nhận trung thực
- child_words FAIL "Nhà: Lạc 128-144px": ảnh Lạc đo 120 px (thay đổi bên màn bé, ngoài phạm vi). Không nới ngưỡng.
- PH Hôm nay cao 1.045 px (> 1.000 px). Màn không thuộc phạm vi này.
- Tên bé ở màn ba mẹ chưa có `data-user-text`, số từ UI ba mẹ hơi cao hơn thực tế.
- Khi chạy, một agent khác build lại `.next` giữa chừng làm bộ đếm gặp trang lỗi; đã đo lại sau khi build ổn định.

## Kiểm
- `npm test`: 368 đạt, 1 bỏ qua (bundle không có `.next/static`), 0 lỗi. `npm run typecheck` sạch.
- Build riêng ở thư mục `.next-r20` (thêm `distDir: process.env.LAC_DIST_DIR || ".next"` vào `web/next.config.mjs`, mặc định không đổi). KHÔNG đụng `.next`.
- e2e chạy tuần tự trên bản build riêng: `ux_it_chu_hoi_bai` 251/251, `round16` 21/21, đếm chữ chuẩn (bảng trên). Các e2e khác xem báo cáo của lượt giao việc.
| PH Tiến bộ | 55 | 950 px | 35 từ · 857 px |
| PH Giao việc | 45 | 900 px | 43 từ · ≤ 844 px (báo cáo dev: 45 từ · 844 px) |
| PH Gia đình | 45 | 900 px | 41 từ · ≤ 844 px |
| PH Giao máy | 32 | 844 px | 26 từ · ≤ 844 px |

Số đo chuẩn do bộ đếm `web/e2e/_wordcount.py`, cùng seed `npm run seed:demo` 36 việc, số từ giống nhau ở 360 / 390 / 1280. Tên bé trên màn ba mẹ chưa gắn `data-user-text` nên nằm trong số từ giao diện. Bảng đầy đủ: `docs/reports/ux-vong19-dem-chu.md`.

<a id="ph1"></a>
| Bé Việc | 50 | 1.050 px | 32 từ (+17 nội dung người dùng) · 782 px |
| Bé Của tớ | 32 | 844 px | 27 từ · ≤ 844 px (số cũ 18 từ không còn dùng) |
| Bé Soạn cặp | 35 | 844 px | 20 từ (29 khi tập thử) · ≤ 844 px |

Tên việc, biệt danh (`data-user-text`), đề bài và bàn phím số là nội dung người dùng, đếm riêng (`user_content_words`). Cách đếm chuẩn xem bảng kiểm ba mẹ.


| Hoàn cảnh | Nút | Kết quả |
|---|---|---|
| Chưa bắt đầu, tập thử, hướng dẫn tại máy | 🧑 “Tìm người lớn” | Mở màn nhỏ `/gioi-thieu/nguoi-lon`: một hình bàn tay giơ, một dòng “Gọi ba mẹ hoặc thầy cô”, nút “Quay lại”. Không gửi gì, không báo ba mẹ |
| Việc đang làm | ✋ “Báo ba mẹ” | Đang gửi → chỉ khi máy chủ nhận mới hiện “Đã báo”. Kèm lối tìm người lớn |
| Đã ghi nhận | Chip “Đang cần giúp” + “Đã được giúp” | Chỉ gỡ cờ khi lưu thành công. Không tự báo xong |
58:        <h1 className={css.grow} ref={h1} tabIndex={-1}>{title}</h1>
332:  // Đổi bước thì nút vừa bấm biến mất: đưa focus có chủ đích về TIÊU ĐỀ (không phải cả vùng nội dung) để người dùng bàn phím/trình đọc màn hình
333:  // không bị mất vị trí. Khung focus chỉ hiện với bàn phím (:focus-visible), không vẽ khung bao cả màn khi chạm/bấm chuột. Ô nhập đang giữ focus thì để yên.
340:    title.current?.focus({ preventScroll: true });
web/app/(child)\viec-hom-nay\[id]\page.tsx:33:  // Chỉ đặt true bởi thao tác của người dùng (Xong bước, Làm tiếp), không đặt khi tải trang.
web/app/(child)\viec-hom-nay\[id]\page.tsx:72:  // Nhãn nói đúng tác dụng: việc đang làm mới gửi được yêu cầu; chưa bắt đầu chỉ là tìm người lớn ở gần.
web/app/(child)\viec-hom-nay\[id]\page.tsx:117:            <IllustratedAction illustration="raised-hand" variant="soft" label="Tìm người lớn" aria-label="Tìm người lớn giúp" aria-expanded={adultNote} onClick={() => setAdultNote(!adultNote)} />
web/app/(child)\viec-hom-nay\[id]\page.tsx:119:          {adultNote && <p className="note" role="status">Hỏi người lớn gần con. Lạc chưa báo cho ba mẹ.</p>}
web/app/(child)\viec-hom-nay\[id]\page.tsx:130:            <p className="note" role="status">Cần ngay thì hỏi người lớn gần con.</p>
web/app/(child)\viec-hom-nay\[id]\page.tsx:137:              <button type="button" className="btn primary block" autoFocus={justPaused} onClick={() => { run({ type: "resume" }); setJustPaused(false); setGuideFocus(true); }}><Icon name="play" />Làm tiếp</button>
web/app/(child)\viec-hom-nay\page.tsx:68:                        <span className={css.bigTitle} data-user-text="">{t.title}</span>
web/app/(child)\viec-hom-nay\page.tsx:72:                      <span className={css.go}>{t.status === "in_progress" ? "Làm tiếp" : "Mở việc"}<Icon name="chevron" size={20} /></span>
web/app/(child)\viec-hom-nay\page.tsx:85:            <Group title="Ba mẹ duyệt" icon="shield" tone="confirmed" items={g.confirmed} link={link} chip={<StatusChip status="confirmed" iconOnly size="sm" />} />
web/app/(child)\page.tsx:33:        <h1>Chào <span data-user-text="">{child.nickname}</span>!</h1>
web/app/(child)\page.tsx:52:              <span className={css.taskTitle} data-user-text="">{top.title}</span>
web/app/(child)\page.tsx:60:            <span className={css.go}>{top.status === "in_progress" ? "Làm tiếp" : "Bắt đầu"}<Icon name="chevron" size={18} /></span>
web/app/(child)\page.tsx:94:        <Link href="/gioi-thieu" aria-label="Lạc là trợ lý AI, không phải người thật. Lạc là ai? Ba mẹ thấy gì?"><Icon name="info" size={22} />Lạc là AI</Link>
web/app/(child)\page.tsx:95:        <Link href="/gioi-thieu/nguoi-lon"><Icon name="hand" size={22} />Tìm người lớn</Link>
web/app/(child)\tien-bo\page.tsx:3:// Tắt quyền hồ sơ: không có mầm cây (không dùng dữ liệu cũ). Lối "Lạc là AI" và "Tìm người lớn" luôn có.
web/app/(child)\tien-bo\page.tsx:42:        <Link href="/gioi-thieu"><Icon name="shield" size={22} />Lạc là AI</Link>
web/app/(child)\tien-bo\page.tsx:43:        <Link href="/gioi-thieu/nguoi-lon"><Icon name="hand" size={22} />Tìm người lớn</Link>
web/app/(child)\hoi-bai\page.tsx:3:// Trình duyệt không giữ đáp án: đúng/sai, gợi ý, cách làm, câu nhỏ đều do máy chủ trả (useLesson).
web/app/(child)\hoi-bai\page.tsx:59:        {onHelp && <button type="button" className={css.iconBtn} aria-label="Gọi người lớn" onClick={onHelp}><Icon name="help" /></button>}
web/app/(child)\hoi-bai\page.tsx:87:  const [back, setBack] = useState<Step>("input"); // màn quay lại sau khi gọi người lớn
web/app/(child)\hoi-bai\page.tsx:278:  /** Trình duyệt không biết đáp án: gửi câu trả lời lên máy chủ, nhận "đúng/chưa đúng" và phần giải thích được phép hiện. */
web/app/(child)\hoi-bai\page.tsx:553:              <button type="button" className={css.quiet} onClick={askAdult}><Icon name="help" />Gọi người lớn</button>
web/app/(child)\hoi-bai\page.tsx:578:                <button type="button" className={css.alt} onClick={askAdult}><Icon name="help" />Gọi người lớn</button>
web/app/(child)\hoi-bai\page.tsx:646:          <Says size={96} after={<InfoButton title="Gọi người lớn"><p className={css.sheetP}>Lạc không tự nhắn cho ai. Nếu con đang làm bài, ba mẹ thấy con cần giúp khi mở app.</p></InfoButton>}>Con gọi người lớn ở gần nhé.</Says>
web/app/(child)\hoi-bai\page.tsx:648:          <button type="button" className={css.cta} data-cta="" onClick={() => setStep(back)}><Icon name="play" />Làm tiếp</button>
web/app/(child)\chuan-bi-cap\page.tsx:166:          {guide.needsHelp && <p className="note" role="status">Hỏi người lớn gần con. Lạc không gọi ai được.</p>}
web/app/(child)\chuan-bi-cap\page.tsx:172:            <IllustratedAction illustration="raised-hand" variant="soft" label={guide.needsHelp ? "Đã được giúp" : "Tìm người lớn"}
web/app/(child)\gioi-thieu\page.tsx:26:          <li>Mình có thể nhầm. Thấy lạ thì con hỏi người lớn nhé.</li>
web/app/(child)\gioi-thieu\page.tsx:41:      <section className="note" id="can-giup">
web/app/(child)\gioi-thieu\page.tsx:42:        <h2>Tìm người lớn</h2>
web/app/(child)\gioi-thieu\page.tsx:43:        <p>Con hãy tìm ngay một người lớn ở gần: ba mẹ, thầy cô hoặc người thân.</p>
web/app/(child)\gioi-thieu\nguoi-lon\page.tsx:1:// Bé – Tìm người lớn: màn nhỏ, một hình và một dòng. KHÔNG gửi yêu cầu nào (khác "Cần giúp" trong từng việc).
web/components/visual/ActivityChart.tsx:3: * ActivityChart: cột chồng số lượt luyện theo ngày (7 hoặc 30 ngày). Chạm cột để chọn ngày (onSelectDay); mỗi cột có vùng chạm >= 44px, 30 ngày cuộn ngang trong khung.
web/components/visual/ActivityChart.tsx:15:  return <span className={`${s.sw} ${cls}`} aria-hidden="true" />;
web/components/visual/ActivityChart.tsx:32:        <div className={s.yaxis} aria-hidden="true">
web/components/visual/ActivityChart.tsx:36:          <div className={s.cols} role="group" aria-label="Số lượt luyện theo ngày" style={{ ["--minw" as string]: `${chart.days.length * 44}px` }}>
web/components/visual/ActivityChart.tsx:37:            {ticks.map((t) => <span key={t} className={`${s.gridLine} ${t === 0 ? s.gridLine0 : ""}`} style={{ ["--p" as string]: (t / ymax) * 100 }} aria-hidden="true" />)}
web/components/visual/ActivityChart.tsx:41:                aria-pressed={selectedDay === d.day}
web/components/visual/ActivityChart.tsx:42:                aria-label={`${weekdayShort(d.day)} ${dateShort(d.day)}: ${d.total} lượt, ${d.independent} tự làm, ${d.supported} có gợi ý${d.unknown ? `, ${d.unknown} chưa rõ` : ""}`}
web/components/visual/ActivityChart.tsx:43:                onClick={() => onSelectDay(d.day)}
web/components/visual/ActivityChart.tsx:54:                <span className={s.xl} aria-hidden="true">{xLabel(d.day, i, chart.days.length, chart.range)}</span>
web/components/visual/progress.module.css:8:.seg { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; padding: 4px; border-radius: 999px; background: #edf1ee; }
web/components/visual/progress.module.css:9:.segBtn { min-height: 44px; border: 0; border-radius: 999px; background: transparent; color: var(--ink); font: inherit; font-weight: 700; cursor: pointer; }
web/components/visual/progress.module.css:10:.segBtn[aria-pressed="true"] { background: #fff; color: #0f766e; box-shadow: 0 1px 3px rgba(32, 52, 59, .2); }
web/components/visual/progress.module.css:12:.tiles { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
web/components/visual/progress.module.css:19:.scroll { flex: 1; min-width: 0; overflow-x: auto; position: relative; }
web/components/visual/progress.module.css:23:.col { position: relative; z-index: 1; flex: 1 1 0; min-width: 44px; min-height: 44px; display: flex; flex-direction: column; align-items: stretch; padding: 0; border: 0; border-radius: 8px; background: transparent; font: inherit; color: inherit; cursor: pointer; }
web/components/visual/progress.module.css:27:.stack { width: min(64%, 30px); min-width: 14px; display: flex; flex-direction: column-reverse; border-radius: 6px 6px 0 0; overflow: hidden; }
web/components/visual/progress.module.css:37:.sw { display: inline-block; width: 14px; height: 14px; border-radius: 4px; flex: none; }
web/components/visual/progress.module.css:40:.ops { display: grid; grid-template-columns: repeat(var(--n, 3), minmax(0, 1fr)); gap: 10px; }
web/components/visual/progress.module.css:41:.opBtn { min-height: 72px; min-width: 44px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0; padding: 6px 4px; border-radius: 16px; border: 2px solid var(--line); background: #fff; color: var(--ink); font: inherit; cursor: pointer; }
web/components/visual/progress.module.css:42:.opBtn[aria-pressed="true"] { border-color: #0f766e; background: #e5f3f0; }
web/components/visual/progress.module.css:48:.kid .opBtn[aria-pressed="true"] { border-color: #1c4f8b; background: #e6effa; }
web/components/visual/progress.module.css:59:.closeBtn { display: inline-grid; place-items: center; width: 44px; height: 44px; border: 0; border-radius: 50%; background: transparent; color: var(--muted); cursor: pointer; }
web/components/visual/progress.module.css:62:.fp { display: flex; flex-direction: column; gap: 6px; padding: 10px 0; border-top: 1px solid var(--line); overflow-wrap: anywhere; }
web/components/visual/progress.module.css:88:.pathSvg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
web/components/visual/progress.module.css:102:.glyph { display: inline-grid; place-items: center; min-width: 48px; height: 48px; padding: 0 10px; border-radius: 14px; background: #e6effa; color: #1c4f8b; font-size: 1.5rem; font-weight: 800; }
web/components/visual/progress.module.css:104:.foot a { display: inline-flex; align-items: center; gap: 6px; min-height: 44px; padding: 0 8px; color: #1c4f8b; font-weight: 700; text-decoration: none; }
web/components/visual/progress.module.css:107:.sessRow { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 56px; padding: 6px 14px; border-radius: 16px; background: #fff; border: 1px solid var(--line); }
web/components/visual/progress.module.css:108:.sessRow span:first-child { overflow-wrap: anywhere; }

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "[Console]::OutputEncoding = [Text.Encoding]::UTF8; rg -n 'người lớn|can-giup|Đã xác nhận|duyệt|Làm tiếp|data-user|Cần giúp|Báo ba mẹ|focus\\(' 'web/app/(child)' -g '*.tsx' | Select-Object -First 46; rg -n 'data-user|Giao cho|nickname|activity|hoạt động|eventLabel|moreLabel' web/app/phu-huynh/layout.tsx web/app/phu-huynh/page.tsx web/app/phu-huynh/giao-viec/page.tsx; Get-Content -Encoding utf8 web/e2e/_wordcount.py -First 32; Get-ChildItem -Force web -Filter '.next*'" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 155ms:
web/app/(child)\viec-hom-nay\[id]\page.tsx:33:  // Chỉ đặt true bởi thao tác của người dùng (Xong bước, Làm tiếp), không đặt khi tải trang.
web/app/(child)\viec-hom-nay\[id]\page.tsx:44:    if (guideFocus && reviewing) reviewTitle.current?.focus();
web/app/(child)\viec-hom-nay\[id]\page.tsx:72:  // Nhãn nói đúng tác dụng: việc đang làm mới gửi được yêu cầu; chưa bắt đầu chỉ là tìm người lớn ở gần.
web/app/(child)\viec-hom-nay\[id]\page.tsx:74:    <IllustratedAction illustration="raised-hand" variant="soft" disabled={busy} label={busy ? "Đang gửi" : task.needsHelp ? "Đã được giúp" : "Cần giúp"}
web/app/(child)\viec-hom-nay\[id]\page.tsx:75:      aria-label={busy ? "Đang gửi" : task.needsHelp ? "Con đã được giúp" : "Báo ba mẹ con cần giúp"}
web/app/(child)\viec-hom-nay\[id]\page.tsx:90:            <button ref={mailBtn} type="button" className="btn" aria-expanded={mailOpen} onClick={() => { if (mailOpen) mailBtn.current?.focus(); setMailOpen(!mailOpen); }}>{mailOpen ? "Đóng" : "Đọc lời nhắn"}</button>
web/app/(child)\viec-hom-nay\[id]\page.tsx:117:            <IllustratedAction illustration="raised-hand" variant="soft" label="Tìm người lớn" aria-label="Tìm người lớn giúp" aria-expanded={adultNote} onClick={() => setAdultNote(!adultNote)} />
web/app/(child)\viec-hom-nay\[id]\page.tsx:119:          {adultNote && <p className="note" role="status">Hỏi người lớn gần con. Lạc chưa báo cho ba mẹ.</p>}
web/app/(child)\viec-hom-nay\[id]\page.tsx:130:            <p className="note" role="status">Cần ngay thì hỏi người lớn gần con.</p>
web/app/(child)\viec-hom-nay\[id]\page.tsx:137:              <button type="button" className="btn primary block" autoFocus={justPaused} onClick={() => { run({ type: "resume" }); setJustPaused(false); setGuideFocus(true); }}><Icon name="play" />Làm tiếp</button>
web/app/(child)\page.tsx:33:        <h1>Chào <span data-user-text="">{child.nickname}</span>!</h1>
web/app/(child)\page.tsx:52:              <span className={css.taskTitle} data-user-text="">{top.title}</span>
web/app/(child)\page.tsx:60:            <span className={css.go}>{top.status === "in_progress" ? "Làm tiếp" : "Bắt đầu"}<Icon name="chevron" size={18} /></span>
web/app/(child)\page.tsx:95:        <Link href="/gioi-thieu/nguoi-lon"><Icon name="hand" size={22} />Tìm người lớn</Link>
web/app/(child)\viec-hom-nay\page.tsx:68:                        <span className={css.bigTitle} data-user-text="">{t.title}</span>
web/app/(child)\viec-hom-nay\page.tsx:72:                      <span className={css.go}>{t.status === "in_progress" ? "Làm tiếp" : "Mở việc"}<Icon name="chevron" size={20} /></span>
web/app/(child)\viec-hom-nay\page.tsx:85:            <Group title="Ba mẹ duyệt" icon="shield" tone="confirmed" items={g.confirmed} link={link} chip={<StatusChip status="confirmed" iconOnly size="sm" />} />
web/app/(child)\viec-hom-nay\StepGuide.tsx:28:    if (focusOnMount) title.current?.focus();
web/app/(child)\tien-bo\page.tsx:3:// Tắt quyền hồ sơ: không có mầm cây (không dùng dữ liệu cũ). Lối "Lạc là AI" và "Tìm người lớn" luôn có.
web/app/(child)\tien-bo\page.tsx:43:        <Link href="/gioi-thieu/nguoi-lon"><Icon name="hand" size={22} />Tìm người lớn</Link>
web/app/(child)\chuan-bi-cap\page.tsx:166:          {guide.needsHelp && <p className="note" role="status">Hỏi người lớn gần con. Lạc không gọi ai được.</p>}
web/app/(child)\chuan-bi-cap\page.tsx:172:            <IllustratedAction illustration="raised-hand" variant="soft" label={guide.needsHelp ? "Đã được giúp" : "Tìm người lớn"}
web/app/(child)\gioi-thieu\page.tsx:26:          <li>Mình có thể nhầm. Thấy lạ thì con hỏi người lớn nhé.</li>
web/app/(child)\gioi-thieu\page.tsx:41:      <section className="note" id="can-giup">
web/app/(child)\gioi-thieu\page.tsx:42:        <h2>Tìm người lớn</h2>
web/app/(child)\gioi-thieu\page.tsx:43:        <p>Con hãy tìm ngay một người lớn ở gần: ba mẹ, thầy cô hoặc người thân.</p>
web/app/(child)\hoi-bai\page.tsx:3:// Trình duyệt không giữ đáp án: đúng/sai, gợi ý, cách làm, câu nhỏ đều do máy chủ trả (useLesson).
web/app/(child)\hoi-bai\page.tsx:59:        {onHelp && <button type="button" className={css.iconBtn} aria-label="Gọi người lớn" onClick={onHelp}><Icon name="help" /></button>}
web/app/(child)\hoi-bai\page.tsx:87:  const [back, setBack] = useState<Step>("input"); // màn quay lại sau khi gọi người lớn
web/app/(child)\hoi-bai\page.tsx:278:  /** Trình duyệt không biết đáp án: gửi câu trả lời lên máy chủ, nhận "đúng/chưa đúng" và phần giải thích được phép hiện. */
web/app/(child)\hoi-bai\page.tsx:340:    title.current?.focus({ preventScroll: true });
web/app/(child)\hoi-bai\page.tsx:553:              <button type="button" className={css.quiet} onClick={askAdult}><Icon name="help" />Gọi người lớn</button>
web/app/(child)\hoi-bai\page.tsx:578:                <button type="button" className={css.alt} onClick={askAdult}><Icon name="help" />Gọi người lớn</button>
web/app/(child)\hoi-bai\page.tsx:646:          <Says size={96} after={<InfoButton title="Gọi người lớn"><p className={css.sheetP}>Lạc không tự nhắn cho ai. Nếu con đang làm bài, ba mẹ thấy con cần giúp khi mở app.</p></InfoButton>}>Con gọi người lớn ở gần nhé.</Says>
web/app/(child)\hoi-bai\page.tsx:648:          <button type="button" className={css.cta} data-cta="" onClick={() => setStep(back)}><Icon name="play" />Làm tiếp</button>
web/app/(child)\gioi-thieu\nguoi-lon\page.tsx:1:// Bé – Tìm người lớn: màn nhỏ, một hình và một dòng. KHÔNG gửi yêu cầu nào (khác "Cần giúp" trong từng việc).
web/app/phu-huynh/page.tsx:67:  const name = child.nickname;
web/app/phu-huynh/page.tsx:145:          <h2 className={a.heroTitle} data-user-text="">{first.title}</h2>
web/app/phu-huynh/page.tsx:198:              <ListGroup key={`${day}-${filter ?? "all"}`} title={heading} items={listItems} keyOf={(t) => t.id} initialLimit={3} step={5} moreLabel={(n) => `Xem thêm ${n}`} renderItem={(t) => row(t, false)} />
web/app/phu-huynh/page.tsx:201:              <ListGroup key={`carried-${day}`} title="Ngày khác" items={carried} keyOf={(t) => t.id} initialLimit={3} step={5} defaultOpen={false} moreLabel={(n) => `Xem thêm ${n}`} renderItem={(t) => row(t, true)} />
web/app/phu-huynh/page.tsx:209:          <button type="button" className={a.activity} aria-haspopup="dialog" onClick={() => setLogOpen(true)}>
web/app/phu-huynh/page.tsx:222:          ? <EmptyState illustration="clock" title="Chưa có hoạt động" />
web/app/phu-huynh/layout.tsx:85:  const kidName = child.nickname;
web/app/phu-huynh/layout.tsx:112:                {kids.map((k) => <option key={k.id} value={k.id} data-user-text="">{k.nickname}</option>)}
web/app/phu-huynh/giao-viec/page.tsx:53:  const name = child.nickname;
web/app/phu-huynh/giao-viec/page.tsx:121:          <p className={s.doneMeta}><img src={illustrationSrc(kindIllustration(done.kind))} alt="" aria-hidden="true" /><span data-user-text="">{done.title}</span></p>
web/app/phu-huynh/giao-viec/page.tsx:159:                  <span data-user-text="">{clampWords(t.title, 3)}</span>
web/app/phu-huynh/giao-viec/page.tsx:234:          <button type="submit" className={`btn primary ${s.cta}`} disabled={busy}>{busy ? "Đang gửi" : <>{"Giao cho "}<span className={s.ctaName}>{name}</span></>}</button>
"""
Bộ đếm chữ DUY NHẤT cho mọi ca nghiệm thu "ít chữ" (docs/23-chia-task.md, bảng kiểm; F3). Dùng chung, không tự chế cách đếm riêng.

Quy tắc đếm (chuẩn):
  1. Chỉ tính chữ NGƯỜI DÙNG THẤY: bỏ phần tử display:none, visibility:hidden, hidden, opacity:0, nội dung <details> đang gấp (checkVisibility),
     `.sr-only`/`.skip`/phần tử bị cắt <=1px, mọi nhánh aria-hidden="true", <script>/<style>/<svg>/<noscript>, thông báo định tuyến của Next.
     aria-label, title, placeholder KHÔNG được tính (người dùng không thấy). <option> chỉ tính mục đang chọn.
  2. Ranh giới phần tử: xuống dòng ảo ở đầu/cuối mọi phần tử không phải inline (block, flex/grid, inline-block, nút, mục flex-item) và <br>,
     nên "Cộng" + "12" ở hai ô cạnh nhau không bao giờ dính thành một chữ. Chữ trong cùng phần tử inline (ví dụ <b> giữa câu) vẫn liền nhau.
  3. Tách theo khoảng trắng; một "từ" phải có ít nhất một chữ cái hoặc chữ số (ký hiệu lẻ như "+", "›", "·" không tính).
     Số trong ô đếm ("12") là một từ. Thanh điều hướng được tính (là phần màn hình bé/ba mẹ thấy).
  4. Nội dung người dùng (phần tử có thuộc tính data-user-text: biệt danh, tên việc; và selector truyền thêm qua `user_selectors`,
     ví dụ đề bài `.question`) đếm riêng thành user_content_words, vì không do giao diện tạo ra.

Trả về {ui_words, user_content_words, total, text}; total = ui + user_content (hoặc = ui nếu exclude_user=True).
Chạy độc lập (từ web/, sau `npm run build`) để in bảng 10 màn x 3 kích thước với cùng seed demo 36 việc:
  PYTHONIOENCODING=utf-8 LAC_E2E_CHROME="C:/Program Files/Google/Chrome/Application/chrome.exe" python e2e/_wordcount.py
"""
import json, os, secrets, subprocess, sys, tempfile, time, urllib.request

WORDCOUNT_JS = """(userSelectors) => {
  const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'SVG', 'TEMPLATE', 'HEAD']);
  const userSel = ['[data-user-text]', ...(userSelectors || [])].join(',');
  const ui = [], user = [];
  const hiddenBox = (e, s) => {
    const r = e.getBoundingClientRect();
    return (s.position === 'absolute' || s.position === 'fixed') && r.width <= 1 && r.height <= 1 && s.overflow !== 'visible';
  };
  const emit = (bucket, t) => { bucket.push(t); };
  const walk = (n, inUser) => {
    if (n.nodeType === 3) { const t = n.textContent; if (t && t.trim()) emit(inUser ? user : ui, t); return; }
    if (n.nodeType !== 1) return;


    Directory: C:\Users\Admin\Downloads\3 chang linh ngu lam\web


Mode                 LastWriteTime         Length Name                                                                 
----                 -------------         ------ ----                                                                 
d-----        12/23/2026   1:52 AM                .next                                                                



exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "[Console]::OutputEncoding = [Text.Encoding]::UTF8; rg -l 'demoEngine|lesson-demo|Tính từng bước nhỏ|Gộp 3 và 2|Bớt 3 khỏi 7|Ví dụ: 2 bóng thêm 1|Dùng phép cộng|Đề cho số nào' web/.next/static -g '*.js' --no-ignore; (Get-ChildItem web/.next/static -Recurse -Filter *.js).Count; rg -n 'demo|answer|check' 'web/app/(child)/hoi-bai/useLesson.ts' web/next.config.mjs; rg -n 'kidName|nickname|latest|activity|logLabel|data-user' web/app/phu-huynh/layout.tsx web/app/phu-huynh/page.tsx web/app/phu-huynh/ho-so/page.tsx; Get-Content -Encoding utf8 'web/app/(child)/viec-hom-nay/groups.ts'; rg -n 'aria-hidden|day|label' web/components/visual/GrowthPath.tsx; rg -n 'confirm|report|child-login|requireParent' web/server -g '*.ts' | Select-Object -First 22" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 exited 1 in 181ms:
rg: web/.next/static: IO error for operation on web/.next/static: The system cannot find the file specified. (os error 2)
0
web/next.config.mjs:1:// Cờ chế độ được chốt lúc build (mặc định "api") để mã chỉ dành cho bản demo (chấm tại chỗ, có đáp án) bị loại khỏi bundle chế độ máy chủ.
web/app/(child)/hoi-bai/useLesson.ts:3:// Chấm, gợi ý và cách làm do MÁY CHỦ trả (api.lesson); trình duyệt không giữ đáp án. Chế độ demo (không có máy chủ) nạp bản chấm giả riêng.
web/app/(child)/hoi-bai/useLesson.ts:55:  function post(type: "hint" | "attempt" | "solution_viewed" | "stopped", detail: string, after?: (seq: number) => Promise<void>, graded?: { answer: string; step_key: "plan" | "calc" }) {
web/app/(child)/hoi-bai/useLesson.ts:68:  /** Gọi máy chủ (hoặc bản demo) cho một hành động của bài. Lỗi được ném lên để trang báo bằng lời dễ hiểu. */
web/app/(child)/hoi-bai/useLesson.ts:69:  async function act<T>(item: PublicItem, a: { action: "facts" | "check" | "hint" | "quiz"; step?: "plan" | "calc"; answer?: string; level?: number }, demo: (e: typeof import("@/lib/lesson-demo").demoEngine) => T): Promise<T> {
web/app/(child)/hoi-bai/useLesson.ts:75:    if (process.env.NEXT_PUBLIC_LAC_MODE === "demo") return demo((await import("@/lib/lesson-demo")).demoEngine);
web/app/(child)/hoi-bai/useLesson.ts:87:    check: (item: PublicItem, step: "plan" | "calc", answer: string) => act<LessonCheck>(item, { action: "check", step, answer }, (e) => e.check(item.id, step, answer)),
web/app/(child)/hoi-bai/useLesson.ts:102:    quiz: (item: PublicItem, answer: string) => act<{ correct: boolean; why: string }>(item, { action: "quiz", answer }, (e) => e.quiz(item.id, answer)),
web/app/(child)/hoi-bai/useLesson.ts:105:    attempt(item: PublicItem, skill: Skill, correct: boolean, level: number, answer?: string) {
web/app/(child)/hoi-bai/useLesson.ts:113:          sessionId: s.id, problemKey: p.key, problemVersion: p.version, source: p.source, item, skill, correct, level, answer,
web/app/(child)/hoi-bai/useLesson.ts:116:      }, answer !== undefined && answer.length > 0 && answer.length <= 40 ? { answer, step_key: skill === 0 ? "plan" : "calc" } : undefined); // R3-04: đáp án gắn vào chính sự kiện attempt lúc tạo
web/app/phu-huynh/ho-so/page.tsx:27:  const name = child.nickname;
web/app/phu-huynh/ho-so/page.tsx:38:          <p className={a.kidText}><strong className={a.kidName2}>{name}</strong>{age ? <span className={a.age}>{age} tuổi</span> : null}</p>
web/app/phu-huynh/ho-so/page.tsx:76:      const nickname = form.nickname.trim();
web/app/phu-huynh/ho-so/page.tsx:77:      if (!nickname) return setError("Cần nhập biệt danh.");
web/app/phu-huynh/ho-so/page.tsx:79:      onSave({ ...form, nickname, preference: form.preference.trim() });
web/app/phu-huynh/ho-so/page.tsx:83:        <input className="input" maxLength={20} value={form.nickname} onChange={(e) => setForm({ ...form, nickname: e.target.value })} />
web/app/phu-huynh/layout.tsx:85:  const kidName = child.nickname;
web/app/phu-huynh/layout.tsx:112:                {kids.map((k) => <option key={k.id} value={k.id} data-user-text="">{k.nickname}</option>)}
web/app/phu-huynh/layout.tsx:116:          ) : <strong className={a.kidName}>{kidName}</strong>}
web/app/phu-huynh/page.tsx:35:  const latest = useRef(new Latest());
web/app/phu-huynh/page.tsx:38:    const token = latest.current.next();
web/app/phu-huynh/page.tsx:40:    const mine = () => latest.current.isCurrent(token);
web/app/phu-huynh/page.tsx:43:  useEffect(() => { latest.current.bump(); setData(null); setError(""); }, [activeChildId, day]);
web/app/phu-huynh/page.tsx:67:  const name = child.nickname;
web/app/phu-huynh/page.tsx:123:  const latest = demo ? tasks.flatMap((t) => t.events.filter((e) => e.actor === "child" || e.type === "confirm")).sort((x, y) => y.at.localeCompare(x.at))[0]
web/app/phu-huynh/page.tsx:125:  const latestText = latest
web/app/phu-huynh/page.tsx:126:    ? (latest.type === "confirm" || latest.type === "parent_confirm" ? `Đã xác nhận ${formatClock(latest.at)}` : VERB[latest.type] ? `${name} ${VERB[latest.type]} ${formatClock(latest.at)}` : `${name} · ${formatClock(latest.at)}`)
web/app/phu-huynh/page.tsx:145:          <h2 className={a.heroTitle} data-user-text="">{first.title}</h2>
web/app/phu-huynh/page.tsx:209:          <button type="button" className={a.activity} aria-haspopup="dialog" onClick={() => setLogOpen(true)}>
web/app/phu-huynh/page.tsx:211:            <span className="grow">{latestText || "Hoạt động"}</span>
import type { Task } from "@/lib/tasks";

/** Mỗi việc hợp lệ (không nháp/hủy) thuộc ĐÚNG một nhóm. Việc con tự báo ≠ ba mẹ xác nhận: hai nhóm riêng. */
export type GroupKey = "today" | "earlier" | "reported" | "confirmed" | "upcoming";
export const GROUP_ORDER: GroupKey[] = ["today", "earlier", "reported", "confirmed", "upcoming"];

const isOpen = (t: Task) => t.status === "assigned" || t.status === "in_progress";

export function groupOf(t: Task, now: string): GroupKey | null {
  if (t.status === "draft" || t.status === "cancelled") return null;
  if (t.status === "child_reported_done") return "reported";
  if (t.status === "parent_confirmed") return "confirmed";
  if (!isOpen(t)) return null;
  return t.dueDate === now ? "today" : t.dueDate < now ? "earlier" : "upcoming";
}

const rank = (t: Task) => (t.status === "in_progress" ? (t.paused ? 1 : 0) : 2);
/** Việc hôm nay: đang làm, tạm nghỉ, rồi mới giao. Các nhóm khác: ngày mới nhất trước (sắp tới: ngày gần nhất trước). */
export function groupTasks(tasks: Task[], now: string): Record<GroupKey, Task[]> {
  const out: Record<GroupKey, Task[]> = { today: [], earlier: [], reported: [], confirmed: [], upcoming: [] };
  for (const t of tasks) { const k = groupOf(t, now); if (k) out[k].push(t); }
  out.today.sort((a, b) => rank(a) - rank(b));
  for (const k of ["earlier", "reported", "confirmed"] as const) out[k].sort((a, b) => b.dueDate.localeCompare(a.dueDate));
  out.upcoming.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  return out;
}

export const shortDate = (d: string) => d.split("-").reverse().slice(0, 2).join("/");

/** Nhãn ngày cho hàng ngoài nhóm hôm nay. Cùng tên cùng ngày: thêm giờ tạo (nếu có) hoặc số thứ tự để phân biệt. */
export function dateLabels(items: Task[]): string[] {
  const seen = new Map<string, number>();
  const total = new Map<string, number>();
  for (const t of items) total.set(t.title + "|" + t.dueDate, (total.get(t.title + "|" + t.dueDate) ?? 0) + 1);
  return items.map((t) => {
    const key = t.title + "|" + t.dueDate;
    const base = shortDate(t.dueDate);
    if ((total.get(key) ?? 0) < 2) return base;
    const n = (seen.get(key) ?? 0) + 1; seen.set(key, n);
    const made = t.events?.[0]?.at;
    const hm = made && !Number.isNaN(Date.parse(made)) ? new Date(made).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", hour12: false }) : "";
    return `${base} · ${hm || "#" + n}`;
  });
}

/** Số đã xác nhận / tổng việc ngày `now` (không tính nháp, hủy). Chỉ ba mẹ xác nhận mới tính là xong. */
export function todayProgress(tasks: Task[], now: string): { confirmed: number; total: number } {
  const day = tasks.filter((t) => t.dueDate === now && t.status !== "draft" && t.status !== "cancelled");
  return { confirmed: day.filter((t) => t.status === "parent_confirmed").length, total: day.length };
}
9:import { dateShort, weekdayShort } from "./progressLogic.ts";
12:export function GrowthPath({ path, selectedDay, onSelectDay }: { path: Path; selectedDay: string | null; onSelectDay: (day: string) => void }) {
16:    <div className={s.box} role="group" aria-label="Những ngày tớ học">
18:      <div className={s.line} aria-hidden="true" />
21:          <button key={n.day} type="button" className={`${s.node} ${n.active ? s.on : ""} ${n.isToday ? s.today : ""} ${selectedDay === n.day ? s.sel : ""}`}
22:            aria-pressed={selectedDay === n.day} disabled={!n.active}
23:            aria-label={`${weekdayShort(n.day)} ${dateShort(n.day)}${n.isToday ? ", hôm nay" : ""}: ${n.active ? "có học" : "chưa học"}`}
24:            onClick={() => onSelectDay(n.day)}>
25:            <span className={s.dot}>{n.active && <img src="/illustrations/leaf.svg" alt="" aria-hidden="true" />}</span>
26:            <span className={s.wd} aria-hidden="true">{n.isToday ? "Nay" : weekdayShort(n.day)}</span>
27:            <span className={s.dd} aria-hidden="true">{n.day.slice(8, 10)}</span>
web/server\tasks\service.ts:14:  | "assign" | "start" | "pause" | "resume" | "request_help" | "resolve_help" | "child_report_done"
web/server\tasks\service.ts:15:  | "parent_confirm" | "reopen" | "reopen_confirmed" | "cancel" | "mark_step_done" | "undo_step" | "ask_hint";
web/server\tasks\service.ts:17:const PARENT_ACTIONS = new Set<ApiAction>(["assign", "parent_confirm", "reopen", "reopen_confirmed", "cancel"]);
web/server\tasks\service.ts:18:// Trẻ có thể mở lại việc mình đã báo xong (luật applyAction: chỉ từ child_reported_done); không bao giờ tự xác nhận.
web/server\tasks\service.ts:19:const CHILD_ACTIONS = new Set<ApiAction>(["reopen", "start", "pause", "resume", "request_help", "resolve_help", "child_report_done", "mark_step_done", "undo_step", "ask_hint"]);
web/server\tasks\service.ts:61:const childMayRead = (e: { actor: string; type: string }) => e.actor === "parent" && (e.type === "reopen" || e.type === "reopen_confirmed");
web/server\tasks\service.ts:213:    case "parent_confirm": return { type: "confirm" };
web/server\tasks\service.ts:216:    case "child_report_done": return { type: "child_report_done" };
web/server\tasks\service.ts:221:    case "reopen_confirmed": return { type: "reopen_confirmed", reason: a.reason ?? "", stepId: a.stepId };
web/server\tasks\service.ts:233:  if (!allowed.has(a.action)) throw errors.forbidden("forbidden", actor === "child" && a.action === "parent_confirm" ? "Chỉ phụ huynh xác nhận hoàn thành." : "Vai trò này không được thực hiện thao tác");
web/server\summary\service.ts:11:export type SummaryGroup = "child_reported" | "parent_confirmed" | "parent_action";
web/server\summary\service.ts:19:  child_reported: SummaryItem[]; parent_confirmed: SummaryItem[];
web/server\summary\service.ts:27:  start: ["child_reported", (t) => `Con báo đã bắt đầu “${t}”.`],
web/server\summary\service.ts:28:  mark_step_done: ["child_reported", (t, s) => `Con báo xong bước “${s ?? ""}” của “${t}”.`],
web/server\summary\service.ts:29:  undo_step: ["child_reported", (t, s) => `Con bỏ đánh dấu bước “${s ?? ""}” của “${t}”.`],
web/server\summary\service.ts:30:  ask_help: ["child_reported", (t) => `Con báo cần người lớn giúp ở “${t}”.`],
web/server\summary\service.ts:31:  resolve_help: ["child_reported", (t) => `Con báo đã được giúp ở “${t}”.`],
web/server\summary\service.ts:32:  pause: ["child_reported", (t) => `Con tạm dừng “${t}”.`],
web/server\summary\service.ts:33:  resume: ["child_reported", (t) => `Con làm tiếp “${t}”.`],
web/server\summary\service.ts:34:  child_report_done: ["child_reported", (t) => `Con báo đã xong “${t}” (chờ ba mẹ xác nhận).`],
web/server\summary\service.ts:35:  confirm: ["parent_confirmed", (t) => `Ba mẹ đã xác nhận “${t}” hoàn thành.`],
web/server\summary\service.ts:38:  reopen_confirmed: ["parent_action", (t) => `Ba mẹ mở lại “${t}” sau khi xác nhận.`],

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "[Console]::OutputEncoding = [Text.Encoding]::UTF8; Get-Content -Encoding utf8 'web/app/(child)/viec-hom-nay/groups.ts'; "'$p=Get-Content -Encoding utf8 web/app/phu-huynh/page.tsx; $p[119..134]; $p[204..215]; $h=Get-Content -Encoding utf8 '"'web/app/(child)/hoi-bai/page.tsx'; "'$h[331..345]; Get-Content -Encoding utf8 web/components/visual/growth.module.css; rg -n '"'min-height|height:|width:' web/app/phu-huynh/phA.module.css | Select-String 'consent|info|switch|toggle|row'; rg -n 'loginChild|childLogin|child-login|child_account' web/server/auth; rg -n '200%|1000|scrollHeight|count_words' web/e2e/ux_it_chu_a.e2e.py; Get-ChildItem web/.next -Name" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 122ms:
import type { Task } from "@/lib/tasks";

/** Mỗi việc hợp lệ (không nháp/hủy) thuộc ĐÚNG một nhóm. Việc con tự báo ≠ ba mẹ xác nhận: hai nhóm riêng. */
export type GroupKey = "today" | "earlier" | "reported" | "confirmed" | "upcoming";
export const GROUP_ORDER: GroupKey[] = ["today", "earlier", "reported", "confirmed", "upcoming"];

const isOpen = (t: Task) => t.status === "assigned" || t.status === "in_progress";

export function groupOf(t: Task, now: string): GroupKey | null {
  if (t.status === "draft" || t.status === "cancelled") return null;
  if (t.status === "child_reported_done") return "reported";
  if (t.status === "parent_confirmed") return "confirmed";
  if (!isOpen(t)) return null;
  return t.dueDate === now ? "today" : t.dueDate < now ? "earlier" : "upcoming";
}

const rank = (t: Task) => (t.status === "in_progress" ? (t.paused ? 1 : 0) : 2);
/** Việc hôm nay: đang làm, tạm nghỉ, rồi mới giao. Các nhóm khác: ngày mới nhất trước (sắp tới: ngày gần nhất trước). */
export function groupTasks(tasks: Task[], now: string): Record<GroupKey, Task[]> {
  const out: Record<GroupKey, Task[]> = { today: [], earlier: [], reported: [], confirmed: [], upcoming: [] };
  for (const t of tasks) { const k = groupOf(t, now); if (k) out[k].push(t); }
  out.today.sort((a, b) => rank(a) - rank(b));
  for (const k of ["earlier", "reported", "confirmed"] as const) out[k].sort((a, b) => b.dueDate.localeCompare(a.dueDate));
  out.upcoming.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  return out;
}

export const shortDate = (d: string) => d.split("-").reverse().slice(0, 2).join("/");

/** Nhãn ngày cho hàng ngoài nhóm hôm nay. Cùng tên cùng ngày: thêm giờ tạo (nếu có) hoặc số thứ tự để phân biệt. */
export function dateLabels(items: Task[]): string[] {
  const seen = new Map<string, number>();
  const total = new Map<string, number>();
  for (const t of items) total.set(t.title + "|" + t.dueDate, (total.get(t.title + "|" + t.dueDate) ?? 0) + 1);
  return items.map((t) => {
    const key = t.title + "|" + t.dueDate;
    const base = shortDate(t.dueDate);
    if ((total.get(key) ?? 0) < 2) return base;
    const n = (seen.get(key) ?? 0) + 1; seen.set(key, n);
    const made = t.events?.[0]?.at;
    const hm = made && !Number.isNaN(Date.parse(made)) ? new Date(made).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", hour12: false }) : "";
    return `${base} · ${hm || "#" + n}`;
  });
}

/** Số đã xác nhận / tổng việc ngày `now` (không tính nháp, hủy). Chỉ ba mẹ xác nhận mới tính là xong. */
export function todayProgress(tasks: Task[], now: string): { confirmed: number; total: number } {
  const day = tasks.filter((t) => t.dueDate === now && t.status !== "draft" && t.status !== "cancelled");
  return { confirmed: day.filter((t) => t.status === "parent_confirmed").length, total: day.length };
}
      id: i.sourceEventId, text: i.text, at: i.at, taskId: i.taskId, title: i.taskTitle,
      group: (i.group === "parent_confirmed" ? "parent_confirmed" : i.group === "child_reported" ? "child_reported" : "parent") as LogItem["group"],
    })).sort((x, y) => y.at.localeCompare(x.at));
  const latest = demo ? tasks.flatMap((t) => t.events.filter((e) => e.actor === "child" || e.type === "confirm")).sort((x, y) => y.at.localeCompare(x.at))[0]
    : [...(summary.data?.items ?? [])].sort((x, y) => y.at.localeCompare(x.at))[0];
  const latestText = latest
    ? (latest.type === "confirm" || latest.type === "parent_confirm" ? `Đã xác nhận ${formatClock(latest.at)}` : VERB[latest.type] ? `${name} ${VERB[latest.type]} ${formatClock(latest.at)}` : `${name} · ${formatClock(latest.at)}`)
    : "";

  const row = (t: Task, showDate: boolean) => (
    <TaskVisualRow kind={t.kind} title={t.title} date={showDate ? dm(t.dueDate) : undefined}
      chip={<span className={a.rowTail}><StatusChip status={chipOf(t)} iconOnly size="md" /><span className={a.rowChev} aria-hidden="true"><Icon name="chevron" size={18} /></span></span>}
      progress={t.steps.length && t.status !== "parent_confirmed" ? <StepDots size="md" total={t.steps.length} completed={doneSteps(t)} label={`${doneSteps(t)} trên ${t.steps.length} bước`} /> : undefined}
      onOpen={() => router.push(hrefOf(t.id))} />
  );

          {practice !== undefined && (
            <p className={a.practice}><Icon name="book" size={24} /><span>Luyện tập</span><span className={a.num}>{practice}</span></p>
          )}

          <button type="button" className={a.activity} aria-haspopup="dialog" onClick={() => setLogOpen(true)}>
            <Lac pose="avatar" size={40} />
            <span className="grow">{latestText || "Hoạt động"}</span>
            <Icon name="chevron" size={18} />
          </button>
        </>
      )}

  // Đổi bước thì nút vừa bấm biến mất: đưa focus có chủ đích về TIÊU ĐỀ (không phải cả vùng nội dung) để người dùng bàn phím/trình đọc màn hình
  // không bị mất vị trí. Khung focus chỉ hiện với bàn phím (:focus-visible), không vẽ khung bao cả màn khi chạm/bấm chuột. Ô nhập đang giữ focus thì để yên.
  const title = useRef<HTMLHeadingElement>(null);
  const firstStep = useRef(true);
  useEffect(() => {
    if (firstStep.current) { firstStep.current = false; return; }
    const a = document.activeElement;
    if (a instanceof HTMLTextAreaElement || a instanceof HTMLInputElement) return;
    title.current?.focus({ preventScroll: true });
  }, [step, skill, level >= 4]);

  // Dữ kiện minh họa do máy chủ trả cho đúng đề này (không chứa kết quả).
  useEffect(() => {
    if (!item || step !== "solve") return;
    let alive = true;
/* Đường mầm cây bảy ngày của bé: MỘT hàng, trái sang phải, cũ → mới (hôm nay ở cuối). Không điểm, không chuỗi ngày. */
.box { position: relative; width: 100%; max-width: 420px; margin: 0 auto; }
.line { position: absolute; left: calc(100% / 14); right: calc(100% / 14); top: 22px; border-top: 5px dotted #b9d3a8; pointer-events: none; }
.row { position: relative; display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); margin: 0; padding: 0; list-style: none; }
.node { display: flex; flex-direction: column; align-items: center; gap: 2px; width: 100%; min-height: 76px; padding: 0; border: 0; background: transparent; font: inherit; color: var(--ink); cursor: pointer; }
.node:disabled { cursor: default; }
.dot { display: grid; place-items: center; width: 100%; max-width: 44px; aspect-ratio: 1; border-radius: 50%; border: 3px dashed #94a3b8; background: #fff; }
.on .dot { border: 3px solid #86c06a; background: #eef8e6; }
.today .dot { border-color: #1c4f8b; border-style: solid; box-shadow: 0 0 0 3px rgba(28, 79, 139, .18); }
.sel .dot { box-shadow: 0 0 0 4px rgba(28, 79, 139, .35); }
.dot img { width: 66%; height: 66%; display: block; }
.wd { font-size: .9375rem; font-weight: 800; line-height: 1.1; }
.dd { font-size: .875rem; font-weight: 600; line-height: 1.1; color: var(--muted); font-variant-numeric: tabular-nums; }
.today .wd { color: #1c4f8b; }
.node:focus-visible { outline: 3px solid var(--ink); outline-offset: 2px; border-radius: 12px; }
@media (prefers-reduced-motion: no-preference) { .on .dot img { animation: pop .35s ease-out both; } @keyframes pop { from { transform: scale(.6); opacity: 0; } to { transform: none; opacity: 1; } } }

38:.heroRow { display: flex; align-items: center; gap: 12px; min-width: 0; }
56:.activity .grow { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
70:.kidRow { display: flex; align-items: center; gap: 12px; min-height: 72px; padding: 4px 0 8px; }
82:.permCard [role="switch"] { min-height: 62px; border: 0; border-radius: 0; background: transparent; }
85:.navRow { display: flex; align-items: center; gap: 12px; width: 100%; min-height: 60px; padding: 8px 12px; border: 
0; border-radius: 16px; background: transparent; font: inherit; font-weight: 700; color: var(--ink); text-decoration: 
none; cursor: pointer; text-align: left; }
web/server/auth\child-account.ts:45:  !!get(db, "SELECT 1 AS x FROM child_accounts WHERE login = ?", l) || !!get(db, "SELECT 1 AS x FROM parents WHERE login = ?", l);
web/server/auth\child-account.ts:73:    if (get(db, "SELECT 1 AS x FROM child_accounts WHERE child_id = ?", childId)) throw errors.conflict("account_exists", "Bé đã có tài khoản. Hãy đặt lại PIN nếu cần.");
web/server/auth\child-account.ts:76:    run(db, "INSERT INTO child_accounts (child_id, family_id, login, pin_hash, session_minutes, created_at, pin_changed_at) VALUES (?, ?, ?, ?, ?, ?, ?)", childId, p.familyId, login, pinHash, minutes, t, t);
web/server/auth\child-account.ts:77:    audit(db, p.familyId, childId, "child_account_created", p.sessionId);
web/server/auth\child-account.ts:90:    const a = get<{ login: string }>(db, "SELECT login FROM child_accounts WHERE child_id = ? AND family_id = ?", childId, p.familyId);
web/server/auth\child-account.ts:92:    run(db, "UPDATE child_accounts SET pin_hash = ?, failed_attempts = 0, locked_until = 0, pin_changed_at = ? WHERE child_id = ?", pinHash, now(), childId);
web/server/auth\child-account.ts:109:    if (!get(db, "SELECT 1 AS x FROM child_accounts WHERE child_id = ? AND family_id = ?", childId, p.familyId)) throw errors.notFound("Bé chưa có tài khoản");
web/server/auth\child-account.ts:110:    if (minutes !== undefined) run(db, "UPDATE child_accounts SET session_minutes = ? WHERE child_id = ?", minutes, childId);
web/server/auth\child-account.ts:112:      run(db, "UPDATE child_accounts SET disabled = ?, failed_attempts = 0, locked_until = 0 WHERE child_id = ?", o.disabled ? 1 : 0, childId);
web/server/auth\child-account.ts:114:      audit(db, p.familyId, childId, o.disabled ? "child_account_disabled" : "child_account_enabled", p.sessionId);
web/server/auth\child-account.ts:125:    if (!get(db, "SELECT 1 AS x FROM child_accounts WHERE child_id = ? AND family_id = ?", childId, p.familyId)) throw errors.notFound("Bé chưa có tài khoản");
web/server/auth\child-account.ts:127:    run(db, "DELETE FROM child_accounts WHERE child_id = ?", childId);
web/server/auth\child-account.ts:128:    audit(db, p.familyId, childId, "child_account_deleted", p.sessionId);
web/server/auth\child-account.ts:138:    db, "SELECT login, disabled, session_minutes, locked_until, created_at, pin_changed_at FROM child_accounts WHERE child_id = ? AND family_id = ?", childId, p.familyId);
web/server/auth\child-account.ts:161:  const readAcc = () => get<Acc>(db, "SELECT child_id, family_id, pin_hash, disabled, session_minutes, locked_until, failed_attempts FROM child_accounts WHERE login = ?", login);
web/server/auth\child-account.ts:170:      run(db, "UPDATE child_accounts SET locked_until = ?, failed_attempts = 0 WHERE child_id = ?", now() + LOCK_MS, cur.child_id);
web/server/auth\child-account.ts:173:    run(db, "UPDATE child_accounts SET failed_attempts = failed_attempts + 1 WHERE child_id = ?", cur.child_id);
web/server/auth\child-account.ts:191:        if (ok) run(db, "UPDATE child_accounts SET failed_attempts = MAX(0, failed_attempts - 1) WHERE child_id = ?", cur.child_id); // PIN đúng nhưng tài khoản tắt/xóa: trả lại lượt giữ chỗ
web/server/auth\child-account.ts:192:        else run(db, "UPDATE child_accounts SET locked_until = CASE WHEN failed_attempts >= ? THEN ? ELSE locked_until END, failed_attempts = CASE WHEN failed_attempts >= ? THEN 0 ELSE failed_attempts END WHERE child_id = ?", MAX_FAILS, t + LOCK_MS, MAX_FAILS, cur.child_id);
web/server/auth\child-account.ts:199:    run(db, "UPDATE child_accounts SET failed_attempts = MAX(0, failed_attempts - ?) WHERE child_id = ?", a.failed_attempts, a.child_id);
13:from _wordcount import count_words  # bộ đếm chữ chuẩn dùng chung (docs/23, bảng kiểm)
20:BUDGET = {"hom-nay": (65, 1000), "gia-dinh": (45, 900), "giao-may": (32, 844)}
103:def go(page, path, wait=1000):
108:    return count_words(page)["total"]
112:    return page.evaluate("() => Math.max(document.documentElement.scrollHeight, document.body.scrollHeight)")
130:    if os.environ.get("DEBUG_WORDS"): print("  TEXT:", count_words(page)["text"], flush=True)
185:                    page.evaluate("window.scrollTo(0, document.documentElement.scrollHeight)"); page.wait_for_timeout(300)
221:            # chữ 200%: cho phép cao hơn nhưng không tràn ngang
224:                go(page, path); page.add_style_tag(content="html{font-size:200% !important}"); page.wait_for_timeout(300)
226:                check(f"Chữ 200% ở {path}: không tràn ngang", o["sw"] <= o["cw"] + 1, str(o))
230:            check("Đăng nhập: ≤30 từ, một nút chính", count_words(p2)["total"] <= 30 and p2.locator("main .btn.primary").count() == 1, str(count_words(p2)["total"]))
233:            check("Vào Lạc (máy bé): ≤30 từ", count_words(p2)["total"] <= 30, str(count_words(p2)["total"]))
dev



codex
Mình thấy bộ đếm bỏ qua một số chữ vẫn hiện trên ảnh, gồm nhãn ngày và giá trị ô nhập. Mình sẽ ghi riêng số chuẩn và phần bị bỏ sót, đồng thời phân biệt ảnh chụp toàn trang với lỗi che nội dung khi cuộn thật.
exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command '[Console]::OutputEncoding = [Text.Encoding]::UTF8; Get-Content -Encoding utf8 web/components/visual/growth.module.css; $h=Get-Content -Encoding utf8 '"'web/app/(child)/hoi-bai/page.tsx'; "'$h[331..347]; rg -n '"'VERB|latestText|data-user' web/app/phu-huynh/page.tsx; rg -n 'toggle|consent|infoBtn|switch' web/app/phu-huynh/phA.module.css; rg -n '44|48|đếm|aria-hidden|Giao cho' docs/23-chia-task.md | Select-Object -Last 23; rg -n 'bundle|static|answer' web/e2e/round16.e2e.py | Select-Object -Last 9; rg -n 'tự báo|xếp hạng|xác nhận' docs/09-decisions-and-open-questions.md docs/02-prd-mvp.md | Select-Object -First 4" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 exited 1 in 142ms:
/* Đường mầm cây bảy ngày của bé: MỘT hàng, trái sang phải, cũ → mới (hôm nay ở cuối). Không điểm, không chuỗi ngày. */
.box { position: relative; width: 100%; max-width: 420px; margin: 0 auto; }
.line { position: absolute; left: calc(100% / 14); right: calc(100% / 14); top: 22px; border-top: 5px dotted #b9d3a8; pointer-events: none; }
.row { position: relative; display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); margin: 0; padding: 0; list-style: none; }
.node { display: flex; flex-direction: column; align-items: center; gap: 2px; width: 100%; min-height: 76px; padding: 0; border: 0; background: transparent; font: inherit; color: var(--ink); cursor: pointer; }
.node:disabled { cursor: default; }
.dot { display: grid; place-items: center; width: 100%; max-width: 44px; aspect-ratio: 1; border-radius: 50%; border: 3px dashed #94a3b8; background: #fff; }
.on .dot { border: 3px solid #86c06a; background: #eef8e6; }
.today .dot { border-color: #1c4f8b; border-style: solid; box-shadow: 0 0 0 3px rgba(28, 79, 139, .18); }
.sel .dot { box-shadow: 0 0 0 4px rgba(28, 79, 139, .35); }
.dot img { width: 66%; height: 66%; display: block; }
.wd { font-size: .9375rem; font-weight: 800; line-height: 1.1; }
.dd { font-size: .875rem; font-weight: 600; line-height: 1.1; color: var(--muted); font-variant-numeric: tabular-nums; }
.today .wd { color: #1c4f8b; }
.node:focus-visible { outline: 3px solid var(--ink); outline-offset: 2px; border-radius: 12px; }
@media (prefers-reduced-motion: no-preference) { .on .dot img { animation: pop .35s ease-out both; } @keyframes pop { from { transform: scale(.6); opacity: 0; } to { transform: none; opacity: 1; } } }
  // Đổi bước thì nút vừa bấm biến mất: đưa focus có chủ đích về TIÊU ĐỀ (không phải cả vùng nội dung) để người dùng bàn phím/trình đọc màn hình
  // không bị mất vị trí. Khung focus chỉ hiện với bàn phím (:focus-visible), không vẽ khung bao cả màn khi chạm/bấm chuột. Ô nhập đang giữ focus thì để yên.
  const title = useRef<HTMLHeadingElement>(null);
  const firstStep = useRef(true);
  useEffect(() => {
    if (firstStep.current) { firstStep.current = false; return; }
    const a = document.activeElement;
    if (a instanceof HTMLTextAreaElement || a instanceof HTMLInputElement) return;
    title.current?.focus({ preventScroll: true });
  }, [step, skill, level >= 4]);

  // Dữ kiện minh họa do máy chủ trả cho đúng đề này (không chứa kết quả).
  useEffect(() => {
    if (!item || step !== "solve") return;
    let alive = true;
    lesson.facts(item).then((f) => { if (alive) setFacts(f); }).catch(() => { if (alive) setFacts(null); });
    return () => { alive = false; };
54:const VERB: Record<string, string> = {
125:  const latestText = latest
126:    ? (latest.type === "confirm" || latest.type === "parent_confirm" ? `Đã xác nhận ${formatClock(latest.at)}` : VERB[latest.type] ? `${name} ${VERB[latest.type]} ${formatClock(latest.at)}` : `${name} · ${formatClock(latest.at)}`)
145:          <h2 className={a.heroTitle} data-user-text="">{first.title}</h2>
211:            <span className="grow">{latestText || "Hoạt động"}</span>
82:.permCard [role="switch"] { min-height: 62px; border: 0; border-radius: 0; background: transparent; }
83:.permCard [role="switch"]:focus-visible { outline: 3px solid var(--ink); outline-offset: -3px; }
842:| Bé Nhà | 40 | 844 px | 30 từ (+9 nội dung người dùng) · 775 px |
843:| Bé Hỏi bài | 24 | 844 px | 16 từ (bước chọn cách hỏi) · ≤ 844 px. Các bước sau 13–43 từ (`ux_it_chu_hoi_bai`) |
845:| Bé Của tớ | 32 | 844 px | 27 từ · ≤ 844 px (số cũ 18 từ không còn dùng) |
846:| Bé Soạn cặp | 35 | 844 px | 20 từ (29 khi tập thử) · ≤ 844 px |
848:Tên việc, biệt danh (`data-user-text`), đề bài và bàn phím số là nội dung người dùng, đếm riêng (`user_content_words`). Cách đếm chuẩn xem bảng kiểm ba mẹ.
860:| Nút | Chính cao 60–64, bo 20–24, có động từ. Vùng chạm ≥ 48, cách ≥ 8. Đang lưu: giữ chiều cao, chặn gửi lặp |
861:| Biểu tượng | 36–48 px |
862:| Màu | Nền kem `#FFFBF3`, chữ `#253653`, nút chính `#1D4E89`. Nhấn cam `#FF8748` cho Lạc. Mọi trạng thái có biểu tượng + nhãn |
886:| Lạc | Tư thế `welcome` 128–144 px, không thẻ nền bao. Thoại ≤ 1 câu, bỏ khi không có gì để nói |
902:Việc tự báo chuyển sang nhóm chờ ba mẹ. Không đưa việc tương lai lên thẻ. Số “Việc hôm nay” chỉ đếm việc mở đúng hôm nay.
907:**BE03 · Lạc đúng lúc.** `web/components/Lac.tsx`, `web/public/lac`. Nhà dùng `welcome` 128–144 px. Trong danh sách ≤ 64 px. Trong bài `hint` 64–80 px cạnh dữ kiện. `success` chỉ khi có kết quả tương ứng. Khi chờ: hình tĩnh + “Lạc đang đọc…”. Thiếu ảnh thì chữ và nút vẫn chạy. Chuyển cảnh 150–250 ms, tắt khi giảm chuyển động.
920:      [Lạc 144 px]
935:| 2A. Gõ | “Bài toán của con”, ô 3–5 dòng, đếm ký tự, “Xem lại đề” | Bỏ khoảng trắng đầu cuối. Trống thì chưa đi tiếp. Bàn phím không che ô và nút |
941:**Nghiệm thu** — ≤ 24 từ ở bước chọn, ≤ 844 px, không cuộn để chọn nguồn. Không tự giải sau OCR. Không hiện đáp án trong hình, gợi ý đầu hay xem trước. Thử: camera cấp, từ chối, ảnh mờ, ảnh hai câu, sửa sau xác nhận, thu hồi quyền giữa lúc đọc. Không lưu ảnh hay đề vào báo cáo.
994:**Nghiệm thu** — Việc ≤ 50 từ khi gấp, ≤ 1.050 px kể cả 36 việc demo. Soạn cặp ≤ 35 từ, ≤ 844 px. Việc 22/12 đứng trước 20/12 và 23/12 khi hôm nay là 22/12. Không render 23 hàng lịch sử mặc định. Việc tự báo không dùng khiên xanh. Hoàn tất checklist không tự tạo xác nhận. Vào tập thử không đổi việc thật.
1025:- Sai: thay lời Lạc tại chỗ, không nối đoạn dài. Ở 390 × 844 vẫn thấy câu hỏi và lựa chọn, không bị thanh dưới che. Đề dài: thu gọn, luôn có “Xem đề”.
1069:| Đường mầm | `GrowthPath` 7 điểm 48 px, MỘT hàng đọc từ trái sang phải (cũ → “Nay”), mỗi điểm có thứ + số ngày. Có hoạt động = lá xanh, chưa có = vòng nét đứt, hôm nay có viền xanh dương. Mỗi ngày một mầm, không tăng theo số câu đúng |
1083:**Nghiệm thu** — ≤ 32 từ, ≤ 844 px kể cả vùng cuộn. Lịch sử một chạm. Tắt quyền hồ sơ thì không hiện mầm từ dữ liệu cũ. Tôn trọng giảm chuyển động.
1085:**BE15 · Thư từ ba mẹ.** `task.feedback` ở `viec-hom-nay/[id]/page.tsx`. Có thư thì phong bì ✉ ngay sau tên việc. Nút “Đọc” mở lời nhắn mới nhất (cũ hơn theo thời gian). Hiện nguyên văn dạng chữ, không đọc to mặc định. “Đóng” về đúng bước. Chưa có dữ liệu đã đọc thì dùng “Có lời nhắn”, không đếm thư chưa đọc. Mở thư không đổi trạng thái việc. Lối tắt ở Nhà chỉ mở đúng việc có thư của hồ sơ hiện tại.
1103:**Chuẩn bị.** Dữ liệu tổng hợp: bé 9 tuổi, bé 11 tuổi, một gia đình khác để kiểm cách ly; một việc không bước, một việc có bước, một lời nhắn giả; demo 36 việc. Chạy 360 × 780, 390 × 844, 768 × 1024, 1280 × 800. Nếu chỉ giả lập kích thước trong trình duyệt, ghi “chưa thử máy thật”.
1123:| Chiều cao | ≤ 1,5 màn hình và ≤ mức theo màn | `scrollHeight` của `.shell .main` (vùng cuộn thật), ở 360 × 780, 390 × 844, 1280 × 800 |
1133:- Nhà: ảnh Lạc đo 120 px, dưới 128–144 px (`child_words` đang báo lỗi).
1134:- `parent_ux` chưa có ca đếm chữ riêng, dùng `ux_it_chu_a`.
162:            urls = cp.evaluate("performance.getEntriesByType('resource').map(e => e.name).filter(n => n.includes('/_next/static') && n.endsWith('.js'))")
docs/02-prd-mvp.md:11:**Mục tiêu kiểm chứng** là giúp trẻ tiến từ làm cùng tới tự làm trên một tình huống mới, đồng thời giúp người lớn chọn đúng lúc để hỗ trợ. D01–D05 ở [09](../09-decisions-and-open-questions.md) là phần đã xác nhận. Các mức P0/P1 dưới đây thuộc phương án 0.3. Lớp 3 và các thử nghiệm X ở [22](../22-hanh-trinh-kham-pha.md) còn cần chốt.
docs/02-prd-mvp.md:15:| Trẻ chưa biết bắt đầu, ảnh đề dễ thiếu số | Trẻ sửa được đề, xác nhận rồi mới nhận hướng dẫn | Thử ảnh rõ, thiếu số, nhiều câu. Đếm số trẻ tự xác nhận đúng trên số trẻ thử, ghi riêng lần cần người lớn | F05/13/14 → B01/02/08/10 |
docs/02-prd-mvp.md:18:| Trẻ cần giúp lúc chuẩn bị cặp, ba mẹ chưa rõ ai xác nhận | Trẻ tự mở mẫu hoặc nhận việc. Ba mẹ thấy bước cần giúp, tự báo xong và xác nhận riêng | Gửi lặp không nhân đôi. Kết thúc hướng dẫn giữ nguyên việc. Quan sát ba mẹ có nói được bước cần giúp | F03/04/06/07/10 → B06/07/09/11 |
docs/02-prd-mvp.md:42:| F05 | P0 | Trẻ chủ động hỏi bài | Nhập tiếng Việt hoặc ảnh một bài toán trong phạm vi; xác nhận đề ảnh; AI hướng dẫn, hỏi lại khi thiếu dữ kiện, cho dừng |

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command '[Console]::OutputEncoding = [Text.Encoding]::UTF8; $p=Get-Content -Encoding utf8 web/app/phu-huynh/page.tsx; $p[54..61]; $p[125]; $p[208..212]; rg -n '"'128|120|mascot' 'web/app/(child)/page.tsx' 'web/app/(child)/nha.module.css'; rg -n 'switch|consent|infoBtn|toggle' web/app/phu-huynh/phA.module.css; rg -n 'Giao cho|aria-hidden|từ giao diện|giao diện ≤|≤ 3 từ' docs/23-chia-task.md | Select-Object -First 12; rg -n 'data-user|aria-hidden|value=' web/app/phu-huynh/giao-viec/page.tsx | Select-Object -Last 10; rg -n '44|48|aria-checked' web/app/phu-huynh/_components/consent.tsx; rg -n 'test\\(|bundle' web/tests/server-ui-round16-lesson.test.ts" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 151ms:
  child_report_done: "báo xong", ask_help: "cần giúp", mark_step_done: "xong một bước", ask_hint: "xem gợi ý", start: "bắt đầu",
};

function Today() {
  const { child, tasks, sessions, ready, mode, loadError, reload, busy } = useStore();
  const router = useRouter();
  const params = useSearchParams();
  const demo = mode === "demo";
    ? (latest.type === "confirm" || latest.type === "parent_confirm" ? `Đã xác nhận ${formatClock(latest.at)}` : VERB[latest.type] ? `${name} ${VERB[latest.type]} ${formatClock(latest.at)}` : `${name} · ${formatClock(latest.at)}`)
          <button type="button" className={a.activity} aria-haspopup="dialog" onClick={() => setLogOpen(true)}>
            <Lac pose="avatar" size={40} />
            <span className="grow">{latestText || "Hoạt động"}</span>
            <Icon name="chevron" size={18} />
          </button>
web/app/(child)/page.tsx:39:        <MascotSpeech mood="greet" size={128} text={hasTop ? undefined : "Cùng học nhé!"} big />
82:.permCard [role="switch"] { min-height: 62px; border: 0; border-radius: 0; background: transparent; }
83:.permCard [role="switch"]:focus-visible { outline: 3px solid var(--ink); outline-offset: -3px; }
564:| Nút | ≤ 3 từ |
569:| Trạng thái | Biểu tượng + màu + nhãn ≤ 3 từ, không dùng màu đơn lẻ |
583:Số đo chuẩn do bộ đếm `web/e2e/_wordcount.py`, cùng seed `npm run seed:demo` 36 việc, số từ giống nhau ở 360 / 390 / 1280. Tên bé trên màn ba mẹ chưa gắn `data-user-text` nên nằm trong số từ giao diện. Bảng đầy đủ: `docs/reports/ux-vong19-dem-chu.md`.
769:| Ngân sách chữ | Từ hiển thị ≤ bảng trên. Nút ≤ 3 từ, tiêu đề ≤ 6 từ, mô tả ≤ 10 từ | Chỉ dùng bộ đếm chuẩn (bên dưới): `ux_it_chu_a`, `ux_it_chu_giao_viec`, `progress_ux`, `_wordcount.py` |
784:- Bỏ: `display:none`, `visibility:hidden`, `hidden`, `opacity:0`, nội dung `<details>` đang gấp, `.sr-only`, nhánh `aria-hidden`, phần tử bị cắt ≤ 1 px, `<svg>`, thông báo định tuyến. `aria-label`, `title`, `placeholder` không tính. `<option>` chỉ tính mục đang chọn.
800:| StatusChip | Trạng thái 1 biểu tượng + ≤ 3 từ | `web/components/visual/StatusChip.tsx` |
1122:| Ngân sách chữ | Từ ≤ bảng ngân sách phía trên. Nút ≤ 3 từ, tiêu đề ≤ 6 từ, mô tả ≤ 10 từ | `child_words`, `child_ux`, `progress_ux`. Đếm từ nhìn thấy, gồm thanh dưới, bỏ aria-label và nội dung gấp |
1132:- Đã xử lý vòng 20: `data-user-text` cho tên bé, tên việc, tên đăng nhập ở màn ba mẹ (PH Hôm nay: 41 từ giao diện + 23 từ người dùng; trước đó bị tính gộp). BE11 gợi ý ≤ 8 từ/lượt. “Tìm người lớn” có màn riêng. Ngân sách 46 từ ở bước gợi ý của `ux_it_chu_hoi_bai` có thể hạ ở vòng sau. Chi tiết: `docs/reports/ux-vong20-ton-dong.md`.
147:              {kind === t.kind && <span className={s.tick} aria-hidden="true"><Icon name="check" size={16} strokeWidth={3} /></span>}
158:                  <img src={illustrationSrc(kindIllustration(t.kind))} alt="" aria-hidden="true" />
159:                  <span data-user-text="">{clampWords(t.title, 3)}</span>
168:          <input className={`input ${s.titleIn}`} value={title} maxLength={80} onChange={(e) => setTitle(e.target.value)} />
179:            <input className={`input ${s.dateIn}`} type="date" min={today()} max={lastAssignableDay()} value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
188:            <span className={`${s.caret} ${stepsOpen ? s.caretOpen : ""}`} aria-hidden="true"><Icon name="chevron" size={20} /></span>
194:                  <img src={art} alt="" aria-hidden="true" />
197:                    <input className="input" value={step} maxLength={100} placeholder={`${i + 1}`}
216:            <span className={`${s.caret} ${previewOpen ? s.caretOpen : ""}`} aria-hidden="true"><Icon name="chevron" size={20} /></span>
220:              <img className={s.prevArt} src={art} alt="" aria-hidden="true" />
31:test("P1-d: kho công khai (client) khớp kho máy chủ về id, đề, nhãn, mức và KHÔNG có phép tính/kết quả", () => {
37:test("P1-d: kiểm bước do máy chủ chấm; sai thì chỉ nói chưa đúng, không lộ gì", async () => {
54:test("P1-d: gợi ý mức 1-3 không chứa kết quả; mức 4 ghi sự kiện solution_viewed rồi mới trả cách làm", async () => {
60:    assert.ok(!re.test(r.body.lines.join(" ")), `mức ${level}`);
67:  assert.ok(re.test(r4.body.lines.join(" ")));
73:test("P1-d: không cho dò hàng loạt: quá số lần SAI mỗi bước thì 429 check_limit, kể cả khi đoán đúng sau đó", async () => {
82:test("P1-d: giới hạn tốc độ theo phiên và không đổi được bằng cách gửi thêm trường", async () => {
89:test("P1-d: quyền do máy chủ suy ra: phụ huynh, phiên người khác, đề sai phiên bản đều bị từ chối", async () => {
99:test("P1-d: câu nhỏ chỉ mở sau khi tính đúng hoặc xem cách làm", async () => {
111:test("P1-d: đề không nhận ra thì 422 not_gradable; dữ kiện (facts) trả minh họa không chứa kết quả", async () => {
125:test("P1-d: quan sát vẫn được ghi, chỉ báo/track do máy chủ điền dù trình duyệt chỉ gửi chỉ báo chung", async () => {
139:test("P1-d: đề mẫu ảnh (không thuộc kho) cũng do máy chủ điền chỉ báo; chỉ là bằng chứng hỗ trợ", async () => {
158:const walk = (d: string): string[] => readdirSync(d).flatMap((n) => { const p = join(d, n); return n === "node_modules" || n === ".next" || n === "tests" || n === "e2e" || n === "server" ? [] : statSync(p).isDirectory() ? walk(p) : /\.(tsx?|mjs)$/.test(n) ? [p] : []; });
170:test("P1-d: mã client không import kho đầy đủ/chấm của máy chủ, trừ bản demo nạp động", () => {
172:  const roots = [...walk(join(WEB, "app")).filter((f) => !f.replaceAll("\\", "/").includes("/app/api/")), ...walk(join(WEB, "components")), ...walk(join(WEB, "lib")).filter((f) => !/(math\.ts|math-eval\.ts|lesson-demo\.ts|curriculum\.ts)$/.test(f))];
175:    if (/\/(lib\/curriculum)\.ts$/.test(f.replaceAll("\\", "/"))) continue;
179:  const allowed = bad.filter((b) => !/hoi-bai\/useLesson\.ts -> .*lesson-demo\.ts$/.test(b));
185:test("P1-d: bundle client sau build không chứa nội dung dạy theo bài hay đáp án mẫu (bỏ qua nếu chưa build)", { skip: !existsSync(join(WEB, ".next/static")) }, () => {
188:  for (const marker of ["Vậy kết quả là", "không phải đáp án của con", "Gộp 3 quả và 2 quả", "Bớt 3 cái khỏi 7 cái", "2 + 2 + 2 = 6", "đếm lùi", "rồi tính từng bước nhỏ", "Bài này dùng phép", "Tính từng bước nhỏ", "Gộp 3 và 2", "Bớt 3 khỏi 7", "Ví dụ: 2 bóng thêm 1", "Dùng phép cộng", "Đề cho số nào"]) assert.ok(!blob.includes(marker), `bundle còn chứa: ${marker}`);
189:  // Đề mẫu: không có biểu thức/đáp án của đề trong bundle (ví dụ 26 + 17 = 43).
190:  for (const q of bank) assert.ok(!new RegExp(`${q.a}\\s*[+−×*-]\\s*${q.b}\\s*=\\s*${q.result}`).test(blob), `đáp án đề ${q.id} xuất hiện trong bundle`);
191:  assert.ok(!/result\s*:\s*\[\s*\w+\s*\+\s*\w+\s*,\s*\w+\s*-\s*\w+/.test(blob), "mã tính kết quả của kho bài nằm trong bundle");

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "[Console]::OutputEncoding = [Text.Encoding]::UTF8; Get-Content -Encoding utf8 web/tests/child-task-groups.test.ts,web/tests/overview-counts.test.ts,web/tests/activity-series.test.ts -TotalCount 6; node --version; rg -n 'value=|data-user' web/app/phu-huynh/giao-viec/page.tsx; Get-Content -Encoding utf8 docs/23-chia-task.md | Select-Object -Skip 783 -First 5; rg -n 'role=|aria-|disabled' web/app/phu-huynh/giao-may/page.tsx; rg -n 'aria-|count' web/components/visual/StepDots.tsx; rg -n 'aria-|ngày|7' 'web/app/(child)/tien-bo/page.tsx'" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 138ms:
import test from "node:test";
import assert from "node:assert/strict";
import { dateLabels, groupOf, groupTasks, todayProgress } from "../app/(child)/viec-hom-nay/groups.ts";
import type { Task } from "../lib/tasks.ts";

const mk = (id: string, status: Task["status"], dueDate: string, over: Partial<Task> = {}): Task => ({
import test from "node:test";
import assert from "node:assert/strict";
import { bucketOf, countDay, countDayLoaded, familyDayOf, groupTasks, listFor, needToday, carriedOver, parseFilter, summaryItemsOnDay, todayProgress, type Bucket } from "../lib/overview.ts";
import { practiceCount } from "../lib/child-home.ts";
import type { Task } from "../lib/tasks.ts";

import test from "node:test";
import assert from "node:assert/strict";
import { activityChart, activityEntries, dayEntries, growthPath, operationTally, supportOf } from "../lib/activity-series.ts";
import type { ApiProfile, ProfileHistory, ProfileTrack } from "../lib/api.ts";

const NOW = new Date("2026-12-22T09:00:00");
v24.16.0
121:          <p className={s.doneMeta}><img src={illustrationSrc(kindIllustration(done.kind))} alt="" aria-hidden="true" /><span data-user-text="">{done.title}</span></p>
159:                  <span data-user-text="">{clampWords(t.title, 3)}</span>
168:          <input className={`input ${s.titleIn}`} value={title} maxLength={80} onChange={(e) => setTitle(e.target.value)} />
179:            <input className={`input ${s.dateIn}`} type="date" min={today()} max={lastAssignableDay()} value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
197:                    <input className="input" value={step} maxLength={100} placeholder={`${i + 1}`}
- Bỏ: `display:none`, `visibility:hidden`, `hidden`, `opacity:0`, nội dung `<details>` đang gấp, `.sr-only`, nhánh `aria-hidden`, phần tử bị cắt ≤ 1 px, `<svg>`, thông báo định tuyến. `aria-label`, `title`, `placeholder` không tính. `<option>` chỉ tính mục đang chọn.
- Tách theo khoảng trắng. Mọi ranh giới phần tử không phải inline (khối, flex/grid, nút) là chỗ ngắt, nên hai ô cạnh nhau không dính chữ. Một từ phải có chữ cái hoặc chữ số. Số trong ô đếm là một từ.
- Trả `ui_words` (chữ giao diện), `user_content_words` (biệt danh, tên việc, đề bài, bàn phím số) và `total`. Ngân sách so với `ui_words`. Báo cả hai số.
- Đo đủ 10 màn tại 360, 390, 1280 với cùng seed demo 36 việc: `python e2e/_wordcount.py`. Không dùng `textContent` của bản sao DOM.

44:        ? <select value={id} onChange={(e) => setActiveChild(e.target.value)} aria-label="Con nào dùng máy?">{children.map((c) => <option key={c.id} value={c.id} data-user-text="">{c.nickname}</option>)}</select>
54:        <section className={a.sub} aria-label={way === "chung" ? `Dùng chung máy với ${kid.nickname}` : `Máy riêng của ${kid.nickname}`}>
76:            <span className={a.radioMark} aria-hidden="true">{choice === o.w ? <Icon name="check" size={16} strokeWidth={3} /> : null}</span>
80:      <button type="button" className={`btn primary ${a.cta}`} disabled={!choice} onClick={() => choice && router.replace(`/phu-huynh/giao-may?cach=${choice}`, { scroll: false })}>
90:      <Link href={back} className="icon-btn" aria-label="Quay lại"><Icon name="back" /></Link>
5:export function StepDots({ total, completed, size = "md", label, count = false }: { total: number; completed: number; size?: "sm" | "md" | "lg"; label?: string; count?: boolean }) {
10:    <span className={`${s.dots} ${size === "sm" ? s.sm : size === "lg" ? s.lg : ""}`} role="img" aria-label={label ?? `Bước ${Math.min(done + 1, st.length)} trên ${st.length}`}>
12:        <span key={i} aria-hidden="true" className={`${s.dot} ${x === "done" ? s.dotDone : x === "current" ? s.dotCurrent : s.dotTodo}`}>{x === "done" ? "✓" : ""}</span>
16:  // count: thêm "2/3" bên cạnh để đọc nhanh; vẫn là MỘT hình cho trình đọc màn hình (nhãn nằm ở dãy chấm).
17:  return count ? <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>{dots}<span aria-hidden="true">{Math.min(completed, total)}/{total}</span></span> : dots;
2:// Bé – Của tớ (B9, D2): đường mầm cây bảy ngày, ô phép tính, lịch sử gọn. Không điểm, không chuỗi ngày, không xếp hạng, không nhãn năng lực.
31:        <Link href="/" className="icon-btn" aria-label="Quay lại"><Icon name="back" size={28} /></Link>
68:  // Cùng quy tắc với phía ba mẹ (ProgressSummary): đếm lượt theo phép tính trong đúng bảy ngày đang hiện, chỉ hiện phép đã có lượt.
76:        <h2 className={s.kidTitle}>Những ngày tớ học</h2>
80:        <section className={s.dayPanel} aria-label={`Ngày ${dateShort(day)}`}>
83:            <button type="button" className={s.closeBtn} aria-label="Đóng" onClick={() => setDaySel(null)}><Icon name="close" size={22} /></button>
86:            {recent.map((e) => { const o = opOf(e.track_id); return <span key={e.observation_id} className={s.glyph} aria-label={o ?? "bước khác"}>{o ? OP_SYMBOL[o] : "·"}</span>; })}
92:      <button type="button" className={`btn primary ${s.wide}`} style={{ minHeight: 60 }} aria-expanded={review} aria-controls="lich-su-chi-tiet" onClick={() => setReview(!review)}>Xem lại</button>
104:    <section id="on-tap" aria-labelledby="on-tap-title" className="stack">

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "[Console]::OutputEncoding = [Text.Encoding]::UTF8; node --test --test-isolation=none web/tests/child-task-groups.test.ts web/tests/overview-counts.test.ts web/tests/activity-series.test.ts | Select-Object -Last 12; rg -n 'StepDots|aria-label' 'web/app/(child)/viec-hom-nay/page.tsx' 'web/app/(child)/chuan-bi-cap/page.tsx' 'web/app/(child)/page.tsx'; Get-Content -Encoding utf8 docs/23-chia-task.md | Select-Object -Skip 784 -First 3; Get-Content -Encoding utf8 web/app/phu-huynh/giao-may/page.tsx -First 24" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 227ms:
      at mkdtempSync (node:fs:3050:18)
      at file:///C:/Users/Admin/Downloads/3%20chang%20linh%20ngu%20lam/web/tests/helpers-a.ts:8:29
      at ModuleJob.run (node:internal/modules/esm/module_job:439:25)
      at async node:internal/modules/esm/loader:633:26
      at async TestContext.<anonymous> (file:///C:/Users/Admin/Downloads/3%20chang%20linh%20ngu%20lam/web/tests/overview-counts.test.ts:82:13)
      at async Test.run (node:internal/test_runner/test:1313:7)
      at async Test.processPendingSubtests (node:internal/test_runner/test:897:7) {
    errno: -4048,
    code: 'EPERM',
    syscall: 'mkdtemp',
    path: 'C:\\Users\\Admin\\AppData\\Local\\Temp\\lac-media-XXXXXX'
  }
web/app/(child)/chuan-bi-cap/page.tsx:10:import { StepDots } from "@/components/visual/StepDots";
web/app/(child)/chuan-bi-cap/page.tsx:22:/** Nhãn ngắn cho ô đồ vật; bước riêng của ba mẹ cắt còn 3 từ. Tên đầy đủ nằm ở aria-label. */
web/app/(child)/chuan-bi-cap/page.tsx:105:            {todayTask && <Link className="btn block" href={`/viec-hom-nay/${todayTask.id}`} aria-label="Mở việc ba mẹ giao">Mở việc</Link>}
web/app/(child)/chuan-bi-cap/page.tsx:111:              <Link className={css.today} href={`/viec-hom-nay/${todayTask.id}`} aria-label="Mở việc ba mẹ giao" data-testid="cap-today">
web/app/(child)/chuan-bi-cap/page.tsx:117:                      <StepDots total={todayTask.steps.length} completed={todayTask.steps.filter((s) => s.done).length} size="sm" />
web/app/(child)/chuan-bi-cap/page.tsx:135:                aria-label={capTasks.length ? "Chỉ tập thử" : "Bắt đầu hướng dẫn"} onClick={start} />
web/app/(child)/chuan-bi-cap/page.tsx:143:            <StepDots total={guide.steps.length} completed={doneN} size="lg" label={`Đã xong ${doneN} trên ${guide.steps.length}`} />
web/app/(child)/chuan-bi-cap/page.tsx:157:                <button type="button" aria-pressed={s.done} aria-label={`${s.label}${s.done ? ", đã xong" : ""}`} onClick={() => toggle(s.id)}
web/app/(child)/chuan-bi-cap/page.tsx:170:              ? <IllustratedAction illustration="bulb" label={hintOpen === current.id ? "Ẩn" : "Gợi ý"} aria-label={hintOpen === current.id ? "Ẩn gợi ý" : "Gợi ý thêm"} aria-expanded={hintOpen === current.id} onClick={() => toggleHint(current.id)} />
web/app/(child)/chuan-bi-cap/page.tsx:174:            <IllustratedAction illustration="stop" label="Dừng" aria-label="Dừng hướng dẫn" onClick={() => finish("ended")} />
web/app/(child)/page.tsx:10:import { StepDots } from "@/components/visual/StepDots";
web/app/(child)/page.tsx:38:      <section className={css.hero} aria-label="Lạc">
web/app/(child)/page.tsx:54:                {top.steps.length > 0 && <span className={css.dotsBg}><StepDots total={top.steps.length} completed={done} size="sm" label={`${done} trên ${top.steps.length} bước`} /></span>}
web/app/(child)/page.tsx:63:            <Link className={css.list} href="/viec-hom-nay" aria-label={`Việc hôm nay, ${count} việc`}>
web/app/(child)/page.tsx:72:        <Link className={css.list} href="/viec-hom-nay" aria-label="Việc hôm nay"><Icon name="tasks" size={24} />Việc hôm nay<Icon name="chevron" size={18} /></Link>
web/app/(child)/page.tsx:75:      <section className={css.tools} aria-label="Công cụ">
web/app/(child)/page.tsx:78:            <IllustratedAction href="/hoi-bai?anh=chup" illustration="camera" label="Chụp bài" aria-label="Chụp bài hỏi Lạc"
web/app/(child)/page.tsx:81:            <IllustratedAction href="/hoi-bai?go=1" illustration="pencil" label="Gõ đề" aria-label="Gõ đề bài" className={hasTop ? css.t2 : css.t3} />
web/app/(child)/page.tsx:84:          <IllustratedAction href="/hoi-bai?go=1" illustration="pencil" label="Gõ đề" aria-label="Gõ đề bài cho Lạc"
web/app/(child)/page.tsx:89:          : <IllustratedAction href="/hoi-bai?mau=1" illustration="math-blocks" label="Đề mẫu" aria-label="Xem đề mẫu" className={css.t3} />}
web/app/(child)/page.tsx:90:        <IllustratedAction href="/chuan-bi-cap" illustration="bag" label="Soạn cặp" aria-label="Tự soạn cặp" className={css.t3} />
web/app/(child)/page.tsx:94:        <Link href="/gioi-thieu" aria-label="Lạc là trợ lý AI, không phải người thật. Lạc là ai? Ba mẹ thấy gì?"><Icon name="info" size={22} />Lạc là AI</Link>
web/app/(child)/viec-hom-nay/page.tsx:10:import { StepDots } from "@/components/visual/StepDots";
web/app/(child)/viec-hom-nay/page.tsx:51:              <span className={css.sumCount} role="img" aria-label={`Ba mẹ đã xác nhận ${prog.confirmed} trên ${prog.total} việc hôm nay`}>
web/app/(child)/viec-hom-nay/page.tsx:71:                      {t.steps.length > 0 && <span className={css.steps}><StepDots total={t.steps.length} completed={doneOf(t)} size="lg" count label={`${doneOf(t)} trên ${t.steps.length} bước`} /></span>}
- Tách theo khoảng trắng. Mọi ranh giới phần tử không phải inline (khối, flex/grid, nút) là chỗ ngắt, nên hai ô cạnh nhau không dính chữ. Một từ phải có chữ cái hoặc chữ số. Số trong ô đếm là một từ.
- Trả `ui_words` (chữ giao diện), `user_content_words` (biệt danh, tên việc, đề bài, bàn phím số) và `total`. Ngân sách so với `ui_words`. Báo cả hai số.
- Đo đủ 10 màn tại 360, 390, 1280 với cùng seed demo 36 việc: `python e2e/_wordcount.py`. Không dùng `textContent` của bản sao DOM.
"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Icon } from "@/components/Icon";
import { Lac } from "@/components/Lac";
import { Skeleton } from "@/components/ui";
import { useStore } from "@/lib/store";
import { HandOver } from "../_components/HandOver";
import { ChildAccountPanel } from "../_components/ChildAccountPanel";
import a from "../phA.module.css";

type Way = "chung" | "rieng";

/**
 * Giao máy: chọn một trong hai cách bằng thẻ có hình (radio), rồi một nút tiếp tục. Chọn không tự chuyển vai.
 * "Dùng chung": một máy cho cả nhà; ba mẹ quay lại bằng PIN. "Máy riêng": bé có tài khoản riêng, đăng nhập ở /vao trên máy của bé.
 * Đường dẫn cũ ?cach=chung | rieng vào thẳng bước sau.
 */
export default function HandOverPage() {
  return <Suspense fallback={<Skeleton label="Đang mở…" rows={3} />}><Ways /></Suspense>;
}

function Ways() {

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "[Console]::OutputEncoding = [Text.Encoding]::UTF8; rg -n '"'^test'"' web/tests/overview-counts.test.ts; node --test --test-isolation=none web/tests/child-task-groups.test.ts web/tests/activity-series.test.ts | Select-Object -Last 9; rg -n 'aria-label|StepDots' 'web/app/(child)/page.tsx' 'web/app/(child)/viec-hom-nay/page.tsx'; rg -n 'data-user|aria-hidden' web/app/phu-huynh/page.tsx; rg -n 'role=|type=\"radio\"|aria-' web/app/phu-huynh/giao-may/page.tsx" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 230ms:
15:test("demo: 1+1+1+2 = 5, mỗi việc đúng một nhóm", () => {
21:test("danh sách của từng bộ lọc cộng lại đúng tổng và khớp số đếm", () => {
28:test("chưa tải thì không có số (khác 0)", () => {
34:test("cần ba mẹ hôm nay tách khỏi việc từ ngày khác", () => {
40:test("tiến độ trong ngày: đã xác nhận / tổng, bỏ nháp và hủy", () => {
43:test("gom danh sách dài: mỗi việc một nhóm, tổng, +N, nhãn ngày, số thứ tự cho tên trùng", () => {
65:test("mốc ngày thống nhất theo múi giờ gia đình (UTC+7) như máy chủ", () => {
72:test("số lần luyện tập lấy từ máy chủ; chưa có thì là không biết, không phải 0", () => {
81:test("summary trả practice.sessions đếm theo trẻ và ngày gia đình, chỉ phụ huynh cùng nhà", async () => {
✔ cùng tên cùng ngày có nhãn phân biệt, khác thì chỉ ngày dd/MM (0.2994ms)
ℹ tests 12
ℹ suites 0
ℹ pass 12
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 74.9843
web/app/(child)/viec-hom-nay/page.tsx:10:import { StepDots } from "@/components/visual/StepDots";
web/app/(child)/viec-hom-nay/page.tsx:51:              <span className={css.sumCount} role="img" aria-label={`Ba mẹ đã xác nhận ${prog.confirmed} trên ${prog.total} việc hôm nay`}>
web/app/(child)/viec-hom-nay/page.tsx:71:                      {t.steps.length > 0 && <span className={css.steps}><StepDots total={t.steps.length} completed={doneOf(t)} size="lg" count label={`${doneOf(t)} trên ${t.steps.length} bước`} /></span>}
web/app/(child)/page.tsx:10:import { StepDots } from "@/components/visual/StepDots";
web/app/(child)/page.tsx:38:      <section className={css.hero} aria-label="Lạc">
web/app/(child)/page.tsx:54:                {top.steps.length > 0 && <span className={css.dotsBg}><StepDots total={top.steps.length} completed={done} size="sm" label={`${done} trên ${top.steps.length} bước`} /></span>}
web/app/(child)/page.tsx:63:            <Link className={css.list} href="/viec-hom-nay" aria-label={`Việc hôm nay, ${count} việc`}>
web/app/(child)/page.tsx:72:        <Link className={css.list} href="/viec-hom-nay" aria-label="Việc hôm nay"><Icon name="tasks" size={24} />Việc hôm nay<Icon name="chevron" size={18} /></Link>
web/app/(child)/page.tsx:75:      <section className={css.tools} aria-label="Công cụ">
web/app/(child)/page.tsx:78:            <IllustratedAction href="/hoi-bai?anh=chup" illustration="camera" label="Chụp bài" aria-label="Chụp bài hỏi Lạc"
web/app/(child)/page.tsx:81:            <IllustratedAction href="/hoi-bai?go=1" illustration="pencil" label="Gõ đề" aria-label="Gõ đề bài" className={hasTop ? css.t2 : css.t3} />
web/app/(child)/page.tsx:84:          <IllustratedAction href="/hoi-bai?go=1" illustration="pencil" label="Gõ đề" aria-label="Gõ đề bài cho Lạc"
web/app/(child)/page.tsx:89:          : <IllustratedAction href="/hoi-bai?mau=1" illustration="math-blocks" label="Đề mẫu" aria-label="Xem đề mẫu" className={css.t3} />}
web/app/(child)/page.tsx:90:        <IllustratedAction href="/chuan-bi-cap" illustration="bag" label="Soạn cặp" aria-label="Tự soạn cặp" className={css.t3} />
web/app/(child)/page.tsx:94:        <Link href="/gioi-thieu" aria-label="Lạc là trợ lý AI, không phải người thật. Lạc là ai? Ba mẹ thấy gì?"><Icon name="info" size={22} />Lạc là AI</Link>
131:      chip={<span className={a.rowTail}><StatusChip status={chipOf(t)} iconOnly size="md" /><span className={a.rowChev} aria-hidden="true"><Icon name="chevron" size={18} /></span></span>}
145:          <h2 className={a.heroTitle} data-user-text="">{first.title}</h2>
147:            {first.steps.length > 0 && <><StepDots size="md" total={first.steps.length} completed={doneSteps(first)} label={`${doneSteps(first)} trên ${first.steps.length} bước`} /><span aria-hidden="true">{doneSteps(first)}/{first.steps.length}</span></>}
187:            <Icon name="ring" size={20} /><span aria-hidden="true">Còn lại</span><span className={a.restNum} aria-hidden="true">{counts.other}</span>
44:        ? <select value={id} onChange={(e) => setActiveChild(e.target.value)} aria-label="Con nào dùng máy?">{children.map((c) => <option key={c.id} value={c.id} data-user-text="">{c.nickname}</option>)}</select>
54:        <section className={a.sub} aria-label={way === "chung" ? `Dùng chung máy với ${kid.nickname}` : `Máy riêng của ${kid.nickname}`}>
76:            <span className={a.radioMark} aria-hidden="true">{choice === o.w ? <Icon name="check" size={16} strokeWidth={3} /> : null}</span>
90:      <Link href={back} className="icon-btn" aria-label="Quay lại"><Icon name="back" /></Link>

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command '[Console]::OutputEncoding = [Text.Encoding]::UTF8; node --test --test-isolation=none --test-skip-pattern="summary trả" web/tests/overview-counts.test.ts | Select-Object -Last 10; $p=Get-Content -Encoding utf8 '"'web/app/(child)/page.tsx'; "'$p[45..62]; Get-Content -Encoding utf8 web/app/phu-huynh/giao-may/page.tsx | Select-Object -Skip 66 -First 15; rg -n '"'focus|radio' web/app/phu-huynh/phA.module.css | Select-Object -Last 9; rg -n 'giao|Giao' docs/23-chia-task.md | Select-String '"'^6[56]'"'" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 230ms:
✔ mốc ngày thống nhất theo múi giờ gia đình (UTC+7) như máy chủ (0.7454ms)
✔ số lần luyện tập lấy từ máy chủ; chưa có thì là không biết, không phải 0 (0.1327ms)
ℹ tests 8
ℹ suites 0
ℹ pass 8
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 71.1276
        </div>
      ) : top && (
        <>
          <Link className={css.task} data-testid="home-task" href={`/viec-hom-nay/${top.id}`}>
            <img className={css.taskImg} src={`/illustrations/${kindIllustration(top.kind)}.svg`} alt="" aria-hidden="true" />
            <span className={css.taskMain}>
              <span className={css.taskTitle} data-user-text="">{top.title}</span>
              <span className={css.taskMeta}>
                {top.steps.length > 0 && <span className={css.dotsBg}><StepDots total={top.steps.length} completed={done} size="sm" label={`${done} trên ${top.steps.length} bước`} /></span>}
                {top.paused && <StatusChip status="paused" size="sm" />}
                {top.needsHelp && <StatusChip status="help" size="sm" iconOnly />}
                {top.dueDate < now && <span className={css.dateTag}><Icon name="calendar" size={14} />{shortDate(top.dueDate)}</span>}
              </span>
            </span>
            <span className={css.go}>{top.status === "in_progress" ? "Làm tiếp" : "Bắt đầu"}<Icon name="chevron" size={18} /></span>
          </Link>
          {tasks.length > 1 && (
            <Link className={css.list} href="/viec-hom-nay" aria-label={`Việc hôm nay, ${count} việc`}>
      <Head title="Giao máy" back="/phu-huynh/ho-so" />
      {pill}
      <fieldset className={a.waysRadio}>
        <legend className="sr-only">Cách cho con dùng Lạc</legend>
        {options.map((o) => (
          <label key={o.w} className={a.wayCard}>
            <input type="radio" name="cach" value={o.w} checked={choice === o.w} onChange={() => setChoice(o.w)} />
            <span className={a.wayArt}><img src={o.art} alt="" width={80} height={80} /></span>
            <span className={a.wayText}><strong>{o.title}</strong><span>{o.text}</span></span>
            <span className={a.radioMark} aria-hidden="true">{choice === o.w ? <Icon name="check" size={16} strokeWidth={3} /> : null}</span>
          </label>
        ))}
      </fieldset>
      <button type="button" className={`btn primary ${a.cta}`} disabled={!choice} onClick={() => choice && router.replace(`/phu-huynh/giao-may?cach=${choice}`, { scroll: false })}>
        {choice === "chung" ? "Giao máy" : choice === "rieng" ? "Tài khoản" : "Tiếp tục"}
78:.addKidLink:focus-visible { outline: 3px solid var(--ink); outline-offset: 2px; }
83:.permCard [role="switch"]:focus-visible { outline: 3px solid var(--ink); outline-offset: -3px; }
87:.navRow:focus-visible { outline: 3px solid var(--ink); outline-offset: 2px; }
106:.wayCard:has(input:focus-visible) { outline: 3px solid var(--ink); outline-offset: 2px; }
113:.radioMark { display: grid; place-items: center; width: 28px; height: 28px; flex: none; border-radius: 50%; border: 2px solid #7a908e; background: #fff; color: #fff; }
114:.wayCard:has(input:checked) .radioMark { background: #0f766e; border-color: #0f766e; }
126:.minBtn:focus-visible { outline: 3px solid var(--ink); outline-offset: 2px; }
133:.iconAct:focus-visible { outline: 3px solid var(--ink); outline-offset: 2px; }
158:.seg button:focus-visible { outline: 3px solid var(--ink); outline-offset: 2px; }

66:  - Bàn giao — Lập ADR-003 đến 005 về stack, triển khai, phiên, cấp quyền, lưu trữ, xóa và khôi phục.
650:Chưa làm lại giao diện theo mục này. Đây là chỉ tiêu cho đợt sau.
653:‹ Giao việc                  ⋯
661:[          Giao việc          ]



codex
# Đánh giá UX/UI vòng 20 — Chấm lại

**Điểm tổng: 8,0/10 — Cải thiện rõ rệt, nhưng chưa nên để người dùng tự trải nghiệm hoàn toàn không hướng dẫn.**

Giao diện đã giải quyết phần lớn vấn đề quá nhiều chữ và thiếu trực quan. Điểm yếu hiện tại nằm ở cách diễn đạt trạng thái, độ rõ của một số thao tác và tính chính xác của bằng chứng nghiệm thu.

Đánh giá dựa trên 10 ảnh mới, mã nguồn, báo cáo vòng 18–20 và `docs/23-chia-task.md`. Không sửa file hay thay đổi trạng thái harness.

## 1. Chấm từng màn hình

Cột chữ ghi **UI + nội dung người dùng / ngưỡng UI**, theo bộ đếm chuẩn vòng 20. Chiều cao tính bằng px tại 390 × 844. Ngưỡng chung 1,5 màn hình là 1.266 px, đồng thời áp dụng ngưỡng riêng từng màn.

### A. Phía ba mẹ

| Màn | Chữ | Cao | CTA, trực quan và lỗi còn lại | Kết quả | Điểm |
|---|---:|---:|---|---|---:|
| Hôm nay | 41+23/65 | **1045/1000** | `Giúp con` nổi bật. Ba ô trạng thái dễ quét. Hai đồng hồ tím và xanh khó phân biệt. Hoạt động cuối chỉ hiện tên và giờ. | Một phần | 7,0 |
| Tiến bộ | 35+0/55 | 857/950 | Biểu đồ dễ đọc, hai ô phép tính cân đối. `Xem lịch sử` rõ. Nhãn trục hơi nhỏ, cột có thể chạm nhưng chưa có dấu hiệu gợi ý. | Đạt | 8,5 |
| Giao việc | 37+6/45 | 844/900 | Bố cục gọn hơn nhiều. CTA `Giao cho [DEMO] Bé…` bị cắt. Chip `Soạn cặp đi` thiếu tự nhiên. | Một phần | 7,5 |
| Gia đình | 41+0/45 | 844/900 | Phân nhóm tốt, công tắc rõ ràng. `Dữ liệu` hơi mơ hồ, tên bé lặp ở đầu trang. | Đạt | 8,5 |
| Giao máy | 26+0/32 | 844/844 | Hai lựa chọn bằng hình dễ hiểu, một CTA. Khoảng trống dưới lớn nhưng không gây khó thao tác. | Đạt | 9,0 |

**Nhận xét:** Giao máy là màn hoàn thiện nhất phía ba mẹ. Hôm nay vẫn là màn cần đầu tư tiếp vì đây là nơi phụ huynh phải quyết định nên giúp con làm gì.

Thanh điều hướng đè lên nội dung trong ảnh toàn trang Hôm nay chưa đủ để kết luận lỗi cuộn thật. Báo cáo vòng 19 có kiểm tra phần tử cuối khi cuộn.

### B. Phía bé

| Màn | Chữ | Cao | CTA, trực quan và lỗi còn lại | Kết quả | Điểm |
|---|---:|---:|---|---|---:|
| Nhà | 30+8/40 | 844/844 | `Làm tiếp` nổi bật. Lạc thân thiện. Lời chào bị cắt, năm công cụ phụ vẫn chiếm nhiều sự chú ý. | Đạt | 8,0 |
| Hỏi bài | 16+0/24 | 844/844 | `Chụp bài` rất rõ. Khung xanh quanh tiêu đề trông giống ô nhập. Khoảng trống dưới khá lớn. | Một phần | 8,0 |
| Việc | 32+17/50 | 844/1050 | Phân biệt tiến độ việc và bước tốt hơn. `1/5` phía trên nhưng `Ba mẹ duyệt 23` phía dưới dễ gây hiểu nhầm. | Một phần | 7,5 |
| Của tớ | 27+0/32 | 844/844 | Mầm cây đẹp, thứ tự ngày rõ. `Xem lại` và `Lịch sử` chưa thể hiện rõ sự khác nhau. | Đạt | 8,0 |
| Soạn cặp | 20+0/35 | 844/844 | `Mở việc` và `Chỉ tập thử` phân cấp tốt. Hình cặp và Lạc còn hơi rời nhau. | Đạt | 8,5 |

**Tổng hợp:** 6/10 màn đạt, 4/10 màn một phần. Không còn màn nào ở mức chưa đạt toàn diện.

### Vấn đề với số đo chữ

Cả 10 màn đều đạt ngân sách UI **theo thuật toán hiện tại**. Tuy nhiên, số đo này chưa phản ánh đầy đủ lượng chữ mắt người nhìn thấy.

| Vấn đề | Bằng chứng |
|---|---|
| Bỏ chữ thực sự hiển thị | `_wordcount.py` bỏ toàn bộ `aria-hidden`, trong khi `GrowthPath.tsx` dùng thuộc tính này cho 7 nhãn thứ và 7 số ngày. |
| Bỏ nội dung ô nhập | Màn Giao việc có tên việc điền sẵn nhưng bộ đếm bỏ `INPUT`. |
| Phân loại tên bé chưa đủ | `phu-huynh/layout.tsx:116`, `ho-so/page.tsx:38`, `giao-viec/page.tsx:234` vẫn có tên bé chưa gắn `data-user-text`. |
| Kiểm tra chưa thống nhất | `ux_it_chu_a.e2e.py` dùng `total`, trong khi docs/23 quy định so ngân sách với `ui_words`. |

Riêng Của tớ, nếu tính thêm 14 nhãn ngày nhìn thấy, con số 27 có thể thành **41 từ**, vượt ngưỡng 32. Đây là phép đối chiếu từ mã và ảnh, chưa phải kết quả chạy lại bộ đếm.

## 2. Chấm lại danh sách SỬA TIẾP vòng 18

| Mục | Kết quả | Lý do |
|---|---|---|
| P0.1 — API mode | 🟡 Một phần | Mặc định API, tách bộ chấm demo đúng hướng. Test quét bundle vòng 20 bị bỏ qua do đường dẫn build. |
| P1.1 — Giao việc | 🟡 Một phần | Đạt chữ, chiều cao, tiêu đề, xem trước. CTA chưa đổi đúng yêu cầu và vẫn bị cắt tên. |
| P1.2 — Nhà | 🟢 Đạt | Một CTA chính theo trạng thái, công cụ phụ nhẹ hơn, `Tìm người lớn` có màn riêng. |
| P1.3 — Việc | 🟡 Một phần | Đã có khiên và nhãn xác nhận, bỏ chấm tổng. Phạm vi hôm nay và toàn bộ lịch sử chưa rõ. |
| P1.4 — Hôm nay | 🟡 Một phần | Bỏ việc lặp, có `Xem thêm 1`. Vẫn vượt 45 px và nhật ký mới nhất thiếu hành động. |
| P1.5 — Biểu đồ | 🟢 Đạt | Cột tối thiểu 44 px, cuộn ngang, nhãn 14 px, hai ô phép tính phủ đều. |
| P1.6 — Focus Hỏi bài | 🟡 Một phần | Focus chuyển về H1 đúng hướng. Ảnh mới vẫn hiện khung xanh, cần kiểm riêng đường vào bằng cảm ứng. |
| P1.7 — Của tớ | 🟡 Một phần | Gọn, đúng thứ tự, cùng phạm vi 7 ngày với ba mẹ. Ngân sách chữ còn phụ thuộc lỗi đếm. |
| P1.8 — Đo kiểm | 🟡 Một phần | Có bộ đếm chung và đủ ba kích thước. Chưa thống nhất cách tính chữ nhìn thấy, vùng cuộn và kiểm 200%. |
| P2.1 — Gia đình/Giao máy | 🟢 Đạt | Hàng quyền 62 px, nút thông tin đủ lớn, bố cục cân đối, bỏ Thêm bé khỏi Giao máy. |
| P2.2 — Soạn cặp | 🟢 Đạt | Nhãn tập thử rõ, luồng riêng. Lưới năm ô đã được cập nhật thành quyết định trong docs/23. |

**Kết quả nghiêm: 4 đạt, 7 một phần, 0 chưa xử lý.**

## 3. Lỗi UX luồng và accessibility còn lại

| Mức | Phát hiện | Vị trí |
|---|---|---|
| Cao | Bé thấy `Đã xác nhận 1/5 việc` và `Ba mẹ duyệt 23` trên cùng màn. Mã tính hai phạm vi thời gian khác nhau nhưng giao diện không giải thích. | `(child)/viec-hom-nay/groups.ts`, `page.tsx` |
| Cao | Trong việc thật, nút hiện `Cần giúp` nhưng thực hiện gửi yêu cầu. Chỉ `aria-label` nói rõ báo ba mẹ. | `(child)/viec-hom-nay/[id]/page.tsx:74–75` |
| Vừa | Nhật ký Hôm nay rơi vào trường hợp chỉ hiện tên và giờ khi loại sự kiện không có trong `VERB`. Ảnh mới cho thấy đúng lỗi này. | `phu-huynh/page.tsx:54–56,125–126` |
| Vừa | CTA giao việc cắt mất phần tên nhận diện bé, đặc biệt bất lợi khi có nhiều hồ sơ. | `phu-huynh/giao-viec/page.tsx:234` |
| Vừa | `Xem lại` và `Lịch sử` chưa giúp bé đoán được nút nào mở bài để luyện lại. | `(child)/tien-bo/page.tsx` |
| Vừa | Focus H1 còn hiện trong ảnh. Chưa đủ bằng chứng kết luận lỗi cảm ứng vì có thể ảnh được chụp khi điều hướng bàn phím. | `(child)/hoi-bai/page.tsx:332–342` |
| Vừa | Chưa đủ bằng chứng ở chữ 200% về mất nội dung, nút bị cắt, thứ tự focus và khả năng thao tác. Kiểm không tràn ngang là chưa đủ. | `web/e2e/` |

Không nên xóa `:focus-visible` để làm ảnh đẹp hơn. Cần giữ chỉ báo focus rõ cho người sử dụng bàn phím.

## 4. Kiểm tra bất biến

| Bất biến | Kết luận | Bằng chứng |
|---|---|---|
| Đáp án không lộ trong API mode | 🟡 Đúng về kiến trúc, chưa xác minh đầy đủ bản build cuối | `next.config.mjs`, `useLesson.ts:75`, `server-ui-round16-lesson.test.ts:185`. Chế độ demo offline vẫn có bộ chấm phía client. |
| Bé tự báo ≠ ba mẹ xác nhận | 🟢 Đạt trong phạm vi mã đã kiểm | `server/tasks/service.ts:17–19,233` phân quyền riêng. `groups.ts` chỉ tính `parent_confirmed` vào tiến độ xác nhận. |
| Hai tài khoản độc lập | 🟢 Đạt về thiết kế và mã | Có tài khoản bé, đăng nhập riêng, phiên riêng, kiểm tra gia đình trong `server/auth/child-account.ts`. |
| Không điểm tổng/xếp hạng | 🟢 Đạt | Biểu đồ đếm lượt, mầm biểu thị ngày học, không thấy điểm năng lực tổng hoặc bảng xếp hạng. |

**Đặc biệt P0.1:** Bản vòng 20 build ở `.next-r20`, nhưng test bundle vẫn tìm `.next/static`. Vì vậy báo cáo có 368 test đạt và 1 bỏ qua. Cần khép khoảng trống này trước khi bàn giao demo tự dùng.

## 5. `docs/23-chia-task.md` khớp thực tế chưa?

**Khớp phần lớn về thiết kế, chưa khớp hoàn toàn về tình trạng triển khai và nghiệm thu.**

| Mục | Điểm lệch |
|---|---|
| PH2 | Bảng còn ghi 47+17, trong khi vòng 20 là 41+23. Chiều cao 1.045 px đã ghi đúng. |
| PH3 | Dòng 650 vẫn ghi chưa làm lại giao diện. Sơ đồ yêu cầu `Giao việc` nhưng CTA thực tế là `Giao cho [tên]`. |
| BE02 | Bảng còn ghi 30+9, 775 px. Vòng 20 là 30+8, 844 px. |
| BE06 | Bảng ghi 782 px, số chuẩn mới là 844 px tại 390. |
| BE07 | Đã cập nhật màn Tìm người lớn và quyết định lưới tập thử. Nút gửi trong việc thật vẫn chưa khớp `Báo ba mẹ`. |
| BE11 | Đã cập nhật giới hạn gợi ý và có test kiểm kho bài. |
| BE16 | Icon hai vai đã thống nhất hơn, nhưng cách gọi `Con báo`/`Con đã báo`, `Xác nhận`/`Ba mẹ duyệt` và phạm vi đếm còn khác. |
| BE18 | Còn ghi lỗi Lạc 120 px trong khi mã hiện đặt 128 px. Quy tắc đếm chữ vẫn bỏ một số nội dung hiển thị. |

## 6. KẾT LUẬN

| Mục đích | Quyết định |
|---|---|
| Demo nội bộ | 🟢 Sẵn sàng |
| Demo có người hướng dẫn | 🟢 Có thể, dùng API mode với dữ liệu giả |
| Ba mẹ và bé tự trải nghiệm không hướng dẫn | 🟡 **Chưa nên** |
| Nghiệm thu cuối cùng, đóng B01 | 🔴 Chưa đạt |

### SỬA TIẾP — Vòng 21

Đường dẫn tính từ `web/`, trừ tài liệu.

| Ưu tiên | File | Thay đổi | Nghiệm thu |
|---|---|---|---|
| **P0.1** | `tests/server-ui-round16-lesson.test.ts`, `next.config.mjs` | Quét đúng thư mục build thực tế. | API build cuối không bỏ qua test bundle, không có đáp án/bộ chấm trong client hoặc phản hồi trước giải. |
| **P1.1** | `app/(child)/viec-hom-nay/page.tsx`, `[id]/page.tsx` | Thêm phân nhóm `Tất cả các ngày` cho lịch sử. Đổi nút gửi thành `Báo ba mẹ`. | Bé giải thích được 1/5, 2/3, 23 và biết nút nào thực sự gửi yêu cầu. |
| **P1.2** | `app/phu-huynh/page.tsx`, `phA.module.css` | Gọn khoảng cách dọc, bổ sung nhãn hành động cho mọi loại sự kiện. | Hôm nay ≤1.000 px ở 360 và 390, không còn nhật ký chỉ có tên và giờ. |
| **P1.3** | `app/phu-huynh/giao-viec/page.tsx`, `giaoviec.module.css` | CTA `Giao việc`, giữ tên bé đầy đủ tại vùng nhận diện. | Không cắt CTA, xác định đúng bé, giao mẫu ≤2 chạm. |
| **P1.4** | `e2e/_wordcount.py`, các E2E UX, `docs/23-chia-task.md` | Đếm chữ thực sự nhìn thấy, tách nội dung nhập và tên, đồng bộ số liệu. | Đủ 10 màn × 3 kích thước, cùng seed 36 việc, báo UI và tổng, kiểm chữ 200% và focus. |
| **P2.1** | `(child)/hoi-bai/page.tsx`, `(child)/tien-bo/page.tsx` | Kiểm focus cảm ứng, đổi `Xem lại` thành `Luyện lại` nếu đúng chức năng. | Chạm không gây khung thừa, bàn phím vẫn rõ vị trí, bé phân biệt luyện lại với lịch sử. |

### Phạm vi xác minh

Tôi đã chạy trực tiếp **20 kiểm thử logic đạt** về nhóm việc, tổng trạng thái và chuỗi hoạt động. Một kiểm thử tích hợp cần tạo thư mục tạm bị giới hạn bởi môi trường chỉ đọc. Không chạy lại trình duyệt, build hay toàn bộ E2E. Các số đo trình duyệt sử dụng báo cáo vòng 19–20 và đối chiếu ảnh mới.

**Đánh giá cuối:** 8,0/10. Không cần thiết kế lại toàn bộ. Sau khi sửa các mục P0–P1, nên chuyển sang quan sát phụ huynh và trẻ 8–9, 10–12 tuổi thực hiện nhiệm vụ thực tế theo quy trình đồng ý phù hợp. Đây vẫn là bằng chứng còn thiếu của B01-2.
tokens used
52,544
# Đánh giá UX/UI vòng 20 — Chấm lại

**Điểm tổng: 8,0/10 — Cải thiện rõ rệt, nhưng chưa nên để người dùng tự trải nghiệm hoàn toàn không hướng dẫn.**

Giao diện đã giải quyết phần lớn vấn đề quá nhiều chữ và thiếu trực quan. Điểm yếu hiện tại nằm ở cách diễn đạt trạng thái, độ rõ của một số thao tác và tính chính xác của bằng chứng nghiệm thu.

Đánh giá dựa trên 10 ảnh mới, mã nguồn, báo cáo vòng 18–20 và `docs/23-chia-task.md`. Không sửa file hay thay đổi trạng thái harness.

## 1. Chấm từng màn hình

Cột chữ ghi **UI + nội dung người dùng / ngưỡng UI**, theo bộ đếm chuẩn vòng 20. Chiều cao tính bằng px tại 390 × 844. Ngưỡng chung 1,5 màn hình là 1.266 px, đồng thời áp dụng ngưỡng riêng từng màn.

### A. Phía ba mẹ

| Màn | Chữ | Cao | CTA, trực quan và lỗi còn lại | Kết quả | Điểm |
|---|---:|---:|---|---|---:|
| Hôm nay | 41+23/65 | **1045/1000** | `Giúp con` nổi bật. Ba ô trạng thái dễ quét. Hai đồng hồ tím và xanh khó phân biệt. Hoạt động cuối chỉ hiện tên và giờ. | Một phần | 7,0 |
| Tiến bộ | 35+0/55 | 857/950 | Biểu đồ dễ đọc, hai ô phép tính cân đối. `Xem lịch sử` rõ. Nhãn trục hơi nhỏ, cột có thể chạm nhưng chưa có dấu hiệu gợi ý. | Đạt | 8,5 |
| Giao việc | 37+6/45 | 844/900 | Bố cục gọn hơn nhiều. CTA `Giao cho [DEMO] Bé…` bị cắt. Chip `Soạn cặp đi` thiếu tự nhiên. | Một phần | 7,5 |
| Gia đình | 41+0/45 | 844/900 | Phân nhóm tốt, công tắc rõ ràng. `Dữ liệu` hơi mơ hồ, tên bé lặp ở đầu trang. | Đạt | 8,5 |
| Giao máy | 26+0/32 | 844/844 | Hai lựa chọn bằng hình dễ hiểu, một CTA. Khoảng trống dưới lớn nhưng không gây khó thao tác. | Đạt | 9,0 |

**Nhận xét:** Giao máy là màn hoàn thiện nhất phía ba mẹ. Hôm nay vẫn là màn cần đầu tư tiếp vì đây là nơi phụ huynh phải quyết định nên giúp con làm gì.

Thanh điều hướng đè lên nội dung trong ảnh toàn trang Hôm nay chưa đủ để kết luận lỗi cuộn thật. Báo cáo vòng 19 có kiểm tra phần tử cuối khi cuộn.

### B. Phía bé

| Màn | Chữ | Cao | CTA, trực quan và lỗi còn lại | Kết quả | Điểm |
|---|---:|---:|---|---|---:|
| Nhà | 30+8/40 | 844/844 | `Làm tiếp` nổi bật. Lạc thân thiện. Lời chào bị cắt, năm công cụ phụ vẫn chiếm nhiều sự chú ý. | Đạt | 8,0 |
| Hỏi bài | 16+0/24 | 844/844 | `Chụp bài` rất rõ. Khung xanh quanh tiêu đề trông giống ô nhập. Khoảng trống dưới khá lớn. | Một phần | 8,0 |
| Việc | 32+17/50 | 844/1050 | Phân biệt tiến độ việc và bước tốt hơn. `1/5` phía trên nhưng `Ba mẹ duyệt 23` phía dưới dễ gây hiểu nhầm. | Một phần | 7,5 |
| Của tớ | 27+0/32 | 844/844 | Mầm cây đẹp, thứ tự ngày rõ. `Xem lại` và `Lịch sử` chưa thể hiện rõ sự khác nhau. | Đạt | 8,0 |
| Soạn cặp | 20+0/35 | 844/844 | `Mở việc` và `Chỉ tập thử` phân cấp tốt. Hình cặp và Lạc còn hơi rời nhau. | Đạt | 8,5 |

**Tổng hợp:** 6/10 màn đạt, 4/10 màn một phần. Không còn màn nào ở mức chưa đạt toàn diện.

### Vấn đề với số đo chữ

Cả 10 màn đều đạt ngân sách UI **theo thuật toán hiện tại**. Tuy nhiên, số đo này chưa phản ánh đầy đủ lượng chữ mắt người nhìn thấy.

| Vấn đề | Bằng chứng |
|---|---|
| Bỏ chữ thực sự hiển thị | `_wordcount.py` bỏ toàn bộ `aria-hidden`, trong khi `GrowthPath.tsx` dùng thuộc tính này cho 7 nhãn thứ và 7 số ngày. |
| Bỏ nội dung ô nhập | Màn Giao việc có tên việc điền sẵn nhưng bộ đếm bỏ `INPUT`. |
| Phân loại tên bé chưa đủ | `phu-huynh/layout.tsx:116`, `ho-so/page.tsx:38`, `giao-viec/page.tsx:234` vẫn có tên bé chưa gắn `data-user-text`. |
| Kiểm tra chưa thống nhất | `ux_it_chu_a.e2e.py` dùng `total`, trong khi docs/23 quy định so ngân sách với `ui_words`. |

Riêng Của tớ, nếu tính thêm 14 nhãn ngày nhìn thấy, con số 27 có thể thành **41 từ**, vượt ngưỡng 32. Đây là phép đối chiếu từ mã và ảnh, chưa phải kết quả chạy lại bộ đếm.

## 2. Chấm lại danh sách SỬA TIẾP vòng 18

| Mục | Kết quả | Lý do |
|---|---|---|
| P0.1 — API mode | 🟡 Một phần | Mặc định API, tách bộ chấm demo đúng hướng. Test quét bundle vòng 20 bị bỏ qua do đường dẫn build. |
| P1.1 — Giao việc | 🟡 Một phần | Đạt chữ, chiều cao, tiêu đề, xem trước. CTA chưa đổi đúng yêu cầu và vẫn bị cắt tên. |
| P1.2 — Nhà | 🟢 Đạt | Một CTA chính theo trạng thái, công cụ phụ nhẹ hơn, `Tìm người lớn` có màn riêng. |
| P1.3 — Việc | 🟡 Một phần | Đã có khiên và nhãn xác nhận, bỏ chấm tổng. Phạm vi hôm nay và toàn bộ lịch sử chưa rõ. |
| P1.4 — Hôm nay | 🟡 Một phần | Bỏ việc lặp, có `Xem thêm 1`. Vẫn vượt 45 px và nhật ký mới nhất thiếu hành động. |
| P1.5 — Biểu đồ | 🟢 Đạt | Cột tối thiểu 44 px, cuộn ngang, nhãn 14 px, hai ô phép tính phủ đều. |
| P1.6 — Focus Hỏi bài | 🟡 Một phần | Focus chuyển về H1 đúng hướng. Ảnh mới vẫn hiện khung xanh, cần kiểm riêng đường vào bằng cảm ứng. |
| P1.7 — Của tớ | 🟡 Một phần | Gọn, đúng thứ tự, cùng phạm vi 7 ngày với ba mẹ. Ngân sách chữ còn phụ thuộc lỗi đếm. |
| P1.8 — Đo kiểm | 🟡 Một phần | Có bộ đếm chung và đủ ba kích thước. Chưa thống nhất cách tính chữ nhìn thấy, vùng cuộn và kiểm 200%. |
| P2.1 — Gia đình/Giao máy | 🟢 Đạt | Hàng quyền 62 px, nút thông tin đủ lớn, bố cục cân đối, bỏ Thêm bé khỏi Giao máy. |
| P2.2 — Soạn cặp | 🟢 Đạt | Nhãn tập thử rõ, luồng riêng. Lưới năm ô đã được cập nhật thành quyết định trong docs/23. |

**Kết quả nghiêm: 4 đạt, 7 một phần, 0 chưa xử lý.**

## 3. Lỗi UX luồng và accessibility còn lại

| Mức | Phát hiện | Vị trí |
|---|---|---|
| Cao | Bé thấy `Đã xác nhận 1/5 việc` và `Ba mẹ duyệt 23` trên cùng màn. Mã tính hai phạm vi thời gian khác nhau nhưng giao diện không giải thích. | `(child)/viec-hom-nay/groups.ts`, `page.tsx` |
| Cao | Trong việc thật, nút hiện `Cần giúp` nhưng thực hiện gửi yêu cầu. Chỉ `aria-label` nói rõ báo ba mẹ. | `(child)/viec-hom-nay/[id]/page.tsx:74–75` |
| Vừa | Nhật ký Hôm nay rơi vào trường hợp chỉ hiện tên và giờ khi loại sự kiện không có trong `VERB`. Ảnh mới cho thấy đúng lỗi này. | `phu-huynh/page.tsx:54–56,125–126` |
| Vừa | CTA giao việc cắt mất phần tên nhận diện bé, đặc biệt bất lợi khi có nhiều hồ sơ. | `phu-huynh/giao-viec/page.tsx:234` |
| Vừa | `Xem lại` và `Lịch sử` chưa giúp bé đoán được nút nào mở bài để luyện lại. | `(child)/tien-bo/page.tsx` |
| Vừa | Focus H1 còn hiện trong ảnh. Chưa đủ bằng chứng kết luận lỗi cảm ứng vì có thể ảnh được chụp khi điều hướng bàn phím. | `(child)/hoi-bai/page.tsx:332–342` |
| Vừa | Chưa đủ bằng chứng ở chữ 200% về mất nội dung, nút bị cắt, thứ tự focus và khả năng thao tác. Kiểm không tràn ngang là chưa đủ. | `web/e2e/` |

Không nên xóa `:focus-visible` để làm ảnh đẹp hơn. Cần giữ chỉ báo focus rõ cho người sử dụng bàn phím.

## 4. Kiểm tra bất biến

| Bất biến | Kết luận | Bằng chứng |
|---|---|---|
| Đáp án không lộ trong API mode | 🟡 Đúng về kiến trúc, chưa xác minh đầy đủ bản build cuối | `next.config.mjs`, `useLesson.ts:75`, `server-ui-round16-lesson.test.ts:185`. Chế độ demo offline vẫn có bộ chấm phía client. |
| Bé tự báo ≠ ba mẹ xác nhận | 🟢 Đạt trong phạm vi mã đã kiểm | `server/tasks/service.ts:17–19,233` phân quyền riêng. `groups.ts` chỉ tính `parent_confirmed` vào tiến độ xác nhận. |
| Hai tài khoản độc lập | 🟢 Đạt về thiết kế và mã | Có tài khoản bé, đăng nhập riêng, phiên riêng, kiểm tra gia đình trong `server/auth/child-account.ts`. |
| Không điểm tổng/xếp hạng | 🟢 Đạt | Biểu đồ đếm lượt, mầm biểu thị ngày học, không thấy điểm năng lực tổng hoặc bảng xếp hạng. |

**Đặc biệt P0.1:** Bản vòng 20 build ở `.next-r20`, nhưng test bundle vẫn tìm `.next/static`. Vì vậy báo cáo có 368 test đạt và 1 bỏ qua. Cần khép khoảng trống này trước khi bàn giao demo tự dùng.

## 5. `docs/23-chia-task.md` khớp thực tế chưa?

**Khớp phần lớn về thiết kế, chưa khớp hoàn toàn về tình trạng triển khai và nghiệm thu.**

| Mục | Điểm lệch |
|---|---|
| PH2 | Bảng còn ghi 47+17, trong khi vòng 20 là 41+23. Chiều cao 1.045 px đã ghi đúng. |
| PH3 | Dòng 650 vẫn ghi chưa làm lại giao diện. Sơ đồ yêu cầu `Giao việc` nhưng CTA thực tế là `Giao cho [tên]`. |
| BE02 | Bảng còn ghi 30+9, 775 px. Vòng 20 là 30+8, 844 px. |
| BE06 | Bảng ghi 782 px, số chuẩn mới là 844 px tại 390. |
| BE07 | Đã cập nhật màn Tìm người lớn và quyết định lưới tập thử. Nút gửi trong việc thật vẫn chưa khớp `Báo ba mẹ`. |
| BE11 | Đã cập nhật giới hạn gợi ý và có test kiểm kho bài. |
| BE16 | Icon hai vai đã thống nhất hơn, nhưng cách gọi `Con báo`/`Con đã báo`, `Xác nhận`/`Ba mẹ duyệt` và phạm vi đếm còn khác. |
| BE18 | Còn ghi lỗi Lạc 120 px trong khi mã hiện đặt 128 px. Quy tắc đếm chữ vẫn bỏ một số nội dung hiển thị. |

## 6. KẾT LUẬN

| Mục đích | Quyết định |
|---|---|
| Demo nội bộ | 🟢 Sẵn sàng |
| Demo có người hướng dẫn | 🟢 Có thể, dùng API mode với dữ liệu giả |
| Ba mẹ và bé tự trải nghiệm không hướng dẫn | 🟡 **Chưa nên** |
| Nghiệm thu cuối cùng, đóng B01 | 🔴 Chưa đạt |

### SỬA TIẾP — Vòng 21

Đường dẫn tính từ `web/`, trừ tài liệu.

| Ưu tiên | File | Thay đổi | Nghiệm thu |
|---|---|---|---|
| **P0.1** | `tests/server-ui-round16-lesson.test.ts`, `next.config.mjs` | Quét đúng thư mục build thực tế. | API build cuối không bỏ qua test bundle, không có đáp án/bộ chấm trong client hoặc phản hồi trước giải. |
| **P1.1** | `app/(child)/viec-hom-nay/page.tsx`, `[id]/page.tsx` | Thêm phân nhóm `Tất cả các ngày` cho lịch sử. Đổi nút gửi thành `Báo ba mẹ`. | Bé giải thích được 1/5, 2/3, 23 và biết nút nào thực sự gửi yêu cầu. |
| **P1.2** | `app/phu-huynh/page.tsx`, `phA.module.css` | Gọn khoảng cách dọc, bổ sung nhãn hành động cho mọi loại sự kiện. | Hôm nay ≤1.000 px ở 360 và 390, không còn nhật ký chỉ có tên và giờ. |
| **P1.3** | `app/phu-huynh/giao-viec/page.tsx`, `giaoviec.module.css` | CTA `Giao việc`, giữ tên bé đầy đủ tại vùng nhận diện. | Không cắt CTA, xác định đúng bé, giao mẫu ≤2 chạm. |
| **P1.4** | `e2e/_wordcount.py`, các E2E UX, `docs/23-chia-task.md` | Đếm chữ thực sự nhìn thấy, tách nội dung nhập và tên, đồng bộ số liệu. | Đủ 10 màn × 3 kích thước, cùng seed 36 việc, báo UI và tổng, kiểm chữ 200% và focus. |
| **P2.1** | `(child)/hoi-bai/page.tsx`, `(child)/tien-bo/page.tsx` | Kiểm focus cảm ứng, đổi `Xem lại` thành `Luyện lại` nếu đúng chức năng. | Chạm không gây khung thừa, bàn phím vẫn rõ vị trí, bé phân biệt luyện lại với lịch sử. |

### Phạm vi xác minh

Tôi đã chạy trực tiếp **20 kiểm thử logic đạt** về nhóm việc, tổng trạng thái và chuỗi hoạt động. Một kiểm thử tích hợp cần tạo thư mục tạm bị giới hạn bởi môi trường chỉ đọc. Không chạy lại trình duyệt, build hay toàn bộ E2E. Các số đo trình duyệt sử dụng báo cáo vòng 19–20 và đối chiếu ảnh mới.

**Đánh giá cuối:** 8,0/10. Không cần thiết kế lại toàn bộ. Sau khi sửa các mục P0–P1, nên chuyển sang quan sát phụ huynh và trẻ 8–9, 10–12 tuổi thực hiện nhiệm vụ thực tế theo quy trình đồng ý phù hợp. Đây vẫn là bằng chứng còn thiếu của B01-2.
