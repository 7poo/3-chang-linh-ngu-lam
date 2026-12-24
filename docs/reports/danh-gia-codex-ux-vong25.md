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
session id: 01a29fc2-46c1-7df1-a0ab-3671e101dc66
--------
user
Đánh giá chỉ đọc VÒNG 25 (vòng 25: readerReady dùng chung cho Nhà + Hỏi bài + URL ?anh=, 370/370 test, 24 file e2e tuần tự cùng một build đều đạt, bảng đo docs/reports/do-10-man-vong25.md; vòng 24 đã sửa P0.1 Hỏi bài nút chính Gõ đề khi Reader chưa sẵn sàng (readerReady, Reader là việc B/C), P0.2 bỏ lời hứa ba mẹ thấy ở Hỏi bài + e2e help_sync hai phiên, P1.1 e2e focus và 200% bước sâu, P1.2 đo lại 360/390/1280; vòng 23 đã sửa nhãn Hết cần giúp, thêm 200% cho màn ba mẹ, e2e focus Hỏi bài, đo lại 10 màn: docs/reports/do-10-man-vong23.md; vòng 22 đã sửa 5 việc nhỏ vòng 21, có e2e chữ 200% và test bundle production chạy thật 369/369; sau khi sửa theo vòng 20; hỏi: đã đủ để ba mẹ và bé tự dùng chưa? có chấp nhận được không?) (chấm lại) UX/UI sau vòng sửa theo review vòng 18 của bạn (docs/reports/danh-gia-codex-ux-vong18.md, mục 5 "SỬA TIẾP"). Mười ảnh chụp mới 390×844 (full page, dữ liệu demo seed 36 việc) đính kèm: ph-hom-nay, ph-tien-bo, ph-giao-viec, ph-gia-dinh, ph-giao-may (ba mẹ); be-nha, be-hoi-bai, be-viec, be-cua-to, be-chuan-bi-cap (bé). Đọc báo cáo: docs/reports/ux-vong19-ba-me.md, ux-vong19-be.md, ux-vong19-dem-chu.md, ux-vong20-ton-dong.md (bảng đếm chữ chuẩn, bộ đếm web/e2e/_wordcount.py) và docs/23-chia-task.md. Kiểm cả mã web/app/phu-huynh/**, web/app/(child)/**, web/components/visual/**.
Chấm NGHIÊM, trung thực, như vòng 18: (1) bảng 10 màn: chữ/chiều cao so ngưỡng, CTA, trực quan, kết quả (đạt/một phần/chưa) + điểm /10; nêu lỗi còn nhìn thấy trong ảnh; (2) từng mục SỬA TIẾP của bạn (P0.1, P1.1–P1.8, P2.1, P2.2) đã xử lý đúng chưa (đạt/một phần/chưa, 1 dòng lý do); (3) lỗi UX luồng/a11y còn lại; (4) bất biến (đáp án không lộ ở API mode, bé tự báo ≠ ba mẹ xác nhận, hai tài khoản độc lập, không điểm tổng/xếp hạng); (5) docs/23 khớp thực tế chưa; (6) KẾT LUẬN: điểm tổng /10, sẵn sàng demo cho người dùng tự dùng chưa, và nếu CHƯA thì danh sách SỬA TIẾP ngắn theo ưu tiên (file, thay đổi, nghiệm thu). Tiếng Việt, ngắn gọn, có bảng; KHÔNG sửa file.

codex
Mình sẽ dùng skill `companion-review` để đối chiếu ảnh, bảng đo và mã nguồn với tiêu chí vòng 18. Mình chỉ đọc, giữ nguyên file và trạng thái harness.
exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command '[Console]::OutputEncoding=[Text.Encoding]::UTF8; python scripts/harness.py context; python scripts/harness.py status; Get-Content .agents/skills/companion-review/SKILL.md -Encoding UTF8; git status --short' in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 334ms:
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
?? web/lib/reader.ts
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
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "[Console]::OutputEncoding=[Text.Encoding]::UTF8; Get-Content .agents/skills/companion-review/SKILL.md,docs/reports/do-10-man-vong25.md -Encoding UTF8; rg -n 'P[012]\\.|"'^#|ngưỡng'"' docs/reports/danh-gia-codex-ux-vong18.md; rg -A15 '\"B01\"' .harness/features.json | Select-Object -First 16" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 83ms:
---
name: companion-review
description: Review an AI Companion task against its product criteria and risk boundaries, with reproducible findings and no implementation edits unless fixes are requested.
---

Read task criteria via `python scripts/harness.py context --task TASK_ID`, then inspect its changes and evidence. Use `.harness/prompts/review.md` for reporting. Review is independent of claiming or completing implementation work.

Prioritize cross-family access, child/parent privilege separation, task completion provenance, revoked/deleted memory and unvalidated model outputs when relevant. Cite the trigger, affected file and user-visible consequence for each finding. Distinguish actual test results from untested reasoning.

For an enforced read-only native pass, use `python scripts/harness.py run --provider codex --task TASK_ID --mode review`; it emits a report and does not mark the task complete. A conversation review does not automatically imply a sandbox change, so avoid modifying files in that mode.
# Đo 10 màn, vòng 25 (23/12/2026)

Bản build production: `LAC_DIST_DIR=.next-v`, BUILD_ID `1ghUSks9MDGiPxi3PCsjM`, ngày 23/12/2026. Lệnh đo: `LAC_DIST_DIR=.next-v LAC_E2E_CHROME=<chrome> python web/e2e/_wordcount.py` (máy chủ `next start` với CSDL tạm, seed demo 36 việc, Reader tắt vì không đặt `NEXT_PUBLIC_LAC_READER`).

Cách đo: chữ UI = chữ nhìn thấy kể cả thanh điều hướng, loại phần tử `data-user-text` (tên việc, biệt danh, đề bài); nội dung = phần bị loại đó. Chiều cao nội dung thật = đáy lớn nhất của các phần tử lá nhìn thấy, bỏ thanh dưới và phần tử cố định, cộng đệm đáy khung nội dung (px). Chỉ mô phỏng bằng viewport Chrome, chưa đo máy thật.

| Màn | Chữ UI + nội dung | Cao 360 | Cao 390 | Cao 1280 |
|---|---|---:|---:|---:|
| PH Hôm nay | 42 + 26 | 916 | 876 | 900 |
| PH Tiến bộ | 42 + 3 | 760 | 760 | 784 |
| PH Giao việc | 31 + 18 | 717 | 704 | 728 |
| PH Gia đình | 35 + 6 | 768 | 739 | 763 |
| PH Giao máy | 23 + 3 | 522 | 522 | 546 |
| Bé Nhà | 27 + 9 | 706 | 706 | 710 |
| Bé Hỏi bài | 17 + 0 | 522 | 522 | 546 |
| Bé Việc | 44 + 17 | 772 | 772 | 796 |
| Bé Của tớ | 30 + 0 | 543 | 543 | 567 |
| Bé Soạn cặp | 20 + 0 | 591 | 591 | 615 |

Thay đổi so với vòng 24: Reader tắt thì Nhà chỉ còn Gõ đề, Đề mẫu, Soạn cặp (31 -> 27 chữ), Hỏi bài chỉ còn Gõ đề, Đề mẫu và dòng "Đọc ảnh chưa sẵn sàng." (21 -> 17 chữ, cao 640 -> 522). Chữ các màn còn lại không đổi.

Kiểm tra (cùng một bản build): typecheck sạch; npm test 370/370; e2e: a11y_keyboard 18, child-account 28, child_ux 62, child_words 52, help_sync 9, hoi_bai_focus 9, parent_ux 152, progress_ux 36, review_fe 66, round10 6, round16 21, round2 41, round3 9, round4 7, round5 16, round6 10, round7 13, round8 19, round9 14, text200 211, ux_it_chu_a 37, ux_it_chu_giao_viec 55, ux_it_chu_hoi_bai 270, wiring 21; không ca nào fail. Luồng ảnh khi Reader bật chỉ được kiểm bằng unit test `readerReady` (chưa có e2e build bật cờ).
419:# A. Chẩn đoán hiện trạng
447:# B. Đặc tả từng màn hình
449:## Quy chuẩn áp dụng cho cả 10 màn
463:### Bảng màu trạng thái
479:## 1. PH – Hôm nay
483:### BỎ
492:### THAY BẰNG
528:### CHỮ CÒN LẠI
532:### GỌN CHIỀU DÀI
536:### NGHIỆM THU
545:## 2. PH – Tiến bộ
549:### BỎ
558:### THAY BẰNG
593:### CHỮ CÒN LẠI
597:### GỌN CHIỀU DÀI
601:### NGHIỆM THU
610:## 3. PH – Giao việc
614:### BỎ
624:### THAY BẰNG
658:### CHỮ CÒN LẠI
662:### GỌN CHIỀU DÀI
666:### NGHIỆM THU
675:## 4. PH – Gia đình
679:### BỎ
689:### THAY BẰNG
724:### CHỮ CÒN LẠI
728:### GỌN CHIỀU DÀI
732:### NGHIỆM THU
742:## 5. PH – Giao máy
746:### BỎ
753:### THAY BẰNG
782:### CHỮ CÒN LẠI
786:### GỌN CHIỀU DÀI
790:### NGHIỆM THU
798:## 6. Bé – Nhà
802:### BỎ
810:### THAY BẰNG
843:### CHỮ CÒN LẠI
847:### GỌN CHIỀU DÀI
851:### NGHIỆM THU
860:## 7. Bé – Hỏi bài
864:### BỎ
870:### THAY BẰNG
901:### CHỮ CÒN LẠI
905:### GỌN CHIỀU DÀI
909:### NGHIỆM THU
918:## 8. Bé – Việc hôm nay
922:### BỎ
930:### THAY BẰNG
960:### CHỮ CÒN LẠI
964:### GỌN CHIỀU DÀI
968:### NGHIỆM THU
977:## 9. Bé – Của tớ
981:### BỎ
991:### THAY BẰNG
1020:### CHỮ CÒN LẠI
1024:### GỌN CHIỀU DÀI
1028:### NGHIỆM THU
1037:## 10. Bé – Soạn cặp
1041:### BỎ
1049:### THAY BẰNG
1076:### CHỮ CÒN LẠI
1080:### GỌN CHIỀU DÀI
1084:### NGHIỆM THU
1093:# C. Thành phần dùng chung cần tạo
1114:### Tài sản hình ảnh
1129:# D. Biểu đồ Tiến bộ
1131:## D1. Phía ba mẹ
1168:### Trạng thái đặc biệt
1180:## D2. Phía bé
1194:# E. Sửa lỗi dữ liệu
1208:### Quy tắc chọn việc mới cho Nhà bé
1226:# F. Chỉnh `docs/23-chia-task.md`
1230:## F1. Phía ba mẹ
1242:## F2. Phía bé
1265:## F3. Ngân sách chữ đưa vào bảng kiểm
1280:### Quy tắc kiểm tự động đề xuất
1294:# G. Thứ tự triển khai — 3 đợt
1298:## Đợt 1 — Nền tảng và sửa dữ liệu
1310:## Đợt 2 — Thay giao diện 10 màn
1322:## Đợt 3 — Kiểm thử, tinh chỉnh và tài liệu
1332:### Cổng nghiệm thu cuối
1410:# Review an increment
1415:### NGHIỆM THU
1422:### NGHIỆM THU
1429:### NGHIỆM THU
1436:### NGHIỆM THU
1443:### NGHIỆM THU
1450:### NGHIỆM THU
1457:### NGHIỆM THU
1464:### NGHIỆM THU
1471:### NGHIỆM THU
1478:### NGHIỆM THU
1541:## Số từ và chiều cao (đếm cả thanh điều hướng, bỏ sr-only, aria-label, nội dung `<details>` đang gấp)
1544:## Chưa làm / lưu ý trung thực
1549:## Số từ giao diện (390×844, dữ liệu demo 36 việc, gồm thanh điều hướng)
1556:## Chưa làm / hạn chế
1565:## Số từ và chiều cao (dữ liệu demo 5 việc, đếm cả thanh điều hướng, bỏ sr-only/aria-label)
1570:## Chưa làm / lưu ý trung thực
1644:### PH1 · Khung chung và nhận diện — B01c, B05b
1972:### CHỮ CÒN LẠI
1976:### GỌN CHIỀU DÀI
1985:### CHỮ CÒN LẠI
2000:### CHỮ CÒN LẠI
2172:# Đánh giá UX/UI cuối cùng — Vòng 18
2186:## 1. Chấm từng màn hình
2208:**Tổng cộng: 4 đạt, 5 một phần, 1 chưa đạt.** Không có màn nào cho thấy tình trạng dài quá 1,5 viewport như trước. Riêng Hôm nay vượt ngưỡng riêng nghiêm ngặt hơn của đặc tả.
2210:### A. Năm màn ba mẹ
2220:### B. Năm màn bé
2234:## 2. Lỗi UX luồng và accessibility còn lại
2240:| **P1** | `ActivityChart.tsx` và `progress.module.css` cho phép cột rộng tối thiểu 20px, chế độ 30 ngày phân bổ khoảng 24px/cột. | Không đạt ngưỡng chạm 44px của đặc tả PH. |
2252:## 3. Kiểm tra bốn bất biến
2267:## 4. `docs/23-chia-task.md` có khớp thực tế không?
2288:## 5. SỬA TIẾP — Theo thứ tự ưu tiên
2294:| **P0.1** | `app/(child)/hoi-bai/useLesson.ts`, `lib/lesson-demo.ts` | Xác định rõ bản demo người dùng chạy API mode với dữ liệu seed. Kiểm bundle và phản hồi trước khi giải. | Không có đáp án chuẩn hoặc bộ chấm trong client của bản trình diễn. |
2295:| **P1.1** | `app/phu-huynh/giao-viec/page.tsx`, `giaoviec.module.css` | Đổi tiêu đề và CTA thành `Giao việc`. Giữ tên ở header, gấp xem trước, sửa tỷ lệ avatar. | ≤45 từ, ≤900px, tiêu đề một dòng, giao mẫu ≤2 chạm. |
2296:| **P1.2** | `app/(child)/page.tsx`, `nha.module.css` | Rút gọn lời chào. Giảm độ nổi của công cụ phụ. Chọn một CTA chính theo trạng thái việc. Đổi lối trợ giúp thành `Tìm người lớn`. | ≤40 từ, một CTA nổi bật, bé phân biệt được tìm người lớn và gửi yêu cầu. |
2297:| **P1.3** | `app/(child)/viec-hom-nay/page.tsx`, `components/visual/StepDots.tsx` | Thêm nhãn `Đã xác nhận` cạnh khiên, bỏ dãy chấm tổng việc nếu trùng thông tin. Dùng khiên cho nhóm đã duyệt. | Bé phân biệt được `1/5 việc` và `2/3 bước`. Hai vai dùng cùng icon xác nhận. |
2298:| **P1.4** | `app/phu-huynh/page.tsx`, `phA.module.css`, `components/visual/ListGroup.tsx` | Đổi `+2` thành `Xem thêm 2`. Thu gọn việc ưu tiên lặp, hiện hoạt động cụ thể. | ≤65 từ, ≤1.000px, tổng và bộ lọc khớp, phần tử cuối cuộn ra hoàn toàn. |
2299:| **P1.5** | `components/visual/ActivityChart.tsx`, `progress.module.css` | Cột chạm ≥44px, cuộn ngang khi cần, nhãn ≥14px, lưới phép tính tự chia theo số ô. | Hai phép tính phủ đều chiều rộng. Chạm chính xác từng ngày ở cả 7 và 30 ngày. |
2300:| **P1.6** | `app/(child)/hoi-bai/page.tsx`, `hoi.module.css` | Chuyển focus có chủ đích tới tiêu đề hoặc phần tử tương tác phù hợp. Giữ focus bàn phím rõ ràng. | Không có khung xanh bao màn khi mở bằng cảm ứng. Điều hướng bàn phím không mất vị trí. |
2301:| **P1.7** | `app/(child)/tien-bo/page.tsx`, `components/visual/GrowthPath.tsx` | Giảm khoảng cách dọc, làm rõ thứ tự ngày, kiểm tra phạm vi phép tính với PH. | ≤32 từ theo quy tắc thống nhất, ≤844px, thấy đủ hai liên kết cuối. |
2302:| **P2.1** | `app/phu-huynh/ho-so/page.tsx`, `phA.module.css`, `giao-may/page.tsx` | Tách hàng quyền, căn lại hồ sơ, bỏ Thêm bé khỏi màn chọn thiết bị khi không cần. | Hàng quyền 60–64px, vùng chạm ≥44px, bố cục không xuống dòng bất thường. |
2303:| **P2.2** | `app/(child)/chuan-bi-cap/page.tsx` | Đổi nhãn thành `Chỉ tập thử`, thống nhất cách trình bày checklist với đặc tả. | Bé nhận biết tập thử, không cập nhật việc thật, không tự xác nhận. |
2304:| **P1.8** | `e2e/child_words.e2e.py`, `progress_ux.e2e.py`, `ux_it_chu_a.e2e.py`, `ux_it_chu_giao_viec.e2e.py`, `docs/23-chia-task.md` | Dùng chung bộ đếm, cùng seed 36 việc. Báo riêng chữ giao diện và tổng chữ nhìn thấy. Cập nhật số đo mới. | Đo đủ 10 màn tại 360, 390, 1280px. Kiểm vùng cuộn thật, CTA, focus và chữ 200%. |
2308:## 6. Quyết định cuối cùng
2324:# Đánh giá UX/UI cuối cùng — Vòng 18
2338:## 1. Chấm từng màn hình
2360:**Tổng cộng: 4 đạt, 5 một phần, 1 chưa đạt.** Không có màn nào cho thấy tình trạng dài quá 1,5 viewport như trước. Riêng Hôm nay vượt ngưỡng riêng nghiêm ngặt hơn của đặc tả.
2362:### A. Năm màn ba mẹ
2372:### B. Năm màn bé
2386:## 2. Lỗi UX luồng và accessibility còn lại
2392:| **P1** | `ActivityChart.tsx` và `progress.module.css` cho phép cột rộng tối thiểu 20px, chế độ 30 ngày phân bổ khoảng 24px/cột. | Không đạt ngưỡng chạm 44px của đặc tả PH. |
2404:## 3. Kiểm tra bốn bất biến
2419:## 4. `docs/23-chia-task.md` có khớp thực tế không?
2440:## 5. SỬA TIẾP — Theo thứ tự ưu tiên
2446:| **P0.1** | `app/(child)/hoi-bai/useLesson.ts`, `lib/lesson-demo.ts` | Xác định rõ bản demo người dùng chạy API mode với dữ liệu seed. Kiểm bundle và phản hồi trước khi giải. | Không có đáp án chuẩn hoặc bộ chấm trong client của bản trình diễn. |
2447:| **P1.1** | `app/phu-huynh/giao-viec/page.tsx`, `giaoviec.module.css` | Đổi tiêu đề và CTA thành `Giao việc`. Giữ tên ở header, gấp xem trước, sửa tỷ lệ avatar. | ≤45 từ, ≤900px, tiêu đề một dòng, giao mẫu ≤2 chạm. |
2448:| **P1.2** | `app/(child)/page.tsx`, `nha.module.css` | Rút gọn lời chào. Giảm độ nổi của công cụ phụ. Chọn một CTA chính theo trạng thái việc. Đổi lối trợ giúp thành `Tìm người lớn`. | ≤40 từ, một CTA nổi bật, bé phân biệt được tìm người lớn và gửi yêu cầu. |
2449:| **P1.3** | `app/(child)/viec-hom-nay/page.tsx`, `components/visual/StepDots.tsx` | Thêm nhãn `Đã xác nhận` cạnh khiên, bỏ dãy chấm tổng việc nếu trùng thông tin. Dùng khiên cho nhóm đã duyệt. | Bé phân biệt được `1/5 việc` và `2/3 bước`. Hai vai dùng cùng icon xác nhận. |
2450:| **P1.4** | `app/phu-huynh/page.tsx`, `phA.module.css`, `components/visual/ListGroup.tsx` | Đổi `+2` thành `Xem thêm 2`. Thu gọn việc ưu tiên lặp, hiện hoạt động cụ thể. | ≤65 từ, ≤1.000px, tổng và bộ lọc khớp, phần tử cuối cuộn ra hoàn toàn. |
2451:| **P1.5** | `components/visual/ActivityChart.tsx`, `progress.module.css` | Cột chạm ≥44px, cuộn ngang khi cần, nhãn ≥14px, lưới phép tính tự chia theo số ô. | Hai phép tính phủ đều chiều rộng. Chạm chính xác từng ngày ở cả 7 và 30 ngày. |
2452:| **P1.6** | `app/(child)/hoi-bai/page.tsx`, `hoi.module.css` | Chuyển focus có chủ đích tới tiêu đề hoặc phần tử tương tác phù hợp. Giữ focus bàn phím rõ ràng. | Không có khung xanh bao màn khi mở bằng cảm ứng. Điều hướng bàn phím không mất vị trí. |
2453:| **P1.7** | `app/(child)/tien-bo/page.tsx`, `components/visual/GrowthPath.tsx` | Giảm khoảng cách dọc, làm rõ thứ tự ngày, kiểm tra phạm vi phép tính với PH. | ≤32 từ theo quy tắc thống nhất, ≤844px, thấy đủ hai liên kết cuối. |
2454:| **P2.1** | `app/phu-huynh/ho-so/page.tsx`, `phA.module.css`, `giao-may/page.tsx` | Tách hàng quyền, căn lại hồ sơ, bỏ Thêm bé khỏi màn chọn thiết bị khi không cần. | Hàng quyền 60–64px, vùng chạm ≥44px, bố cục không xuống dòng bất thường. |
2455:| **P2.2** | `app/(child)/chuan-bi-cap/page.tsx` | Đổi nhãn thành `Chỉ tập thử`, thống nhất cách trình bày checklist với đặc tả. | Bé nhận biết tập thử, không cập nhật việc thật, không tự xác nhận. |
2456:| **P1.8** | `e2e/child_words.e2e.py`, `progress_ux.e2e.py`, `ux_it_chu_a.e2e.py`, `ux_it_chu_giao_viec.e2e.py`, `docs/23-chia-task.md` | Dùng chung bộ đếm, cùng seed 36 việc. Báo riêng chữ giao diện và tổng chữ nhìn thấy. Cập nhật số đo mới. | Đo đủ 10 màn tại 360, 390, 1280px. Kiểm vùng cuộn thật, CTA, focus và chữ 200%. |
2460:## 6. Quyết định cuối cùng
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

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "[Console]::OutputEncoding=[Text.Encoding]::UTF8; python scripts/harness.py context --task B01; Get-Content .harness/prompts/review.md -Encoding UTF8; Get-Content docs/reports/danh-gia-codex-ux-vong18.md -Encoding UTF8 | Select-Object -Skip 2338 -First 20; rg -n '"'^#|vòng 25|370/|Reader'"' docs/23-chia-task.md | Select-Object -Last 26; rg -n '"'^#|ngưỡng'"' docs/reports -g \"ux-vong19*\" -g \"ux-vong20*\"" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 281ms:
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
577:| PH Hôm nay | 65 | 1.000 px | 41+23 (vòng 20) → 42 từ (+26 tên việc, tên bé) · 876 px ở 390, 916 px ở 360 (vòng 25; vòng 21 đã gọn khoảng cách; bộ đếm mới tính cả chữ aria-hidden nhìn thấy) |
578:| PH Tiến bộ | 55 | 950 px | 42 từ (+3) · 760 px (vòng 25; cách đo ghi trong docs/reports/do-10-man-vong25.md) |
579:| PH Giao việc | 45 | 900 px | 31 từ (+18 tên việc, tên bé) · 704 px (vòng 25, 390) |
580:| PH Gia đình | 45 | 900 px | 35 từ (+6 tên bé) · 739 px (vòng 25, 390) |
581:| PH Giao máy | 32 | 844 px | 23 từ (+3) · 522 px (vòng 25) |
586:### PH1 · Khung chung và nhận diện — B01c, B05b
611:### PH2 · Hôm nay — B01c, B11b
648:### PH3 · Giao việc và phản hồi — B07a, B07b
678:### PH4 · Tiến bộ — B01c, B17f khi được duyệt
717:### PH5 · Gia đình, tài khoản và giao máy — B05b, B05c
763:### Bảng kiểm trước khi bàn giao
795:## Thành phần dùng chung
820:## Giao diện của bé 8–12 tuổi · Hướng dẫn triển khai từng màn
824:### Thứ tự code và phạm vi bàn giao
843:| Bé Nhà | 40 | 844 px | 27 từ (+9 nội dung người dùng; Reader tắt, không còn Chụp bài/Chọn ảnh) · 706 px (vòng 25) |
844:| Bé Hỏi bài | 24 | 844 px | 17 từ (bước chọn cách hỏi, Reader tắt) · 522 px (vòng 25). Các bước sau 13–43 từ (`ux_it_chu_hoi_bai`) |
845:| Bé Việc | 50 | 1.050 px | 41 từ (+17 nội dung người dùng; gồm nhãn "Tất cả các ngày" ×2) · 772 px (vòng 25) |
846:| Bé Của tớ | 32 | 844 px | 30 từ (bỏ số ngày khỏi nhãn mầm, tiêu đề "Những ngày tớ học" chỉ cho trình đọc màn hình; đếm cả chữ aria-hidden) · 543 px (vòng 25) |
847:| Bé Soạn cặp | 35 | 844 px | 20 từ (29 khi tập thử) · 591 px (vòng 25) |
852:### BE01–04 · Khung chung, trang Nhà và Lạc
915:### BE05 · Hỏi bài, camera và xác nhận đề
945:### BE06–07 · Việc hôm nay, soạn cặp và xin giúp
1010:### BE08–13 · Giải Toán từng bước và phản hồi của Lạc
1053:### BE14–17 · Của tớ, lời nhắn và kết nối với ba mẹ
1102:### BE18 · Bảng kiểm để bàn giao từng lượt
1147:**Vòng 24 (23/12).** Hỏi bài: chưa có Reader thật nên nút chính của màn chọn là **Gõ đề**; **Chụp bài**/**Chọn ảnh** thành hàng phụ kèm dòng "Đọc ảnh chưa sẵn sàng." (Hỏi bài 21 chữ UI, ngân sách 24). Điểm nối cho Reader của người B/C: `web/lib/reader.ts` (`readerReady(mode)`); khi Reader gọi `acceptExtraction()` thật thì build với `NEXT_PUBLIC_LAC_READER=1` để trả Chụp bài làm nút chính (bản demo luôn coi là sẵn sàng vì có luồng đọc giả lập). Luồng sau ảnh (`photoFail`, `photoPick`, `photoCheck`) giữ nguyên để B/C nối. Yêu cầu giúp ở Hỏi bài chỉ lưu cục bộ nên đã bỏ lời hứa "ba mẹ thấy khi mở app", bỏ cờ `askedAdult`, thay bằng "Con nói với người lớn ở gần nhé."; chỉ việc được giao mới có "Báo ba mẹ" qua máy chủ. e2e mới `help_sync` (9 ca): hai ngữ cảnh trình duyệt độc lập, bé báo giúp thì ba mẹ thấy ở Hôm nay và nhật ký việc, bé hết cần giúp thì ba mẹ thấy "Con không còn cần giúp". `hoi_bai_focus` thêm kiểm khung focus ngay lần đầu vào Hỏi bài (chạm, chuột, vào thẳng). `text200` thêm các bước sâu ở 360/390: PIN bé, PIN ba mẹ (trống và sau khi sai), Hỏi bài (chọn cách hỏi, Gõ đề, Xem lại đề, chọn phép, tính kết quả), việc theo bước, ba mẹ xác nhận việc (211 ca); bộ lọc điều khiển bỏ nội dung `<details>` đang gấp. `_wordcount.py` đo lại mốc 1280 cùng 360/390 và đo chiều cao nội dung thật. Vẫn chưa thử trên điện thoại thật với bàn phím ảo, chưa B01e.
docs/reports\ux-vong20-ton-dong.md:1:# Vòng 20: xử lý tồn đọng sau vòng 19
docs/reports\ux-vong20-ton-dong.md:5:## 1. BE11, gợi ý ≤ 8 từ mỗi lượt
docs/reports\ux-vong20-ton-dong.md:13:## 2. data-user-text ở màn ba mẹ
docs/reports\ux-vong20-ton-dong.md:34:## 3. Tìm người lớn
docs/reports\ux-vong20-ton-dong.md:37:## 4. Soạn cặp tập thử
docs/reports\ux-vong20-ton-dong.md:40:## Kiểm
docs/reports\ux-vong19-dem-chu.md:1:# Vòng 19 · Đếm chữ chuẩn, biểu đồ Tiến bộ ba mẹ
docs/reports\ux-vong19-dem-chu.md:5:## Bảng đếm chữ chuẩn (từ giao diện + nội dung người dùng · cao px; 360 / 390 / 1280)
docs/reports\ux-vong19-dem-chu.md:20:"≤ viewport" nghĩa là nội dung nằm gọn trong màn hình, không cuộn. Không hạ ngưỡng F3 nào. Số cũ 18 (Của tớ) và 21 (PH Tiến bộ) thay bằng 27 và 35 theo cách đếm chuẩn.
docs/reports\ux-vong19-dem-chu.md:22:## Đã làm
docs/reports\ux-vong19-dem-chu.md:24:- Bộ đếm chung thay cách đếm riêng trong `child_words`, `progress_ux`, `ux_it_chu_a`, `ux_it_chu_giao_viec`, `ux_it_chu_hoi_bai` (không đổi ngưỡng, hoi_bai tính đề bài và bàn phím số là nội dung người dùng như trước). `parent_ux` không có ca đếm chữ.
docs/reports\ux-vong19-dem-chu.md:27:## Kết quả kiểm
docs/reports\ux-vong19-dem-chu.md:30:## Ghi nhận trung thực
docs/reports\ux-vong19-dem-chu.md:31:- child_words FAIL "Nhà: Lạc 128-144px": ảnh Lạc đo 120 px (thay đổi bên màn bé, ngoài phạm vi). Không nới ngưỡng.
docs/reports\ux-vong19-be.md:1:# Vòng 19 — phía bé (sửa theo đánh giá Astra vòng 18)
docs/reports\ux-vong19-be.md:5:## P0.1 — Chạy demo ở API mode (đáp án ở máy chủ)
docs/reports\ux-vong19-be.md:12:## Đã sửa
docs/reports\ux-vong19-be.md:25:## e2e đã chỉnh (giữ ý nghĩa, không hạ ngưỡng)
docs/reports\ux-vong19-be.md:32:## Kết quả kiểm (chạy thật, tuần tự, sau khi các tiến trình e2e khác dừng)
docs/reports\ux-vong19-be.md:50:## Hạn chế còn lại
docs/reports\ux-vong19-ba-me.md:1:# UX vòng 19 — Phía ba mẹ
docs/reports\ux-vong19-ba-me.md:5:## Đã sửa
docs/reports\ux-vong19-ba-me.md:11:## Số đo (build mới, dữ liệu demo)
docs/reports\ux-vong19-ba-me.md:12:| Màn | Từ / ngưỡng | Cao / ngưỡng |
docs/reports\ux-vong19-ba-me.md:19:## Kiểm
docs/reports\ux-vong19-ba-me.md:23:## Sửa test (giữ ý nghĩa kiểm, đổi theo giao diện mới)
docs/reports\ux-vong19-ba-me.md:28:## Hạn chế

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command '[Console]::OutputEncoding=[Text.Encoding]::UTF8; Get-Content docs/reports/ux-vong19-ba-me.md,docs/reports/ux-vong19-be.md,docs/reports/ux-vong19-dem-chu.md,docs/reports/ux-vong20-ton-dong.md -Encoding UTF8 | Where-Object {$_ -match '"'"'^[-*]|''^Bộ|''^Dùng'"'}; Get-Content docs/23-chia-task.md -Encoding UTF8 | Select-Object -Skip 569 -First 19; Get-Content web/e2e/_wordcount.py -Encoding UTF8 | Select-Object -First 82" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 95ms:
- **Giao việc**: tiêu đề "Giao việc" một dòng; tên bé chỉ còn ở đầu trang và nút "Giao cho <tên>" (tên dài cắt "…"); xem trước gấp sẵn, mở bằng 1 chạm, ảnh đúng tỷ lệ; việc gần đây còn 2 chip trên một hàng, không bị cắt; bớt viền (nền nhạt thay viền).
- **Hôm nay**: việc ưu tiên không lặp trong danh sách (tiêu đề nhóm "Việc khác", huy hiệu = số việc còn lại; đang lọc đúng nhóm của nó thì ẩn thẻ, danh sách hiện đủ); "+2" thành nút liên kết "Xem thêm N" (prop `moreLabel` của `ListGroup`; phía bé giữ "+N"); dòng hoạt động cụ thể ("An báo xong 20:15" / "Đã xác nhận 20:15"); chấm bước cỡ vừa (≥16px).
- **Gia đình**: ba quyền gom một thẻ, hàng 62px có đường ngăn; ⓘ 44×44; tên bé một dòng, tuổi nằm dưới; "Thêm bé" thành liên kết phụ. **Giao máy**: bỏ "Thêm bé"; nút Tiếp tục khóa có chữ/nền tương phản ≥4,5:1; thẻ chọn cao hơn bớt khoảng trống.
- Icon xác nhận ba mẹ vốn đã là khiên ở mọi chỗ phía ba mẹ; giữ nguyên.
- parent_ux: xem trước phải bấm mở; kiểm tên bé ở đầu trang + nút giao thay vì trong xem trước; "5 mục" thành "4 mục" cộng thẻ ưu tiên; "+2" thành "Xem thêm 1" kèm kiểm không lặp việc ưu tiên và không viền đứt; regex hoạt động gần nhất theo mẫu "<tên> … giờ".
- round16: tiêu đề "Giao việc cho Bo/Ann" thành tiêu đề "Giao việc" cộng kiểm ô chọn con đúng.
- Thêm kiểm mới vào ux_it_chu_a (không lặp, Xem thêm, hoạt động cụ thể, chấm ≥16px, phần tử cuối không bị thanh dưới che, hàng quyền 60–64, ⓘ ≥44, tên một dòng, Thêm bé phụ, Giao máy không có Thêm bé, tương phản nút khóa) và ux_it_chu_giao_viec (tiêu đề một dòng, tên ≤2 lần, xem trước gấp/1 chạm/không méo, chip không bị cắt).
- Chỉ còn 2 việc gần đây (đổi từ 3) để vừa một hàng ở 360px.
- Ảnh full-page vẫn hiện thanh dưới đè lên cuối trang do chụp toàn trang; phép kiểm cuộn thật xác nhận phần tử cuối không bị che.
- Chưa thử trên thiết bị thật, chưa đo chữ 200% ngoài kiểm không tràn ngang.
- Bất biến giữ nguyên (quyền server, PIN/tab-identity, xóa nhiều bước, chống giao nhầm trẻ, bé tự báo khác xác nhận); không sửa phần bé, biểu đồ, StepDots.
- Không có file `.env*`. `web/next.config.mjs` đặt `NEXT_PUBLIC_LAC_MODE ?? "api"`, `lib/api-client.ts` (`appMode`) và `useLesson.ts` chỉ vào chế độ demo cục bộ khi cờ `=== "demo"` được đặt rõ.
- Kiểm bản dev đang chạy ở cổng 3000: `appMode` được biên dịch thành hằng `"api"` (nhánh demo bị loại), và không có chunk nào chứa `demoEngine` hay `lesson-demo`. Bản build `.next/static` cũng không chứa chúng. Không thêm đường lộ đáp án mới.
- **Cách chạy demo ở API mode:** `cd web && npm run seed:demo` (CSDL giả, bé `demo-be`/`1357`, ba mẹ `demo-phuhuynh`/`246810`), rồi `npm run dev` hoặc `npm run build && npm start`, **không** đặt `NEXT_PUBLIC_LAC_MODE`. Chỉ đặt `NEXT_PUBLIC_LAC_MODE=demo` khi cố ý chạy bản offline không máy chủ (khi đó việc chấm chạy ở trình duyệt, không dùng để chứng minh đáp án được bảo vệ).
- Chưa làm: không quét bundle bằng công cụ riêng ngoài việc đọc chunk dev và `grep` thư mục build.
- `child_ux`: nhãn tập thử `Không báo ba mẹ` thành `Chỉ tập thử` (cùng ý: lượt tập không báo ba mẹ).
- `child_words`: chip tập thử đổi tên tương ứng. Ngưỡng Nhà (Lạc 128–144, ≤40 từ, một nút nền đặc) giữ nguyên; tôi đặt lại Lạc 128 px để đạt.
- `progress_ux`: liên kết `Cần giúp` thành `Tìm người lớn` ở màn Của tớ; thêm kiểm: 7 ô nằm một hàng, x tăng dần; hai liên kết cuối không bị thanh dưới che; thêm biến `LAC_E2E_OUT` cho thư mục ảnh (mặc định như cũ).
- `ux_it_chu_hoi_bai`: thêm kiểm: đổi bước bằng chạm thì focus ở H1 và không có khung focus.
- “Tìm người lớn” vẫn dẫn tới trang chỉ dẫn `/gioi-thieu#can-giup`; chưa có màn riêng. Lạc không tự gọi ai (nói rõ ở trang đó).
- Trong hàng việc, tiến độ bước vẫn là số `2/3` (không có chấm) để giữ đủ chỗ cho tên việc; chỉ thẻ ưu tiên dùng StepDots.
- “Soạn cặp tập thử” vẫn hiện cả 5 ô cùng lúc (đặc tả gốc chỉ hiện bước hiện tại); chưa đổi vì e2e và thao tác chạm dựa vào lưới.
- Đường mầm chạm 44 px (không phải 48 px theo bản đặc tả cũ); nhãn ngày 14 px.
- Ảnh full-page không phản ánh vùng cuộn trong `main`; hai liên kết cuối của Của tớ nằm cách thanh dưới 200 px (đã kiểm bằng tọa độ).
Bộ đếm duy nhất: `web/e2e/_wordcount.py` (quy tắc ở docs/23, bảng kiểm). Chạy: `python e2e/_wordcount.py` sau `npm run build`. Dữ liệu: `npm run seed:demo` (36 việc), tài khoản giả. Số từ giống nhau ở 360, 390 và 1280.
- Biểu đồ: vùng chạm mỗi cột đo 44 × 216 px ở 7 và 30 ngày (30 ngày cuộn ngang trong khung, trang không tràn); nhãn trục, số dưới phép tính 14 px; lưới ô phép tính tự chia (2 ô phủ đều 174 + 174 px ở 390, không còn khoảng trắng).
- Bộ đếm chung thay cách đếm riêng trong `child_words`, `progress_ux`, `ux_it_chu_a`, `ux_it_chu_giao_viec`, `ux_it_chu_hoi_bai` (không đổi ngưỡng, hoi_bai tính đề bài và bàn phím số là nội dung người dùng như trước). `parent_ux` không có ca đếm chữ.
- Docs: xem `ux-it-chu-docs.md`. Ảnh: `docs/reports/ux-it-chu-sau2/` (ph-tien-bo 390, 1280, 30 ngày).
- child_words FAIL "Nhà: Lạc 128-144px": ảnh Lạc đo 120 px (thay đổi bên màn bé, ngoài phạm vi). Không nới ngưỡng.
- PH Hôm nay cao 1.045 px (> 1.000 px). Màn không thuộc phạm vi này.
- Tên bé ở màn ba mẹ chưa có `data-user-text`, số từ UI ba mẹ hơi cao hơn thực tế.
- Khi chạy, một agent khác build lại `.next` giữa chừng làm bộ đếm gặp trang lỗi; đã đo lại sau khi build ổn định.
- `web/server/learning/lesson-content.ts`: viết lại bốn mức gợi ý và lời giải của câu kiểm tra hiểu nhẹ. Mức 1–3 mỗi mức ≤ 8 từ; mức 4 tối đa 2 câu ngắn (phần tính, rồi “Vậy kết quả là …”). Đếm từ: cụm có chữ hoặc số, ký hiệu phép tính không tính.
- `web/lib/math.ts`: gợi ý chủ đề phép trừ rút từ 9 xuống 6 từ.
- Giữ nguyên: mức 1–3 không chứa kết quả (test M-10), đáp án và nội dung dạy chỉ ở máy chủ, máy chủ chấm, giới hạn dò.
- Thay đổi sư phạm nhỏ: ví dụ tương tự bỏ cụm “không phải đáp án của con” (quá dài), chỉ còn “Ví dụ: …”; mức 3 của bước “Tách b thành …” bỏ vế “Tính với … trước”.
- Test mới: `web/tests/server-ui-round19.test.ts` (mọi đề trong kho, cả hai kỹ năng, và câu kiểm tra hiểu nhẹ).
- Bộ chặn bundle (`server-ui-round16-lesson.test.ts`, `round16.e2e.py`, `ux_it_chu_hoi_bai.e2e.py`): giữ mọi chuỗi cũ, thêm các chuỗi mới (“Tính từng bước nhỏ”, “Gộp 3 và 2”, “Bớt 3 khỏi 7”, “Ví dụ: 2 bóng thêm 1”, “Dùng phép cộng”, “Đề cho số nào”). Không hạ kiểm tra.
- `npm test`: 368 đạt, 1 bỏ qua (bundle không có `.next/static`), 0 lỗi. `npm run typecheck` sạch.
- Build riêng ở thư mục `.next-r20` (thêm `distDir: process.env.LAC_DIST_DIR || ".next"` vào `web/next.config.mjs`, mặc định không đổi). KHÔNG đụng `.next`.
- e2e chạy tuần tự trên bản build riêng: `ux_it_chu_hoi_bai` 251/251, `round16` 21/21, đếm chữ chuẩn (bảng trên). Các e2e khác xem báo cáo của lượt giao việc.
| Trạng thái trống | Hình Lạc + 1 nút. Không đoạn văn, không số 0 giả |
| Đề toán, đồng ý, xác nhận xóa | Giữ đủ nghĩa. Ngân sách chữ chỉ áp cho giao diện mặc định |

**Ngân sách chữ và chiều cao (390 × 844, dữ liệu demo, tính cả thanh điều hướng)**

| Màn | Từ tối đa | Cao tối đa | Đã đo |
|---|---:|---:|---|
| PH Hôm nay | 65 | 1.000 px | 41+23 (vòng 20) → 42 từ (+26 tên việc, tên bé) · 876 px ở 390, 916 px ở 360 (vòng 25; vòng 21 đã gọn khoảng cách; bộ đếm mới tính cả chữ aria-hidden nhìn thấy) |
| PH Tiến bộ | 55 | 950 px | 42 từ (+3) · 760 px (vòng 25; cách đo ghi trong docs/reports/do-10-man-vong25.md) |
| PH Giao việc | 45 | 900 px | 31 từ (+18 tên việc, tên bé) · 704 px (vòng 25, 390) |
| PH Gia đình | 45 | 900 px | 35 từ (+6 tên bé) · 739 px (vòng 25, 390) |
| PH Giao máy | 32 | 844 px | 23 từ (+3) · 522 px (vòng 25) |

Số đo chuẩn do bộ đếm `web/e2e/_wordcount.py`, cùng seed `npm run seed:demo` 36 việc, số từ giống nhau ở 360 / 390 / 1280. Tên bé trên màn ba mẹ chưa gắn `data-user-text` nên nằm trong số từ giao diện. Bảng đầy đủ: `docs/reports/ux-vong19-dem-chu.md`.

<a id="ph1"></a>
### PH1 · Khung chung và nhận diện — B01c, B05b

| Phần | Quy cách |
"""
Bộ đếm chữ DUY NHẤT cho mọi ca nghiệm thu "ít chữ" (docs/23-chia-task.md, bảng kiểm; F3). Dùng chung, không tự chế cách đếm riêng.

Quy tắc đếm (chuẩn):
  1. Chỉ tính chữ NGƯỜI DÙNG THẤY: bỏ phần tử display:none, visibility:hidden, hidden, opacity:0, nội dung <details> đang gấp (checkVisibility),
     `.sr-only`/`.skip`/phần tử bị cắt <=1px, <script>/<style>/<svg>/<noscript>, thông báo định tuyến của Next.
     aria-hidden KHÔNG loại (chữ nhìn thấy vẫn đếm). Giá trị ô nhập (input/textarea, không phải mật khẩu) đếm vào user_content_words.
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
    if (e.hidden) return;  // aria-hidden KHÔNG loại: chữ trang trí nhìn thấy vẫn là chữ mắt người đọc (GrowthPath, nhãn ngày).
    if (e.classList.contains('sr-only') || e.classList.contains('skip')) return;
    if (tag === 'OPTION') { if (e.selected) emit(inUser || e.matches(userSel) ? user : ui, ' ' + e.textContent + ' '); return; }
    if (tag === 'SELECT') { for (const o of e.options) if (o.selected) emit(inUser || o.matches(userSel) ? user : ui, ' ' + o.textContent + ' '); return; }
    if (tag === 'TEXTAREA' || (tag === 'INPUT' && !['checkbox', 'radio', 'button', 'submit', 'hidden', 'file', 'range'].includes(e.type))) {
      // Nội dung ô nhập (điền sẵn) nhìn thấy được nhưng do người dùng/dữ liệu tạo: đếm vào user_content. Không tính placeholder, ô mật khẩu.
      if (e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) && e.type !== 'password' && e.value) { user.push('\\n' + e.value + '\\n'); }
      return;
    }
    if (tag === 'INPUT') return;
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
SIZES = [(360, 780), (390, 844), (1280, 800)] + ([(768, 1024)] if os.environ.get("LAC_WC_768") == "1" else [])
PARENT = [("PH Hôm nay", "/phu-huynh"), ("PH Tiến bộ", "/phu-huynh/tien-bo"), ("PH Giao việc", "/phu-huynh/giao-viec"),
          ("PH Gia đình", "/phu-huynh/ho-so"), ("PH Giao máy", "/phu-huynh/giao-may")]
CHILD = [("Bé Nhà", "/"), ("Bé Hỏi bài", "/hoi-bai"), ("Bé Việc", "/viec-hom-nay"), ("Bé Của tớ", "/tien-bo"), ("Bé Soạn cặp", "/chuan-bi-cap")]
# Chiều cao NỘI DUNG THẬT, không phải chiều cao khung: đáy lớn nhất của các phần tử nhìn thấy, không cố định/dính (thanh điều hướng, nút nổi),
# không tính nền phủ (phần tử cao bằng khung nhìn). Nhờ vậy 768x1024 và 1280x800 không bị đo thành "1024/800" chỉ vì khung cao.

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "[Console]::OutputEncoding=[Text.Encoding]::UTF8; Get-Content docs/23-chia-task.md -Encoding UTF8 | Select-Object -Skip 571 -First 17; Get-Content docs/reports/ux-vong20-ton-dong.md -Encoding UTF8 | Select-Object -Last 9; rg -n 'readerReady|focus\\(|Chỉ tập|Đã xác nhận|Tìm người|slice\\(|aria-label|disabled' 'web/app/(child)/page.tsx' 'web/app/(child)/hoi-bai/page.tsx' 'web/app/(child)/chuan-bi-cap/page.tsx' 'web/app/(child)/viec-hom-nay/page.tsx' web/components/visual -g \"*.tsx\"" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 88ms:

**Ngân sách chữ và chiều cao (390 × 844, dữ liệu demo, tính cả thanh điều hướng)**

| Màn | Từ tối đa | Cao tối đa | Đã đo |
|---|---:|---:|---|
| PH Hôm nay | 65 | 1.000 px | 41+23 (vòng 20) → 42 từ (+26 tên việc, tên bé) · 876 px ở 390, 916 px ở 360 (vòng 25; vòng 21 đã gọn khoảng cách; bộ đếm mới tính cả chữ aria-hidden nhìn thấy) |
| PH Tiến bộ | 55 | 950 px | 42 từ (+3) · 760 px (vòng 25; cách đo ghi trong docs/reports/do-10-man-vong25.md) |
| PH Giao việc | 45 | 900 px | 31 từ (+18 tên việc, tên bé) · 704 px (vòng 25, 390) |
| PH Gia đình | 45 | 900 px | 35 từ (+6 tên bé) · 739 px (vòng 25, 390) |
| PH Giao máy | 32 | 844 px | 23 từ (+3) · 522 px (vòng 25) |

Số đo chuẩn do bộ đếm `web/e2e/_wordcount.py`, cùng seed `npm run seed:demo` 36 việc, số từ giống nhau ở 360 / 390 / 1280. Tên bé trên màn ba mẹ chưa gắn `data-user-text` nên nằm trong số từ giao diện. Bảng đầy đủ: `docs/reports/ux-vong19-dem-chu.md`.

<a id="ph1"></a>
### PH1 · Khung chung và nhận diện — B01c, B05b

| Phần | Quy cách |
Màn mới `web/app/(child)/gioi-thieu/nguoi-lon/page.tsx` (+ `nguoi-lon.module.css`): một hình bàn tay giơ, một dòng “Gọi ba mẹ hoặc thầy cô”, nút “Quay lại”. Không gửi yêu cầu. Hai lối “Tìm người lớn” ở Nhà và Của tớ trỏ tới đây. “Cần giúp” trong từng việc không đổi. Mục `#can-giup` ở `/gioi-thieu` còn nguyên.

## 4. Soạn cặp tập thử
Giữ lưới 5 ô hiện cùng lúc, không đổi code. Lý do: bé thấy đủ 5 món và tiến độ 0/5 ngay, ít bước hơn, khớp khung việc thật. Đặc tả BE07 ghi lại quyết định.

## Kiểm
- `npm test`: 368 đạt, 1 bỏ qua (bundle không có `.next/static`), 0 lỗi. `npm run typecheck` sạch.
- Build riêng ở thư mục `.next-r20` (thêm `distDir: process.env.LAC_DIST_DIR || ".next"` vào `web/next.config.mjs`, mặc định không đổi). KHÔNG đụng `.next`.
- e2e chạy tuần tự trên bản build riêng: `ux_it_chu_hoi_bai` 251/251, `round16` 21/21, đếm chữ chuẩn (bảng trên). Các e2e khác xem báo cáo của lượt giao việc.
web/app/(child)/viec-hom-nay/page.tsx:33:  const todayShown = g.today.slice(0, limit);
web/app/(child)/viec-hom-nay/page.tsx:53:              <span className={css.sumCount} role="img" aria-label={`Ba mẹ đã xác nhận ${prog.confirmed} trên ${prog.total} việc hôm nay`}>
web/app/(child)/page.tsx:12:import { readerReady } from "@/lib/reader";
web/app/(child)/page.tsx:17:const shortDate = (d: string) => d.split("-").reverse().slice(0, 2).join("/");
web/app/(child)/page.tsx:22:  const photoOk = (mode === "demo" || consent.photo) && readerReady(mode);
web/app/(child)/page.tsx:39:      <section className={css.hero} aria-label="Lạc">
web/app/(child)/page.tsx:64:            <Link className={css.list} href="/viec-hom-nay" aria-label={`Việc hôm nay, ${count} việc`}>
web/app/(child)/page.tsx:73:        <Link className={css.list} href="/viec-hom-nay" aria-label="Việc hôm nay"><Icon name="tasks" size={24} />Việc hôm nay<Icon name="chevron" size={18} /></Link>
web/app/(child)/page.tsx:76:      <section className={css.tools} aria-label="Công cụ">
web/app/(child)/page.tsx:79:            <IllustratedAction href="/hoi-bai?anh=chup" illustration="camera" label="Chụp bài" aria-label="Chụp bài hỏi Lạc"
web/app/(child)/page.tsx:82:            <IllustratedAction href="/hoi-bai?go=1" illustration="pencil" label="Gõ đề" aria-label="Gõ đề bài" className={hasTop ? css.t2 : css.t3} />
web/app/(child)/page.tsx:85:          <IllustratedAction href="/hoi-bai?go=1" illustration="pencil" label="Gõ đề" aria-label="Gõ đề bài cho Lạc"
web/app/(child)/page.tsx:90:          : <IllustratedAction href="/hoi-bai?mau=1" illustration="math-blocks" label="Đề mẫu" aria-label="Xem đề mẫu" className={css.t3} />}
web/app/(child)/page.tsx:91:        <IllustratedAction href="/chuan-bi-cap" illustration="bag" label="Soạn cặp" aria-label="Tự soạn cặp" className={css.t3} />
web/app/(child)/page.tsx:95:        <Link href="/gioi-thieu" aria-label="Lạc là trợ lý AI, không phải người thật. Lạc là ai? Ba mẹ thấy gì?"><Icon name="info" size={22} />Lạc là AI</Link>
web/app/(child)/page.tsx:96:        <Link href="/gioi-thieu/nguoi-lon"><Icon name="hand" size={22} />Tìm người lớn</Link>
web/app/(child)/chuan-bi-cap/page.tsx:23:/** Nhãn ngắn cho ô đồ vật; bước riêng của ba mẹ cắt còn 3 từ. Tên đầy đủ nằm ở aria-label. */
web/app/(child)/chuan-bi-cap/page.tsx:83:  // Cùng nhãn, cùng hành vi với màn Việc: mở màn "Tìm người lớn", không gửi gì cho ba mẹ.
web/app/(child)/chuan-bi-cap/page.tsx:92:  const tag = <span className={css.tag}><Icon name="play" size={16} />Chỉ tập thử</span>;
web/app/(child)/chuan-bi-cap/page.tsx:108:            {todayTask && <Link className="btn block" href={`/viec-hom-nay/${todayTask.id}`} aria-label="Mở việc ba mẹ giao">Mở việc</Link>}
web/app/(child)/chuan-bi-cap/page.tsx:114:              <Link className={css.today} href={`/viec-hom-nay/${todayTask.id}`} aria-label="Mở việc ba mẹ giao" data-testid="cap-today">
web/app/(child)/chuan-bi-cap/page.tsx:137:              <IllustratedAction illustration="star" label={capTasks.length ? "Chỉ tập thử" : "Tập thử"} variant={capTasks.length ? "plain" : "primary"} className={css.wide}
web/app/(child)/chuan-bi-cap/page.tsx:138:                aria-label={capTasks.length ? "Chỉ tập thử" : "Tập thử"} onClick={start} />
web/app/(child)/chuan-bi-cap/page.tsx:160:                <button type="button" aria-pressed={s.done} aria-label={`${s.label}${s.done ? ", đã xong" : ""}`} onClick={() => toggle(s.id)}
web/app/(child)/chuan-bi-cap/page.tsx:172:              ? <IllustratedAction illustration="bulb" label={hintOpen === current.id ? "Ẩn" : "Gợi ý"} aria-label={hintOpen === current.id ? "Ẩn gợi ý" : "Gợi ý thêm"} aria-expanded={hintOpen === current.id} onClick={() => toggleHint(current.id)} />
web/app/(child)/chuan-bi-cap/page.tsx:174:            <IllustratedAction illustration="raised-hand" variant="soft" label="Tìm người lớn"
web/app/(child)/chuan-bi-cap/page.tsx:175:              aria-label="Tìm người lớn" onClick={findAdult} />
web/app/(child)/chuan-bi-cap/page.tsx:176:            <IllustratedAction illustration="stop" label="Dừng" aria-label="Dừng hướng dẫn" onClick={() => finish("ended")} />
web/app/(child)/hoi-bai/page.tsx:17:import { readerReady } from "@/lib/reader";
web/app/(child)/hoi-bai/page.tsx:58:        <Link href="/" className={css.back} aria-label="Quay lại"><Icon name="back" /></Link>
web/app/(child)/hoi-bai/page.tsx:60:        {onHelp && <button type="button" className={css.iconBtn} aria-label="Gọi người lớn" onClick={onHelp}><Icon name="help" /></button>}
web/app/(child)/hoi-bai/page.tsx:61:        {onStop && <button type="button" className={css.stop} aria-label="Dừng" onClick={onStop}><Icon name="pause" /><span className={css.stopTxt}>Dừng</span></button>}
web/app/(child)/hoi-bai/page.tsx:77:  const photoOn = consent.photo && readerReady(store.mode); // Reader tắt thì không dẫn bé vào ảnh
web/app/(child)/hoi-bai/page.tsx:120:      const title = q.question.length > 34 ? q.question.slice(0, 33) + "…" : q.question;
web/app/(child)/hoi-bai/page.tsx:344:    h.focus({ preventScroll: true });
web/app/(child)/hoi-bai/page.tsx:416:          <button type="submit" className={css.cta} data-cta="" disabled={!text.trim()}>Xem lại đề<Icon name="chevron" /></button>
web/app/(child)/hoi-bai/page.tsx:434:            <button type="button" className={css.alt} disabled={busy} onClick={() => { go("photo"); void readPhoto(); }}><Icon name="refresh" />Đọc lại</button>
web/app/(child)/hoi-bai/page.tsx:458:          <div className={css.stack} role="group" aria-label="Các số trong đề">
web/app/(child)/hoi-bai/page.tsx:469:            <button type="submit" className={css.cta} data-cta="" disabled={busy}><Icon name="check" />{busy ? "Đang lưu…" : "Đúng"}</button>
web/app/(child)/hoi-bai/page.tsx:511:            <button type="submit" className={`${css.cta} ${editing ? css.full : ""}`} data-cta="" disabled={!text.trim() || busy}><Icon name="check" />{busy ? "Đang lưu…" : "Đúng"}</button>
web/app/(child)/hoi-bai/page.tsx:557:          <button type="button" className={`${css.iconBtn} ${css.sideEdit}`} aria-label="Sửa đề" onClick={editQuestion}><Icon name="edit" /></button>
web/app/(child)/hoi-bai/page.tsx:574:                <div className={css.ops} role="group" aria-label="Chọn phép tính">
web/app/(child)/hoi-bai/page.tsx:576:                    <button key={op} type="button" className={css.op} disabled={checking} onClick={() => void attempt(item, op)}><b aria-hidden="true">{op}</b>{name}</button>
web/app/(child)/hoi-bai/page.tsx:587:                  {pad ? <Keypad value={answer} onChange={setAnswer} disabled={checking} go={{ disabled: !answer.trim() || checking, label: "Thử kết quả" }} />
web/app/(child)/hoi-bai/page.tsx:588:                    : <button type="submit" className={css.cta} data-cta="" disabled={!answer.trim() || checking}><Icon name="check" />Thử kết quả</button>}
web/app/(child)/hoi-bai/page.tsx:604:          <div className={css.win} aria-label="Kết quả">
web/app/(child)/hoi-bai/page.tsx:630:          {!checked && <button type="submit" className={css.cta} data-cta="" disabled={!answer.trim()}>Trả lời</button>}
web/app/(child)/hoi-bai/page.tsx:677:      <input data-testid="num-input" className={css.numShow} inputMode={pad ? "none" : "numeric"} autoComplete="off" aria-label={label} value={value} readOnly={readOnly}
web/app/(child)/hoi-bai/page.tsx:678:        onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 6))} />
web/app/(child)/hoi-bai/page.tsx:734:        <button type="button" className={css.cta} data-cta="" disabled={busy} onClick={onUse}><Icon name="check" />{busy ? "Đang gửi…" : "Dùng ảnh này"}</button>
web/components/visual\StepDots.tsx:10:    <span className={`${s.dots} ${size === "sm" ? s.sm : size === "lg" ? s.lg : ""}`} role="img" aria-label={label ?? `Bước ${Math.min(done + 1, st.length)} trên ${st.length}`}>
web/components/visual\StatusChip.tsx:21:    <span className={cls} data-status={status} {...(iconOnly ? { role: "img", "aria-label": text, title: text } : {})}>
web/components/visual\ProgressBar.tsx:10:      <div className={s.track} role="progressbar" aria-valuemin={0} aria-valuemax={Math.max(0, max)} aria-valuenow={shown} aria-label={label ?? "Tiến độ"}>
web/components/visual\OpTiles.tsx:16:    <div className={`${s.ops} ${kid ? s.kid : ""}`} style={{ ["--n" as string]: shown.length }} role="group" aria-label={kid ? "Tớ đã thử" : "Con đã luyện"}>
web/components/visual\BigNumberTile.tsx:26:    ? <button type="button" className={cls} aria-pressed={selected} aria-label={`${text}: ${shown}`} onClick={onClick}>{body}</button>
web/components/visual\BigNumberTile.tsx:27:    : <div className={cls} role="group" aria-label={`${text}: ${shown}`}>{body}</div>;
web/components/visual\InfoSheet.tsx:13:const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
web/components/visual\InfoSheet.tsx:28:    ref.current?.focus();
web/components/visual\InfoSheet.tsx:35:      if (e.shiftKey && (cur === first || cur === ref.current)) { e.preventDefault(); last.focus(); }
web/components/visual\InfoSheet.tsx:36:      else if (!e.shiftKey && cur === last) { e.preventDefault(); first.focus(); }
web/components/visual\InfoSheet.tsx:49:      <div ref={ref} className={s.sheet} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1}
web/components/visual\InfoSheet.tsx:53:          <button type="button" className={s.infoBtn} onClick={onClose} aria-label="Đóng"><Icon name="close" size={22} /></button>
web/components/visual\InfoSheet.tsx:67:      <button type="button" className={s.infoBtn} aria-label={`Chi tiết: ${title}`} aria-haspopup="dialog" aria-expanded={open}
web/components/visual\ListGroup.tsx:24:        <span className={s.badge} aria-label={`${items.length} mục`}>{items.length}</span>
web/components/visual\IllustratedAction.tsx:7:export function IllustratedAction({ illustration, label, variant = "plain", onClick, disabled, type = "button", href, ...rest }: {
web/components/visual\IllustratedAction.tsx:13:      <Link href={href} aria-label={rest["aria-label"]} data-testid={(rest as Record<string, unknown>)["data-testid"] as string | undefined}
web/components/visual\IllustratedAction.tsx:21:    <button type={type} onClick={onClick} disabled={disabled} {...rest}
web/components/visual\ActivityChart.tsx:36:          <div className={s.cols} role="group" aria-label="Số lượt luyện theo ngày" style={{ ["--minw" as string]: `${chart.days.length * 44}px` }}>
web/components/visual\ActivityChart.tsx:39:              <button key={d.day} type="button" disabled={d.total === 0}
web/components/visual\ActivityChart.tsx:42:                aria-label={`${weekdayShort(d.day)} ${dateShort(d.day)}: ${d.total} lượt, ${d.independent} tự làm, ${d.supported} có gợi ý${d.unknown ? `, ${d.unknown} chưa rõ` : ""}`}
web/components/visual\GrowthPath.tsx:3: * GrowthPath: đường 7 ngày của bé, MỘT hàng đọc từ trái sang phải (ngày cũ nhất → Nay). Mỗi ô có thứ (số ngày chỉ nằm trong aria-label, để ít chữ).
web/components/visual\GrowthPath.tsx:16:    <div className={s.box} role="group" aria-label="Những ngày tớ học">
web/components/visual\GrowthPath.tsx:22:            aria-pressed={selectedDay === n.day} disabled={!n.active}
web/components/visual\GrowthPath.tsx:23:            aria-label={`${weekdayShort(n.day)} ${dateShort(n.day)}${n.isToday ? ", hôm nay" : ""}: ${n.active ? "có học" : "chưa học"}`}
web/components/visual\IconToggle.tsx:19:      <button type="button" role="switch" aria-checked={checked} aria-busy={pending || undefined} disabled={pending}

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "[Console]::OutputEncoding=[Text.Encoding]::UTF8; rg -n 'readerReady|anh\"|focus\\(|focus-visible|Đọc ảnh|chưa sẵn' 'web/app/(child)/hoi-bai' web/lib/reader.ts; rg -n 'data-user-text|recent|Xem thêm|priority|Giao việc' web/app/phu-huynh/page.tsx web/app/phu-huynh/giao-viec/page.tsx; rg -n 'Bé Nhà|Bé Hỏi|vòng 25|Vòng 25|chưa gắn|Chụp bài|44 px' docs/23-chia-task.md | Select-Object -Last 17; Get-Content web/components/visual/ActivityChart.tsx -Encoding UTF8 | Select-Object -First 33" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 117ms:
web/app/phu-huynh/giao-viec/page.tsx:59:  const recent = (() => {
web/app/phu-huynh/giao-viec/page.tsx:121:          <p className={s.doneMeta}><img src={illustrationSrc(kindIllustration(done.kind))} alt="" aria-hidden="true" /><span data-user-text="">{done.title}</span></p>
web/app/phu-huynh/giao-viec/page.tsx:125:            <button type="button" className="btn ghost" onClick={() => { setDone(null); setErrors([]); }}>Giao việc khác</button>
web/app/phu-huynh/giao-viec/page.tsx:137:        <h1>Giao việc</h1>
web/app/phu-huynh/giao-viec/page.tsx:138:        <span className={s.recv} role="img" aria-label={`Giao cho ${name}`}><Lac pose="avatar" size={28} /><b data-user-text="">{name}</b></span>
web/app/phu-huynh/giao-viec/page.tsx:153:        {recent.length > 0 && (
web/app/phu-huynh/giao-viec/page.tsx:154:          <div className={s.recent}>
web/app/phu-huynh/giao-viec/page.tsx:155:            <span className={s.recentIcon} role="img" aria-label="Gần đây"><Icon name="history" size={24} /></span>
web/app/phu-huynh/giao-viec/page.tsx:156:            <div className={s.recentRow}>
web/app/phu-huynh/giao-viec/page.tsx:157:              {recent.map((t) => (
web/app/phu-huynh/giao-viec/page.tsx:160:                  <span data-user-text="">{clampWords(t.title, 3)}</span>
web/app/phu-huynh/giao-viec/page.tsx:235:          <button type="submit" className={`btn primary ${s.cta}`} disabled={busy}>{busy ? "Đang gửi" : "Giao việc"}</button>
web/app/phu-huynh/page.tsx:151:          <h2 className={a.heroTitle} data-user-text="">{first.title}</h2>
web/app/phu-huynh/page.tsx:182:          <MascotSpeech mood="greet" size={96} big text="Giao việc đầu tiên nhé!" />
web/app/phu-huynh/page.tsx:183:          <Link className="btn primary" href="/phu-huynh/giao-viec">Giao việc</Link>
web/app/phu-huynh/page.tsx:202:                action={filter ? undefined : <Link className="btn primary" href="/phu-huynh/giao-viec">Giao việc</Link>} />
web/app/phu-huynh/page.tsx:204:              <ListGroup key={`${day}-${filter ?? "all"}`} title={heading} items={listItems} keyOf={(t) => t.id} initialLimit={3} step={5} moreLabel={(n) => `Xem thêm ${n}`} renderItem={(t) => row(t, false)} />
web/app/phu-huynh/page.tsx:207:              <ListGroup key={`carried-${day}`} title="Ngày khác" items={carried} keyOf={(t) => t.id} initialLimit={3} step={5} defaultOpen={false} moreLabel={(n) => `Xem thêm ${n}`} renderItem={(t) => row(t, true)} />
843:| Bé Nhà | 40 | 844 px | 27 từ (+9 nội dung người dùng; Reader tắt, không còn Chụp bài/Chọn ảnh) · 706 px (vòng 25) |
844:| Bé Hỏi bài | 24 | 844 px | 17 từ (bước chọn cách hỏi, Reader tắt) · 522 px (vòng 25). Các bước sau 13–43 từ (`ux_it_chu_hoi_bai`) |
845:| Bé Việc | 50 | 1.050 px | 41 từ (+17 nội dung người dùng; gồm nhãn "Tất cả các ngày" ×2) · 772 px (vòng 25) |
846:| Bé Của tớ | 32 | 844 px | 30 từ (bỏ số ngày khỏi nhãn mầm, tiêu đề "Những ngày tớ học" chỉ cho trình đọc màn hình; đếm cả chữ aria-hidden) · 543 px (vòng 25) |
847:| Bé Soạn cặp | 35 | 844 px | 20 từ (29 khi tập thử) · 591 px (vòng 25) |
879:[📷 Chụp bài][🖼 Chọn ảnh][✎ Gõ đề]   ← công cụ phụ, nền nhẹ, hình 52 px
887:| Lạc | Tư thế `welcome` 128–144 px, không thẻ nền bao. Thoại ≤ 1 câu, bỏ khi không có gì để nói |
888:| CTA chính | MỘT nút nổi bật theo trạng thái: có việc hôm nay thì thẻ việc (“Làm tiếp” nếu đang làm, “Bắt đầu” nếu chưa); không có thì “Chụp bài” (nền đặc, cao 72). Mọi công cụ khác dùng nền nhẹ, hình 52 px |
901:| 5 | Không có việc: trạng thái trống, “Chụp bài” thành nút chính |
908:**BE03 · Lạc đúng lúc.** `web/components/Lac.tsx`, `web/public/lac`. Nhà dùng `welcome` 128–144 px. Trong danh sách ≤ 64 px. Trong bài `hint` 64–80 px cạnh dữ kiện. `success` chỉ khi có kết quả tương ứng. Khi chờ: hình tĩnh + “Lạc đang đọc…”. Thiếu ảnh thì chữ và nút vẫn chạy. Chuyển cảnh 150–250 ms, tắt khi giảm chuyển động.
921:      [Lạc 144 px]
925:│       Chụp bài             │
942:**Nghiệm thu** — ≤ 24 từ ở bước chọn, ≤ 844 px, không cuộn để chọn nguồn. Không tự giải sau OCR. Không hiện đáp án trong hình, gợi ý đầu hay xem trước. Thử: camera cấp, từ chối, ảnh mờ, ảnh hai câu, sửa sau xác nhận, thu hồi quyền giữa lúc đọc. Không lưu ảnh hay đề vào báo cáo.
995:**Nghiệm thu** — Việc ≤ 50 từ khi gấp, ≤ 1.050 px kể cả 36 việc demo. Soạn cặp ≤ 35 từ, ≤ 844 px. Việc 22/12 đứng trước 20/12 và 23/12 khi hôm nay là 22/12. Không render 23 hàng lịch sử mặc định. Việc tự báo không dùng khiên xanh. Hoàn tất checklist không tự tạo xác nhận. Vào tập thử không đổi việc thật.
1084:**Nghiệm thu** — ≤ 32 từ, ≤ 844 px kể cả vùng cuộn. Lịch sử một chạm. Tắt quyền hồ sơ thì không hiện mầm từ dữ liệu cũ. Tôn trọng giảm chuyển động.
1108:| 01 · Nhà | Vào lần đầu, thêm việc, tạm nghỉ, về Nhà | Thấy Lạc, Chụp bài, việc ưu tiên không cần cuộn. “Làm tiếp” về đúng việc. Thanh dưới 4 mục. Không tràn ngang |
1147:**Vòng 24 (23/12).** Hỏi bài: chưa có Reader thật nên nút chính của màn chọn là **Gõ đề**; **Chụp bài**/**Chọn ảnh** thành hàng phụ kèm dòng "Đọc ảnh chưa sẵn sàng." (Hỏi bài 21 chữ UI, ngân sách 24). Điểm nối cho Reader của người B/C: `web/lib/reader.ts` (`readerReady(mode)`); khi Reader gọi `acceptExtraction()` thật thì build với `NEXT_PUBLIC_LAC_READER=1` để trả Chụp bài làm nút chính (bản demo luôn coi là sẵn sàng vì có luồng đọc giả lập). Luồng sau ảnh (`photoFail`, `photoPick`, `photoCheck`) giữ nguyên để B/C nối. Yêu cầu giúp ở Hỏi bài chỉ lưu cục bộ nên đã bỏ lời hứa "ba mẹ thấy khi mở app", bỏ cờ `askedAdult`, thay bằng "Con nói với người lớn ở gần nhé."; chỉ việc được giao mới có "Báo ba mẹ" qua máy chủ. e2e mới `help_sync` (9 ca): hai ngữ cảnh trình duyệt độc lập, bé báo giúp thì ba mẹ thấy ở Hôm nay và nhật ký việc, bé hết cần giúp thì ba mẹ thấy "Con không còn cần giúp". `hoi_bai_focus` thêm kiểm khung focus ngay lần đầu vào Hỏi bài (chạm, chuột, vào thẳng). `text200` thêm các bước sâu ở 360/390: PIN bé, PIN ba mẹ (trống và sau khi sai), Hỏi bài (chọn cách hỏi, Gõ đề, Xem lại đề, chọn phép, tính kết quả), việc theo bước, ba mẹ xác nhận việc (211 ca); bộ lọc điều khiển bỏ nội dung `<details>` đang gấp. `_wordcount.py` đo lại mốc 1280 cùng 360/390 và đo chiều cao nội dung thật. Vẫn chưa thử trên điện thoại thật với bàn phím ảo, chưa B01e.
"use client";
/**
 * ActivityChart: cột chồng số lượt luyện theo ngày (7 hoặc 30 ngày). Chạm cột để chọn ngày (onSelectDay); mỗi cột có vùng chạm >= 44px, 30 ngày cuộn ngang trong khung.
 * Tự làm: xanh ngọc đặc. Có gợi ý: tím sọc chéo. Chưa rõ: xám chấm (chỉ hiện khi có). Hoa văn + màu, không chỉ màu.
 * Ngày không có lượt thì không vẽ cột. Có bảng thay thế (sr-only) và tóm tắt cho trình đọc màn hình.
 * Props: chart (từ activityChart), selectedDay, onSelectDay. Không điểm, không xếp hạng.
 */
import { useEffect, useRef } from "react";
import type { ActivityChart as Chart } from "../../lib/activity-series.ts";
import { dateShort, displayTicks, weekdayShort, xLabel } from "./progressLogic.ts";
import s from "./progress.module.css";

export function SupportSwatch({ kind }: { kind: "independent" | "supported" | "unknown" }) {
  const cls = kind === "independent" ? s.seg_indep : kind === "supported" ? s.seg_sup : s.seg_unk;
  return <span className={`${s.sw} ${cls}`} aria-hidden="true" />;
}
export const SUPPORT_TEXT = { independent: "Tự làm", supported: "Có gợi ý", unknown: "Chưa rõ" } as const;

export function ActivityChart({ chart, selectedDay, onSelectDay }: { chart: Chart; selectedDay: string | null; onSelectDay: (day: string) => void }) {
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => { if (chart.range === 30 && scroller.current) scroller.current.scrollLeft = scroller.current.scrollWidth; }, [chart.range, chart.days.length]);
  if (chart.days.length === 0) return null;
  const ymax = Math.max(1, chart.max);
  const ticks = displayTicks(chart.ticks.length ? chart.ticks : [0, 1]);
  const hasUnknown = chart.days.some((d) => d.unknown > 0);
  const sum = chart.days.reduce((a, d) => ({ i: a.i + d.independent, u: a.u + d.supported }), { i: 0, u: 0 });
  const active = chart.days.filter((d) => d.total > 0).length;
  return (
    <figure className={s.chartBox}>
      <p className="sr-only">{`${chart.range} ngày gần nhất: ${chart.total} lượt luyện trong ${active} ngày, ${sum.i} tự làm, ${sum.u} có gợi ý.`}</p>
      <div className={s.plot}>
        <div className={s.yaxis} aria-hidden="true">
          {ticks.map((t) => <span key={t} className={s.yTick} style={{ bottom: `${(t / ymax) * 100}%` }}>{t}</span>)}

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "[Console]::OutputEncoding=[Text.Encoding]::UTF8; rg -n 'readerReady|focus\\(|focus-visible|Đọc ảnh|chưa sẵn|anh=' 'web/app/(child)/hoi-bai' web/lib/reader.ts; rg -n 'outline|goto|tap|keyboard' web/e2e/hoi_bai_focus.e2e.py; rg -n '44px|48px|14px|minw' web/components/visual/progress.module.css; rg -n 'bundle|demoEngine' web/tests | Select-Object -First 16; Get-Content web/.next-v/BUILD_ID; rg -n 'Vòng 25|B01e|tập thử' docs/23-chia-task.md | Select-Object -Last 5" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 267ms:
web/lib/reader.ts:4:export const readerReady = (mode: "api" | "demo"): boolean => mode === "demo" || process.env.NEXT_PUBLIC_LAC_READER === "1";
web/app/(child)/hoi-bai\hoi.module.css:22:.cta:focus-visible, .alt:focus-visible, .quiet:focus-visible, .src:focus-visible, .op:focus-visible, .key:focus-visible, .pick:focus-visible { outline: 3px solid var(--red-600); outline-offset: 3px; }
web/app/(child)/hoi-bai\hoi.module.css:34:.srcMain:focus-visible { outline: 3px solid var(--ink); outline-offset: 3px; }
web/app/(child)/hoi-bai\hoi.module.css:48:.textArea:focus-visible, .numField:focus-visible { outline: 3px solid var(--red-600); outline-offset: 2px; }
web/app/(child)/hoi-bai\hoi.module.css:97:.numShow:focus-visible { outline: 3px solid var(--red-600); outline-offset: 4px; border-radius: 6px; }
web/app/(child)/hoi-bai\hoi.module.css:143:.head h1:focus-visible { outline: 3px solid var(--red-600); outline-offset: 4px; border-radius: 8px; }
web/app/(child)/hoi-bai\hoi.module.css:144:.head h1[data-pointer]:focus-visible { outline: none; }
web/app/(child)/hoi-bai\page.tsx:17:import { readerReady } from "@/lib/reader";
web/app/(child)/hoi-bai\page.tsx:77:  const photoOn = consent.photo && readerReady(store.mode); // Reader tắt thì không dẫn bé vào ảnh
web/app/(child)/hoi-bai\page.tsx:333:  // không bị mất vị trí. Khung focus chỉ hiện với bàn phím (:focus-visible), không vẽ khung bao cả màn khi chạm/bấm chuột. Ô nhập đang giữ focus thì để yên.
web/app/(child)/hoi-bai\page.tsx:342:    // Chạm/chuột vừa xong: focus bằng mã vẫn được tính là focus-visible khi nút vừa bấm đã biến mất, nên tắt khung cho đến khi có phím.
web/app/(child)/hoi-bai\page.tsx:344:    h.focus({ preventScroll: true });
web/app/(child)/hoi-bai\page.tsx:399:              <p className={css.heroSay} role="status">Đọc ảnh chưa sẵn sàng.</p>
3:  - Chạm (cảm ứng, touchscreen.tap) từ Nhà rồi qua các bước: H1 nhận focus nhưng KHÔNG vẽ khung focus (outline none).
4:  - Bàn phím (Tab + Enter): H1 nhận focus và có khung focus (outline-style solid, rộng >= 2px).
22:           outlineStyle: c.outlineStyle, outlineWidth: parseFloat(c.outlineWidth), focusVisible: h.matches(':focus-visible') } }"""
26:  const ring = [...document.querySelectorAll('main *, .page *, main, .page')].filter((e) => { const k = getComputedStyle(e); return k.outlineStyle !== 'none' && parseFloat(k.outlineWidth) > 0; }).map((e) => e.tagName + '.' + String(e.className).slice(0, 20));
27:  return { tag: a ? a.tagName : null, cls: a ? String(a.className).slice(0, 24) : '', outlineStyle: c ? c.outlineStyle : null, focusVisible: a && a.matches ? a.matches(':focus-visible') : false, ring } }"""
58:    C.goto(BASE + "/vao"); C.wait_for_load_state("networkidle"); C.wait_for_timeout(700)
63:def tap(C, loc):
65:    C.touchscreen.tap(bb["x"] + bb["width"] / 2, bb["y"] + bb["height"] / 2); C.wait_for_timeout(700)
76:            login(T); T.goto(BASE + "/"); T.wait_for_load_state("networkidle"); T.wait_for_timeout(900)
77:            tap(T, T.get_by_role("link", name="Hỏi bài").first)
81:            check("Cảm ứng, lần đầu vào Hỏi bài (màn chọn cách hỏi): không phần tử nào vẽ khung focus", not f0["ring"] and f0["outlineStyle"] in ("none", None), str(f0))
83:            tap(T, T.get_by_role("button", name="Gõ đề"))
85:            tap(T, T.get_by_role("button", name="Xem lại đề"))
88:            check("Cảm ứng: H1 KHÔNG vẽ khung focus (outline none)", f["outlineStyle"] == "none" or f["outlineWidth"] == 0, f"{f['outlineStyle']} {f['outlineWidth']}px pointer={f['pointer']}")
90:            tap(T, T.get_by_role("button", name="Đúng", exact=True))
92:            check("Cảm ứng: bước kế tiếp cũng không vẽ khung focus", f["isActive"] and (f["outlineStyle"] == "none" or f["outlineWidth"] == 0), str(f))
95:            login(K); K.goto(BASE + "/hoi-bai"); K.wait_for_load_state("networkidle"); K.wait_for_timeout(900)
97:            login(K2); K2.goto(BASE + "/"); K2.wait_for_load_state("networkidle"); K2.wait_for_timeout(900)
102:            K.get_by_role("button", name="Gõ đề").focus(); K.keyboard.press("Enter"); K.wait_for_timeout(500)
104:            K.get_by_role("button", name="Xem lại đề").focus(); K.keyboard.press("Enter"); K.wait_for_timeout(700)
107:            check("Bàn phím: H1 CÓ khung focus (solid >= 2px)", f["outlineStyle"] == "solid" and f["outlineWidth"] >= 2 and f["pointer"] is None, f"{f['outlineStyle']} {f['outlineWidth']}px focus-visible={f['focusVisible']}")
9:.segBtn { min-height: 44px; border: 0; border-radius: 999px; background: transparent; color: var(--ink); font: inherit; font-weight: 700; cursor: pointer; }
20:.cols { position: relative; display: flex; height: 100%; min-width: var(--minw, 0); }
23:.col { position: relative; z-index: 1; flex: 1 1 0; min-width: 44px; min-height: 44px; display: flex; flex-direction: column; align-items: stretch; padding: 0; border: 0; border-radius: 8px; background: transparent; font: inherit; color: inherit; cursor: pointer; }
27:.stack { width: min(64%, 30px); min-width: 14px; display: flex; flex-direction: column-reverse; border-radius: 6px 6px 0 0; overflow: hidden; }
37:.sw { display: inline-block; width: 14px; height: 14px; border-radius: 4px; flex: none; }
41:.opBtn { min-height: 72px; min-width: 44px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0; padding: 6px 4px; border-radius: 16px; border: 2px solid var(--line); background: #fff; color: var(--ink); font: inherit; cursor: pointer; }
59:.closeBtn { display: inline-grid; place-items: center; width: 44px; height: 44px; border: 0; border-radius: 50%; background: transparent; color: var(--muted); cursor: pointer; }
102:.glyph { display: inline-grid; place-items: center; min-width: 48px; height: 48px; padding: 0 10px; border-radius: 14px; background: #e6effa; color: #1c4f8b; font-size: 1.5rem; font-weight: 800; }
104:.foot a { display: inline-flex; align-items: center; gap: 6px; min-height: 44px; padding: 0 8px; color: #1c4f8b; font-weight: 700; text-decoration: none; }
107:.sessRow { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 56px; padding: 6px 14px; border-radius: 16px; background: #fff; border: 1px solid var(--line); }
web/tests\server-ui-round16-lesson.test.ts:187:test(`P1-d: bundle client sau build không chứa nội dung dạy theo bài hay đáp án mẫu (bỏ qua nếu chưa build)`, { skip: !existsSync(join(DIST, "static")) }, () => {
web/tests\server-ui-round16-lesson.test.ts:190:  for (const marker of ["Vậy kết quả là", "không phải đáp án của con", "Gộp 3 quả và 2 quả", "Bớt 3 cái khỏi 7 cái", "2 + 2 + 2 = 6", "đếm lùi", "rồi tính từng bước nhỏ", "Bài này dùng phép", "Tính từng bước nhỏ", "Gộp 3 và 2", "Bớt 3 khỏi 7", "Ví dụ: 2 bóng thêm 1", "Dùng phép cộng", "Đề cho số nào"]) assert.ok(!blob.includes(marker), `bundle còn chứa: ${marker}`);
web/tests\server-ui-round16-lesson.test.ts:191:  // Đề mẫu: không có biểu thức/đáp án của đề trong bundle (ví dụ 26 + 17 = 43).
web/tests\server-ui-round16-lesson.test.ts:192:  for (const q of bank) assert.ok(!new RegExp(`${q.a}\\s*[+−×*-]\\s*${q.b}\\s*=\\s*${q.result}`).test(blob), `đáp án đề ${q.id} xuất hiện trong bundle`);
web/tests\server-ui-round16-lesson.test.ts:193:  assert.ok(!/result\s*:\s*\[\s*\w+\s*\+\s*\w+\s*,\s*\w+\s*-\s*\w+/.test(blob), "mã tính kết quả của kho bài nằm trong bundle");
Get-Content : Cannot find path 'C:\Users\Admin\Downloads\3 chang linh ngu lam\web\.next-v\BUILD_ID' because it does 
not exist.
At line:2 char:357
+ ... s | Select-Object -First 16; Get-Content web/.next-v/BUILD_ID; rg -n  ...
+                                  ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    + CategoryInfo          : ObjectNotFound: (C:\Users\Admin\...next-v\BUILD_ID:String) [Get-Content], ItemNotFoundEx 
   ception
    + FullyQualifiedErrorId : PathNotFound,Microsoft.PowerShell.Commands.GetContentCommand
 
1129:| Hiểu không cần đọc | Trong quan sát B01e, bé tìm đường hỏi bài ≤ 5 giây | Quan sát người thật, nếu chưa thử ghi “chưa đo” |
1137:**Vòng 22 (23/12).** Tìm người lớn thống nhất (Soạn cặp tập thử nay mở `/gioi-thieu/nguoi-lon`, không còn ghi chú tại chỗ); tên truy cập “Tập thử” khớp nhãn; lời chào Nhà xuống dòng thay vì cắt; màn Việc ghi “2/3 bước”; thêm e2e `text200` (chữ gốc 200% ở 360 và 390: giữ nguyên chữ, không tràn ngang/cắt ngang, điều khiển thấy được, bấm được, không chồng nhau). Chưa làm: B01e quan sát người dùng thật, tên truy cập chuan-bi-cap/hoi-bai ngoài mục đã nêu, nhãn “Đã được giúp” chỉ nên dùng khi có phản hồi ba mẹ.
1141:**Quan sát B01e.** Sau khi có đồng ý phù hợp, thử riêng hai nhóm tuổi. Hỏi lần lượt: “Con muốn hỏi Lạc bài này”, “Con tìm việc ba mẹ giao”, “Bấm đây thì ba mẹ đã biết chưa?”, “Con muốn nghỉ thì làm sao?”. Ghi thời gian tìm đường hỏi bài (mục tiêu ≤ 5 giây), số lần bấm nhầm, lần cần nhắc, câu trả lời về việc đã báo hay chưa. Tách khỏi kiểm phần mềm. Chưa thử thì ghi “chưa đo”.
1145:**Vòng 23 (23/12).** Nhật ký “Con không còn cần giúp” thay cho “Đã được giúp” (lib/tasks.ts, server/summary, phu-huynh/page); thẻ Việc chính hiện chữ “2/3 bước” (StepDots, Bé Việc 44 chữ UI, vẫn trong ngân sách); text200 mở rộng sang 5 màn ba mẹ ở 360 và 390 (gồm CTA chính, cuộn tới phần tử cuối), sửa chữ bị cắt ở chip gần đây Giao việc và tên bé ở Gia đình; selector hoạt động cuối của ux_it_chu_a dùng `data-testid` (`ph-activity`); e2e mới `hoi_bai_focus` (chạm không khung, bàn phím có khung). Bảng đo 10 màn ở 360/390/768: `docs/reports/do-10-man-vong23.md`. Phạm vi chữ 200% đã kiểm: 6 màn bé + 5 màn ba mẹ ở màn chính; chưa kiểm các bước sâu (nhập đề, làm bài, nhập PIN). Chưa làm: B01e quan sát người dùng thật.
1147:**Vòng 24 (23/12).** Hỏi bài: chưa có Reader thật nên nút chính của màn chọn là **Gõ đề**; **Chụp bài**/**Chọn ảnh** thành hàng phụ kèm dòng "Đọc ảnh chưa sẵn sàng." (Hỏi bài 21 chữ UI, ngân sách 24). Điểm nối cho Reader của người B/C: `web/lib/reader.ts` (`readerReady(mode)`); khi Reader gọi `acceptExtraction()` thật thì build với `NEXT_PUBLIC_LAC_READER=1` để trả Chụp bài làm nút chính (bản demo luôn coi là sẵn sàng vì có luồng đọc giả lập). Luồng sau ảnh (`photoFail`, `photoPick`, `photoCheck`) giữ nguyên để B/C nối. Yêu cầu giúp ở Hỏi bài chỉ lưu cục bộ nên đã bỏ lời hứa "ba mẹ thấy khi mở app", bỏ cờ `askedAdult`, thay bằng "Con nói với người lớn ở gần nhé."; chỉ việc được giao mới có "Báo ba mẹ" qua máy chủ. e2e mới `help_sync` (9 ca): hai ngữ cảnh trình duyệt độc lập, bé báo giúp thì ba mẹ thấy ở Hôm nay và nhật ký việc, bé hết cần giúp thì ba mẹ thấy "Con không còn cần giúp". `hoi_bai_focus` thêm kiểm khung focus ngay lần đầu vào Hỏi bài (chạm, chuột, vào thẳng). `text200` thêm các bước sâu ở 360/390: PIN bé, PIN ba mẹ (trống và sau khi sai), Hỏi bài (chọn cách hỏi, Gõ đề, Xem lại đề, chọn phép, tính kết quả), việc theo bước, ba mẹ xác nhận việc (211 ca); bộ lọc điều khiển bỏ nội dung `<details>` đang gấp. `_wordcount.py` đo lại mốc 1280 cùng 360/390 và đo chiều cao nội dung thật. Vẫn chưa thử trên điện thoại thật với bàn phím ảo, chưa B01e.

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "[Console]::OutputEncoding=[Text.Encoding]::UTF8; Get-Content web/.next-v/BUILD_ID; rg -n 'bundle|demoEngine' web/tests | Select-Object -First 12; rg -n '44px|48px|14px|minw' web/components/visual/progress.module.css; rg -n 'photoOn|anh\"|consent =|pointer|Pointer' 'web/app/(child)/hoi-bai/page.tsx'; Get-Content web/e2e/hoi_bai_focus.e2e.py -Encoding UTF8 | Select-Object -Skip 76 -First 27; rg -n 'Vòng 25|vòng 25' docs/23-chia-task.md | Select-Object -First 2" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 178ms:
Get-Content : Cannot find path 'C:\Users\Admin\Downloads\3 chang linh ngu lam\web\.next-v\BUILD_ID' because it does 
not exist.
At line:2 char:50
+ ... oding=[Text.Encoding]::UTF8; Get-Content web/.next-v/BUILD_ID; rg -n  ...
+                                  ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    + CategoryInfo          : ObjectNotFound: (C:\Users\Admin\...next-v\BUILD_ID:String) [Get-Content], ItemNotFoundEx 
   ception
    + FullyQualifiedErrorId : PathNotFound,Microsoft.PowerShell.Commands.GetContentCommand
 
web/tests\server-ui-round16-lesson.test.ts:187:test(`P1-d: bundle client sau build không chứa nội dung dạy theo bài hay đáp án mẫu (bỏ qua nếu chưa build)`, { skip: !existsSync(join(DIST, "static")) }, () => {
web/tests\server-ui-round16-lesson.test.ts:190:  for (const marker of ["Vậy kết quả là", "không phải đáp án của con", "Gộp 3 quả và 2 quả", "Bớt 3 cái khỏi 7 cái", "2 + 2 + 2 = 6", "đếm lùi", "rồi tính từng bước nhỏ", "Bài này dùng phép", "Tính từng bước nhỏ", "Gộp 3 và 2", "Bớt 3 khỏi 7", "Ví dụ: 2 bóng thêm 1", "Dùng phép cộng", "Đề cho số nào"]) assert.ok(!blob.includes(marker), `bundle còn chứa: ${marker}`);
web/tests\server-ui-round16-lesson.test.ts:191:  // Đề mẫu: không có biểu thức/đáp án của đề trong bundle (ví dụ 26 + 17 = 43).
web/tests\server-ui-round16-lesson.test.ts:192:  for (const q of bank) assert.ok(!new RegExp(`${q.a}\\s*[+−×*-]\\s*${q.b}\\s*=\\s*${q.result}`).test(blob), `đáp án đề ${q.id} xuất hiện trong bundle`);
web/tests\server-ui-round16-lesson.test.ts:193:  assert.ok(!/result\s*:\s*\[\s*\w+\s*\+\s*\w+\s*,\s*\w+\s*-\s*\w+/.test(blob), "mã tính kết quả của kho bài nằm trong bundle");
9:.segBtn { min-height: 44px; border: 0; border-radius: 999px; background: transparent; color: var(--ink); font: inherit; font-weight: 700; cursor: pointer; }
20:.cols { position: relative; display: flex; height: 100%; min-width: var(--minw, 0); }
23:.col { position: relative; z-index: 1; flex: 1 1 0; min-width: 44px; min-height: 44px; display: flex; flex-direction: column; align-items: stretch; padding: 0; border: 0; border-radius: 8px; background: transparent; font: inherit; color: inherit; cursor: pointer; }
27:.stack { width: min(64%, 30px); min-width: 14px; display: flex; flex-direction: column-reverse; border-radius: 6px 6px 0 0; overflow: hidden; }
37:.sw { display: inline-block; width: 14px; height: 14px; border-radius: 4px; flex: none; }
41:.opBtn { min-height: 72px; min-width: 44px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0; padding: 6px 4px; border-radius: 16px; border: 2px solid var(--line); background: #fff; color: var(--ink); font: inherit; cursor: pointer; }
59:.closeBtn { display: inline-grid; place-items: center; width: 44px; height: 44px; border: 0; border-radius: 50%; background: transparent; color: var(--muted); cursor: pointer; }
102:.glyph { display: inline-grid; place-items: center; min-width: 48px; height: 48px; padding: 0 10px; border-radius: 14px; background: #e6effa; color: #1c4f8b; font-size: 1.5rem; font-weight: 800; }
104:.foot a { display: inline-flex; align-items: center; gap: 6px; min-height: 44px; padding: 0 8px; color: #1c4f8b; font-weight: 700; text-decoration: none; }
107:.sessRow { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 56px; padding: 6px 14px; border-radius: 16px; background: #fff; border: 1px solid var(--line); }
            tap(T, T.get_by_role("link", name="Hỏi bài").first)
            check("Cảm ứng: mở Hỏi bài từ Nhà bằng chạm", "/hoi-bai" in T.url, T.url)
            T.wait_for_load_state("networkidle"); T.wait_for_timeout(900)
            f0 = T.evaluate(FIRST_JS)
            check("Cảm ứng, lần đầu vào Hỏi bài (màn chọn cách hỏi): không phần tử nào vẽ khung focus", not f0["ring"] and f0["outlineStyle"] in ("none", None), str(f0))
            T.screenshot(path=os.path.join(OUT, "hoi-bai-focus-lan-dau-cam-ung.png"))
            tap(T, T.get_by_role("button", name="Gõ đề"))
            T.locator("textarea").fill(QUESTION); T.wait_for_timeout(200)
            tap(T, T.get_by_role("button", name="Xem lại đề"))
            f = T.evaluate(FOCUS_JS)
            check("Cảm ứng: H1 giữ focus sau khi đổi bước (cho trình đọc màn hình)", f["isActive"], str(f))
            check("Cảm ứng: H1 KHÔNG vẽ khung focus (outline none)", f["outlineStyle"] == "none" or f["outlineWidth"] == 0, f"{f['outlineStyle']} {f['outlineWidth']}px pointer={f['pointer']}")
            T.screenshot(path=os.path.join(OUT, "hoi-bai-focus-cam-ung.png"))
            tap(T, T.get_by_role("button", name="Đúng", exact=True))
            f = T.evaluate(FOCUS_JS)
            check("Cảm ứng: bước kế tiếp cũng không vẽ khung focus", f["isActive"] and (f["outlineStyle"] == "none" or f["outlineWidth"] == 0), str(f))
            # --- Bàn phím: Tab + Enter.
            K = b.new_context(viewport={"width": 390, "height": 844}, locale="vi-VN").new_page()
            login(K); K.goto(BASE + "/hoi-bai"); K.wait_for_load_state("networkidle"); K.wait_for_timeout(900)
            K2 = b.new_context(viewport={"width": 390, "height": 844}, locale="vi-VN").new_page()
            login(K2); K2.goto(BASE + "/"); K2.wait_for_load_state("networkidle"); K2.wait_for_timeout(900)
            K2.get_by_role("link", name="Hỏi bài").first.click(); K2.wait_for_load_state("networkidle"); K2.wait_for_timeout(900)
            f1 = K2.evaluate(FIRST_JS)
            check("Chuột, lần đầu vào Hỏi bài từ Nhà: không khung focus bao cả màn chọn", not f1["ring"], str(f1))
            check("Vào thẳng /hoi-bai lần đầu (chưa tương tác): không khung focus", not K.evaluate(FIRST_JS)["ring"], str(K.evaluate(FIRST_JS)))
            K.get_by_role("button", name="Gõ đề").focus(); K.keyboard.press("Enter"); K.wait_for_timeout(500)
            K.locator("textarea").fill(QUESTION)
577:| PH Hôm nay | 65 | 1.000 px | 41+23 (vòng 20) → 42 từ (+26 tên việc, tên bé) · 876 px ở 390, 916 px ở 360 (vòng 25; vòng 21 đã gọn khoảng cách; bộ đếm mới tính cả chữ aria-hidden nhìn thấy) |
578:| PH Tiến bộ | 55 | 950 px | 42 từ (+3) · 760 px (vòng 25; cách đo ghi trong docs/reports/do-10-man-vong25.md) |

codex
Cả 10 màn đều dưới ngưỡng chữ UI và chiều cao. Khi cộng nội dung demo, ba màn vượt mốc chữ cũ. Mình cũng thấy `docs/23` ghi sai số chữ màn Việc và đang kiểm tra thêm phần focus, quyền truy cập và bằng chứng test.
exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "[Console]::OutputEncoding=[Text.Encoding]::UTF8; rg -n 'photoOn|anh|consent =|pointer|Pointer' 'web/app/(child)/hoi-bai/page.tsx' | Select-Object -First 21; rg -n 'demo|api' 'web/app/(child)/hoi-bai/useLesson.ts' | Select-Object -First 9; rg -n 'range|OpTiles|activity|days' 'web/app/(child)/tien-bo/page.tsx' web/app/phu-huynh/tien-bo/page.tsx | Select-Object -First 19; rg -n 'DIST|test\\(' web/tests/server-ui-round16-lesson.test.ts | Select-Object -Last 12; rg -n 'confirm|report|childAccount' web/server -g '*.ts' | Select-Object -First 12; Get-ChildItem web -Force -Name -Filter '.next*'" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 151ms:
74:  const anh = params.get("anh");
77:  const photoOn = consent.photo && readerReady(store.mode); // Reader tắt thì không dẫn bé vào ảnh
88:  const [step, setStep] = useState<Step>(review ? (live ? "prepare" : "solve") : de ? "confirm" : params.get("mau") ? "sample" : params.get("go") ? "input" : anh && photoOn ? "photo" : anh ? "input" : "choose");
93:  const [capture, setCapture] = useState(anh !== "chon");
327:  const openPhoto = (cam: boolean) => { if (!photoOn) return go("input"); setCapture(cam); go("photo"); };
343:    if (pointerLast.current) h.dataset.pointer = "1"; else delete h.dataset.pointer;
346:  const pointerLast = useRef(false);
348:    const down = () => { pointerLast.current = true; };
349:    const key = () => { pointerLast.current = false; delete title.current?.dataset.pointer; };
350:    document.addEventListener("pointerdown", down, true); document.addEventListener("keydown", key, true);
351:    return () => { document.removeEventListener("pointerdown", down, true); document.removeEventListener("keydown", key, true); };
388:          {photoOn ? (
421:      {step === "photo" && photoOn && (
493:          {photoOn && <button type="button" className={css.cta} data-cta="" onClick={() => openPhoto(true)}><Icon name="camera" />Chụp lại</button>}
494:          <button type="button" className={photoOn ? css.alt : css.cta} onClick={() => go("input")}><Icon name="edit" />Gõ đề</button>
515:            {fromPhoto && photoOn && <button type="button" className={css.quiet} onClick={() => openPhoto(true)}><Icon name="camera" />Chụp lại</button>}
534:          {photoOn && <button type="button" className={css.alt} onClick={() => openPhoto(true)}><Icon name="camera" />Chụp lại</button>}
2:// Nối trang Hỏi bài với máy chủ: đề (version), phiên học, sự kiện theo thứ tự, quan sát sang /api/learning.
3:// Chấm, gợi ý và cách làm do MÁY CHỦ trả (api.lesson); trình duyệt không giữ đáp án. Chế độ demo (không có máy chủ) nạp bản chấm giả riêng.
5:import { ApiError, friendly, newKey, type Api, type ApiProblem, type LessonCheck, type LessonFacts, type LessonHint } from "@/lib/api";
12:export function useLesson(api: Api, live: boolean, recordProfile: boolean) {
37:        p = await api.confirmTextProblem({
46:        const s = await api.startStudySession(p.problem_key);
60:      (eventId) => api.studyEvent(s.id, { type, problem_version: p.version, detail, ...(graded ?? {}) }, eventId), newKey(),
68:  /** Gọi máy chủ (hoặc bản demo) cho một hành động của bài. Lỗi được ném lên để trang báo bằng lời dễ hiểu. */
69:  async function act<T>(item: PublicItem, a: { action: "facts" | "check" | "hint" | "quiz"; step?: "plan" | "calc"; answer?: string; level?: number }, demo: (e: typeof import("@/lib/lesson-demo").demoEngine) => T): Promise<T> {
web/app/(child)/tien-bo/page.tsx:13:import { OpTiles } from "@/components/visual/OpTiles";
web/app/(child)/tien-bo/page.tsx:16:import { activityEntries, dayEntries, growthPath, opOf, type Operation } from "@/lib/activity-series";
web/app/(child)/tien-bo/page.tsx:63:  if (activityEntries(profile).length === 0) return <NoLeaf />;
web/app/(child)/tien-bo/page.tsx:70:  const weekTally = (["add", "sub", "mul"] as Operation[]).map((o) => ({ op: o, total: activityEntries(profile).filter((e) => week.has(e.day) && opOf(e.track_id) === o).length }));
web/app/(child)/tien-bo/page.tsx:91:      <OpTiles kid showCount={false} items={weekTally} selected={op} onSelect={(o) => { setOpSel(o); if (o) setReview(true); }} />
139:test("P1-d: đề mẫu ảnh (không thuộc kho) cũng do máy chủ điền chỉ báo; chỉ là bằng chứng hỗ trợ", async () => {
158:const walk = (d: string): string[] => readdirSync(d).flatMap((n) => { const p = join(d, n); return n === "node_modules" || n === ".next" || n === "tests" || n === "e2e" || n === "server" ? [] : statSync(p).isDirectory() ? walk(p) : /\.(tsx?|mjs)$/.test(n) ? [p] : []; });
170:test("P1-d: mã client không import kho đầy đủ/chấm của máy chủ, trừ bản demo nạp động", () => {
172:  const roots = [...walk(join(WEB, "app")).filter((f) => !f.replaceAll("\\", "/").includes("/app/api/")), ...walk(join(WEB, "components")), ...walk(join(WEB, "lib")).filter((f) => !/(math\.ts|math-eval\.ts|lesson-demo\.ts|curriculum\.ts)$/.test(f))];
175:    if (/\/(lib\/curriculum)\.ts$/.test(f.replaceAll("\\", "/"))) continue;
179:  const allowed = bad.filter((b) => !/hoi-bai\/useLesson\.ts -> .*lesson-demo\.ts$/.test(b));
185:// Thư mục build thực tế: LAC_DIST_DIR (nếu đặt) hoặc .next — cùng quy tắc với next.config.mjs.
186:const DIST = join(WEB, process.env.LAC_DIST_DIR || ".next");
187:test(`P1-d: bundle client sau build không chứa nội dung dạy theo bài hay đáp án mẫu (bỏ qua nếu chưa build)`, { skip: !existsSync(join(DIST, "static")) }, () => {
188:  const files = (function w(d: string): string[] { return readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? w(p) : p.endsWith(".js") ? [p] : []; }); })(join(DIST, "static"));
192:  for (const q of bank) assert.ok(!new RegExp(`${q.a}\\s*[+−×*-]\\s*${q.b}\\s*=\\s*${q.result}`).test(blob), `đáp án đề ${q.id} xuất hiện trong bundle`);
193:  assert.ok(!/result\s*:\s*\[\s*\w+\s*\+\s*\w+\s*,\s*\w+\s*-\s*\w+/.test(blob), "mã tính kết quả của kho bài nằm trong bundle");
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
web/server\auth\child-account.ts:117:  return childAccountStatus(db, p, childId);
web/server\auth\child-account.ts:134:export function childAccountStatus(db: Db, p: Principal, childId: string) {
.next

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "[Console]::OutputEncoding=[Text.Encoding]::UTF8; rg -n 'OpTiles|range|days|7,' 'web/app/(child)/tien-bo/page.tsx' web/app/phu-huynh/tien-bo/page.tsx web/app/phu-huynh/_components/ProgressSummary.tsx; Get-Content 'web/app/(child)/hoi-bai/page.tsx' -Encoding UTF8 | Select-Object -Skip 333 -First 12; Get-Content web/components/visual/ListGroup.tsx -Encoding UTF8 | Select-Object -Last 23; rg -n 'min-width|width:|44|48' web/components/visual/progress.module.css | Select-Object -Last 6; rg -n 'test\\(' web/tests/server-child-account.test.ts | Select-Object -First 5; rg -n 'reader|Reader|\\?anh=' web/e2e/ux_it_chu_hoi_bai.e2e.py | Select-Object -First 7" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 61ms:
web/app/phu-huynh/_components/ProgressSummary.tsx:14:import { OpTiles } from "@/components/visual/OpTiles";
web/app/phu-huynh/_components/ProgressSummary.tsx:57:  const [range, setRange] = useState<7 | 30>(7);
web/app/phu-huynh/_components/ProgressSummary.tsx:64:  const rangeDays = new Set(Array.from({ length: range }, (_, i) => shiftDay(now, i - (range - 1))));
web/app/phu-huynh/_components/ProgressSummary.tsx:65:  const tally = (["add", "sub", "mul"] as Operation[]).map((op) => ({ op, total: all.filter((e) => rangeDays.has(e.day) && opOf(e.track_id) === op).length }));
web/app/phu-huynh/_components/ProgressSummary.tsx:68:  const chart = activityChart(shown, { allowed: true, range, now });
web/app/phu-huynh/_components/ProgressSummary.tsx:69:  const day = daySel && chart.days.find((d) => d.day === daySel && d.total > 0) ? daySel : null;
web/app/phu-huynh/_components/ProgressSummary.tsx:70:  const activeDays = chart.days.filter((d) => d.total > 0).length;
web/app/phu-huynh/_components/ProgressSummary.tsx:77:        <button type="button" className={s.segBtn} aria-pressed={range === 7} onClick={() => setRange(7)}>7 ngày</button>
web/app/phu-huynh/_components/ProgressSummary.tsx:78:        <button type="button" className={s.segBtn} aria-pressed={range === 30} onClick={() => setRange(30)}>30 ngày</button>
web/app/phu-huynh/_components/ProgressSummary.tsx:101:      <OpTiles items={tally} selected={op} onSelect={(o) => setOpSel(o)} />
web/app/(child)/tien-bo/page.tsx:13:import { OpTiles } from "@/components/visual/OpTiles";
web/app/(child)/tien-bo/page.tsx:91:      <OpTiles kid showCount={false} items={weekTally} selected={op} onSelect={(o) => { setOpSel(o); if (o) setReview(true); }} />
  const title = useRef<HTMLHeadingElement>(null);
  const firstStep = useRef(true);
  useEffect(() => {
    if (firstStep.current) { firstStep.current = false; return; }
    const a = document.activeElement;
    if (a instanceof HTMLTextAreaElement || a instanceof HTMLInputElement) return;
    const h = title.current;
    if (!h) return;
    // Chạm/chuột vừa xong: focus bằng mã vẫn được tính là focus-visible khi nút vừa bấm đã biến mất, nên tắt khung cho đến khi có phím.
    if (pointerLast.current) h.dataset.pointer = "1"; else delete h.dataset.pointer;
    h.focus({ preventScroll: true });
  }, [step, skill, level >= 4]);
}) {
  const [open, setOpen] = useState(defaultOpen);
  const [limit, setLimit] = useState(initialLimit);
  const id = useId();
  const { shown, more } = limitItems(items, limit);
  if (!items.length) return null;
  return (
    <section className={s.group}>
      <button type="button" className={s.groupHead} aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        {illustration ? <img src={illustrationSrc(illustration)} alt="" aria-hidden="true" /> : null}
        <span>{title}</span>
        <span className={s.badge} aria-label={`${items.length} mục`}>{items.length}</span>
        <span aria-hidden="true" className={`${s.chev} ${open ? s.chevOpen : ""}`}>›</span>
      </button>
      <div id={id} hidden={!open}>
        <ul className={`${s.list} ${horizontal ? s.scroll : ""}`}>
          {shown.map((it, i) => <li key={keyOf ? keyOf(it, i) : i}>{renderItem(it, i)}</li>)}
        </ul>
        {more > 0 && <button type="button" className={moreLabel ? s.moreLink : s.more} onClick={() => setLimit(limit + step)}>{moreLabel ? <>{moreLabel(more)}<span aria-hidden="true" className={s.moreCaret}><Icon name="chevron" size={16} strokeWidth={3} /></span></> : `+${more}`}</button>}
      </div>
    </section>
  );
}
89:.pathLine { fill: none; stroke: #b9d3a8; stroke-width: 6; stroke-linecap: round; stroke-dasharray: 2 12; vector-effect: non-scaling-stroke; }
90:.node { position: absolute; transform: translate(-50%, -50%); display: flex; flex-direction: column; align-items: center; gap: 2px; width: 64px; padding: 0; border: 0; background: transparent; font: inherit; color: var(--ink); cursor: pointer; }
91:.nodeDot { display: grid; place-items: center; width: 52px; height: 52px; border-radius: 50%; border: 3px dashed #94a3b8; background: #fff; }
95:.nodeDot img { width: 36px; height: 36px; display: block; }
102:.glyph { display: inline-grid; place-items: center; min-width: 48px; height: 48px; padding: 0 10px; border-radius: 14px; background: #e6effa; color: #1c4f8b; font-size: 1.5rem; font-weight: 800; }
104:.foot a { display: inline-flex; align-items: center; gap: 6px; min-height: 44px; padding: 0 8px; color: #1c4f8b; font-weight: 700; text-decoration: none; }
49:test("hợp lệ: ba mẹ tạo tài khoản bé, bé đăng nhập ở máy riêng, hai phiên cùng hoạt động", async () => {
71:test("tên đăng nhập tự chọn: không phân biệt hoa thường, trùng toàn hệ thống (kể cả tên phụ huynh) bị từ chối, sai dạng bị từ chối", async () => {
84:test("PIN: 4–6 số, PIN dễ đoán bị từ chối, CSDL chỉ giữ băm", async () => {
96:test("sai thông tin: tên lạ, PIN sai, tài khoản tạm khóa đều trả cùng một lỗi chung", async () => {
112:test("khóa theo tài khoản: 5 lần sai thì khóa, kể cả PIN đúng; hết hạn khóa vào lại được", async () => {
115:        check("hỏi bài/chọn: nút chính là Gõ đề (Reader chưa nối), thẻ cao >= 150px", cam["height"] >= 150, f"{cam['height']:.0f}")
118:        check("hỏi bài/chọn: Reader tắt: không còn Chụp bài/Chọn ảnh, có dòng 'chưa sẵn sàng' và lối Gõ đề", "chưa sẵn sàng" in C.inner_text("main") and C.get_by_role("button", name="Chụp bài").count() == 0 and C.get_by_role("button", name="Chọn ảnh").count() == 0)
122:    # ---- Reader tắt: URL ảnh trực tiếp vẫn ra Gõ đề, không dẫn vào upload
123:    for u in ("/hoi-bai?anh=chup", "/hoi-bai?anh=chon"):
126:        check(f"hỏi bài @{w}x{h}: Reader tắt, vào thẳng {u} ra ô Gõ đề, không có ô chọn ảnh", C.locator("textarea").count() == 1 and C.locator("input[type=file]").count() == 0)

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "[Console]::OutputEncoding=[Text.Encoding]::UTF8; Get-Content web/components/visual/ListGroup.tsx -Encoding UTF8 | Select-Object -Last 23; Get-Content web/components/visual/GrowthPath.tsx -Encoding UTF8 | Select-Object -Last 21; rg -n 'weekTally|week|daySel' 'web/app/(child)/tien-bo/page.tsx'; rg -n '44|48|mầm|5 ô' docs/23-chia-task.md | Where-Object {"'$_ -match '"'"'^9'"\\d\\d:|"'^10'"\\d\\d:'} | Select-Object -Last 7; rg -n 'test\\(' web/tests/server-ui-round16-lesson.test.ts | Select-Object -First 5" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 128ms:
}) {
  const [open, setOpen] = useState(defaultOpen);
  const [limit, setLimit] = useState(initialLimit);
  const id = useId();
  const { shown, more } = limitItems(items, limit);
  if (!items.length) return null;
  return (
    <section className={s.group}>
      <button type="button" className={s.groupHead} aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        {illustration ? <img src={illustrationSrc(illustration)} alt="" aria-hidden="true" /> : null}
        <span>{title}</span>
        <span className={s.badge} aria-label={`${items.length} mục`}>{items.length}</span>
        <span aria-hidden="true" className={`${s.chev} ${open ? s.chevOpen : ""}`}>›</span>
      </button>
      <div id={id} hidden={!open}>
        <ul className={`${s.list} ${horizontal ? s.scroll : ""}`}>
          {shown.map((it, i) => <li key={keyOf ? keyOf(it, i) : i}>{renderItem(it, i)}</li>)}
        </ul>
        {more > 0 && <button type="button" className={moreLabel ? s.moreLink : s.more} onClick={() => setLimit(limit + step)}>{moreLabel ? <>{moreLabel(more)}<span aria-hidden="true" className={s.moreCaret}><Icon name="chevron" size={16} strokeWidth={3} /></span></> : `+${more}`}</button>}
      </div>
    </section>
  );
}
export function GrowthPath({ path, selectedDay, onSelectDay }: { path: Path; selectedDay: string | null; onSelectDay: (day: string) => void }) {
  if (path.nodes.length === 0) return null;
  const active = path.nodes.filter((n) => n.active).length;
  return (
    <div className={s.box} role="group" aria-label="Những ngày tớ học">
      <p className="sr-only">{`Bảy ngày gần nhất, từ cũ đến mới: tớ học ${active} ngày.`}</p>
      <div className={s.line} aria-hidden="true" />
      <div className={s.row}>
        {path.nodes.map((n) => (
          <button key={n.day} type="button" className={`${s.node} ${n.active ? s.on : ""} ${n.isToday ? s.today : ""} ${selectedDay === n.day ? s.sel : ""}`}
            aria-pressed={selectedDay === n.day} disabled={!n.active}
            aria-label={`${weekdayShort(n.day)} ${dateShort(n.day)}${n.isToday ? ", hôm nay" : ""}: ${n.active ? "có học" : "chưa học"}`}
            onClick={() => onSelectDay(n.day)}>
            <span className={s.dot}>{n.active && <img src="/illustrations/leaf.svg" alt="" aria-hidden="true" />}</span>
            <span className={s.wd} aria-hidden="true">{n.isToday ? "Nay" : weekdayShort(n.day)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
10:import { dateShort, OP_SYMBOL, weekdayShort } from "@/components/visual/progressLogic";
60:  const [daySel, setDaySel] = useState<string | null>(null);
67:  const day = daySel && path.nodes.some((n) => n.day === daySel && n.active) ? daySel : null;
69:  const week = new Set(path.nodes.map((n) => n.day));
70:  const weekTally = (["add", "sub", "mul"] as Operation[]).map((o) => ({ op: o, total: activityEntries(profile).filter((e) => week.has(e.day) && opOf(e.track_id) === o).length }));
82:            <h3>{weekdayShort(day)} {dateShort(day)}</h3>
91:      <OpTiles kid showCount={false} items={weekTally} selected={op} onSelect={(o) => { setOpSel(o); if (o) setReview(true); }} />
995:**Nghiệm thu** — Việc ≤ 50 từ khi gấp, ≤ 1.050 px kể cả 36 việc demo. Soạn cặp ≤ 35 từ, ≤ 844 px. Việc 22/12 đứng trước 20/12 và 23/12 khi hôm nay là 22/12. Không render 23 hàng lịch sử mặc định. Việc tự báo không dùng khiên xanh. Hoàn tất checklist không tự tạo xác nhận. Vào tập thử không đổi việc thật.
1026:- Sai: thay lời Lạc tại chỗ, không nối đoạn dài. Ở 390 × 844 vẫn thấy câu hỏi và lựa chọn, không bị thanh dưới che. Đề dài: thu gọn, luôn có “Xem đề”.
1059:     [Lạc chăm mầm cây]
1070:| Đường mầm | `GrowthPath` 7 điểm 48 px, MỘT hàng đọc từ trái sang phải (cũ → “Nay”), mỗi điểm có thứ + số ngày. Có hoạt động = lá xanh, chưa có = vòng nét đứt, hôm nay có viền xanh dương. Mỗi ngày một mầm, không tăng theo số câu đúng |
1071:| Chạm mầm | Mở ≤ 3 lượt gần nhất của ngày |
1080:| Chưa có lần thử | Hạt mầm + nút “Hỏi bài” nếu được phép. Không điểm 0, không biểu đồ giả |
1084:**Nghiệm thu** — ≤ 32 từ, ≤ 844 px kể cả vùng cuộn. Lịch sử một chạm. Tắt quyền hồ sơ thì không hiện mầm từ dữ liệu cũ. Tôn trọng giảm chuyển động.
31:test("P1-d: kho công khai (client) khớp kho máy chủ về id, đề, nhãn, mức và KHÔNG có phép tính/kết quả", () => {
37:test("P1-d: kiểm bước do máy chủ chấm; sai thì chỉ nói chưa đúng, không lộ gì", async () => {
54:test("P1-d: gợi ý mức 1-3 không chứa kết quả; mức 4 ghi sự kiện solution_viewed rồi mới trả cách làm", async () => {
60:    assert.ok(!re.test(r.body.lines.join(" ")), `mức ${level}`);
67:  assert.ok(re.test(r4.body.lines.join(" ")));

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "[Console]::OutputEncoding=[Text.Encoding]::UTF8; Get-Content web/components/visual/GrowthPath.module.css -Encoding UTF8 | Select-Object -First 12; rg -n 'limitItems|more:' web/components/visual; rg -n 'weekTally|week|daySel' 'web/app/(child)/tien-bo/page.tsx'; rg -n 'setLimit|more' 'web/app/(child)/viec-hom-nay/page.tsx'; rg -n 'Chỉ tập|tập thử|5 ô' docs/23-chia-task.md | Select-Object -First 5" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 172ms:
Get-Content : Cannot find path 'C:\Users\Admin\Downloads\3 chang linh ngu 
lam\web\components\visual\GrowthPath.module.css' because it does not exist.
At line:2 char:50
+ ... ing]::UTF8; Get-Content web/components/visual/GrowthPath.module.css - ...
+                 ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    + CategoryInfo          : ObjectNotFound: (C:\Users\Admin\...Path.module.css:String) [Get-Content], ItemNotFoundEx 
   ception
    + FullyQualifiedErrorId : PathNotFound,Microsoft.PowerShell.Commands.GetContentCommand
 
web/components/visual\ListGroup.tsx:5:import { illustrationSrc, limitItems, type IllustrationName } from "./logic-b.ts";
web/components/visual\ListGroup.tsx:12:  moreLabel?: (more: number) => string;
web/components/visual\ListGroup.tsx:17:  const { shown, more } = limitItems(items, limit);
web/components/visual\logic-b.ts:30:export function limitItems<T>(items: readonly T[], limit: number): { shown: T[]; more: number } {
web/components/visual\logic-b.ts:32:  return { shown: items.slice(0, l), more: Math.max(0, items.length - l) };
web/components/visual\visualB.module.css:45:.groupHead:focus-visible, .more:focus-visible, .moreLink:focus-visible { outline: 3px solid var(--ink, #20343b); outline-offset: 2px; border-radius: 10px; }
10:import { dateShort, OP_SYMBOL, weekdayShort } from "@/components/visual/progressLogic";
60:  const [daySel, setDaySel] = useState<string | null>(null);
67:  const day = daySel && path.nodes.some((n) => n.day === daySel && n.active) ? daySel : null;
69:  const week = new Set(path.nodes.map((n) => n.day));
70:  const weekTally = (["add", "sub", "mul"] as Operation[]).map((o) => ({ op: o, total: activityEntries(profile).filter((e) => week.has(e.day) && opOf(e.track_id) === o).length }));
82:            <h3>{weekdayShort(day)} {dateShort(day)}</h3>
91:      <OpTiles kid showCount={false} items={weekTally} selected={op} onSelect={(o) => { setOpSel(o); if (o) setReview(true); }} />
31:  const [limit, setLimit] = useState(3);
34:  const moreToday = g.today.length - todayShown.length;
82:          {moreToday > 0 && <button type="button" className={css.more} onClick={() => setLimit(limit + 5)}>+{moreToday}</button>}
847:| Bé Soạn cặp | 35 | 844 px | 20 từ (29 khi tập thử) · 591 px (vòng 25) |
988:[ ⭐ Chỉ tập thử ]
992:- Tập thử: lưới 5 ô đồ vật (danh sách, sách vở, hộp bút, xếp cặp, kiểm tra) hiện cùng lúc, chạm để đánh dấu hoặc bỏ. Giữ thiết kế này (chốt vòng 20): bé thấy ngay cả 5 món và còn bao nhiêu, ít bước hơn so với từng ô một, và khớp khung 0/5 của việc thật. Đủ 5 ô mới có “Xong lượt tập”. Chip trung tính (không vàng cảnh báo) “Chỉ tập thử” hiện suốt trong lượt tập. Không tạo việc, không báo ba mẹ. Mẫu và gợi ý cục bộ vẫn dùng khi mất mạng hoặc AI lỗi.
995:**Nghiệm thu** — Việc ≤ 50 từ khi gấp, ≤ 1.050 px kể cả 36 việc demo. Soạn cặp ≤ 35 từ, ≤ 844 px. Việc 22/12 đứng trước 20/12 và 23/12 khi hôm nay là 22/12. Không render 23 hàng lịch sử mặc định. Việc tự báo không dùng khiên xanh. Hoàn tất checklist không tự tạo xác nhận. Vào tập thử không đổi việc thật.
1001:| Chưa bắt đầu, tập thử, hướng dẫn tại máy | 🧑 “Tìm người lớn” | Mở màn nhỏ `/gioi-thieu/nguoi-lon`: một hình bàn tay giơ, một dòng “Gọi ba mẹ hoặc thầy cô”, nút “Quay lại” (về đúng màn trước, giữ nguyên lượt tập). Cùng nhãn thì cùng hành vi ở Nhà, Việc (chưa bắt đầu), Soạn cặp tập thử. Không gửi gì, không báo ba mẹ |

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "[Console]::OutputEncoding=[Text.Encoding]::UTF8; rg -n 'nguoi-lon|Tìm người|useState|sessionStorage|tập thử' 'web/app/(child)/chuan-bi-cap/page.tsx' 'web/app/(child)/gioi-thieu/nguoi-lon/page.tsx'; rg -n '44|48|width' web/components/visual -g '*growth*.css'; rg -n 'weekTally|week|daySel' 'web/app/(child)/tien-bo/page.tsx'" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 46ms:
web/app/(child)/gioi-thieu/nguoi-lon/page.tsx:1:// Bé – Tìm người lớn: màn nhỏ, một hình và một dòng. KHÔNG gửi yêu cầu nào (khác "Cần giúp" trong từng việc).
web/app/(child)/gioi-thieu/nguoi-lon/page.tsx:4:import css from "./nguoi-lon.module.css";
web/app/(child)/chuan-bi-cap/page.tsx:4:import { useEffect, useState } from "react";
web/app/(child)/chuan-bi-cap/page.tsx:37:  const [guide, setGuide] = useState<Guide | null>(null);
web/app/(child)/chuan-bi-cap/page.tsx:38:  const [ended, setEnded] = useState<"completed" | "ended" | null>(null);
web/app/(child)/chuan-bi-cap/page.tsx:39:  const [hintOpen, setHintOpen] = useState<string | null>(null);
web/app/(child)/chuan-bi-cap/page.tsx:40:  const [loaded, setLoaded] = useState(false);
web/app/(child)/chuan-bi-cap/page.tsx:83:  // Cùng nhãn, cùng hành vi với màn Việc: mở màn "Tìm người lớn", không gửi gì cho ba mẹ.
web/app/(child)/chuan-bi-cap/page.tsx:87:    router.push("/gioi-thieu/nguoi-lon");
web/app/(child)/chuan-bi-cap/page.tsx:92:  const tag = <span className={css.tag}><Icon name="play" size={16} />Chỉ tập thử</span>;
web/app/(child)/chuan-bi-cap/page.tsx:137:              <IllustratedAction illustration="star" label={capTasks.length ? "Chỉ tập thử" : "Tập thử"} variant={capTasks.length ? "plain" : "primary"} className={css.wide}
web/app/(child)/chuan-bi-cap/page.tsx:138:                aria-label={capTasks.length ? "Chỉ tập thử" : "Tập thử"} onClick={start} />
web/app/(child)/chuan-bi-cap/page.tsx:174:            <IllustratedAction illustration="raised-hand" variant="soft" label="Tìm người lớn"
web/app/(child)/chuan-bi-cap/page.tsx:175:              aria-label="Tìm người lớn" onClick={findAdult} />
web/components/visual\growth.module.css:2:.box { position: relative; width: 100%; max-width: 420px; margin: 0 auto; }
web/components/visual\growth.module.css:5:.node { display: flex; flex-direction: column; align-items: center; gap: 2px; width: 100%; min-height: 76px; padding: 0; border: 0; background: transparent; font: inherit; color: var(--ink); cursor: pointer; }
web/components/visual\growth.module.css:7:.dot { display: grid; place-items: center; width: 100%; max-width: 44px; aspect-ratio: 1; border-radius: 50%; border: 3px dashed #94a3b8; background: #fff; }
web/components/visual\growth.module.css:11:.dot img { width: 66%; height: 66%; display: block; }
10:import { dateShort, OP_SYMBOL, weekdayShort } from "@/components/visual/progressLogic";
60:  const [daySel, setDaySel] = useState<string | null>(null);
67:  const day = daySel && path.nodes.some((n) => n.day === daySel && n.active) ? daySel : null;
69:  const week = new Set(path.nodes.map((n) => n.day));
70:  const weekTally = (["add", "sub", "mul"] as Operation[]).map((o) => ({ op: o, total: activityEntries(profile).filter((e) => week.has(e.day) && opOf(e.track_id) === o).length }));
82:            <h3>{weekdayShort(day)} {dateShort(day)}</h3>
91:      <OpTiles kid showCount={false} items={weekTally} selected={op} onSelect={(o) => { setOpSel(o); if (o) setReview(true); }} />

codex
# Đánh giá UX/UI vòng 25

**Điểm tổng: 8,6/10 — Chấp nhận bản demo cho ba mẹ và bé tự thao tác.**

Tôi thay đổi kết luận so với vòng 18. Những vấn đề lớn về mật độ chữ, phân cấp hành động, phân biệt trạng thái việc và chức năng đọc ảnh chưa hoạt động đã được xử lý đủ tốt.

**Không cần thêm một vòng thiết kế lại toàn bộ 10 màn.** Việc quan trọng nhất tiếp theo là quan sát người dùng thật.

Tôi đã đối chiếu 10 ảnh, báo cáo vòng 19–20 và 25, `docs/23`, bộ đếm chữ, mã giao diện và các kiểm thử liên quan. Đây là review chỉ đọc. Kết quả 370/370 và 24 bộ e2e lấy từ báo cáo vòng 25, tôi chưa chạy lại độc lập. Thư mục build `.next-v` hiện không có trong checkout để kiểm tra lại bundle.

## 1. Chấm từng màn hình

Quy ước: ✅ Đạt · 🟡 Một phần · 🔴 Chưa đạt.

Chữ được ghi theo **UI + nội dung / ngưỡng UI**. Chiều cao là chiều cao nội dung thật tại 390px theo [bảng đo vòng 25](../../docs/reports/do-10-man-vong25.md).

| Màn hình | Chữ / ngưỡng | Cao / ngưỡng px | CTA | Trực quan | Kết quả | Điểm |
|---|---:|---:|:---:|:---:|:---:|---:|
| PH – Hôm nay | 42+26 / 65 | 876 / 1.000 | ✅ | ✅ | ✅ | 8,8 |
| PH – Tiến bộ | 42+3 / 55 | 760 / 950 | ✅ | ✅ | ✅ | 9,0 |
| PH – Giao việc | 31+18 / 45 | 704 / 900 | ✅ | ✅ | ✅ | 8,8 |
| PH – Gia đình | 35+6 / 45 | 739 / 900 | ✅ | ✅ | ✅ | 8,7 |
| PH – Giao máy | 23+3 / 32 | 522 / 844 | ✅ | ✅ | ✅ | 8,8 |
| Bé – Nhà | 27+9 / 40 | 706 / 844 | ✅ | 🟡 | ✅ | 8,5 |
| Bé – Hỏi bài | 17+0 / 24 | 522 / 844 | ✅ | 🟡 | 🟡 | 8,0 |
| Bé – Việc | 44+17 / 50 | 772 / 1.050 | ✅ | 🟡 | ✅ | 8,6 |
| Bé – Của tớ | 30+0 / 32 | 543 / 844 | ✅ | ✅ | ✅ | 8,7 |
| Bé – Soạn cặp | 20+0 / 35 | 591 / 844 | ✅ | ✅ | ✅ | 8,6 |

**Tổng cộng 9 đạt, 1 một phần, 0 chưa đạt.**

- Cả 10 màn đạt ngân sách chữ UI và chiều cao ở cả 360, 390 và 1280px.
- Nếu tính toàn bộ chữ nhìn thấy như cách ước lượng vòng 18, ba màn vượt ngưỡng cũ gồm Hôm nay 68/65, Giao việc 49/45 và Bé Việc 61/50.
- Tôi chấp nhận cách tách nội dung người dùng của `_wordcount.py`. Tuy nhiên, tổng chữ vẫn có ý nghĩa khi đánh giá tải đọc thực tế, nhất là với trẻ 8 tuổi.

### Những lỗi còn nhìn thấy trong ảnh

| Màn | Nhận xét nghiêm khắc |
|---|---|
| **PH Hôm nay** | Thẻ ưu tiên rất rõ. Phần hoạt động cuối bị thanh điều hướng che trong ảnh full-page. Có kiểm thử cuộn thật nên chưa đủ căn cứ kết luận lỗi sử dụng. |
| **PH Tiến bộ** | Màn hoàn thiện nhất. Biểu đồ dễ đọc, hoa văn phân biệt được gợi ý. Từ “Ghi nhận” vẫn hơi trừu tượng với người mới. |
| **PH Giao việc** | Bố cục gọn, đúng thứ tự. Tên bé xuất hiện hai lần khá gần nhau. Chip “Soạn cặp đi” bị rút gọn về nghĩa. |
| **PH Gia đình** | Phân nhóm tốt. Nhãn quyền “Hướng dẫn” hơi chung chung, cần mở ⓘ mới hiểu phạm vi. |
| **PH Giao máy** | Hai lựa chọn phân biệt rõ. Khoảng trắng dưới lớn nhưng chấp nhận được với màn quyết định đơn giản. |
| **Bé Nhà** | CTA chính tốt. Ba ô công cụ xếp 2+1 khiến bố cục hơi lệch sau khi ẩn camera. Lời chào xuống hai dòng do tên demo. |
| **Bé Hỏi bài** | Nút Gõ đề rất rõ. Dòng “Đọc ảnh chưa sẵn sàng.” quá to, đậm, cạnh tranh thị giác với hành động chính. Ảnh vẫn có viền focus quanh tiêu đề. |
| **Bé Việc** | Đã phân biệt 1/5 việc và 2/3 bước. Phần dưới còn khá dày với bốn nhóm lịch sử và nhiều số đếm. |
| **Bé Của tớ** | Đường mầm dễ hiểu, cân đối. Khoảng trắng dưới khá lớn. Ngày không hoạt động chỉ có vòng nét đứt. |
| **Bé Soạn cặp** | Phân biệt việc thật và tập thử tốt. “Mở việc” hơi chung chung, “Bắt đầu” có thể tự nhiên hơn khi tiến độ 0/5. |

Phía ba mẹ đã đạt mức giao diện sản phẩm demo khá hoàn chỉnh. Phía bé vẫn thiên về giao diện tiện ích có nhân vật minh họa, nhưng đã đủ rõ để thử nghiệm độc lập.

## 2. Đối chiếu 11 mục SỬA TIẾP vòng 18

Theo [đánh giá vòng 18, mục 5](../../docs/reports/danh-gia-codex-ux-vong18.md#L2440).

| Mục | Kết quả | Lý do |
|---|:---:|---|
| P0.1 – Bảo vệ đáp án | ✅ | API mode mặc định, chấm trên server, có kiểm phản hồi và quét bundle production. |
| P1.1 – Giao việc | ✅ | Tiêu đề và CTA đúng, xem trước gấp, người nhận rõ, 31 chữ UI, 704px. |
| P1.2 – Nhà | ✅ | Một CTA nổi trội, công cụ phụ nhẹ hơn, có màn Tìm người lớn riêng. |
| P1.3 – Việc hôm nay | ✅ | Có khiên, nhãn Đã xác nhận và đơn vị bước/việc rõ ràng. |
| P1.4 – PH Hôm nay | ✅ | Không lặp thẻ ưu tiên, có Xem thêm, tổng khớp ảnh, chiều cao đạt. |
| P1.5 – Biểu đồ | ✅ | Cột tối thiểu 44px, hỗ trợ cuộn ngang, hai ô phép tính chia đều. |
| P1.6 – Focus Hỏi bài | ✅ | Chuyển focus có chủ đích, phân biệt chạm và bàn phím, có e2e riêng. |
| P1.7 – Của tớ | ✅ | 30 chữ, 543px, đủ liên kết cuối, phạm vi phép tính theo 7 ngày khớp PH. |
| P1.8 – Đo và tài liệu | 🟡 | Đã thống nhất bộ đếm, seed, ba kích thước và kiểm chữ 200%. `docs/23` còn số liệu sai. |
| P2.1 – Gia đình/Giao máy | ✅ | Hàng quyền tách rõ, nút thông tin đủ lớn, bỏ Thêm bé khỏi bước chọn thiết bị. |
| P2.2 – Soạn cặp | ✅ | Nhãn Chỉ tập thử rõ, lưới 5 món được chốt lại tại BE07, tách khỏi việc thật. |

**10/11 đạt, 1/11 đạt một phần.** Không còn P0 của vòng 18 cần mở lại theo bằng chứng hiện có.

## 3. Lỗi UX luồng và a11y còn lại

| Ưu tiên | Phát hiện | Ảnh hưởng |
|---|---|---|
| **P1** | Chưa quan sát ba mẹ và bé thật theo B01e. | Chưa biết trẻ có tự hiểu biểu tượng, trạng thái và đường xin giúp hay không. |
| **P1** | Chưa kiểm điện thoại thật với bàn phím ảo tại Gõ đề, PIN và nhập kết quả. | Có thể phát sinh che CTA hoặc mất vị trí cuộn mà viewport mô phỏng chưa phát hiện. |
| **P2** | `hoi-bai/page.tsx:399` dùng kiểu `heroSay` cho thông báo Reader chưa sẵn sàng. | Trẻ dễ chú ý đến chức năng không dùng được. |
| **P2** | `ListGroup.tsx` hiển thị `more` là toàn bộ số còn lại nhưng mỗi lần chỉ tăng `limit` theo `step`. | Khi còn 12 việc và bước là 5, “Xem thêm 12” chỉ mở thêm 5. |
| **P2** | `growth.module.css:7` giới hạn hình mầm 44px, trong khi BE14 ghi 48px và yêu cầu hiện số ngày. | Sai khác đặc tả. Cần phân biệt kích thước hình với vùng chạm của nút. |

### Những điểm tôi không còn xem là lỗi chặn demo

- **Reader chưa tích hợp** — Nhà và Hỏi bài đã dùng chung `readerReady`; hai URL `?anh=chup` và `?anh=chon` trở về nhập chữ khi Reader tắt. Đúng phạm vi hiện tại.
- **Xin giúp** — Hỏi bài đã bỏ lời hứa gửi cho ba mẹ. Việc thật có `help_sync` kiểm hai phiên và trạng thái hết cần giúp.
- **Focus màu xanh** — Ảnh số 3 còn viền quanh H1, nhưng viền focus bàn phím là cần thiết. Với mã và e2e hiện tại, chưa đủ bằng chứng để kết luận lỗi cảm ứng.
- **Chữ 200%** — Phạm vi kiểm đã tốt hơn đáng kể, gồm cả các bước sâu. Không yêu cầu viết lại giao diện chỉ vì chưa có thiết bị thật.

## 4. Kiểm tra bốn bất biến

| Bất biến | Kết quả | Bằng chứng |
|---|:---:|---|
| Không lộ đáp án trước khi giải trong API mode | ✅ | `useLesson.ts`, `bank-public.ts`, `server-ui-round16-lesson.test.ts` kiểm kho công khai, phản hồi sai, gợi ý và bundle. |
| Bé tự báo ≠ ba mẹ xác nhận | ✅ | `server/tasks/service.ts:17–19,233` phân quyền hành động tại server. UI tách Con đã báo và Ba mẹ duyệt. |
| Hai tài khoản độc lập | ✅ | `server/auth/child-account.ts`, `server-child-account.test.ts`, e2e `child-account` và `help_sync`. |
| Không điểm tổng/xếp hạng | ✅ | `ProgressSummary.tsx`, `ActivityChart.tsx`, `GrowthPath.tsx` dùng lượt luyện, ngày học và loại hỗ trợ. |

Đây là kết luận trong phạm vi mã và bằng chứng kiểm thử đã xem, chưa phải kiểm toán bảo mật độc lập. Chế độ demo offline có bộ chấm phía client nên không dùng chế độ đó để chứng minh bất biến bảo vệ đáp án.

## 5. `docs/23-chia-task.md` đã khớp chưa?

**Khớp phần lớn, khoảng 90%.** Còn các điểm cụ thể sau.

| Vị trí | Sai khác cần sửa |
|---|---|
| [Dòng 583](../../docs/23-chia-task.md#L583) | Vẫn ghi tên bé phía PH chưa gắn `data-user-text`, dẫn bảng vòng 19. Mã và báo cáo hiện tại đã thay đổi. |
| [Dòng 845](../../docs/23-chia-task.md#L845) | Bé Việc ghi **41+17**, bảng vòng 25 là **44+17**. |
| [BE01–04](../../docs/23-chia-task.md#L879) | Mô tả camera là CTA mặc định khi không có việc, cần ghi rõ điều kiện Reader và quyền ảnh. |
| [Dòng 1070](../../docs/23-chia-task.md#L1070) | Đặc tả mầm 48px, thứ và số ngày. Bản hiện tại có hình tối đa 44px, số ngày nằm trong nhãn hỗ trợ. |
| [Cuối tài liệu](../../docs/23-chia-task.md#L1147) | Nhật ký kết thúc ở vòng 24, còn mô tả Chụp bài/Chọn ảnh là hàng phụ. Cần bổ sung quyết định ẩn hoàn toàn ở vòng 25. |

BE07 đã ghi nhận quyết định giữ lưới 5 món tập thử. Tôi chấp nhận quyết định này.

## 6. KẾT LUẬN

| Hạng mục | Điểm |
|---|---:|
| UX/UI ba mẹ | 8,8/10 |
| UX/UI bé | 8,5/10 |
| Phân cấp và khả năng đọc | 8,7/10 |
| Luồng liên kết hai vai | 8,8/10 |
| Accessibility và bằng chứng kiểm thử | 8,2/10 |
| **Tổng thể** | **8,6/10** |

### Có thể giao cho ba mẹ và bé tự dùng chưa?

| Mục đích | Quyết định |
|---|---|
| Demo nội bộ, thuyết trình | ✅ Sẵn sàng |
| Ba mẹ và bé tự thao tác với dữ liệu mẫu, người quan sát không hướng dẫn trước | ✅ Sẵn sàng |
| Nghiệm thu khả năng tự sử dụng thực tế của trẻ 8–12 tuổi | 🟡 Chờ B01e |
| Phát hành cho gia đình dùng độc lập ngoài phạm vi thử nghiệm | ❌ Chưa đủ bằng chứng |

### SỬA TIẾP — Danh sách cuối

| Ưu tiên | File/phạm vi | Thay đổi và nghiệm thu |
|---|---|---|
| **P1.1** | `docs/23-chia-task.md` – B01e | Quan sát hai nhóm tuổi với sự đồng ý phù hợp. Ghi thời gian, số lần nhắc, bấm nhầm và khả năng phân biệt đã báo/chưa báo. Mục tiêu tìm đường hỏi bài ≤5 giây. |
| **P1.2** | `hoi-bai/`, `vao/`, luồng PIN | Thử điện thoại thật với bàn phím ảo. Nhập đề, PIN và đáp án được, CTA tiếp cận được, không mất dữ liệu khi cuộn. |
| **P2.1** | `hoi-bai/page.tsx`, `hoi.module.css`, `nha.module.css` | Giảm độ nổi thông báo Reader, cân lại ba ô công cụ. Gõ đề và Làm tiếp vẫn là trọng tâm. |
| **P2.2** | `components/visual/ListGroup.tsx` | Hiện đúng số sẽ mở hoặc mở toàn bộ số đã hứa. Kiểm trường hợp còn nhiều hơn 5 việc. |
| **P2.3** | `docs/23-chia-task.md` | Đồng bộ năm sai khác trên với bảng đo và mã vòng 25. |

**Chốt vòng 25: DUYỆT DEMO.**

Tôi không đề nghị tiếp tục vòng 26 chỉ để giảm thêm vài chữ, thu nhỏ nhân vật hoặc chỉnh khoảng trắng. Chi phí sửa giao diện lúc này có thể lớn hơn lợi ích.

Hãy giữ bản hiện tại làm mốc, chuyển sang B01e và để kết quả sử dụng thực tế quyết định vòng sửa tiếp theo. Chưa đánh dấu hoàn tất B01 khi chưa có quan sát thật.

*Không sửa file, không thay đổi trạng thái harness.*
tokens used
44,291
# Đánh giá UX/UI vòng 25

**Điểm tổng: 8,6/10 — Chấp nhận bản demo cho ba mẹ và bé tự thao tác.**

Tôi thay đổi kết luận so với vòng 18. Những vấn đề lớn về mật độ chữ, phân cấp hành động, phân biệt trạng thái việc và chức năng đọc ảnh chưa hoạt động đã được xử lý đủ tốt.

**Không cần thêm một vòng thiết kế lại toàn bộ 10 màn.** Việc quan trọng nhất tiếp theo là quan sát người dùng thật.

Tôi đã đối chiếu 10 ảnh, báo cáo vòng 19–20 và 25, `docs/23`, bộ đếm chữ, mã giao diện và các kiểm thử liên quan. Đây là review chỉ đọc. Kết quả 370/370 và 24 bộ e2e lấy từ báo cáo vòng 25, tôi chưa chạy lại độc lập. Thư mục build `.next-v` hiện không có trong checkout để kiểm tra lại bundle.

## 1. Chấm từng màn hình

Quy ước: ✅ Đạt · 🟡 Một phần · 🔴 Chưa đạt.

Chữ được ghi theo **UI + nội dung / ngưỡng UI**. Chiều cao là chiều cao nội dung thật tại 390px theo [bảng đo vòng 25](../../docs/reports/do-10-man-vong25.md).

| Màn hình | Chữ / ngưỡng | Cao / ngưỡng px | CTA | Trực quan | Kết quả | Điểm |
|---|---:|---:|:---:|:---:|:---:|---:|
| PH – Hôm nay | 42+26 / 65 | 876 / 1.000 | ✅ | ✅ | ✅ | 8,8 |
| PH – Tiến bộ | 42+3 / 55 | 760 / 950 | ✅ | ✅ | ✅ | 9,0 |
| PH – Giao việc | 31+18 / 45 | 704 / 900 | ✅ | ✅ | ✅ | 8,8 |
| PH – Gia đình | 35+6 / 45 | 739 / 900 | ✅ | ✅ | ✅ | 8,7 |
| PH – Giao máy | 23+3 / 32 | 522 / 844 | ✅ | ✅ | ✅ | 8,8 |
| Bé – Nhà | 27+9 / 40 | 706 / 844 | ✅ | 🟡 | ✅ | 8,5 |
| Bé – Hỏi bài | 17+0 / 24 | 522 / 844 | ✅ | 🟡 | 🟡 | 8,0 |
| Bé – Việc | 44+17 / 50 | 772 / 1.050 | ✅ | 🟡 | ✅ | 8,6 |
| Bé – Của tớ | 30+0 / 32 | 543 / 844 | ✅ | ✅ | ✅ | 8,7 |
| Bé – Soạn cặp | 20+0 / 35 | 591 / 844 | ✅ | ✅ | ✅ | 8,6 |

**Tổng cộng 9 đạt, 1 một phần, 0 chưa đạt.**

- Cả 10 màn đạt ngân sách chữ UI và chiều cao ở cả 360, 390 và 1280px.
- Nếu tính toàn bộ chữ nhìn thấy như cách ước lượng vòng 18, ba màn vượt ngưỡng cũ gồm Hôm nay 68/65, Giao việc 49/45 và Bé Việc 61/50.
- Tôi chấp nhận cách tách nội dung người dùng của `_wordcount.py`. Tuy nhiên, tổng chữ vẫn có ý nghĩa khi đánh giá tải đọc thực tế, nhất là với trẻ 8 tuổi.

### Những lỗi còn nhìn thấy trong ảnh

| Màn | Nhận xét nghiêm khắc |
|---|---|
| **PH Hôm nay** | Thẻ ưu tiên rất rõ. Phần hoạt động cuối bị thanh điều hướng che trong ảnh full-page. Có kiểm thử cuộn thật nên chưa đủ căn cứ kết luận lỗi sử dụng. |
| **PH Tiến bộ** | Màn hoàn thiện nhất. Biểu đồ dễ đọc, hoa văn phân biệt được gợi ý. Từ “Ghi nhận” vẫn hơi trừu tượng với người mới. |
| **PH Giao việc** | Bố cục gọn, đúng thứ tự. Tên bé xuất hiện hai lần khá gần nhau. Chip “Soạn cặp đi” bị rút gọn về nghĩa. |
| **PH Gia đình** | Phân nhóm tốt. Nhãn quyền “Hướng dẫn” hơi chung chung, cần mở ⓘ mới hiểu phạm vi. |
| **PH Giao máy** | Hai lựa chọn phân biệt rõ. Khoảng trắng dưới lớn nhưng chấp nhận được với màn quyết định đơn giản. |
| **Bé Nhà** | CTA chính tốt. Ba ô công cụ xếp 2+1 khiến bố cục hơi lệch sau khi ẩn camera. Lời chào xuống hai dòng do tên demo. |
| **Bé Hỏi bài** | Nút Gõ đề rất rõ. Dòng “Đọc ảnh chưa sẵn sàng.” quá to, đậm, cạnh tranh thị giác với hành động chính. Ảnh vẫn có viền focus quanh tiêu đề. |
| **Bé Việc** | Đã phân biệt 1/5 việc và 2/3 bước. Phần dưới còn khá dày với bốn nhóm lịch sử và nhiều số đếm. |
| **Bé Của tớ** | Đường mầm dễ hiểu, cân đối. Khoảng trắng dưới khá lớn. Ngày không hoạt động chỉ có vòng nét đứt. |
| **Bé Soạn cặp** | Phân biệt việc thật và tập thử tốt. “Mở việc” hơi chung chung, “Bắt đầu” có thể tự nhiên hơn khi tiến độ 0/5. |

Phía ba mẹ đã đạt mức giao diện sản phẩm demo khá hoàn chỉnh. Phía bé vẫn thiên về giao diện tiện ích có nhân vật minh họa, nhưng đã đủ rõ để thử nghiệm độc lập.

## 2. Đối chiếu 11 mục SỬA TIẾP vòng 18

Theo [đánh giá vòng 18, mục 5](../../docs/reports/danh-gia-codex-ux-vong18.md#L2440).

| Mục | Kết quả | Lý do |
|---|:---:|---|
| P0.1 – Bảo vệ đáp án | ✅ | API mode mặc định, chấm trên server, có kiểm phản hồi và quét bundle production. |
| P1.1 – Giao việc | ✅ | Tiêu đề và CTA đúng, xem trước gấp, người nhận rõ, 31 chữ UI, 704px. |
| P1.2 – Nhà | ✅ | Một CTA nổi trội, công cụ phụ nhẹ hơn, có màn Tìm người lớn riêng. |
| P1.3 – Việc hôm nay | ✅ | Có khiên, nhãn Đã xác nhận và đơn vị bước/việc rõ ràng. |
| P1.4 – PH Hôm nay | ✅ | Không lặp thẻ ưu tiên, có Xem thêm, tổng khớp ảnh, chiều cao đạt. |
| P1.5 – Biểu đồ | ✅ | Cột tối thiểu 44px, hỗ trợ cuộn ngang, hai ô phép tính chia đều. |
| P1.6 – Focus Hỏi bài | ✅ | Chuyển focus có chủ đích, phân biệt chạm và bàn phím, có e2e riêng. |
| P1.7 – Của tớ | ✅ | 30 chữ, 543px, đủ liên kết cuối, phạm vi phép tính theo 7 ngày khớp PH. |
| P1.8 – Đo và tài liệu | 🟡 | Đã thống nhất bộ đếm, seed, ba kích thước và kiểm chữ 200%. `docs/23` còn số liệu sai. |
| P2.1 – Gia đình/Giao máy | ✅ | Hàng quyền tách rõ, nút thông tin đủ lớn, bỏ Thêm bé khỏi bước chọn thiết bị. |
| P2.2 – Soạn cặp | ✅ | Nhãn Chỉ tập thử rõ, lưới 5 món được chốt lại tại BE07, tách khỏi việc thật. |

**10/11 đạt, 1/11 đạt một phần.** Không còn P0 của vòng 18 cần mở lại theo bằng chứng hiện có.

## 3. Lỗi UX luồng và a11y còn lại

| Ưu tiên | Phát hiện | Ảnh hưởng |
|---|---|---|
| **P1** | Chưa quan sát ba mẹ và bé thật theo B01e. | Chưa biết trẻ có tự hiểu biểu tượng, trạng thái và đường xin giúp hay không. |
| **P1** | Chưa kiểm điện thoại thật với bàn phím ảo tại Gõ đề, PIN và nhập kết quả. | Có thể phát sinh che CTA hoặc mất vị trí cuộn mà viewport mô phỏng chưa phát hiện. |
| **P2** | `hoi-bai/page.tsx:399` dùng kiểu `heroSay` cho thông báo Reader chưa sẵn sàng. | Trẻ dễ chú ý đến chức năng không dùng được. |
| **P2** | `ListGroup.tsx` hiển thị `more` là toàn bộ số còn lại nhưng mỗi lần chỉ tăng `limit` theo `step`. | Khi còn 12 việc và bước là 5, “Xem thêm 12” chỉ mở thêm 5. |
| **P2** | `growth.module.css:7` giới hạn hình mầm 44px, trong khi BE14 ghi 48px và yêu cầu hiện số ngày. | Sai khác đặc tả. Cần phân biệt kích thước hình với vùng chạm của nút. |

### Những điểm tôi không còn xem là lỗi chặn demo

- **Reader chưa tích hợp** — Nhà và Hỏi bài đã dùng chung `readerReady`; hai URL `?anh=chup` và `?anh=chon` trở về nhập chữ khi Reader tắt. Đúng phạm vi hiện tại.
- **Xin giúp** — Hỏi bài đã bỏ lời hứa gửi cho ba mẹ. Việc thật có `help_sync` kiểm hai phiên và trạng thái hết cần giúp.
- **Focus màu xanh** — Ảnh số 3 còn viền quanh H1, nhưng viền focus bàn phím là cần thiết. Với mã và e2e hiện tại, chưa đủ bằng chứng để kết luận lỗi cảm ứng.
- **Chữ 200%** — Phạm vi kiểm đã tốt hơn đáng kể, gồm cả các bước sâu. Không yêu cầu viết lại giao diện chỉ vì chưa có thiết bị thật.

## 4. Kiểm tra bốn bất biến

| Bất biến | Kết quả | Bằng chứng |
|---|:---:|---|
| Không lộ đáp án trước khi giải trong API mode | ✅ | `useLesson.ts`, `bank-public.ts`, `server-ui-round16-lesson.test.ts` kiểm kho công khai, phản hồi sai, gợi ý và bundle. |
| Bé tự báo ≠ ba mẹ xác nhận | ✅ | `server/tasks/service.ts:17–19,233` phân quyền hành động tại server. UI tách Con đã báo và Ba mẹ duyệt. |
| Hai tài khoản độc lập | ✅ | `server/auth/child-account.ts`, `server-child-account.test.ts`, e2e `child-account` và `help_sync`. |
| Không điểm tổng/xếp hạng | ✅ | `ProgressSummary.tsx`, `ActivityChart.tsx`, `GrowthPath.tsx` dùng lượt luyện, ngày học và loại hỗ trợ. |

Đây là kết luận trong phạm vi mã và bằng chứng kiểm thử đã xem, chưa phải kiểm toán bảo mật độc lập. Chế độ demo offline có bộ chấm phía client nên không dùng chế độ đó để chứng minh bất biến bảo vệ đáp án.

## 5. `docs/23-chia-task.md` đã khớp chưa?

**Khớp phần lớn, khoảng 90%.** Còn các điểm cụ thể sau.

| Vị trí | Sai khác cần sửa |
|---|---|
| [Dòng 583](../../docs/23-chia-task.md#L583) | Vẫn ghi tên bé phía PH chưa gắn `data-user-text`, dẫn bảng vòng 19. Mã và báo cáo hiện tại đã thay đổi. |
| [Dòng 845](../../docs/23-chia-task.md#L845) | Bé Việc ghi **41+17**, bảng vòng 25 là **44+17**. |
| [BE01–04](../../docs/23-chia-task.md#L879) | Mô tả camera là CTA mặc định khi không có việc, cần ghi rõ điều kiện Reader và quyền ảnh. |
| [Dòng 1070](../../docs/23-chia-task.md#L1070) | Đặc tả mầm 48px, thứ và số ngày. Bản hiện tại có hình tối đa 44px, số ngày nằm trong nhãn hỗ trợ. |
| [Cuối tài liệu](../../docs/23-chia-task.md#L1147) | Nhật ký kết thúc ở vòng 24, còn mô tả Chụp bài/Chọn ảnh là hàng phụ. Cần bổ sung quyết định ẩn hoàn toàn ở vòng 25. |

BE07 đã ghi nhận quyết định giữ lưới 5 món tập thử. Tôi chấp nhận quyết định này.

## 6. KẾT LUẬN

| Hạng mục | Điểm |
|---|---:|
| UX/UI ba mẹ | 8,8/10 |
| UX/UI bé | 8,5/10 |
| Phân cấp và khả năng đọc | 8,7/10 |
| Luồng liên kết hai vai | 8,8/10 |
| Accessibility và bằng chứng kiểm thử | 8,2/10 |
| **Tổng thể** | **8,6/10** |

### Có thể giao cho ba mẹ và bé tự dùng chưa?

| Mục đích | Quyết định |
|---|---|
| Demo nội bộ, thuyết trình | ✅ Sẵn sàng |
| Ba mẹ và bé tự thao tác với dữ liệu mẫu, người quan sát không hướng dẫn trước | ✅ Sẵn sàng |
| Nghiệm thu khả năng tự sử dụng thực tế của trẻ 8–12 tuổi | 🟡 Chờ B01e |
| Phát hành cho gia đình dùng độc lập ngoài phạm vi thử nghiệm | ❌ Chưa đủ bằng chứng |

### SỬA TIẾP — Danh sách cuối

| Ưu tiên | File/phạm vi | Thay đổi và nghiệm thu |
|---|---|---|
| **P1.1** | `docs/23-chia-task.md` – B01e | Quan sát hai nhóm tuổi với sự đồng ý phù hợp. Ghi thời gian, số lần nhắc, bấm nhầm và khả năng phân biệt đã báo/chưa báo. Mục tiêu tìm đường hỏi bài ≤5 giây. |
| **P1.2** | `hoi-bai/`, `vao/`, luồng PIN | Thử điện thoại thật với bàn phím ảo. Nhập đề, PIN và đáp án được, CTA tiếp cận được, không mất dữ liệu khi cuộn. |
| **P2.1** | `hoi-bai/page.tsx`, `hoi.module.css`, `nha.module.css` | Giảm độ nổi thông báo Reader, cân lại ba ô công cụ. Gõ đề và Làm tiếp vẫn là trọng tâm. |
| **P2.2** | `components/visual/ListGroup.tsx` | Hiện đúng số sẽ mở hoặc mở toàn bộ số đã hứa. Kiểm trường hợp còn nhiều hơn 5 việc. |
| **P2.3** | `docs/23-chia-task.md` | Đồng bộ năm sai khác trên với bảng đo và mã vòng 25. |

**Chốt vòng 25: DUYỆT DEMO.**

Tôi không đề nghị tiếp tục vòng 26 chỉ để giảm thêm vài chữ, thu nhỏ nhân vật hoặc chỉnh khoảng trắng. Chi phí sửa giao diện lúc này có thể lớn hơn lợi ích.

Hãy giữ bản hiện tại làm mốc, chuyển sang B01e và để kết quả sử dụng thực tế quyết định vòng sửa tiếp theo. Chưa đánh dấu hoàn tất B01 khi chưa có quan sát thật.

*Không sửa file, không thay đổi trạng thái harness.*
