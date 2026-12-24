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
session id: 01a29f70-7d5d-7321-9a87-82061ef84fc4
--------
user
Đánh giá chỉ đọc VÒNG 22 (vòng 22 đã sửa 5 việc nhỏ vòng 21, có e2e chữ 200% và test bundle production chạy thật 369/369; sau khi sửa theo vòng 20; hỏi: đã đủ để ba mẹ và bé tự dùng chưa? có chấp nhận được không?) (chấm lại) UX/UI sau vòng sửa theo review vòng 18 của bạn (docs/reports/danh-gia-codex-ux-vong18.md, mục 5 "SỬA TIẾP"). Mười ảnh chụp mới 390×844 (full page, dữ liệu demo seed 36 việc) đính kèm: ph-hom-nay, ph-tien-bo, ph-giao-viec, ph-gia-dinh, ph-giao-may (ba mẹ); be-nha, be-hoi-bai, be-viec, be-cua-to, be-chuan-bi-cap (bé). Đọc báo cáo: docs/reports/ux-vong19-ba-me.md, ux-vong19-be.md, ux-vong19-dem-chu.md, ux-vong20-ton-dong.md (bảng đếm chữ chuẩn, bộ đếm web/e2e/_wordcount.py) và docs/23-chia-task.md. Kiểm cả mã web/app/phu-huynh/**, web/app/(child)/**, web/components/visual/**.
Chấm NGHIÊM, trung thực, như vòng 18: (1) bảng 10 màn: chữ/chiều cao so ngưỡng, CTA, trực quan, kết quả (đạt/một phần/chưa) + điểm /10; nêu lỗi còn nhìn thấy trong ảnh; (2) từng mục SỬA TIẾP của bạn (P0.1, P1.1–P1.8, P2.1, P2.2) đã xử lý đúng chưa (đạt/một phần/chưa, 1 dòng lý do); (3) lỗi UX luồng/a11y còn lại; (4) bất biến (đáp án không lộ ở API mode, bé tự báo ≠ ba mẹ xác nhận, hai tài khoản độc lập, không điểm tổng/xếp hạng); (5) docs/23 khớp thực tế chưa; (6) KẾT LUẬN: điểm tổng /10, sẵn sàng demo cho người dùng tự dùng chưa, và nếu CHƯA thì danh sách SỬA TIẾP ngắn theo ưu tiên (file, thay đổi, nghiệm thu). Tiếng Việt, ngắn gọn, có bảng; KHÔNG sửa file.

codex
Mình sẽ dùng skill `companion-review` để đối chiếu 10 ảnh với tiêu chí vòng 18, báo cáo và mã hiện tại. Mình chỉ đọc, không sửa file hay thay đổi trạng thái task.
exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command '[Console]::OutputEncoding = [Text.Encoding]::UTF8; python scripts/harness.py context; python scripts/harness.py status; Get-Content -Encoding UTF8 .agents/skills/companion-review/SKILL.md' in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 314ms:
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

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "[Console]::OutputEncoding = [Text.Encoding]::UTF8; python scripts/harness.py context --task B01; Get-Content .harness/prompts/review.md; rg -n 'P[012]\\.|ngưỡng|"'^#'"' docs/reports/danh-gia-codex-ux-vong18.md; rg --files docs/reports | rg 'vong2'; rg --files web/app/phu-huynh 'web/app/(child)' web/components/visual" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 291ms:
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
docs/reports\danh-gia-codex-ux-vong22.md
docs/reports\danh-gia-codex-ux-vong21.md
docs/reports\danh-gia-codex-ux-vong20.md
docs/reports\danh-gia-codex-nguoi-a-vong2.md
docs/reports\ux-vong20-ton-dong.md
web/components/visual\visualLogic.ts
web/components/visual\visualB.module.css
web/components/visual\visual.module.css
web/components/visual\TaskVisualRow.tsx
web/components/visual\StepDots.tsx
web/components/visual\StatusChip.tsx
web/components/visual\progressLogic.ts
web/components/visual\ProgressBar.tsx
web/components/visual\progress.module.css
web/components/visual\OpTiles.tsx
web/components/visual\MascotSpeech.tsx
web/components/visual\logic-b.ts
web/components/visual\ListGroup.tsx
web/components/visual\InfoSheet.tsx
web/components/visual\IllustratedAction.tsx
web/components/visual\IconToggle.tsx
web/components/visual\GrowthPath.tsx
web/components/visual\growth.module.css
web/components/visual\EmptyState.tsx
web/components/visual\BigNumberTile.tsx
web/components/visual\ActivityChart.tsx
web/app/(child)\chuan-bi-cap\page.tsx
web/app/(child)\chuan-bi-cap\cap.module.css
web/app/(child)\layout.tsx
web/app/(child)\hoi-bai\useLesson.ts
web/app/(child)\hoi-bai\parts.tsx
web/app/(child)\hoi-bai\page.tsx
web/app/(child)\hoi-bai\hoi.module.css
web/app/(child)\hoi-bai\flow.ts
web/app/(child)\viec-hom-nay\[id]\page.tsx
web/app/(child)\viec-hom-nay\viec.module.css
web/app/(child)\viec-hom-nay\TaskGroup.tsx
web/app/(child)\viec-hom-nay\StepGuide.tsx
web/app/(child)\viec-hom-nay\page.tsx
web/app/(child)\viec-hom-nay\guide.module.css
web/app/(child)\viec-hom-nay\groups.ts
web/app/phu-huynh\_components\session.tsx
web/app/phu-huynh\_components\ProgressSummary.tsx
web/app/phu-huynh\_components\PendingDeletions.tsx
web/app/phu-huynh\_components\HandOver.tsx
web/app/phu-huynh\_components\format.ts
web/app/phu-huynh\_components\DeletionPanel.tsx
web/app/phu-huynh\_components\consent.tsx
web/app/phu-huynh\_components\ConfirmButton.tsx
web/app/phu-huynh\_components\ConfirmAct.tsx
web/app/phu-huynh\_components\ChildAccountPanel.tsx
web/app/(child)\gioi-thieu\page.tsx
web/app/(child)\tien-bo\page.tsx
web/app/(child)\tien-bo\cua-to.module.css
web/app/(child)\page.tsx
web/app/(child)\nha.module.css
web/app/phu-huynh\viec\[id]\page.tsx
web/app/(child)\gioi-thieu\nguoi-lon\page.tsx
web/app/(child)\gioi-thieu\nguoi-lon\nguoi-lon.module.css
web/app/(child)\gioi-thieu\nguoi-lon\BackButton.tsx
web/app/phu-huynh\ho-so\page.tsx
web/app/phu-huynh\tien-bo\page.tsx
web/app/phu-huynh\phA.module.css
web/app/phu-huynh\parent.module.css
web/app/phu-huynh\page.tsx
web/app/phu-huynh\layout.tsx
web/app/phu-huynh\ho-so\du-lieu\page.tsx
web/app/phu-huynh\giaoviec.module.css
web/app/phu-huynh\giao-may\page.tsx
web/app/phu-huynh\bat-dau\page.tsx
web/app/phu-huynh\giao-viec\page.tsx
web/app/phu-huynh\dang-nhap\page.tsx

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "[Console]::OutputEncoding = [Text.Encoding]::UTF8; rg -n 'P0.1|P1.1' docs/reports/danh-gia-codex-ux-vong18.md | Select-Object -Last 2; Get-Content -Encoding utf8 docs/reports/ux-vong20-ton-dong.md; rg -n '"'^#|chưa|Chưa|''^'"\\|' docs/reports/ux-vong19*.md; rg -n 'vòng 2[012]|369|844|ngân sách chữ' docs/23-chia-task.md; git status --short | Select-Object -First 20" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 122ms:
2446:| **P0.1** | `app/(child)/hoi-bai/useLesson.ts`, `lib/lesson-demo.ts` | Xác định rõ bản demo người dùng chạy API mode với dữ liệu seed. Kiểm bundle và phản hồi trước khi giải. | Không có đáp án chuẩn hoặc bộ chấm trong client của bản trình diễn. |
2447:| **P1.1** | `app/phu-huynh/giao-viec/page.tsx`, `giaoviec.module.css` | Đổi tiêu đề và CTA thành `Giao việc`. Giữ tên ở header, gấp xem trước, sửa tỷ lệ avatar. | ≤45 từ, ≤900px, tiêu đề một dòng, giao mẫu ≤2 chạm. |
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
rg: docs/reports/ux-vong19*.md: IO error for operation on docs/reports/ux-vong19*.md: The filename, directory name, or volume label syntax is incorrect. (os error 123)
555:**Điểm xuất phát** — 390 × 844 px, một trẻ, ba việc giả. Bản cũ: Hôm nay 1.656 px, Tiến bộ 5.505 px, Gia đình 2.113 px. Dùng lại tình huống này để so trước và sau.
567:| Chiều cao mặc định | ≤ 1,5 màn hình (≈ 1.266 px ở 844). Chi tiết gấp, mở theo chạm |
573:**Ngân sách chữ và chiều cao (390 × 844, dữ liệu demo, tính cả thanh điều hướng)**
577:| PH Hôm nay | 65 | 1.000 px | 41+23 (vòng 20) → 42 từ (+26 tên việc, tên bé) · 951 px ở 390, 991 px ở 360 (vòng 21 đã gọn khoảng cách; bộ đếm mới tính cả chữ aria-hidden nhìn thấy) |
579:| PH Giao việc | 45 | 900 px | 31 từ (+18 tên việc, tên bé) · 844 px |
580:| PH Gia đình | 45 | 900 px | 35 từ (+6 tên bé) · 844 px |
581:| PH Giao máy | 32 | 844 px | 23 từ (+3) · 844 px |
650:Đã làm lại giao diện (vòng 21): nút chính `Giao việc`, tên bé đầy đủ ở vùng nhận diện cạnh tiêu đề (không cắt). Mục dưới giữ làm chỉ tiêu.
675:**Nghiệm thu** — ≤ 45 từ, ≤ 900 px. Giao mẫu có sẵn trong ≤ 2 chạm. Nút giao nằm trên thanh dưới ở 390 × 844. Bàn phím mở không che ô nhập.
760:**Nghiệm thu** — Gia đình ≤ 45 từ, ≤ 900 px, ba quyền thấy ngay màn đầu. Giao máy ≤ 32 từ, ≤ 844 px, hai thẻ + nút trước khi cuộn, đổi lựa chọn được trước khi xác nhận.
765:Chạy 360 × 780, 390 × 844, 1280 × 800 với dữ liệu giả. Ghi kích thước, thao tác, kết quả, tên bài kiểm vào minh chứng phiếu.
838:**Ngân sách chữ và chiều cao (390 × 844, dữ liệu demo 36 việc, tính cả thanh dưới)**
842:| Bé Nhà | 40 | 844 px | 31 từ (+8 nội dung người dùng) · 844 px |
843:| Bé Hỏi bài | 24 | 844 px | 16 từ (bước chọn cách hỏi) · ≤ 844 px. Các bước sau 13–43 từ (`ux_it_chu_hoi_bai`) |
844:| Bé Việc | 50 | 1.050 px | 41 từ (+17 nội dung người dùng; gồm nhãn "Tất cả các ngày" ×2) · 844 px |
845:| Bé Của tớ | 32 | 844 px | 30 từ (bỏ số ngày khỏi nhãn mầm, tiêu đề "Những ngày tớ học" chỉ cho trình đọc màn hình; đếm cả chữ aria-hidden) · 844 px |
846:| Bé Soạn cặp | 35 | 844 px | 20 từ (29 khi tập thử) · ≤ 844 px |
941:**Nghiệm thu** — ≤ 24 từ ở bước chọn, ≤ 844 px, không cuộn để chọn nguồn. Không tự giải sau OCR. Không hiện đáp án trong hình, gợi ý đầu hay xem trước. Thử: camera cấp, từ chối, ảnh mờ, ảnh hai câu, sửa sau xác nhận, thu hồi quyền giữa lúc đọc. Không lưu ảnh hay đề vào báo cáo.
991:- Tập thử: lưới 5 ô đồ vật (danh sách, sách vở, hộp bút, xếp cặp, kiểm tra) hiện cùng lúc, chạm để đánh dấu hoặc bỏ. Giữ thiết kế này (chốt vòng 20): bé thấy ngay cả 5 món và còn bao nhiêu, ít bước hơn so với từng ô một, và khớp khung 0/5 của việc thật. Đủ 5 ô mới có “Xong lượt tập”. Chip trung tính (không vàng cảnh báo) “Chỉ tập thử” hiện suốt trong lượt tập. Không tạo việc, không báo ba mẹ. Mẫu và gợi ý cục bộ vẫn dùng khi mất mạng hoặc AI lỗi.
994:**Nghiệm thu** — Việc ≤ 50 từ khi gấp, ≤ 1.050 px kể cả 36 việc demo. Soạn cặp ≤ 35 từ, ≤ 844 px. Việc 22/12 đứng trước 20/12 và 23/12 khi hôm nay là 22/12. Không render 23 hàng lịch sử mặc định. Việc tự báo không dùng khiên xanh. Hoàn tất checklist không tự tạo xác nhận. Vào tập thử không đổi việc thật.
1025:- Sai: thay lời Lạc tại chỗ, không nối đoạn dài. Ở 390 × 844 vẫn thấy câu hỏi và lựa chọn, không bị thanh dưới che. Đề dài: thu gọn, luôn có “Xem đề”.
1039:**BE11 · Phản hồi theo bước.** Một câu ≤ 8 từ mỗi lượt (vòng 20: gợi ý máy chủ đã rút gọn, `tests/server-ui-round19.test.ts` kiểm cả kho; mức 4 tối đa 2 câu, mỗi câu ≤ 8 từ; ký hiệu phép tính không tính là từ). Chọn trừ: “Cam tăng hay giảm?”, nổi nhóm được thêm. Chọn cộng nhưng tính sai: giữ phép cộng, gợi “Đếm thêm 4 từ 13.” Không đoán nguyên nhân từ một đáp số. Cho thử lại, ví dụ, cách làm hoặc nghỉ. Đổi đề thì xóa lựa chọn, hình, gợi ý, kết quả cũ.
1083:**Nghiệm thu** — ≤ 32 từ, ≤ 844 px kể cả vùng cuộn. Lịch sử một chạm. Tắt quyền hồ sơ thì không hiện mầm từ dữ liệu cũ. Tôn trọng giảm chuyển động.
1103:**Chuẩn bị.** Dữ liệu tổng hợp: bé 9 tuổi, bé 11 tuổi, một gia đình khác để kiểm cách ly; một việc không bước, một việc có bước, một lời nhắn giả; demo 36 việc. Chạy 360 × 780, 390 × 844, 768 × 1024, 1280 × 800. Nếu chỉ giả lập kích thước trong trình duyệt, ghi “chưa thử máy thật”.
1123:| Chiều cao | ≤ 1,5 màn hình và ≤ mức theo màn | `scrollHeight` của `.shell .main` (vùng cuộn thật), ở 360 × 780, 390 × 844, 1280 × 800 |
1131:- PH Hôm nay: đã gọn còn 951 px (390) và 991 px (360), đạt mức 1.000 px (vòng 21).
1132:- Đã xử lý vòng 20: `data-user-text` cho tên bé, tên việc, tên đăng nhập ở màn ba mẹ (PH Hôm nay: 41 từ giao diện + 23 từ người dùng; trước đó bị tính gộp). BE11 gợi ý ≤ 8 từ/lượt. “Tìm người lớn” có màn riêng. Ngân sách 46 từ ở bước gợi ý của `ux_it_chu_hoi_bai` có thể hạ ở vòng sau. Chi tiết: `docs/reports/ux-vong20-ton-dong.md`.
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

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "[Console]::OutputEncoding = [Text.Encoding]::UTF8; rg -n '"'^#|chưa|Chưa|''^'"\\|' docs/reports -g 'ux-vong19*.md' --no-filename; rg -n 'PH Tiến bộ|200%|đếm chữ|lịch sử.*ngày|14 px' docs/23-chia-task.md; Get-Content -Encoding utf8 web/e2e/_wordcount.py; rg --files web/e2e | rg '200|word|round2|zoom'; Get-Content -Encoding utf8 docs/reports/danh-gia-codex-ux-vong21.md -Tail 14" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 136ms:
1:# Vòng 19 · Đếm chữ chuẩn, biểu đồ Tiến bộ ba mẹ
5:## Bảng đếm chữ chuẩn (từ giao diện + nội dung người dùng · cao px; 360 / 390 / 1280)
7:| Màn | Từ UI + người dùng | Ngưỡng F3 | Cao 360 / 390 / 1280 | Kết quả |
8:|---|---|---:|---|---|
9:| PH Hôm nay | 47 + 17 | 65 | 1.085 / 1.045 / 1.000 | Từ đạt. **Cao vượt 1.000 px** ở 360 và 390 |
10:| PH Tiến bộ | 35 + 0 | 55 | 857 / 857 / 812 | Đạt |
11:| PH Giao việc | 43 + 0 | 45 | ≤ 780 / ≤ 844 / ≤ 800 | Đạt |
12:| PH Gia đình | 41 + 0 | 45 | 836 / ≤ 844 / ≤ 800 | Đạt |
13:| PH Giao máy | 26 + 0 | 32 | ≤ 780 / ≤ 844 / ≤ 800 | Đạt |
14:| Bé Nhà | 30 + 9 | 40 | ≤ 780 / 775 / ≤ 800 | Đạt |
15:| Bé Hỏi bài (bước chọn) | 16 + 0 | 24 | ≤ 780 / ≤ 844 / ≤ 800 | Đạt |
16:| Bé Việc | 32 + 17 | 50 | 782 / 782 / 806 | Đạt |
17:| Bé Của tớ | 27 + 0 | 32 | ≤ 780 / ≤ 844 / ≤ 844 | Đạt |
18:| Bé Soạn cặp | 20 + 0 | 35 | ≤ 780 / ≤ 844 / ≤ 800 | Đạt (29 khi tập thử) |
22:## Đã làm
27:## Kết quả kiểm
30:## Ghi nhận trung thực
33:- Tên bé ở màn ba mẹ chưa có `data-user-text`, số từ UI ba mẹ hơi cao hơn thực tế.
1:# UX vòng 19 — Phía ba mẹ
5:## Đã sửa
11:## Số đo (build mới, dữ liệu demo)
12:| Màn | Từ / ngưỡng | Cao / ngưỡng |
13:|---|---|---|
14:| Hôm nay | 51 / 65 | 973 / 1.000 |
15:| Giao việc | 39 / 45 | 844 (360: 783) / 900 |
16:| Gia đình | 37 / 45 | 844 / 900 |
17:| Giao máy | 24 / 32 | 844 / 844 |
19:## Kiểm
21:`child_words` 51/52: lỗi "Nhà: Lạc 128-144px [120]" thuộc phía bé (không phải phạm vi của tôi, chưa sửa).
23:## Sửa test (giữ ý nghĩa kiểm, đổi theo giao diện mới)
28:## Hạn chế
31:- Chưa thử trên thiết bị thật, chưa đo chữ 200% ngoài kiểm không tràn ngang.
1:# Vòng 19 — phía bé (sửa theo đánh giá Astra vòng 18)
5:## P0.1 — Chạy demo ở API mode (đáp án ở máy chủ)
10:- Chưa làm: không quét bundle bằng công cụ riêng ngoài việc đọc chunk dev và `grep` thư mục build.
12:## Đã sửa
14:| Mục | Thay đổi | File |
15:|---|---|---|
16:| P1.2 Nhà | Lời chào một dòng, tên dài cắt “…”. MỘT CTA chính theo trạng thái: có việc hôm nay thì thẻ việc (“Làm tiếp” khi đang làm, “Bắt đầu” khi chưa), không có thì “Chụp bài” nền đặc. Công cụ phụ nền nhẹ, hình 52 px trong ô dọc, gộp một lưới (3 + 2). “Cần giúp” thành “Tìm người lớn” (nhãn đọc = nhãn thấy), dẫn tới mục chỉ dẫn `#can-giup` (đổi tiêu đề thành “Tìm người lớn”), tách khỏi nút “Cần giúp” gửi yêu cầu thật trong từng việc | `(child)/page.tsx`, `nha.module.css`, `gioi-thieu/page.tsx` |
17:| P1.3 Việc | Đầu màn: chip khiên “Đã xác nhận” + `1/5 việc` (số việc). Bỏ dãy chấm tổng việc. Tiến độ bước là StepDots lớn kèm `2/3` (kiểu khác). Nhóm “Con đã báo” dùng đồng hồ, “Ba mẹ duyệt” dùng khiên (cùng bộ với phía ba mẹ) qua `TaskGroup` riêng, giữ cấu trúc DOM của ListGroup. `StepDots` thêm tham số `count` | `viec-hom-nay/page.tsx`, `TaskGroup.tsx` (mới), `viec.module.css`, `StepDots.tsx` |
18:| P1.6 Hỏi bài | Đổi bước thì focus chuyển tới tiêu đề (H1), bỏ `tabIndex` trên vùng bao cả màn; ô nhập đang giữ focus thì giữ nguyên. Khung focus chỉ hiện với bàn phím (`:focus-visible`). Bỏ câu “Đề đâu nào?” khi có quyền chụp ảnh (còn “Con gõ đề nhé.” khi không có) | `hoi-bai/page.tsx`, `hoi.module.css` |
19:| P1.7 Của tớ | Đường mầm một hàng 7 ô, trái sang phải (cũ → “Nay”), mỗi ô có thứ và số ngày; bố cục riêng `growth.module.css`. Lạc 96 px, giảm khoảng dọc (`cua-to.module.css`). Ô phép tính đếm trong đúng bảy ngày đang hiện, cùng quy tắc `ProgressSummary` phía ba mẹ (trước đây phía bé đếm mọi thời gian nên hiện thêm “Nhân”). Liên kết cuối “Tìm người lớn” | `tien-bo/page.tsx`, `GrowthPath.tsx`, `growth.module.css` (mới), `cua-to.module.css` (mới) |
20:| P2.2 Soạn cặp | Nhãn “Chỉ tập thử” (chip trung tính, không vàng); bỏ chip lặp ở màn đầu. Lạc và cặp trong MỘT khung nền, cặp chồng lên tay Lạc. Nút trợ giúp trong tập thử: “Tìm người lớn” | `chuan-bi-cap/page.tsx`, `cap.module.css` |
21:| Tài liệu | `docs/23-chia-task.md`: sơ đồ và bảng BE02, BE06, Soạn cặp, BE14 theo giao diện mới | `docs/23-chia-task.md` |
25:## e2e đã chỉnh (giữ ý nghĩa, không hạ ngưỡng)
32:## Kết quả kiểm (chạy thật, tuần tự, sau khi các tiến trình e2e khác dừng)
34:| Kiểm | Kết quả |
35:|---|---|
36:| `npm test` | 367/367 đạt |
37:| `npm run typecheck` | không lỗi |
38:| `npm run build` | thành công |
39:| e2e `ux_it_chu_hoi_bai` | 251/251 |
40:| e2e `child_words` | 52/52 (Nhà 30 từ giao diện, 775 px; Việc 32 từ, 782 px; Soạn cặp 20 từ, 775 px) |
41:| e2e `child_ux` | 60/60 |
42:| e2e `a11y_keyboard` | 18/18 |
43:| e2e `progress_ux` | 36/36 |
44:| e2e `wiring` | 21/21 |
45:| e2e `review_fe` | 66/66 |
46:| e2e `round2` | 41/41 |
48:Không chạy: `child-account`, `round3`–`round16`, `ux_it_chu_a`, `ux_it_chu_giao_viec` (thuộc hoặc đang do phía khác chạy), và chưa thử trên máy thật hay với trẻ.
50:## Hạn chế còn lại
52:- “Tìm người lớn” vẫn dẫn tới trang chỉ dẫn `/gioi-thieu#can-giup`; chưa có màn riêng. Lạc không tự gọi ai (nói rõ ở trang đó).
54:- “Soạn cặp tập thử” vẫn hiện cả 5 ô cùng lúc (đặc tả gốc chỉ hiện bước hiện tại); chưa đổi vì e2e và thao tác chạm dựa vào lưới.
578:| PH Tiến bộ | 55 | 950 px | 35 từ · 857 px |
698:| Biểu đồ | Cột chồng, cao 216 px, vùng chạm mỗi cột ≥ 44 px, nhãn trục 14 px, 7 ngày (30 ngày cuộn ngang trong khung). Tự làm = xanh đặc, có gợi ý = tím sọc, chưa rõ = xám chấm. Có bảng thay thế |
779:| Tên dài, chữ 200%, bàn phím | Không tràn ngang, không mất nút, thanh dưới không che | `ux_it_chu_a`, `a11y_keyboard` |
783:**Cách đếm chữ chuẩn (một hàm cho cả hai phía: `web/e2e/_wordcount.py`).** Đếm theo văn bản người dùng nhìn thấy, gồm thanh điều hướng.
911:**Kiểm xong lượt 1** — 360 px: thấy Lạc, nút hỏi bài và việc ưu tiên trước khi cuộn. Thử tắt ảnh, tắt ôn, tên dài, chữ 200%. Không có lối dẫn đến vùng trống.
1071:| Phép tính | Biểu tượng 36, chạm mở lịch sử phép đó. Chỉ hiện phép có lượt trong ĐÚNG bảy ngày đang hiện, cùng quy tắc `ProgressSummary` phía ba mẹ (khoảng 7 ngày) |
1115:| 09 · Tiếp cận | Chỉ phím, bàn phím số, chữ 200%, giảm chuyển động, tắt ảnh | Không mất chức năng, không kẹt focus, có cách thay kéo thả, nút không bị che |
1134:- `parent_ux` chưa có ca đếm chữ riêng, dùng `ux_it_chu_a`.
1136:**Vòng 22 (23/12).** Tìm người lớn thống nhất (Soạn cặp tập thử nay mở `/gioi-thieu/nguoi-lon`, không còn ghi chú tại chỗ); tên truy cập “Tập thử” khớp nhãn; lời chào Nhà xuống dòng thay vì cắt; màn Việc ghi “2/3 bước”; thêm e2e `text200` (chữ gốc 200% ở 360 và 390: giữ nguyên chữ, không tràn ngang/cắt ngang, điều khiển thấy được, bấm được, không chồng nhau). Chưa làm: B01e quan sát người dùng thật, tên truy cập chuan-bi-cap/hoi-bai ngoài mục đã nêu, nhãn “Đã được giúp” chỉ nên dùng khi có phản hồi ba mẹ.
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
web/e2e\child_words.e2e.py
web/e2e\_wordcount.py
web/e2e\text200.e2e.py
web/e2e\round2.e2e.py

### Tiêu chí quyết định cho lần thử người dùng

Tôi đề xuất chốt bằng năm tình huống sau.

- Ba mẹ tự giao một việc mẫu trong tối đa hai lần chạm sau khi vào màn Giao việc.
- Bé tìm được cách hỏi bài trong tối đa 5 giây.
- Bé tự tìm việc hôm nay, hoàn thành các bước và báo ba mẹ.
- Bé giải thích đúng việc nào đang chờ ba mẹ xác nhận.
- Ba mẹ tìm được yêu cầu giúp, phản hồi và xác nhận mà không cần người hướng dẫn chỉ nút.

**Chốt vòng 21: 8,0/10 — chấp nhận giao diện hiện tại để chuyển sang thử nghiệm người dùng.**

Tôi không đề xuất thêm một vòng thiết kế lại toàn bộ 10 màn. Hãy sửa các điểm nhỏ ưu tiên trên rồi đưa sản phẩm cho ba mẹ và bé thử. Bằng chứng quan trọng nhất ở giai đoạn này là họ có tự hoàn thành được công việc hay không.

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "[Console]::OutputEncoding = [Text.Encoding]::UTF8; Get-Content -Encoding utf8 docs/reports/danh-gia-codex-ux-vong21.md -Tail 31 | Select-Object -First 17; rg -n 'PH Tiến bộ|200%|14 px|chữ giao diện' docs/23-chia-task.md; Get-Content -Encoding utf8 web/e2e/text200.e2e.py | Select-Object -First 106; Get-Content -Encoding utf8 web/e2e/_wordcount.py -First 57" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 98ms:
| Mục đích | Quyết định |
|---|---|
| Demo nội bộ, thuyết trình đồ án | ✅ Sẵn sàng |
| Cho ba mẹ tự thao tác với dữ liệu giả | ✅ Chấp nhận được |
| Cho bé tự thao tác trong buổi thử có người quan sát | ✅ Sẵn sàng |
| Khẳng định bé 8–12 tuổi tự dùng không cần nhắc | 🟡 Chưa đủ bằng chứng |
| Phát hành cho gia đình sử dụng thực tế | ❌ Chưa nghiệm thu |

### SỬA TIẾP — Chỉ còn 5 việc ưu tiên

| Ưu tiên | File | Thay đổi và nghiệm thu |
|---|---|---|
| **P0.1** | `useLesson.ts`, `server-ui-round16-lesson.test.ts` | Kiểm chính bản production API mode đem demo. Không bỏ qua kiểm bundle, không có đáp án chuẩn trong client hoặc phản hồi trước khi giải. |
| **P1.1** | `(child)/chuan-bi-cap/page.tsx`, `viec-hom-nay/[id]/page.tsx` | Thống nhất Tìm người lớn, Báo ba mẹ, Đang cần giúp, Đã được giúp. Bé phân biệt được thao tác nào thực sự gửi yêu cầu. |
| **P1.2** | `(child)/page.tsx`, `viec-hom-nay/page.tsx`, `StepDots.tsx` | Rút lời chào, thêm `2/3 bước`, làm rõ biểu tượng cần giúp. Không cắt tên ngắn, vẫn đạt ngân sách chữ. |
| **P1.3** | `hoi-bai/page.tsx`, `chuan-bi-cap/page.tsx`, `phA.module.css`, `web/e2e/` | Kiểm focus cảm ứng và bàn phím, tên truy cập trùng nhãn, cuộn hết trang, chữ 200%. Đo lại 10 màn trên ba kích thước. |
| **P1.4** | `docs/23-chia-task.md`, B01e | Thử với ba mẹ và hai nhóm tuổi 8–9, 10–12 có đồng ý phù hợp. Ghi thời gian, số lần nhắc, thao tác nhầm và khả năng phân biệt tự báo với xác nhận. |
578:| PH Tiến bộ | 55 | 950 px | 35 từ · 857 px |
698:| Biểu đồ | Cột chồng, cao 216 px, vùng chạm mỗi cột ≥ 44 px, nhãn trục 14 px, 7 ngày (30 ngày cuộn ngang trong khung). Tự làm = xanh đặc, có gợi ý = tím sọc, chưa rõ = xám chấm. Có bảng thay thế |
779:| Tên dài, chữ 200%, bàn phím | Không tràn ngang, không mất nút, thanh dưới không che | `ux_it_chu_a`, `a11y_keyboard` |
786:- Trả `ui_words` (chữ giao diện), `user_content_words` (biệt danh, tên việc, đề bài, bàn phím số) và `total`. Ngân sách so với `ui_words`. Báo cả hai số.
911:**Kiểm xong lượt 1** — 360 px: thấy Lạc, nút hỏi bài và việc ưu tiên trước khi cuộn. Thử tắt ảnh, tắt ôn, tên dài, chữ 200%. Không có lối dẫn đến vùng trống.
1115:| 09 · Tiếp cận | Chỉ phím, bàn phím số, chữ 200%, giảm chuyển động, tắt ảnh | Không mất chức năng, không kẹt focus, có cách thay kéo thả, nút không bị che |
1136:**Vòng 22 (23/12).** Tìm người lớn thống nhất (Soạn cặp tập thử nay mở `/gioi-thieu/nguoi-lon`, không còn ghi chú tại chỗ); tên truy cập “Tập thử” khớp nhãn; lời chào Nhà xuống dòng thay vì cắt; màn Việc ghi “2/3 bước”; thêm e2e `text200` (chữ gốc 200% ở 360 và 390: giữ nguyên chữ, không tràn ngang/cắt ngang, điều khiển thấy được, bấm được, không chồng nhau). Chưa làm: B01e quan sát người dùng thật, tên truy cập chuan-bi-cap/hoi-bai ngoài mục đã nêu, nhãn “Đã được giúp” chỉ nên dùng khi có phản hồi ba mẹ.
"""
Chữ 200% (WCAG 1.4.4): đặt font-size gốc 200% rồi kiểm các màn chính của bé và ba mẹ:
không mất nội dung (chữ giữ nguyên, không bị cắt ngang), không tràn ngang trang, CTA/nút/liên kết đều thấy được và bấm được
(phần tử ở giữa chính nó khi cuộn tới), các điều khiển không chồng nhau.
  PYTHONIOENCODING=utf-8 LAC_E2E_CHROME="C:/Program Files/Google/Chrome/Application/chrome.exe" python e2e/text200.e2e.py
Dùng dữ liệu demo giả, tài khoản demo-be / 1357. Tự mở `next start` cổng 3498 (theo LAC_DIST_DIR nếu có).
"""
import os, secrets, subprocess, sys, tempfile, time, urllib.request
from playwright.sync_api import sync_playwright

PORT = 3498
BASE = f"http://localhost:{PORT}"
WEB = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
SIZES = [(360, 780), (390, 844)]
CHILD = [("Nhà", "/"), ("Việc", "/viec-hom-nay"), ("Soạn cặp", "/chuan-bi-cap"), ("Hỏi bài", "/hoi-bai"), ("Của tớ", "/tien-bo"), ("Tìm người lớn", "/gioi-thieu/nguoi-lon")]
results = []

TEXT_JS = "() => (document.querySelector('main, .main') || document.body).innerText.replace(/\\s+/g, ' ').trim()"
OVER_JS = "() => document.documentElement.scrollWidth - window.innerWidth"
# Chữ bị cắt ngang: phần tử overflow hidden mà nội dung rộng hơn khung (bỏ qua clamp nhiều dòng có chủ ý và sr-only).
CLIP_JS = """() => [...document.querySelectorAll('main *, .main *')].filter((e) => {
  const c = getComputedStyle(e); const r = e.getBoundingClientRect();
  if (!r.width || c.overflowX === 'visible' || e.classList.contains('sr-only') || c.webkitLineClamp !== 'none') return false;
  return e.scrollWidth > e.clientWidth + 2 && (e.innerText || '').trim().length > 0 && c.overflowX === 'hidden';
}).map((e) => (e.innerText || '').slice(0, 30))"""
# Điều khiển: thấy được, bấm được (đúng phần tử ở tâm sau khi cuộn tới), không chồng nhau.
CTRL_JS = """() => {
  const els = [...document.querySelectorAll('a[href], button, input, select, textarea, [role=button]')].filter((e) => {
    const r = e.getBoundingClientRect(); const c = getComputedStyle(e);
    return r.width > 0 && r.height > 0 && c.visibility !== 'hidden' && !e.disabled && !e.classList.contains('skip') && !e.closest('[hidden], [aria-hidden=true]');
  });
  const bad = []; const boxes = [];
  for (const e of els) {
    e.scrollIntoView({ block: 'center', inline: 'nearest' });
    const r = e.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2;
    const top = document.elementFromPoint(x, y);
    const name = (e.getAttribute('aria-label') || e.innerText || e.tagName).trim().slice(0, 24);
    if (x < 0 || x > innerWidth) bad.push('ngoài khung: ' + name);
    else if (!top || !(e === top || e.contains(top) || top.contains(e))) bad.push('bị che: ' + name);
  }
  // Chồng nhau: đo một lần ở cùng vị trí cuộn; bỏ phần tử cố định (thanh điều hướng) vì chúng đã được kiểm bằng 'bị che'.
  scrollTo(0, 0); document.querySelectorAll('.main, main').forEach((m) => { m.scrollTop = 0; });
  const fixedOf = (e) => { for (let n = e; n; n = n.parentElement) if (['fixed', 'sticky'].includes(getComputedStyle(n).position)) return true; return false; };
  for (const e of els) {
    if (fixedOf(e) || e.closest('nav')) continue;
    const r = e.getBoundingClientRect();
    boxes.push({ name: (e.getAttribute('aria-label') || e.innerText || e.tagName).trim().replace(/\\s+/g, ' ').slice(0, 24), r: { l: r.left, t: r.top + scrollY, r: r.right, b: r.bottom + scrollY }, e });
  }
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    const a = boxes[i], b = boxes[j];
    if (a.e.contains(b.e) || b.e.contains(a.e)) continue;
    const w = Math.min(a.r.r, b.r.r) - Math.max(a.r.l, b.r.l), h = Math.min(a.r.b, b.r.b) - Math.max(a.r.t, b.r.t);
    if (w > 4 && h > 4) bad.push('chồng nhau: ' + a.name + ' / ' + b.name);
  }
  return { n: els.length, bad };
}"""


def check(name, ok, detail=""):
    results.append((name, bool(ok), detail))
    print(("PASS " if ok else "FAIL ") + name + (f"  [{detail}]" if detail else ""), flush=True)


def stop_server(p):
    if p is None: return
    if os.name == "nt": subprocess.run(f"taskkill /PID {p.pid} /T /F", shell=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    else: p.terminate()


def start_server():
    db = os.path.join(tempfile.mkdtemp(prefix="lac-t200-"), "e2e.sqlite")
    env = dict(os.environ, LAC_DB=db, LAC_SESSION_SECRET=secrets.token_hex(32), NODE_ENV="production")
    seed_env = {k: v for k, v in env.items() if k != "NODE_ENV"}
    r = subprocess.run("node scripts/seed-demo.ts", shell=True, cwd=WEB, env=seed_env, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if r.returncode != 0:
        print(r.stdout[-400:], r.stderr[-400:]); raise SystemExit("Seed demo lỗi")
    p = subprocess.Popen(f"npx next start -p {PORT}", shell=True, cwd=WEB, env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(60):
        try:
            urllib.request.urlopen(BASE + "/api/health", timeout=2); return p
        except Exception:
            time.sleep(1)
    stop_server(p); raise SystemExit("Máy chủ không lên")


def go(page, path, wait=1200):
    page.goto(BASE + path); page.wait_for_load_state("networkidle"); page.wait_for_timeout(wait)


def main():
    srv = start_server()
    try:
        with sync_playwright() as pw:
            exe = os.environ.get("LAC_E2E_CHROME")
            b = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()
            C = b.new_context(viewport={"width": 390, "height": 844}, locale="vi-VN").new_page()
            go(C, "/vao", 800)
            C.locator("input").first.fill("demo-be"); C.locator("input[type=password]").first.fill("1357")
            C.get_by_role("button", name="Vào Lạc").click(); C.wait_for_timeout(2500)
            for (w, h) in SIZES:
                C.set_viewport_size({"width": w, "height": h})
                for name, path in CHILD:
                    tag = f"{name} {w}px 200%"
                    go(C, path)
                    base = C.evaluate(TEXT_JS)
                    C.add_style_tag(content="html { font-size: 200% !important; }"); C.wait_for_timeout(500)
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

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "[Console]::OutputEncoding = [Text.Encoding]::UTF8; rg -n 'PARENT|phu-huynh|200%|check\\(' web/e2e/text200.e2e.py; rg -n 'bước|Đã được giúp|Đang cần|Tìm người|aria-label|StepDots|focus\\(' 'web/app/(child)' -g 'page.tsx' | Select-Object -First 70; rg -n '44|14|font-size|overflow|grid-template' web/components/visual/progress.module.css; rg -n 'bundle|static|skip|DIST' web/tests/server-ui-round16-lesson.test.ts; rg -n 'demo|api|answer' 'web/app/(child)/hoi-bai/useLesson.ts'" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 105ms:
2:Chữ 200% (WCAG 1.4.4): đặt font-size gốc 200% rồi kiểm các màn chính của bé và ba mẹ:
59:def check(name, ok, detail=""):
103:                    tag = f"{name} {w}px 200%"
106:                    C.add_style_tag(content="html { font-size: 200% !important; }"); C.wait_for_timeout(500)
107:                    check(f"{tag}: không mất nội dung chữ", C.evaluate(TEXT_JS) == base)
108:                    check(f"{tag}: không tràn ngang trang", C.evaluate(OVER_JS) <= 1, str(C.evaluate(OVER_JS)))
110:                    check(f"{tag}: không có chữ bị cắt ngang", not clip, "; ".join(clip[:3]))
112:                    check(f"{tag}: {r['n']} điều khiển thấy được, bấm được, không chồng nhau", not r["bad"], "; ".join(r["bad"][:3]) + " | " + path)
web/app/(child)\viec-hom-nay\page.tsx:10:import { StepDots } from "@/components/visual/StepDots";
web/app/(child)\viec-hom-nay\page.tsx:53:              <span className={css.sumCount} role="img" aria-label={`Ba mẹ đã xác nhận ${prog.confirmed} trên ${prog.total} việc hôm nay`}>
web/app/(child)\viec-hom-nay\page.tsx:73:                      {t.steps.length > 0 && <span className={css.steps}><StepDots total={t.steps.length} completed={doneOf(t)} size="lg" count label={`${doneOf(t)} trên ${t.steps.length} bước`} /></span>}
web/app/(child)\viec-hom-nay\page.tsx:77:                    chip={<span className={css.side}>{flag(t)}{t.steps.length > 0 && <span>{doneOf(t)}/{t.steps.length} bước</span>}<Icon name="chevron" size={18} /></span>} />)}
web/app/(child)\page.tsx:10:import { StepDots } from "@/components/visual/StepDots";
web/app/(child)\page.tsx:38:      <section className={css.hero} aria-label="Lạc">
web/app/(child)\page.tsx:54:                {top.steps.length > 0 && <span className={css.dotsBg}><StepDots total={top.steps.length} completed={done} size="sm" label={`${done} trên ${top.steps.length} bước`} /></span>}
web/app/(child)\page.tsx:63:            <Link className={css.list} href="/viec-hom-nay" aria-label={`Việc hôm nay, ${count} việc`}>
web/app/(child)\page.tsx:72:        <Link className={css.list} href="/viec-hom-nay" aria-label="Việc hôm nay"><Icon name="tasks" size={24} />Việc hôm nay<Icon name="chevron" size={18} /></Link>
web/app/(child)\page.tsx:75:      <section className={css.tools} aria-label="Công cụ">
web/app/(child)\page.tsx:78:            <IllustratedAction href="/hoi-bai?anh=chup" illustration="camera" label="Chụp bài" aria-label="Chụp bài hỏi Lạc"
web/app/(child)\page.tsx:81:            <IllustratedAction href="/hoi-bai?go=1" illustration="pencil" label="Gõ đề" aria-label="Gõ đề bài" className={hasTop ? css.t2 : css.t3} />
web/app/(child)\page.tsx:84:          <IllustratedAction href="/hoi-bai?go=1" illustration="pencil" label="Gõ đề" aria-label="Gõ đề bài cho Lạc"
web/app/(child)\page.tsx:89:          : <IllustratedAction href="/hoi-bai?mau=1" illustration="math-blocks" label="Đề mẫu" aria-label="Xem đề mẫu" className={css.t3} />}
web/app/(child)\page.tsx:90:        <IllustratedAction href="/chuan-bi-cap" illustration="bag" label="Soạn cặp" aria-label="Tự soạn cặp" className={css.t3} />
web/app/(child)\page.tsx:94:        <Link href="/gioi-thieu" aria-label="Lạc là trợ lý AI, không phải người thật. Lạc là ai? Ba mẹ thấy gì?"><Icon name="info" size={22} />Lạc là AI</Link>
web/app/(child)\page.tsx:95:        <Link href="/gioi-thieu/nguoi-lon"><Icon name="hand" size={22} />Tìm người lớn</Link>
web/app/(child)\viec-hom-nay\[id]\page.tsx:18:  if (t.status === "in_progress" && t.needsHelp) return { status: "help", label: "Đang cần giúp" };
web/app/(child)\viec-hom-nay\[id]\page.tsx:32:  // Chỉ đặt true bởi thao tác của người dùng (Xong bước, Làm tiếp), không đặt khi tải trang.
web/app/(child)\viec-hom-nay\[id]\page.tsx:43:    if (guideFocus && reviewing) reviewTitle.current?.focus();
web/app/(child)\viec-hom-nay\[id]\page.tsx:74:      aria-label={busy ? "Đang gửi" : task.needsHelp ? "Hết cần giúp, gỡ báo ba mẹ" : "Báo ba mẹ con cần giúp"}
web/app/(child)\viec-hom-nay\[id]\page.tsx:85:        <section className="stack" aria-label="Lời nhắn của ba mẹ">
web/app/(child)\viec-hom-nay\[id]\page.tsx:89:            <button ref={mailBtn} type="button" className="btn" aria-expanded={mailOpen} onClick={() => { if (mailOpen) mailBtn.current?.focus(); setMailOpen(!mailOpen); }}>{mailOpen ? "Đóng" : "Đọc lời nhắn"}</button>
web/app/(child)\viec-hom-nay\[id]\page.tsx:116:            <IllustratedAction illustration="raised-hand" variant="soft" label="Tìm người lớn" aria-label="Tìm người lớn" href="/gioi-thieu/nguoi-lon" />
web/app/(child)\viec-hom-nay\[id]\page.tsx:178:              <StepList steps={task.steps} action={{ label: "Làm lại bước này", show: () => true, run: (s) => run({ type: "reopen", stepId: s.id }) }} />
web/app/(child)\chuan-bi-cap\page.tsx:11:import { StepDots } from "@/components/visual/StepDots";
web/app/(child)\chuan-bi-cap\page.tsx:23:/** Nhãn ngắn cho ô đồ vật; bước riêng của ba mẹ cắt còn 3 từ. Tên đầy đủ nằm ở aria-label. */
web/app/(child)\chuan-bi-cap\page.tsx:83:  // Cùng nhãn, cùng hành vi với màn Việc: mở màn "Tìm người lớn", không gửi gì cho ba mẹ.
web/app/(child)\chuan-bi-cap\page.tsx:108:            {todayTask && <Link className="btn block" href={`/viec-hom-nay/${todayTask.id}`} aria-label="Mở việc ba mẹ giao">Mở việc</Link>}
web/app/(child)\chuan-bi-cap\page.tsx:114:              <Link className={css.today} href={`/viec-hom-nay/${todayTask.id}`} aria-label="Mở việc ba mẹ giao" data-testid="cap-today">
web/app/(child)\chuan-bi-cap\page.tsx:120:                      <StepDots total={todayTask.steps.length} completed={todayTask.steps.filter((s) => s.done).length} size="sm" />
web/app/(child)\chuan-bi-cap\page.tsx:138:                aria-label={capTasks.length ? "Chỉ tập thử" : "Tập thử"} onClick={start} />
web/app/(child)\chuan-bi-cap\page.tsx:146:            <StepDots total={guide.steps.length} completed={doneN} size="lg" label={`Đã xong ${doneN} trên ${guide.steps.length}`} />
web/app/(child)\chuan-bi-cap\page.tsx:160:                <button type="button" aria-pressed={s.done} aria-label={`${s.label}${s.done ? ", đã xong" : ""}`} onClick={() => toggle(s.id)}
web/app/(child)\chuan-bi-cap\page.tsx:172:              ? <IllustratedAction illustration="bulb" label={hintOpen === current.id ? "Ẩn" : "Gợi ý"} aria-label={hintOpen === current.id ? "Ẩn gợi ý" : "Gợi ý thêm"} aria-expanded={hintOpen === current.id} onClick={() => toggleHint(current.id)} />
web/app/(child)\chuan-bi-cap\page.tsx:174:            <IllustratedAction illustration="raised-hand" variant="soft" label="Tìm người lớn"
web/app/(child)\chuan-bi-cap\page.tsx:175:              aria-label="Tìm người lớn" onClick={findAdult} />
web/app/(child)\chuan-bi-cap\page.tsx:176:            <IllustratedAction illustration="stop" label="Dừng" aria-label="Dừng hướng dẫn" onClick={() => finish("ended")} />
web/app/(child)\tien-bo\page.tsx:3:// Tắt quyền hồ sơ: không có mầm cây (không dùng dữ liệu cũ). Lối "Lạc là AI" và "Tìm người lớn" luôn có.
web/app/(child)\tien-bo\page.tsx:31:        <Link href="/" className="icon-btn" aria-label="Quay lại"><Icon name="back" size={28} /></Link>
web/app/(child)\tien-bo\page.tsx:43:        <Link href="/gioi-thieu/nguoi-lon"><Icon name="hand" size={22} />Tìm người lớn</Link>
web/app/(child)\tien-bo\page.tsx:80:        <section className={s.dayPanel} aria-label={`Ngày ${dateShort(day)}`}>
web/app/(child)\tien-bo\page.tsx:83:            <button type="button" className={s.closeBtn} aria-label="Đóng" onClick={() => setDaySel(null)}><Icon name="close" size={22} /></button>
web/app/(child)\tien-bo\page.tsx:86:            {recent.map((e) => { const o = opOf(e.track_id); return <span key={e.observation_id} className={s.glyph} aria-label={o ?? "bước khác"}>{o ? OP_SYMBOL[o] : "·"}</span>; })}
web/app/(child)\tien-bo\page.tsx:104:    <section id="on-tap" aria-labelledby="on-tap-title" className="stack">
web/app/(child)\hoi-bai\page.tsx:2:// Hỏi bài (BE05, BE08–13): mỗi bước một việc chính, Lạc + MỘT câu, hình/chấm thay chữ. docs/reports/ux-it-chu-dac-ta.md mục B7.
web/app/(child)\hoi-bai\page.tsx:11:import { StepDots } from "@/components/visual/StepDots";
web/app/(child)\hoi-bai\page.tsx:57:        <Link href="/" className={css.back} aria-label="Quay lại"><Icon name="back" /></Link>
web/app/(child)\hoi-bai\page.tsx:59:        {onHelp && <button type="button" className={css.iconBtn} aria-label="Gọi người lớn" onClick={onHelp}><Icon name="help" /></button>}
web/app/(child)\hoi-bai\page.tsx:60:        {onStop && <button type="button" className={css.stop} aria-label="Dừng" onClick={onStop}><Icon name="pause" /><span className={css.stopTxt}>Dừng</span></button>}
web/app/(child)\hoi-bai\page.tsx:94:  const [level, setLevel] = useState(0); // mức gợi ý của bước hiện tại
web/app/(child)\hoi-bai\page.tsx:103:  // Mọi nội dung "đáp án" đến từ máy chủ, đúng lúc được phép hiện: gợi ý theo mức, câu hỏi bước 2 sau khi chọn đúng phép tính, phép tính và kết quả sau khi tính đúng hoặc xem cách làm.
web/app/(child)\hoi-bai\page.tsx:286:      // Thử quá nhiều ở bước này: dừng đoán, mời xem cách làm.
web/app/(child)\hoi-bai\page.tsx:325:    ? "Mình lưu bước con thử và gợi ý con xem. Con và ba mẹ xem lại được."
web/app/(child)\hoi-bai\page.tsx:326:    : "Lần này mình không lưu bước con thử.";
web/app/(child)\hoi-bai\page.tsx:332:  // Đổi bước thì nút vừa bấm biến mất: đưa focus có chủ đích về TIÊU ĐỀ (không phải cả vùng nội dung) để người dùng bàn phím/trình đọc màn hình
web/app/(child)\hoi-bai\page.tsx:344:    h.focus({ preventScroll: true });
web/app/(child)\hoi-bai\page.tsx:453:          <div className={css.stack} role="group" aria-label="Các số trong đề">
web/app/(child)\hoi-bai\page.tsx:546:        <div className={css.dotsRow}><StepDots total={3} completed={doneDots} size="lg" label={`Bước ${Math.min(doneDots + 1, 3)} trên 3`} /></div>
web/app/(child)\hoi-bai\page.tsx:552:          <button type="button" className={`${css.iconBtn} ${css.sideEdit}`} aria-label="Sửa đề" onClick={editQuestion}><Icon name="edit" /></button>
web/app/(child)\hoi-bai\page.tsx:569:                <div className={css.ops} role="group" aria-label="Chọn phép tính">
web/app/(child)\hoi-bai\page.tsx:599:          <div className={css.win} aria-label="Kết quả">
web/app/(child)\hoi-bai\page.tsx:672:      <input data-testid="num-input" className={css.numShow} inputMode={pad ? "none" : "numeric"} autoComplete="off" aria-label={label} value={value} readOnly={readOnly}
web/app/(child)\hoi-bai\page.tsx:678:/** Báo gọn khi một bước chưa lưu được lên máy chủ. Bước của con không mất, bấm Lưu lại là gửi tiếp đúng thứ tự. */
web/app/(child)\hoi-bai\page.tsx:687:          <span className={css.grow}>Chưa lưu được bước vừa rồi.</span>
web/app/(child)\gioi-thieu\page.tsx:15:          <li>Cùng con làm bài toán, từng bước một.</li>
web/app/(child)\gioi-thieu\page.tsx:17:          <li>Nhắc các bước của việc hôm nay, ví dụ chuẩn bị cặp.</li>
web/app/(child)\gioi-thieu\page.tsx:35:          <li>Nếu ba mẹ cho phép lưu hồ sơ luyện tập: các bước con đã thử và bài ví dụ.</li>
web/app/(child)\gioi-thieu\page.tsx:42:        <h2>Tìm người lớn</h2>
web/app/(child)\gioi-thieu\nguoi-lon\page.tsx:1:// Bé – Tìm người lớn: màn nhỏ, một hình và một dòng. KHÔNG gửi yêu cầu nào (khác "Cần giúp" trong từng việc).
4:.head h1 { margin: 0; font-size: 1.5rem; }
8:.seg { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; padding: 4px; border-radius: 999px; background: #edf1ee; }
9:.segBtn { min-height: 44px; border: 0; border-radius: 999px; background: transparent; color: var(--ink); font: inherit; font-weight: 700; cursor: pointer; }
12:.tiles { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
18:.yTick { position: absolute; right: 6px; transform: translateY(50%); font-size: .875rem; color: var(--muted); line-height: 1; font-variant-numeric: tabular-nums; }
19:.scroll { flex: 1; min-width: 0; overflow-x: auto; position: relative; }
23:.col { position: relative; z-index: 1; flex: 1 1 0; min-width: 44px; min-height: 44px; display: flex; flex-direction: column; align-items: stretch; padding: 0; border: 0; border-radius: 8px; background: transparent; font: inherit; color: inherit; cursor: pointer; }
27:.stack { width: min(64%, 30px); min-width: 14px; display: flex; flex-direction: column-reverse; border-radius: 6px 6px 0 0; overflow: hidden; }
31:.xl { flex: none; height: var(--xlab); display: flex; align-items: center; justify-content: center; font-size: .875rem; color: var(--muted); white-space: nowrap; }
35:.legend { display: flex; flex-wrap: wrap; gap: 6px 18px; font-size: .875rem; color: var(--ink); }
37:.sw { display: inline-block; width: 14px; height: 14px; border-radius: 4px; flex: none; }
40:.ops { display: grid; grid-template-columns: repeat(var(--n, 3), minmax(0, 1fr)); gap: 10px; }
41:.opBtn { min-height: 72px; min-width: 44px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0; padding: 6px 4px; border-radius: 16px; border: 2px solid var(--line); background: #fff; color: var(--ink); font: inherit; cursor: pointer; }
43:.opSym { font-size: 2rem; font-weight: 800; line-height: 1.05; color: #0f766e; }
44:.opName { font-size: .9375rem; font-weight: 700; }
45:.opN { font-size: .875rem; color: var(--muted); font-variant-numeric: tabular-nums; }
47:.kid .opSym { font-size: 2.25rem; color: #1c4f8b; }
50:.sectionTitle { margin: 0; font-size: 1.0625rem; }
58:.dayHead h3 { margin: 0; font-size: 1rem; }
59:.closeBtn { display: inline-grid; place-items: center; width: 44px; height: 44px; border: 0; border-radius: 50%; background: transparent; color: var(--muted); cursor: pointer; }
62:.fp { display: flex; flex-direction: column; gap: 6px; padding: 10px 0; border-top: 1px solid var(--line); overflow-wrap: anywhere; }
65:.fpSym { font-size: 1.5rem; font-weight: 800; line-height: 1; width: 28px; text-align: center; color: #0f766e; }
66:.fp p { margin: 0; font-size: .9375rem; }
67:.badge { display: inline-flex; align-items: center; gap: 6px; padding: 2px 10px 2px 6px; border-radius: 999px; background: #f1f5f9; font-size: .875rem; font-weight: 700; color: var(--ink); }
72:.grp > summary::after { content: "›"; margin-left: auto; font-size: 1.5rem; color: var(--muted); transition: transform .15s; }
74:.grp .sub { color: var(--muted); font-weight: 600; font-size: .875rem; }
76:.trackHead { margin: 8px 0 0; font-size: .875rem; color: var(--muted); font-weight: 700; }
80:.state h2 { margin: 0; font-size: 1.25rem; }
88:.pathSvg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
96:.nodeLab { font-size: .875rem; font-weight: 700; }
100:.kidTitle { margin: 0; font-size: 1.5rem; text-align: center; }
102:.glyph { display: inline-grid; place-items: center; min-width: 48px; height: 48px; padding: 0 10px; border-radius: 14px; background: #e6effa; color: #1c4f8b; font-size: 1.5rem; font-weight: 800; }
104:.foot a { display: inline-flex; align-items: center; gap: 6px; min-height: 44px; padding: 0 8px; color: #1c4f8b; font-weight: 700; text-decoration: none; }
107:.sessRow { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 56px; padding: 6px 14px; border-radius: 16px; background: #fff; border: 1px solid var(--line); }
108:.sessRow span:first-child { overflow-wrap: anywhere; }
185:// Thư mục build thực tế: LAC_DIST_DIR (nếu đặt) hoặc .next — cùng quy tắc với next.config.mjs.
186:const DIST = join(WEB, process.env.LAC_DIST_DIR || ".next");
187:test(`P1-d: bundle client sau build không chứa nội dung dạy theo bài hay đáp án mẫu (bỏ qua nếu chưa build)`, { skip: !existsSync(join(DIST, "static")) }, () => {
188:  const files = (function w(d: string): string[] { return readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? w(p) : p.endsWith(".js") ? [p] : []; }); })(join(DIST, "static"));
190:  for (const marker of ["Vậy kết quả là", "không phải đáp án của con", "Gộp 3 quả và 2 quả", "Bớt 3 cái khỏi 7 cái", "2 + 2 + 2 = 6", "đếm lùi", "rồi tính từng bước nhỏ", "Bài này dùng phép", "Tính từng bước nhỏ", "Gộp 3 và 2", "Bớt 3 khỏi 7", "Ví dụ: 2 bóng thêm 1", "Dùng phép cộng", "Đề cho số nào"]) assert.ok(!blob.includes(marker), `bundle còn chứa: ${marker}`);
191:  // Đề mẫu: không có biểu thức/đáp án của đề trong bundle (ví dụ 26 + 17 = 43).
192:  for (const q of bank) assert.ok(!new RegExp(`${q.a}\\s*[+−×*-]\\s*${q.b}\\s*=\\s*${q.result}`).test(blob), `đáp án đề ${q.id} xuất hiện trong bundle`);
193:  assert.ok(!/result\s*:\s*\[\s*\w+\s*\+\s*\w+\s*,\s*\w+\s*-\s*\w+/.test(blob), "mã tính kết quả của kho bài nằm trong bundle");
2:// Nối trang Hỏi bài với máy chủ: đề (version), phiên học, sự kiện theo thứ tự, quan sát sang /api/learning.
3:// Chấm, gợi ý và cách làm do MÁY CHỦ trả (api.lesson); trình duyệt không giữ đáp án. Chế độ demo (không có máy chủ) nạp bản chấm giả riêng.
5:import { ApiError, friendly, newKey, type Api, type ApiProblem, type LessonCheck, type LessonFacts, type LessonHint } from "@/lib/api";
12:export function useLesson(api: Api, live: boolean, recordProfile: boolean) {
37:        p = await api.confirmTextProblem({
46:        const s = await api.startStudySession(p.problem_key);
55:  function post(type: "hint" | "attempt" | "solution_viewed" | "stopped", detail: string, after?: (seq: number) => Promise<void>, graded?: { answer: string; step_key: "plan" | "calc" }) {
60:      (eventId) => api.studyEvent(s.id, { type, problem_version: p.version, detail, ...(graded ?? {}) }, eventId), newKey(),
68:  /** Gọi máy chủ (hoặc bản demo) cho một hành động của bài. Lỗi được ném lên để trang báo bằng lời dễ hiểu. */
69:  async function act<T>(item: PublicItem, a: { action: "facts" | "check" | "hint" | "quiz"; step?: "plan" | "calc"; answer?: string; level?: number }, demo: (e: typeof import("@/lib/lesson-demo").demoEngine) => T): Promise<T> {
73:      return api.lesson<T>(s.id, { ...a, problem_version: p.version });
75:    if (process.env.NEXT_PUBLIC_LAC_MODE === "demo") return demo((await import("@/lib/lesson-demo")).demoEngine);
87:    check: (item: PublicItem, step: "plan" | "calc", answer: string) => act<LessonCheck>(item, { action: "check", step, answer }, (e) => e.check(item.id, step, answer)),
102:    quiz: (item: PublicItem, answer: string) => act<{ correct: boolean; why: string }>(item, { action: "quiz", answer }, (e) => e.quiz(item.id, answer)),
105:    attempt(item: PublicItem, skill: Skill, correct: boolean, level: number, answer?: string) {
112:        await api.recordObservation(observationPayload({
113:          sessionId: s.id, problemKey: p.key, problemVersion: p.version, source: p.source, item, skill, correct, level, answer,
116:      }, answer !== undefined && answer.length > 0 && answer.length <= 40 ? { answer, step_key: skill === 0 ? "plan" : "calc" } : undefined); // R3-04: đáp án gắn vào chính sự kiện attempt lúc tạo

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "[Console]::OutputEncoding = [Text.Encoding]::UTF8; Get-Content web/components/visual/StepDots.tsx -Encoding utf8; rg -n 'aria-label|focus\\(|Tìm người|Chỉ tập' 'web/app/(child)/chuan-bi-cap/page.tsx' 'web/app/(child)/hoi-bai/page.tsx' ; rg -n 'count|bước' web/components/visual/visual*.css; rg -n '44px|\\.875rem|grid-template-columns: repeat\\(auto|overflow-x' web/components/visual/progress.module.css | Select-Object -First 12; rg -n '200%|fontSize' web/e2e/ux_it_chu_a.e2e.py; rg -n 'Xem thêm|hoạt động|Hoạt động|slice\\(|confirmed|pending' web/app/phu-huynh/page.tsx" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 125ms:
import s from "./visualB.module.css";
import { stepStates } from "./logic-b.ts";

/** Chấm bước: đã xong (đặc + ✓), hiện tại (to, vàng), chưa làm (nét đứt). Không chỉ dựa vào màu. */
export function StepDots({ total, completed, size = "md", label, count = false }: { total: number; completed: number; size?: "sm" | "md" | "lg"; label?: string; count?: boolean }) {
  const st = stepStates(total, completed);
  if (!st.length) return null;
  const done = st.filter((x) => x === "done").length;
  const dots = (
    <span className={`${s.dots} ${size === "sm" ? s.sm : size === "lg" ? s.lg : ""}`} role="img" aria-label={label ?? `Bước ${Math.min(done + 1, st.length)} trên ${st.length}`}>
      {st.map((x, i) => (
        <span key={i} aria-hidden="true" className={`${s.dot} ${x === "done" ? s.dotDone : x === "current" ? s.dotCurrent : s.dotTodo}`}>{x === "done" ? "✓" : ""}</span>
      ))}
    </span>
  );
  // count: thêm "2/3" bên cạnh để đọc nhanh; vẫn là MỘT hình cho trình đọc màn hình (nhãn nằm ở dãy chấm).
  return count ? <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>{dots}<span aria-hidden="true">{Math.min(completed, total)}/{total}</span></span> : dots;
}
web/app/(child)/hoi-bai/page.tsx:57:        <Link href="/" className={css.back} aria-label="Quay lại"><Icon name="back" /></Link>
web/app/(child)/hoi-bai/page.tsx:59:        {onHelp && <button type="button" className={css.iconBtn} aria-label="Gọi người lớn" onClick={onHelp}><Icon name="help" /></button>}
web/app/(child)/hoi-bai/page.tsx:60:        {onStop && <button type="button" className={css.stop} aria-label="Dừng" onClick={onStop}><Icon name="pause" /><span className={css.stopTxt}>Dừng</span></button>}
web/app/(child)/hoi-bai/page.tsx:344:    h.focus({ preventScroll: true });
web/app/(child)/hoi-bai/page.tsx:453:          <div className={css.stack} role="group" aria-label="Các số trong đề">
web/app/(child)/hoi-bai/page.tsx:552:          <button type="button" className={`${css.iconBtn} ${css.sideEdit}`} aria-label="Sửa đề" onClick={editQuestion}><Icon name="edit" /></button>
web/app/(child)/hoi-bai/page.tsx:569:                <div className={css.ops} role="group" aria-label="Chọn phép tính">
web/app/(child)/hoi-bai/page.tsx:599:          <div className={css.win} aria-label="Kết quả">
web/app/(child)/hoi-bai/page.tsx:672:      <input data-testid="num-input" className={css.numShow} inputMode={pad ? "none" : "numeric"} autoComplete="off" aria-label={label} value={value} readOnly={readOnly}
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
rg: web/components/visual/visual*.css: IO error for operation on web/components/visual/visual*.css: The filename, directory name, or volume label syntax is incorrect. (os error 123)
9:.segBtn { min-height: 44px; border: 0; border-radius: 999px; background: transparent; color: var(--ink); font: inherit; font-weight: 700; cursor: pointer; }
18:.yTick { position: absolute; right: 6px; transform: translateY(50%); font-size: .875rem; color: var(--muted); line-height: 1; font-variant-numeric: tabular-nums; }
19:.scroll { flex: 1; min-width: 0; overflow-x: auto; position: relative; }
23:.col { position: relative; z-index: 1; flex: 1 1 0; min-width: 44px; min-height: 44px; display: flex; flex-direction: column; align-items: stretch; padding: 0; border: 0; border-radius: 8px; background: transparent; font: inherit; color: inherit; cursor: pointer; }
31:.xl { flex: none; height: var(--xlab); display: flex; align-items: center; justify-content: center; font-size: .875rem; color: var(--muted); white-space: nowrap; }
35:.legend { display: flex; flex-wrap: wrap; gap: 6px 18px; font-size: .875rem; color: var(--ink); }
41:.opBtn { min-height: 72px; min-width: 44px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0; padding: 6px 4px; border-radius: 16px; border: 2px solid var(--line); background: #fff; color: var(--ink); font: inherit; cursor: pointer; }
45:.opN { font-size: .875rem; color: var(--muted); font-variant-numeric: tabular-nums; }
59:.closeBtn { display: inline-grid; place-items: center; width: 44px; height: 44px; border: 0; border-radius: 50%; background: transparent; color: var(--muted); cursor: pointer; }
67:.badge { display: inline-flex; align-items: center; gap: 6px; padding: 2px 10px 2px 6px; border-radius: 999px; background: #f1f5f9; font-size: .875rem; font-weight: 700; color: var(--ink); }
74:.grp .sub { color: var(--muted); font-weight: 600; font-size: .875rem; }
76:.trackHead { margin: 8px 0 0; font-size: .875rem; color: var(--muted); font-weight: 700; }
221:            # chữ 200%: cho phép cao hơn nhưng không tràn ngang
224:                go(page, path); page.add_style_tag(content="html{font-size:200% !important}"); page.wait_for_timeout(300)
226:                check(f"Chữ 200% ở {path}: không tràn ngang", o["sw"] <= o["cw"] + 1, str(o))
24:const dm = (day: string) => formatDay(day).slice(0, 5);
52:type LogItem = { id: string; text: string; at: string; group: "parent_confirmed" | "child_reported" | "parent"; taskId: string; title: string };
53:/** Hoạt động gần nhất: "<tên> <việc> <giờ>", ví dụ "An báo xong 20:15". Xác nhận của ba mẹ không mang tên con. */
60:  confirm: "Đã xác nhận", parent_confirm: "Đã xác nhận", assign: "Đã giao việc", reopen: "Đã mở lại", reopen_confirmed: "Đã mở lại", cancel: "Đã hủy việc", create: "Đã tạo việc", edit: "Đã sửa việc",
62:/** Mọi loại sự kiện đều có nhãn hành động; loại lạ rơi về "có hoạt động", không bao giờ chỉ tên + giờ. */
64:  PARENT_VERB[type] ? `${PARENT_VERB[type]} ${formatClock(at)}` : `${name} ${VERB[type] ?? "có hoạt động"} ${formatClock(at)}`;
125:      group: (e.type === "confirm" ? "parent_confirmed" : "child_reported") as LogItem["group"],
129:      group: (i.group === "parent_confirmed" ? "parent_confirmed" : i.group === "child_reported" ? "child_reported" : "parent") as LogItem["group"],
138:      progress={t.steps.length && t.status !== "parent_confirmed" ? <StepDots size="md" total={t.steps.length} completed={doneSteps(t)} label={`${doneSteps(t)} trên ${t.steps.length} bước`} /> : undefined}
170:  const tile = (b: "help" | "wait" | "done", label: string, icon: "hand" | "clock" | "shield", tone: "help" | "reported" | "confirmed") => (
190:            {tile("done", "Xác nhận", "shield", "confirmed")}
204:              <ListGroup key={`${day}-${filter ?? "all"}`} title={heading} items={listItems} keyOf={(t) => t.id} initialLimit={3} step={5} moreLabel={(n) => `Xem thêm ${n}`} renderItem={(t) => row(t, false)} />
207:              <ListGroup key={`carried-${day}`} title="Ngày khác" items={carried} keyOf={(t) => t.id} initialLimit={3} step={5} defaultOpen={false} moreLabel={(n) => `Xem thêm ${n}`} renderItem={(t) => row(t, true)} />
217:            <span className="grow">{latestText || "Hoạt động"}</span>
223:      <InfoSheet title="Hoạt động" open={logOpen} onClose={() => setLogOpen(false)}>
228:          ? <EmptyState illustration="clock" title="Chưa có hoạt động" />
234:                  <StatusChip status={i.group === "parent_confirmed" ? "confirmed" : i.group === "child_reported" ? "reported" : "idle"} size="sm" label={i.group === "parent_confirmed" ? "Ba mẹ xác nhận" : i.group === "child_reported" ? "Con tự báo" : "Ba mẹ làm"} />

codex
Mình thấy hai điểm cần chấm lại. Thẻ Việc chính vẫn hiện “2/3”, còn chữ “bước” chỉ có trong nhãn đọc màn hình. Test `text200` cũng chỉ liệt kê các trang của bé. Mình sẽ kiểm tra thêm phần ba mẹ và cách nhật ký phân loại người thực hiện.
exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "[Console]::OutputEncoding = [Text.Encoding]::UTF8; Get-Content -Encoding utf8 web/app/phu-huynh/page.tsx | Select-Object -Skip 103 -First 30; Get-Content -Encoding utf8 -LiteralPath 'web/app/(child)/viec-hom-nay/[id]/page.tsx' | Select-Object -Skip 68 -First 15; rg -n 'font-size|grid-template|overflow' web/components/visual/progress.module.css | Select-Object -First 10; rg -n '44|width|scroll|button' web/components/visual/ActivityChart.tsx; rg -n 'data-user-text|days|7|30' web/app/phu-huynh/_components/ProgressSummary.tsx 'web/app/(child)/tien-bo/page.tsx' | Select-Object -First 16; rg -n 'B01e|8–9|10–12' docs/23-chia-task.md | Select-Object -Last 6; Get-ChildItem web -Force -Filter '.next*' | Select-Object Name,LastWriteTime; rg -n 'parent_confirmed|child_reported' web/server -g '*task*.ts' | Select-Object -First 12" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 exited 1 in 161ms:
        {dayBar}
        <div className={a.tilesWait} role="status" aria-busy="true"><span className="sr-only">Đang tải</span></div>
        <Skeleton label="Đang tải…" rows={3} />
      </div>
    );
  }

  const need = needList(tasks, day);
  const first = need[0];
  const prio = (t: Task) => ({ help: 0, wait: 1, other: 2, done: 3 } as const)[bucketOf(t) ?? "other"];
  // Cần giúp trước, rồi con báo, việc còn lại (đang làm trước), đã xác nhận cuối; cùng nhóm giữ thứ tự cũ.
  const dayList = listFor(tasks, day, filter).map((t, i) => ({ t, i })).sort((x, y) => prio(x.t) - prio(y.t) || (x.t.status === "in_progress" ? 0 : 1) - (y.t.status === "in_progress" ? 0 : 1) || x.i - y.i).map((x) => x.t);
  const carried = filter ? [] : carriedOver(tasks, day).filter((t) => t.id !== first?.id);
  const helpSessions = helpOnDay(sessions, day, today());
  // Luyện tập: API mode lấy số phiên do máy chủ đếm; chưa có nguồn (máy chủ cũ) thì ẩn. Demo: đếm trong tab.
  const practice = demo ? sessionsOnDay(sessions, day).filter((s) => s.kind === "hoi-bai").length : summary.data?.practice?.sessions;

  // Nhật ký: chỉ từ sự kiện, có nguồn. API: /api/summary; demo: sự kiện của con và xác nhận của ba mẹ.
  const log: LogItem[] = demo
    ? tasks.flatMap((t) => t.events.filter((e) => e.actor === "child" || e.type === "confirm").map((e, i) => ({
      id: `${t.id}-${i}`, text: `${actionLabel[e.type] ?? e.type}: ${t.title}`, at: e.at, taskId: t.id, title: t.title,
      group: (e.type === "confirm" ? "parent_confirmed" : "child_reported") as LogItem["group"],
    }))).sort((x, y) => y.at.localeCompare(x.at))
    : (summary.data?.items ?? []).map((i: SummaryItem) => ({
      id: i.sourceEventId, text: i.text, at: i.at, taskId: i.taskId, title: i.taskTitle,
      group: (i.group === "parent_confirmed" ? "parent_confirmed" : i.group === "child_reported" ? "child_reported" : "parent") as LogItem["group"],
    })).sort((x, y) => y.at.localeCompare(x.at));
  const latest = demo ? tasks.flatMap((t) => t.events.filter((e) => e.actor === "child" || e.type === "confirm")).sort((x, y) => y.at.localeCompare(x.at))[0]
    : [...(summary.data?.items ?? [])].sort((x, y) => y.at.localeCompare(x.at))[0];
  const latestText = latest ? logLine(latest.type, latest.at, name) : "";
  const reopened = [...task.events].reverse().find((e) => e.type === "reopen" || e.type === "reopen_confirmed");

  // Nhãn nói đúng tác dụng: việc đang làm mới gửi được yêu cầu; chưa bắt đầu chỉ là tìm người lớn ở gần.
  const helpButton = (
    <IllustratedAction illustration="raised-hand" variant="soft" disabled={busy} label={busy ? "Đang gửi" : task.needsHelp ? "Hết cần giúp" : "Báo ba mẹ"}
      aria-label={busy ? "Đang gửi" : task.needsHelp ? "Hết cần giúp, gỡ báo ba mẹ" : "Báo ba mẹ con cần giúp"}
      onClick={() => run({ type: task.needsHelp ? "resolve_help" : "ask_help" })} />
  );
  const latest = task.feedback[task.feedback.length - 1];

  return (
    <div className="narrow stack">
      <PageHeader title={task.title} back="/viec-hom-nay" />
      <div className={css.chips}><StatusChip size="lg" {...chipOf(task)} /></div>

4:.head h1 { margin: 0; font-size: 1.5rem; }
8:.seg { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; padding: 4px; border-radius: 999px; background: #edf1ee; }
12:.tiles { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
18:.yTick { position: absolute; right: 6px; transform: translateY(50%); font-size: .875rem; color: var(--muted); line-height: 1; font-variant-numeric: tabular-nums; }
19:.scroll { flex: 1; min-width: 0; overflow-x: auto; position: relative; }
27:.stack { width: min(64%, 30px); min-width: 14px; display: flex; flex-direction: column-reverse; border-radius: 6px 6px 0 0; overflow: hidden; }
31:.xl { flex: none; height: var(--xlab); display: flex; align-items: center; justify-content: center; font-size: .875rem; color: var(--muted); white-space: nowrap; }
35:.legend { display: flex; flex-wrap: wrap; gap: 6px 18px; font-size: .875rem; color: var(--ink); }
40:.ops { display: grid; grid-template-columns: repeat(var(--n, 3), minmax(0, 1fr)); gap: 10px; }
43:.opSym { font-size: 2rem; font-weight: 800; line-height: 1.05; color: #0f766e; }
3: * ActivityChart: cột chồng số lượt luyện theo ngày (7 hoặc 30 ngày). Chạm cột để chọn ngày (onSelectDay); mỗi cột có vùng chạm >= 44px, 30 ngày cuộn ngang trong khung.
20:  const scroller = useRef<HTMLDivElement>(null);
21:  useEffect(() => { if (chart.range === 30 && scroller.current) scroller.current.scrollLeft = scroller.current.scrollWidth; }, [chart.range, chart.days.length]);
35:        <div className={s.scroll} ref={scroller}>
36:          <div className={s.cols} role="group" aria-label="Số lượt luyện theo ngày" style={{ ["--minw" as string]: `${chart.days.length * 44}px` }}>
39:              <button key={d.day} type="button" disabled={d.total === 0}
55:              </button>
web/app/phu-huynh/_components/ProgressSummary.tsx:3:// Chỉ đếm LƯỢT HOẠT ĐỘNG đã ghi nhận. Không điểm tổng, không xếp hạng, không kết luận năng lực (B17 chưa duyệt).
web/app/phu-huynh/_components/ProgressSummary.tsx:57:  const [range, setRange] = useState<7 | 30>(7);
web/app/phu-huynh/_components/ProgressSummary.tsx:69:  const day = daySel && chart.days.find((d) => d.day === daySel && d.total > 0) ? daySel : null;
web/app/phu-huynh/_components/ProgressSummary.tsx:70:  const activeDays = chart.days.filter((d) => d.total > 0).length;
web/app/phu-huynh/_components/ProgressSummary.tsx:77:        <button type="button" className={s.segBtn} aria-pressed={range === 7} onClick={() => setRange(7)}>7 ngày</button>
web/app/phu-huynh/_components/ProgressSummary.tsx:78:        <button type="button" className={s.segBtn} aria-pressed={range === 30} onClick={() => setRange(30)}>30 ngày</button>
789:**Quan sát B01e** — Cho ba mẹ xem Hôm nay 5 giây, hỏi “Con nào cần giúp, việc gì?”. Đo giao một mẫu quen thuộc (mục tiêu < 10 giây) và gửi lời động viên trong 2 chạm. Ghi số người, số tự làm được, thời gian, chỗ cần nhắc. Chưa thử thì ghi “chưa đo”.
834:| 6 | [BE18 · Kiểm tra](#be-kiem) | B01e, B07b, B15 | Chạy ca kiểm, lưu kết quả |
909:**BE04 · Thoại ngắn theo tuổi.** Mỗi lượt ≤ 8 từ, một ý. 8–9 tuổi: ưu tiên chạm. 10–12 tuổi: thêm “Vì sao?” sau chạm. Thiếu tuổi thì dùng câu ngắn. Không lặp câu ở tiêu đề, lời Lạc và ghi chú. Không có câu chỉ dẫn lặp tên nút. Ví dụ: “Cam nhiều lên hay ít đi?”. Thông tin ai xem dữ liệu đặt đúng bước liên quan.
1128:| Hiểu không cần đọc | Trong quan sát B01e, bé tìm đường hỏi bài ≤ 5 giây | Quan sát người thật, nếu chưa thử ghi “chưa đo” |
1136:**Vòng 22 (23/12).** Tìm người lớn thống nhất (Soạn cặp tập thử nay mở `/gioi-thieu/nguoi-lon`, không còn ghi chú tại chỗ); tên truy cập “Tập thử” khớp nhãn; lời chào Nhà xuống dòng thay vì cắt; màn Việc ghi “2/3 bước”; thêm e2e `text200` (chữ gốc 200% ở 360 và 390: giữ nguyên chữ, không tràn ngang/cắt ngang, điều khiển thấy được, bấm được, không chồng nhau). Chưa làm: B01e quan sát người dùng thật, tên truy cập chuan-bi-cap/hoi-bai ngoài mục đã nêu, nhãn “Đã được giúp” chỉ nên dùng khi có phản hồi ba mẹ.
1140:**Quan sát B01e.** Sau khi có đồng ý phù hợp, thử riêng hai nhóm tuổi. Hỏi lần lượt: “Con muốn hỏi Lạc bài này”, “Con tìm việc ba mẹ giao”, “Bấm đây thì ba mẹ đã biết chưa?”, “Con muốn nghỉ thì làm sao?”. Ghi thời gian tìm đường hỏi bài (mục tiêu ≤ 5 giây), số lần bấm nhầm, lần cần nhắc, câu trả lời về việc đã báo hay chưa. Tách khỏi kiểm phần mềm. Chưa thử thì ghi “chưa đo”.

Name  LastWriteTime        
----  -------------        
.next 12/23/2026 1:52:10 AM



exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "[Console]::OutputEncoding = [Text.Encoding]::UTF8; Get-Content -Encoding utf8 docs/23-chia-task.md | Select-Object -Skip 1132 -First 7; rg -n 'child_reported|parent_confirmed' web/server | Select-Object -First 18; rg -n 'child-login|child_account|childAccount' web/server | Select-Object -First 8; rg -n 'font-size: [0-9]+px' web/app/globals.css 'web/app/(child)/nha.module.css' web/app/phu-huynh/phA.module.css | Select-Object -First 10; rg -n 'aria-label|label=|ariaLabel' 'web/app/(child)/hoi-bai/parts.tsx' | Select-Object -First 15; rg -n 'Hôm nay|Tiến bộ|Bé Việc|Giao việc' docs/reports/danh-gia-codex-ux-vong21.md | Select-Object -Last 9; Get-ChildItem web/.next -Name | Select-Object -First 10" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 137ms:
- Nhà: ảnh Lạc nay đặt 128 px (đã khớp `child_words`).
- `parent_ux` chưa có ca đếm chữ riêng, dùng `ux_it_chu_a`.

**Vòng 22 (23/12).** Tìm người lớn thống nhất (Soạn cặp tập thử nay mở `/gioi-thieu/nguoi-lon`, không còn ghi chú tại chỗ); tên truy cập “Tập thử” khớp nhãn; lời chào Nhà xuống dòng thay vì cắt; màn Việc ghi “2/3 bước”; thêm e2e `text200` (chữ gốc 200% ở 360 và 390: giữ nguyên chữ, không tràn ngang/cắt ngang, điều khiển thấy được, bấm được, không chồng nhau). Chưa làm: B01e quan sát người dùng thật, tên truy cập chuan-bi-cap/hoi-bai ngoài mục đã nêu, nhãn “Đã được giúp” chỉ nên dùng khi có phản hồi ba mẹ.

**Kiểm tự động.** Từ `web/`: `npm run typecheck`, `npm test`, `npm run build`. Sau build chạy các e2e Python trong `web/e2e/`: `child_ux`, `child_words`, `progress_ux`, `ux_it_chu_a`, `parent_ux`, `wiring`, `a11y_keyboard` với trình duyệt thử và cơ sở dữ liệu tạm. Khi đổi nhãn, cập nhật bộ chọn theo vai trò và tên mới, giữ kiểm tra nghiệp vụ. Lưu ảnh trước và sau cùng kích thước, dữ liệu giả.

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
web/server\summary\service.ts:66:    const group: SummaryGroup = childReopen ? "child_reported" : tpl[0];
web/server\summary\service.ts:73:    child_reported: items.filter((i) => i.group === "child_reported"),
web/server\summary\service.ts:74:    parent_confirmed: items.filter((i) => i.group === "parent_confirmed"),
web/server\tasks\service.ts:18:// Trẻ có thể mở lại việc mình đã báo xong (luật applyAction: chỉ từ child_reported_done); không bao giờ tự xác nhận.
web/server\db\migrations.generated.ts:19:    "sql": "-- Task: giao việc, bước, sự kiện (ghi cùng giao dịch), khóa gửi lại.\nCREATE TABLE tasks (\n  id         TEXT PRIMARY KEY,\n  family_id  TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,\n  child_id   TEXT NOT NULL REFERENCES children(id) ON DELETE CASCADE,\n  title      TEXT NOT NULL,\n  kind       TEXT NOT NULL CHECK (kind IN ('hoc','cap')),\n  status     TEXT NOT NULL CHECK (status IN ('draft','assigned','in_progress','child_reported_done','parent_confirmed','cancelled')),\n  needs_help INTEGER NOT NULL DEFAULT 0,\n  paused     INTEGER NOT NULL DEFAULT 0,\n  due_date   TEXT NOT NULL,\n  version    INTEGER NOT NULL DEFAULT 1,\n  created_at INTEGER NOT NULL,\n  updated_at INTEGER NOT NULL\n);\nCREATE INDEX idx_tasks_family_child ON tasks(family_id, child_id, due_date);\n\nCREATE TABLE task_steps (\n  task_id  TEXT NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,\n  id       TEXT NOT NULL,\n  position INTEGER NOT NULL,\n  label    TEXT NOT NULL,\n  hint     TEXT NOT NULL DEFAULT '',\n  done     INTEGER NOT NULL DEFAULT 0,\n  PRIMARY KEY (task_id, id)\n);\n\nCREATE TABLE task_events (\n  id            TEXT PRIMARY KEY,\n  task_id       TEXT NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,\n  family_id     TEXT NOT NULL,\n  child_id      TEXT NOT NULL,\n  actor         TEXT NOT NULL CHECK (actor IN ('parent','child')),\n  type          TEXT NOT NULL,\n  detail        TEXT,\n  version_after INTEGER NOT NULL,\n  at            INTEGER NOT NULL\n);\nCREATE INDEX idx_task_events_task ON task_events(task_id, at);\nCREATE INDEX idx_task_events_child_at ON task_events(family_id, child_id, at);\n\nCREATE TABLE task_idempotency (\n  family_id    TEXT NOT NULL,\n  key          TEXT NOT NULL,\n  child_id     TEXT NOT NULL,\n  request_hash TEXT NOT NULL,\n  task_id      TEXT,\n  response     TEXT NOT NULL,\n  created_at   INTEGER NOT NULL,\n  PRIMARY KEY (family_id, key)\n);\n",
web/server\fixtures\tasks.json:7:    {"id": "tasks-action-child-reported", "operationId": "taskAction", "case": "valid", "status": 200, "schema": "Task", "body": {"id": "tsk_demo_1", "child_id": "chd_demo_1", "title": "Chuẩn bị cặp", "kind": "cap", "status": "child_reported_done", "version": 7, "needs_help": false, "paused": false, "due_date": "2026-12-22", "steps": [{"id": "s1", "label": "Xếp sách vở theo thời khóa biểu", "hint": "Đọc từng dòng nhé.", "done": true}, {"id": "s2", "label": "Kiểm tra bút, thước", "hint": "Mở hộp bút ra xem.", "done": true}], "feedback": [], "events": [{"at": "2026-12-22T01:00:00.000Z", "actor": "parent", "type": "create"}, {"at": "2026-12-22T01:00:00.000Z", "actor": "parent", "type": "assign"}, {"at": "2026-12-22T02:00:00.000Z", "actor": "child", "type": "start"}, {"at": "2026-12-22T02:05:00.000Z", "actor": "child", "type": "ask_hint", "detail": "Xếp sách vở theo thời khóa biểu"}, {"at": "2026-12-22T02:10:00.000Z", "actor": "child", "type": "child_report_done"}]}},
web/server\fixtures\tasks.json:17:    {"id": "summary-valid", "operationId": "getSummary", "case": "valid", "status": 200, "schema": "Summary", "body": {"child_id": "chd_demo_1", "date": "2026-12-22", "generated_from": "task_events", "items": [{"sourceEventId": "evt_demo_1", "taskId": "tsk_demo_1", "taskTitle": "Chuẩn bị cặp", "group": "child_reported", "type": "child_report_done", "text": "Con báo đã xong “Chuẩn bị cặp” (chờ ba mẹ xác nhận).", "at": "2026-12-22T02:10:00.000Z"}], "child_reported": [{"sourceEventId": "evt_demo_1", "taskId": "tsk_demo_1", "taskTitle": "Chuẩn bị cặp", "group": "child_reported", "type": "child_report_done", "text": "Con báo đã xong “Chuẩn bị cặp” (chờ ba mẹ xác nhận).", "at": "2026-12-22T02:10:00.000Z"}], "parent_confirmed": [], "note": "Mục “con báo” là con tự báo, chưa được ba mẹ xác nhận. Chỉ mục “ba mẹ xác nhận” mới tính là hoàn thành."}},
web/server\db\migrations.generated.ts:114:    "name": "900_child_accounts.sql",
web/server\db\migrations.generated.ts:115:    "sql": "-- Tài khoản riêng của bé (đăng nhập bằng tên đăng nhập + PIN ngắn trên thiết bị của bé), độc lập với tài khoản phụ huynh.\n-- Phụ huynh tạo/đặt lại PIN/tạm khóa/xóa; bé không tự đổi gì. Phiên sinh ra vẫn là child_sessions (role=child), không bao giờ là phụ huynh.\nCREATE TABLE child_accounts (\n  child_id        TEXT PRIMARY KEY REFERENCES children(id) ON DELETE CASCADE,\n  family_id       TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,\n  login           TEXT NOT NULL UNIQUE,          -- chữ thường, duy nhất toàn hệ thống\n  pin_hash        TEXT NOT NULL,                 -- scrypt như PIN phụ huynh, không lưu rõ\n  disabled        INTEGER NOT NULL DEFAULT 0,\n  session_minutes INTEGER NOT NULL DEFAULT 30,\n  failed_attempts INTEGER NOT NULL DEFAULT 0,\n  locked_until    INTEGER NOT NULL DEFAULT 0,\n  created_at      INTEGER NOT NULL,\n  pin_changed_at  INTEGER NOT NULL\n);\nCREATE INDEX idx_child_accounts_family ON child_accounts(family_id);\n\n-- Đếm lần đăng nhập SAI theo IP để giới hạn tốc độ (không chứa tên đăng nhập hay PIN).\nCREATE TABLE child_login_attempts (\n  id  INTEGER PRIMARY KEY AUTOINCREMENT,\n  key TEXT NOT NULL,\n  at  INTEGER NOT NULL\n);\nCREATE INDEX idx_child_login_attempts_key ON child_login_attempts(key, at);\n\n-- Phiên trẻ sinh từ đăng nhập tài khoản bé (để liệt kê \"máy của con đang đăng nhập\").\nALTER TABLE child_sessions ADD COLUMN via_account INTEGER NOT NULL DEFAULT 0;\nCREATE INDEX idx_child_sessions_account ON child_sessions(child_id, via_account);\n",
web/server\auth\child-account.ts:45:  !!get(db, "SELECT 1 AS x FROM child_accounts WHERE login = ?", l) || !!get(db, "SELECT 1 AS x FROM parents WHERE login = ?", l);
web/server\auth\child-account.ts:73:    if (get(db, "SELECT 1 AS x FROM child_accounts WHERE child_id = ?", childId)) throw errors.conflict("account_exists", "Bé đã có tài khoản. Hãy đặt lại PIN nếu cần.");
web/server\auth\child-account.ts:76:    run(db, "INSERT INTO child_accounts (child_id, family_id, login, pin_hash, session_minutes, created_at, pin_changed_at) VALUES (?, ?, ?, ?, ?, ?, ?)", childId, p.familyId, login, pinHash, minutes, t, t);
web/server\auth\child-account.ts:77:    audit(db, p.familyId, childId, "child_account_created", p.sessionId);
web/server\auth\child-account.ts:90:    const a = get<{ login: string }>(db, "SELECT login FROM child_accounts WHERE child_id = ? AND family_id = ?", childId, p.familyId);
web/server\auth\child-account.ts:92:    run(db, "UPDATE child_accounts SET pin_hash = ?, failed_attempts = 0, locked_until = 0, pin_changed_at = ? WHERE child_id = ?", pinHash, now(), childId);
76:    <div className={css.keys} role="group" aria-label="Bàn phím số">
78:      <button type="button" className={css.key} disabled={disabled || !value} aria-label="Xóa" onClick={() => onChange(value.slice(0, -1))}><span aria-hidden="true">⌫</span></button>
80:      {go ? <button type="submit" className={`${css.key} ${css.keyGo}`} data-cta="" aria-label={go.label} disabled={go.disabled}><Icon name="check" size={30} strokeWidth={2.6} /></button> : <span />}
1751:| Giao việc | 31+18 / 45 | 844 / 900 | ✅ | ✅ | Đạt | 8,0 |
1759:| **Hôm nay** | Ba ô thống kê nổi bật nhưng `Còn lại 2` tách riêng, dễ bị bỏ qua khi cộng tổng. Hoạt động cuối trang bị thanh điều hướng che trong ảnh full-page. Chưa xác minh được khi cuộn hết. |
1760:| **Tiến bộ** | Biểu đồ tốt, có họa tiết phân biệt. `15 Ghi nhận` còn trừu tượng. Chưa có dấu hiệu rõ rằng có thể chạm từng cột để xem chi tiết. |
1761:| **Giao việc** | Tên bé xuất hiện hai lần. Mẫu gần đây bị rút thành `Ôn bảng nhân`, `Soạn cặp đi`, chưa đủ rõ khi nhiều mẫu tương tự. |
1794:| P1.1 – Giao việc | ✅ Đạt | Tiêu đề, CTA, xem trước gấp, avatar và ngân sách chữ đều được xử lý. |
1797:| P1.4 – PH Hôm nay | 🟡 Một phần | Đã có `Xem thêm 1`, giảm chiều cao xuống 951px. Chưa chứng minh phần tử cuối cuộn ra hoàn toàn trên bản mới. |
1825:- **Tên dài:** Nhà bé cắt lời chào, Giao việc rút gọn tên mẫu. Cần thử bằng tên dài thực tế thay cho việc chỉ nhìn dữ liệu demo.
1848:| PH Hôm nay 951px ở 390, 991px ở 360 | ✅ Đã cập nhật vòng 21 |
1882:- Ba mẹ tự giao một việc mẫu trong tối đa hai lần chạm sau khi vào màn Giao việc.
dev

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "[Console]::OutputEncoding = [Text.Encoding]::UTF8; rg -n 'resolve_help|được giúp|Được giúp' web/app/phu-huynh web/lib web/server/tasks 'web/app/(child)' | Select-Object -First 24; rg -n 'scrollHeight|elementFromPoint|cuộn hết|cuộn cuối' web/e2e/ux_it_chu_a.e2e.py; rg -n 'ariaLabel|a11y|Chụp bài|Chọn ảnh|Gõ đề|Đề mẫu' 'web/app/(child)/hoi-bai/page.tsx' | Select-Object -First 15; rg -n 'focus|outline' 'web/app/(child)/hoi-bai/hoi.module.css'; rg -n 'children|name|data-user-text' web/app/phu-huynh/layout.tsx | Select-Object -Last 7; rg -n 'confirm|child_report' web/server/tasks/service.ts | Select-Object -First 10; rg -n 'level|result' web/server/learning/lesson*.ts" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 exited 1 in 146ms:
web/server/tasks\service.ts:14:  | "assign" | "start" | "pause" | "resume" | "request_help" | "resolve_help" | "child_report_done"
web/server/tasks\service.ts:19:const CHILD_ACTIONS = new Set<ApiAction>(["reopen", "start", "pause", "resume", "request_help", "resolve_help", "child_report_done", "mark_step_done", "undo_step", "ask_hint"]);
web/server/tasks\service.ts:215:    case "resolve_help": return { type: "resolve_help" };
web/app/phu-huynh\page.tsx:55:  child_report_done: "báo xong", ask_help: "cần giúp", resolve_help: "đã được giúp", mark_step_done: "xong một bước", undo_step: "bỏ đánh dấu bước",
web/lib\tasks.ts:12:  | { type: "assign" | "start" | "ask_help" | "resolve_help" | "pause" | "resume" | "child_report_done" | "confirm" }
web/lib\tasks.ts:24:  create: "Tạo việc", edit: "Sửa việc", ask_hint: "Xem gợi ý", assign: "Giao việc", start: "Bắt đầu", ask_help: "Cần người lớn", resolve_help: "Đã được giúp",
web/lib\tasks.ts:71:    case "resolve_help": if (!need("child", "in_progress")) return fail(invalid); next = { ...task, needsHelp: action.type === "ask_help" }; break;
web/app/(child)\viec-hom-nay\[id]\page.tsx:75:      onClick={() => run({ type: task.needsHelp ? "resolve_help" : "ask_help" })} />
112:    return page.evaluate("() => Math.max(document.documentElement.scrollHeight, document.body.scrollHeight)")
185:                    page.evaluate("window.scrollTo(0, document.documentElement.scrollHeight)"); page.wait_for_timeout(300)
390:              <button type="button" className={css.srcMain} data-cta="" onClick={() => openPhoto(true)}><Icon name="camera" size={64} strokeWidth={1.7} />Chụp bài</button>
392:                <button type="button" className={css.src} onClick={() => openPhoto(false)}><Icon name="image" size={40} />Chọn ảnh</button>
393:                <button type="button" className={css.src} onClick={() => go("input")}><Icon name="edit" size={40} />Gõ đề</button>
397:            <button type="button" className={css.srcMain} data-cta="" onClick={() => go("input")}><Icon name="edit" size={64} strokeWidth={1.7} />Gõ đề</button>
399:          <div className={css.centerRow}><button type="button" className={css.quiet} onClick={() => go("sample")}><Icon name="math" />Đề mẫu</button></div>
405:          <Says>Gõ đề nhé.</Says>
426:          <button type="button" className={css.cta} data-cta="" onClick={() => go("input")}><Icon name="edit" />Gõ đề</button>
442:          <div className={css.centerRow}><button type="button" className={css.quiet} onClick={() => go("input")}><Icon name="edit" />Gõ đề</button></div>
480:          <div className={css.centerRow}><button type="button" className={css.quiet} onClick={() => go("input")}><Icon name="edit" />Gõ đề</button></div>
489:          <button type="button" className={consent.photo ? css.alt : css.cta} onClick={() => go("input")}><Icon name="edit" />Gõ đề</button>
520:          <button type="button" className={css.alt} onClick={() => go("sample")}><Icon name="math" />Đề mẫu</button>
705:/** Chọn ảnh, kiểm ở máy (loại, cỡ), thu nhỏ nếu nặng. Chế độ api thì ảnh được gửi lên máy chủ khi con bấm “Dùng ảnh này”. */
732:        <Icon name={capture ? "camera" : "image"} />{url ? (capture ? "Chụp lại" : "Chọn lại") : capture ? "Chụp bài" : "Chọn ảnh"}
736:        <button type="button" className={css.quiet} onClick={onType}><Icon name="edit" />Gõ đề</button>
2:.page { display: flex; flex-direction: column; gap: 12px; max-width: 640px; margin: 0 auto; outline: none; }
22:.cta:focus-visible, .alt:focus-visible, .quiet:focus-visible, .src:focus-visible, .op:focus-visible, .key:focus-visible, .pick:focus-visible { outline: 3px solid var(--red-600); outline-offset: 3px; }
34:.srcMain:focus-visible { outline: 3px solid var(--ink); outline-offset: 3px; }
45:.fileBtn:focus-within { outline: 3px solid var(--red-600); outline-offset: 3px; }
48:.textArea:focus-visible, .numField:focus-visible { outline: 3px solid var(--red-600); outline-offset: 2px; }
97:.numShow:focus-visible { outline: 3px solid var(--red-600); outline-offset: 4px; border-radius: 6px; }
143:.head h1:focus-visible { outline: 3px solid var(--red-600); outline-offset: 4px; border-radius: 8px; }
144:.head h1[data-pointer]:focus-visible { outline: none; }
106:            <span className={a.shield} aria-hidden="true"><Icon name="shield" size={12} /></span>
112:                {kids.map((k) => <option key={k.id} value={k.id} data-user-text="">{k.nickname}</option>)}
114:              <span className={a.caret} aria-hidden="true"><Icon name="chevron" size={16} /></span>
116:          ) : <strong className={a.kidName} data-user-text="">{kidName}</strong>}
119:          {!demo && <Link href="/phu-huynh/giao-may" className={a.iconBtn} aria-label="Giao máy"><Icon name="device" size={24} /></Link>}
125:        {children}
150:            : <button type="button" className={a.menuItem} onClick={() => { setOpen(false); onLogout(); }}><Icon name="logout" size={20} />Đăng xuất</button>}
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
rg: web/server/learning/lesson*.ts: IO error for operation on web/server/learning/lesson*.ts: The filename, directory name, or volume label syntax is incorrect. (os error 123)

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "[Console]::OutputEncoding = [Text.Encoding]::UTF8; rg -n 'level|result' web/server/learning -g 'lesson*.ts' | Select-Object -Last 10; Get-Content -Encoding utf8 web/e2e/ux_it_chu_a.e2e.py | Select-Object -Skip 181 -First 9; rg -n 'main|bottom' web/app/globals.css | Select-Object -First 12; rg -n 'data-user-text|aria-label' 'web/app/(child)/chuan-bi-cap/page.tsx' | Select-Object -Last 7; rg -n '35\\+|Tiến bộ.*950|Soạn cặp.*35' docs/reports/danh-gia-codex-ux-vong21.md | Select-Object -Last 4; rg -n 'điểm tổng|xếp hạng|tự báo|xác nhận' docs/09-decisions-and-open-questions.md | Select-Object -First 3" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 146ms:
web/server/learning\lesson.ts:84:      return { ...hintView(c.item, skill, level), seq: ev.seq };
web/server/learning\lesson-core.ts:12:  const ok = step === "plan" ? OP_ALIAS[a] === item.op : /^\d{1,6}$/.test(a) && Number(a) === item.result;
web/server/learning\lesson-core.ts:26:export const equationOf = (item: Item) => `${item.a} ${item.op} ${item.b} = ${item.result}`;
web/server/learning\lesson-core.ts:38:export function hintView(item: Item, skill: Skill, level: number) {
web/server/learning\lesson-core.ts:39:  const lines = shownHints(item, skill, level);
web/server/learning\lesson-core.ts:40:  return level >= 4
web/server/learning\lesson-content.ts:34:    `${working(item)}. Vậy kết quả là ${item.result}.`,
web/server/learning\lesson-content.ts:49:export function shownHints(item: Item, skill: Skill, level: number): string[] {
web/server/learning\lesson-content.ts:50:  if (level <= 0) return [];
web/server/learning\lesson-content.ts:52:  return level >= 4 ? [h[3]] : h.slice(0, level);
                    check("Hôm nay: dòng hoạt động nêu cụ thể hoạt động và giờ", act.count() == 1, act.inner_text() if act.count() else "")
                    dots = page.locator("main ul > li [role=img] > span").first.bounding_box()
                    check("Hôm nay: chấm bước trong danh sách ≥16px", dots and dots["width"] >= 16 and dots["height"] >= 16, str(dots))
                    page.evaluate("window.scrollTo(0, document.documentElement.scrollHeight)"); page.wait_for_timeout(300)
                    last = page.locator("main").last.evaluate("m => { let b = m.getBoundingClientRect(); return b.bottom }")
                    navt = page.locator(".parent-nav").bounding_box()["y"]
                    lastEl = page.locator("main button.activity, main p[class*=practice]").last.bounding_box()
                    check("Hôm nay: phần tử cuối cuộn ra hoàn toàn, không bị thanh dưới che", lastEl and lastEl["y"] + lastEl["height"] <= navt + 0.5, f"{lastEl} nav@{navt}")
                    page.evaluate("window.scrollTo(0, 0)")
34:.page-head { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; }
86:.parent-main .narrow { max-width: 720px; margin-inline: 0; }
93:.main { min-width: 0; overflow-y: auto; border-radius: 24px; background: rgba(255, 255, 255, .82); border: 1px solid #fff; padding: 20px; }
105:.banners:not(:empty) { margin-bottom: 14px; }
108:main:focus { outline: none; }
130:.parent-nav { position: fixed; inset: auto 0 0 0; z-index: 30; display: flex; justify-content: space-around; gap: 2px; padding: 6px 6px calc(6px + env(safe-area-inset-bottom)); background: #fff; border-top: 1px solid var(--line); }
134:.parent-main { padding: 14px 14px calc(84px + env(safe-area-inset-bottom)); width: 100%; min-width: 0; margin-inline: auto; max-width: 1100px; }
135:.parent-top { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 12px; }
142:@media (min-width: 640px) { .parent-main { padding-inline: 24px; } }
148:  .parent-main { padding: 20px 28px 32px; margin-inline: 0; }
193:.parent .page-head { margin-bottom: 4px; }
206:.parent-main { order: 1; flex: 1 1 auto; }
108:            {todayTask && <Link className="btn block" href={`/viec-hom-nay/${todayTask.id}`} aria-label="Mở việc ba mẹ giao">Mở việc</Link>}
114:              <Link className={css.today} href={`/viec-hom-nay/${todayTask.id}`} aria-label="Mở việc ba mẹ giao" data-testid="cap-today">
138:                aria-label={capTasks.length ? "Chỉ tập thử" : "Tập thử"} onClick={start} />
160:                <button type="button" aria-pressed={s.done} aria-label={`${s.label}${s.done ? ", đã xong" : ""}`} onClick={() => toggle(s.id)}
172:              ? <IllustratedAction illustration="bulb" label={hintOpen === current.id ? "Ẩn" : "Gợi ý"} aria-label={hintOpen === current.id ? "Ẩn gợi ý" : "Gợi ý thêm"} aria-expanded={hintOpen === current.id} onClick={() => toggleHint(current.id)} />
175:              aria-label="Tìm người lớn" onClick={findAdult} />
176:            <IllustratedAction illustration="stop" label="Dừng" aria-label="Dừng hướng dẫn" onClick={() => finish("ended")} />
1611:| Soạn cặp | 20 / 35 | 844 / 844 | ✅ | ✅ | Đạt | 8,0 |
1750:| Tiến bộ | 35 / 55 | 857 / 950 | ✅ | ✅ | Đạt | 8,5 |
1752:| Gia đình | 35+6 / 45 | 844 / 900 | ✅ | ✅ | Đạt | 8,0 |
1773:| Soạn cặp | 20 / 35 | 844 / 844 | ✅ | ✅ | Đạt | 8,0 |
5:## Đã xác nhận theo hồ sơ ban đầu
10:| D02 | Nhóm tuổi mục tiêu đầu tiên 8–12 | Ghi nhận xác nhận ngày 17/12/2026; cohort thử có thể thu hẹp |
11:| D03 | Web dùng tốt trên điện thoại | Ghi nhận xác nhận ngày 17/12/2026 |

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "[Console]::OutputEncoding = [Text.Encoding]::UTF8; Get-Content -Encoding utf8 web/app/phu-huynh/page.tsx | Select-Object -Skip 210 -First 11; Get-Content -Encoding utf8 web/components/visual/ActivityChart.tsx | Select-Object -Skip 27 -First 32; Get-Content -Encoding utf8 'web/app/(child)/hoi-bai/page.tsx' | Select-Object -Skip 332 -First 16; rg -n '200|count_words|_wordcount' web/e2e -g 'child_words*' -g 'progress_ux*' -g 'ux_it_chu_giao_viec*' | Select-Object -First 10" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 exited 1 in 91ms:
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
  return (
    <figure className={s.chartBox}>
      <p className="sr-only">{`${chart.range} ngày gần nhất: ${chart.total} lượt luyện trong ${active} ngày, ${sum.i} tự làm, ${sum.u} có gợi ý.`}</p>
      <div className={s.plot}>
        <div className={s.yaxis} aria-hidden="true">
          {ticks.map((t) => <span key={t} className={s.yTick} style={{ bottom: `${(t / ymax) * 100}%` }}>{t}</span>)}
        </div>
        <div className={s.scroll} ref={scroller}>
          <div className={s.cols} role="group" aria-label="Số lượt luyện theo ngày" style={{ ["--minw" as string]: `${chart.days.length * 44}px` }}>
            {ticks.map((t) => <span key={t} className={`${s.gridLine} ${t === 0 ? s.gridLine0 : ""}`} style={{ ["--p" as string]: (t / ymax) * 100 }} aria-hidden="true" />)}
            {chart.days.map((d, i) => (
              <button key={d.day} type="button" disabled={d.total === 0}
                className={`${s.col} ${selectedDay === d.day ? s.colSel : ""} ${d.isToday ? s.today : ""}`}
                aria-pressed={selectedDay === d.day}
                aria-label={`${weekdayShort(d.day)} ${dateShort(d.day)}: ${d.total} lượt, ${d.independent} tự làm, ${d.supported} có gợi ý${d.unknown ? `, ${d.unknown} chưa rõ` : ""}`}
                onClick={() => onSelectDay(d.day)}
                style={d.total === 0 ? { cursor: "default" } : undefined}>
                <span className={s.barArea}>
                  {d.total > 0 && (
                    <span className={s.stack} style={{ height: `${(d.total / ymax) * 100}%` }}>
                      {d.independent > 0 && <span className={s.seg_indep} style={{ flex: `${d.independent} 0 0` }} />}
                      {d.supported > 0 && <span className={s.seg_sup} style={{ flex: `${d.supported} 0 0` }} />}
                      {d.unknown > 0 && <span className={s.seg_unk} style={{ flex: `${d.unknown} 0 0` }} />}
                    </span>
                  )}
                </span>
                <span className={s.xl} aria-hidden="true">{xLabel(d.day, i, chart.days.length, chart.range)}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
  // không bị mất vị trí. Khung focus chỉ hiện với bàn phím (:focus-visible), không vẽ khung bao cả màn khi chạm/bấm chuột. Ô nhập đang giữ focus thì để yên.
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
  const pointerLast = useRef(false);
  useEffect(() => {
    const down = () => { pointerLast.current = true; };
web/e2e\ux_it_chu_giao_viec.e2e.py:12:from _wordcount import count_words  # bộ đếm chữ chuẩn dùng chung (docs/23, bảng kiểm)
web/e2e\ux_it_chu_giao_viec.e2e.py:66:            assert api(ctx, "PATCH", f"/api/consent/{kids[n]}", {"purpose": p, "status": "granted", "policy_version": "p0.1"})[0] == 200
web/e2e\ux_it_chu_giao_viec.e2e.py:82:        assert st == 200, (a, st, out)
web/e2e\ux_it_chu_giao_viec.e2e.py:88:    assert st == 200, (action, st, out)
web/e2e\ux_it_chu_giao_viec.e2e.py:107:    return count_words(page)["ui_words"]
web/e2e\ux_it_chu_giao_viec.e2e.py:129:    if os.environ.get("DEBUG_WORDS"): print("  TEXT:", count_words(page)["text"], flush=True)
web/e2e\ux_it_chu_giao_viec.e2e.py:146:            assert st in (200, 201), st
web/e2e\ux_it_chu_giao_viec.e2e.py:172:                    prev.click(); page.wait_for_timeout(200)
web/e2e\ux_it_chu_giao_viec.e2e.py:189:            page.get_by_role("button", name="Thêm bước").click(); page.wait_for_timeout(200)
web/e2e\ux_it_chu_giao_viec.e2e.py:216:            page.get_by_role("button", name="Gửi lời nhắn").click(); page.wait_for_timeout(1200)

codex
# Đánh giá UX/UI vòng 22 — 8,2/10

**Chấp nhận được. Tôi đồng ý chuyển sang giai đoạn cho ba mẹ và bé tự thao tác trong buổi thử nghiệm có người quan sát.**

Giao diện đã đủ tốt để ngừng thiết kế lại toàn bộ 10 màn. Tuy nhiên, chưa đủ bằng chứng để khẳng định trẻ 8–12 tuổi có thể tự sử dụng hoàn toàn không cần hướng dẫn.

Tôi đã đối chiếu 10 ảnh mới, báo cáo vòng 18–21, `docs/23-chia-task.md`, mã giao diện, logic máy chủ và các bài kiểm thử liên quan. Đây là đánh giá chỉ đọc. Tôi ghi nhận kết quả **369/369 do bạn cung cấp**, không chạy lại build và E2E trong lượt này.

---

## 1. Chấm lại 10 màn hình

Quy ước: chữ giao diện + chữ dữ liệu người dùng / ngưỡng chữ giao diện. Chiều cao tính bằng px ở 390 × 844. Số đo lấy theo tài liệu cập nhật gần nhất, không phải phép đo mới trong lượt này.

### Phía ba mẹ

| Màn | Chữ/ngưỡng | Cao/ngưỡng | CTA | Trực quan | Kết quả | Điểm |
|---|---:|---:|---|---|---|---:|
| Hôm nay | 42+26/65 | 951/1.000 | Rõ | Tốt | 🟡 Một phần | 8,0 |
| Tiến bộ | 35*/55 | 857/950 | Khá | Rất tốt | ✅ Đạt | 8,6 |
| Giao việc | 31+18/45 | 844/900 | Rõ | Tốt | ✅ Đạt | 8,3 |
| Gia đình | 35+6/45 | 844/900 | Rõ | Tốt | ✅ Đạt | 8,3 |
| Giao máy | 23+3/32 | 844/844 | Rất rõ | Rất tốt | ✅ Đạt | 8,8 |

**Trung bình ba mẹ: 8,4/10.**

### Phía bé

| Màn | Chữ/ngưỡng | Cao/ngưỡng | CTA | Trực quan | Kết quả | Điểm |
|---|---:|---:|---|---|---|---:|
| Nhà | 31+8/40 | 844/844 | Rõ | Tốt | ✅ Đạt | 8,0 |
| Hỏi bài | 16/24 | 844/844 | Rất rõ | Rất tốt | 🟡 Một phần | 8,2 |
| Việc hôm nay | 41+17/50 | 844/1.050 | Rõ | Khá | 🟡 Một phần | 7,7 |
| Của tớ | 30/32 | 844/844 | Khá | Tốt | ✅ Đạt | 8,0 |
| Soạn cặp | 20/35 | 844/844 | Rõ | Tốt | ✅ Đạt | 8,5 |

**Trung bình phía bé: 8,1/10.**

\* Số 35 của Tiến bộ vẫn được giữ từ bảng cũ. Ảnh hiện tại có thêm nhiều nhãn và số nhìn thấy cần được đếm lại theo `_wordcount.py` mới. Tôi chưa thấy dấu hiệu vượt ngưỡng 55 từ.

### Lỗi còn nhìn thấy trực tiếp trong ảnh

| Màn | Nhận xét nghiêm |
|---|---|
| Hôm nay | Dòng hoạt động cuối bị thanh điều hướng phủ trong ảnh full-page. `Còn lại 2` tách khỏi ba ô thống kê khiến việc tổng hợp số liệu hơi chậm. |
| Tiến bộ | `15 Ghi nhận` còn trừu tượng. Thiếu dấu hiệu cho biết có thể chạm vào cột để xem chi tiết. |
| Giao việc | Tên bé xuất hiện hai lần. Mẫu gần đây `Soạn cặp đi` bị rút gọn hơi cụt nghĩa. |
| Gia đình | Bố cục sạch, ba quyền dễ nhận biết. `Hướng dẫn` chưa diễn đạt rõ phạm vi quyền nếu không mở thông tin. |
| Giao máy | Màn tốt nhất phía ba mẹ. Hai lựa chọn rõ, trạng thái chưa chọn hợp lý. |
| Nhà | Tên demo khiến lời chào xuống hai dòng. Biểu tượng bàn tay nhỏ cạnh tiến độ chưa đủ rõ nghĩa với trẻ mới dùng. |
| Hỏi bài | Vẫn có khung xanh quanh tiêu đề trong ảnh. Cần phân biệt focus bàn phím và focus phát sinh khi mở bằng cảm ứng. |
| Việc hôm nay | Thẻ chính vẫn hiện `2/3`, thiếu chữ `bước`. Bốn nhóm cuối có nhiều con số cạnh nhau, đặc biệt `1/5`, `2`, `23`, `3`. |
| Của tớ | Đường mầm đẹp, nhẹ nhàng. `Xem lại` chưa cho bé biết sẽ xem lại bài nào. Khoảng trắng phía dưới khá lớn nhưng chấp nhận được. |
| Soạn cặp | Phân biệt việc thật và tập thử tốt. Nút `Mở việc` có thể cụ thể hơn thành `Soạn cặp`. |

**Lưu ý:** Tôi không trừ điểm chỉ vì màn hình còn khoảng trắng. Với trẻ nhỏ, khoảng trắng giúp tập trung vào hành động chính.

---

## 2. Đối chiếu toàn bộ SỬA TIẾP vòng 18

| Mục | Kết quả | Đánh giá |
|---|---|---|
| P0.1 – Không lộ đáp án | ✅ Đạt* | API mode chấm phía máy chủ, import bộ chấm demo có điều kiện, kiểm bundle đã hỗ trợ `LAC_DIST_DIR`. |
| P1.1 – Giao việc | ✅ Đạt | Tiêu đề và CTA thống nhất, xem trước gấp, bố cục gọn, mẫu mặc định giao được nhanh. |
| P1.2 – Nhà bé | ✅ Đạt | Một CTA chính, công cụ phụ nhẹ, lời chào không cắt tên, Tìm người lớn có màn riêng. |
| P1.3 – Việc bé | 🟡 Một phần | Đã có khiên và nhãn xác nhận, nhưng thẻ chính vẫn thiếu chữ `bước` nhìn thấy. |
| P1.4 – Hôm nay | 🟡 Một phần | Đạt ngân sách, có Xem thêm và hoạt động cụ thể. Kiểm phần tử cuối vẫn có vấn đề về selector. |
| P1.5 – Biểu đồ | ✅ Đạt | Vùng cột 44px, cuộn ngang, nhãn 14px, hai ô phép tính phủ đều chiều rộng. |
| P1.6 – Focus Hỏi bài | 🟡 Một phần | Đã chuyển focus về H1, có phân biệt pointer. Ảnh vẫn còn viền xanh, chưa chứng minh sạch khi mở bằng cảm ứng. |
| P1.7 – Của tớ | ✅ Đạt | Gọn trong một màn, đủ liên kết, dữ liệu phép tính cùng phạm vi bảy ngày. |
| P1.8 – Đo và E2E | 🟡 Một phần | Có bộ đếm chung và kiểm chữ 200%, nhưng bài kiểm mới chỉ bao phủ phía bé. |
| P2.1 – Gia đình/Giao máy | ✅ Đạt | Hàng quyền tách rõ, vùng chạm hợp lý, lựa chọn thiết bị đơn giản. |
| P2.2 – Soạn cặp | ✅ Đạt | Nhãn Chỉ tập thử rõ, checklist năm ô đã được ghi nhận trong đặc tả, tách việc thật. |

**Tổng cộng: 7 đạt, 4 một phần, 0 chưa xử lý.**

\* P0.1 được chấp nhận dựa trên mã đã kiểm và kết quả production bạn cung cấp. Tôi chưa xác minh độc lập artifact production của vòng 22.

---

## 3. Lỗi UX luồng và accessibility còn lại

### 🟠 3.1. Bé hết cần giúp nhưng hệ thống ghi đã được giúp

Đây là lỗi nghiệp vụ UX đáng sửa nhất còn lại.

Trong [chi tiết việc của bé](../../web/app/%28child%29/viec-hom-nay/%5Bid%5D/page.tsx#L72), bé bấm **Hết cần giúp** để gửi `resolve_help`.

Nhưng các nơi sau diễn đạt thành **Đã được giúp**:

- [web/lib/tasks.ts:24](../../web/lib/tasks.ts#L24)
- [web/server/summary/service.ts:31](../../web/server/summary/service.ts#L31)
- [web/app/phu-huynh/page.tsx:55](../../web/app/phu-huynh/page.tsx#L55)

Bé có thể tự tìm ra cách làm rồi gỡ yêu cầu. Ba mẹ sẽ hiểu nhầm rằng đã có người giúp con.

**Nên đổi thành `Con không còn cần giúp`.**

### 🟠 3.2. Kiểm chữ 200% chưa đầy đủ hai vai

[web/e2e/text200.e2e.py](../../web/e2e/text200.e2e.py) kiểm sáu màn phía bé ở 360 và 390px, bao gồm cả Tìm người lớn.

Bài kiểm này có giá trị vì kiểm chữ bị cắt, vùng chạm, chồng lấn và khả năng tiếp cận điều khiển.

Tuy nhiên:

- Chưa có năm màn ba mẹ trong danh sách chạy.
- `ux_it_chu_a.e2e.py` có kiểm 200% phía ba mẹ nhưng chủ yếu kiểm tràn ngang.
- Chưa chứng minh các bước sâu như nhập đề, làm bài, nhập PIN và xác nhận việc ở chữ 200%.

Chưa thể kết luận toàn ứng dụng đạt accessibility ở mức phóng chữ 200%.

### 🟡 3.3. Bài kiểm cuối trang Hôm nay có thể kiểm nhầm phần tử

[web/e2e/ux_it_chu_a.e2e.py:188](../../web/e2e/ux_it_chu_a.e2e.py#L188) dùng selector:

```python
main button.activity, main p[class*=practice]
```

Trong khi nút hoạt động dùng CSS Module `className={a.activity}`.

Selector `.activity` có thể không khớp tên class sau build, khiến test chỉ kiểm dòng Luyện tập đứng trước nút hoạt động.

Do đó, ảnh bị che chưa chứng minh người dùng không thể cuộn tới cuối, nhưng test hiện tại cũng chưa đủ chắc để loại trừ lỗi.

### 🟡 3.4. Thẻ Việc chính thiếu đơn vị

[StepDots.tsx](../../web/components/visual/StepDots.tsx) vẫn render:

```tsx
{Math.min(completed, total)}/{total}
```

Nhãn cho trình đọc màn hình có chữ `bước`, nhưng trẻ nhìn màn hình chỉ thấy `2/3`. Ảnh vòng 22 xác nhận điều này.

### 🟡 3.5. Focus Hỏi bài

Mã [hoi-bai/page.tsx:335](../../web/app/%28child%29/hoi-bai/page.tsx#L335) đã xử lý `pointerLast` và chuyển focus có chủ đích.

Đây là cải tiến đúng hướng. Chưa nên xóa toàn bộ outline vì người dùng bàn phím cần nó. Cần kiểm riêng thao tác mở từ Nhà bằng cảm ứng.

---

## 4. Kiểm tra bất biến

| Bất biến | Kết quả | Căn cứ |
|---|---|---|
| Không lộ đáp án trong API mode trước khi giải | ✅ Đạt theo bằng chứng hiện có | `useLesson.ts`, `lesson-core.ts`, kiểm bundle production và gợi ý mức 1–3. |
| Bé tự báo ≠ ba mẹ xác nhận | ✅ Đạt | `server/tasks/service.ts` giới hạn hành động theo vai trò. Bé không có quyền `parent_confirm`. |
| Hai tài khoản độc lập | ✅ Đạt ở mức kiến trúc và mã đã rà | Có tài khoản, PIN và phiên riêng cho bé. Giao máy dùng chung là luồng riêng. |
| Không điểm tổng, không xếp hạng | ✅ Đạt | Tiến bộ hiển thị lượt luyện, ngày học và phép tính. Của tớ dùng mầm cây, không so sánh trẻ. |

Tôi chưa thấy lỗi phá vỡ bốn bất biến này trong phạm vi rà soát. Kết quả không thay thế kiểm toán bảo mật hoặc kiểm thử cách ly tài khoản đầy đủ.

---

## 5. `docs/23-chia-task.md` khớp thực tế chưa?

**Khoảng 90%.** Tài liệu đủ tốt để tiếp tục triển khai và tổ chức thử nghiệm.

| Nội dung | Đánh giá |
|---|---|
| Ngân sách chữ và chiều cao 10 màn | ✅ Có, rõ ràng |
| Tách chữ giao diện và dữ liệu người dùng | ✅ Đúng hướng |
| Hôm nay 951px, Giao việc 844px | ✅ Khớp số liệu cập nhật |
| Tìm người lớn có màn riêng | ✅ Khớp |
| Tập thử năm ô | ✅ Khớp |
| Lời chào xuống dòng | ✅ Khớp |
| Việc chính hiện `2/3 bước` | ❌ Chưa khớp ảnh và mã |
| Phạm vi kiểm chữ 200% | 🟡 Cần ghi rõ các màn thực sự đã kiểm |
| Bảng đo sau vòng 22 | 🟡 Còn trộn số đo nhiều vòng |
| Quan sát người dùng B01e | ✅ Ghi trung thực là chưa thực hiện |

Điểm cần sửa rõ nhất nằm ở [docs/23-chia-task.md:1136](../../docs/23-chia-task.md#L1136), nơi đã ghi màn Việc có `2/3 bước` dù giao diện thẻ chính chưa hiển thị đầy đủ.

---

## 6. Kết luận và quyết định nghiệm thu

| Tiêu chí | Điểm |
|---|---:|
| Thẩm mỹ và tính nhất quán | 8,5 |
| Phân cấp thông tin | 8,4 |
| Khả năng tự thao tác của ba mẹ, dựa trên giao diện | 8,5 |
| Khả năng tự thao tác của bé, dựa trên giao diện | 7,9 |
| Accessibility và kiểm thử giao diện | 7,7 |
| Minh bạch trạng thái, nghiệp vụ | 8,2 |
| **Tổng thể** | **8,2/10** |

### Đã đủ để ba mẹ và bé tự dùng chưa?

| Mục đích | Quyết định |
|---|---|
| Demo nội bộ, thuyết trình đồ án | ✅ Sẵn sàng |
| Ba mẹ tự thao tác bằng dữ liệu demo | ✅ Chấp nhận |
| Bé tự thao tác trong buổi thử có người quan sát | ✅ Chấp nhận |
| Khẳng định trẻ 8–12 tuổi tự dùng hoàn toàn | 🟡 Chưa đủ bằng chứng |
| Đưa cho gia đình sử dụng thực tế lâu dài | ❌ Chưa nghiệm thu |

### SỬA TIẾP — Chỉ còn 4 nhóm việc

| Ưu tiên | File | Thay đổi và nghiệm thu |
|---|---|---|
| **P1.1** | `lib/tasks.ts`, `server/summary/service.ts`, `phu-huynh/page.tsx` | Đổi `Đã được giúp` thành `Không còn cần giúp` khi bé tự gỡ yêu cầu. Nhật ký phản ánh đúng hành động. |
| **P1.2** | `StepDots.tsx`, `viec-hom-nay/page.tsx` | Hiện `2/3 bước` trên thẻ chính. Bé phân biệt được số việc và số bước. |
| **P1.3** | `text200.e2e.py`, `ux_it_chu_a.e2e.py`, `hoi-bai/page.tsx`, `docs/23-chia-task.md` | Bổ sung kiểm năm màn ba mẹ, sửa selector hoạt động cuối, kiểm focus cảm ứng, cập nhật bảng đo đủ 10 màn. |
| **P1.4** | `docs/23-chia-task.md`, B01e | Quan sát ba mẹ và hai nhóm tuổi 8–9, 10–12 với sự đồng ý phù hợp. Ghi thời gian, số lần nhắc và thao tác nhầm. |

### Tiêu chí để kết thúc đánh giá UX

Tôi đề xuất cho người dùng tự thực hiện năm tình huống, người quan sát không chỉ nút trước.

1. Ba mẹ giao một việc mẫu trong tối đa hai lần chạm sau khi vào Giao việc.
2. Bé tìm được cách hỏi bài trong tối đa năm giây.
3. Bé tự tìm việc, hoàn thành các bước và báo ba mẹ.
4. Bé phân biệt được việc đã báo và việc đã được ba mẹ xác nhận.
5. Ba mẹ tìm được yêu cầu giúp, phản hồi và xác nhận việc.

**Chốt vòng 22: 8,2/10 — chấp nhận giao diện để chuyển sang thử nghiệm người dùng.**

Không cần thêm một vòng đại tu UI. Bốn nhóm việc trên có thể xử lý trong một đợt nhỏ. Bằng chứng có giá trị nhất cho vòng tiếp theo là quan sát ba mẹ và bé thực sự sử dụng sản phẩm.

**Không sửa file, không thay đổi trạng thái harness.**
tokens used
49,079
# Đánh giá UX/UI vòng 22 — 8,2/10

**Chấp nhận được. Tôi đồng ý chuyển sang giai đoạn cho ba mẹ và bé tự thao tác trong buổi thử nghiệm có người quan sát.**

Giao diện đã đủ tốt để ngừng thiết kế lại toàn bộ 10 màn. Tuy nhiên, chưa đủ bằng chứng để khẳng định trẻ 8–12 tuổi có thể tự sử dụng hoàn toàn không cần hướng dẫn.

Tôi đã đối chiếu 10 ảnh mới, báo cáo vòng 18–21, `docs/23-chia-task.md`, mã giao diện, logic máy chủ và các bài kiểm thử liên quan. Đây là đánh giá chỉ đọc. Tôi ghi nhận kết quả **369/369 do bạn cung cấp**, không chạy lại build và E2E trong lượt này.

---

## 1. Chấm lại 10 màn hình

Quy ước: chữ giao diện + chữ dữ liệu người dùng / ngưỡng chữ giao diện. Chiều cao tính bằng px ở 390 × 844. Số đo lấy theo tài liệu cập nhật gần nhất, không phải phép đo mới trong lượt này.

### Phía ba mẹ

| Màn | Chữ/ngưỡng | Cao/ngưỡng | CTA | Trực quan | Kết quả | Điểm |
|---|---:|---:|---|---|---|---:|
| Hôm nay | 42+26/65 | 951/1.000 | Rõ | Tốt | 🟡 Một phần | 8,0 |
| Tiến bộ | 35*/55 | 857/950 | Khá | Rất tốt | ✅ Đạt | 8,6 |
| Giao việc | 31+18/45 | 844/900 | Rõ | Tốt | ✅ Đạt | 8,3 |
| Gia đình | 35+6/45 | 844/900 | Rõ | Tốt | ✅ Đạt | 8,3 |
| Giao máy | 23+3/32 | 844/844 | Rất rõ | Rất tốt | ✅ Đạt | 8,8 |

**Trung bình ba mẹ: 8,4/10.**

### Phía bé

| Màn | Chữ/ngưỡng | Cao/ngưỡng | CTA | Trực quan | Kết quả | Điểm |
|---|---:|---:|---|---|---|---:|
| Nhà | 31+8/40 | 844/844 | Rõ | Tốt | ✅ Đạt | 8,0 |
| Hỏi bài | 16/24 | 844/844 | Rất rõ | Rất tốt | 🟡 Một phần | 8,2 |
| Việc hôm nay | 41+17/50 | 844/1.050 | Rõ | Khá | 🟡 Một phần | 7,7 |
| Của tớ | 30/32 | 844/844 | Khá | Tốt | ✅ Đạt | 8,0 |
| Soạn cặp | 20/35 | 844/844 | Rõ | Tốt | ✅ Đạt | 8,5 |

**Trung bình phía bé: 8,1/10.**

\* Số 35 của Tiến bộ vẫn được giữ từ bảng cũ. Ảnh hiện tại có thêm nhiều nhãn và số nhìn thấy cần được đếm lại theo `_wordcount.py` mới. Tôi chưa thấy dấu hiệu vượt ngưỡng 55 từ.

### Lỗi còn nhìn thấy trực tiếp trong ảnh

| Màn | Nhận xét nghiêm |
|---|---|
| Hôm nay | Dòng hoạt động cuối bị thanh điều hướng phủ trong ảnh full-page. `Còn lại 2` tách khỏi ba ô thống kê khiến việc tổng hợp số liệu hơi chậm. |
| Tiến bộ | `15 Ghi nhận` còn trừu tượng. Thiếu dấu hiệu cho biết có thể chạm vào cột để xem chi tiết. |
| Giao việc | Tên bé xuất hiện hai lần. Mẫu gần đây `Soạn cặp đi` bị rút gọn hơi cụt nghĩa. |
| Gia đình | Bố cục sạch, ba quyền dễ nhận biết. `Hướng dẫn` chưa diễn đạt rõ phạm vi quyền nếu không mở thông tin. |
| Giao máy | Màn tốt nhất phía ba mẹ. Hai lựa chọn rõ, trạng thái chưa chọn hợp lý. |
| Nhà | Tên demo khiến lời chào xuống hai dòng. Biểu tượng bàn tay nhỏ cạnh tiến độ chưa đủ rõ nghĩa với trẻ mới dùng. |
| Hỏi bài | Vẫn có khung xanh quanh tiêu đề trong ảnh. Cần phân biệt focus bàn phím và focus phát sinh khi mở bằng cảm ứng. |
| Việc hôm nay | Thẻ chính vẫn hiện `2/3`, thiếu chữ `bước`. Bốn nhóm cuối có nhiều con số cạnh nhau, đặc biệt `1/5`, `2`, `23`, `3`. |
| Của tớ | Đường mầm đẹp, nhẹ nhàng. `Xem lại` chưa cho bé biết sẽ xem lại bài nào. Khoảng trắng phía dưới khá lớn nhưng chấp nhận được. |
| Soạn cặp | Phân biệt việc thật và tập thử tốt. Nút `Mở việc` có thể cụ thể hơn thành `Soạn cặp`. |

**Lưu ý:** Tôi không trừ điểm chỉ vì màn hình còn khoảng trắng. Với trẻ nhỏ, khoảng trắng giúp tập trung vào hành động chính.

---

## 2. Đối chiếu toàn bộ SỬA TIẾP vòng 18

| Mục | Kết quả | Đánh giá |
|---|---|---|
| P0.1 – Không lộ đáp án | ✅ Đạt* | API mode chấm phía máy chủ, import bộ chấm demo có điều kiện, kiểm bundle đã hỗ trợ `LAC_DIST_DIR`. |
| P1.1 – Giao việc | ✅ Đạt | Tiêu đề và CTA thống nhất, xem trước gấp, bố cục gọn, mẫu mặc định giao được nhanh. |
| P1.2 – Nhà bé | ✅ Đạt | Một CTA chính, công cụ phụ nhẹ, lời chào không cắt tên, Tìm người lớn có màn riêng. |
| P1.3 – Việc bé | 🟡 Một phần | Đã có khiên và nhãn xác nhận, nhưng thẻ chính vẫn thiếu chữ `bước` nhìn thấy. |
| P1.4 – Hôm nay | 🟡 Một phần | Đạt ngân sách, có Xem thêm và hoạt động cụ thể. Kiểm phần tử cuối vẫn có vấn đề về selector. |
| P1.5 – Biểu đồ | ✅ Đạt | Vùng cột 44px, cuộn ngang, nhãn 14px, hai ô phép tính phủ đều chiều rộng. |
| P1.6 – Focus Hỏi bài | 🟡 Một phần | Đã chuyển focus về H1, có phân biệt pointer. Ảnh vẫn còn viền xanh, chưa chứng minh sạch khi mở bằng cảm ứng. |
| P1.7 – Của tớ | ✅ Đạt | Gọn trong một màn, đủ liên kết, dữ liệu phép tính cùng phạm vi bảy ngày. |
| P1.8 – Đo và E2E | 🟡 Một phần | Có bộ đếm chung và kiểm chữ 200%, nhưng bài kiểm mới chỉ bao phủ phía bé. |
| P2.1 – Gia đình/Giao máy | ✅ Đạt | Hàng quyền tách rõ, vùng chạm hợp lý, lựa chọn thiết bị đơn giản. |
| P2.2 – Soạn cặp | ✅ Đạt | Nhãn Chỉ tập thử rõ, checklist năm ô đã được ghi nhận trong đặc tả, tách việc thật. |

**Tổng cộng: 7 đạt, 4 một phần, 0 chưa xử lý.**

\* P0.1 được chấp nhận dựa trên mã đã kiểm và kết quả production bạn cung cấp. Tôi chưa xác minh độc lập artifact production của vòng 22.

---

## 3. Lỗi UX luồng và accessibility còn lại

### 🟠 3.1. Bé hết cần giúp nhưng hệ thống ghi đã được giúp

Đây là lỗi nghiệp vụ UX đáng sửa nhất còn lại.

Trong [chi tiết việc của bé](../../web/app/%28child%29/viec-hom-nay/%5Bid%5D/page.tsx#L72), bé bấm **Hết cần giúp** để gửi `resolve_help`.

Nhưng các nơi sau diễn đạt thành **Đã được giúp**:

- [web/lib/tasks.ts:24](../../web/lib/tasks.ts#L24)
- [web/server/summary/service.ts:31](../../web/server/summary/service.ts#L31)
- [web/app/phu-huynh/page.tsx:55](../../web/app/phu-huynh/page.tsx#L55)

Bé có thể tự tìm ra cách làm rồi gỡ yêu cầu. Ba mẹ sẽ hiểu nhầm rằng đã có người giúp con.

**Nên đổi thành `Con không còn cần giúp`.**

### 🟠 3.2. Kiểm chữ 200% chưa đầy đủ hai vai

[web/e2e/text200.e2e.py](../../web/e2e/text200.e2e.py) kiểm sáu màn phía bé ở 360 và 390px, bao gồm cả Tìm người lớn.

Bài kiểm này có giá trị vì kiểm chữ bị cắt, vùng chạm, chồng lấn và khả năng tiếp cận điều khiển.

Tuy nhiên:

- Chưa có năm màn ba mẹ trong danh sách chạy.
- `ux_it_chu_a.e2e.py` có kiểm 200% phía ba mẹ nhưng chủ yếu kiểm tràn ngang.
- Chưa chứng minh các bước sâu như nhập đề, làm bài, nhập PIN và xác nhận việc ở chữ 200%.

Chưa thể kết luận toàn ứng dụng đạt accessibility ở mức phóng chữ 200%.

### 🟡 3.3. Bài kiểm cuối trang Hôm nay có thể kiểm nhầm phần tử

[web/e2e/ux_it_chu_a.e2e.py:188](../../web/e2e/ux_it_chu_a.e2e.py#L188) dùng selector:

```python
main button.activity, main p[class*=practice]
```

Trong khi nút hoạt động dùng CSS Module `className={a.activity}`.

Selector `.activity` có thể không khớp tên class sau build, khiến test chỉ kiểm dòng Luyện tập đứng trước nút hoạt động.

Do đó, ảnh bị che chưa chứng minh người dùng không thể cuộn tới cuối, nhưng test hiện tại cũng chưa đủ chắc để loại trừ lỗi.

### 🟡 3.4. Thẻ Việc chính thiếu đơn vị

[StepDots.tsx](../../web/components/visual/StepDots.tsx) vẫn render:

```tsx
{Math.min(completed, total)}/{total}
```

Nhãn cho trình đọc màn hình có chữ `bước`, nhưng trẻ nhìn màn hình chỉ thấy `2/3`. Ảnh vòng 22 xác nhận điều này.

### 🟡 3.5. Focus Hỏi bài

Mã [hoi-bai/page.tsx:335](../../web/app/%28child%29/hoi-bai/page.tsx#L335) đã xử lý `pointerLast` và chuyển focus có chủ đích.

Đây là cải tiến đúng hướng. Chưa nên xóa toàn bộ outline vì người dùng bàn phím cần nó. Cần kiểm riêng thao tác mở từ Nhà bằng cảm ứng.

---

## 4. Kiểm tra bất biến

| Bất biến | Kết quả | Căn cứ |
|---|---|---|
| Không lộ đáp án trong API mode trước khi giải | ✅ Đạt theo bằng chứng hiện có | `useLesson.ts`, `lesson-core.ts`, kiểm bundle production và gợi ý mức 1–3. |
| Bé tự báo ≠ ba mẹ xác nhận | ✅ Đạt | `server/tasks/service.ts` giới hạn hành động theo vai trò. Bé không có quyền `parent_confirm`. |
| Hai tài khoản độc lập | ✅ Đạt ở mức kiến trúc và mã đã rà | Có tài khoản, PIN và phiên riêng cho bé. Giao máy dùng chung là luồng riêng. |
| Không điểm tổng, không xếp hạng | ✅ Đạt | Tiến bộ hiển thị lượt luyện, ngày học và phép tính. Của tớ dùng mầm cây, không so sánh trẻ. |

Tôi chưa thấy lỗi phá vỡ bốn bất biến này trong phạm vi rà soát. Kết quả không thay thế kiểm toán bảo mật hoặc kiểm thử cách ly tài khoản đầy đủ.

---

## 5. `docs/23-chia-task.md` khớp thực tế chưa?

**Khoảng 90%.** Tài liệu đủ tốt để tiếp tục triển khai và tổ chức thử nghiệm.

| Nội dung | Đánh giá |
|---|---|
| Ngân sách chữ và chiều cao 10 màn | ✅ Có, rõ ràng |
| Tách chữ giao diện và dữ liệu người dùng | ✅ Đúng hướng |
| Hôm nay 951px, Giao việc 844px | ✅ Khớp số liệu cập nhật |
| Tìm người lớn có màn riêng | ✅ Khớp |
| Tập thử năm ô | ✅ Khớp |
| Lời chào xuống dòng | ✅ Khớp |
| Việc chính hiện `2/3 bước` | ❌ Chưa khớp ảnh và mã |
| Phạm vi kiểm chữ 200% | 🟡 Cần ghi rõ các màn thực sự đã kiểm |
| Bảng đo sau vòng 22 | 🟡 Còn trộn số đo nhiều vòng |
| Quan sát người dùng B01e | ✅ Ghi trung thực là chưa thực hiện |

Điểm cần sửa rõ nhất nằm ở [docs/23-chia-task.md:1136](../../docs/23-chia-task.md#L1136), nơi đã ghi màn Việc có `2/3 bước` dù giao diện thẻ chính chưa hiển thị đầy đủ.

---

## 6. Kết luận và quyết định nghiệm thu

| Tiêu chí | Điểm |
|---|---:|
| Thẩm mỹ và tính nhất quán | 8,5 |
| Phân cấp thông tin | 8,4 |
| Khả năng tự thao tác của ba mẹ, dựa trên giao diện | 8,5 |
| Khả năng tự thao tác của bé, dựa trên giao diện | 7,9 |
| Accessibility và kiểm thử giao diện | 7,7 |
| Minh bạch trạng thái, nghiệp vụ | 8,2 |
| **Tổng thể** | **8,2/10** |

### Đã đủ để ba mẹ và bé tự dùng chưa?

| Mục đích | Quyết định |
|---|---|
| Demo nội bộ, thuyết trình đồ án | ✅ Sẵn sàng |
| Ba mẹ tự thao tác bằng dữ liệu demo | ✅ Chấp nhận |
| Bé tự thao tác trong buổi thử có người quan sát | ✅ Chấp nhận |
| Khẳng định trẻ 8–12 tuổi tự dùng hoàn toàn | 🟡 Chưa đủ bằng chứng |
| Đưa cho gia đình sử dụng thực tế lâu dài | ❌ Chưa nghiệm thu |

### SỬA TIẾP — Chỉ còn 4 nhóm việc

| Ưu tiên | File | Thay đổi và nghiệm thu |
|---|---|---|
| **P1.1** | `lib/tasks.ts`, `server/summary/service.ts`, `phu-huynh/page.tsx` | Đổi `Đã được giúp` thành `Không còn cần giúp` khi bé tự gỡ yêu cầu. Nhật ký phản ánh đúng hành động. |
| **P1.2** | `StepDots.tsx`, `viec-hom-nay/page.tsx` | Hiện `2/3 bước` trên thẻ chính. Bé phân biệt được số việc và số bước. |
| **P1.3** | `text200.e2e.py`, `ux_it_chu_a.e2e.py`, `hoi-bai/page.tsx`, `docs/23-chia-task.md` | Bổ sung kiểm năm màn ba mẹ, sửa selector hoạt động cuối, kiểm focus cảm ứng, cập nhật bảng đo đủ 10 màn. |
| **P1.4** | `docs/23-chia-task.md`, B01e | Quan sát ba mẹ và hai nhóm tuổi 8–9, 10–12 với sự đồng ý phù hợp. Ghi thời gian, số lần nhắc và thao tác nhầm. |

### Tiêu chí để kết thúc đánh giá UX

Tôi đề xuất cho người dùng tự thực hiện năm tình huống, người quan sát không chỉ nút trước.

1. Ba mẹ giao một việc mẫu trong tối đa hai lần chạm sau khi vào Giao việc.
2. Bé tìm được cách hỏi bài trong tối đa năm giây.
3. Bé tự tìm việc, hoàn thành các bước và báo ba mẹ.
4. Bé phân biệt được việc đã báo và việc đã được ba mẹ xác nhận.
5. Ba mẹ tìm được yêu cầu giúp, phản hồi và xác nhận việc.

**Chốt vòng 22: 8,2/10 — chấp nhận giao diện để chuyển sang thử nghiệm người dùng.**

Không cần thêm một vòng đại tu UI. Bốn nhóm việc trên có thể xử lý trong một đợt nhỏ. Bằng chứng có giá trị nhất cho vòng tiếp theo là quan sát ba mẹ và bé thực sự sử dụng sản phẩm.

**Không sửa file, không thay đổi trạng thái harness.**
