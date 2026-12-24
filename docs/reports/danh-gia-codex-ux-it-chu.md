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
session id: 01a29e72-87d2-79c3-9ebc-d458566edc57
--------
user
VAI TRÒ: bạn là chuyên gia thiết kế UX/UI cho app trẻ em 8–12 tuổi (phía bé) và phụ huynh dùng điện thoại (phía ba mẹ), tiếng Việt. Đây là ĐÁNH GIÁ CHỈ ĐỌC, không sửa file.

BỐI CẢNH: Người dùng nhận xét giao diện vừa làm xong "quá nhiều chữ, thiếu trực quan, trải nghiệm cực kỳ tệ". Mười ảnh chụp màn hình 390×844 (full page, dữ liệu demo giả) được đính kèm: ph-hom-nay, ph-tien-bo, ph-giao-viec, ph-gia-dinh, ph-giao-may (ba mẹ); be-nha, be-hoi-bai, be-viec, be-cua-to, be-chuan-bi-cap (bé). Mã nguồn: web/app/phu-huynh/**, web/app/(child)/**, web/app/vao, web/components/**, web/app/globals.css. Chỉ dẫn thiết kế hiện hành: docs/23-chia-task.md từ dòng ~539 (PH1–PH5, BE01–BE18). Báo cáo: docs/reports/demo-lich-su.md (ghi lỗi trang dài ~5500px, đếm không khớp, danh sách 23 việc trùng tên không ngày).

NHIỆM VỤ: xem từng ảnh, đọc mã màn tương ứng, rồi viết BẢN ĐẶC TẢ SỬA CỤ THỂ để các lập trình viên làm theo mà không phải đoán. Nguyên tắc bắt buộc: (1) người dùng hiểu ngay bằng hình/biểu tượng/màu/số lớn/nút, KHÔNG đọc đoạn văn; (2) mỗi màn tối đa 1 hành động chính, nhãn nút ≤3 từ, tiêu đề ≤6 từ, mô tả ≤1 dòng ≤10 từ hoặc bỏ hẳn; (3) bé 8–12 tuổi: gần như không cần đọc — dùng hình Lạc, biểu tượng đồ vật, thanh tiến độ, tem/ngôi sao, màu trạng thái; (4) ba mẹ: nhìn 3 giây biết "con ổn chưa, cần mình làm gì" bằng 1–3 ô trạng thái có biểu tượng + số, biểu đồ thật thay cho danh sách thẻ, danh sách dài phải gom nhóm/thu gọn/cuộn ngang; (5) không giải thích quy tắc, không câu "Khi bật… Khi tắt…" dài — thay bằng công tắc + biểu tượng, chi tiết ẩn sau một chạm "ⓘ"; (6) vẫn giữ các bất biến: bé tự báo ≠ ba mẹ xác nhận, không điểm tổng/xếp hạng, hồ sơ chỉ khi có đồng ý, không đáp án lộ.

ĐỊNH DẠNG TRẢ LỜI (tiếng Việt, ngắn gọn, đúng cấu trúc, không dông dài):
A. Chẩn đoán: bảng 10 màn × (số từ ước lượng hiện tại, chiều cao trang, vấn đề lớn nhất 1 dòng).
B. Với MỖI màn trong 10 màn: (a) "BỎ" — liệt kê chính xác đoạn chữ/thẻ cần xóa (trích nguyên văn ngắn); (b) "THAY BẰNG" — thành phần trực quan cụ thể (biểu tượng nào, hình nào, bố cục, kích thước, màu theo trạng thái, hành vi chạm); (c) "CHỮ CÒN LẠI" — danh sách nhãn cuối cùng (≤ số từ cho phép); (d) "GỌN CHIỀU DÀI" — mục tiêu chiều cao ≤ 1,5 màn hình và cách thu gọn; (e) tiêu chí nghiệm thu đo được (vd. số từ ≤ N, nút chính trong màn đầu, 0 đoạn văn > 12 từ).
C. Thành phần dùng chung cần tạo (ví dụ: StatusChip, BigNumberTile, StepDots, MascotSpeech 1 câu, EmptyState bằng hình, ProgressBar, ListGroup thu gọn, Toggle có icon) kèm props và nơi đặt trong web/components.
D. Biểu đồ Tiến bộ: thiết kế cụ thể (cột 7 ngày, trục, màu, chú thích ≤3 từ, trạng thái thiếu dữ liệu bằng hình) dùng dữ liệu hiện có từ API; phía bé dạng "đường mầm cây/sao" thay vì danh sách.
E. Các chỗ cần sửa lỗi dữ liệu đã nêu trong docs/reports/demo-lich-su.md (đếm không khớp, "Luyện tập (0)", Nhà bé không ưu tiên việc hôm nay, danh sách trùng tên).
F. Chỉnh docs: nêu chính xác đoạn nào của docs/23-chia-task.md (PH1–PH5, BE01–BE18, bảng kiểm) cần viết lại/giảm chữ, và đề xuất chỉ tiêu "ngân sách chữ" mới (số từ tối đa mỗi màn) để đưa vào bảng kiểm.
G. Thứ tự làm (3 đợt) để chia cho nhiều lập trình viên làm song song không đụng file nhau (liệt kê file mỗi đợt).
Hãy cực kỳ cụ thể và có thể thực thi; tránh lời khuyên chung chung.

codex
Mình sẽ dùng skill `companion-review` để đối chiếu 10 ảnh với mã nguồn, dữ liệu và chỉ dẫn thiết kế. Mình chỉ đọc, không sửa file hay thay đổi trạng thái công việc.
exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command 'python scripts/harness.py context; python scripts/harness.py status; Get-Content .agents/skills/companion-review/SKILL.md | Select-Object -Last 35' in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 526ms:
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
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "python scripts/harness.py context --task B01; Get-Content .harness/prompts/review.md; rg --files web/app web/components | rg 'tsx"'$|tsx |css'"' ; rg -n '"'^#|''^'"\\| (PH|BE)' docs/23-chia-task.md | Select-Object -Last 55; rg -n 'px|lỗi|đếm|23 việc|Luyện tập' docs/reports/demo-lich-su.md" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 446ms:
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
web/app\(child)\viec-hom-nay\guide.module.css
web/app\globals.css
web/app\phu-huynh\parent.module.css
107:### B07 · Vòng lặp gia đình — Chờ nhóm B06, B01
116:### B08 · Gateway, agent, an toàn — Chờ nhóm B02, B05
124:### B09 · Checklist sinh hoạt — Chờ nhóm B07, B08
132:### B10 · Hỏi bài qua chữ và ảnh — Chờ nhóm B08, B05, B01
144:### B11 · Tóm tắt cho phụ huynh — Chờ nhóm B06, B10
152:### B12 · Ngữ cảnh và hồ sơ khai báo — Chờ nhóm B05, B08, B10
160:### B13 · Đồng ý, xóa, lưu giữ — Chờ nhóm B05, B06, B08, B10, B12
167:### B17 · Hồ sơ năng lực Toán — Chờ nhóm B01, B02, B05, B10, B12, B13
184:### B16 · Demo và thí điểm kín — Chờ nhóm B15
192:### T · Thử nghiệm theo 22, chỉ dùng dữ liệu giả
211:## Người B — Trải nghiệm, OCR, sản phẩm và vận hành
213:### B01 · Khám phá và bản mẫu — Chờ nhóm H00
247:### B02 · So sánh nhà cung cấp AI — Chờ nhóm B01
254:### B03 · Chốt phạm vi và kiến trúc — Chờ nhóm B02
269:### B04 · Khung app, CI, staging — Chờ nhóm B03
276:### B05 · Đăng nhập, hồ sơ, phiên trẻ — Chờ nhóm B04
283:### B08 · Gateway, agent, an toàn — Chờ nhóm B02, B05
290:### B09 · Checklist sinh hoạt — Chờ nhóm B07, B08
298:### B10 · Hỏi bài qua chữ và ảnh — Chờ nhóm B08, B05, B01
310:### B11 · Tóm tắt cho phụ huynh — Chờ nhóm B06, B10
318:### B12 · Ngữ cảnh và hồ sơ khai báo — Chờ nhóm B05, B08, B10
325:### B13 · Đồng ý, xóa, lưu giữ — Chờ nhóm B05, B06, B08, B10, B12
332:### B14 · Số liệu và giám sát — Chờ nhóm B06, B08, B10, B11
339:### B17 · Hồ sơ năng lực Toán — Chờ nhóm B01, B02, B05, B10, B12, B13
346:### B15 · Kiểm tổng trước thí điểm — Chờ nhóm B07, B09, B10, B11, B12, B13, B14, B17
357:### B16 · Demo và thí điểm kín — Chờ nhóm B15
368:### T · Thử nghiệm theo 22, chỉ dùng dữ liệu giả
400:### V · Voice tùy chọn sau quyết định phạm vi và quyền
417:## Người C — AI, Toán và đánh giá
419:### B01 · Khám phá và bản mẫu — Chờ nhóm H00
442:### B03 · Chốt phạm vi và kiến trúc — Chờ nhóm B02
453:### B06 · Dịch vụ giao việc — Chờ nhóm B05
460:### B07 · Vòng lặp gia đình — Chờ nhóm B06, B01
469:### B08 · Gateway, agent, an toàn — Chờ nhóm B02, B05
480:### B10 · Hỏi bài qua chữ và ảnh — Chờ nhóm B08, B05, B01
495:### B14 · Số liệu và giám sát — Chờ nhóm B06, B08, B10, B11
502:### B17 · Hồ sơ năng lực Toán — Chờ nhóm B01, B02, B05, B10, B12, B13
517:### B15 · Kiểm tổng trước thí điểm — Chờ nhóm B07, B09, B10, B11, B12, B13, B14, B17
524:### T · Thử nghiệm theo 22, chỉ dùng dữ liệu giả
543:### V · Voice tùy chọn sau quyết định phạm vi và quyền
551:## Cải thiện trải nghiệm phụ huynh trên điện thoại
560:### PH1 · Khung chung và nhận diện — B01c, B05b
569:### PH2 · Hôm nay và “Lạc kể ba mẹ nghe” — B01c, B11b
590:### PH3 · Giao việc và phản hồi — B07a, B07b
599:### PH4 · Tiến bộ — B01c, B17f khi được duyệt
614:### PH5 · Gia đình, tài khoản và giao máy — B05b, B05c
621:### Bảng kiểm trước khi bàn giao
639:## Giao diện của bé 8–12 tuổi · Hướng dẫn triển khai từng màn
643:### Thứ tự code và phạm vi bàn giao
659:### BE01–04 · Khung chung, trang Nhà và Lạc
708:### BE05 · Hỏi bài, camera và xác nhận đề
724:### BE06–07 · Việc hôm nay, soạn cặp và xin giúp
758:### BE08–13 · Giải Toán từng bước và phản hồi của Lạc
801:### BE14–17 · Của tớ, lời nhắn và kết nối với ba mẹ
829:### BE18 · Bảng kiểm để bàn giao từng lượt
20:- API thật (cổng 3000): `/api/tasks` trả 36 việc đúng phân bố trên; `/api/summary/demo-child` hôm nay 30 mục, hôm qua 21 mục; `/api/learning/demo-child/profile` trả 10 bước cho cả phụ huynh và bé, không lỗi.
22:- Ảnh chụp: `docs/reports/demo-lich-su/` (phụ huynh: hom-nay, tien-bo, giao-viec; bé: nha, cua-to, viec-hom-nay; 390x844 và 1280x800). Không có lỗi console, không tràn ngang.
24:## Giới hạn của dữ liệu (không phải lỗi seed)
31:2. Tiến bộ phụ huynh: tóm tắt "Mới có ít quan sát" nói 17 lần (chỉ tính lượt được tính), trong khi các thẻ bên dưới tổng cộng nhiều hơn (có lần lặp bị loại); dễ gây lệch số. 10 thẻ bước đều giống nhau (cùng chip "Chưa đủ dữ liệu"), khó quét; trang dài (~5500px ở 390px).
32:3. Màn "Hôm nay" phụ huynh: ô "Luyện tập của con, Hôm nay (0)" luôn 0 vì chỉ đọc bộ nhớ trên thiết bị, không đọc phiên Hỏi bài từ máy chủ; gây hiểu nhầm khi bé đã hỏi bài.
33:4. "Hôm nay": ba ô đếm (Cần giúp / Chờ ba mẹ / Đã xác nhận = 1/1/1) nhưng ngày có 5 việc; việc "Đã giao" và việc mở lại không thuộc ô nào, không giải thích.
34:5. Bé, "Việc hôm nay" (/viec-hom-nay): danh sách "Ba mẹ đã xác nhận" liệt kê toàn bộ 23 việc, nhiều dòng trùng tên "Chuẩn bị cặp cho ngày mai" không có ngày, không gấp bớt hay phân trang; trang dài hơn 5000px. Nhóm "Con đã báo xong" cũng không có ngày ở việc cũ.

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "rg --files web/app web/components | rg 'tsx|profile|task|summary'; Get-Content docs/reports/demo-lich-su.md -Encoding UTF8 | Select-Object -Last 12; git status --short | Select-Object -First 8; Add-Type -AssemblyName System.Drawing; Get-ChildItem \""'$env:TEMP/shots2/*.png" | ForEach-Object { $i=[Drawing.Image]::FromFile($_.FullName); "$($_.Name) $($i.Height)"; $i.Dispose() }' in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 252ms:
web/components\ui.tsx
web/components\ProfileView.tsx
web/components\Lac.tsx
web/components\Icon.tsx
web/components\HandBack.tsx
web/components\ChildShell.tsx
web/components\ChildLoginForm.tsx
web/components\ChildHistory.tsx
web/components\ChildGate.tsx
web/components\Banners.tsx
web/app\vao\page.tsx
web/app\phu-huynh\_components\session.tsx
web/app\phu-huynh\_components\ProgressSummary.tsx
web/app\phu-huynh\_components\PendingDeletions.tsx
web/app\phu-huynh\_components\HandOver.tsx
web/app\phu-huynh\_components\DeletionPanel.tsx
web/app\phu-huynh\_components\consent.tsx
web/app\phu-huynh\_components\ConfirmButton.tsx
web/app\phu-huynh\_components\ChildAccountPanel.tsx
web/app\phu-huynh\viec\[id]\page.tsx
web/app\api\tasks\[taskId]\steps\[stepId]\actions\route.ts
web/app\api\tasks\[taskId]\route.ts
web/app\phu-huynh\tien-bo\page.tsx
web/app\phu-huynh\page.tsx
web/app\phu-huynh\layout.tsx
web/app\not-found.tsx
web/app\api\tasks\[taskId]\feedback\route.ts
web/app\api\tasks\route.ts
web/app\layout.tsx
web/app\error.tsx
web/app\phu-huynh\ho-so\page.tsx
web/app\api\tasks\[taskId]\actions\route.ts
web/app\phu-huynh\dang-nhap\page.tsx
web/app\phu-huynh\bat-dau\page.tsx
web/app\phu-huynh\giao-may\page.tsx
web/app\phu-huynh\giao-viec\page.tsx
web/app\(child)\layout.tsx
web/app\api\summary\[childId]\route.ts
web/app\(child)\hoi-bai\page.tsx
web/app\(child)\page.tsx
web/app\(child)\gioi-thieu\page.tsx
web/app\(child)\tien-bo\page.tsx
web/app\(child)\viec-hom-nay\page.tsx
web/app\(child)\viec-hom-nay\StepGuide.tsx
web/app\(child)\viec-hom-nay\[id]\page.tsx
web/app\(child)\chuan-bi-cap\page.tsx
web/app\api\learning\[childId]\profile\route.ts
- Nhãn "đủ bằng chứng" không thể xuất hiện: luật hồ sơ `PROFILE_RULE.enabled = false` (chưa duyệt chuyên môn), nên mọi bước là "Chưa đủ dữ liệu". Hơn nữa luật cần ít nhất 4 bài khác nhau trong một bước, mà kho chỉ có 2 bài (3 với phép nhân) cho mỗi bước và bài lặp bị loại (`repeat_item`), nên kể cả bật luật cũng chưa đạt. Cần quyết định sản phẩm hoặc mở rộng kho bài.
- Mức hỗ trợ tính theo cả phiên: gợi ý ở bước "chọn phép tính" làm bước "tính" cùng phiên bị coi là có hỗ trợ (đúng luật hiện hành).
- Mốc của "hôm nay" bị kẹp trước giờ chạy; nếu chạy sớm sáng thì nhiều sự kiện hôm nay trùng một thời điểm.

## Lỗi/chưa ổn quan sát được trên giao diện (chưa sửa, để người khác xử lý)
1. Tiến bộ (phụ huynh và bé) không có biểu đồ 7/30 ngày: chỉ có danh sách thẻ theo bước. Bước tiến theo thời gian không nhìn thấy.
2. Tiến bộ phụ huynh: tóm tắt "Mới có ít quan sát" nói 17 lần (chỉ tính lượt được tính), trong khi các thẻ bên dưới tổng cộng nhiều hơn (có lần lặp bị loại); dễ gây lệch số. 10 thẻ bước đều giống nhau (cùng chip "Chưa đủ dữ liệu"), khó quét; trang dài (~5500px ở 390px).
3. Màn "Hôm nay" phụ huynh: ô "Luyện tập của con, Hôm nay (0)" luôn 0 vì chỉ đọc bộ nhớ trên thiết bị, không đọc phiên Hỏi bài từ máy chủ; gây hiểu nhầm khi bé đã hỏi bài.
4. "Hôm nay": ba ô đếm (Cần giúp / Chờ ba mẹ / Đã xác nhận = 1/1/1) nhưng ngày có 5 việc; việc "Đã giao" và việc mở lại không thuộc ô nào, không giải thích.
5. Bé, "Việc hôm nay" (/viec-hom-nay): danh sách "Ba mẹ đã xác nhận" liệt kê toàn bộ 23 việc, nhiều dòng trùng tên "Chuẩn bị cặp cho ngày mai" không có ngày, không gấp bớt hay phân trang; trang dài hơn 5000px. Nhóm "Con đã báo xong" cũng không có ngày ở việc cũ.
6. Bé, trang Nhà: "Việc hôm nay 5" chỉ hiện một thẻ là việc dở của hôm qua (Viết nhật ký ngắn, tạm nghỉ), không ưu tiên việc của hôm nay.
7. Bé, Của tớ: toàn "Chưa đủ dữ liệu" kèm đoạn văn lặp lại ở mọi thẻ, nên khối trông đơn điệu; nút "Xem lịch sử" nằm cuối trang rất dài.
warning: unable to access 'C:\Users\Admin/.config/git/ignore': Permission denied
warning: unable to access 'C:\Users\Admin/.config/git/ignore': Permission denied
 M .gitignore
 M docs/09-decisions-and-open-questions.md
 M docs/23-chia-task.md
 M web/app/(child)/chuan-bi-cap/page.tsx
 M web/app/(child)/hoi-bai/flow.ts
 M web/app/(child)/hoi-bai/page.tsx
 M web/app/(child)/layout.tsx
 M web/app/(child)/page.tsx
be-chuan-bi-cap.png 844
be-cua-to.png 844
be-hoi-bai.png 844
be-nha.png 844
be-viec.png 844
ph-gia-dinh.png 2113
ph-giao-may.png 844
ph-giao-viec.png 1500
ph-hom-nay.png 1656
ph-tien-bo.png 5505

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "rg -n 'const |function |<h[123]|<summary' web/app/phu-huynh/page.tsx 'web/app/(child)/page.tsx' 'web/app/(child)/viec-hom-nay/page.tsx' --no-heading | ForEach-Object {"'$_ -replace '"'"'^.*?tsx:'"', ''}; rg -n 'history|attempt|count|date|At|include|excluded' web/components/ProfileView.tsx web/app/phu-huynh/_components/ProgressSummary.tsx web/app/api/learning -I" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 59ms:
11:const shortDate = (d: string) => d.split("-").reverse().slice(0, 2).join("/");
12:const open = (t: Task) => t.status === "assigned" || t.status === "in_progress";
14:export default function TodayTasks() {
15:  const { tasks, ready, loadError, reload } = useStore();
16:  const visible = tasks.filter((t) => t.status !== "draft" && t.status !== "cancelled");
17:  const now = today();
19:  const groups = [
48:              <h2>{g.title}</h2>
75:        <h2 id="luyen-tap">Tự tập cùng Lạc</h2>
16:const support = ["Chưa dùng gợi ý", "Định hướng", "Gợi ý cụ thể", "Ví dụ tương tự", "Xem cách làm"];
17:const outcome: Record<Session["outcome"], string> = { active: "Đang mở", completed: "Đã kết thúc", ended: "Đã dừng" };
18:const sessionKind: Record<Session["kind"], string> = { "hoi-bai": "Hỏi bài", cap: "Hướng dẫn chuẩn bị cặp" };
19:const SHOWN = 3;
22:const supportText = (s: Session) =>
28:function useSummary(day: string) {
29:  const { api, activeChildId, tasks, mode } = useStore();
30:  const [data, setData] = useState<ApiSummary | null>(null);
31:  const [error, setError] = useState("");
32:  const [loading, setLoading] = useState(mode === "api");
33:  const stamp = tasks.map((t) => `${t.id}:${t.version}`).join(",");
34:  const latest = useRef(new Latest());
35:  const load = useCallback(() => {
37:    const token = latest.current.next();
39:    const mine = () => latest.current.isCurrent(token);
47:export default function ParentOverview() {
51:function Today() {
52:  const { child, tasks, sessions, ready, mode, loadError, reload, busy } = useStore();
53:  const router = useRouter();
54:  const params = useSearchParams();
55:  const demo = mode === "demo";
56:  const day = parseDay(params.get("ngay"));
57:  const filter = filterFromQuery(params.get("loc"));
58:  const summary = useSummary(day);
59:  const [showAll, setShowAll] = useState(false);
60:  const name = child.nickname;
61:  const go = (d: string, f: Bucket | null) => { setShowAll(false); router.replace(overviewHref(d, f), { scroll: false }); };
62:  const back = overviewHref(day, filter);
63:  const hrefOf = (id: string) => `/phu-huynh/viec/${id}?ve=${encodeURIComponent(back)}`;
64:  const open = (t: Task) => hrefOf(t.id);
70:          <h2 id="loi-tai">Chưa tải được hoạt động</h2>
79:  const counts = countDay(tasks, day);
80:  const need = needList(tasks, day);
81:  const first = need[0];
82:  const dayList = listFor(tasks, day, filter);
83:  const shown = showAll ? dayList : dayList.slice(0, SHOWN);
85:  const daySessions = sessionsOnDay(sessions, day);
86:  const helpSessions = helpOnDay(sessions, day, today());
87:  const reportAt = (t: Task): string | undefined => summary.data?.child_reported.find((i) => i.taskId === t.id && i.type === "child_report_done")?.at
89:  const asked = daySessions.filter((s) => s.kind === "hoi-bai").length;
90:  const tile = (b: Bucket) => counts[b];
93:  const story = demo
94:    ? tasks.flatMap((t) => { const text = summarize(t, name); return text && t.id !== first?.id ? [{ task: t, text, at: t.events.filter((e) => e.actor === "child").at(-1)?.at, id: t.id }] : []; })[0]
97:      const ok = (x: SummaryItem) => {
98:        const t = tasks.find((y) => y.id === x.taskId);
102:      const rank = (x: SummaryItem) => (x.type === "child_report_done" ? 0 : x.type === "ask_help" ? 1 : x.type === "mark_step_done" ? 2 : 3);
103:      const i = [...(summary.data?.child_reported ?? [])].filter(ok).sort((a, b) => rank(a) - rank(b) || b.at.localeCompare(a.at))[0];
104:      const t = i && tasks.find((x) => x.id === i.taskId);
107:  const storyHint = story && story.task.status === "child_reported_done"
110:  const lacCard = story ? (
114:        <h2 id="lac-ke">Lạc kể ba mẹ nghe</h2>
124:        <h2 id="loi-ban-tin">Chưa tải được hoạt động</h2>
151:            <h2 id="can-ba-me">{bucketOf(first) === "help" ? "Cần ba mẹ giúp" : "Chờ ba mẹ xác nhận"}</h2>
169:              <summary>Còn {need.length - 1} yêu cầu khác</summary>
178:          <div className={styles.needHead}><span className={styles.needIcon}><Icon name="alert" size={22} /></span><h2 id="can-ba-me">Cần ba mẹ giúp</h2></div>
189:          <h2 id="moi-giao">Thử giao cho {name} việc chuẩn bị cặp tối nay</h2>
197:        <h2 id="tom-tat" className="sr-only">Tóm tắt {dayLabel(day)} của {name}</h2>
217:          <h2 id="viec">{filter ? BUCKET_LABEL[filter] : "Việc của ngày này"} <span className="muted">({dayList.length})</span></h2>
252:          <summary><Icon name="book" size={18} />Luyện tập của con, {dayLabel(day)} ({daySessions.length})</summary>
277:          <summary><Icon name="history" size={18} />Nhật ký gia đình</summary>
300:            const text = summarize(t, name);
305:                  <summary>Nguồn: sự kiện của việc “{t.title}”</summary>
323:function TaskRow({ task, href, showDay }: { task: Task; href: string; showDay?: boolean }) {
324:  const b = bucketOf(task);
11:export default function Home() {
12:  const { child, tasks, consent, mode, ready, loadError, reload } = useStore();
13:  const [handError, setHandError] = useState("");
14:  const photoOk = mode === "demo" || consent.photo;
15:  const reviewOn = mode === "demo" || process.env.NEXT_PUBLIC_LAC_REVIEW === "1";
16:  const now = today();
17:  const top = pickPriority(tasks, now);
18:  const count = dueCount(tasks, now);
19:  const greet = child.ageBand === "8–9" ? "Con chạm một nút để bắt đầu nhé." : "Hôm nay con muốn Lạc giúp gì?";
20:  const done = top ? top.steps.filter((s) => s.done).length : 0;
25:        <h1>Chào {child.nickname}!</h1>
54:          <h2 id="h-viec">Việc hôm nay</h2>
96:  const hist = uniqueHistory(p.tracks).filter((h) => h.counted);
98:  const lines = p.tracks.filter((t) => t.counts.n > 0).map((t) => ({
100:    text: `Tự làm đúng ngay ${t.counts.c} trong ${t.counts.n} lần quan sát${t.counts.r > 0 ? `, ${t.counts.r} lần đúng sau một gợi ý` : ""}.`,
15:type View = "steps" | "history";
97:            <button type="button" className="tab" aria-pressed={view === "history"} onClick={() => setView("history")}>Lịch sử</button>
118:          {view === "history" && flat.length > 0 && (
142:  const counted = t.history.filter((h) => h.counted);
152:        {t.counts.n > 0 ? `Có ${t.counts.n} lần con tự làm ở bước này` : "Chưa có lần nào con tự làm ngay ở bước này"}
153:        {t.counts.n > 0 && `, ${t.counts.c} lần đúng ngay`}
154:        {t.counts.r > 0 && `, ${t.counts.r} lần đúng sau một gợi ý`}.
155:        {t.counts.a > 0 && ` Có ${t.counts.a} lần con xem gợi ý trước khi làm.`}
158:      {t.excluded.length > 0 && <p className="muted">Có {t.excluded.length} bài đã được loại khỏi hồ sơ.</p>}
159:      {t.history.length > 0 && (
161:          <summary>Xem {t.history.length} lần làm ở bước này</summary>
163:            {t.history.map((h) => <Footprint key={h.observation_id} h={{ ...h, track_id: t.track_id }} role={role} onDispute={onDispute} />)}
167:      {counted.length === 0 && t.history.length === 0 && <p className="muted">Chưa có lần làm nào để xem.</p>}
25:  return json({ attempt_id: r.attemptId, opportunity_id: r.opportunityId, observation_id: r.observationId, replayed: r.replayed, counts_toward_standard: r.countsTowardStandard }, { status: r.replayed ? 200 : 201 });

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "rg -n 'pickPriority|dueCount|function needList|function countDay|function uniqueHistory|interface ApiSummary|counted: boolean' web -g '*.ts' | Select-Object -First 26; rg -n 'h1|h2|summary>|<Hand|<Profile|<Progress|<button|<Link|<Lac' 'web/app/(child)/chuan-bi-cap' 'web/app/(child)/hoi-bai/page.tsx' 'web/app/(child)/tien-bo' web/app/phu-huynh -g page.tsx web/app/vao -I | Select-Object -First 45" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 exited 1 in 99ms:
web\lib\api.ts:51:  source: "valid_bank" | "supporting"; counted: boolean; drop_reason?: string; item_key?: string; stopped_by_child?: boolean;
web\lib\child-home.ts:6:export function pickPriority(tasks: Task[], today: string): Task | undefined {
web\lib\child-home.ts:13:export const dueCount = (tasks: Task[], today: string) => tasks.filter((t) => open(t) && t.dueDate <= today).length;
web\lib\lesson.ts:146:export function uniqueHistory(tracks: ProfileTrack[]): (ProfileHistory & { track_id: string })[] {
web\lib\overview.ts:24:export function countDay(tasks: Task[], day: string): Record<Bucket, number> & { total: number } {
web\lib\overview.ts:41:export function needList(tasks: Task[], day: string): Task[] {
web\tests\child-home.test.ts:3:import { dueCount, pickPriority } from "../lib/child-home.ts";
web\tests\child-home.test.ts:12:  assert.equal(pickPriority(t, "2026-12-22")?.id, "c");
web\tests\child-home.test.ts:16:  assert.equal(pickPriority(t, "2026-12-22")?.id, "b");
web\tests\child-home.test.ts:17:  assert.equal(pickPriority([mk("c", "assigned", "2026-12-30")], "2026-12-22"), undefined);
web\tests\child-home.test.ts:21:  assert.equal(pickPriority(t.slice(0, 3), "2026-12-22"), undefined);
web\tests\child-home.test.ts:22:  assert.equal(dueCount(t, "2026-12-22"), 2);
web\server\learning\profile.ts:33:  counted: boolean;
web\server\learning\profile.ts:78:  const entry = (r: Row, counted: boolean, drop?: DropReason): HistoryEntry => ({
37:        <LacSays>Phần hướng dẫn đang tắt, nên mình dừng ở đây. Con nhờ ba mẹ giúp nhé.</LacSays>
38:        <Link className="btn primary" href="/">Về trang chính</Link>
39:        <Link className="btn" href="/viec-hom-nay">Xem việc hôm nay</Link>
318:        actions={!terminal ? <button type="button" className="btn ghost" onClick={stop}><Icon name="pause" />Dừng</button> : undefined} />
324:          {!busy && err && <button type="button" className="btn primary" onClick={() => review && void prepare(review)}>Thử lại</button>}
325:          {!busy && <Link className="btn" href="/tien-bo">Về tiến bộ</Link>}
331:          <LacSays>{consent.photo ? "Con muốn hỏi Lạc bài nào? Chụp, chọn ảnh hoặc gõ đề đều được." : "Con gõ đề toán cho Lạc nhé."}</LacSays>
335:              <button type="button" className="ask-card" onClick={() => openPhoto(true)}><Icon name="camera" size={40} />Chụp bài</button>
337:                <button type="button" className="btn" onClick={() => openPhoto(false)}><Icon name="image" />Chọn ảnh</button>
338:                <button type="button" className="btn" onClick={() => go("input")}><Icon name="edit" />Gõ đề</button>
344:              <button type="button" className="btn primary" onClick={() => go("input")}><Icon name="edit" />Gõ đề</button>
347:          <button type="button" className="btn ghost" onClick={() => go("sample")}>Xem đề mẫu</button>
358:          <button type="submit" className="btn primary" disabled={!text.trim()}>Xem lại đề</button>
359:          <button type="button" className="btn ghost" onClick={() => go("choose")}>Chọn cách hỏi khác</button>
372:          <LacSays>Mình chưa đọc được chữ trong ảnh, nên mình không đoán đề. Con gõ đề giúp mình nhé.</LacSays>
374:          <button type="button" className="btn primary" onClick={() => go("input")}><Icon name="edit" />Gõ đề</button>
375:          <button type="button" className="btn" disabled={busy} onClick={() => { go("photo"); void readPhoto(); }}>Kiểm tra lại ảnh</button>
376:          <button type="button" className="btn ghost" onClick={() => openPhoto(true)}><Icon name="camera" />Chụp lại</button>
382:          <LacSays>Trong ảnh có nhiều câu. Mình làm từng câu một. Con chọn câu làm trước nhé.</LacSays>
385:              <li key={q.index}><button type="button" className="option" onClick={() => choose(q)}>{q.text}</button></li>
388:          <button type="button" className="btn ghost" onClick={() => go("input")}>Gõ đề thay vì chọn</button>
394:          <LacSays>Mình đọc được đề như dưới đây. Con kiểm tra từng số, sai thì sửa. Số nào còn trống thì con tự nhập nhé.</LacSays>
409:          <button type="submit" className="btn primary" disabled={busy}><Icon name="check" />{busy ? "Đang lưu đề…" : "Đúng đề rồi, bắt đầu"}</button>
410:          <button type="button" className="btn" onClick={() => openPhoto(true)}>Chụp lại</button>
420:                <button type="button" className="option" onClick={() => { setText(q.question); setFromPhoto(true); go("confirm"); }}>{q.question}</button>
423:            {!live && <li><button type="button" className="option" onClick={() => go("blurry")}><Icon name="image" />Mẫu: ảnh mờ, không đọc rõ số</button></li>}
425:          <button type="button" className="btn ghost" onClick={() => go("input")}>Tự gõ đề</button>
431:          <LacSays>Mình chưa đọc rõ các số trong ảnh, nên mình không đoán. Con chụp lại hoặc gõ đề nhé.</LacSays>
433:          {consent.photo && <button type="button" className="btn primary" onClick={() => openPhoto(true)}><Icon name="camera" />Chụp lại</button>}
434:          <button type="button" className="btn" onClick={() => go("input")}>Gõ đề</button>
440:          <LacSays>{fromPhoto ? "Mình đọc được đề như dưới đây. Con kiểm tra từng số, sai thì sửa nhé." : "Con đọc lại đề. Đúng chưa?"}</LacSays>
446:          <button type="submit" className="btn primary" disabled={!text.trim() || busy}><Icon name="check" />{busy ? "Đang lưu đề…" : lesson.ready() ? "Đúng đề rồi, đổi sang đề này" : "Đúng đề rồi, bắt đầu"}</button>
447:          {lesson.ready() && <button type="button" className="btn ghost" onClick={() => { setText(item?.question ?? text); go("solve"); }}>Giữ đề cũ</button>}
448:          {fromPhoto && consent.photo && <button type="button" className="btn" onClick={() => openPhoto(true)}>Chụp lại</button>}
454:          <LacSays>Mình chưa chắc về đề này, nên chưa hướng dẫn để tránh chỉ sai. Con sửa đề, chọn đề mẫu hoặc nhờ người lớn nhé.</LacSays>
456:          <button type="button" className="btn primary" onClick={() => go("confirm")}><Icon name="edit" />Sửa đề</button>
457:          <button type="button" className="btn" onClick={() => go("sample")}>Chọn đề mẫu</button>
463:          <LacSays>Đề này chưa có số nào, nên mình chưa làm được. Con xem còn thiếu số nào không nhé. Mình không đoán số thay con.</LacSays>
465:          <button type="button" className="btn primary" onClick={() => go("confirm")}><Icon name="edit" />Thêm số vào đề</button>
466:          {consent.photo && <button type="button" className="btn" onClick={() => openPhoto(true)}><Icon name="camera" />Chụp lại cả bài</button>}
472:          <LacSays>Có nhiều câu hỏi trong đề. Mình làm từng câu một thôi. Con chọn câu làm trước nhé.</LacSays>
475:              <li key={p}><button type="button" className="option" onClick={() => { setText(p); go("confirm"); }}>{p}</button></li>
478:          <button type="button" className="btn ghost" onClick={() => go("confirm")}>Quay lại sửa đề</button>
489:          <h2>Con đang vướng ở đâu?</h2>
491:            <button key={label} type="button" className="option" onClick={() => { go("solve"); setSay(reply); }}>{label}</button>

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "Get-Content web/lib/child-home.ts; Get-Content web/lib/overview.ts -Encoding UTF8 | Select-Object -First 53; Get-Content web/lib/api.ts | Select-Object -Skip 37 -First 23; Get-Content 'web/app/(child)/viec-hom-nay/page.tsx' -Encoding UTF8 | Select-Object -Skip 18 -First 15; rg -n 'h[12]|summary>|<Hand|<Profile|<Progress|<button|<Link|<Lac|sticky' web/app/phu-huynh/giao-viec web/app/phu-huynh/ho-so web/app/phu-huynh/giao-may web/app/phu-huynh/tien-bo 'web/app/(child)/tien-bo' 'web/app/(child)/chuan-bi-cap' web/app/vao -I | Select-Object -First 40" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 exited 1 in 123ms:
import type { Task } from "./tasks.ts";

const open = (t: Task) => t.status === "assigned" || t.status === "in_progress";

/** Thá»© tá»± Æ°u tiÃªn (BE02): Ä‘ang lÃ m hoáº·c táº¡m dá»«ng, rá»“i Ä‘Ã£ giao Ä‘áº¿n háº¡n, rá»“i chá» ba máº¹. CÃ¹ng nhÃ³m thÃ¬ ngÃ y sá»›m hÆ¡n trÆ°á»›c. Chá»‰ chá»n, khÃ´ng báº¯t Ä‘áº§u viá»‡c. */
export function pickPriority(tasks: Task[], today: string): Task | undefined {
  const rank = (t: Task) =>
    t.status === "in_progress" ? 0 : t.status === "assigned" && t.dueDate <= today ? 1 : t.status === "child_reported_done" ? 2 : 9;
  return tasks.filter((t) => rank(t) < 9).sort((a, b) => rank(a) - rank(b) || a.dueDate.localeCompare(b.dueDate))[0];
}

/** Sá»‘ viá»‡c cÃ²n pháº£i lÃ m Ä‘áº¿n hÃ´m nay (cÃ¹ng táº­p vá»›i trang Viá»‡c). */
export const dueCount = (tasks: Task[], today: string) => tasks.filter((t) => open(t) && t.dueDate <= today).length;
// Cách đếm và lọc cho màn "Hôm nay" của ba mẹ (docs/23 PH2). Thuần: không React, kiểm được bằng node --test.
// Quy tắc: mỗi việc đếm đúng MỘT lần, theo ngày dự kiến và trạng thái hiện tại. Bản nháp, việc hủy không được đếm.
// Việc mở lại rời "Đã xác nhận" vì nhóm luôn suy ra từ trạng thái hiện tại, không cộng dồn.
import { shiftDay, TASK_WINDOW } from "./api.ts";
import type { Task } from "./tasks.ts";

export type Bucket = "help" | "wait" | "done";
export const FILTERS: Bucket[] = ["help", "wait", "done"];
export const BUCKET_LABEL: Record<Bucket, string> = { help: "Cần giúp", wait: "Chờ ba mẹ", done: "Đã xác nhận" };

/** Nhóm của một việc, ưu tiên: cần giúp > chờ ba mẹ > đã xác nhận. Việc khác (đang làm bình thường, đã giao) là null. */
export function bucketOf(t: Task): Bucket | null {
  if (t.status === "draft" || t.status === "cancelled") return null;
  if (t.needsHelp && t.status !== "parent_confirmed") return "help";
  if (t.status === "child_reported_done") return "wait";
  if (t.status === "parent_confirmed") return "done";
  return null;
}
const counted = (t: Task) => t.status !== "draft" && t.status !== "cancelled";

export function dayTasks(tasks: Task[], day: string): Task[] {
  return tasks.filter((t) => counted(t) && t.dueDate === day);
}
export function countDay(tasks: Task[], day: string): Record<Bucket, number> & { total: number } {
  const out = { help: 0, wait: 0, done: 0, total: 0 };
  for (const t of dayTasks(tasks, day)) {
    out.total += 1;
    const b = bucketOf(t);
    if (b) out[b] += 1;
  }
  return out;
}
export function listFor(tasks: Task[], day: string, filter: Bucket | null): Task[] {
  return dayTasks(tasks, day).filter((t) => !filter || bucketOf(t) === filter);
}
/** Yêu cầu giúp / chờ xác nhận còn mở từ NGÀY KHÁC: hiện riêng kèm ngày, không cộng vào số của ngày đang xem. */
export function carriedOver(tasks: Task[], day: string): Task[] {
  return tasks.filter((t) => counted(t) && t.dueDate !== day && (bucketOf(t) === "help" || bucketOf(t) === "wait"));
}
/** Thứ tự ưu tiên "Cần ba mẹ": yêu cầu giúp trước, rồi việc chờ xác nhận; trong ngày đang xem trước, rồi ngày khác. */
export function needList(tasks: Task[], day: string): Task[] {
  const rank = (t: Task) => (bucketOf(t) === "help" ? 0 : 2) + (t.dueDate === day ? 0 : 1);
  return tasks.filter((t) => counted(t) && (bucketOf(t) === "help" || bucketOf(t) === "wait")).sort((a, b) => rank(a) - rank(b) || a.dueDate.localeCompare(b.dueDate));
}

const DAY = /^\d{4}-\d{2}-\d{2}$/;
/** Ngày hợp lệ trong cửa sổ việc đang tải; ngoài đó quay về hôm nay. */
export function parseDay(raw: string | null | undefined, now: Date = new Date()): string {
  const t = shiftDay(now, 0);
  if (!raw || !DAY.test(raw) || Number.isNaN(Date.parse(raw))) return t;
  return raw < shiftDay(now, -TASK_WINDOW.before) || raw > shiftDay(now, TASK_WINDOW.after) ? t : raw;
}
export function parseFilter(raw: string | null | undefined): Bucket | null {
export type LessonFacts = { kind: "add" | "take"; rows: { label: string; value: number; dots: boolean }[] } | null;
export type ApiProblem = { problem_key: string; version: number; text: string; quantities: Quantity[] };
export type StudyEventType = "hint" | "attempt" | "solution_viewed" | "stopped";
export type ApiObservationPayload = {
  clientActionId: string; sessionId: string; problemVersionId: string; source: "bank" | "photo" | "text"; itemKey: string; variantGroup?: string;
  stepKey: string; indicator: string; trackId: string; stepD?: string; outcome: "correct" | "incorrect" | "unscorable";
  supportBefore: "none" | "orientation" | "concrete_hint" | "worked_example" | "explained_solution";
  eventSeq?: number; supportEventSeq?: number; closes?: boolean; timezone?: string;
  /** H-01: plan = kÃ½ hiá»‡u phÃ©p tÃ­nh, calc = sá»‘ káº¿t quáº£ (tá»‘i Ä‘a 40 kÃ½ tá»±). MÃ¡y chá»§ tá»± cháº¥m vÃ  quyáº¿t Ä‘á»‹nh cÃ³ vÃ o máº«u chuáº©n khÃ´ng. */
  answer?: string;
};
export type ProfileHistory = {
  observation_id: string; local_day: string; indicator: string; first_try: string; after_help: string; support_level: string;
  source: "valid_bank" | "supporting"; counted: boolean; drop_reason?: string; item_key?: string; stopped_by_child?: boolean;
};
export type ProfileTrack = {
  track_id: string; status: "insufficient_evidence" | "demonstrated_recently" | "practicing"; reason_code: string;
  counts: { n: number; c: number; r: number; a: number }; distinct_items: number; distinct_days: number; due_day: string | null;
  open_disputes: number; history: ProfileHistory[]; excluded: { observation_id: string; reason_code: string | null }[];
};
export type ApiProfile = { child_id: string; domain: "math"; as_of: number; rule: { version: string; enabled: boolean; approved: false }; tracks: ProfileTrack[]; limitations: string[] };

export type Purpose = "guidance" | "photo" | "learning_profile";
  const groups = [
    { title: "Đang làm", items: visible.filter((t) => t.status === "in_progress") },
    { title: "Cần làm hôm nay", items: visible.filter((t) => t.status === "assigned" && t.dueDate <= now) },
    { title: "Con đã báo · Chờ ba mẹ xem", items: visible.filter((t) => t.status === "child_reported_done") },
    { title: "Ba mẹ đã xác nhận", items: visible.filter((t) => t.status === "parent_confirmed") },
    { title: "Sắp tới", items: visible.filter((t) => t.status === "assigned" && t.dueDate > now) },
  ].filter((g) => g.items.length);

  return (
    <div className="stack">
      <PageHeader title="Việc hôm nay" back="/" />
      {!ready ? <Loading>Đang mở việc của con…</Loading> : groups.length === 0 && loadError ? (
        <ErrorBox onRetry={() => void reload()}>Chưa xem được việc. Mình chưa tải được việc của con. {loadError}</ErrorBox>
      ) : groups.length === 0 ? (
        <Empty>
41:      <h2>Điều tớ vừa làm</h2>
42:      <ProfileView role="child" childId={auth.status === "child" ? auth.childId : null} name="con" />
57:      <h2 id="on-tap-title">Ôn cùng mình (tùy chọn)</h2>
62:            <Link href={`/hoi-bai?on=${q.id}&ky=0`} className={`btn ${i === 0 ? "primary" : ""}`}>Thử bài này</Link>
63:            <button type="button" className="btn ghost" onClick={() => setLater([...later, q.id])}>Để sau</button>
100:            <h2 id="ky-nang">Các kỹ năng</h2>
109:                      <button type="button" className="option" aria-expanded={expanded} onClick={() => setOpen(expanded ? null : g.name)}>
128:                            <button type="button" className="btn" onClick={() => { disputeObservation(index); setReported(true); }}>Báo chưa đúng</button>
145:        <h2 id="on-tap-title">Ôn cùng mình</h2>
152:              {later.length > 0 && <button type="button" className="btn" onClick={() => setLater([])}>Xem lại bài đã để sau</button>}
153:              {!useGeneral && <button type="button" className="btn" onClick={() => { setWantGeneral(true); setLater([]); }}>Ôn chung</button>}
154:              <Link href="/hoi-bai" className="btn primary">Hỏi một bài mới</Link>
159:            <LacSays size={88}>{useGeneral ? "Mình cùng ôn chung vài bài nhé. Con chọn một bài thôi cũng được." : "Con chọn một bài muốn thử. Để sau cũng được."}</LacSays>
166:                  <Link href={`/hoi-bai?on=${c.item.id}&ky=${c.skill}`} className={`btn ${i === 0 ? "primary" : ""}`}>Thử bài này</Link>
167:                  <button type="button" className="btn ghost" onClick={() => setLater([...later, c.key])}>Để sau</button>
185:      <h2 id="ve-lac">Về Lạc</h2>
187:        <Link href="/gioi-thieu" className="btn"><Icon name="shield" />Lạc là ai? Ba mẹ thấy gì?</Link>
188:        <Link href="/gioi-thieu#can-giup" className="btn"><Icon name="help" />Con cần người lớn</Link>
112:          <h1 id="da-giao">{done.draft ? "Đã lưu bản nháp" : `Đã giao cho ${done.name}`}</h1>
116:            <Link className="btn primary" href={`/phu-huynh/viec/${done.id}?ve=${encodeURIComponent(overviewHref(done.day, null))}`}>Xem việc</Link>
117:            <Link className="btn" href={overviewHref(done.day, null)}>Về Hôm nay</Link>
118:            <button type="button" className="btn" onClick={() => { setDone(null); setErrors([]); }}>Giao việc khác</button>
129:        <Link href="/phu-huynh" className="icon-btn" aria-label="Quay lại"><Icon name="back" /></Link>
131:          <h1>Giao việc cho {name}</h1>
141:              <button key={t.kind} type="button" className={styles.template} aria-pressed={kind === t.kind} onClick={() => choose(t.kind)}>
155:                <button key={t.id} type="button" className="btn" onClick={() => reuse(t)}>
172:              <button type="button" className={styles.chipBtn} aria-pressed={preset === "today"} onClick={() => setDueDate(today())}>Hôm nay</button>
173:              <button type="button" className={styles.chipBtn} aria-pressed={preset === "tomorrow"} onClick={() => setDueDate(tomorrow)}>Ngày mai</button>
174:              <button type="button" className={styles.chipBtn} aria-pressed={preset === "other"} onClick={() => document.getElementById("ngay-du-kien")?.focus()}>Ngày khác</button>
183:            <summary>{kind === "cap" ? `Sửa các bước (${steps.length}, cần 3–7)` : `Thêm các bước (${steps.length}, không bắt buộc)`}</summary>
192:                  <button type="button" className="icon-btn" aria-label={`Bỏ bước ${i + 1}`} onClick={() => setSteps(steps.filter((_, j) => j !== i))}>
198:                <button type="button" className="btn" disabled={steps.length >= MAX_STEPS} onClick={() => setSteps([...steps, ""])}>
207:          <h2 id="xem-truoc">Xem trước: {name} sẽ thấy</h2>
217:          <button type="submit" className="btn primary" disabled={busy}>{busy ? "Đang gửi…" : `Giao cho ${name}`}</button>
218:          <button type="button" className="btn" disabled={busy} onClick={() => void save(true)}>Lưu nháp</button>
25:        <Link href="/phu-huynh" className="icon-btn" aria-label="Quay lại"><Icon name="back" /></Link>
27:          <h1>Gia đình</h1>
40:        <h2 id="ho-so-con"><Icon name="user" size={22} />Hồ sơ của con</h2>
47:              <span className={styles.kidAvatar} aria-hidden="true"><Lac pose="avatar" size={46} /></span>
51:            <div><Link className="btn" href="/phu-huynh/bat-dau"><Icon name="plus" size={18} />Thêm một bé khác</Link></div>

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "Get-Content web/lib/api.ts | Select-Object -Skip 47 -First 10; rg -n 'ApiSummary|session' web/lib/api.ts; rg -n 'BE[0-9]|"'^'"\\- \\[|"'^'"\\*\\*|"'^'"\\d+\\.' docs/23-chia-task.md | Where-Object {[int] ("'$_.Split('"':')[0]) -ge 550} | ForEach-Object {"'$_.Substring(0,[Math]::Min(96,$_.Length))}; rg -n '"'position: fixed|sticky|safe-area' web/app/globals.css web/app/phu-huynh/parent.module.css; rg -n 'HandOver|ProfileView|ProgressSummary|<Link|<button|<h1|filter' web/app/phu-huynh/giao-may web/app/phu-huynh/tien-bo 'web/app/(child)/chuan-bi-cap' web/app/vao -I" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 194ms:
};
export type ProfileHistory = {
  observation_id: string; local_day: string; indicator: string; first_try: string; after_help: string; support_level: string;
  source: "valid_bank" | "supporting"; counted: boolean; drop_reason?: string; item_key?: string; stopped_by_child?: boolean;
};
export type ProfileTrack = {
  track_id: string; status: "insufficient_evidence" | "demonstrated_recently" | "practicing"; reason_code: string;
  counts: { n: number; c: number; r: number; a: number }; distinct_items: number; distinct_days: number; due_day: string | null;
  open_disputes: number; history: ProfileHistory[]; excluded: { observation_id: string; reason_code: string | null }[];
};
27:export type ApiSummary = { child_id: string; date: string; items: SummaryItem[]; child_reported: SummaryItem[]; parent_confirmed: SummaryItem[]; note: string };
42:  clientActionId: string; sessionId: string; problemVersionId: string; source: "bank" | "photo" | "text"; itemKey: string; variantGroup?: string;
73:  | { childId: string; exists: true; login: string; disabled: boolean; sessionMinutes: number; locked: boolean; createdAt: number; pinChangedAt: number; devices: { signedInAt: number; expiresAt: number }[] };
137:export const isSessionChanged = (e: unknown) => e instanceof ApiError && e.status === 409 && e.code === "session_changed";
182:export const SESSION_CODES = new Set(["unauthenticated", "session_expired", "session_revoked", "invalid_session"]);
190:  if (e.code === "session_expired") return "Phiên đã hết hạn. Hãy đăng nhập lại để tiếp tục (con dùng tài khoản của con, ba mẹ dùng tài khoản ba mẹ).";
191:  if (e.code === "session_revoked") return "Ba mẹ vừa đổi quyền hoặc đăng xuất máy của con. Con đăng nhập lại, hoặc nhờ ba mẹ mở lại cho con.";
275:    createChildAccount: (childId: string, b: { login?: string; pin?: string; sessionMinutes?: number }) =>
276:      c<ChildAccountSecret & { sessionMinutes: number }>("POST", `/api/family/children/${encodeURIComponent(childId)}/account`, b),
278:    updateChildAccount: (childId: string, b: { disabled?: boolean; sessionMinutes?: number }) => c<ChildAccountStatus>("PATCH", `/api/family/children/${encodeURIComponent(childId)}/account`, b),
280:    revokeChildSessions: (childId: string) => c<{ revoked: number }>("DELETE", `/api/family/children/${encodeURIComponent(childId)}/session`),
282:      c<{ childId: string; purposes: Purpose[]; expiresAt: number }>("POST", `/api/family/children/${encodeURIComponent(childId)}/session`, { ttlMinutes, purposes }),
307:    startStudySession: (problemKey: string) => c<{ id: string; problem_key: string; problem_version: number }>("POST", "/api/media/study-sessions", { problem_key: problemKey }),
310:    studyEvent: (sessionId: string, b: { type: StudyEventType; problem_version: number; detail?: string; answer?: string; step_key?: "plan" | "calc" }, eventId?: string) =>
311:      c<{ seq: number }>("POST", `/api/media/study-sessions/${encodeURIComponent(sessionId)}/events`, b, eventId ? { "idempotency-key": eventId } : undefined),
313:    lesson: <T,>(sessionId: string, b: { action: "facts" | "check" | "hint" | "quiz"; problem_version: number; step?: "plan" | "calc"; answer?: string; level?: number }) =>
314:      c<T>("POST", `/api/media/study-sessions/${encodeURIComponent(sessionId)}/lesson`, b, { "idempotency-key": newKey() }),
320:    summary: (childId: string, date: string) => safe(() => c<ApiSummary>("GET", `/api/summary/${encodeURIComponent(childId)}?date=${date}`)),
553:**Mục tiêu** — Sau vài giây, ba mẹ biết mình đang xem hồ sơ nào, con có cần giúp không và nê
555:**Điểm xuất phát** — Trên màn hình 390 × 844 px với một trẻ và ba việc giả vừa giao, mục “Hô
581:**Cách tính và viết nội dung**
592:1. Tại `/phu-huynh/giao-viec`, đưa hai lựa chọn có hình “Chuẩn bị cặp” và “Học bài” lên đầu.
593:2. Điền sẵn mẫu cặp từ checklist hiện có. Cho sửa, thêm hoặc bỏ bước. Chọn nhanh “Hôm nay”, 
594:3. Giữ “Giao cho An” làm nút chính, “Lưu nháp” làm nút phụ. Khi đang gửi, chặn bấm lặp. Nếu 
595:4. Tại `/phu-huynh/viec/[id]`, đặt trạng thái, người báo, thời gian và bước cần giúp trước l
596:5. Đưa lời động viên mẫu như “Cảm ơn con đã chủ động!” cạnh ô nhắn. Chạm mẫu để điền, cho sử
634:**Mục tiêu quan sát ở B01e** — Cho phụ huynh xem màn Hôm nay trong 5 giây rồi hỏi “Con nào đ
636:**Để xem xét sau** — Bản tin tuần, AI tự đề xuất các bước, giao việc lặp lại và hỏi đáp tự d
641:**Bắt đầu từ điện thoại 360 × 780 px.** Khi mở Nhà, bé cần nhìn ra hai việc ngay cả khi đọc 
645:BE01–BE18 là các bước trong tài liệu này, không phải mã để chạy harness. Mỗi dòng dưới chỉ r
649:| 1 | [BE01–04 · Khung và Nhà](#be-nha) | B01c, B05b | Mở Nhà, chuyển bốn mục, tìm việc và m
650:| 2 | [BE05 · Nhập và xác nhận đề](#be-de) | B10j, B10b, B10c | Gõ, chụp hoặc chọn ảnh, sửa 
651:| 3 | [BE06–07 · Việc và cặp sách](#be-viec) | B07a, B07b, B09a/b | Làm việc, xin giúp, tạm 
652:| 4 | [BE08–13 · Học từng bước](#be-toan) | B10c, B10d, T02–T06 | Trả lời đúng, sai, xem gợi
653:| 5 | [BE14–17 · Của tớ và gia đình](#be-gia-dinh) | B07a, B11b, B17f, T07, T14 | Xem lại đi
654:| 6 | [BE18 · Kiểm tra](#be-kiem) | B01e, B07b, B15 | Chạy ca kiểm, lưu kết quả và tách phần
656:**Ranh giới triển khai.** Dùng dữ liệu giả ở B01. Khi tích hợp, giữ hợp đồng API, quyền và m
659:### BE01–04 · Khung chung, trang Nhà và Lạc
661:**BE01 · Tạo bộ kiểu riêng cho trẻ.** Bắt đầu ở `web/app/(child)/layout.tsx`, `web/component
672:**BE02 · Dựng thanh điều hướng trước, sau đó thay bố cục `web/app/(child)/page.tsx`.**
674:1. Giảm bảy mục dưới đáy còn bốn mục có biểu tượng và chữ. “Nhà” → `/`, “Hỏi bài” → `/hoi-ba
675:2. Đưa “Trả máy cho ba mẹ” kèm biểu tượng khóa lên đầu Nhà. Dùng lại thao tác chuyển phiên t
676:3. Dựng Nhà theo sơ đồ dưới. Các chiều cao là mốc tham khảo khi dùng chữ mặc định. Cho thẻ c
696:4. Thay ô nhập lớn và nút máy bay giấy rời bằng cụm trên. “Gõ đề bài” mở ô nhập ở Hỏi bài. K
697:5. Chọn thẻ việc theo thứ tự đang làm hoặc tạm dừng → đã giao đến hạn → chờ ba mẹ. Trong cùn
698:6. “Ôn Toán” chỉ trỏ đến `/tien-bo#on-tap` khi mục ôn thực sự hiển thị. Trong chế độ API kiể
699:7. Đưa “Lịch sử” vào Của tớ, dùng lại bảng lịch sử đang có. Nút đóng hoặc Escape trả tiêu đi
701:**BE03 · Dùng hình Lạc đúng lúc.** Tái sử dụng `web/components/Lac.tsx` và bộ ảnh `web/publi
703:**BE04 · Viết câu thoại theo tuổi.** Dùng nhóm tuổi đã khai báo. Bé 8–9 tuổi đọc một ý mỗi l
705:**Kiểm xong lượt 1** — Trên 360 px, thấy đường hỏi bài và việc ưu tiên trước khi cuộn. Không
708:### BE05 · Hỏi bài, camera và xác nhận đề
721:**Kiểm xong lượt 2** — Từ Nhà thử camera được cấp, bị từ chối, ảnh mờ, ảnh hai câu, sửa một 
724:### BE06–07 · Việc hôm nay, soạn cặp và xin giúp
726:**BE06 · Làm theo thứ tự danh sách → chi tiết → bước → báo xong.** Điểm sửa trong `web/app/(
728:1. **Danh sách.** Hiện “Việc hôm nay”, một hàng cho mỗi việc gồm hình 48 px, tên, trạng thái
729:2. **Chi tiết.** Từ trên xuống là tên việc, nhãn “Ba mẹ giao”, lời nhắn gần nhất nếu có, bướ
730:3. **Soạn cặp.** Nếu có việc soạn cặp được giao, cho chọn “Mở việc ba mẹ giao” hoặc “Chỉ tập
731:4. **Bước hiện tại.** Một chỉ báo “Bước 2/5” kèm năm đoạn tiến độ, hình vật dụng 96–120 px, 
732:5. **Rà lại.** Cho phép sửa dấu tích trước khi gửi. Việc đang tạm dừng hoặc còn bước chưa xo
733:6. **Sau phản hồi.** Khi ba mẹ xác nhận, hiện “Ba mẹ đã xác nhận”. Nếu yêu cầu xem lại, đưa 
745:**BE07 · Phân biệt tìm người lớn ở gần với gửi yêu cầu.** Hiển thị tác dụng ngay trên nút tr
755:**Kiểm xong lượt 3** — Mở cùng một việc trước và sau “Bắt đầu”, kiểm yêu cầu thực tế từ phía
758:### BE08–13 · Giải Toán từng bước và phản hồi của Lạc
760:**BE08 · Dựng khung học trước khi thêm minh họa.** Trong `web/app/(child)/hoi-bai/page.tsx` 
777:**BE09 · Chỉ dựng hình khi kiểm được dữ kiện.** Dùng mẫu đã duyệt, đúng phép toán, đơn vị và
779:**BE10 · Ca dựng giao diện 13 + 4.** Dùng bài ôn giả đã có để thử bố cục. Đây là ví dụ bổ su
784:| Chọn phép tính | Chạm “+ Cộng”, “− Trừ” hoặc “× Nhân” | Nút có ký hiệu lớn và chữ. Giữ kíc
788:**BE11 · Phản hồi theo đúng bước.** Chọn trừ ở câu trên → “An được tặng thêm. Số cam tăng ha
790:**BE12 · Tách khoảnh khắc hoàn thành khỏi câu kế tiếp.** Sau khi đúng, hiện Lạc vui, phép tí
792:**BE13 · Thử X1 và X2 theo [22](../22-hanh-trinh-kham-pha.md).** Chỉ dùng dữ liệu giả, có nhãn 
794:1. X1 tại bước vướng của 42 − 16. Cho chuyển 16 nhãn từ nhóm 42 hoặc bớt 10 rồi 6. Luôn giữ 
795:2. X2 chỉ mời sau khi kết thúc. Gắn nhãn “Trò chơi tìm lỗi” ngay khi đưa cách sai 3 + 4 cho 
796:3. Khi trẻ chọn nghỉ, kết thúc ngay. Không trừ thưởng, ép duy trì chuỗi ngày, làm Lạc buồn h
798:**Kiểm xong lượt 4** — Chạy đúng từ đầu, sai phép tính, sai kết quả, mở lời giải ngay, xem g
801:### BE14–17 · Của tớ, lời nhắn và kết nối với ba mẹ
803:**BE14 · Của tớ.** Sửa `web/app/(child)/tien-bo/page.tsx` và nhánh `role="child"` của `web/c
813:**BE15 · Thư từ ba mẹ.** Dùng `task.feedback` tại `viec-hom-nay/[id]/page.tsx`. Khi có thư, 
815:**BE16 · Đối chiếu hai vai.** Chạy bằng một gia đình giả có hai trẻ. So sánh với [PH2](#ph2)
826:**BE17 · Đọc hướng dẫn là nhánh tùy chọn.** Chưa bật giọng nói ở bản cơ bản. Khi nhánh V đượ
829:### BE18 · Bảng kiểm để bàn giao từng lượt
831:**Chuẩn bị.** Dùng dữ liệu tổng hợp cho một bé 9 tuổi và một bé 11 tuổi, một gia đình khác đ
841:| 07 · Gia đình | Gửi lời nhắn, đọc, tự báo, xác nhận, mở lại | Khớp bảng BE16, không ghi tr
846:**Kiểm tự động đề xuất.** Từ `web/`, chạy `npm run typecheck`, `npm test` và `npm run build`
848:**Quan sát B01e.** Sau khi có đồng ý phù hợp, thử riêng hai nhóm tuổi. Không chỉ vị trí nút 
850:**Mẫu bàn giao mỗi lượt** — Mã BE và phiếu gốc · tệp đã sửa · trạng thái đầu vào · kích thướ
web/app/phu-huynh/parent.module.css:113:.actionBar { position: sticky; bottom: calc(4.75rem + env(safe-area-inset-bottom)); z-index: 5; display: flex; gap: 8px; padding: 10px 0; background: linear-gradient(to top, #fafaf7 75%, rgba(250, 250, 247, 0)); }
web/app/globals.css:130:.parent-nav { position: fixed; inset: auto 0 0 0; z-index: 30; display: flex; justify-content: space-around; gap: 2px; padding: 6px 6px calc(6px + env(safe-area-inset-bottom)); background: #fff; border-top: 1px solid var(--line); }
web/app/globals.css:134:.parent-main { padding: 14px 14px calc(84px + env(safe-area-inset-bottom)); width: 100%; min-width: 0; margin-inline: auto; max-width: 1100px; }
web/app/globals.css:145:  .parent-nav { position: sticky; inset: 0 auto auto 0; top: 0; height: 100dvh; flex-direction: column; justify-content: flex-start; gap: 6px; padding: 16px 12px; border-top: 0; border-right: 1px solid var(--line); }
web/app/globals.css:204:/* Thanh dưới nằm trong luồng (sticky) thay vì fixed: cuối trang luôn có chỗ cho nó, kể cả khi phóng to chữ. */
web/app/globals.css:207:.parent-nav { order: 2; position: sticky; inset: auto 0 0 0; bottom: 0; flex: none; gap: 4px; padding: 6px 8px calc(6px + env(safe-area-inset-bottom)); box-shadow: 0 -2px 10px rgba(32, 52, 59, .08); }
web/app/globals.css:246:  .shell .panel.open { display: flex; position: fixed; inset: 0 0 0 auto; width: min(320px, 90vw); background: var(--bg); padding: 16px; z-index: 20; box-shadow: -10px 0 40px rgba(60, 20, 10, .2); }
web/app/globals.css:254:  .rail { order: 2; flex-direction: row; justify-content: space-around; align-items: stretch; gap: 2px; padding: 6px 4px calc(6px + env(safe-area-inset-bottom)); background: #fff; border-top: 1px solid var(--line); }
web/app/globals.css:269:  .parent-nav { order: 0; position: sticky; top: 0; bottom: auto; height: 100dvh; align-self: flex-start; width: 76px; flex-direction: column; justify-content: flex-start; border-top: 0; border-right: 1px solid var(--line); overflow-y: auto; padding: 6px 4px; }
web/app/globals.css:356:.shell .rail { order: 2; display: flex; flex-direction: row; align-items: stretch; justify-content: space-around; gap: 4px; padding: 6px 8px calc(6px + env(safe-area-inset-bottom)); background: #fff; border-top: 1px solid var(--line); box-shadow: 0 -2px 10px rgba(37, 54, 83, .06); }
19:      <h1>Vào Lạc trên máy của con</h1>
21:        ? <p className="note">Máy này đang đăng nhập tài khoản ba mẹ. Con hãy dùng máy của con, hoặc <Link href="/phu-huynh">về khu ba mẹ</Link>.</p>
23:      <div className="stack gate-actions"><Link className="btn ghost block" href="/phu-huynh/dang-nhap">Dành cho ba mẹ: đăng nhập</Link></div>
21:  const capTasks = tasks.filter((t) => t.kind === "cap" && (t.status === "in_progress" || t.status === "assigned"));
68:    <button type="button" className="btn" onClick={toggleHelp}>
72:  const stopButton = <button type="button" className="btn ghost" onClick={() => finish("ended")}><Icon name="close" />Dừng hướng dẫn</button>;
89:              <Link className="btn primary block" href="/">Về Nhà</Link>
90:              <button type="button" className="btn block" onClick={start}>Tập lại từ đầu</button>
91:              {task && <Link className="btn block" href={`/viec-hom-nay/${task.id}`}>Mở việc ba mẹ giao</Link>}
97:                <Link className="btn primary block" href={`/viec-hom-nay/${task.id}`}><Icon name="bag" />Mở việc ba mẹ giao</Link>
101:                    <li key={t.id}><Link className="card task-row" href={`/viec-hom-nay/${t.id}`}><Icon name="bag" /><span className="grow"><strong>{t.title}</strong><span className="small muted block">Ngày {t.dueDate.split("-").reverse().slice(0, 2).join("/")}</span></span><Icon name="chevron" size={20} /></Link></li>
105:              <button type="button" className="btn block" onClick={start}>Chỉ tập thử</button>
111:              <button type="button" className="btn primary block" onClick={start}><Icon name="play" />Bắt đầu hướng dẫn</button>
123:              <button type="button" className="btn primary block" onClick={() => setGuide({ ...guide, paused: false })}><Icon name="play" />Làm tiếp</button>
135:                  <button type="button" className="btn primary block" onClick={() => finish("completed")}><Icon name="check" />Xong lượt tập</button>
140:                <button type="button" className="btn" onClick={() => setGuide({ ...guide, paused: true })}><Icon name="pause" />Tạm dừng</button>
8:import { HandOver } from "../_components/HandOver";
19:export default function HandOverPage() {
30:  if (mode === "demo") return <p className="note">Chế độ demo: <Link href="/">về màn hình của con</Link>.</p>;
35:      <Link className="btn primary block" href="/phu-huynh/bat-dau">Tạo hồ sơ cho con</Link>
57:          <button key={o.w} type="button" className={styles.way} aria-pressed={way === o.w} onClick={() => pick(o.w)}>
70:          <HandOver key={id} childId={id} />
84:      <Link className="btn ghost block" href="/phu-huynh/bat-dau">Thêm một bé khác</Link>
92:      <Link href="/phu-huynh/ho-so" className="icon-btn" aria-label="Quay lại"><Icon name="back" /></Link>
93:      <div className="grow"><h1>{title}</h1>{sub && <p className="muted">{sub}</p>}</div>
4:import { ProfileView } from "@/components/ProfileView";
10:import { fromProfile, ProgressEmpty, ProgressOff, ProgressSummary } from "../_components/ProgressSummary";
18:      <Link href="/phu-huynh" className="icon-btn" aria-label="Quay lại"><Icon name="back" /></Link>
20:        <h1>{name} đang luyện gì?</h1>
37:        <ProfileView key={activeChildId ?? "none"} role="parent" childId={activeChildId} name={name}
39:          summary={(p) => { const f = fromProfile(p); return <ProgressSummary name={name} {...f} />; }} />
60:  const distinctBySkill = skills.map((_, skill) => new Set(observations.filter((o) => o.skill === skill).map((o) => o.task.id)).size);
62:  const days = observations.map((o) => (o.at ? new Date(o.at).toLocaleDateString("en-CA") : "")).filter(Boolean);
70:        <ProgressSummary name={child.nickname} enough={enough} observations={observations.length} days={days} demo
73:            text: `${observations.filter((o) => o.skill === skill && o.independent).length} lần tự làm không cần gợi ý trong ${observations.filter((o) => o.skill === skill).length} lần quan sát.`,
81:        const evidence = observations.map((o, index) => ({ o, index })).filter((x) => x.o.skill === skill).reverse();

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command '$d=Get-Content docs/23-chia-task.md -Encoding UTF8; 560..($d.Length) | ForEach-Object { $s=$d[$_-1]; if($s -and ($_ -le 638 -or $s -match '"'BE\\d|"'^#|''^'"\\*\\*|"'^'"\\- \\[' -or "'$_ -ge 830)){"$_ "+$s.Substring(0,[Math]::Min(76,$s.Length))}}; rg -n '"'position: fixed|sticky|safe-area' web/app/globals.css web/app/phu-huynh/parent.module.css; Get-Content 'web/app/(child)/viec-hom-nay/page.tsx' -Encoding UTF8 | Select-Object -Skip 18 -First 9" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 152ms:
560 ### PH1 · Khung chung và nhận diện — B01c, B05b
562 - **Đầu trang** — Hiện avatar minh họa, biệt danh và nút đổi trẻ nếu có nhiề
563 - **Thanh dưới** — Dùng bốn mục có cả biểu tượng và chữ “Hôm nay”, “Tiến bộ”
564 - **Phân cấp** — Số chính 28–32 px, tiêu đề thẻ 18–20 px, nội dung 16 px, lề
565 - **Màu đề xuất để thử** — Nền kem `#FAFAF7`, chữ xanh than `#20343B`, nút c
566 - **Hình ảnh** — Dùng Lạc ở bản tin và trạng thái trống, biểu tượng cặp sách
568 <a id="ph2"></a>
569 ### PH2 · Hôm nay và “Lạc kể ba mẹ nghe” — B01c, B11b
571 Màn `/phu-huynh`. Trên màn hình đầu, ưu tiên yêu cầu hỗ trợ, sau đó là việc 
573 | Thứ tự | Nội dung cần hiện | Khi chạm |
574 |---|---|---|
575 | 1. Hồ sơ và ngày | Avatar, tên con, ngày đang xem, lối tắt Giao máy | Đổi 
576 | 2. Cần ba mẹ | Một yêu cầu ưu tiên và số yêu cầu còn lại. Ví dụ “An cần gi
577 | 3. Tóm tắt nhanh | Ba ô có số lớn và nhãn “Cần giúp”, “Chờ ba mẹ”, “Đã xác
578 | 4. Lạc kể ba mẹ nghe | Hình Lạc nhỏ, một quan sát có nguồn, một gợi ý ngắn
579 | 5. Việc và luyện tập | Hiện trước tối đa ba việc, có “Xem tất cả”. Tách “L
581 **Cách tính và viết nội dung**
583 - Đếm mỗi việc một lần theo ngày dự kiến và trạng thái hiện tại. Việc mở lại
584 - Nếu chỉ có ba lần ba mẹ giao việc, hiện “Ba mẹ đã giao 3 việc” và danh sác
585 - Ví dụ khi có sự kiện tự báo và chưa xác nhận, dùng “An báo đã chuẩn bị cặp
586 - Dùng câu mẫu từ sự kiện được phép ở B11. Khi chỉ có dữ liệu trên thiết bị,
587 - **Lần đầu** — Lạc cầm cặp, câu “Thử giao cho An việc chuẩn bị cặp tối nay”
589 <a id="ph3"></a>
590 ### PH3 · Giao việc và phản hồi — B07a, B07b
592 1. Tại `/phu-huynh/giao-viec`, đưa hai lựa chọn có hình “Chuẩn bị cặp” và “H
593 2. Điền sẵn mẫu cặp từ checklist hiện có. Cho sửa, thêm hoặc bỏ bước. Chọn n
594 3. Giữ “Giao cho An” làm nút chính, “Lưu nháp” làm nút phụ. Khi đang gửi, ch
595 4. Tại `/phu-huynh/viec/[id]`, đặt trạng thái, người báo, thời gian và bước 
596 5. Đưa lời động viên mẫu như “Cảm ơn con đã chủ động!” cạnh ô nhắn. Chạm mẫu
598 <a id="ph4"></a>
599 ### PH4 · Tiến bộ — B01c, B17f khi được duyệt
601 Tại `/phu-huynh/tien-bo`, thiết kế riêng từng trạng thái. Bản mẫu B01 dùng s
603 | Trạng thái | Nội dung và hành động |
604 |---|---|
605 | Đang tắt lưu tiến bộ | Minh họa Lạc chăm mầm cây, giải thích ngắn việc học
606 | Đã bật, chưa có quan sát | Giải thích khi nào có dữ liệu. Không vẽ biểu đồ
607 | Ít quan sát | Hiện từng lần có nguồn, thời điểm và mức trợ giúp. Chưa kết 
608 | Đủ bằng chứng theo B17 | Cho chọn 7 hoặc 30 ngày nếu nguồn hỗ trợ. Biểu đồ
609 | Thu hồi quyền hoặc đổi trẻ | Bỏ ngay biểu đồ, số liệu và gợi ý cũ. Bỏ qua 
611 Giữ bản tóm tắt bằng chữ cho người dùng trình đọc màn hình. Không xếp hạng, 
613 <a id="ph5"></a>
614 ### PH5 · Gia đình, tài khoản và giao máy — B05b, B05c
616 - **Gia đình** tại `/phu-huynh/ho-so` — Nhóm theo “Hồ sơ của con”, “Thiết bị
617 - **Giao máy** tại `/phu-huynh/giao-may` — Đặt hai lựa chọn có minh họa trên
618 - **Đổi vai** — Chỉ chuyển giao sau khi máy chủ xác nhận đúng hồ sơ. Khi lỗi
620 <a id="kiem-ba-me"></a>
621 ### Bảng kiểm trước khi bàn giao
623 Chạy trên 360 × 780 và 390 × 844 px với dữ liệu giả. Kiểm thêm màn hình rộng
625 | Ca kiểm | Kết quả cần thấy |
626 |---|---|
627 | Mở lần đầu, sau đó giao ba việc | Có lối chọn mẫu ngay khi trống. Sau khi 
628 | Một việc cần giúp, một việc tự báo | Yêu cầu giúp và nút mở hiện trước khi
629 | Gửi lời nhắn → xác nhận → mở lại → tải lại | Lời nhắn không làm tăng số đã
630 | Đổi trẻ hoặc ngày lúc mạng chậm | Không chớp dữ liệu cũ, không nhận nhầm k
631 | Dùng máy chung và máy riêng | Thấy cả hai lựa chọn trước khi cuộn. Nhánh d
632 | Tên hoặc tiêu đề dài, phóng to chữ, dùng bàn phím | Không tràn ngang, khôn
634 **Mục tiêu quan sát ở B01e** — Cho phụ huynh xem màn Hôm nay trong 5 giây rồ
636 **Để xem xét sau** — Bản tin tuần, AI tự đề xuất các bước, giao việc lặp lại
638 <a id="ux-be"></a>
639 ## Giao diện của bé 8–12 tuổi · Hướng dẫn triển khai từng màn
641 **Bắt đầu từ điện thoại 360 × 780 px.** Khi mở Nhà, bé cần nhìn ra hai việc 
643 ### Thứ tự code và phạm vi bàn giao
645 BE01–BE18 là các bước trong tài liệu này, không phải mã để chạy harness. Mỗi
649 | 1 | [BE01–04 · Khung và Nhà](#be-nha) | B01c, B05b | Mở Nhà, chuyển bốn mụ
650 | 2 | [BE05 · Nhập và xác nhận đề](#be-de) | B10j, B10b, B10c | Gõ, chụp hoặ
651 | 3 | [BE06–07 · Việc và cặp sách](#be-viec) | B07a, B07b, B09a/b | Làm việc
652 | 4 | [BE08–13 · Học từng bước](#be-toan) | B10c, B10d, T02–T06 | Trả lời đú
653 | 5 | [BE14–17 · Của tớ và gia đình](#be-gia-dinh) | B07a, B11b, B17f, T07, 
654 | 6 | [BE18 · Kiểm tra](#be-kiem) | B01e, B07b, B15 | Chạy ca kiểm, lưu kết 
656 **Ranh giới triển khai.** Dùng dữ liệu giả ở B01. Khi tích hợp, giữ hợp đồng
659 ### BE01–04 · Khung chung, trang Nhà và Lạc
661 **BE01 · Tạo bộ kiểu riêng cho trẻ.** Bắt đầu ở `web/app/(child)/layout.tsx`
672 **BE02 · Dựng thanh điều hướng trước, sau đó thay bố cục `web/app/(child)/pa
701 **BE03 · Dùng hình Lạc đúng lúc.** Tái sử dụng `web/components/Lac.tsx` và b
703 **BE04 · Viết câu thoại theo tuổi.** Dùng nhóm tuổi đã khai báo. Bé 8–9 tuổi
705 **Kiểm xong lượt 1** — Trên 360 px, thấy đường hỏi bài và việc ưu tiên trước
708 ### BE05 · Hỏi bài, camera và xác nhận đề
721 **Kiểm xong lượt 2** — Từ Nhà thử camera được cấp, bị từ chối, ảnh mờ, ảnh h
724 ### BE06–07 · Việc hôm nay, soạn cặp và xin giúp
726 **BE06 · Làm theo thứ tự danh sách → chi tiết → bước → báo xong.** Điểm sửa 
745 **BE07 · Phân biệt tìm người lớn ở gần với gửi yêu cầu.** Hiển thị tác dụng 
755 **Kiểm xong lượt 3** — Mở cùng một việc trước và sau “Bắt đầu”, kiểm yêu cầu
758 ### BE08–13 · Giải Toán từng bước và phản hồi của Lạc
760 **BE08 · Dựng khung học trước khi thêm minh họa.** Trong `web/app/(child)/ho
777 **BE09 · Chỉ dựng hình khi kiểm được dữ kiện.** Dùng mẫu đã duyệt, đúng phép
779 **BE10 · Ca dựng giao diện 13 + 4.** Dùng bài ôn giả đã có để thử bố cục. Đâ
784 | Chọn phép tính | Chạm “+ Cộng”, “− Trừ” hoặc “× Nhân” | Nút có ký hiệu lớn
788 **BE11 · Phản hồi theo đúng bước.** Chọn trừ ở câu trên → “An được tặng thêm
790 **BE12 · Tách khoảnh khắc hoàn thành khỏi câu kế tiếp.** Sau khi đúng, hiện 
792 **BE13 · Thử X1 và X2 theo [22](../22-hanh-trinh-kham-pha.md).** Chỉ dùng dữ li
798 **Kiểm xong lượt 4** — Chạy đúng từ đầu, sai phép tính, sai kết quả, mở lời 
801 ### BE14–17 · Của tớ, lời nhắn và kết nối với ba mẹ
803 **BE14 · Của tớ.** Sửa `web/app/(child)/tien-bo/page.tsx` và nhánh `role="ch
813 **BE15 · Thư từ ba mẹ.** Dùng `task.feedback` tại `viec-hom-nay/[id]/page.ts
815 **BE16 · Đối chiếu hai vai.** Chạy bằng một gia đình giả có hai trẻ. So sánh
826 **BE17 · Đọc hướng dẫn là nhánh tùy chọn.** Chưa bật giọng nói ở bản cơ bản.
829 ### BE18 · Bảng kiểm để bàn giao từng lượt
831 **Chuẩn bị.** Dùng dữ liệu tổng hợp cho một bé 9 tuổi và một bé 11 tuổi, một
833 | Ca | Thao tác tái hiện | Đạt khi |
834 |---|---|---|
835 | 01 · Nhà | Vào lần đầu, thêm việc, tạm nghỉ, quay về Nhà | Hai lối chính d
836 | 02 · Quyền | Tắt lần lượt ảnh, hướng dẫn, tiến bộ và cờ ôn | Không có nút 
837 | 03 · Đề | Từ chối camera → gõ đề. Lần khác chọn ảnh hai câu → chọn câu → s
838 | 04 · Sai rồi đúng | Với 13 + 4, chọn trừ, chọn lại cộng, nhập 17 | Câu hỏi
839 | 05 · Hỗ trợ | Xin giúp trước khi bắt đầu, sau khi bắt đầu, khi mất mạng và
840 | 06 · Cặp | Thử mẫu, nghỉ, làm tiếp, kết thúc. Mở việc thật và thử báo khi 
841 | 07 · Gia đình | Gửi lời nhắn, đọc, tự báo, xác nhận, mở lại | Khớp bảng BE
842 | 08 · Riêng tư | Đổi hồ sơ khi đang tải, quay lại bằng trình duyệt, thử phi
843 | 09 · Khả năng tiếp cận | Chỉ dùng phím, mở bàn phím số, tăng chữ 200%, giả
844 | 10 · Thử nghiệm | Tắt tính năng thử, sau đó chạy từng ca X1 và X2 bằng mẫu
846 **Kiểm tự động đề xuất.** Từ `web/`, chạy `npm run typecheck`, `npm test` và
848 **Quan sát B01e.** Sau khi có đồng ý phù hợp, thử riêng hai nhóm tuổi. Không
850 **Mẫu bàn giao mỗi lượt** — Mã BE và phiếu gốc · tệp đã sửa · trạng thái đầu
web/app/phu-huynh/parent.module.css:113:.actionBar { position: sticky; bottom: calc(4.75rem + env(safe-area-inset-bottom)); z-index: 5; display: flex; gap: 8px; padding: 10px 0; background: linear-gradient(to top, #fafaf7 75%, rgba(250, 250, 247, 0)); }
web/app/globals.css:130:.parent-nav { position: fixed; inset: auto 0 0 0; z-index: 30; display: flex; justify-content: space-around; gap: 2px; padding: 6px 6px calc(6px + env(safe-area-inset-bottom)); background: #fff; border-top: 1px solid var(--line); }
web/app/globals.css:134:.parent-main { padding: 14px 14px calc(84px + env(safe-area-inset-bottom)); width: 100%; min-width: 0; margin-inline: auto; max-width: 1100px; }
web/app/globals.css:145:  .parent-nav { position: sticky; inset: 0 auto auto 0; top: 0; height: 100dvh; flex-direction: column; justify-content: flex-start; gap: 6px; padding: 16px 12px; border-top: 0; border-right: 1px solid var(--line); }
web/app/globals.css:204:/* Thanh dưới nằm trong luồng (sticky) thay vì fixed: cuối trang luôn có chỗ cho nó, kể cả khi phóng to chữ. */
web/app/globals.css:207:.parent-nav { order: 2; position: sticky; inset: auto 0 0 0; bottom: 0; flex: none; gap: 4px; padding: 6px 8px calc(6px + env(safe-area-inset-bottom)); box-shadow: 0 -2px 10px rgba(32, 52, 59, .08); }
web/app/globals.css:246:  .shell .panel.open { display: flex; position: fixed; inset: 0 0 0 auto; width: min(320px, 90vw); background: var(--bg); padding: 16px; z-index: 20; box-shadow: -10px 0 40px rgba(60, 20, 10, .2); }
web/app/globals.css:254:  .rail { order: 2; flex-direction: row; justify-content: space-around; align-items: stretch; gap: 2px; padding: 6px 4px calc(6px + env(safe-area-inset-bottom)); background: #fff; border-top: 1px solid var(--line); }
web/app/globals.css:269:  .parent-nav { order: 0; position: sticky; top: 0; bottom: auto; height: 100dvh; align-self: flex-start; width: 76px; flex-direction: column; justify-content: flex-start; border-top: 0; border-right: 1px solid var(--line); overflow-y: auto; padding: 6px 4px; }
web/app/globals.css:356:.shell .rail { order: 2; display: flex; flex-direction: row; align-items: stretch; justify-content: space-around; gap: 4px; padding: 6px 8px calc(6px + env(safe-area-inset-bottom)); background: #fff; border-top: 1px solid var(--line); box-shadow: 0 -2px 10px rgba(37, 54, 83, .06); }
  const groups = [
    { title: "Đang làm", items: visible.filter((t) => t.status === "in_progress") },
    { title: "Cần làm hôm nay", items: visible.filter((t) => t.status === "assigned" && t.dueDate <= now) },
    { title: "Con đã báo · Chờ ba mẹ xem", items: visible.filter((t) => t.status === "child_reported_done") },
    { title: "Ba mẹ đã xác nhận", items: visible.filter((t) => t.status === "parent_confirmed") },
    { title: "Sắp tới", items: visible.filter((t) => t.status === "assigned" && t.dueDate > now) },
  ].filter((g) => g.items.length);

  return (

codex
Mình đã kiểm tra kích thước tệp. Năm ảnh phía bé đều cao 844 px, nên chỉ xác nhận được phần nhìn thấy. Mã cũng cho thấy số 5 ở Nhà bé tính cả việc cũ, còn ba ô của ba mẹ bỏ sót việc chưa cần can thiệp. Mình sẽ tách rõ phạm vi đếm trong đặc tả.
exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command '$d=Get-Content docs/23-chia-task.md -Encoding UTF8; 659..826 | ForEach-Object { $s=$d[$_-1]; if($s -match '"'BE\\d|"'^#|''^'"\\*\\*' -or "'$_ -eq 676){"$_ "+$s.Substring(0,[Math]::Min(80,$s.Length))}}; $d[607]; rg -n '"'history|local_day|counted|slice' web/server/learning/profile.ts; rg -n 'overflow|height' web/app/globals.css | Select-String 'shell|child-main'; rg -n 'Khi bật|Khi tắt|checkbox' web/app/phu-huynh/_components/consent.tsx; Get-Content web/lib/lesson.ts | Select-Object -Skip 145 -First 9; rg -n '0.3|B17' docs/09-decisions-and-open-questions.md | Select-Object -First 2" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 exited 1 in 202ms:
659 ### BE01–04 · Khung chung, trang Nhà và Lạc
661 **BE01 · Tạo bộ kiểu riêng cho trẻ.** Bắt đầu ở `web/app/(child)/layout.tsx`, `w
672 **BE02 · Dựng thanh điều hướng trước, sau đó thay bố cục `web/app/(child)/page.t
676 3. Dựng Nhà theo sơ đồ dưới. Các chiều cao là mốc tham khảo khi dùng chữ mặc địn
701 **BE03 · Dùng hình Lạc đúng lúc.** Tái sử dụng `web/components/Lac.tsx` và bộ ản
703 **BE04 · Viết câu thoại theo tuổi.** Dùng nhóm tuổi đã khai báo. Bé 8–9 tuổi đọc
705 **Kiểm xong lượt 1** — Trên 360 px, thấy đường hỏi bài và việc ưu tiên trước khi
708 ### BE05 · Hỏi bài, camera và xác nhận đề
721 **Kiểm xong lượt 2** — Từ Nhà thử camera được cấp, bị từ chối, ảnh mờ, ảnh hai c
724 ### BE06–07 · Việc hôm nay, soạn cặp và xin giúp
726 **BE06 · Làm theo thứ tự danh sách → chi tiết → bước → báo xong.** Điểm sửa tron
745 **BE07 · Phân biệt tìm người lớn ở gần với gửi yêu cầu.** Hiển thị tác dụng ngay
755 **Kiểm xong lượt 3** — Mở cùng một việc trước và sau “Bắt đầu”, kiểm yêu cầu thự
758 ### BE08–13 · Giải Toán từng bước và phản hồi của Lạc
760 **BE08 · Dựng khung học trước khi thêm minh họa.** Trong `web/app/(child)/hoi-ba
777 **BE09 · Chỉ dựng hình khi kiểm được dữ kiện.** Dùng mẫu đã duyệt, đúng phép toá
779 **BE10 · Ca dựng giao diện 13 + 4.** Dùng bài ôn giả đã có để thử bố cục. Đây là
784 | Chọn phép tính | Chạm “+ Cộng”, “− Trừ” hoặc “× Nhân” | Nút có ký hiệu lớn và 
788 **BE11 · Phản hồi theo đúng bước.** Chọn trừ ở câu trên → “An được tặng thêm. Số
790 **BE12 · Tách khoảnh khắc hoàn thành khỏi câu kế tiếp.** Sau khi đúng, hiện Lạc 
792 **BE13 · Thử X1 và X2 theo [22](../22-hanh-trinh-kham-pha.md).** Chỉ dùng dữ liệu g
798 **Kiểm xong lượt 4** — Chạy đúng từ đầu, sai phép tính, sai kết quả, mở lời giải
801 ### BE14–17 · Của tớ, lời nhắn và kết nối với ba mẹ
803 **BE14 · Của tớ.** Sửa `web/app/(child)/tien-bo/page.tsx` và nhánh `role="child"
813 **BE15 · Thư từ ba mẹ.** Dùng `task.feedback` tại `viec-hom-nay/[id]/page.tsx`. 
815 **BE16 · Đối chiếu hai vai.** Chạy bằng một gia đình giả có hai trẻ. So sánh với
826 **BE17 · Đọc hướng dẫn là nhánh tùy chọn.** Chưa bật giọng nói ở bản cơ bản. Khi
| Đủ bằng chứng theo B17 | Cho chọn 7 hoặc 30 ngày nếu nguồn hỗ trợ. Biểu đồ cột ghi rõ đơn vị và ngày. Dưới biểu đồ hiện từng bước, ví dụ “Tự chọn phép tính 3 trong 5 lần quan sát”, có lối xem từng lần và báo sai |
27:  local_day: string;
33:  counted: boolean;
50:  history: HistoryEntry[];
68:  observed_at: number; local_day: string; is_current: number; seq: number; stopped_by_child?: number;
71:const addDays = (day: string, n: number): string => new Date(Date.parse(`${day}T00:00:00Z`) + n * DAY_MS).toISOString().slice(0, 10);
78:  const entry = (r: Row, counted: boolean, drop?: DropReason): HistoryEntry => ({
79:    observation_id: r.id, local_day: r.local_day, indicator: r.indicator, first_try: r.initial_outcome, after_help: r.post_outcome, support_level: r.support_level,
80:    source: r.source, counted, ...(drop ? { drop_reason: drop } : {}), item_key: r.item_key, stopped_by_child: !!r.stopped_by_child,
83:  const history: HistoryEntry[] = [];
88:    if (r.source === "supporting") { history.push(entry(r, false)); continue; }
89:    if (seenItem.has(r.item_key)) { history.push(entry(r, false, "repeat_item")); continue; }
90:    if (seenVariant.has(r.variant_group)) { history.push(entry(r, false, "repeat_variant")); continue; }
94:  const kept = candidates.slice(-rule.maxSample);
95:  for (const r of candidates.slice(0, candidates.length - kept.length)) history.push(entry(r, false, "over_cap"));
96:  for (const r of kept) history.push(entry(r, true));
97:  history.sort((x, y) => (rowsById(sorted, x.observation_id) - rowsById(sorted, y.observation_id)));
104:  const days = new Set(independent.map((r) => r.local_day));
111:    due = last.initial_outcome === "correct" ? addDays(last.local_day, rule.spacedDays[Math.min(streak, 3) - 1]) : localDay(asOf, tz);
120:      const last4 = independent.slice(-4).map((r) => r.initial_outcome === "correct");
127:  return { track_id: trackId, status, reason_code: reason, counts: { n, c, r: rr, a }, distinct_items: new Set(kept.map((r) => r.item_key)).size, distinct_days: days.size, streak, due_day: due, open_disputes: openDisputes, history, excluded };
144:      `SELECT ob.id, ob.initial_attempt_id, ob.post_attempt_id, ob.source, ob.validity_status, ob.reason_code, ob.indicator, ob.track_id, ob.item_key, ob.variant_group, ob.initial_outcome, ob.post_outcome, ob.support_level, ob.observed_at, ob.local_day, ob.is_current, op.seq AS seq,
162:          for (const h of t.history)
163:            run(db, "INSERT OR IGNORE INTO lrn_snapshot_sources (family_id, child_id, snapshot_id, observation_id, role) VALUES (?,?,?,?,?)", scope.familyId, scope.childId, id, h.observation_id, h.counted ? "counted" : "context");
169:      ? tracks.map((t) => ({ ...t, history: t.history.map(({ item_key: _i, source_attempt_ids: _s, ...rest }) => rest) }))
175:      skills: view.map((t) => ({ skill_code: t.track_id, evidence_level: t.counts.n > 0 ? ("low" as const) : ("none" as const), support_level: t.history.reduce<SupportLevel>((m, h) => (supportRank(h.support_level) > supportRank(m) ? h.support_level : m), "none") })),

89:.shell { display: grid; grid-template-columns: 56px minmax(0, 1fr) 270px; grid-template-rows: minmax(0, 1fr); gap: 
16px; width: min(1320px, 100% - 32px); margin: 16px auto; height: calc(100dvh - 32px); padding: 16px; border-radius: 
32px; background: rgba(255, 255, 255, .55); border: 1px solid #fff; box-shadow: var(--shadow); }
252:  .shell { display: flex; flex-direction: column; width: 100%; height: 100dvh; margin: 0; padding: 0; gap: 0; 
border-radius: 0; border: 0; }
323:.shell h1, .gate h1 { font-size: 1.625rem; line-height: 1.31; }
324:.shell h2, .gate h2 { font-size: 1.25rem; line-height: 1.3; }
325:.shell .small, .gate .small { font-size: 1rem; line-height: 1.4; }
327:.shell .btn, .gate .btn { border-radius: 18px; border: 2px solid var(--red-600); color: var(--red-600); 
background: #fff; font-size: 1.0625rem; min-height: 48px; }
329:.shell .btn.primary, .gate .btn.primary { min-height: 56px; background: var(--red-600); color: #fff; border-color: 
var(--red-600); }
336:.shell .option { border: 2px solid #b8c4d6; border-radius: 16px; min-height: 56px; font-size: 1.0625rem; }
344:.shell .question { font-size: 1.3125rem; line-height: 1.38; background: #fff; border: 2px solid var(--gold-500); 
border-radius: 18px; padding: 14px 16px; }
347:.shell .bubble { border: 2px solid var(--line); font-size: 1.125rem; line-height: 1.5; }
353:.shell { display: flex; flex-direction: column; width: 100%; height: 100dvh; margin: 0; padding: 0; gap: 0; 
border-radius: 0; border: 0; box-shadow: none; background: var(--bg); }
354:.shell .main { flex: 1; min-height: 0; overflow-y: auto; border-radius: 0; border: 0; background: transparent; 
padding: 16px; }
361:.shell .rail-label { display: block; font-size: .875rem; line-height: 1.25; max-width: 100%; overflow: hidden; 
text-overflow: ellipsis; white-space: nowrap; }
371:  .shell .rail { order: 0; flex-direction: column; justify-content: flex-start; width: 84px; overflow-y: auto; 
padding: 6px 4px; border-top: 0; border-right: 1px solid var(--line); }
397:.shell .page-head .icon-btn { width: 48px; height: 48px; border: 2px solid var(--line); }
419:.shell .input.num-input { font-size: 1.5rem; font-weight: 700; min-height: 60px; text-align: center; }
7:    off: "Khi tắt: con vẫn xem việc ba mẹ giao, nhưng Lạc không hướng dẫn hỏi bài." },
10:    off: "Khi tắt: con nhập đề bằng chữ, không gửi ảnh được." },
13:    off: "Khi tắt: không ghi thêm và không hiển thị hồ sơ." },
22:          <input type="checkbox" checked={value[p.key]} disabled={disabled} onChange={(e) => onChange(p.key, e.target.checked)} />
25:            <span className="small block"><b>Khi bật:</b> {p.use}</span>
26:            <span className="small block"><b>Khi tắt:</b> {((t) => t.charAt(0).toUpperCase() + t.slice(1))(p.off.replace(/^Khi tắt:\s*/, ""))}</span>
export function uniqueHistory(tracks: ProfileTrack[]): (ProfileHistory & { track_id: string })[] {
  const seen = new Set<string>();
  const out: (ProfileHistory & { track_id: string })[] = [];
  for (const t of tracks) for (const h of t.history) if (!seen.has(h.observation_id)) { seen.add(h.observation_id); out.push({ ...h, track_id: t.track_id }); }
  return out.sort((a, b) => b.local_day.localeCompare(a.local_day));
}
/** MÃ´ táº£ má»™t dÃ²ng Dáº¥u chÃ¢n (X3): bÆ°á»›c, má»©c giÃºp, nguá»“n. KhÃ´ng gÃ¡n tÃ­nh cÃ¡ch hay xu hÆ°á»›ng. NÃ³i rÃµ khi con dá»«ng giá»¯a chá»«ng. */
export function footprint(h: ProfileHistory & { track_id: string }): string {
  const step = stepOf(h.track_id);
3:Cập nhật: 18/12/2026. Đây là nguồn trạng thái quyết định. Đặc tả 0.3 là đề xuất sau rà soát tài liệu, chưa tự động trở thành quyết định đã phê duyệt.
12:| D04 | MVP thể hiện học tập, việc nhà, kết nối phụ huynh | Phạm vi ban đầu; 0.3 đề xuất độ sâu khác nhau và hồ sơ Toán P0 giới hạn, cần chốt |



exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "(Get-Content docs/23-chia-task.md -Encoding UTF8)[607,695,696,697,803,804,805,806,807,808,809,810]; rg -n 'history|local_day|counted|slice' web/server/learning/profile.ts; rg -n 'summary|study_sessions' web/server -g '*.ts' | Select-Object -First 10; rg -n 'pose|type' web/components/Lac.tsx | Select-Object -First 7" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 134ms:
| Đủ bằng chứng theo B17 | Cho chọn 7 hoặc 30 ngày nếu nguồn hỗ trợ. Biểu đồ cột ghi rõ đơn vị và ngày. Dưới biểu đồ hiện từng bước, ví dụ “Tự chọn phép tính 3 trong 5 lần quan sát”, có lối xem từng lần và báo sai |
4. Thay ô nhập lớn và nút máy bay giấy rời bằng cụm trên. “Gõ đề bài” mở ô nhập ở Hỏi bài. Không chuyển nội dung đề qua URL, nhật ký hoặc dữ liệu phân tích. Dùng lối vào ảnh hiện có `?anh=chup` và `?anh=chon`. Nếu trình duyệt cần thao tác trực tiếp, hiện ngay nút mở camera, tránh trang trung gian chỉ chứa hướng dẫn.
5. Chọn thẻ việc theo thứ tự đang làm hoặc tạm dừng → đã giao đến hạn → chờ ba mẹ. Trong cùng nhóm ưu tiên ngày sớm hơn. Dùng cùng tập việc hiển thị ở trang Việc. Việc quá hạn ghi ngày thật. Thẻ chỉ mở đúng việc, không tự bắt đầu. Khi trống, giữ đường dẫn “Xem việc” gọn và dùng chỗ còn lại cho bài mẫu. Khi tải lỗi, hiện “Chưa xem được việc · Thử lại”.
6. “Ôn Toán” chỉ trỏ đến `/tien-bo#on-tap` khi mục ôn thực sự hiển thị. Trong chế độ API kiểm tra `NEXT_PUBLIC_LAC_REVIEW`. Nếu tắt, thay bằng “Xem đề mẫu” ở Hỏi bài khi được phép, hoặc ẩn ô. “Tự soạn cặp” mở `/chuan-bi-cap`. Không tạo việc mới khi chạm.

| Dữ liệu | Cách hiển thị |
|---|---|
| Tắt lưu tiến bộ | Hình Lạc và “Ba mẹ đang tắt lưu tiến bộ.” Giữ các hoạt động còn quyền. Không cho bé tự bật quyền, không hiện lại số liệu cũ |
| Đã bật, chưa có lần thử | “Khi con thử một bài, các bước sẽ hiện ở đây.” Có nút Hỏi bài nếu được phép. Không dùng điểm 0 hoặc biểu đồ giả |
| Mới có một lần | Dẫn bằng sự kiện “Con đã chọn đúng phép cộng 1 lần” nếu có căn cứ. Nếu chỉ có số lần thử thì ghi số lần thử. Không đặt “Chưa đủ dữ liệu” làm tiêu đề. Không kết luận thành thạo |
| Có nhiều bước | Mỗi thẻ gồm hình, tên bước, một dòng ghi nhận và “Xem lần làm”. Mở rộng mới hiện mức giúp, thời điểm, nguồn và báo sai. Giữ bộ lọc trong “Xem thêm”. Không cộng hai bước thành hai bài |
| Đang tải, lỗi, mất quyền | Phân biệt khung chờ với lỗi có “Thử lại”. Đổi trẻ hoặc bị thu hồi thì bỏ ngay nội dung cũ và bỏ qua phản hồi muộn |
27:  local_day: string;
33:  counted: boolean;
50:  history: HistoryEntry[];
68:  observed_at: number; local_day: string; is_current: number; seq: number; stopped_by_child?: number;
71:const addDays = (day: string, n: number): string => new Date(Date.parse(`${day}T00:00:00Z`) + n * DAY_MS).toISOString().slice(0, 10);
78:  const entry = (r: Row, counted: boolean, drop?: DropReason): HistoryEntry => ({
79:    observation_id: r.id, local_day: r.local_day, indicator: r.indicator, first_try: r.initial_outcome, after_help: r.post_outcome, support_level: r.support_level,
80:    source: r.source, counted, ...(drop ? { drop_reason: drop } : {}), item_key: r.item_key, stopped_by_child: !!r.stopped_by_child,
83:  const history: HistoryEntry[] = [];
88:    if (r.source === "supporting") { history.push(entry(r, false)); continue; }
89:    if (seenItem.has(r.item_key)) { history.push(entry(r, false, "repeat_item")); continue; }
90:    if (seenVariant.has(r.variant_group)) { history.push(entry(r, false, "repeat_variant")); continue; }
94:  const kept = candidates.slice(-rule.maxSample);
95:  for (const r of candidates.slice(0, candidates.length - kept.length)) history.push(entry(r, false, "over_cap"));
96:  for (const r of kept) history.push(entry(r, true));
97:  history.sort((x, y) => (rowsById(sorted, x.observation_id) - rowsById(sorted, y.observation_id)));
104:  const days = new Set(independent.map((r) => r.local_day));
111:    due = last.initial_outcome === "correct" ? addDays(last.local_day, rule.spacedDays[Math.min(streak, 3) - 1]) : localDay(asOf, tz);
120:      const last4 = independent.slice(-4).map((r) => r.initial_outcome === "correct");
127:  return { track_id: trackId, status, reason_code: reason, counts: { n, c, r: rr, a }, distinct_items: new Set(kept.map((r) => r.item_key)).size, distinct_days: days.size, streak, due_day: due, open_disputes: openDisputes, history, excluded };
144:      `SELECT ob.id, ob.initial_attempt_id, ob.post_attempt_id, ob.source, ob.validity_status, ob.reason_code, ob.indicator, ob.track_id, ob.item_key, ob.variant_group, ob.initial_outcome, ob.post_outcome, ob.support_level, ob.observed_at, ob.local_day, ob.is_current, op.seq AS seq,
162:          for (const h of t.history)
163:            run(db, "INSERT OR IGNORE INTO lrn_snapshot_sources (family_id, child_id, snapshot_id, observation_id, role) VALUES (?,?,?,?,?)", scope.familyId, scope.childId, id, h.observation_id, h.counted ? "counted" : "context");
169:      ? tracks.map((t) => ({ ...t, history: t.history.map(({ item_key: _i, source_attempt_ids: _s, ...rest }) => rest) }))
175:      skills: view.map((t) => ({ skill_code: t.track_id, evidence_level: t.counts.n > 0 ? ("low" as const) : ("none" as const), support_level: t.history.reduce<SupportLevel>((m, h) => (supportRank(h.support_level) > supportRank(m) ? h.support_level : m), "none") })),
web/server\consent\service.ts:237:  media: [{ table: "uploads", col: "child_id" }, { table: "problem_versions", col: "child_id" }, { table: "study_sessions", col: "child_id" },
web/server\consent\service.ts:248:  if (step === "learning") n += get<{ n: number }>(db, `SELECT COUNT(*) AS n FROM study_events e JOIN study_sessions ss ON ss.id = e.session_id WHERE ss.child_id = ? AND (e.graded_hash IS NOT NULL OR e.graded_outcome IS NOT NULL OR e.graded_step IS NOT NULL OR e.req_hash IS NOT NULL OR ${residualDetailSql("e")})`, a.childId)?.n ?? 0;
web/server\db\migrations.generated.ts:25:    "sql": "-- B10i: kho ảnh đề, phiên bản đề đã xác nhận, phiên hỏi bài. Ảnh lưu trên đĩa (LAC_MEDIA_DIR), DB chỉ giữ tên tệp ngẫu nhiên.\nCREATE TABLE uploads (\n  id                 TEXT PRIMARY KEY,\n  family_id          TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,\n  child_id           TEXT NOT NULL REFERENCES children(id) ON DELETE CASCADE,\n  session_id         TEXT NOT NULL,\n  access_epoch       INTEGER NOT NULL,\n  status             TEXT NOT NULL CHECK (status IN ('pending','quarantined','verified','rejected','expired')),\n  declared_mime      TEXT NOT NULL,\n  mime               TEXT,\n  size_bytes         INTEGER NOT NULL CHECK (size_bytes > 0),\n  sha256             TEXT,\n  file_name          TEXT,\n  error_code         TEXT,\n  extraction_version INTEGER NOT NULL DEFAULT 0,\n  extraction_json    TEXT,\n  problem_key        TEXT,\n  idempotency_key    TEXT,\n  created_at         INTEGER NOT NULL,\n  expires_at         INTEGER NOT NULL,\n  verified_at        INTEGER\n);\nCREATE INDEX idx_uploads_child ON uploads(child_id, created_at);\nCREATE INDEX idx_uploads_expiry ON uploads(expires_at);\nCREATE UNIQUE INDEX idx_uploads_idem ON uploads(child_id, idempotency_key) WHERE idempotency_key IS NOT NULL;\n\nCREATE TABLE problem_versions (\n  id           TEXT PRIMARY KEY,\n  family_id    TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,\n  child_id     TEXT NOT NULL REFERENCES children(id) ON DELETE CASCADE,\n  problem_key  TEXT NOT NULL,\n  version      INTEGER NOT NULL CHECK (version >= 1),\n  upload_id    TEXT REFERENCES uploads(id) ON DELETE SET NULL,\n  source       TEXT NOT NULL CHECK (source IN ('photo','text')),\n  status       TEXT NOT NULL CHECK (status IN ('current','superseded')),\n  content_json TEXT NOT NULL,\n  access_epoch INTEGER NOT NULL,\n  created_at   INTEGER NOT NULL,\n  expires_at   INTEGER NOT NULL,\n  UNIQUE (problem_key, version)\n);\nCREATE UNIQUE INDEX idx_problem_current ON problem_versions(problem_key) WHERE status = 'current';\nCREATE INDEX idx_problem_child ON problem_versions(child_id);\n\nCREATE TABLE problem_results (\n  id              TEXT PRIMARY KEY,\n  problem_key     TEXT NOT NULL,\n  problem_version INTEGER NOT NULL,\n  child_id        TEXT NOT NULL REFERENCES children(id) ON DELETE CASCADE,\n  kind            TEXT NOT NULL,\n  payload_json    TEXT NOT NULL,\n  status          TEXT NOT NULL CHECK (status IN ('valid','invalidated')),\n  created_at      INTEGER NOT NULL,\n  FOREIGN KEY (problem_key, problem_version) REFERENCES problem_versions(problem_key, version) ON DELETE CASCADE\n);\n\nCREATE TABLE study_sessions (\n  id              TEXT PRIMARY KEY,\n  family_id       TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,\n  child_id        TEXT NOT NULL REFERENCES children(id) ON DELETE CASCADE,\n  problem_key     TEXT NOT NULL,\n  problem_version INTEGER NOT NULL,\n  status          TEXT NOT NULL CHECK (status IN ('active','ended')),\n  next_seq        INTEGER NOT NULL DEFAULT 1,\n  access_epoch    INTEGER NOT NULL,\n  started_at      INTEGER NOT NULL,\n  ended_at        INTEGER,\n  expires_at      INTEGER NOT NULL\n);\nCREATE INDEX idx_study_child ON study_sessions(child_id, status);\n\n-- Thứ tự sự kiện do server gán (seq), không tin đồng hồ hay thứ tự của client. detail chỉ là mã ngắn, không chứa nội dung chat.\nCREATE TABLE study_events (\n  session_id      TEXT NOT NULL REFERENCES study_sessions(id) ON DELETE CASCADE,\n  seq             INTEGER NOT NULL,\n  type            TEXT NOT NULL CHECK (type IN ('started','hint','attempt','solution_viewed','stopped','problem_edited')),\n  problem_version INTEGER NOT NULL,\n  detail          TEXT,\n  created_at      INTEGER NOT NULL,\n  PRIMARY KEY (session_id, seq)\n);\n\n-- Khóa ghép phòng thủ lớp hai: child phải thuộc family ghi trong dòng.\nCREATE TRIGGER uploads_child_family BEFORE INSERT ON uploads\nWHEN NOT EXISTS (SELECT 1 FROM children WHERE id = NEW.child_id AND family_id = NEW.family_id)\nBEGIN SELECT RAISE(ABORT, 'child_family_mismatch'); END;\nCREATE TRIGGER problems_child_family BEFORE INSERT ON problem_versions\nWHEN NOT EXISTS (SELECT 1 FROM children WHERE id = NEW.child_id AND family_id = NEW.family_id)\nBEGIN SELECT RAISE(ABORT, 'child_family_mismatch'); END;\nCREATE TRIGGER study_child_family BEFORE INSERT ON study_sessions\nWHEN NOT EXISTS (SELECT 1 FROM children WHERE id = NEW.child_id AND family_id = NEW.family_id)\nBEGIN SELECT RAISE(ABORT, 'child_family_mismatch'); END;\n",
web/server\db\migrations.generated.ts:97:    "sql": "-- R5-01/02/04: thế hệ bằng chứng đơn điệu theo trẻ thay cho mốc thời gian. Thu hồi/xóa hồ sơ học tập hoặc xóa media tăng thế hệ;\n-- phiên và sự kiện ghi thế hệ lúc tạo. Bằng chứng chỉ được vào hồ sơ khi thế hệ của nó bằng thế hệ hiện hành.\n-- profile_eligible: quyền learning_profile có đang bật lúc TẠO bằng chứng hay không (tách quyền hướng dẫn khỏi quyền lưu bằng chứng).\nCREATE TABLE evidence_generations (\n  child_id   TEXT PRIMARY KEY REFERENCES children(id) ON DELETE CASCADE,\n  family_id  TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,\n  generation INTEGER NOT NULL\n);\nALTER TABLE study_sessions ADD COLUMN generation INTEGER NOT NULL DEFAULT 0;\nALTER TABLE study_sessions ADD COLUMN profile_eligible INTEGER NOT NULL DEFAULT 1;\nALTER TABLE study_events ADD COLUMN generation INTEGER NOT NULL DEFAULT 0;\nALTER TABLE study_events ADD COLUMN profile_eligible INTEGER NOT NULL DEFAULT 1;\n-- Trẻ đã từng có mốc thu hồi (840): mọi phiên/sự kiện hiện có thuộc thế hệ 0 nên bị coi là cũ; thế hệ hiện hành = 1.\nINSERT INTO evidence_generations (child_id, family_id, generation) SELECT child_id, family_id, 1 FROM learning_revocations;\n",
web/server\db\migrations.generated.ts:103:    "sql": "-- R6-01..R6-04: bằng chứng học tập gắn chặt vào LẦN CẤP QUYỀN learning_profile (grant).\n-- Mỗi lần cấp tạo một grant mới; thu hồi đóng grant và tăng thế hệ cùng giao dịch; cấp lại sinh grant khác.\n-- Bằng chứng chỉ đủ điều kiện khi grant_id của nó là grant đang mở và thế hệ khớp.\nCREATE TABLE learning_grants (\n  id            TEXT PRIMARY KEY,\n  child_id      TEXT NOT NULL REFERENCES children(id) ON DELETE CASCADE,\n  family_id     TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,\n  generation    INTEGER NOT NULL,\n  granted_at    INTEGER NOT NULL,\n  closed_at     INTEGER,\n  closed_reason TEXT\n);\n-- Mỗi trẻ tối đa một grant đang mở.\nCREATE UNIQUE INDEX learning_grants_open ON learning_grants(child_id) WHERE closed_at IS NULL;\nALTER TABLE study_sessions ADD COLUMN grant_id TEXT;\nALTER TABLE study_events ADD COLUMN grant_id TEXT;\nALTER TABLE lrn_attempts ADD COLUMN grant_id TEXT;\nALTER TABLE lrn_attempts ADD COLUMN generation INTEGER;\nALTER TABLE lrn_observations ADD COLUMN grant_id TEXT;\nALTER TABLE lrn_observations ADD COLUMN generation INTEGER;\n-- Dữ liệu lịch sử (trước 870) KHÔNG có grant_id: không chứng minh được quyền tại thời điểm tạo nên mặc định không đủ điều kiện\n-- (verify hạ xuống 'supporting', không vào mẫu chuẩn). Chỉ mở grant cho trẻ đang có đồng ý learning_profile để bằng chứng MỚI hợp lệ.\nINSERT INTO learning_grants (id, child_id, family_id, generation, granted_at)\nSELECT lower(hex(randomblob(16))), c.child_id, ch.family_id, COALESCE((SELECT g.generation FROM evidence_generations g WHERE g.child_id = c.child_id), 0), c.updated_at\nFROM consents c JOIN children ch ON ch.id = c.child_id WHERE c.purpose = 'learning_profile' AND c.granted = 1;\n",
web/server\db\migrations.generated.ts:109:    "sql": "-- R7-01..R7-03: mọi ĐƯỜNG ĐỌC bằng chứng đi qua một phạm vi duy nhất (view evidence_in_scope*): grant đang mở của trẻ VÀ thế hệ hiện hành.\r\n-- Phiên bản đề và cơ hội học gắn grant lúc tạo: thu hồi rồi cấp lại sinh cơ hội mới, không dùng lại id cũ.\r\n-- R8-06: khóa ngoại con thiếu chỉ mục khiến mỗi lần xóa một lần thử/quan sát quét toàn bảng con (đo được: gần bậc hai, 20 000 quan sát mất ~50 giây).\r\n-- Chỉ mục này cũng là bắt buộc cho xóa dữ liệu (purge) lúc chạy thật.\r\nCREATE INDEX IF NOT EXISTS lrn_obs_initial_att ON lrn_observations(family_id, child_id, initial_attempt_id);\r\nCREATE INDEX IF NOT EXISTS lrn_obs_post_att ON lrn_observations(family_id, child_id, post_attempt_id);\r\nCREATE INDEX IF NOT EXISTS lrn_disputes_obs ON lrn_disputes(family_id, child_id, observation_id);\r\nCREATE INDEX IF NOT EXISTS lrn_sources_obs ON lrn_snapshot_sources(family_id, child_id, observation_id);\r\nALTER TABLE lrn_problem_versions ADD COLUMN grant_id TEXT;\r\nALTER TABLE lrn_opportunities ADD COLUMN grant_id TEXT;\r\n-- R10-04: phiên học NGUỒN ghi trực tiếp trên từng lần thử (trước đây suy từ lrn_problem_versions.session_id, sai khi hai phiên dùng chung đề).\r\nALTER TABLE lrn_attempts ADD COLUMN session_id TEXT;\r\n-- R11-03: nguồn gốc suy ra được ghi lại bất biến cho MỌI lần thử lịch sử, kể cả dòng trùng bị bỏ nhãn session_id bên dưới (không mất truy vết).\r\nALTER TABLE lrn_attempts ADD COLUMN source_session_hint TEXT;\r\nUPDATE lrn_attempts SET session_id = (SELECT pv.session_id FROM lrn_opportunities o JOIN lrn_problem_versions pv ON pv.id = o.pv_id WHERE o.id = lrn_attempts.opportunity_id)\r\n  WHERE event_seq IS NOT NULL;\r\nUPDATE lrn_attempts SET source_session_hint = session_id WHERE session_id IS NOT NULL;\r\n-- Dữ liệu lịch sử đã trùng (cùng cơ hội, phiên, sự kiện): giữ dòng đầu (rowid nhỏ nhất, tất định), các dòng sau bỏ nhãn session_id (nguồn vẫn còn ở source_session_hint) (không còn bị coi là cùng sự kiện) để chỉ mục duy nhất tạo được.\r\nUPDATE lrn_attempts SET session_id = NULL WHERE session_id IS NOT NULL AND rowid NOT IN (\r\n  SELECT MIN(rowid) FROM lrn_attempts WHERE session_id IS NOT NULL AND event_seq IS NOT NULL GROUP BY opportunity_id, session_id, event_seq);\r\nCREATE UNIQUE INDEX lrn_attempts_event_once ON lrn_attempts(opportunity_id, session_id, event_seq) WHERE session_id IS NOT NULL AND event_seq IS NOT NULL;\r\n\r\n-- Điền grant cho cơ hội: từ quan sát hiện hành (nếu có), nếu không thì từ lần thử đầu có grant. Không có bằng chứng grant thì giữ NULL (ngoài phạm vi).\r\n-- R8-06: dựng bảng tạm có khóa chính một lần quét rồi UPDATE ... FROM (tra khóa chính), thay cho truy vấn con tương quan quét lại bảng cho từng dòng.\r\nCREATE TEMP TABLE _og (oid TEXT PRIMARY KEY, gid TEXT NOT NULL) WITHOUT ROWID;\r\nINSERT INTO _og (oid, gid) SELECT opportunity_id, grant_id FROM lrn_observations WHERE is_current = 1 AND grant_id IS NOT NULL\r\n  ON CONFLICT(oid) DO NOTHING;\r\nINSERT INTO _og (oid, gid) SELECT opportunity_id, grant_id FROM (\r\n    SELECT opportunity_id, grant_id, ROW_NUMBER() OVER (PARTITION BY opportunity_id ORDER BY attempt_no) AS rn FROM lrn_attempts WHERE grant_id IS NOT NULL\r\n  ) WHERE rn = 1\r\n  ON CONFLICT(oid) DO NOTHING;\r\nUPDATE lrn_opportunities SET grant_id = _og.gid FROM _og WHERE _og.oid = lrn_opportunities.id;\r\nDROP TABLE _og;\r\n\r\n-- R8-01: một phiên bản đề lịch sử có thể chứa cơ hội của NHIỀU grant. Tách theo grant: mỗi (phiên bản đề, grant) có một dòng riêng.\r\n-- Dòng gốc giữ cho grant đang mở (nếu có, nếu không thì grant nhỏ nhất); các grant còn lại nhận bản sao đã \"nghỉ hưu\" (problem_version_id gắn #retired:<id>,\r\n-- cùng quy ước với recordObservation) và cơ hội của grant đó được chuyển sang bản sao, nên quan hệ cha-con luôn cùng grant.\r\nCREATE TEMP TABLE _pvg (pv_id TEXT NOT NULL, grant_id TEXT NOT NULL, keep INTEGER NOT NULL DEFAULT 0, new_id TEXT, PRIMARY KEY (pv_id, grant_id)) WITHOUT ROWID;\r\nINSERT INTO _pvg (pv_id, grant_id) SELECT DISTINCT pv_id, grant_id FROM lrn_opportunities WHERE grant_id IS NOT NULL;\r\nUPDATE _pvg SET keep = 1 WHERE (pv_id, grant_id) IN (\r\n  SELECT pv_id, grant_id FROM (\r\n    SELECT x.pv_id, x.grant_id, ROW_NUMBER() OVER (PARTITION BY x.pv_id ORDER BY (g.closed_at IS NULL) DESC, x.grant_id) AS rn\r\n    FROM _pvg x LEFT JOIN learning_grants g ON g.id = x.grant_id\r\n  ) WHERE rn = 1);\r\nUPDATE _pvg SET new_id = lower(hex(randomblob(16))) WHERE keep = 0;\r\nINSERT INTO lrn_problem_versions (id, family_id, child_id, problem_version_id, session_id, source, item_key, variant_group, status, reason_code, created_at, expires_at, grant_id)\r\n  SELECT x.new_id, pv.family_id, pv.child_id, pv.problem_version_id || '#retired:' || x.new_id, pv.session_id, pv.source, pv.item_key, pv.variant_group, pv.status, pv.reason_code, pv.created_at, pv.expires_at, x.grant_id\r\n  FROM _pvg x JOIN lrn_problem_versions pv ON pv.id = x.pv_id WHERE x.keep = 0;\r\nUPDATE lrn_opportunities SET pv_id = _pvg.new_id FROM _pvg WHERE _pvg.keep = 0 AND _pvg.pv_id = lrn_opportunities.pv_id AND _pvg.grant_id = lrn_opportunities.grant_id;\r\nUPDATE lrn_problem_versions SET grant_id = _pvg.grant_id FROM _pvg WHERE _pvg.keep = 1 AND _pvg.pv_id = lrn_problem_versions.id;\r\nDROP TABLE _pvg;\r\n\r\n-- R7-03: dữ liệu dẫn xuất mồ côi (phiên nguồn đã mất VÀ không thuộc grant đang mở) bị xóa. Bằng chứng hợp lệ của grant mở được giữ.\r\n-- Dọn theo CƠ HỘI (sau khi đã tách theo grant): cơ hội mà phiên nguồn đã mất VÀ grant của nó không phải grant đang mở (hoặc NULL).\r\nCREATE TEMP TABLE _orphan_opp (id TEXT PRIMARY KEY) WITHOUT ROWID;\r\nINSERT INTO _orphan_opp (id) SELECT op.id FROM lrn_opportunities op JOIN lrn_problem_versions pv ON pv.id = op.pv_id\r\n  WHERE NOT EXISTS (SELECT 1 FROM study_sessions ss WHERE ss.id = pv.session_id)\r\n    AND NOT EXISTS (SELECT 1 FROM learning_grants g WHERE g.id = op.grant_id AND g.closed_at IS NULL);\r\nCREATE TEMP TABLE _orphan_obs (id TEXT PRIMARY KEY) WITHOUT ROWID;\r\nINSERT INTO _orphan_obs (id) SELECT ob.id FROM lrn_observations ob WHERE ob.opportunity_id IN (SELECT id FROM _orphan_opp);\r\nDELETE FROM lrn_snapshot_sources WHERE observation_id IN (SELECT id FROM _orphan_obs);\r\nDELETE FROM lrn_disputes WHERE observation_id IN (SELECT id FROM _orphan_obs);\r\nDELETE FROM lrn_observations WHERE id IN (SELECT id FROM _orphan_obs);\r\nDELETE FROM lrn_attempts WHERE opportunity_id IN (SELECT id FROM _orphan_opp);\r\nDELETE FROM lrn_opportunities WHERE id IN (SELECT id FROM _orphan_opp);\r\nDELETE FROM lrn_problem_versions WHERE NOT EXISTS (SELECT 1 FROM study_sessions ss WHERE ss.id = lrn_problem_versions.session_id)\r\n  AND NOT EXISTS (SELECT 1 FROM learning_grants g WHERE g.id = lrn_problem_versions.grant_id AND g.closed_at IS NULL);\r\nDROP TABLE _orphan_obs;\r\nDROP TABLE _orphan_opp;\r\n-- Ảnh chụp hồ sơ là dẫn xuất tổng hợp: bỏ để dựng lại từ phạm vi mới.\r\nDELETE FROM lrn_snapshot_sources;\r\nDELETE FROM lrn_snapshots;\r\n\r\n-- Phạm vi bằng chứng: grant đang mở, cùng trẻ, thế hệ của quan sát = thế hệ của grant = thế hệ hiện hành, và cơ hội cùng grant.\r\nCREATE VIEW evidence_in_scope_grants AS\r\n  SELECT g.id AS grant_id, g.child_id, g.generation FROM learning_grants g\r\n  WHERE g.closed_at IS NULL AND g.generation = COALESCE((SELECT e.generation FROM evidence_generations e WHERE e.child_id = g.child_id), 0);\r\nCREATE VIEW evidence_in_scope_problem_versions AS\r\n  SELECT pv.* FROM lrn_problem_versions pv JOIN evidence_in_scope_grants g ON g.grant_id = pv.grant_id AND g.child_id = pv.child_id;\r\nCREATE VIEW evidence_in_scope_opportunities AS\r\n  SELECT op.*, op.rowid AS seq FROM lrn_opportunities op JOIN evidence_in_scope_grants g ON g.grant_id = op.grant_id AND g.child_id = op.child_id\r\n  JOIN evidence_in_scope_problem_versions pv ON pv.id = op.pv_id AND pv.child_id = op.child_id AND pv.grant_id = op.grant_id; -- R8-01: phiên bản đề cha phải cùng grant\r\nCREATE VIEW evidence_in_scope_attempts AS\r\n  SELECT a.* FROM lrn_attempts a JOIN evidence_in_scope_opportunities op ON op.id = a.opportunity_id AND op.grant_id = a.grant_id\r\n  JOIN evidence_in_scope_grants g ON g.grant_id = a.grant_id AND g.generation = a.generation;\r\n-- R9-01: quan sát còn phải chứng minh nguồn của TỪNG lần thử nó tham chiếu (initial/post): lần thử phải nằm trong phạm vi (cùng grant, thế hệ, cùng cơ hội).\r\n-- Quan sát của G2 mà initial_attempt_id trỏ lần thử của G1 (đã thu hồi) bị loại, nên kết quả của quyền cũ không đóng góp vào hồ sơ hiện hành.\r\n-- R10-01: kết quả lưu trên quan sát phải KHỚP lần thử nguồn: không có nguồn thì kết quả phải là 'unobserved'; có nguồn thì bằng đúng outcome của lần thử đó.\r\nCREATE VIEW evidence_in_scope AS\r\n  SELECT ob.*, ob.rowid AS seq FROM lrn_observations ob JOIN evidence_in_scope_opportunities op ON op.id = ob.opportunity_id AND op.grant_id = ob.grant_id\r\n  JOIN evidence_in_scope_grants g ON g.grant_id = ob.grant_id AND g.generation = ob.generation\r\n  WHERE ((ob.initial_attempt_id IS NULL AND ob.initial_outcome = 'unobserved') OR EXISTS (SELECT 1 FROM evidence_in_scope_attempts a WHERE a.id = ob.initial_attempt_id AND a.opportunity_id = ob.opportunity_id AND a.grant_id = ob.grant_id AND a.outcome = ob.initial_outcome))\r\n    AND ((ob.post_attempt_id IS NULL AND ob.post_outcome = 'unobserved') OR EXISTS (SELECT 1 FROM evidence_in_scope_attempts a WHERE a.id = ob.post_attempt_id AND a.opportunity_id = ob.opportunity_id AND a.grant_id = ob.grant_id AND a.outcome = ob.post_outcome));\r\nCREATE VIEW evidence_in_scope_disputes AS\r\n  SELECT d.* FROM lrn_disputes d JOIN evidence_in_scope ob ON ob.id = d.observation_id;\r\n",
web/server\media\purge.ts:15:    // Không dựa vào việc study_sessions còn tồn tại. Ảnh chụp hồ sơ (snapshot) là dẫn xuất tổng hợp nên xóa để dựng lại.
web/server\media\purge.ts:25:    n += run(db, "DELETE FROM study_sessions WHERE child_id = ? AND family_id = ?", o.childId, o.familyId).changes;
web/server\media\service.ts:232:      for (const s of all<{ id: string; next_seq: number }>(db, "SELECT id, next_seq FROM study_sessions WHERE problem_key = ? AND status = 'active'", key)) {
web/server\media\service.ts:234:        run(db, "UPDATE study_sessions SET next_seq = next_seq + 1, problem_version = ? WHERE id = ?", version, s.id);
2:export type LacPose = "avatar" | "welcome" | "hint" | "success";
3:export function Lac({ pose = "welcome", size = 160, className = "" }: { pose?: LacPose; size?: number; className?: string }) {
4:  return <img src={`/lac/${pose}.webp`} alt="" className={`lac ${className}`} style={{ width: size }} />;
7:export function LacSays({ pose = "hint", children, size = 112 }: { pose?: LacPose; children: React.ReactNode; size?: number }) {
10:      <Lac pose={pose} size={size} />

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "rg -n 'history|local_day|counted|slice' web/server/learning/profile.ts; Get-Content -LiteralPath 'web/app/api/summary/[childId]/route.ts' | Select-Object -First 22; Get-Content web/tests/child-home.test.ts -Encoding UTF8 | Select-Object -First 18; rg -n 'name|title|nav' web/app/phu-huynh/layout.tsx | Select-Object -Last 8" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 109ms:
27:  local_day: string;
33:  counted: boolean;
50:  history: HistoryEntry[];
68:  observed_at: number; local_day: string; is_current: number; seq: number; stopped_by_child?: number;
71:const addDays = (day: string, n: number): string => new Date(Date.parse(`${day}T00:00:00Z`) + n * DAY_MS).toISOString().slice(0, 10);
78:  const entry = (r: Row, counted: boolean, drop?: DropReason): HistoryEntry => ({
79:    observation_id: r.id, local_day: r.local_day, indicator: r.indicator, first_try: r.initial_outcome, after_help: r.post_outcome, support_level: r.support_level,
80:    source: r.source, counted, ...(drop ? { drop_reason: drop } : {}), item_key: r.item_key, stopped_by_child: !!r.stopped_by_child,
83:  const history: HistoryEntry[] = [];
88:    if (r.source === "supporting") { history.push(entry(r, false)); continue; }
89:    if (seenItem.has(r.item_key)) { history.push(entry(r, false, "repeat_item")); continue; }
90:    if (seenVariant.has(r.variant_group)) { history.push(entry(r, false, "repeat_variant")); continue; }
94:  const kept = candidates.slice(-rule.maxSample);
95:  for (const r of candidates.slice(0, candidates.length - kept.length)) history.push(entry(r, false, "over_cap"));
96:  for (const r of kept) history.push(entry(r, true));
97:  history.sort((x, y) => (rowsById(sorted, x.observation_id) - rowsById(sorted, y.observation_id)));
104:  const days = new Set(independent.map((r) => r.local_day));
111:    due = last.initial_outcome === "correct" ? addDays(last.local_day, rule.spacedDays[Math.min(streak, 3) - 1]) : localDay(asOf, tz);
120:      const last4 = independent.slice(-4).map((r) => r.initial_outcome === "correct");
127:  return { track_id: trackId, status, reason_code: reason, counts: { n, c, r: rr, a }, distinct_items: new Set(kept.map((r) => r.item_key)).size, distinct_days: days.size, streak, due_day: due, open_disputes: openDisputes, history, excluded };
144:      `SELECT ob.id, ob.initial_attempt_id, ob.post_attempt_id, ob.source, ob.validity_status, ob.reason_code, ob.indicator, ob.track_id, ob.item_key, ob.variant_group, ob.initial_outcome, ob.post_outcome, ob.support_level, ob.observed_at, ob.local_day, ob.is_current, op.seq AS seq,
162:          for (const h of t.history)
163:            run(db, "INSERT OR IGNORE INTO lrn_snapshot_sources (family_id, child_id, snapshot_id, observation_id, role) VALUES (?,?,?,?,?)", scope.familyId, scope.childId, id, h.observation_id, h.counted ? "counted" : "context");
169:      ? tracks.map((t) => ({ ...t, history: t.history.map(({ item_key: _i, source_attempt_ids: _s, ...rest }) => rest) }))
175:      skills: view.map((t) => ({ skill_code: t.track_id, evidence_level: t.counts.n > 0 ? ("low" as const) : ("none" as const), support_level: t.history.reduce<SupportLevel>((m, h) => (supportRank(h.support_level) > supportRank(m) ? h.support_level : m), "none") })),
import { getDb } from "../../../../server/db/index.ts";
import { json, route } from "../../../../server/http.ts";
import { requirePrincipal } from "../../../../server/auth/principal.ts";
import { buildSummary } from "../../../../server/summary/service.ts";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ childId: string }> };

// PhiÃªn tráº» nháº­n 403 (forbidden_role) tá»« requirePrincipal.
export const GET = route<Ctx>(async (req, ctx) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "parent" }, db);
  return json(buildSummary(db, p, (await ctx.params).childId, new URL(req.url).searchParams.get("date") ?? ""));
});
import test from "node:test";
import assert from "node:assert/strict";
import { dueCount, pickPriority } from "../lib/child-home.ts";
import type { Task } from "../lib/tasks.ts";

const mk = (id: string, status: Task["status"], dueDate: string): Task => ({
  id, title: id, kind: "hoc", status, needsHelp: false, paused: false, steps: [], dueDate, version: 1, feedback: [], events: [],
});

test("việc đang làm được ưu tiên hơn việc đã giao và chờ ba mẹ", () => {
  const t = [mk("a", "child_reported_done", "2026-12-20"), mk("b", "assigned", "2026-12-21"), mk("c", "in_progress", "2026-12-22")];
  assert.equal(pickPriority(t, "2026-12-22")?.id, "c");
});
test("cùng nhóm thì ngày sớm hơn trước; việc giao cho ngày sau không được chọn", () => {
  const t = [mk("a", "assigned", "2026-12-22"), mk("b", "assigned", "2026-12-20"), mk("c", "assigned", "2026-12-30")];
  assert.equal(pickPriority(t, "2026-12-22")?.id, "b");
  assert.equal(pickPriority([mk("c", "assigned", "2026-12-30")], "2026-12-22"), undefined);
});
93:        {nav.map((n) => (
95:            <Icon name={n.icon} size={24} /><span>{n.label}</span>
100:            <Icon name="device" size={24} /><span>Màn của con</span>
103:        <div className={`nav-extra stack ${styles.extra}`}>
107:      </nav>
113:            <p className="ph-sub"><span className="ph-role"><Icon name="shield" size={14} />{demo ? "Khu ba mẹ (demo)" : "Khu ba mẹ"}</span></p>
118:              <Icon name="logout" size={18} /><span>Đăng xuất</span>
126:              {kids.map((k) => <option key={k.id} value={k.id}>{k.nickname}</option>)}

codex
# ĐẶC TẢ REDESIGN UX/UI — LẠC

**Mục tiêu thiết kế:** Ba mẹ nhìn 3 giây biết con cần gì. Bé nhìn hình là biết bấm đâu. Mỗi màn hình chỉ có một hành động chính nổi bật.

Đã đối chiếu 10 ảnh, mã giao diện, logic xử lý dữ liệu, `docs/23-chia-task.md` và `docs/reports/demo-lich-su.md`. Đây là đánh giá chỉ đọc, chưa sửa file, chưa chạy kiểm thử trình duyệt.

---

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
tokens used
51,150
# ĐẶC TẢ REDESIGN UX/UI — LẠC

**Mục tiêu thiết kế:** Ba mẹ nhìn 3 giây biết con cần gì. Bé nhìn hình là biết bấm đâu. Mỗi màn hình chỉ có một hành động chính nổi bật.

Đã đối chiếu 10 ảnh, mã giao diện, logic xử lý dữ liệu, `docs/23-chia-task.md` và `docs/reports/demo-lich-su.md`. Đây là đánh giá chỉ đọc, chưa sửa file, chưa chạy kiểm thử trình duyệt.

---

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
