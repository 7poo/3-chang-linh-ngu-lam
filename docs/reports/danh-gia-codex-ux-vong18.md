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
