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
session id: 01a29e5f-5b00-7bf2-9f8b-75dbff9a6488
--------
user
Đánh giá chỉ đọc vòng 16: giao diện mới của dự án (phụ huynh PH1–PH5 và bé BE01–BE18 trong docs/23-chia-task.md từ dòng ~539 đến cuối) cùng tài khoản riêng của bé (web/server/auth/child-account.ts, ADR-009). Đọc docs/reports/ux-ba-me-ket-qua.md và docs/reports/ux-be-ket-qua.md. Kiểm tra bằng đọc mã (web/app/phu-huynh/**, web/app/(child)/**, web/app/vao, web/components/**, web/lib/overview.ts, web/lib/child-home.ts): (1) đúng chỉ dẫn PH/BE chưa, (2) bất biến bảo mật: quyền do server, không đáp án trong client, bé tự báo ≠ xác nhận, cô lập hai phiên phụ huynh/bé, đăng nhập bé không cấp quyền phụ huynh, chống dò PIN, (3) lỗi UX/accessibility rõ ràng. Trả lời tiếng Việt, NGẮN GỌN: kết luận từng nhóm PH1–PH5, BE01–BE18, phát hiện theo mức độ (P0/P1/P2), mức sẵn sàng demo. Không sửa file.

codex
Mình sẽ dùng kỹ năng `companion-review` để đối chiếu yêu cầu PH/BE với mã và hai báo cáo UX. Mình chỉ đọc, giữ nguyên tệp và trạng thái harness.
exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command 'python scripts/harness.py context; python scripts/harness.py status; Get-Content .agents/skills/companion-review/SKILL.md; git status --short' in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 429ms:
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
 M docs/09-decisions-and-open-questions.md
 M docs/23-chia-task.md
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
 M web/components/ui.tsx
 M web/lib/math.ts
 M web/lib/store.tsx
 M web/lib/tasks.ts
 M web/next-env.d.ts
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
?? web/app/phu-huynh/_components/ChildAccountPanel.tsx
?? web/app/phu-huynh/_components/DeletionPanel.tsx
?? web/app/phu-huynh/_components/HandOver.tsx
?? web/app/phu-huynh/_components/PendingDeletions.tsx
?? web/app/phu-huynh/_components/ProgressSummary.tsx
?? web/app/phu-huynh/_components/consent.tsx
?? web/app/phu-huynh/bat-dau/
?? web/app/phu-huynh/giao-may/
?? web/app/vao/
?? web/components/Banners.tsx
?? web/components/ChildGate.tsx
?? web/components/ChildHistory.tsx
?? web/components/ChildLoginForm.tsx
?? web/components/HandBack.tsx
?? web/components/ProfileView.tsx
?? web/e2e/
?? web/instrumentation.ts
?? web/lib/api-client.ts
?? web/lib/api.ts
?? web/lib/child-home.ts
?? web/lib/curriculum.ts
?? web/lib/deletion.ts
?? web/lib/lesson.ts
?? web/lib/math-eval.ts
?? web/lib/overview.ts
?? web/lib/stale.ts
?? web/lib/tab-identity.ts
?? web/lib/text.ts
?? web/scripts/
?? web/server/
?? web/tests/auth.test.ts
?? web/tests/child-home.test.ts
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
?? web/tests/overview.test.ts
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
?? web/tests/tab-identity.test.ts
?? web/tests/tasks.test.ts
?? web/tests/wiring.test.ts

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "Get-Content .agents/skills/companion-review/SKILL.md; rg -n 'PH[1-5]|BE[01][0-9]' docs/23-chia-task.md | Select-Object -Last 35; rg --files docs/adr; rg -n '"'^#|⚠|chưa|Chưa|Còn'"' docs/reports/ux*md; rg -n 'B05|B07|B10' .harness/features.json" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 388ms:
---
name: companion-review
description: Review an AI Companion task against its product criteria and risk boundaries, with reproducible findings and no implementation edits unless fixes are requested.
---

Read task criteria via `python scripts/harness.py context --task TASK_ID`, then inspect its changes and evidence. Use `.harness/prompts/review.md` for reporting. Review is independent of claiming or completing implementation work.

Prioritize cross-family access, child/parent privilege separation, task completion provenance, revoked/deleted memory and unvalidated model outputs when relevant. Cite the trigger, affected file and user-visible consequence for each finding. Distinguish actual test results from untested reasoning.

For an enforced read-only native pass, use `python scripts/harness.py run --provider codex --task TASK_ID --mode review`; it emits a report and does not mark the task complete. A conversation review does not automatically imply a sandbox change, so avoid modifying files in that mode.
569:### PH2 · Hôm nay và “Lạc kể ba mẹ nghe” — B01c, B11b
590:### PH3 · Giao việc và phản hồi — B07a, B07b
599:### PH4 · Tiến bộ — B01c, B17f khi được duyệt
614:### PH5 · Gia đình, tài khoản và giao máy — B05b, B05c
645:BE01–BE18 là các bước trong tài liệu này, không phải mã để chạy harness. Mỗi dòng dưới chỉ ra phiếu phụ trách, nơi sửa và kết quả cần kiểm trước khi ghép. Giữ người kiểm, trạng thái và phụ thuộc của các phiếu gốc. Không tính phần thiết kế lại là đã xong theo dấu tích cũ. Ước lượng lại công sau bản mẫu B01c.
649:| 1 | [BE01–04 · Khung và Nhà](#be-nha) | B01c, B05b | Mở Nhà, chuyển bốn mục, tìm việc và mở Hỏi bài ở hai nhóm tuổi |
650:| 2 | [BE05 · Nhập và xác nhận đề](#be-de) | B10j, B10b, B10c | Gõ, chụp hoặc chọn ảnh, sửa đề, xác nhận đúng phiên bản |
651:| 3 | [BE06–07 · Việc và cặp sách](#be-viec) | B07a, B07b, B09a/b | Làm việc, xin giúp, tạm nghỉ, báo xong và kiểm tra với ba mẹ khi AI tắt |
652:| 4 | [BE08–13 · Học từng bước](#be-toan) | B10c, B10d, T02–T06 | Trả lời đúng, sai, xem gợi ý, kết thúc. Minh họa X1 và Dạy Lạc X2 ở bản thử riêng |
653:| 5 | [BE14–17 · Của tớ và gia đình](#be-gia-dinh) | B07a, B11b, B17f, T07, T14 | Xem lại điều vừa làm, đọc lời nhắn đúng trẻ, đối chiếu trạng thái hai vai |
654:| 6 | [BE18 · Kiểm tra](#be-kiem) | B01e, B07b, B15 | Chạy ca kiểm, lưu kết quả và tách phần chưa đo với trẻ thật |
659:### BE01–04 · Khung chung, trang Nhà và Lạc
661:**BE01 · Tạo bộ kiểu riêng cho trẻ.** Bắt đầu ở `web/app/(child)/layout.tsx`, `web/components/ChildShell.tsx` và `web/app/globals.css`. Đặt biến màu, chữ, khoảng cách dưới phần tử bao khu trẻ. Không đổi toàn cục các lớp dùng chung như `.btn`, `.card`, `.rail` khiến trang ba mẹ đổi theo.
672:**BE02 · Dựng thanh điều hướng trước, sau đó thay bố cục `web/app/(child)/page.tsx`.**
701:**BE03 · Dùng hình Lạc đúng lúc.** Tái sử dụng `web/components/Lac.tsx` và bộ ảnh `web/public/lac`. Trên Nhà dùng `welcome` toàn thân cạnh bàn, sách và cây nhỏ. Trong bài dùng `hint` rộng 64–80 px bên cạnh dữ kiện đang xét. Chỉ dùng `success` khi có kết quả tương ứng. Khi chờ, giữ hình tĩnh và nhãn “Lạc đang đọc đề…”. Nếu thiếu ảnh, chữ và nút vẫn hoạt động. Chuyển cảnh 150–250 ms, chạy một lần, bỏ hiệu ứng với `prefers-reduced-motion`. Không yêu cầu bộ ảnh mới để hoàn tất luồng cơ bản.
703:**BE04 · Viết câu thoại theo tuổi.** Dùng nhóm tuổi đã khai báo. Bé 8–9 tuổi đọc một ý mỗi lượt, ưu tiên chạm. Bé 10–12 tuổi thấy cùng thao tác và có thể mở “Vì sao?”. Khi thiếu tuổi, dùng câu ngắn. Ví dụ ở bước chọn phép tính, hỏi “Có thêm 4 quả. Cam nhiều lên hay ít đi?”. Khi mở giải thích, thêm “Tìm xem đề hỏi tổng hay số còn lại.” Không lặp cùng câu ở tiêu đề, lời Lạc và ghi chú. Giữ thông tin ai được xem dữ liệu ngay tại bước liên quan.
708:### BE05 · Hỏi bài, camera và xác nhận đề
724:### BE06–07 · Việc hôm nay, soạn cặp và xin giúp
726:**BE06 · Làm theo thứ tự danh sách → chi tiết → bước → báo xong.** Điểm sửa trong `web/app/(child)/` gồm `viec-hom-nay/page.tsx`, `viec-hom-nay/[id]/page.tsx`, `viec-hom-nay/StepGuide.tsx` và `chuan-bi-cap/page.tsx`. Đối chiếu hành động với `web/lib/tasks.ts` và kết quả máy chủ.
745:**BE07 · Phân biệt tìm người lớn ở gần với gửi yêu cầu.** Hiển thị tác dụng ngay trên nút trước khi bé bấm.
758:### BE08–13 · Giải Toán từng bước và phản hồi của Lạc
760:**BE08 · Dựng khung học trước khi thêm minh họa.** Trong `web/app/(child)/hoi-bai/page.tsx` giữ đề, trạng thái và hành động của một bước trong cùng vùng nhìn. `flow.ts` và `useLesson.ts` tiếp tục quản lý luồng. Lấy kết quả từ phần kiểm bài hiện có, tránh tạo thêm một cách chấm trong giao diện.
777:**BE09 · Chỉ dựng hình khi kiểm được dữ kiện.** Dùng mẫu đã duyệt, đúng phép toán, đơn vị và phiên bản đề. Tách hình khỏi phần chấm. Nếu thiếu dữ kiện, số quá lớn cho mẫu, phiên bản thay đổi hoặc hình không tải, trở lại đề chữ và gợi ý đã kiểm. Minh họa có mô tả bằng chữ tương đương, không đọc từng hình qua trình đọc màn hình. Không đưa đáp án vào nhãn ẩn trước khi bé chọn xem.
779:**BE10 · Ca dựng giao diện 13 + 4.** Dùng bài ôn giả đã có để thử bố cục. Đây là ví dụ bổ sung, không thay ca bắt buộc của T02–T06.
784:| Chọn phép tính | Chạm “+ Cộng”, “− Trừ” hoặc “× Nhân” | Nút có ký hiệu lớn và chữ. Giữ kích thước vùng chọn khi phản hồi. Nếu sai, đi theo BE11. Nếu đúng, hiện “Con chọn đúng phép cộng” |
788:**BE11 · Phản hồi theo đúng bước.** Chọn trừ ở câu trên → “An được tặng thêm. Số cam tăng hay giảm?” và làm nổi nhóm được tặng. Đã chọn cộng nhưng tính sai → giữ phép cộng, gợi “Thử đếm thêm 4 từ 13 nhé.” Không suy đoán nguyên nhân từ một đáp số. Dùng nội dung đã kiểm, cho thử lại, xem ví dụ, xem cách làm hoặc nghỉ. Chỉ ghi gợi ý khi thực sự hiển thị. Đổi đề phải xóa lựa chọn, minh họa, gợi ý và kết quả cũ.
790:**BE12 · Tách khoảnh khắc hoàn thành khỏi câu kế tiếp.** Sau khi đúng, hiện Lạc vui, phép tính và một điều quan sát được, ví dụ “Con tính đúng sau một gợi ý.” Chỉ dùng “tự làm” nếu sự kiện xác nhận đúng như vậy. Nút “Xong rồi” kết thúc ngay. “Thử một câu nhỏ” mới mở câu tùy chọn, có “Bỏ qua và kết thúc”. Khi vào từ việc, cho quay lại đúng việc, không tự báo xong. Khi dừng ngang, ghi đúng là đã dừng.
792:**BE13 · Thử X1 và X2 theo [22](../22-hanh-trinh-kham-pha.md).** Chỉ dùng dữ liệu giả, có nhãn thử nghiệm.
801:### BE14–17 · Của tớ, lời nhắn và kết nối với ba mẹ
803:**BE14 · Của tớ.** Sửa `web/app/(child)/tien-bo/page.tsx` và nhánh `role="child"` của `web/components/ProfileView.tsx`. Giữ giao diện ba mẹ theo [PH4](#ph4). Thứ tự trang là “Điều tớ vừa làm”, “Xem lại”, “Ôn cùng Lạc” nếu có, “Lịch sử” và “Về Lạc”. Không bắt trẻ đi qua bộ lọc để biết mình vừa làm được gì.
813:**BE15 · Thư từ ba mẹ.** Dùng `task.feedback` tại `viec-hom-nay/[id]/page.tsx`. Khi có thư, đặt thẻ phong bì ngay sau tên việc. Nút “Đọc lời nhắn” mở nội dung mới nhất, có thể mở các lời nhắn cũ theo thời gian. Hiển thị nguyên văn dưới dạng chữ, xuống dòng tự nhiên, không đọc to mặc định. Nút “Đóng” trả về đúng bước. Nếu đưa lối tắt lên Nhà, chỉ mở đúng việc có thư thuộc hồ sơ hiện tại. Khi chưa có dữ liệu đã đọc, dùng “Có lời nhắn”, không tạo số thư chưa đọc. Không tự viết thay ba mẹ, không đổi trạng thái việc khi mở thư.
815:**BE16 · Đối chiếu hai vai.** Chạy bằng một gia đình giả có hai trẻ. So sánh với [PH2](#ph2) và [PH3](#ph3). Mỗi hàng cần kiểm sau tải lại bằng đúng phiên của từng vai.
826:**BE17 · Đọc hướng dẫn là nhánh tùy chọn.** Chưa bật giọng nói ở bản cơ bản. Khi nhánh V được duyệt, đặt “Nghe hướng dẫn” cạnh câu hiện tại, bấm mới phát, có dừng, đổi bước thì ngắt. Giữ chữ và thao tác chạm khi âm thanh lỗi. Không xin micro chỉ để phát câu hướng dẫn. Sticker trả lời, hộp thư độc lập, lưu trạng thái đọc và trang trí phòng riêng cần chốt phạm vi trước khi thêm dịch vụ.
829:### BE18 · Bảng kiểm để bàn giao từng lượt
841:| 07 · Gia đình | Gửi lời nhắn, đọc, tự báo, xác nhận, mở lại | Khớp bảng BE16, không ghi trùng khi chạm nhanh hai lần |
docs/adr\ADR-003-005-kien-truc.md
rg: docs/reports/ux*md: IO error for operation on docs/reports/ux*md: The filename, directory name, or volume label syntax is incorrect. (os error 123)
165:      "id": "B05",
182:          "id": "B05-1",
186:          "id": "B05-2",
195:        "B05"
217:      "id": "B07",
235:          "id": "B07-1",
245:        "B05"
268:        "B07",
289:      "id": "B10",
293:        "B05",
311:          "id": "B10-1",
321:        "B10"
343:        "B05",
345:        "B10"
367:        "B05",
370:        "B10",
396:        "B10",
419:        "B07",
421:        "B10",
480:        "B05",
481:        "B10",

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command 'python scripts/harness.py context --task B05; python scripts/harness.py context --task B07; python scripts/harness.py context --task B10; Get-Content .harness/prompts/review.md; rg -n "ADR-009" docs | Select-Object -First 6; Get-Content -Encoding utf8 docs/reports/ux-ba-me-ket-qua.md,docs/reports/ux-be-ket-qua.md' in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 915ms:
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
    "id": "B05",
    "title": "Auth phụ huynh, hồ sơ và phiên trẻ",
    "depends_on": [
      "B04"
    ],
    "docs": [
      "docs/02-prd-mvp.md",
      "docs/04-architecture.md",
      "docs/05-data-and-memory.md",
      "docs/06-safety-and-privacy.md"
    ],
    "checks": [
      "repository"
    ],
    "requires_application_check": true,
    "criteria": [
      {
        "id": "B05-1",
        "text": "Phụ huynh tạo hồ sơ và cấp phiên trẻ giới hạn; chuyển lại phụ huynh cần xác thực lại phía server; kiểm tra purpose consent trước xử lý."
      },
      {
        "id": "B05-2",
        "text": "Test backend chứng minh không đọc/sửa dữ liệu gia đình hoặc trẻ khác và không vượt quyền từ phiên trẻ; thu hồi consent chặn xử lý mới."
      }
    ]
  },
  "progress": {
    "status": "pending"
  }
}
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
    "id": "B07",
    "title": "Vòng lặp gia đình không AI",
    "depends_on": [
      "B06",
      "B01"
    ],
    "docs": [
      "docs/02-prd-mvp.md",
      "docs/03-user-experience.md",
      "docs/07-delivery-plan.md",
      "docs/14-companion-design.md"
    ],
    "checks": [
      "repository"
    ],
    "requires_application_check": true,
    "criteria": [
      {
        "id": "B07-1",
        "text": "Giao task → trang hôm nay → tiến độ → trẻ tự báo xong → phụ huynh phản hồi/xác nhận chạy trên mobile với DB thật; có application E2E và phân biệt task với guidance session."
      }
    ]
  },
  "progress": {
    "status": "pending"
  }
}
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
    "id": "B10",
    "title": "Hỏi bài text/ảnh, xác nhận đề và hướng dẫn",
    "depends_on": [
      "B08",
      "B05",
      "B01"
    ],
    "docs": [
      "docs/02-prd-mvp.md",
      "docs/03-user-experience.md",
      "docs/05-data-and-memory.md",
      "docs/13-ai-pipeline-design.md",
      "docs/17-math-assessment.md",
      "docs/18-learning-data.md",
      "docs/20-learning-harness.md"
    ],
    "checks": [
      "repository"
    ],
    "requires_application_check": true,
    "criteria": [
      {
        "id": "B10-1",
        "text": "Hỏi bài Toán qua text/ảnh có upload riêng tư, MIME/size checks, xác nhận version đề trước giải ảnh, xử lý ảnh mờ/thiếu dữ kiện, validator theo scope, fallback và TTL được kiểm xuyên suốt."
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
docs\09-decisions-and-open-questions.md:31:| P13 | Ba mẹ và bé là HAI tài khoản trên HAI thiết bị: bé có tên đăng nhập + PIN 4–6 số do ba mẹ tạo/đặt lại/tạm khóa/xóa, đăng nhập ở /vao với cookie riêng; "giao máy" chung một máy chỉ là dự phòng | Tránh đè cookie/phiên giữa ba mẹ và bé, bé không cần PIN ba mẹ, quyền vẫn do máy chủ suy ra, đồng ý vẫn do ba mẹ quản lý | ADR-009; pilot: bé 8–12 nhớ/nhập PIN có dễ không, nhà không có máy riêng thì sao, có cần bé tự đổi PIN hoặc đăng nhập bằng QR |
docs\adr\ADR-003-005-kien-truc.md:189:### ADR-009: tài khoản riêng cho bé, phụ huynh và bé là hai tài khoản trên hai thiết bị
docs\reports\danh-gia-codex-giao-dien-vong16.md:17:Đánh giá chỉ đọc vòng 16: giao diện mới của dự án (phụ huynh PH1–PH5 và bé BE01–BE18 trong docs/23-chia-task.md từ dòng ~539 đến cuối) cùng tài khoản riêng của bé (web/server/auth/child-account.ts, ADR-009). Đọc docs/reports/ux-ba-me-ket-qua.md và docs/reports/ux-be-ket-qua.md. Kiểm tra bằng đọc mã (web/app/phu-huynh/**, web/app/(child)/**, web/app/vao, web/components/**, web/lib/overview.ts, web/lib/child-home.ts): (1) đúng chỉ dẫn PH/BE chưa, (2) bất biến bảo mật: quyền do server, không đáp án trong client, bé tự báo ≠ xác nhận, cô lập hai phiên phụ huynh/bé, đăng nhập bé không cấp quyền phụ huynh, chống dò PIN, (3) lỗi UX/accessibility rõ ràng. Trả lời tiếng Việt, NGẮN GỌN: kết luận từng nhóm PH1–PH5, BE01–BE18, phát hiện theo mức độ (P0/P1/P2), mức sẵn sàng demo. Không sửa file.
docs\reports\danh-gia-codex-giao-dien-vong16.md:430:"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command 'python scripts/harness.py context --task B05; python scripts/harness.py context --task B07; python scripts/harness.py context --task B10; Get-Content .harness/prompts/review.md; rg -n "ADR-009" docs | Select-Object -First 6; Get-Content -Encoding utf8 docs/reports/ux-ba-me-ket-qua.md,docs/reports/ux-be-ket-qua.md' in C:\Users\Admin\Downloads\3 chang linh ngu lam
# Kết quả sửa giao diện phụ huynh trên điện thoại (PH1–PH5)

Người làm: A (FE). Căn cứ: `docs/23-chia-task.md` mục "Cải thiện trải nghiệm phụ huynh trên điện thoại" và bảng kiểm. Chỉ dùng dữ liệu giả. Chưa commit, chưa chạy `scripts/harness.py`.

## Đã làm

**PH1 · Khung chung**
- Đầu trang: avatar Lạc, "Chào ba mẹ!", nhãn "Khu ba mẹ", tên con, nút "Đăng xuất" (từ 380 px trở xuống chỉ còn biểu tượng nhưng vẫn có tên cho trình đọc màn hình). Nhiều hồ sơ có hàng "Đang xem" với ô chọn con riêng.
- Thanh dưới bốn mục có biểu tượng và chữ: Hôm nay, Tiến bộ, Giao việc, Gia đình. Mục đang chọn có nền, chữ đậm và thanh chỉ báo, không chỉ dựa vào màu. "Tài khoản của con" và "Giao máy" nằm trong Gia đình; Hôm nay có lối tắt "Giao máy". Mọi đường dẫn cũ giữ nguyên.
- Thanh dưới chuyển từ `fixed` sang `sticky` nằm trong luồng nên không che nội dung ở mọi cỡ chữ. Từ 900 px là thanh bên.
- Bảng màu riêng cho `.parent` và `.parent-theme` (nền #FAFAF7, chữ #20343B, nút chính #147D73, mint, tím nhạt, cam nhạt; đỏ chỉ cho lỗi và xóa). Khai báo bằng biến CSS trong `web/app/globals.css`, nên phía của bé không đổi.
- Trong khi tải lại do đổi con, khung (đầu trang, thanh dưới) được giữ; trước đó cả khung bị thay bằng màn "Đang mở khu ba mẹ…". Gốc của việc này là điều kiện `!ready` trong `layout.tsx`. Chỉ đổi cách hiển thị, kiểm soát truy cập vẫn theo `auth.status === "parent"`.
- Nút quay lại từ chi tiết việc về đúng ngày và bộ lọc: địa chỉ Hôm nay giữ `?ngay=` và `?loc=`, chi tiết nhận `?ve=` đã kiểm hợp lệ (chỉ nhận đường dẫn trong `/phu-huynh`, chặn `//`, `..`, `\`).

**PH2 · Hôm nay** (`web/app/phu-huynh/page.tsx`, logic đếm ở `web/lib/overview.ts`)
- Thứ tự: ngày và lối tắt, "Cần ba mẹ giúp / Chờ ba mẹ xác nhận" (một yêu cầu ưu tiên + "Còn N yêu cầu khác"), ba ô số lớn có lọc, "Lạc kể ba mẹ nghe" có nguồn, danh sách việc tối đa 3 + "Xem tất cả", Luyện tập và Nhật ký gia đình thu gọn.
- Đếm mỗi việc một lần, theo ngày dự kiến và trạng thái hiện tại; bản nháp và việc hủy không đếm; mở lại rời "Đã xác nhận"; yêu cầu giúp từ ngày khác hiện kèm ngày, không cộng vào số của ngày đang xem.
- Chưa có việc nào: thẻ mời "Thử giao cho An việc chuẩn bị cặp tối nay" + "Chọn việc mẫu", không có ba ô số 0. Chỉ có việc ba mẹ giao: "Ba mẹ đã giao 3 việc. Chưa có cập nhật nào từ An." Bản tin của Lạc chỉ dựng từ sự kiện của con.
- Đang tải: khung chờ (skeleton). Lỗi: "Chưa tải được hoạt động" + "Thử lại", không thay bằng số 0. Đổi con hay ngày: xóa ngay dữ liệu cũ, bỏ phản hồi muộn (dùng lại `Latest`).

**PH3 · Giao việc và chi tiết việc**
- Giao việc: hai mẫu có hình ("Chuẩn bị cặp" điền sẵn từ checklist, "Học bài"), việc gần đây của đúng trẻ (sao chép tiêu đề và bước, đặt lại ngày), chọn nhanh Hôm nay / Ngày mai / Ngày khác (ô ngày vẫn hiện, giữ nhãn "Ngày dự kiến"), bước thu gọn, xem trước "An sẽ thấy", nút chính "Giao cho An" và "Lưu nháp" nằm trong thanh dính ngay trên thanh dưới nên luôn thấy trong màn hình đầu. Chặn bấm lặp (khóa trong `ref` + `busy`), giữ nội dung khi lỗi, khóa idempotency chỉ đổi khi nội dung đổi; hiện "Đã giao cho An" chỉ sau khi máy chủ chấp nhận.
- Chi tiết việc: thẻ trạng thái, người báo/xác nhận, giờ (khi nguồn có), bước cần giúp nằm trước lịch sử; "Xác nhận đã xong" và "Nhờ con kiểm tra lại"; ba câu động viên mẫu bấm là điền vào ô nhắn, sửa được rồi "Gửi lời nhắn". Gửi lời nhắn, xem hướng dẫn, kết thúc phiên không gọi hành động xác nhận (có kiểm trên máy chủ thật).

**PH4 · Tiến bộ** (`web/app/phu-huynh/tien-bo/page.tsx`, `_components/ProgressSummary.tsx`)
- Năm trạng thái: tắt lưu tiến bộ (Lạc + "Quản lý quyền" mở `/phu-huynh/ho-so#quyen-rieng-tu`, không tự bật), chưa có quan sát (không biểu đồ, không điểm 0), ít quan sát (từng lần, chưa kết luận), đủ bằng chứng (biểu đồ cột 7/30 ngày, đơn vị "lần", từng bước "Tự làm đúng ngay 3 trong 5 lần quan sát", lối xem từng lần và báo sai), thu hồi quyền hoặc đổi con (bỏ ngay số liệu, bỏ phản hồi muộn nhờ `key` theo trẻ).
- Biểu đồ chỉ đếm số quan sát đã tính theo ngày từ hồ sơ thật của API; không điểm tổng, không xếp hạng; có tóm tắt bằng chữ và `role="img"` với nhãn đọc được.
- `ProfileView` (dùng chung với bé) chỉ thêm ba props tùy chọn (`summary`, `emptyState`, `offState`); mặc định phía bé không đổi.

**PH5 · Gia đình, giao máy**
- `/phu-huynh/ho-so` nhóm theo "Hồ sơ của con / Thiết bị và tài khoản / Quyền riêng tư của An / Quản lý và xóa dữ liệu", có hàng liên kết nhảy tới từng nhóm. Mỗi quyền có trạng thái, "Khi bật", "Khi tắt". Nút xóa dùng màu đỏ.
- `/phu-huynh/giao-may`: hai thẻ có minh họa ngay màn đầu ("Dùng chung máy", "Con có máy riêng"). Dùng chung mở phần quyền + "Giao máy cho An" (không có form tạo tài khoản); máy riêng mở hướng dẫn `/vao` + `ChildAccountPanel`. `?cach=chung|rieng` chọn sẵn nhánh. Lỗi khi giao máy thì vẫn là vai ba mẹ và thử lại được; chỉ chuyển sang màn của con sau khi máy chủ xác nhận.
- Giữ nguyên: quyền do máy chủ, tab-identity và cờ PIN, ChildGate, DeletionPanel, idempotency, stale guard.

## Đã kiểm gì thật
- `npm test`: 302/302 đạt (có file mới `web/tests/overview.test.ts`: đếm, mở lại, ngày khác, lọc, địa chỉ quay lại, biểu đồ theo ngày). `npm run typecheck` sạch. `npm run build` thành công.
- Toàn bộ e2e Python đạt khi chạy trên Chrome hệ thống: a11y_keyboard, child-account, child_ux (của người khác), review_fe, round2–round10, wiring. Lần chạy chung đầu tiên `parent_ux` bị `ERR_CONNECTION_REFUSED` giữa chừng (nhiều khả năng một lần `next build` khác chạy song song làm hỏng `.next` của máy chủ thử; chưa xác minh); chạy lại riêng đạt.
- `web/e2e/parent_ux.e2e.py` mới: 136/136 đạt, chạy trên 360×780, 390×844, 1280×800. Gồm: không tràn ngang, thanh dưới không che nội dung, vùng chạm >= 44 px, tương phản chữ >= 4,5:1 (tính từ màu thật trên trang), nút chính trong màn hình đầu, chữ phóng to 200%, tên dài ở 360 px, bàn phím (Tab tới thanh dưới, khung focus rõ, vị trí đang chọn), và các ca của bảng kiểm: mở lần đầu rồi giao ba việc; một việc cần giúp và một việc tự báo; lời nhắn, xác nhận, mở lại, tải lại, khớp máy chủ; đổi con khi yêu cầu còn treo (giữ yêu cầu rồi nhả lệch thứ tự) và lỗi có "Thử lại"; máy chung/máy riêng, giao máy rồi mở thẳng URL, back/forward, tải lại đều bị khóa cho tới khi nhập lại PIN.
- Đã tự xem ảnh chụp và sửa các chỗ lệch: nhãn "Đang xem" bị rớt dòng và đè nút đăng xuất, khoảng trống ở lưới desktop, bản tin Lạc lấy sự kiện của việc đã xác nhận, thanh dưới che nội dung khi phóng to chữ, thẻ mô tả Giao máy trùng tên với nút "Giao máy cho An".
- Ảnh (dữ liệu giả) ở `docs/reports/ux-ba-me/` (42 ảnh): `*-dau.png` là màn hình đầu như người dùng thấy, các ảnh còn lại là toàn trang với thanh dưới đặt ở cuối.

## Sửa e2e cũ (không làm yếu kiểm tra)
- `round2`: link "Tổng quan" đổi thành "Hôm nay" (tên mục mới).
- `a11y_keyboard`, `review_fe`, `round8`: mở `/phu-huynh/giao-may?cach=chung` vì nút "Giao máy cho X" nay nằm sau lựa chọn "Dùng chung máy". Nội dung kiểm giữ nguyên.
- `child-account`: thêm kiểm hai lựa chọn hiện ngay, bấm "Con có máy riêng" rồi mới kiểm nút tạo tài khoản; bấm "Dùng chung máy" rồi kiểm "Giao máy cho Ann"; ca đăng xuất máy bé mở `?cach=rieng`.
- `review_fe` đo "chữ chính >= 16px" bắt được chữ "Đang xem" 15 px lúc đầu; đã sửa giao diện (16 px), không sửa ngưỡng.

## Chưa làm / hạn chế
- Mục tiêu quan sát B01e (cho phụ huynh xem 5 giây, đo thời gian thao tác, đếm số người thử) **chưa đo với người thật**. Số "giao một mẫu dưới 10 giây" chỉ là thao tác tự động (khoảng 0,1 giây), không phản ánh người dùng.
- Hai trạng thái Tiến bộ "ít quan sát" và "đủ bằng chứng" kiểm bằng phản hồi API giả (`page.route`); chưa có đường tạo bằng chứng thật qua API trong e2e. Khung 7/30 ngày chỉ đếm số quan sát theo `local_day`; nguồn chưa có chuỗi điểm theo ngày nên không có biểu đồ nào khác.
- Việc đổi ngày lọc trên danh sách việc đang tải trong máy (cửa sổ 14 ngày trước đến 45 ngày sau); bản tin Lạc và Nhật ký lấy theo ngày xảy ra sự kiện của `/api/summary`, không phải ngày dự kiến của việc, nên hai ngày này có thể lệch nhau. Chưa nói rõ lệch này trên giao diện.
- Chế độ demo: giữ luồng cũ, thêm biểu đồ từ dữ liệu giả có nhãn "Dữ liệu giả, minh họa", nhưng không có "Giao máy" và không kiểm e2e riêng.
- Tương phản đo bằng màu tính được trên trang trong Chrome; chưa dùng công cụ ngoài hay kiểm bằng trình đọc màn hình thật. Chỉ chạy Chrome (Chromium) trên Windows, không thử thiết bị thật hay Safari/Firefox.
- Màn `bat-dau` (tạo hồ sơ), `dang-nhap` chỉ hưởng bảng màu mới, bố cục giữ nguyên. Thẻ ngày/bước của `ChildAccountPanel` và `HandOver` chưa thiết kế lại.
- "Hôm nay" có hai liên kết "Giao việc" (nút trên trang và thanh dưới), chủ ý để lối đi nhanh; nếu muốn tối đa một nút chính mỗi thẻ thì cần B quyết định.
- Đã chạy `next build` trong checkout chung, có thể làm một máy chủ dev/start khác đang dùng `.next` bị lỗi tạm thời; không tắt cổng 3000.
# Kết quả sửa giao diện của bé (BE01–BE18)

Người làm: Người A (FE). Nguồn: `docs/23-chia-task.md` mục "Giao diện của bé 8–12 tuổi". Dữ liệu giả. Không commit, không chạy harness.

## Đã làm

| Mục | Nội dung | Tệp chính |
|---|---|---|
| BE01 | Bộ kiểu riêng cho bé, phạm vi `.shell`, `.gate`, `.child-theme` (nền kem `#FFFBF3`, chữ `#253653`, nút chính `#1D4E89`, nền xanh trời, bạc hà, đào; cam chỉ để nhấn). Cỡ chữ 26/21/18/16/14, nút chính cao 56 px, bo 18 px, vùng chạm 48 px, viền tập trung rõ. Font đặt theo rem nên theo chữ phóng to. Không đổi lớp dùng chung của khu ba mẹ (ba mẹ có biến riêng trong `.parent`). | `app/globals.css` (khối cuối file) |
| BE02 | Thanh điều hướng 4 mục (Nhà, Hỏi bài, Việc, Của tớ), `aria-current`, thanh dưới ở điện thoại, thanh trái từ 721 px. Nhà dựng theo sơ đồ: Chào + "Trả máy" (khóa), Lạc, Chụp bài / Chọn ảnh / Gõ đề bài, thẻ việc ưu tiên (đang làm, rồi đến hạn, rồi chờ ba mẹ), hai ô (Ôn Toán nếu có ôn, nếu không là Xem đề mẫu; Tự soạn cặp). Quyền ảnh tắt thì đưa Gõ đề lên đầu. Lịch sử chuyển vào Của tớ (nút đóng và Escape trả tiêu điểm). Lối "Lạc là ai" và "Con cần người lớn" luôn có. | `ChildShell.tsx`, `HandBack.tsx`, `ChildHistory.tsx`, `(child)/page.tsx`, `lib/child-home.ts` |
| BE03–04 | Lạc `welcome` ở Nhà, `hint` 72 px cạnh lời trong bài, `success` ở kết quả. Hình tĩnh, chuyển cảnh ≤180 ms, tắt khi giảm chuyển động. Câu chào theo nhóm tuổi (8–9 ngắn hơn). Chỉ dùng ảnh đã có. | `Lac.tsx`, `page.tsx` |
| BE05 | Hỏi bài có màn chọn cách hỏi (Chụp bài, Chọn ảnh, Gõ đề, Xem đề mẫu). Ô gõ đề 4 dòng có bộ đếm, cắt khoảng trắng đầu cuối. Màn ảnh có khung tờ giấy, nhắc "Chỉ chụp phần bài toán", nút camera lớn, xem trước, Chụp lại, Dùng ảnh này. Lối vào mới `?go=1` và `?mau=1` (không đưa nội dung đề lên URL). Điểm nối Reader ảnh giữ nguyên: Reader chưa có thì Lạc nói chưa đọc được và mời gõ đề, không giả vờ đã đọc. | `hoi-bai/page.tsx` |
| BE06–07 | Danh sách Việc: hàng có hình 48 px, nhóm Đang làm / Cần làm hôm nay / Chờ ba mẹ xem / Đã xác nhận / Sắp tới, mục "Tự tập cùng Lạc" ở cuối. Chi tiết: nhãn "Ba mẹ giao", thẻ "Có lời nhắn", bước "Bước 2/5" kèm thanh đoạn và hình theo ID bước mẫu. Nhãn giúp đỡ đúng tác dụng: chưa bắt đầu "Tìm người lớn giúp" (Lạc chưa báo ba mẹ); đang làm "Báo ba mẹ con cần giúp", "Đang gửi…", "Đang cần giúp", "Con đã được giúp", lỗi "Chưa báo được" + "Thử lại". Báo xong chỉ hiện "Đã báo · Chờ ba mẹ xem" sau khi máy chủ nhận. Soạn cặp: chọn mở việc được giao (chọn theo tên và ngày nếu nhiều) hoặc "Chỉ tập thử", nhãn "Tập thử · Không báo cho ba mẹ", "Xong lượt tập", "Về Nhà". | `viec-hom-nay/**`, `chuan-bi-cap/page.tsx` |
| BE08–12 | Khung học: đề, hai ô dữ kiện có hình chấm (chỉ cộng/trừ số ≤ 20, không chứa kết quả; mô tả chữ cho trình đọc, không đọc từng chấm), lời Lạc thay tại chỗ, ba nút phép tính lớn, ô "13 + 4 bằng bao nhiêu?" bàn phím số, gợi ý chuyển xuống dưới lựa chọn để đề và lựa chọn không bị đẩy ra khỏi màn. Dừng cố định ở đầu. Gợi ý, Xem cách làm, Con cần người lớn ngay từ đầu. Sau đúng: Lạc vui, phép tính, một điều quan sát (chỉ "ngay lần đầu" nếu chưa dùng gợi ý), "Xong rồi" kết thúc ngay, "Thử một câu nhỏ" mới mở câu tùy chọn. Đáp án và chấm vẫn do máy chủ; lời Lạc dùng kịch bản có sẵn. Đề dài thu gọn sau khi đọc, luôn có "Xem đề". | `hoi-bai/page.tsx` |
| BE14 | Của tớ: Điều tớ vừa làm, Ôn cùng Lạc (nếu có), Lịch sử, Về Lạc. | `tien-bo/page.tsx` |
| BE15 | Thẻ phong bì "Có lời nhắn", "Đọc lời nhắn" mở nội dung mới nhất nguyên văn, lời cũ trong "Lời nhắn cũ hơn", "Đóng" trả tiêu điểm. Mở thư không đổi trạng thái. Không có số thư chưa đọc. | `viec-hom-nay/[id]/page.tsx` |
| BE16 | Đối chiếu hai vai bằng e2e (ca 05, 07) qua API máy chủ. | `e2e/child_ux.e2e.py` |
| BE18 | `web/e2e/child_ux.e2e.py`: 10 ca và ảnh chụp 9 màn x 4 kích thước vào `docs/reports/ux-be/`. | xem dưới |

## Chưa làm (nói thẳng)

- **BE13 (X1 kéo nhãn 42 − 16, X2 "Trò chơi tìm lỗi")**: chưa làm. Doc ghi là bản thử riêng có nhãn mô phỏng. Ca 10 chỉ xác nhận luồng cơ bản không phụ thuộc tính năng thử (không có tính năng thử để tắt), chưa chạy được X1/X2.
- **BE17 giọng nói**: không làm theo đúng doc (nhánh V chưa duyệt). Không có nút Nghe, không xin micro.
- **BE14 chi tiết**: nhánh `role="child"` của `ProfileView.tsx` chưa viết lại thành thẻ "hình + tên bước + Xem lần làm"; mới đổi khung trang và thứ tự mục. Hiển thị bên trong ProfileView còn như cũ.
- **Lời "Ba mẹ nhờ con xem lại"** sau khi ba mẹ mở lại: chế độ api chưa hiện vì `ApiTask` không có `events`. Bé chỉ thấy nhãn mới (Đang làm). Cần API trả lý do/bước mở lại mới hiển thị được.
- Chưa có chỉ báo "chưa đọc" cho thư (doc cấm tạo số thư chưa đọc khi chưa có dữ liệu).
- Cắt ảnh trước khi dùng (nếu trình duyệt hỗ trợ) chưa làm. Chưa thử camera thật, thu hồi quyền giữa lúc đọc ảnh, ảnh hai câu bằng Reader thật (Reader chưa nối). Câu chọn trong đề nhiều câu dùng luồng cũ.
- Việc quá hạn: chip ghi ngày thật; chưa có khung riêng.
- Kích thước chỉ mô phỏng bằng viewport Chrome. **Chưa thử máy thật.** B01e (quan sát bé thật, mục tiêu 5 giây): **chưa đo**.

## Đã kiểm thật

Chạy bằng Chrome hệ thống, dữ liệu giả, CSDL tạm, sau `npm run build`:

- `npm test`: 302/302 đạt (có thêm `tests/child-home.test.ts`: thứ tự việc ưu tiên và đếm việc). `npm run typecheck` sạch. `npm run build` thành công.
- e2e: `child_ux` 57/57 (mới, gồm 10 ca BE18 và kiểm không tràn ngang), `a11y_keyboard` 18/18, `child-account` 28/28, `review_fe` 66/66, `round2` 41/41, `round3` 9/9, `round4` 7/7, `round5` 16/16, `round6` 10/10, `round7` 13/13, `round8` 19/19, `round9` 14/14, `round10` 6/6, `wiring` 21/21, `parent_ux` 136/136 (lần chạy đầu bị từ chối kết nối cổng 3480 do tranh chấp lúc khởi động máy chủ, chạy lại đạt).
- Ảnh chụp 9 màn x 4 kích thước (360x780, 390x844, 768x1024, 1280x800) và một số ca (sai phép tính, đúng, ảnh xem trước, xác nhận đề, lời nhắn, chữ 200%) ở `docs/reports/ux-be/`. Đã tự xem ảnh Nhà 360/1280, Hỏi bài chọn 360, bước sai 390, soạn cặp 390, danh sách Việc 768.
- Các kiểm tra tự động nêu trên không thay cho thử với trẻ thật hay máy thật.

## Thay đổi e2e cũ (giữ ý nghĩa kiểm)

- `wiring.e2e.py`: bài gõ tay phải bấm "Gõ đề" ở màn chọn trước khi có ô nhập (BE05 thêm màn chọn).
- `child-account.e2e.py`: dấu hiệu đã vào màn bé là chữ "Nhà" thay "Chính" (nhãn thanh điều hướng).
- `review_fe.e2e.py`: nút trả máy là `button.handback` ở Nhà (vào "/" trước khi bấm); "Chỉ xem hướng dẫn mẫu" thành "Chỉ tập thử".

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "Get-Content -Encoding utf8 docs/adr/ADR* | Select-Object -Skip 188 -First 23; Get-Content -Encoding utf8 web/server/auth/child-account.ts; rg -n 'cookie|childLogin|loginChild' web/server/auth web/app/api | Select-Object -First 60" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 108ms:
### ADR-009: tài khoản riêng cho bé, phụ huynh và bé là hai tài khoản trên hai thiết bị

- **Bối cảnh.** "Giao máy" (phiên trẻ cấp ngay trên máy ba mẹ) khiến ba mẹ và bé dùng CHUNG một cookie `lac_session`: phiên ba mẹ bị thu hồi khi giao, quay lại phải nhập PIN, hai tab đè lên nhau (nguồn của R3-01/R4-01/R6-06...). Người dùng yêu cầu hai luồng khác nhau, hai tài khoản khác nhau, hai thiết bị. (Bản đầu của ADR này dùng mã ghép một lần; đã bỏ vì bé cần tài khoản riêng đăng nhập lại được mỗi ngày.)
- **Quyết định.** Bảng `child_accounts` (migration 900): mỗi bé tối đa một tài khoản, `login` duy nhất toàn hệ thống (chữ thường; cũng không trùng `parents.login`), `pin_hash` scrypt như PIN ba mẹ, `disabled`, `session_minutes` (1-120, mặc định 30). Ba mẹ tạo/đặt lại PIN/tạm khóa/đổi thời lượng/xóa qua `/api/family/children/{id}/account[...]` (404 nếu trẻ không thuộc gia đình; chỉ role parent). PIN và tên đăng nhập gợi ý (`be-NNNN`, không chứa tên thật) chỉ trả một lần; PIN yếu (1111, 1234, 4321) bị từ chối, PIN sinh tự động là 6 số không yếu. Máy của bé gọi `POST /api/auth/child-login` và nhận cookie phiên trẻ riêng (`child_sessions.via_account=1`); phiên ba mẹ ở máy khác không bị đụng tới. "Giao máy" cũ giữ làm phương án dự phòng một máy, không đổi hành vi.
- **Quyền.** Đường này chỉ cấp `role=child` cho đúng trẻ của tài khoản; không có đường cấp phiên ba mẹ (body có `role/childId/familyId` bị bỏ qua). `purposes` = đồng ý hiện hành lúc đăng nhập, `access_epoch` lấy lúc đó nên đổi đồng ý hoặc thu hồi cắt phiên như mọi phiên trẻ. Bé không có API nào sửa tài khoản hay đồng ý (403 forbidden_role). Máy đang mang phiên ba mẹ còn sống bị từ chối (409 `device_has_parent`) để không đè cookie ba mẹ nếu dùng nhầm một trình duyệt. Mỗi bé một máy đang đăng nhập: đăng nhập lại thay máy cũ (`revoked_reason='relogin'`).
- **Thu hồi.** `DELETE .../session` (revokeChildSessions, nút "Đăng xuất máy của con") cắt máy bé ngay. Tạm khóa, đặt lại PIN và xóa tài khoản đều gọi revokeChildSessions trong cùng giao dịch. Phiên hết hạn hoặc bị cắt: 401 ở lần gọi kế tiếp, FE về màn đăng nhập của bé kèm thông báo.
- **Chống dò PIN.** Mọi lý do hỏng (tên lạ, PIN sai, tạm khóa, trẻ đang xóa) trả cùng 401 `bad_credentials`, vẫn chạy scrypt với băm giả khi tên lạ để thời gian không lộ. Khóa theo tài khoản (5 lần sai thì khóa 5 phút, `locked_until`, như ba mẹ) và theo IP (10 lần sai/10 phút, bảng `child_login_attempts`, không lưu tên/PIN); đang khóa thì kể cả PIN đúng bị 429 `login_locked`. Hạn chế đã biết: IP lấy từ `x-forwarded-for`/`x-real-ip`, chỉ đáng tin sau proxy tin cậy (thiếu header thì mọi yêu cầu chung một khóa, chặt hơn); khóa theo tài khoản cho phép kẻ biết tên đăng nhập làm bé bị khóa 5 phút một lần (đánh đổi chấp nhận trong MVP); PIN 4-6 số chỉ an toàn nhờ các giới hạn trên, không thay cho xác thực mạnh.
- **Audit** (`consent_audit`, không chứa PIN): `child_account_created`, `child_pin_reset`, `child_account_disabled/enabled`, `child_account_deleted`, `child_login`.
- **Seed demo.** Thêm tài khoản bé GIẢ công khai `demo-be` / PIN `1357` cho `demo-child`; tài khoản ba mẹ demo (`demo-phuhuynh` / `246810`) không đổi.
- **Chưa kiểm.** Hai thiết bị vật lý thật (e2e dùng hai browser context Playwright, mỗi context một kho cookie/sessionStorage riêng). Chưa có thông báo đẩy cho ba mẹ khi bé đăng nhập (ba mẹ thấy khi mở trang, làm mới 4 giây/lần). Bé chưa tự đổi PIN (ba mẹ đặt lại).
// Tài khoản riêng của bé: tên đăng nhập + PIN ngắn, đăng nhập trên thiết bị của bé (cookie riêng), độc lập với phiên phụ huynh.
// Quyền vẫn do máy chủ suy ra: đường này chỉ cấp phiên role=child cho đúng trẻ của tài khoản; không bao giờ cấp phiên phụ huynh.
import { randomInt, randomUUID } from "node:crypto";
import { all, get, run, tx, type Db } from "../db/index.ts";
import { errors, HttpError } from "../http.ts";
import { now } from "../clock.ts";
import { hashPin, verifyPin } from "./crypto.ts";
import { assertSessionLive } from "./guard.ts";
import { assertChildInFamily, CHILD_TTL_DEFAULT_MIN, CHILD_TTL_MAX_MIN, revokeChildSessions } from "./service.ts";
import { isPurpose, type Principal, type Purpose } from "./principal.ts";

export const LOGIN_RE = /^[a-z0-9][a-z0-9._-]{2,29}$/;
export const PIN_RE = /^\d{4,6}$/;
const MAX_FAILS = 5;
const LOCK_MS = 5 * 60_000;
export const IP_FAILS = 10;
export const IP_WINDOW_MS = 10 * 60_000;
const DUMMY = "scrypt$16384$AAAAAAAAAAAAAAAAAAAAAA==$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=";

const BAD = () => errors.unauthenticated("bad_credentials", "Sai tên đăng nhập hoặc PIN");

/** PIN quá dễ đoán: toàn một chữ số, hoặc dãy tăng/giảm liên tiếp (1234, 4321). */
export function weakPin(pin: string): boolean {
  if (/^(\d)\1+$/.test(pin)) return true;
  const d = [...pin].map(Number);
  return d.every((x, i) => i === 0 || x - d[i - 1] === 1) || d.every((x, i) => i === 0 || d[i - 1] - x === 1);
}
const randomPin = (): string => { for (;;) { const p = String(randomInt(0, 1_000_000)).padStart(6, "0"); if (!weakPin(p)) return p; } };

function audit(db: Db, familyId: string, childId: string, action: string, actor: string): void {
  run(db, "INSERT INTO consent_audit (family_id, child_id, action, ref, actor, created_at) VALUES (?, ?, ?, NULL, ?, ?)", familyId, childId, action, actor, now());
}
const needParent = (p: Principal) => { if (p.role !== "parent") throw errors.forbidden("forbidden_role", "Chỉ phụ huynh quản lý tài khoản của bé"); };

function suggestLogin(db: Db): string {
  for (let i = 0; i < 50; i++) {
    const l = `be-${randomInt(1000, 10000)}`;
    if (!loginTaken(db, l)) return l;
  }
  return `be-${randomUUID().slice(0, 8)}`;
}
const loginTaken = (db: Db, l: string): boolean =>
  !!get(db, "SELECT 1 AS x FROM child_accounts WHERE login = ?", l) || !!get(db, "SELECT 1 AS x FROM parents WHERE login = ?", l);

function ttlOf(v: unknown): number {
  const ttl = v ?? CHILD_TTL_DEFAULT_MIN;
  if (typeof ttl !== "number" || !Number.isInteger(ttl) || ttl < 1 || ttl > CHILD_TTL_MAX_MIN) throw errors.badRequest("invalid_field", "sessionMinutes ngoài giới hạn");
  return ttl;
}
function pinOf(v: unknown): string {
  if (v === undefined || v === null || v === "") return randomPin();
  if (typeof v !== "string" || !PIN_RE.test(v)) throw errors.unprocessable("invalid_pin", "PIN của bé gồm 4–6 chữ số");
  if (weakPin(v)) throw errors.unprocessable("weak_pin", "PIN quá dễ đoán (như 1234 hoặc 1111). Hãy chọn PIN khác hoặc để Lạc tạo giúp.");
  return v;
}

/** Tạo tài khoản cho bé. PIN (và tên đăng nhập gợi ý) chỉ trả đúng một lần ở đây. */
export async function createChildAccount(db: Db, p: Principal, childId: string, o: { login?: unknown; pin?: unknown; sessionMinutes?: unknown }) {
  needParent(p);
  assertChildInFamily(db, p.familyId, childId);
  let login: string;
  if (o.login === undefined || o.login === null || o.login === "") login = suggestLogin(db);
  else {
    login = typeof o.login === "string" ? o.login.trim().toLowerCase() : "";
    if (!LOGIN_RE.test(login)) throw errors.unprocessable("invalid_login", "Tên đăng nhập 3–30 ký tự: chữ không dấu, số, dấu chấm, gạch dưới hoặc gạch ngang. Đừng dùng tên thật của bé.");
  }
  const pin = pinOf(o.pin), minutes = ttlOf(o.sessionMinutes);
  const pinHash = await hashPin(pin);
  tx(db, () => {
    assertSessionLive(db, p);
    if (get(db, "SELECT 1 AS x FROM child_accounts WHERE child_id = ?", childId)) throw errors.conflict("account_exists", "Bé đã có tài khoản. Hãy đặt lại PIN nếu cần.");
    if (loginTaken(db, login)) throw errors.conflict("login_taken", "Tên đăng nhập này đã có người dùng. Hãy chọn tên khác.");
    const t = now();
    run(db, "INSERT INTO child_accounts (child_id, family_id, login, pin_hash, session_minutes, created_at, pin_changed_at) VALUES (?, ?, ?, ?, ?, ?, ?)", childId, p.familyId, login, pinHash, minutes, t, t);
    audit(db, p.familyId, childId, "child_account_created", p.sessionId);
  });
  return { childId, login, pin, sessionMinutes: minutes };
}

/** Đặt lại PIN: PIN mới hiện một lần, mọi phiên đang mở của bé bị cắt, mở khóa đếm sai. */
export async function resetChildPin(db: Db, p: Principal, childId: string, o: { pin?: unknown }) {
  needParent(p);
  assertChildInFamily(db, p.familyId, childId);
  const pin = pinOf(o.pin);
  const pinHash = await hashPin(pin);
  const login = tx(db, () => {
    assertSessionLive(db, p);
    const a = get<{ login: string }>(db, "SELECT login FROM child_accounts WHERE child_id = ? AND family_id = ?", childId, p.familyId);
    if (!a) throw errors.notFound("Bé chưa có tài khoản");
    run(db, "UPDATE child_accounts SET pin_hash = ?, failed_attempts = 0, locked_until = 0, pin_changed_at = ? WHERE child_id = ?", pinHash, now(), childId);
    revokeChildSessions(db, p.familyId, childId, "pin_reset", p);
    audit(db, p.familyId, childId, "child_pin_reset", p.sessionId);
    return a.login;
  });
  return { childId, login, pin };
}

/** Tạm khóa/bật lại và đổi thời lượng phiên. Tạm khóa cắt phiên đang mở ngay. */
export function updateChildAccount(db: Db, p: Principal, childId: string, o: { disabled?: unknown; sessionMinutes?: unknown }) {
  needParent(p);
  assertChildInFamily(db, p.familyId, childId);
  if (o.disabled === undefined && o.sessionMinutes === undefined) throw errors.badRequest("empty_update", "Không có gì để sửa");
  if (o.disabled !== undefined && typeof o.disabled !== "boolean") throw errors.badRequest("invalid_field", "disabled phải là true/false");
  const minutes = o.sessionMinutes === undefined ? undefined : ttlOf(o.sessionMinutes);
  tx(db, () => {
    assertSessionLive(db, p);
    if (!get(db, "SELECT 1 AS x FROM child_accounts WHERE child_id = ? AND family_id = ?", childId, p.familyId)) throw errors.notFound("Bé chưa có tài khoản");
    if (minutes !== undefined) run(db, "UPDATE child_accounts SET session_minutes = ? WHERE child_id = ?", minutes, childId);
    if (o.disabled !== undefined) {
      run(db, "UPDATE child_accounts SET disabled = ?, failed_attempts = 0, locked_until = 0 WHERE child_id = ?", o.disabled ? 1 : 0, childId);
      if (o.disabled) revokeChildSessions(db, p.familyId, childId, "account_disabled", p);
      audit(db, p.familyId, childId, o.disabled ? "child_account_disabled" : "child_account_enabled", p.sessionId);
    }
  });
  return childAccountStatus(db, p, childId);
}

export function deleteChildAccount(db: Db, p: Principal, childId: string) {
  needParent(p);
  assertChildInFamily(db, p.familyId, childId);
  return tx(db, () => {
    assertSessionLive(db, p);
    if (!get(db, "SELECT 1 AS x FROM child_accounts WHERE child_id = ? AND family_id = ?", childId, p.familyId)) throw errors.notFound("Bé chưa có tài khoản");
    revokeChildSessions(db, p.familyId, childId, "account_deleted", p);
    run(db, "DELETE FROM child_accounts WHERE child_id = ?", childId);
    audit(db, p.familyId, childId, "child_account_deleted", p.sessionId);
    return { deleted: true };
  });
}

/** Trạng thái cho phụ huynh: có tài khoản chưa, tên đăng nhập (không có PIN), tạm khóa, máy đang đăng nhập. */
export function childAccountStatus(db: Db, p: Principal, childId: string) {
  needParent(p);
  assertChildInFamily(db, p.familyId, childId);
  const a = get<{ login: string; disabled: number; session_minutes: number; locked_until: number; created_at: number; pin_changed_at: number }>(
    db, "SELECT login, disabled, session_minutes, locked_until, created_at, pin_changed_at FROM child_accounts WHERE child_id = ? AND family_id = ?", childId, p.familyId);
  if (!a) return { childId, exists: false as const };
  const t = now();
  const devices = all<{ created_at: number; expires_at: number }>(db,
    "SELECT s.created_at, s.expires_at FROM child_sessions s JOIN children c ON c.id = s.child_id WHERE s.child_id = ? AND s.via_account = 1 AND s.revoked_at IS NULL AND s.expires_at > ? AND s.access_epoch = c.access_epoch ORDER BY s.created_at", childId, t)
    .map((r) => ({ signedInAt: r.created_at, expiresAt: r.expires_at }));
  return { childId, exists: true as const, login: a.login, disabled: a.disabled === 1, sessionMinutes: a.session_minutes, locked: a.locked_until > t, createdAt: a.created_at, pinChangedAt: a.pin_changed_at, devices };
}

const ipFails = (db: Db, ip: string, since: number) => get<{ n: number }>(db, "SELECT COUNT(*) AS n FROM child_login_attempts WHERE key = ? AND at > ?", `ip:${ip}`, since)!.n;

/**
 * Máy của bé đăng nhập. Sai (tên lạ, PIN sai, tài khoản tạm khóa/đã tắt, trẻ đang xóa) đều trả cùng 401 bad_credentials, trừ khóa tốc độ (429 login_locked).
 * Khóa theo IP (10 lần sai/10 phút) và theo tài khoản (5 lần sai thì khóa 5 phút); đang khóa thì kể cả PIN đúng cũng bị từ chối.
 */
export async function authenticateChild(db: Db, loginRaw: string, pin: string, o: { ip: string; cookiePrincipal?: Principal | null }) {
  const t0 = now(), since = t0 - IP_WINDOW_MS;
  if (ipFails(db, o.ip, since) >= IP_FAILS) throw new HttpError(429, "login_locked", "Nhập sai nhiều lần rồi. Con chờ vài phút rồi thử lại, hoặc nhờ ba mẹ giúp nhé.");
  // Máy đang đăng nhập tài khoản ba mẹ: không đè phiên ba mẹ bằng phiên của bé.
  if (o.cookiePrincipal?.role === "parent") throw new HttpError(409, "device_has_parent", "Máy này đang đăng nhập tài khoản ba mẹ. Con hãy dùng máy của con, hoặc ba mẹ đăng xuất trước.");
  const login = loginRaw.trim().toLowerCase();
  const a = get<{ child_id: string; family_id: string; pin_hash: string; disabled: number; session_minutes: number; locked_until: number }>(
    db, "SELECT child_id, family_id, pin_hash, disabled, session_minutes, locked_until FROM child_accounts WHERE login = ?", login);
  if (a && a.locked_until > t0) throw new HttpError(429, "login_locked", "Nhập sai nhiều lần rồi. Con chờ vài phút rồi thử lại, hoặc nhờ ba mẹ giúp nhé.");
  const ok = await verifyPin(pin, a?.pin_hash ?? DUMMY);
  const kid = a ? get<{ deleting_at: number | null }>(db, "SELECT deleting_at FROM children WHERE id = ?", a.child_id) : undefined;
  if (!a || !ok || a.disabled === 1 || !kid || kid.deleting_at !== null) {
    const t = now();
    run(db, "INSERT INTO child_login_attempts (key, at) VALUES (?, ?)", `ip:${o.ip}`, t);
    run(db, "DELETE FROM child_login_attempts WHERE at <= ?", t - 2 * IP_WINDOW_MS);
    if (a && !ok && a.disabled === 0) {
      run(db, "UPDATE child_accounts SET failed_attempts = CASE WHEN failed_attempts + 1 >= ? THEN 0 ELSE failed_attempts + 1 END, locked_until = CASE WHEN failed_attempts + 1 >= ? THEN ? ELSE locked_until END WHERE child_id = ? AND locked_until <= ?", MAX_FAILS, MAX_FAILS, t + LOCK_MS, a.child_id, t);
    }
    throw BAD();
  }
  return tx(db, () => {
    const t = now();
    // Cấp lại từ trạng thái hiện hành (tránh đua với tạm khóa/xóa giữa lúc băm PIN và lúc ghi).
    const cur = get<{ disabled: number; pin_hash: string }>(db, "SELECT disabled, pin_hash FROM child_accounts WHERE child_id = ?", a.child_id);
    if (!cur || cur.disabled === 1 || cur.pin_hash !== a.pin_hash) throw BAD();
    const c = get<{ access_epoch: number; deleting_at: number | null }>(db, "SELECT access_epoch, deleting_at FROM children WHERE id = ?", a.child_id);
    if (!c || c.deleting_at !== null) throw BAD();
    run(db, "UPDATE child_accounts SET failed_attempts = 0, locked_until = 0 WHERE child_id = ?", a.child_id);
    const purposes = all<{ purpose: string }>(db, "SELECT purpose FROM consents WHERE child_id = ? AND granted = 1", a.child_id).map((r) => r.purpose).filter(isPurpose) as Purpose[];
    // Mỗi bé một máy đang đăng nhập: đăng nhập lại thay máy cũ.
    run(db, "UPDATE child_sessions SET revoked_at = ?, revoked_reason = 'relogin' WHERE child_id = ? AND via_account = 1 AND revoked_at IS NULL", t, a.child_id);
    const sid = randomUUID(), exp = t + a.session_minutes * 60_000;
    run(db, "INSERT INTO child_sessions (id, child_id, family_id, created_by, purposes, access_epoch, created_at, expires_at, via_account) VALUES (?, ?, ?, 'child-account', ?, ?, ?, ?, 1)",
      sid, a.child_id, a.family_id, JSON.stringify(purposes), c.access_epoch, t, exp);
    audit(db, a.family_id, a.child_id, "child_login", "child-account");
    return { sessionId: sid, expiresAt: exp, purposes, childId: a.child_id };
  });
}
web/server/auth\principal.ts:56:function cookieToken(req: Request): string | null {
web/server/auth\principal.ts:57:  for (const part of (req.headers.get("cookie") ?? "").split(";")) {
web/server/auth\principal.ts:65: * Principal chỉ suy ra từ cookie phiên đã ký + trạng thái DB.
web/server/auth\principal.ts:70:  const token = cookieToken(req);
web/server/auth\principal.ts:81:  // R3-01: cookie phiên dùng chung giữa các tab. Tab gửi danh tính nó tin mình đang có; không khớp principal thực (tab khác đã đổi vai trò/tài khoản/trẻ) thì 409, không trả dữ liệu.
web/server/auth\child-account.ts:1:// Tài khoản riêng của bé: tên đăng nhập + PIN ngắn, đăng nhập trên thiết bị của bé (cookie riêng), độc lập với phiên phụ huynh.
web/server/auth\child-account.ts:151:export async function authenticateChild(db: Db, loginRaw: string, pin: string, o: { ip: string; cookiePrincipal?: Principal | null }) {
web/server/auth\child-account.ts:155:  if (o.cookiePrincipal?.role === "parent") throw new HttpError(409, "device_has_parent", "Máy này đang đăng nhập tài khoản ba mẹ. Con hãy dùng máy của con, hoặc ba mẹ đăng xuất trước.");
web/app/api\tasks\[taskId]\actions\route.ts:9:// Actor do server suy ra từ cookie phiên; body không có trường vai trò. Agent/mô hình không có đường tới route này.
web/app/api\auth\login\route.ts:16:  const cookie = sessionCookie(signToken({ r: "parent", sid: s.sessionId, exp: s.expiresAt }), (s.expiresAt - now()) / 1000);
web/app/api\auth\login\route.ts:17:  return json({ familyId, role: "parent", expiresAt: s.expiresAt }, { cookies: [cookie] });
web/app/api\auth\logout\route.ts:16:  return json({ ok: true }, { cookies: [clearSessionCookie()] });
web/app/api\auth\switch-to-parent\route.ts:9:// Chuyển về phụ huynh: kết thúc phiên trẻ, xóa cookie. Phụ huynh phải đăng nhập lại bằng PIN.
web/app/api\auth\switch-to-parent\route.ts:14:  return json({ ok: true, next: "parent_login_required" }, { cookies: [clearSessionCookie()] });
web/app/api\auth\me\route.ts:8:// Trả principal do server suy ra từ cookie; mọi tham số client gửi bị bỏ qua.
web/app/api\auth\register\route.ts:17:  const cookie = sessionCookie(signToken({ r: "parent", sid: s.sessionId, exp: s.expiresAt }), (s.expiresAt - now()) / 1000);
web/app/api\auth\register\route.ts:18:  return json({ familyId, role: "parent", expiresAt: s.expiresAt }, { status: 201, cookies: [cookie] });
web/app/api\family\children\[childId]\session\route.ts:20:  const cookie = sessionCookie(signToken({ r: "child", sid: s.sessionId, exp: s.expiresAt }), (s.expiresAt - now()) / 1000);
web/app/api\family\children\[childId]\session\route.ts:21:  return json({ childId, role: "child", purposes: s.purposes, expiresAt: s.expiresAt }, { status: 201, cookies: [cookie] });
web/app/api\auth\child-login\route.ts:13:// Máy của bé đăng nhập bằng tài khoản của bé. Không cấp vai phụ huynh; cookie là của máy này, không đụng phiên phụ huynh ở máy khác.
web/app/api\auth\child-login\route.ts:19:  let cookiePrincipal: Principal | null = null;
web/app/api\auth\child-login\route.ts:20:  try { cookiePrincipal = requirePrincipal(req, { role: ["parent", "child"] }, db); } catch { /* chưa có phiên hợp lệ: bình thường */ }
web/app/api\auth\child-login\route.ts:21:  const s = await authenticateChild(db, login, pin, { ip: clientIp(req), cookiePrincipal });
web/app/api\auth\child-login\route.ts:22:  const cookie = sessionCookie(signToken({ r: "child", sid: s.sessionId, exp: s.expiresAt }), (s.expiresAt - now()) / 1000);
web/app/api\auth\child-login\route.ts:23:  return json({ role: "child", childId: s.childId, purposes: s.purposes, expiresAt: s.expiresAt }, { status: 201, cookies: [cookie] });

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "Get-Content web/server/auth/child-account.ts | Select-Object -Skip 150 -First 16; Get-Content web/server/auth/principal.ts | Select-Object -Skip 69 -First 27; rg -n \"verifyPin|scrypt\" web/server/auth/crypto.ts; rg -n 'answer|solution|correct|math-eval|curriculum|solve|age|Vì sao' 'web/app/(child)' web/components web/lib/{lesson,store}.tsx 2>"'$null' in C:\Users\Admin\Downloads\3 chang linh ngu lam
 exited 1 in 159ms:
At line:2 char:330
+ ... age|V� sao' 'web/app/(child)' web/components web/lib/{lesson,store}.t ...
+                                                                 ~
Missing argument in parameter list.
    + CategoryInfo          : ParserError: (:) [], ParentContainsErrorRecordException
    + FullyQualifiedErrorId : MissingArgument
 

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "Get-Content web/server/auth/child-account.ts | Select-Object -Skip 150 -First 16; Get-Content web/server/auth/principal.ts | Select-Object -Skip 69 -First 27; rg -n \"verifyPin|scrypt\" web/server/auth/crypto.ts; rg -n 'answer|solution|correct|math-eval|curriculum|solve|ageBand|Vì sao' 'web/app/(child)' web/components web/lib/lesson.ts web/lib/store.tsx" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 127ms:
export async function authenticateChild(db: Db, loginRaw: string, pin: string, o: { ip: string; cookiePrincipal?: Principal | null }) {
  const t0 = now(), since = t0 - IP_WINDOW_MS;
  if (ipFails(db, o.ip, since) >= IP_FAILS) throw new HttpError(429, "login_locked", "Nháº­p sai nhiá»u láº§n rá»“i. Con chá» vÃ i phÃºt rá»“i thá»­ láº¡i, hoáº·c nhá» ba máº¹ giÃºp nhÃ©.");
  // MÃ¡y Ä‘ang Ä‘Äƒng nháº­p tÃ i khoáº£n ba máº¹: khÃ´ng Ä‘Ã¨ phiÃªn ba máº¹ báº±ng phiÃªn cá»§a bÃ©.
  if (o.cookiePrincipal?.role === "parent") throw new HttpError(409, "device_has_parent", "MÃ¡y nÃ y Ä‘ang Ä‘Äƒng nháº­p tÃ i khoáº£n ba máº¹. Con hÃ£y dÃ¹ng mÃ¡y cá»§a con, hoáº·c ba máº¹ Ä‘Äƒng xuáº¥t trÆ°á»›c.");
  const login = loginRaw.trim().toLowerCase();
  const a = get<{ child_id: string; family_id: string; pin_hash: string; disabled: number; session_minutes: number; locked_until: number }>(
    db, "SELECT child_id, family_id, pin_hash, disabled, session_minutes, locked_until FROM child_accounts WHERE login = ?", login);
  if (a && a.locked_until > t0) throw new HttpError(429, "login_locked", "Nháº­p sai nhiá»u láº§n rá»“i. Con chá» vÃ i phÃºt rá»“i thá»­ láº¡i, hoáº·c nhá» ba máº¹ giÃºp nhÃ©.");
  const ok = await verifyPin(pin, a?.pin_hash ?? DUMMY);
  const kid = a ? get<{ deleting_at: number | null }>(db, "SELECT deleting_at FROM children WHERE id = ?", a.child_id) : undefined;
  if (!a || !ok || a.disabled === 1 || !kid || kid.deleting_at !== null) {
    const t = now();
    run(db, "INSERT INTO child_login_attempts (key, at) VALUES (?, ?)", `ip:${o.ip}`, t);
    run(db, "DELETE FROM child_login_attempts WHERE at <= ?", t - 2 * IP_WINDOW_MS);
    if (a && !ok && a.disabled === 0) {
  const token = cookieToken(req);
  if (!token) throw errors.unauthenticated();
  const p = verifyToken(token);
  if (!p) throw errors.unauthenticated("invalid_session", "PhiÃªn khÃ´ng há»£p lá»‡");
  if (p.exp <= now()) throw errors.unauthenticated("session_expired", "PhiÃªn Ä‘Ã£ háº¿t háº¡n");
  const r = resolveSession(db, p.r, p.sid);
  if (!r.ok) {
    if (r.reason === "expired") throw errors.unauthenticated("session_expired", "PhiÃªn Ä‘Ã£ háº¿t háº¡n");
    if (r.reason === "revoked") throw errors.unauthenticated("session_revoked", "PhiÃªn Ä‘Ã£ bá»‹ thu há»“i");
    throw errors.unauthenticated("invalid_session", "PhiÃªn khÃ´ng há»£p lá»‡");
  }
  // R3-01: cookie phiÃªn dÃ¹ng chung giá»¯a cÃ¡c tab. Tab gá»­i danh tÃ­nh nÃ³ tin mÃ¬nh Ä‘ang cÃ³; khÃ´ng khá»›p principal thá»±c (tab khÃ¡c Ä‘Ã£ Ä‘á»•i vai trÃ²/tÃ i khoáº£n/tráº») thÃ¬ 409, khÃ´ng tráº£ dá»¯ liá»‡u.
  const expect = req.headers.get(EXPECT_HEADER);
  if (expect !== null && expect !== expectString(r.principal)) throw errors.conflict("session_changed", "PhiÃªn Ä‘Ã£ Ä‘á»•i á»Ÿ tab khÃ¡c. HÃ£y táº£i láº¡i Ä‘á»ƒ vÃ o Ä‘Ãºng chá»—.");
  const roles = Array.isArray(opts.role) ? opts.role : [opts.role];
  if (!roles.includes(r.principal.role)) throw errors.forbidden("forbidden_role", "Vai trÃ² khÃ´ng Ä‘Æ°á»£c phÃ©p");
  if (opts.purpose && !r.principal.purposes.includes(opts.purpose)) throw errors.forbidden("purpose_denied", `ChÆ°a cÃ³ Ä‘á»“ng Ã½ cho má»¥c Ä‘Ã­ch ${opts.purpose}`);
  return r.principal;
}
1:import { createHmac, randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
5:function scrypt(pin: string, salt: Buffer, n = N): Promise<Buffer> {
6:  return new Promise((res, rej) => scryptCb(pin, salt, KEYLEN, { N: n, r: R, p: P }, (e, k) => (e ? rej(e) : res(k))));
10:  const key = await scrypt(pin, salt);
11:  return `scrypt$${N}$${salt.toString("base64")}$${key.toString("base64")}`;
14:export async function verifyPin(pin: string, stored: string): Promise<boolean> {
16:  if (alg !== "scrypt" || !n || !salt || !key) return false;
18:  const actual = await scrypt(pin, Buffer.from(salt, "base64"), Number(n));
web/lib/lesson.ts:30:export const SUPPORT_BY_LEVEL: Support[] = ["none", "orientation", "concrete_hint", "worked_example", "explained_solution"];
web/lib/lesson.ts:45:  correct: boolean; level: number; answer?: string; eventSeq?: number; supportEventSeq?: number; clientActionId: string;
web/lib/lesson.ts:54:    outcome: c.correct ? "correct" : "incorrect", supportBefore: supportOfLevel(c.level),
web/lib/lesson.ts:56:    closes: c.correct,
web/lib/lesson.ts:57:    ...(c.answer !== undefined && c.answer.length > 0 && c.answer.length <= 40 ? { answer: c.answer } : {}),
web/lib/lesson.ts:120:  worked_example: "Xem ví dụ tương tự", explained_solution: "Xem cách làm",
web/lib/lesson.ts:122:const OUTCOME_LABEL: Record<string, string> = { correct: "đúng", incorrect: "chưa đúng", unobserved: "" };
web/lib/lesson.ts:152:  const first = h.first_try === "correct" ? `Con làm đúng ngay ở bước “${step}”.` : h.first_try === "incorrect" ? `Con thử bước “${step}” lần đầu chưa đúng.` : `Con xem gợi ý trước khi làm bước “${step}”.`;
web/lib/lesson.ts:153:  const after = h.after_help === "correct" && h.first_try !== "correct" ? ` Con làm lại đúng sau ${h.support_level === "explained_solution" ? "khi xem cách làm" : "một gợi ý"}.` : h.after_help === "incorrect" ? " Sau gợi ý vẫn chưa đúng, cần luyện thêm." : "";
web/lib/lesson.ts:161:  if (h.first_try === "correct" || h.after_help === "correct") return false;
web/lib/lesson.ts:171:  check(item: Item, skill: Skill, answer: string): boolean;
web/lib/store.tsx:18:export type Child = { nickname: string; ageBand: "8–9" | "10–12"; preference: string };
web/lib/store.tsx:31:    child: { nickname: "con", ageBand: "8–9", preference: "" },
web/lib/store.tsx:36:export const ageBand = (age: number): Child["ageBand"] => (age <= 9 ? "8–9" : "10–12");
web/lib/store.tsx:55:    child: { nickname: "An", ageBand: "8–9", preference: "Gợi ý từng bước ngắn" },
web/lib/store.tsx:471:        return { child: { nickname: childName, ageBand: "8–9" as const, preference: "" }, consent: { guidance: has("guidance"), photo: has("photo"), learningProfile: has("learning_profile") } };
web/lib/store.tsx:476:        child: { nickname: k?.nickname ?? "con", ageBand: ageBand(k?.age ?? 8), preference: "" },
web/app/(child)\page.tsx:19:  const greet = child.ageBand === "8–9" ? "Con chạm một nút để bắt đầu nhé." : "Hôm nay con muốn Lạc giúp gì?";
web/app/(child)\hoi-bai\flow.ts:60:  "+": { question: "Có 3 quả bóng, thêm 2 quả nữa. Có tất cả mấy quả bóng?", answer: 5, why: "Gộp 3 quả và 2 quả: 3 + 2 = 5." },
web/app/(child)\hoi-bai\flow.ts:61:  "−": { question: "Có 7 cái kẹo, cho bạn 3 cái. Còn lại mấy cái kẹo?", answer: 4, why: "Bớt 3 cái khỏi 7 cái: 7 − 3 = 4." },
web/app/(child)\hoi-bai\flow.ts:62:  "×": { question: "Có 3 túi, mỗi túi 2 quả táo. Có tất cả mấy quả táo?", answer: 6, why: "3 nhóm, mỗi nhóm 2 quả: 2 + 2 + 2 = 6." },
web/app/(child)\hoi-bai\page.tsx:17:type Step = "choose" | "input" | "photo" | "reading" | "sample" | "blurry" | "confirm" | "unsure" | "missing" | "multi" | "stuck" | "solve" | "check" | "done" | "stopped" | "adult"
web/app/(child)\hoi-bai\page.tsx:64:  const [step, setStep] = useState<Step>(review ? (live ? "prepare" : "solve") : de ? "confirm" : params.get("mau") ? "sample" : params.get("go") ? "input" : anh && consent.photo ? "photo" : anh ? "input" : "choose");
web/app/(child)\hoi-bai\page.tsx:73:  const [answer, setAnswer] = useState("");
web/app/(child)\hoi-bai\page.tsx:141:    go(editing ? "solve" : "stuck");
web/app/(child)\hoi-bai\page.tsx:165:    go("solve");
web/app/(child)\hoi-bai\page.tsx:208:      const corrections: { role?: string; value?: number; text?: string }[] = pick.quantities
web/app/(child)\hoi-bai\page.tsx:210:      if (pickText.trim() !== pick.text) corrections.push({ text: pickText.trim() });
web/app/(child)\hoi-bai\page.tsx:211:      const p = await store.api.confirmPhotoProblem(upId.current, { extraction_version: ex.extraction_version, selected_question_index: pick.index, ...(corrections.length ? { corrections } : {}) });
web/app/(child)\hoi-bai\page.tsx:222:    if (n > level) { if (n === 4) lesson.solution(); else lesson.hint(n); }
web/app/(child)\hoi-bai\page.tsx:252:    if (item && ["stuck", "solve", "check"].includes(step)) {
web/app/(child)\hoi-bai\page.tsx:410:          {lesson.ready() && <button type="button" className="btn ghost" onClick={() => { setText(item?.question ?? text); go("solve"); }}>Giữ đề cũ</button>}
web/app/(child)\hoi-bai\page.tsx:445:      {item && (step === "stuck" || step === "solve" || step === "check") && (
web/app/(child)\hoi-bai\page.tsx:448:      {item && (step === "stuck" || step === "solve") && <Facts item={item} />}
web/app/(child)\hoi-bai\page.tsx:454:            <button key={label} type="button" className="option" onClick={() => { go("solve"); setSay(reply); }}>{label}</button>
web/app/(child)\hoi-bai\page.tsx:456:          <button type="button" className="btn primary" onClick={() => go("solve")}>Con thử làm luôn</button>
web/app/(child)\hoi-bai\page.tsx:460:      {item && step === "solve" && (
web/app/(child)\hoi-bai\page.tsx:476:              const value = answer.trim();
web/app/(child)\hoi-bai\page.tsx:482:                <input className="input num-input" inputMode="numeric" autoComplete="off" value={answer} onChange={(e) => setAnswer(e.target.value)} />
web/app/(child)\hoi-bai\page.tsx:484:              <button type="submit" className="btn primary" disabled={!answer.trim()}>Thử kết quả</button>
web/app/(child)\hoi-bai\page.tsx:526:            setSay(Number(answer.trim()) === check.answer && answer.trim() ? `Đúng rồi. ${check.why}` : `Mình cùng xem nhé. ${check.why}`);
web/app/(child)\hoi-bai\page.tsx:532:              <input className="input num-input" inputMode="numeric" autoComplete="off" value={answer} readOnly={checked} onChange={(e) => setAnswer(e.target.value)} />
web/app/(child)\hoi-bai\page.tsx:534:            {!checked && <button type="submit" className="btn primary" disabled={!answer.trim()}>Trả lời</button>}
web/app/(child)\hoi-bai\page.tsx:570:      {!terminal && step !== "solve" && step !== "choose" && (
web/app/(child)\hoi-bai\page.tsx:573:      {item && ["stuck", "solve", "check"].includes(step) && (
web/app/(child)\hoi-bai\useLesson.ts:55:  function post(type: "hint" | "attempt" | "solution_viewed" | "stopped", detail: string, after?: (seq: number) => Promise<void>, graded?: { answer: string; step_key: "plan" | "calc" }) {
web/app/(child)\hoi-bai\useLesson.ts:62:        if (type === "hint" || type === "solution_viewed") supportSeq.current = seq;
web/app/(child)\hoi-bai\useLesson.ts:76:    solution() { post("solution_viewed", "l4"); },
web/app/(child)\hoi-bai\useLesson.ts:79:    attempt(item: Item, skill: Skill, correct: boolean, level: number, answer?: string) {
web/app/(child)\hoi-bai\useLesson.ts:84:      post("attempt", level >= 4 ? "after_solution" : correct ? "ok" : "wrong", async (seq) => {
web/app/(child)\hoi-bai\useLesson.ts:87:          sessionId: s.id, problemKey: p.key, problemVersion: p.version, source: p.source, item, skill, correct, level, answer,
web/app/(child)\hoi-bai\useLesson.ts:90:      }, answer !== undefined && answer.length > 0 && answer.length <= 40 ? { answer, step_key: skill === 0 ? "plan" : "calc" } : undefined); // R3-04: đáp án gắn vào chính sự kiện attempt lúc tạo
web/app/(child)\tien-bo\page.tsx:32:    : last.corrected ? "Lần trước con làm được bước này sau một gợi ý. Mình thử thêm nhé."
web/app/(child)\viec-hom-nay\[id]\page.tsx:64:    <button type="button" className="btn" disabled={busy} onClick={() => run({ type: task.needsHelp ? "resolve_help" : "ask_help" })}>

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "rg -n 'item\\.|math|age|Vì sao|check =' 'web/app/(child)/hoi-bai/page.tsx' | Select-Object -First 43; rg -n 'answer|result|solution|correct|export' web/lib/math.ts | Select-Object -First 27; rg -n 'đáp án|máy chủ|tuổi|bàn phím|quá hạn|mở lại|nguồn|lỗi' docs/23-chia-task.md | Where-Object {"'$_ -match '"'"'^(5[4-9]|[67]'"\\d|8\\d)\\d:'}" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 114ms:
7:import { Loading, PageHeader } from "@/components/ui";
9:import { hasBlank, imageProblem } from "@/lib/lesson";
11:import { findItem, observe, photos, type Item, type Skill } from "@/lib/math";
21:export default function Page() {
36:        <PageHeader title="Hỏi bài" />
227:  function nextStep(message: string, observed = "") {
231:    setSay(message);
280:      <PageHeader title={review ? "Bài ôn" : "Hỏi bài"} sub={live ? undefined : "Bản thử, dữ liệu giả"} back="/"
300:                <button type="button" className="btn" onClick={() => openPhoto(false)}><Icon name="image" />Chọn ảnh</button>
386:            {!live && <li><button type="button" className="option" onClick={() => go("blurry")}><Icon name="image" />Mẫu: ảnh mờ, không đọc rõ số</button></li>}
446:        <QuestionCard text={item.question} compact={step !== "stuck" && item.question.length > 110 && (level > 0 || skill > 0 || step === "check")} />
481:                {item.a} {item.op} {item.b} bằng bao nhiêu?
512:            <p className="eq">{item.a} {item.op} {item.b} = {item.result}</p>
521:        const check = understandingCheck(item);
574:        <button type="button" className="btn ghost" onClick={() => { setText(item.question); setFromPhoto(false); go("confirm"); }}><Icon name="edit" />Sửa đề</button>
616:    if (live && file.type.startsWith("image/") && file.size > 3.5 * 1024 * 1024) blob = (await shrink(file)) ?? file;
617:    const bad = imageProblem(blob.type, blob.size);
633:        <Icon name={capture ? "camera" : "image"} />{url ? (capture ? "Chụp lại" : "Chọn lại") : capture ? "Mở camera chụp bài" : "Chọn ảnh bài toán"}
634:        <input type="file" accept="image/png,image/jpeg,image/webp" capture={capture ? "environment" : undefined} onChange={(e) => void choose(e.target.files?.[0])} />
656:  if (item.op === "×") return null;
657:  const draw = item.a <= 20 && item.b <= 20;
658:  const second = item.op === "+" ? "Được thêm" : "Bớt đi";
660:    <div className="facts" role="group" aria-label={`Dữ kiện: đang có ${item.a}, ${second.toLowerCase()} ${item.b}`}>
661:      <div className="fact"><b>Đang có</b><span className="num">{item.a}</span>{draw && <Dots n={item.a} />}</div>
662:      <div className={`fact ${item.op === "+" ? "add" : "take"}`}><b>{second}</b><span className="num">{item.b}</span>{draw && <Dots n={item.b} />}</div>
669:    const bmp = await createImageBitmap(file);
673:    c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
674:    return await new Promise<Blob | null>((r) => c.toBlob(r, "image/jpeg", 0.85));
2:export * from "./math-eval.ts";
5:export type Item = {
7:  question: string; level: 0 | 1; a: number; b: number; result: number;
9:export type Skill = 0 | 1;
10:export type Observation = {
12:  independent: boolean; corrected: boolean;
17:export const topics = [
22:export const skills = ["Chọn phép tính", "Tính kết quả"] as const;
23:export const levels = ["Cơ bản", "Có nhớ hoặc mượn"] as const;
32:  return { id, topic, knowledge, op, hint, question, level, a, b, result: [a + b, a - b, a * b][type] };
35:export const photos: Item[] = [
39:export const bank: Item[] = [
47:export const findItem = (id: string) => [...photos, ...bank].find((q) => q.id === id);
49:export function observe(task: Item, skill: Skill, first: string, retry: string | null = null): Observation {
50:  const expected = skill === 0 ? task.op : String(task.result);
51:  return { task, skill, first, retry, independent: first === expected, corrected: first !== expected && retry === expected };
53:export const observationStatus = (e: Observation) =>
54:  e.independent ? "Đúng ngay" : e.corrected ? "Đúng sau gợi ý" : "Chưa đúng sau gợi ý";
56:export type Pick = { skill: Skill; task: Item; group: Observation[]; misses: number };
58:export function recommend(history: Observation[]): Pick[] {
565:- **Màu đề xuất để thử** — Nền kem `#FAFAF7`, chữ xanh than `#20343B`, nút chính xanh ngọc `#147D73`. Dùng nền bạc hà cho việc đã xác nhận, tím nhạt cho bản tin của Lạc, cam nhạt cho yêu cầu giúp. Dành đỏ cho lỗi hoặc xóa. Luôn kèm chữ và biểu tượng, kiểm độ tương phản chữ thường tối thiểu 4,5:1.
576:| 2. Cần ba mẹ | Một yêu cầu ưu tiên và số yêu cầu còn lại. Ví dụ “An cần giúp chuẩn bị cặp”. Chỉ nêu bước nếu nguồn có bước đó | “Xem việc” mở đúng việc. Nếu con tự báo xong, dùng “Xem và xác nhận”. Chạm thẻ chưa làm đổi trạng thái |
578:| 4. Lạc kể ba mẹ nghe | Hình Lạc nhỏ, một quan sát có nguồn, một gợi ý ngắn và “Xem hoạt động”. Bỏ qua thẻ nếu chỉ lặp yêu cầu phía trên | Mở sự kiện gốc với người thực hiện, thời điểm và trạng thái hiện tại |
579:| 5. Việc và luyện tập | Hiện trước tối đa ba việc, có “Xem tất cả”. Tách “Luyện tập” và “Nhật ký gia đình” bên dưới | Mở từng nhóm để xem thêm, lọc ngày và truy nguồn |
583:- Đếm mỗi việc một lần theo ngày dự kiến và trạng thái hiện tại. Việc mở lại phải rời số “Đã xác nhận”. Không cộng bản nháp, việc hủy hoặc phiên luyện tập vào số hoàn thành. Yêu cầu giúp còn mở từ ngày khác có thể hiện riêng kèm ngày, tránh cộng vào số hôm nay.
585:- Ví dụ khi có sự kiện tự báo và chưa xác nhận, dùng “An báo đã chuẩn bị cặp lúc 20:15. Ba mẹ cùng An kiểm tra lại nhé.” Sau xác nhận hoặc mở lại, cập nhật thẻ theo trạng thái mới. Tránh lặp giải thích quy tắc ở cả đầu và cuối màn hình.
586:- Dùng câu mẫu từ sự kiện được phép ở B11. Khi chỉ có dữ liệu trên thiết bị, ghi “Trên máy này”. Không suy diễn cảm xúc, năng lực hay hiển thị hội thoại, ảnh đề. Bản thử gợi ý X4 theo T14 chỉ dùng nguồn giả.
594:3. Giữ “Giao cho An” làm nút chính, “Lưu nháp” làm nút phụ. Khi đang gửi, chặn bấm lặp. Nếu lỗi, giữ nội dung vừa nhập để thử lại. Chỉ báo đã giao sau khi máy chủ chấp nhận.
601:Tại `/phu-huynh/tien-bo`, thiết kế riêng từng trạng thái. Bản mẫu B01 dùng số liệu giả có nhãn minh họa. Chỉ đưa thống kê học tập vào sản phẩm khi có phạm vi, quyền và nguồn dữ liệu phù hợp.
607:| Ít quan sát | Hiện từng lần có nguồn, thời điểm và mức trợ giúp. Chưa kết luận xu hướng |
608:| Đủ bằng chứng theo B17 | Cho chọn 7 hoặc 30 ngày nếu nguồn hỗ trợ. Biểu đồ cột ghi rõ đơn vị và ngày. Dưới biểu đồ hiện từng bước, ví dụ “Tự chọn phép tính 3 trong 5 lần quan sát”, có lối xem từng lần và báo sai |
616:- **Gia đình** tại `/phu-huynh/ho-so` — Nhóm theo “Hồ sơ của con”, “Thiết bị và tài khoản”, “Quyền riêng tư”, “Quản lý và xóa dữ liệu”. Hiện tên trẻ ngay trên phần chỉnh quyền. Mỗi quyền có trạng thái, tác dụng khi bật và hệ quả khi tắt. Giữ đường dẫn xóa dễ tìm, xác nhận đúng đối tượng và hiển thị trạng thái đang xử lý hoặc lỗi.
618:- **Đổi vai** — Chỉ chuyển giao sau khi máy chủ xác nhận đúng hồ sơ. Khi lỗi, giữ nguyên vai trò hợp lệ và cho thử lại. Kiểm tra nút quay lại của trình duyệt, tải lại và mở đường dẫn trực tiếp đều không cho trẻ xem khu ba mẹ khi chưa xác thực lại.
629:| Gửi lời nhắn → xác nhận → mở lại → tải lại | Lời nhắn không làm tăng số đã xác nhận. Sau mở lại, số đếm và chi tiết khớp máy chủ, nhật ký vẫn giữ nguồn |
632:| Tên hoặc tiêu đề dài, phóng to chữ, dùng bàn phím | Không tràn ngang, không mất nút, thanh dưới không che nội dung, thấy rõ vị trí đang chọn |
639:## Giao diện của bé 8–12 tuổi · Hướng dẫn triển khai từng màn
649:| 1 | [BE01–04 · Khung và Nhà](#be-nha) | B01c, B05b | Mở Nhà, chuyển bốn mục, tìm việc và mở Hỏi bài ở hai nhóm tuổi |
675:2. Đưa “Trả máy cho ba mẹ” kèm biểu tượng khóa lên đầu Nhà. Dùng lại thao tác chuyển phiên trong ChildShell. Nếu thất bại, báo lỗi và giữ đúng vai hiện tại. Không chuyển thẳng vào trang quản trị. Khu ba mẹ yêu cầu xác thực lại.
697:5. Chọn thẻ việc theo thứ tự đang làm hoặc tạm dừng → đã giao đến hạn → chờ ba mẹ. Trong cùng nhóm ưu tiên ngày sớm hơn. Dùng cùng tập việc hiển thị ở trang Việc. Việc quá hạn ghi ngày thật. Thẻ chỉ mở đúng việc, không tự bắt đầu. Khi trống, giữ đường dẫn “Xem việc” gọn và dùng chỗ còn lại cho bài mẫu. Khi tải lỗi, hiện “Chưa xem được việc · Thử lại”.
703:**BE04 · Viết câu thoại theo tuổi.** Dùng nhóm tuổi đã khai báo. Bé 8–9 tuổi đọc một ý mỗi lượt, ưu tiên chạm. Bé 10–12 tuổi thấy cùng thao tác và có thể mở “Vì sao?”. Khi thiếu tuổi, dùng câu ngắn. Ví dụ ở bước chọn phép tính, hỏi “Có thêm 4 quả. Cam nhiều lên hay ít đi?”. Khi mở giải thích, thêm “Tìm xem đề hỏi tổng hay số còn lại.” Không lặp cùng câu ở tiêu đề, lời Lạc và ghi chú. Giữ thông tin ai được xem dữ liệu ngay tại bước liên quan.
716:| 2B. Chụp hoặc chọn | Minh họa tờ giấy nằm trong khung, nhắc “Chỉ chụp phần bài toán nhé”. Xem trước, cắt nếu được hỗ trợ, “Chụp lại” và “Dùng ảnh này” | Xử lý camera bị từ chối, hủy chọn, sai kiểu, quá dung lượng. Luôn có đường gõ đề. Chỉ tải lên sau khi bé chọn dùng ảnh và máy chủ kiểm quyền |
719:| 5. Bắt đầu học | Đưa câu hỏi đầu tiên vào vùng nhìn thấy. Nếu xuất phát từ việc, giữ lối “Về việc của con” | Không tự đánh dấu bước ngoài đời. Khi lỗi lưu, tách rõ kết quả bé vừa thử với trạng thái đã lưu. Thử lại không tạo hai lượt |
726:**BE06 · Làm theo thứ tự danh sách → chi tiết → bước → báo xong.** Điểm sửa trong `web/app/(child)/` gồm `viec-hom-nay/page.tsx`, `viec-hom-nay/[id]/page.tsx`, `viec-hom-nay/StepGuide.tsx` và `chuan-bi-cap/page.tsx`. Đối chiếu hành động với `web/lib/tasks.ts` và kết quả máy chủ.
729:2. **Chi tiết.** Từ trên xuống là tên việc, nhãn “Ba mẹ giao”, lời nhắn gần nhất nếu có, bước đang làm và nút chính. Việc mới có “Bắt đầu”. Chỉ sang trạng thái đang làm khi máy chủ nhận. Việc không chia bước có ô “Con đã làm việc này” trước nút báo xong. Không tự tích khi trẻ mở hoặc giải xong một bài.
730:3. **Soạn cặp.** Nếu có việc soạn cặp được giao, cho chọn “Mở việc ba mẹ giao” hoặc “Chỉ tập thử”. Nếu có nhiều việc, cho chọn theo tên và ngày. Khi tập riêng, hiện nhãn “Tập thử · Không báo cho ba mẹ”, dùng tiến độ riêng trong tab. Nếu ứng dụng đã tải, các bước mẫu và gợi ý cục bộ vẫn dùng được khi mất mạng hoặc AI lỗi.
733:6. **Sau phản hồi.** Khi ba mẹ xác nhận, hiện “Ba mẹ đã xác nhận”. Nếu yêu cầu xem lại, đưa lời nhắn và bước liên quan lên đầu, lấy trạng thái mới từ máy chủ. Khi việc bị hủy hoặc đổi phiên bản trong lúc bé thao tác, dừng gửi, tải trạng thái hiện tại và giải thích thay đổi. Không tự gửi lại thao tác cũ lên phiên bản mới.
750:| Việc đang làm, có thể gửi | “Báo ba mẹ con cần giúp” → đang gửi → chỉ khi máy chủ nhận mới hiện “Ba mẹ sẽ thấy khi mở ứng dụng.” Kèm “Nếu cần ngay, con hãy hỏi người lớn an toàn ở gần.” |
752:| Gửi lỗi hoặc mất mạng | “Chưa báo được” và “Thử lại”. Giữ lối tìm người lớn gần đó. Không hiển thị dấu tích thành công |
755:**Kiểm xong lượt 3** — Mở cùng một việc trước và sau “Bắt đầu”, kiểm yêu cầu thực tế từ phía ba mẹ. Chạy trọn năm bước mẫu rồi kiểm việc được giao vẫn giữ nguyên. Sau đó chạy việc thật, báo, xác nhận và mở lại. Tải lại ở cả hai vai sau mỗi lần đổi trạng thái.
773:- Khi quyền cho phép lưu, thông báo ngắn trước lượt thử đầu rằng bé và ba mẹ có thể xem lại bước làm. Khi tắt, không hứa lưu. Cho mở “Ba mẹ thấy gì?”. Tránh lặp hộp thông báo dài sau mỗi đáp án.
777:**BE09 · Chỉ dựng hình khi kiểm được dữ kiện.** Dùng mẫu đã duyệt, đúng phép toán, đơn vị và phiên bản đề. Tách hình khỏi phần chấm. Nếu thiếu dữ kiện, số quá lớn cho mẫu, phiên bản thay đổi hoặc hình không tải, trở lại đề chữ và gợi ý đã kiểm. Minh họa có mô tả bằng chữ tương đương, không đọc từng hình qua trình đọc màn hình. Không đưa đáp án vào nhãn ẩn trước khi bé chọn xem.
785:| Tính | Nhập kết quả vào “13 + 4 = …”, bàn phím số cho bài số nguyên. Bấm “Thử kết quả” | Chưa nhập thì chưa gửi. Giữ ô trong vùng thấy khi mở bàn phím. Chặn gửi lặp. Phản hồi đúng theo lượt hợp lệ mới nhất |
786:| Kiểm tra | Trả lời đúng hoặc chủ động xem lời giải | Có thể gộp hai nhóm, hiện “13 + 4 = 17”. Phân biệt tự trả lời, làm sau gợi ý và đã xem cách làm. Nếu hình đã cho thấy đáp án trước, không ghi là tự tìm ra |
794:1. X1 tại bước vướng của 42 − 16. Cho chuyển 16 nhãn từ nhóm 42 hoặc bớt 10 rồi 6. Luôn giữ tổng hai vùng là 42. Có nút chạm và bàn phím thay thao tác kéo, có “Làm lại”. Nếu đã lộ 26, ghi đã xem kết quả.
795:2. X2 chỉ mời sau khi kết thúc. Gắn nhãn “Trò chơi tìm lỗi” ngay khi đưa cách sai 3 + 4 cho ba hộp, mỗi hộp bốn bút. Cho xếp ba nhóm hoặc bỏ qua để xem 4 + 4 + 4 = 12. Đóng thẻ phải loại lời giải sai khỏi màn chính. Không chấm trò chơi thành kết quả học.
810:| Có nhiều bước | Mỗi thẻ gồm hình, tên bước, một dòng ghi nhận và “Xem lần làm”. Mở rộng mới hiện mức giúp, thời điểm, nguồn và báo sai. Giữ bộ lọc trong “Xem thêm”. Không cộng hai bước thành hai bài |
811:| Đang tải, lỗi, mất quyền | Phân biệt khung chờ với lỗi có “Thử lại”. Đổi trẻ hoặc bị thu hồi thì bỏ ngay nội dung cũ và bỏ qua phản hồi muộn |
823:| Ba mẹ xác nhận rồi mở lại | Nhãn mới và bước cần xem lại nếu có | Số đã xác nhận giảm theo trạng thái hiện tại, còn lịch sử |
826:**BE17 · Đọc hướng dẫn là nhánh tùy chọn.** Chưa bật giọng nói ở bản cơ bản. Khi nhánh V được duyệt, đặt “Nghe hướng dẫn” cạnh câu hiện tại, bấm mới phát, có dừng, đổi bước thì ngắt. Giữ chữ và thao tác chạm khi âm thanh lỗi. Không xin micro chỉ để phát câu hướng dẫn. Sticker trả lời, hộp thư độc lập, lưu trạng thái đọc và trang trí phòng riêng cần chốt phạm vi trước khi thêm dịch vụ.
831:**Chuẩn bị.** Dùng dữ liệu tổng hợp cho một bé 9 tuổi và một bé 11 tuổi, một gia đình khác để kiểm cách ly. Tạo một việc không có bước, một việc có bước, một lời nhắn giả. Chạy trên 360 × 780, 390 × 844 và kiểm bố cục ở 768 × 1024, 1280 × 800. Nếu chỉ mô phỏng kích thước trên trình duyệt, ghi rõ chưa thử máy thật.
839:| 05 · Hỗ trợ | Xin giúp trước khi bắt đầu, sau khi bắt đầu, khi mất mạng và sau khi đã được giúp | Nhãn đúng tác dụng, hai vai khớp sau khi lưu. Khi lỗi không báo thành công |
841:| 07 · Gia đình | Gửi lời nhắn, đọc, tự báo, xác nhận, mở lại | Khớp bảng BE16, không ghi trùng khi chạm nhanh hai lần |
843:| 09 · Khả năng tiếp cận | Chỉ dùng phím, mở bàn phím số, tăng chữ 200%, giảm chuyển động, tắt ảnh | Không mất chức năng, không kẹt tiêu điểm, có cách thay kéo thả, nút không bị thanh dưới che |
848:**Quan sát B01e.** Sau khi có đồng ý phù hợp, thử riêng hai nhóm tuổi. Không chỉ vị trí nút trước. Yêu cầu lần lượt “Con muốn hỏi Lạc bài này”, “Con tìm việc ba mẹ giao nhé”, “Nếu con bấm đây, ba mẹ đã biết chưa?” và “Con muốn nghỉ thì làm thế nào?”. Ghi thời gian tìm đường hỏi bài, mục tiêu trong 5 giây, số lần bấm nhầm, lần cần nhắc và câu trả lời về việc đã báo hay chưa. Tách kết quả quan sát khỏi kiểm tra phần mềm. Nếu chưa thử, ghi “chưa đo”.

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command '$p=Get-Content -Encoding utf8 -LiteralPath '"'web/app/(child)/hoi-bai/page.tsx'; "'$p[125..160];$p[232..251];$p[460..478]; Get-Content -Encoding utf8 web/lib/overview.ts,web/lib/child-home.ts; rg -n '"'ngay|date|summary|day|error' web/app/phu-huynh/page.tsx" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 70ms:
    setLevel(0);
    setChecked(false);
    go("choose");
  }
  /** Lưu đề lên máy chủ (hoặc sửa đề, version tăng) rồi mở phiên. Lỗi thì ở lại màn hiện tại để thử lại. */
  async function begin(found: Item, src: Source, from?: Parameters<typeof lesson.adopt>[0]) {
    setBusy(true); setErr("");
    source.current = src;
    const editing = lesson.ready();
    const e = from ? await lesson.adopt(from, src) : await lesson.submitProblem(found.question, src, undefined, bankIdOf(found, src));
    setBusy(false);
    if (e) return setErr(e);
    if (editing) { flushObservation(); setLevel(0); setSkill(0); maxLevel.current = 0; setChecked(false); }
    setItem(found);
    ensureSession(found);
    go(editing ? "solve" : "stuck");
  }
  function confirm() {
    const found = matchItem(text);
    if (!found) {
      if (!hasNumber(text) || hasBlank(text)) return go("missing");
      const many = splitQuestions(text);
      if (many.length > 1) { setParts(many); return go("multi"); }
      return go("unsure");
    }
    void begin(found, review ? "bank" : "text");
  }
  // Tự mở bài ôn đúng một lần. Lỗi thì dừng và chờ con bấm "Thử lại" (không tự gọi lại mỗi lần render).
  const autoPrepare = useRef(new AutoGate(1));
  useEffect(() => {
    if (step === "prepare" && review && autoPrepare.current.take()) void prepare(review);
  });
  async function prepare(q: Item) {
    setBusy(true); setErr("");
    source.current = "bank";
    const e = await lesson.submitProblem(q.question, "bank", undefined, bankIdOf(q, "bank"));
    else { setHow(observed); setQuiz(false); setStep("check"); }
  }
  function attempt(q: Item, value: string) {
    ensureSession(q);
    // Sau khi đã xem cách làm thì câu trả lời không còn là bằng chứng.
    if (level < 4) {
      if (!tries.current) tries.current = { item: q, skill, first: level ? HINTED : value, retry: level ? value : null };
      else tries.current.retry = value;
    }
    const expected = skill === 0 ? q.op : String(q.result);
    lesson.attempt(q, skill, value === expected, level, value);
    if (value === expected) {
      const observed = level === 4 ? "Con đã xem cách làm rồi mới đi tiếp." : level > 0 || maxLevel.current > 0 ? "Con tính đúng sau khi xem gợi ý." : "Con làm đúng ngay lần đầu.";
      return nextStep(level === 4 ? "Mình cùng đi tiếp nhé." : skill === 0 ? "Con đã chọn đúng phép tính." : "Con đã tính đúng kết quả.", observed);
    }
    setSay("Con đã thử một cách. Mình xem lại cùng gợi ý rồi thử tiếp nhé.");
    if (level === 0) raiseLevel(q, 1);
  }
  function askAdult() {
    if (item && ["stuck", "solve", "check"].includes(step)) {
        <div className="stack">
          {review && <p className="note">{notice}</p>}
          {say && <LacSays size={72}>{say}</LacSays>}
          {skill === 0 ? (
            <div className="stack" role="group" aria-label="Chọn phép tính">
              <h2>Con chọn phép tính nào?</h2>
              <div className="ops">
                {ops.map(([op, name]) => (
                  <button key={op} type="button" className="option" onClick={() => attempt(item, op)}><b aria-hidden="true">{op}</b><span>{name}</span></button>
                ))}
              </div>
            </div>
          ) : (
            <form className="stack" onSubmit={(e) => {
              e.preventDefault();
              const value = answer.trim();
              if (!/^\d+$/.test(value)) return setSay("Con nhập một số nhé.");
              attempt(item, String(Number(value)));
            }}>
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
  return raw === "help" || raw === "wait" || raw === "done" ? raw : null;
}
const KEY: Record<Bucket, string> = { help: "giup", wait: "cho", done: "xong" };
const FROM_KEY: Record<string, Bucket> = { giup: "help", cho: "wait", xong: "done" };
export const filterFromQuery = (raw: string | null | undefined): Bucket | null => (raw ? FROM_KEY[raw] ?? null : null);
/** Địa chỉ màn Hôm nay đúng ngày và bộ lọc đang xem. Ngày mặc định (hôm nay) và không lọc thì không thêm gì. */
export function overviewHref(day: string, filter: Bucket | null, now: Date = new Date()): string {
  const q = new URLSearchParams();
  if (day !== shiftDay(now, 0)) q.set("ngay", day);
  if (filter) q.set("loc", KEY[filter]);
  const s = q.toString();
  return s ? `/phu-huynh?${s}` : "/phu-huynh";
}
/** Địa chỉ quay lại do trang trước đưa vào query: chỉ nhận đường dẫn nội bộ của khu ba mẹ, nếu không thì về /phu-huynh. */
export function safeBack(raw: string | null | undefined): string {
  if (!raw || raw.length > 200 || /[\\\s]/.test(raw)) return "/phu-huynh";
  if (raw !== "/phu-huynh" && !raw.startsWith("/phu-huynh?") && !raw.startsWith("/phu-huynh/")) return "/phu-huynh";
  if (raw.includes("//") || raw.includes("..")) return "/phu-huynh";
  return raw;
}
export function dayLabel(day: string, now: Date = new Date()): string {
  const [y, m, d] = day.split("-");
  const short = `${d}/${m}`;
  if (day === shiftDay(now, 0)) return `Hôm nay, ${short}`;
  if (day === shiftDay(now, 1)) return `Ngày mai, ${short}`;
  if (day === shiftDay(now, -1)) return `Hôm qua, ${short}`;
  return `${short}/${y}`;
}
export function stepDay(day: string, delta: number, now: Date = new Date()): string {
  const d = new Date(`${day}T12:00:00`);
  d.setDate(d.getDate() + delta);
  return parseDay(d.toLocaleDateString("en-CA"), now) === d.toLocaleDateString("en-CA") ? d.toLocaleDateString("en-CA") : day;
}

/** Số quan sát được tính cho từng ngày trong `span` ngày gần nhất (kể cả ngày bằng 0). Thuần, kiểm được. */
export function perDay(days: string[], span: 7 | 30, now: Date = new Date()): { day: string; n: number }[] {
  const out = Array.from({ length: span }, (_, i) => ({ day: shiftDay(now, i - (span - 1)), n: 0 }));
  for (const d of days) { const hit = out.find((x) => x.day === d); if (hit) hit.n += 1; }
  return out;
}

import type { Task } from "./tasks.ts";

const open = (t: Task) => t.status === "assigned" || t.status === "in_progress";

/** Thứ tự ưu tiên (BE02): đang làm hoặc tạm dừng, rồi đã giao đến hạn, rồi chờ ba mẹ. Cùng nhóm thì ngày sớm hơn trước. Chỉ chọn, không bắt đầu việc. */
export function pickPriority(tasks: Task[], today: string): Task | undefined {
  const rank = (t: Task) =>
    t.status === "in_progress" ? 0 : t.status === "assigned" && t.dueDate <= today ? 1 : t.status === "child_reported_done" ? 2 : 9;
  return tasks.filter((t) => rank(t) < 9).sort((a, b) => rank(a) - rank(b) || a.dueDate.localeCompare(b.dueDate))[0];
}

/** Số việc còn phải làm đến hôm nay (cùng tập với trang Việc). */
export const dueCount = (tasks: Task[], today: string) => tasks.filter((t) => open(t) && t.dueDate <= today).length;
9:import { BUCKET_LABEL, bucketOf, countDay, dayLabel, FILTERS, filterFromQuery, listFor, needList, overviewHref, parseDay, stepDay, type Bucket } from "@/lib/overview";
11:import { today, useStore, type Session } from "@/lib/store";
27:/** Tóm tắt từ /api/summary (dựng từ sự kiện, mẫu câu cố định) của ĐÚNG ngày đang xem. Đổi con hoặc ngày: bỏ ngay dữ liệu cũ và phản hồi muộn. */
28:function useSummary(day: string) {
31:  const [error, setError] = useState("");
40:    api.summary(activeChildId, day).then((d) => { if (mine()) { setData(d); setError(""); } }, (e) => { if (mine() && !isSessionError(e)) setError(friendly(e)); }).finally(() => { if (mine()) setLoading(false); });
41:  }, [api, activeChildId, mode, day]);
42:  useEffect(() => { latest.current.bump(); setData(null); setError(""); }, [activeChildId, day]);
44:  return { data, error, loading, retry: load };
48:  return <Suspense fallback={<Skeleton label="Đang mở tổng quan…" rows={4} />}><Today /></Suspense>;
51:function Today() {
56:  const day = parseDay(params.get("ngay"));
58:  const summary = useSummary(day);
62:  const back = overviewHref(day, filter);
79:  const counts = countDay(tasks, day);
80:  const need = needList(tasks, day);
82:  const dayList = listFor(tasks, day, filter);
83:  const shown = showAll ? dayList : dayList.slice(0, SHOWN);
84:  const isToday = (iso: string) => new Date(iso).toLocaleDateString("en-CA") === today();
85:  const helpSessions = sessions.filter((s) => s.askedAdult && (s.outcome === "active" || isToday(s.startedAt)));
86:  const reportAt = (t: Task): string | undefined => summary.data?.child_reported.find((i) => i.taskId === t.id && i.type === "child_report_done")?.at
102:      const i = [...(summary.data?.child_reported ?? [])].filter(ok).sort((a, b) => rank(a) - rank(b) || b.at.localeCompare(a.at))[0];
120:  ) : !demo && summary.loading && !summary.data ? <Skeleton label="Đang tải bản tin của Lạc…" rows={1} />
121:    : !demo && summary.error ? (
124:        <p>{summary.error}</p>
125:        <div><button type="button" className="btn primary" onClick={summary.retry}><Icon name="refresh" size={18} />Thử lại</button></div>
130:    <div className={styles.today}>
133:        <div className={styles.dayBar} role="group" aria-label={`Ngày đang xem của ${name}`}>
134:          <button type="button" className="icon-btn" aria-label="Ngày trước" onClick={() => go(stepDay(day, -1), filter)}><Icon name="back" size={20} /></button>
135:          <p className={styles.dayLabel} role="status"><Icon name="calendar" size={18} />{dayLabel(day)}</p>
136:          <button type="button" className="icon-btn" aria-label="Ngày sau" onClick={() => go(stepDay(day, 1), filter)}><Icon name="chevron" size={20} /></button>
138:        <div className={styles.dayActions}>
139:          {day !== today() && <button type="button" className="btn" onClick={() => go(today(), filter)}>Về hôm nay</button>}
151:            {first.dueDate !== day && <span className="chip">Ngày {formatDay(first.dueDate)}</span>}
168:              <summary>Còn {need.length - 1} yêu cầu khác</summary>
170:                {need.slice(1).map((t) => <li key={t.id}><TaskRow task={t} href={open(t)} showDay={t.dueDate !== day} /></li>)}
196:        <h2 id="tom-tat" className="sr-only">Tóm tắt {dayLabel(day)} của {name}</h2>
201:              onClick={() => go(day, filter === b ? null : b)}>
216:          <h2 id="viec">{filter ? BUCKET_LABEL[filter] : "Việc của ngày này"} <span className="muted">({dayList.length})</span></h2>
217:          {filter && <button type="button" className="btn" onClick={() => go(day, null)}>Bỏ lọc</button>}
222:        {dayList.length === 0 ? (
227:                <button type="button" className="btn" onClick={() => go(day, null)}>Bỏ lọc</button>
239:            {dayList.length > SHOWN && (
241:                {showAll ? "Thu gọn" : `Xem tất cả (${dayList.length})`}
251:          <summary><Icon name="book" size={18} />Luyện tập của con ({sessions.length})</summary>
276:          <summary><Icon name="history" size={18} />Nhật ký gia đình</summary>
277:          {!demo && summary.data && (
279:              {!summary.data.items.length && <p className="muted">Chưa có hoạt động nào trong ngày này.</p>}
281:                {summary.data.items.map((i) => (
293:              <p className="muted small">{summary.data.note}</p>
296:          {!demo && !summary.data && <p className="muted">{summary.error ? "Chưa tải được nhật ký." : "Đang tải nhật ký…"}</p>}
304:                  <summary>Nguồn: sự kiện của việc “{t.title}”</summary>

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "rg -n 'key=|ChildAccount|set[A-Z]|activeChild|pin|PIN' web/app/phu-huynh/_components/ChildAccountPanel.tsx web/app/phu-huynh/ho-so/page.tsx | Select-Object -First 40; rg -n 'aria-|button|input' web/components/ChildLoginForm.tsx web/app/vao/page.tsx; rg -n 'file|focus|display: none' web/app/globals.css | Select-Object -Last 24; rg -n 'confirm|report_done|role' web/server/tasks* web/lib/tasks.ts; rg -n 'grade|correct|expected' web/server/learning | Select-Object -First 12" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 exited 1 in 132ms:
web/app/phu-huynh/_components/ChildAccountPanel.tsx:3:import { friendly, isSessionError, type ChildAccountStatus } from "@/lib/api";
web/app/phu-huynh/_components/ChildAccountPanel.tsx:14: * PIN chỉ hiện một lần lúc tạo hoặc đặt lại, Lạc không lưu PIN rõ nên không xem lại được.
web/app/phu-huynh/_components/ChildAccountPanel.tsx:16:export function ChildAccountPanel({ childId }: { childId: string }) {
web/app/phu-huynh/_components/ChildAccountPanel.tsx:19:  const [status, setStatus] = useState<ChildAccountStatus | null>(null);
web/app/phu-huynh/_components/ChildAccountPanel.tsx:20:  const [secret, setSecret] = useState<{ login: string; pin: string; what: string } | null>(null);
web/app/phu-huynh/_components/ChildAccountPanel.tsx:21:  const [login, setLogin] = useState("");
web/app/phu-huynh/_components/ChildAccountPanel.tsx:22:  const [pin, setPin] = useState("");
web/app/phu-huynh/_components/ChildAccountPanel.tsx:23:  const [minutes, setMinutes] = useState(30);
web/app/phu-huynh/_components/ChildAccountPanel.tsx:24:  const [error, setError] = useState("");
web/app/phu-huynh/_components/ChildAccountPanel.tsx:25:  const [info, setInfo] = useState("");
web/app/phu-huynh/_components/ChildAccountPanel.tsx:26:  const [working, setWorking] = useState(false);
web/app/phu-huynh/_components/ChildAccountPanel.tsx:27:  const [tick, setTick] = useState(() => Date.now());
web/app/phu-huynh/_components/ChildAccountPanel.tsx:34:      if (latest.current.isCurrent(tok)) setStatus(s);
web/app/phu-huynh/_components/ChildAccountPanel.tsx:35:    } catch (e) { if (latest.current.isCurrent(tok) && !isSessionError(e)) setError(friendly(e)); }
web/app/phu-huynh/_components/ChildAccountPanel.tsx:38:  useEffect(() => { setSecret(null); setStatus(null); setError(""); setInfo(""); setLogin(""); setPin(""); void refresh(); }, [childId, refresh]);
web/app/phu-huynh/_components/ChildAccountPanel.tsx:40:    const t = setInterval(() => setTick(Date.now()), 1000);
web/app/phu-huynh/_components/ChildAccountPanel.tsx:41:    const p = setInterval(() => { if (document.visibilityState === "visible") void refresh(); }, 4000);
web/app/phu-huynh/_components/ChildAccountPanel.tsx:48:    setError(""); setInfo(""); setWorking(true);
web/app/phu-huynh/_components/ChildAccountPanel.tsx:49:    try { await fn(); await refresh(); } catch (e) { setError(friendly(e)); } finally { setWorking(false); }
web/app/phu-huynh/_components/ChildAccountPanel.tsx:52:    if (pin && !/^\d{4,6}$/.test(pin)) { setError("PIN của bé gồm 4 đến 6 chữ số, hoặc để trống cho Lạc tự tạo."); return Promise.resolve(); }
web/app/phu-huynh/_components/ChildAccountPanel.tsx:56:    const r = await api.createChildAccount(childId, { ...(login.trim() ? { login: login.trim() } : {}), ...(pin ? { pin } : {}), sessionMinutes: minutes });
web/app/phu-huynh/_components/ChildAccountPanel.tsx:57:    setSecret({ login: r.login, pin: r.pin, what: "Đã tạo tài khoản" }); setLogin(""); setPin("");
web/app/phu-huynh/_components/ChildAccountPanel.tsx:73:            {status.devices.length > 0 && <ConfirmButton label={`Đăng xuất máy của ${name}`} question={`Đăng xuất máy của ${name}? Máy của ${name} sẽ thoát ngay, ${name} đăng nhập lại bằng PIN được.`} confirmLabel="Đăng xuất máy" onConfirm={() => void act(async () => { await api.revokeChildSessions(childId); setInfo(`Đã đăng xuất máy của ${name}.`); })} />}
web/app/phu-huynh/_components/ChildAccountPanel.tsx:76:              <select className="input" value={status.sessionMinutes} onChange={(e) => void act(async () => { await api.updateChildAccount(childId, { sessionMinutes: Number(e.target.value) }); setInfo("Đã đổi thời lượng. Có hiệu lực từ lần đăng nhập sau."); })} disabled={working}>
web/app/phu-huynh/_components/ChildAccountPanel.tsx:77:                {DURATIONS.map((d) => <option key={d.min} value={d.min}>{d.label}</option>)}
web/app/phu-huynh/_components/ChildAccountPanel.tsx:81:              <ConfirmButton label="Đặt lại PIN" question={`Đặt lại PIN của ${name}? PIN cũ dùng không được nữa và máy của ${name} (nếu đang đăng nhập) sẽ thoát. PIN mới chỉ hiện một lần.`} confirmLabel="Đặt lại PIN"
web/app/phu-huynh/_components/ChildAccountPanel.tsx:82:                onConfirm={() => void act(async () => { const r = await api.resetChildPin(childId); setSecret({ login: r.login, pin: r.pin, what: "Đã đặt lại PIN" }); })} />
web/app/phu-huynh/_components/ChildAccountPanel.tsx:83:              <button type="button" className="btn" disabled={working} onClick={() => void act(async () => { await api.updateChildAccount(childId, { disabled: !status.disabled }); setInfo(status.disabled ? `Đã bật lại tài khoản của ${name}.` : `Đã tạm khóa tài khoản của ${name}, máy của ${name} đã thoát.`); })}>
web/app/phu-huynh/_components/ChildAccountPanel.tsx:88:              onConfirm={() => void act(async () => { await api.deleteChildAccount(childId); setSecret(null); setInfo("Đã xóa tài khoản đăng nhập của bé."); })} />
web/app/phu-huynh/_components/ChildAccountPanel.tsx:93:            <strong>{secret.what}. Ghi lại ngay, PIN chỉ hiện một lần.</strong>
web/app/phu-huynh/_components/ChildAccountPanel.tsx:95:            <span>PIN</span><span className="secret">{secret.pin}</span>
web/app/phu-huynh/_components/ChildAccountPanel.tsx:96:            <p className="muted small">Trên máy của {name}, mở Lạc (địa chỉ <strong>/vao</strong>), nhập tên đăng nhập và PIN này.</p>
web/app/phu-huynh/_components/ChildAccountPanel.tsx:97:            <button type="button" className="btn" onClick={() => setSecret(null)}>Đã ghi lại, ẩn đi</button>
web/app/phu-huynh/_components/ChildAccountPanel.tsx:108:            <li>Tạo tên đăng nhập và PIN cho {name} ở đây (để trống thì Lạc tự tạo giúp).</li>
web/app/phu-huynh/_components/ChildAccountPanel.tsx:113:            <input className="input" value={login} maxLength={30} autoComplete="off" autoCapitalize="none" placeholder="để trống: Lạc tự đặt, ví dụ be-4821" onChange={(e) => setLogin(e.target.value)} />
web/app/phu-huynh/_components/ChildAccountPanel.tsx:117:            PIN của bé, 4–6 số (tùy chọn)
web/app/phu-huynh/_components/ChildAccountPanel.tsx:118:            <input className="input" inputMode="numeric" pattern="[0-9]*" value={pin} maxLength={6} autoComplete="off" placeholder="để trống: Lạc tự tạo 6 số" onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))} />
web/app/phu-huynh/_components/ChildAccountPanel.tsx:122:            <select className="input" value={minutes} onChange={(e) => setMinutes(Number(e.target.value))}>
web/app/phu-huynh/_components/ChildAccountPanel.tsx:123:              {DURATIONS.map((d) => <option key={d.min} value={d.min}>{d.label}</option>)}
web/app/phu-huynh/ho-so/page.tsx:14:  const { child, consent, updateChild, setConsent, wipeLearningData, reset, ready, mode, busy, children: kids, activeChildId } = useStore();
web/components/ChildLoginForm.tsx:27:        <input className="input big-input" value={name} autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} maxLength={40}
web/components/ChildLoginForm.tsx:32:        <input className="input big-input pin-input" type="password" inputMode="numeric" pattern="[0-9]*" autoComplete="current-password" maxLength={6}
web/components/ChildLoginForm.tsx:33:          value={pin} placeholder="••••" aria-describedby={error ? "child-login-error" : undefined}
web/components/ChildLoginForm.tsx:37:      <button type="submit" className="btn primary block" disabled={busy}>{busy ? "Đang vào…" : "Vào Lạc"}</button>
25::focus-visible { outline: 3px solid var(--ink); outline-offset: 2px; }
99:.panel-toggle { display: none; }
103:.skip:focus { top: 8px; }
108:main:focus { outline: none; }
123:.composer:focus-within { border-color: var(--red-500); }
133:.parent-nav .nav-extra { display: none; }
245:  .shell .panel { display: none; }
249:.rail-label { display: none; }
255:  .rail .spacer { display: none; }
326:.shell :focus-visible, .gate :focus-visible { outline: 3px solid var(--red-600); outline-offset: 3px; }
403:.file-btn { position: relative; }
404:.file-btn input[type=file] { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; }
405:.file-btn:focus-within { outline: 3px solid var(--red-600); outline-offset: 3px; }
rg: web/server/tasks*: The filename, directory name, or volume label syntax is incorrect. (os error 123)
web/lib/tasks.ts:3:export type TaskStatus = "draft" | "assigned" | "in_progress" | "child_reported_done" | "parent_confirmed" | "cancelled";
web/lib/tasks.ts:12:  | { type: "assign" | "start" | "ask_help" | "resolve_help" | "pause" | "resume" | "child_report_done" | "confirm" }
web/lib/tasks.ts:16:  | { type: "reopen_confirmed"; reason: string; stepId?: string }
web/lib/tasks.ts:21:  child_reported_done: "Con báo xong", parent_confirmed: "Ba mẹ đã xác nhận", cancelled: "Đã hủy",
web/lib/tasks.ts:26:  child_report_done: "Con báo xong", confirm: "Ba mẹ xác nhận", reopen: "Mở lại",
web/lib/tasks.ts:27:  reopen_confirmed: "Mở lại sau xác nhận", cancel: "Hủy việc",
web/lib/tasks.ts:74:    case "child_report_done":
web/lib/tasks.ts:80:    case "confirm": if (!need("parent", "child_reported_done")) return fail(invalid); next = { ...task, status: "parent_confirmed" }; break;
web/lib/tasks.ts:87:    case "reopen_confirmed":
web/lib/tasks.ts:88:      if (!need("parent", "parent_confirmed")) return fail(invalid);
web/server/learning\verify.ts:8:import { answerHash, gradeAnswer, isGradeStep, norm } from "./grade.ts";
web/server/learning\verify.ts:83:  const att = input.eventSeq === undefined ? undefined : get<{ seq: number; type: string; problem_version: number; graded_step: string | null; graded_outcome: string | null; graded_hash: string | null }>(db, "SELECT seq, type, problem_version, graded_step, graded_outcome, graded_hash FROM study_events WHERE session_id = ? AND seq = ?", ss.id, input.eventSeq);
web/server/learning\verify.ts:114:  const correct = gradeAnswer(item, step, answer) === "correct";
web/server/learning\verify.ts:116:  if (att.graded_hash === null || att.graded_step === null || att.graded_outcome === null) {
web/server/learning\verify.ts:119:  if (!isGradeStep(att.graded_step) || att.graded_step !== step || att.graded_hash !== answerHash(`${ss.id}#${att.seq}`, step, answer) || att.graded_outcome !== (correct ? "correct" : "incorrect")) {
web/server/learning\verify.ts:123:  const missing = all<{ seq: number; graded_outcome: string }>(db, `SELECT e.seq, e.graded_outcome FROM study_events e
web/server/learning\verify.ts:124:    WHERE e.session_id = ? AND e.type = 'attempt' AND e.problem_version = ? AND e.graded_step = ? AND e.graded_outcome IS NOT NULL AND e.seq < ? AND e.generation = ? AND e.profile_eligible = 1 AND e.grant_id = ?
web/server/learning\verify.ts:130:    const ok = m.graded_outcome === "correct";
web/server/learning\verify.ts:131:    return { ...input, clientActionId: `srv:${ss.id}:${m.seq}:${step}`, eventSeq: m.seq, outcome: ok ? "correct" : "incorrect", closes: ok, supportBefore: SUPPORT_LEVELS[Math.max(s0.level, 0)] as SupportLevel, supportEventSeq: s0.seq,
web/server/learning\verify.ts:138:    input: { ...input, ...verifiedBase, source: "bank", itemKey: `bank-${item.id}`, variantGroup: undefined, indicator, trackId: `${indicator}.${stepD}`, stepD, outcome: correct ? "correct" : "incorrect", closes: correct, problemExpiresAt: pv.expires_at } as ObservationInput,
web/server/learning\service.ts:14:export const OUTCOMES = ["correct", "incorrect", "unscorable"] as const;
web/server/learning\grade.ts:12:export function gradeAnswer(item: Item, step: GradeStep, answer: string): "correct" | "incorrect" {

codex
Mình thấy giao diện Hỏi bài tự so đáp án trước khi máy chủ kiểm lại. Mình đang kiểm tra thêm cách xử lý khi đổi phiên, khóa PIN và các trường hợp báo cáo UX chưa kiểm đủ.
exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "rg -n 'ChildAccountPanel|key=|ready' web/app/phu-huynh/ho-so/page.tsx web/app/phu-huynh/layout.tsx; rg -n 'aria-|button|input' web/components/ChildLoginForm.tsx web/app/vao/page.tsx; rg -n 'child_report_done|case \"confirm\"' web/server -g '*.ts' | Select-Object -First 10; rg -n 'aria-|focus|button' web/components/ChildHistory.tsx web/app/phu-huynh/_components/ConfirmButton.tsx; rg -n 'age|Vì sao|nhờ con|quá hạn|Hôm nay' 'web/app/(child)' -g '*.tsx' | Select-String 'ageGroup|ageBand|Vì sao|nhờ con|quá hạn|Hôm nay|\\.age\\b'; Get-Content -Encoding utf8 docs/23-chia-task.md | Select-Object -Skip 589 -First 33" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 194ms:
web/app/phu-huynh/layout.tsx:28:  const { mode, auth, ready, children: kids, activeChildId, setActiveChild, logout, switchToParent, child } = store;
web/app/phu-huynh/layout.tsx:36:  const needsChild = !demo && authed && ready && kids.length === 0 && path !== START && path !== "/phu-huynh/ho-so";
web/app/phu-huynh/layout.tsx:39:    if (demo ? !unlocked && !isLogin && !leaving.current : ready && auth.status === "anonymous" && !isLogin) router.replace(LOGIN);
web/app/phu-huynh/layout.tsx:40:  }, [demo, unlocked, isLogin, router, ready, auth.status]);
web/app/phu-huynh/layout.tsx:74:  // Đổi trẻ làm việc tải lại (ready tạm thời false): giữ nguyên khung (đầu trang, thanh dưới), từng trang tự hiện khung chờ.
web/app/phu-huynh/layout.tsx:76:  if (!authed || needsChild || (!ready && !keepShell)) {
web/app/phu-huynh/layout.tsx:94:          <Link key={n.href} href={n.href} aria-current={active(n) ? "page" : undefined}>
web/app/phu-huynh/layout.tsx:126:              {kids.map((k) => <option key={k.id} value={k.id}>{k.nickname}</option>)}
web/app/phu-huynh/ho-so/page.tsx:14:  const { child, consent, updateChild, setConsent, wipeLearningData, reset, ready, mode, busy, children: kids, activeChildId } = useStore();
web/app/phu-huynh/ho-so/page.tsx:19:  if (!ready) return <Skeleton label="Đang mở hồ sơ…" rows={3} />;
web/app/phu-huynh/ho-so/page.tsx:43:          <ChildForm key={JSON.stringify(child)} child={child} onSave={(next) => { updateChild(next); setStatus("Đã lưu hồ sơ."); }} />
web/app/phu-huynh/ho-so/page.tsx:97:          <DeletionPanel key={activeKid.id} kid={activeKid} />
web/components/ChildLoginForm.tsx:27:        <input className="input big-input" value={name} autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} maxLength={40}
web/components/ChildLoginForm.tsx:32:        <input className="input big-input pin-input" type="password" inputMode="numeric" pattern="[0-9]*" autoComplete="current-password" maxLength={6}
web/components/ChildLoginForm.tsx:33:          value={pin} placeholder="••••" aria-describedby={error ? "child-login-error" : undefined}
web/components/ChildLoginForm.tsx:37:      <button type="submit" className="btn primary block" disabled={busy}>{busy ? "Đang vào…" : "Vào Lạc"}</button>
web/server\tasks\service.ts:14:  | "assign" | "start" | "pause" | "resume" | "request_help" | "resolve_help" | "child_report_done"
web/server\tasks\service.ts:19:const CHILD_ACTIONS = new Set<ApiAction>(["reopen", "start", "pause", "resume", "request_help", "resolve_help", "child_report_done", "mark_step_done", "undo_step", "ask_hint"]);
web/server\tasks\service.ts:212:    case "child_report_done": return { type: "child_report_done" };
web/server\summary\service.ts:32:  child_report_done: ["child_reported", (t) => `Con báo đã xong “${t}” (chờ ba mẹ xác nhận).`],
web/app/phu-huynh/_components/ConfirmButton.tsx:9:  // Đóng hộp xác nhận (Không / Esc / sau khi xác nhận) thì trả focus về nút mở, để người dùng bàn phím không mất vị trí (L-02).
web/app/phu-huynh/_components/ConfirmButton.tsx:12:  useEffect(() => { if (wasOpen.current && !open) trigger.current?.focus(); wasOpen.current = open; }, [open]);
web/app/phu-huynh/_components/ConfirmButton.tsx:13:  if (!open) return <div><button type="button" className="btn" ref={trigger} onClick={() => setOpen(true)}>{label}</button></div>;
web/app/phu-huynh/_components/ConfirmButton.tsx:15:    <div className="note stack" role="group" aria-label={label} onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); setOpen(false); } }}>
web/app/phu-huynh/_components/ConfirmButton.tsx:19:        <button type="button" className="btn primary" onClick={() => { setOpen(false); onConfirm(); }}>{confirmLabel}</button>
web/app/phu-huynh/_components/ConfirmButton.tsx:20:        <button type="button" className="btn" autoFocus onClick={() => setOpen(false)}>Không, giữ nguyên</button>
web/components/ChildHistory.tsx:19:  const close = () => { setOpen(false); opener.current?.focus(); };
web/components/ChildHistory.tsx:21:    <section className="stack" aria-labelledby="lich-su" onKeyDown={(e) => { if (e.key === "Escape" && open) close(); }}>
web/components/ChildHistory.tsx:23:      <button ref={opener} type="button" className="btn" aria-expanded={open} aria-controls="lich-su-noi-dung" onClick={() => (open ? close() : setOpen(true))}>
web/components/ChildHistory.tsx:25:      </button>

web/app/(child)\viec-hom-nay\[id]\page.tsx:121:            <p className="note">Ba mẹ nhờ con xem lại việc 
này.{reopened.detail ? ` ${reopened.detail}.` : ""}</p>
web/app/(child)\page.tsx:19:  const greet = child.ageBand === "8–9" ? "Con chạm một nút để bắt đầu nhé." : "Hôm nay 
con muốn Lạc giúp gì?";
web/app/(child)\viec-hom-nay\page.tsx:29:      <PageHeader title="Việc hôm nay" back="/" />
web/app/(child)\viec-hom-nay\page.tsx:36:            <p>Hôm nay ba mẹ chưa giao việc nào. Con vẫn có thể tập cùng 
Lạc.</p>
### PH3 · Giao việc và phản hồi — B07a, B07b

1. Tại `/phu-huynh/giao-viec`, đưa hai lựa chọn có hình “Chuẩn bị cặp” và “Học bài” lên đầu. Cho chọn việc gần đây của đúng trẻ nếu có. Sao chép tiêu đề và bước, đặt lại ngày, bỏ lịch sử, lời nhắn và trạng thái cũ.
2. Điền sẵn mẫu cặp từ checklist hiện có. Cho sửa, thêm hoặc bỏ bước. Chọn nhanh “Hôm nay”, “Ngày mai” hoặc chọn ngày khác. Thu gọn phần tùy chọn. Hiện tên trẻ, ngày và các bước trong phần xem trước ngay trên trang.
3. Giữ “Giao cho An” làm nút chính, “Lưu nháp” làm nút phụ. Khi đang gửi, chặn bấm lặp. Nếu lỗi, giữ nội dung vừa nhập để thử lại. Chỉ báo đã giao sau khi máy chủ chấp nhận.
4. Tại `/phu-huynh/viec/[id]`, đặt trạng thái, người báo, thời gian và bước cần giúp trước lịch sử. Sau khi con tự báo, hiện “Xác nhận đã xong” và “Nhờ con kiểm tra lại”. Cho chỉ rõ bước cần xem lại khi có danh sách bước.
5. Đưa lời động viên mẫu như “Cảm ơn con đã chủ động!” cạnh ô nhắn. Chạm mẫu để điền, cho sửa rồi bấm “Gửi lời nhắn”. Kiểm tra con nhận đúng lời nhắn. Gửi lời nhắn, xem hướng dẫn và kết thúc phiên đều không tự xác nhận việc.

<a id="ph4"></a>
### PH4 · Tiến bộ — B01c, B17f khi được duyệt

Tại `/phu-huynh/tien-bo`, thiết kế riêng từng trạng thái. Bản mẫu B01 dùng số liệu giả có nhãn minh họa. Chỉ đưa thống kê học tập vào sản phẩm khi có phạm vi, quyền và nguồn dữ liệu phù hợp.

| Trạng thái | Nội dung và hành động |
|---|---|
| Đang tắt lưu tiến bộ | Minh họa Lạc chăm mầm cây, giải thích ngắn việc học vẫn dùng được nếu còn quyền học. “Quản lý quyền” mở đúng mục trong Gia đình. Cho phép rời đi, không tự bật quyền |
| Đã bật, chưa có quan sát | Giải thích khi nào có dữ liệu. Không vẽ biểu đồ mẫu hoặc chấm điểm 0 |
| Ít quan sát | Hiện từng lần có nguồn, thời điểm và mức trợ giúp. Chưa kết luận xu hướng |
| Đủ bằng chứng theo B17 | Cho chọn 7 hoặc 30 ngày nếu nguồn hỗ trợ. Biểu đồ cột ghi rõ đơn vị và ngày. Dưới biểu đồ hiện từng bước, ví dụ “Tự chọn phép tính 3 trong 5 lần quan sát”, có lối xem từng lần và báo sai |
| Thu hồi quyền hoặc đổi trẻ | Bỏ ngay biểu đồ, số liệu và gợi ý cũ. Bỏ qua phản hồi đến muộn của hồ sơ trước |

Giữ bản tóm tắt bằng chữ cho người dùng trình đọc màn hình. Không xếp hạng, so sánh trẻ hoặc biến số phiên thành điểm năng lực.

<a id="ph5"></a>
### PH5 · Gia đình, tài khoản và giao máy — B05b, B05c

- **Gia đình** tại `/phu-huynh/ho-so` — Nhóm theo “Hồ sơ của con”, “Thiết bị và tài khoản”, “Quyền riêng tư”, “Quản lý và xóa dữ liệu”. Hiện tên trẻ ngay trên phần chỉnh quyền. Mỗi quyền có trạng thái, tác dụng khi bật và hệ quả khi tắt. Giữ đường dẫn xóa dễ tìm, xác nhận đúng đối tượng và hiển thị trạng thái đang xử lý hoặc lỗi.
- **Giao máy** tại `/phu-huynh/giao-may` — Đặt hai lựa chọn có minh họa trên màn hình đầu. “Dùng chung máy” mở phần xem quyền và nút “Giao máy cho An”. “Con có máy riêng” mở hướng dẫn tạo hoặc quản lý tài khoản. Không yêu cầu đi qua biểu mẫu tạo tài khoản riêng khi dùng chung.
- **Đổi vai** — Chỉ chuyển giao sau khi máy chủ xác nhận đúng hồ sơ. Khi lỗi, giữ nguyên vai trò hợp lệ và cho thử lại. Kiểm tra nút quay lại của trình duyệt, tải lại và mở đường dẫn trực tiếp đều không cho trẻ xem khu ba mẹ khi chưa xác thực lại.

<a id="kiem-ba-me"></a>
### Bảng kiểm trước khi bàn giao




exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "rg -n 'childId|activeChild|key=|useEffect|busy|await' web/app/phu-huynh/giao-viec/page.tsx web/app/phu-huynh/giao-may/page.tsx; rg -n 'age|tuổi|older|young' 'web/app/(child)/page.tsx'; rg -n 'aria|role|say|LacSays' web/components/Lac.tsx 'web/app/(child)/hoi-bai/page.tsx' | Select-Object -Last 24; Get-Content -Encoding utf8 docs/reports/ux-ba-me-ket-qua.md | Select-Object -Skip 21 -First 15; rg -n 'reopen|events|stepId' 'web/app/(child)/viec-hom-nay/[id]/page.tsx' web/lib/api.ts" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 133ms:
web/app/phu-huynh/giao-may/page.tsx:24:  const { ready, children, activeChildId, setActiveChild, mode } = useStore();
web/app/phu-huynh/giao-may/page.tsx:38:  const id = activeChildId ?? children[0].id;
web/app/phu-huynh/giao-may/page.tsx:51:            {children.map((c) => <option key={c.id} value={c.id}>{c.nickname} ({c.age} tuổi)</option>)}
web/app/phu-huynh/giao-may/page.tsx:57:          <button key={o.w} type="button" className={styles.way} aria-pressed={way === o.w} onClick={() => pick(o.w)}>
web/app/phu-huynh/giao-may/page.tsx:70:          <HandOver key={id} childId={id} />
web/app/phu-huynh/giao-may/page.tsx:80:          <ChildAccountPanel key={`a-${id}`} childId={id} />
web/app/phu-huynh/giao-viec/page.tsx:22:  const { createTask, child, ready, busy, tasks, activeChildId } = useStore();
web/app/phu-huynh/giao-viec/page.tsx:85:    const sig = JSON.stringify([activeChildId, input]);
web/app/phu-huynh/giao-viec/page.tsx:89:      const r = await createTask(input, key.current);
web/app/phu-huynh/giao-viec/page.tsx:132:              <button key={t.kind} type="button" className={styles.template} aria-pressed={kind === t.kind} onClick={() => choose(t.kind)}>
web/app/phu-huynh/giao-viec/page.tsx:146:                <button key={t.id} type="button" className="btn" onClick={() => reuse(t)}>
web/app/phu-huynh/giao-viec/page.tsx:177:                <div key={i} className="row" style={{ flexWrap: "nowrap" }}>
web/app/phu-huynh/giao-viec/page.tsx:202:            <ol className={styles.previewSteps}>{shownSteps.map((s, i) => <li key={i}>{s}</li>)}</ol>
web/app/phu-huynh/giao-viec/page.tsx:206:        {errors.length > 0 && <div className="error" role="alert">{errors.map((e) => <p key={e}>{e}</p>)}</div>}
web/app/phu-huynh/giao-viec/page.tsx:208:          <button type="submit" className="btn primary" disabled={busy}>{busy ? "Đang gửi…" : `Giao cho ${name}`}</button>
web/app/phu-huynh/giao-viec/page.tsx:209:          <button type="button" className="btn" disabled={busy} onClick={() => void save(true)}>Lưu nháp</button>
19:  const greet = child.ageBand === "8–9" ? "Con chạm một nút để bắt đầu nhé." : "Hôm nay con muốn Lạc giúp gì?";
40:              <Link className="btn" href="/hoi-bai?anh=chon"><Icon name="image" />Chọn ảnh</Link>
web/app/(child)/hoi-bai/page.tsx:403:          <LacSays>{fromPhoto ? "Mình đọc được đề như dưới đây. Con kiểm tra từng số, sai thì sửa nhé." : "Con đọc lại đề. Đúng chưa?"}</LacSays>
web/app/(child)/hoi-bai/page.tsx:417:          <LacSays>Mình chưa chắc về đề này, nên chưa hướng dẫn để tránh chỉ sai. Con sửa đề, chọn đề mẫu hoặc nhờ người lớn nhé.</LacSays>
web/app/(child)/hoi-bai/page.tsx:426:          <LacSays>Đề này chưa có số nào, nên mình chưa làm được. Con xem còn thiếu số nào không nhé. Mình không đoán số thay con.</LacSays>
web/app/(child)/hoi-bai/page.tsx:435:          <LacSays>Có nhiều câu hỏi trong đề. Mình làm từng câu một thôi. Con chọn câu làm trước nhé.</LacSays>
web/app/(child)/hoi-bai/page.tsx:463:          {say && <LacSays size={72}>{say}</LacSays>}
web/app/(child)/hoi-bai/page.tsx:465:            <div className="stack" role="group" aria-label="Chọn phép tính">
web/app/(child)/hoi-bai/page.tsx:469:                  <button key={op} type="button" className="option" onClick={() => attempt(item, op)}><b aria-hidden="true">{op}</b><span>{name}</span></button>
web/app/(child)/hoi-bai/page.tsx:488:            <div className="card hint-card" aria-live="polite">
web/app/(child)/hoi-bai/page.tsx:510:          <LacSays pose="success" size={96}>{say || "Con đã tính đúng kết quả."}</LacSays>
web/app/(child)/hoi-bai/page.tsx:511:          <div className="zone mint" aria-label="Kết quả">
web/app/(child)/hoi-bai/page.tsx:528:            {say && <LacSays size={72}>{say}</LacSays>}
web/app/(child)/hoi-bai/page.tsx:544:          <LacSays pose="success">Mình đã kết thúc bài này. Con có thể nghỉ ở đây.</LacSays>
web/app/(child)/hoi-bai/page.tsx:554:          <LacSays pose="welcome">Được, con có thể dừng ở đây.</LacSays>
web/app/(child)/hoi-bai/page.tsx:563:          <LacSays>Con gọi người lớn đang ở gần để cùng xem nhé.</LacSays>
web/app/(child)/hoi-bai/page.tsx:585:    <div aria-live="polite" className="stack">
web/app/(child)/hoi-bai/page.tsx:587:        <div className="note stack" role="alert">
web/app/(child)/hoi-bai/page.tsx:593:        <div className="error stack" role="alert">
web/app/(child)/hoi-bai/page.tsx:601:      {profileOff && <p className="note" role="status">Ba mẹ vừa tắt mục lưu hồ sơ tiến bộ. Con vẫn làm bài tiếp, nhưng mình không lưu các bước nữa.</p>}
web/app/(child)/hoi-bai/page.tsx:626:      <LacSays>Chỉ chụp phần bài toán nhé. Đừng để mặt, tên hay địa chỉ lọt vào ảnh.</LacSays>
web/app/(child)/hoi-bai/page.tsx:627:      {url ? <img src={url} alt="Ảnh con vừa chọn" style={{ maxWidth: "100%", maxHeight: 320, objectFit: "contain", borderRadius: 16 }} /> : <div className="paper" aria-hidden="true" />}
web/app/(child)/hoi-bai/page.tsx:628:      {problem && <p className="error" role="alert">{problem}</p>}
web/app/(child)/hoi-bai/page.tsx:651:  return <span className="dots" aria-hidden="true">{groups.map((g, i) => <span key={i} style={{ display: "inline-flex", gap: 3, marginRight: 6 }}>{Array.from({ length: g }, (_, k) => <i key={k} />)}</span>)}</span>;
web/app/(child)/hoi-bai/page.tsx:660:    <div className="facts" role="group" aria-label={`Dữ kiện: đang có ${item.a}, ${second.toLowerCase()} ${item.b}`}>
web/app/(child)/hoi-bai/page.tsx:686:      <LacSays>Đang đọc đề… (mô phỏng, chưa có AI thật đọc ảnh)</LacSays>
- Giao việc: hai mẫu có hình ("Chuẩn bị cặp" điền sẵn từ checklist, "Học bài"), việc gần đây của đúng trẻ (sao chép tiêu đề và bước, đặt lại ngày), chọn nhanh Hôm nay / Ngày mai / Ngày khác (ô ngày vẫn hiện, giữ nhãn "Ngày dự kiến"), bước thu gọn, xem trước "An sẽ thấy", nút chính "Giao cho An" và "Lưu nháp" nằm trong thanh dính ngay trên thanh dưới nên luôn thấy trong màn hình đầu. Chặn bấm lặp (khóa trong `ref` + `busy`), giữ nội dung khi lỗi, khóa idempotency chỉ đổi khi nội dung đổi; hiện "Đã giao cho An" chỉ sau khi máy chủ chấp nhận.
- Chi tiết việc: thẻ trạng thái, người báo/xác nhận, giờ (khi nguồn có), bước cần giúp nằm trước lịch sử; "Xác nhận đã xong" và "Nhờ con kiểm tra lại"; ba câu động viên mẫu bấm là điền vào ô nhắn, sửa được rồi "Gửi lời nhắn". Gửi lời nhắn, xem hướng dẫn, kết thúc phiên không gọi hành động xác nhận (có kiểm trên máy chủ thật).

**PH4 · Tiến bộ** (`web/app/phu-huynh/tien-bo/page.tsx`, `_components/ProgressSummary.tsx`)
- Năm trạng thái: tắt lưu tiến bộ (Lạc + "Quản lý quyền" mở `/phu-huynh/ho-so#quyen-rieng-tu`, không tự bật), chưa có quan sát (không biểu đồ, không điểm 0), ít quan sát (từng lần, chưa kết luận), đủ bằng chứng (biểu đồ cột 7/30 ngày, đơn vị "lần", từng bước "Tự làm đúng ngay 3 trong 5 lần quan sát", lối xem từng lần và báo sai), thu hồi quyền hoặc đổi con (bỏ ngay số liệu, bỏ phản hồi muộn nhờ `key` theo trẻ).
- Biểu đồ chỉ đếm số quan sát đã tính theo ngày từ hồ sơ thật của API; không điểm tổng, không xếp hạng; có tóm tắt bằng chữ và `role="img"` với nhãn đọc được.
- `ProfileView` (dùng chung với bé) chỉ thêm ba props tùy chọn (`summary`, `emptyState`, `offState`); mặc định phía bé không đổi.

**PH5 · Gia đình, giao máy**
- `/phu-huynh/ho-so` nhóm theo "Hồ sơ của con / Thiết bị và tài khoản / Quyền riêng tư của An / Quản lý và xóa dữ liệu", có hàng liên kết nhảy tới từng nhóm. Mỗi quyền có trạng thái, "Khi bật", "Khi tắt". Nút xóa dùng màu đỏ.
- `/phu-huynh/giao-may`: hai thẻ có minh họa ngay màn đầu ("Dùng chung máy", "Con có máy riêng"). Dùng chung mở phần quyền + "Giao máy cho An" (không có form tạo tài khoản); máy riêng mở hướng dẫn `/vao` + `ChildAccountPanel`. `?cach=chung|rieng` chọn sẵn nhánh. Lỗi khi giao máy thì vẫn là vai ba mẹ và thử lại được; chỉ chuyển sang màn của con sau khi máy chủ xác nhận.
- Giữ nguyên: quyền do máy chủ, tab-identity và cờ PIN, ChildGate, DeletionPanel, idempotency, stale guard.

## Đã kiểm gì thật
- `npm test`: 302/302 đạt (có file mới `web/tests/overview.test.ts`: đếm, mở lại, ngày khác, lọc, địa chỉ quay lại, biểu đồ theo ngày). `npm run typecheck` sạch. `npm run build` thành công.
web/app/(child)/viec-hom-nay/[id]/page.tsx:60:  const reopened = [...task.events].reverse().find((e) => e.type === "reopen" || e.type === "reopen_confirmed");
web/app/(child)/viec-hom-nay/[id]/page.tsx:120:          {reopened?.actor === "parent" && (
web/app/(child)/viec-hom-nay/[id]/page.tsx:121:            <p className="note">Ba mẹ nhờ con xem lại việc này.{reopened.detail ? ` ${reopened.detail}.` : ""}</p>
web/app/(child)/viec-hom-nay/[id]/page.tsx:139:                    if (hintFor !== current.id) run({ type: "ask_hint", stepId: current.id });
web/app/(child)/viec-hom-nay/[id]/page.tsx:142:                  onDone={() => { setGuideFocus(true); run({ type: "mark_step_done", stepId: current.id }); }} />
web/app/(child)/viec-hom-nay/[id]/page.tsx:163:            action={task.paused ? undefined : { label: "Bỏ đánh dấu", show: (s) => s.done, run: (s) => { setGuideFocus(false); run({ type: "undo_step", stepId: s.id }); } }} />
web/app/(child)/viec-hom-nay/[id]/page.tsx:174:              <StepList steps={task.steps} action={{ label: "Làm lại bước này", show: () => true, run: (s) => run({ type: "reopen", stepId: s.id }) }} />
web/app/(child)/viec-hom-nay/[id]/page.tsx:175:              <button type="button" className="btn ghost" onClick={() => run({ type: "reopen" })}>Con muốn mở lại việc này</button>
web/lib/api.ts:103:  steps: t.steps, dueDate: t.due_date, version: t.version, feedback: t.feedback, events: [],
web/lib/api.ts:287:    stepAction: (id: string, stepId: string, b: { action: string; expected_version: number; client_action_id: string }) =>
web/lib/api.ts:288:      withRetry(() => c<ApiTask>("POST", `/api/tasks/${encodeURIComponent(id)}/steps/${encodeURIComponent(stepId)}/actions`, b)),
web/lib/api.ts:304:      c<{ seq: number }>("POST", `/api/media/study-sessions/${encodeURIComponent(sessionId)}/events`, b, eventId ? { "idempotency-key": eventId } : undefined),
web/lib/api.ts:306:      withRetry(() => c<{ attempt_id: string; observation_id: string | null; replayed: boolean; counts_toward_standard: boolean }>("POST", "/api/learning/events", b)),

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "Get-Content -Encoding utf8 web/app/phu-huynh/giao-viec/page.tsx | Select-Object -First 64; rg -n 'children|key=' web/app/phu-huynh/layout.tsx web/lib/store.tsx | Select-Object -Last 17; rg -n 'aria-live|role=\"status\"|LacSays|focus\\(' web/components/Lac.tsx web/components/ui.tsx 'web/app/(child)/hoi-bai/page.tsx' | Select-Object -First 14; rg -n 'role|expect|child-login' web/lib/api-client.ts; rg -n 'key=|activeChild' 'web/app/phu-huynh/viec/[id]/page.tsx'" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 135ms:
"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { Skeleton } from "@/components/ui";
import { dueDateProblem, lastAssignableDay, newKey, shiftDay } from "@/lib/api";
import { dayLabel, overviewHref } from "@/lib/overview";
import { today, useStore } from "@/lib/store";
import { bagSteps, type Task } from "@/lib/tasks";
import { kindLabel } from "../_components/format";
import styles from "../parent.module.css";

const bagLabels = bagSteps().map((s) => s.label);
const bagTitle = "Chuẩn bị cặp cho ngày mai";
const MAX_STEPS = 7;
const TEMPLATES = [
  { kind: "cap" as const, name: "Chuẩn bị cặp", text: "Điền sẵn 5 bước, sửa được", icon: "bag" as const },
  { kind: "hoc" as const, name: "Học bài", text: "Tự đặt tên việc và các bước", icon: "book" as const },
];

export default function AssignTask() {
  const { createTask, child, ready, busy, tasks, activeChildId } = useStore();
  // Cùng một lần giao: bấm lại sau lỗi mạng dùng cùng khóa nên máy chủ không tạo việc thứ hai.
  // Đổi nội dung sau khi lỗi thì là một lần giao khác: dùng khóa mới (tránh máy chủ coi là trùng khóa nhưng khác nội dung).
  const key = useRef(newKey());
  const lastSig = useRef("");
  const sending = useRef(false);
  const [kind, setKind] = useState<Task["kind"]>("cap");
  const [title, setTitle] = useState(bagTitle);
  const [studySteps, setStudySteps] = useState<string[]>([]);
  const [bagList, setBagList] = useState<string[]>(bagLabels);
  const [dueDate, setDueDate] = useState(today);
  const [errors, setErrors] = useState<string[]>([]);
  const [stepsOpen, setStepsOpen] = useState(false);
  const [done, setDone] = useState<{ id: string; title: string; draft: boolean; day: string } | null>(null);

  const steps = kind === "cap" ? bagList : studySteps;
  const setSteps = kind === "cap" ? setBagList : setStudySteps;
  const name = child.nickname;
  const tomorrow = shiftDay(new Date(), 1);
  const preset: "today" | "tomorrow" | "other" = dueDate === today() ? "today" : dueDate === tomorrow ? "tomorrow" : "other";

  // Việc gần đây của ĐÚNG trẻ đang xem (store đã xóa việc của trẻ trước khi đổi). Bỏ trùng tên, tối đa 3.
  const recent = (() => {
    const seen = new Set<string>();
    return [...tasks].filter((t) => t.status !== "cancelled").sort((a, b) => b.dueDate.localeCompare(a.dueDate))
      .filter((t) => (seen.has(t.title) ? false : (seen.add(t.title), true))).slice(0, 3);
  })();

  function choose(next: Task["kind"]) {
    setKind(next);
    setErrors([]);
    if (next === "cap" && !title.trim()) setTitle(bagTitle);
    if (next === "hoc" && title === bagTitle) setTitle("");
  }
  /** Sao chép tiêu đề và bước; đặt lại ngày; không mang lịch sử, lời nhắn hay trạng thái cũ. */
  function reuse(t: Task) {
    setKind(t.kind);
    setTitle(t.title);
    (t.kind === "cap" ? setBagList : setStudySteps)(t.steps.map((s) => s.label));
    setDueDate(today());
    setErrors([]);
  }

web/lib/store.tsx:89:  children: ApiChild[];
web/lib/store.tsx:145:export function StoreProvider({ children }: { children: ReactNode }) {
web/lib/store.tsx:268:        setKids(fam.children);
web/lib/store.tsx:270:        const pick = fam.children.find((c) => c.id === saved)?.id ?? fam.children[0]?.id ?? null;
web/lib/store.tsx:454:    children: kids,
web/lib/store.tsx:492:      try { const fam = await api.family(); if (acct.current.isCurrent(tok)) setKids(fam.children); } catch (e) { kickAt(tok, e); }
web/lib/store.tsx:527:          setKids(fam.children);
web/lib/store.tsx:647:        const apply = (fam: { children: ApiChild[] }) => { if (acct.current.isCurrent(tok)) setKids(fam.children); };
web/lib/store.tsx:662:  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
web/app/phu-huynh/layout.tsx:24:export default function ParentLayout({ children }: { children: React.ReactNode }) {
web/app/phu-huynh/layout.tsx:28:  const { mode, auth, ready, children: kids, activeChildId, setActiveChild, logout, switchToParent, child } = store;
web/app/phu-huynh/layout.tsx:44:  if (isLogin) return <ParentSession.Provider value={session}><div className="parent-theme">{children}</div></ParentSession.Provider>;
web/app/phu-huynh/layout.tsx:94:          <Link key={n.href} href={n.href} aria-current={active(n) ? "page" : undefined}>
web/app/phu-huynh/layout.tsx:126:              {kids.map((k) => <option key={k.id} value={k.id}>{k.nickname}</option>)}
web/app/phu-huynh/layout.tsx:133:        {children}
web/app/(child)/hoi-bai/page.tsx:6:import { LacSays } from "@/components/Lac";
web/app/(child)/hoi-bai/page.tsx:37:        <LacSays>Phần hướng dẫn đang tắt, nên mình dừng ở đây. Con nhờ ba mẹ giúp nhé.</LacSays>
web/app/(child)/hoi-bai/page.tsx:275:    area.current?.focus({ preventScroll: true });
web/app/(child)/hoi-bai/page.tsx:294:          <LacSays>{consent.photo ? "Con muốn hỏi Lạc bài nào? Chụp, chọn ảnh hoặc gõ đề đều được." : "Con gõ đề toán cho Lạc nhé."}</LacSays>
web/app/(child)/hoi-bai/page.tsx:335:          <LacSays>Mình chưa đọc được chữ trong ảnh, nên mình không đoán đề. Con gõ đề giúp mình nhé.</LacSays>
web/app/(child)/hoi-bai/page.tsx:345:          <LacSays>Trong ảnh có nhiều câu. Mình làm từng câu một. Con chọn câu làm trước nhé.</LacSays>
web/app/(child)/hoi-bai/page.tsx:357:          <LacSays>Mình đọc được đề như dưới đây. Con kiểm tra từng số, sai thì sửa. Số nào còn trống thì con tự nhập nhé.</LacSays>
web/app/(child)/hoi-bai/page.tsx:394:          <LacSays>Mình chưa đọc rõ các số trong ảnh, nên mình không đoán. Con chụp lại hoặc gõ đề nhé.</LacSays>
web/app/(child)/hoi-bai/page.tsx:403:          <LacSays>{fromPhoto ? "Mình đọc được đề như dưới đây. Con kiểm tra từng số, sai thì sửa nhé." : "Con đọc lại đề. Đúng chưa?"}</LacSays>
web/app/(child)/hoi-bai/page.tsx:417:          <LacSays>Mình chưa chắc về đề này, nên chưa hướng dẫn để tránh chỉ sai. Con sửa đề, chọn đề mẫu hoặc nhờ người lớn nhé.</LacSays>
web/app/(child)/hoi-bai/page.tsx:426:          <LacSays>Đề này chưa có số nào, nên mình chưa làm được. Con xem còn thiếu số nào không nhé. Mình không đoán số thay con.</LacSays>
web/app/(child)/hoi-bai/page.tsx:435:          <LacSays>Có nhiều câu hỏi trong đề. Mình làm từng câu một thôi. Con chọn câu làm trước nhé.</LacSays>
web/app/(child)/hoi-bai/page.tsx:463:          {say && <LacSays size={72}>{say}</LacSays>}
web/app/(child)/hoi-bai/page.tsx:488:            <div className="card hint-card" aria-live="polite">
30:  return <Detail key={task.id} task={task} />;
34:  const { act, sendFeedback, child, mode, busy, api, activeChildId, tasks } = useStore();
40:    if (demo || !activeChildId) return;
41:    api.summary(activeChildId, new Date().toLocaleDateString("en-CA")).then((d) => setHistory(d.items.filter((i) => i.taskId === task.id).map((i) => ({ at: i.at, text: i.text, type: i.type }))), () => {});
42:  }, [demo, api, activeChildId, task.id, stamp]);
71:        {task.steps.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}
181:              <li key={i} className={styles.item}><span>{f.text}</span><span className="muted small">{formatTime(f.at)}</span></li>
201:              {PRAISE.map((p) => <button key={p} type="button" className={styles.praiseBtn} onClick={() => setMessage(p)}>{p}</button>)}
218:            <li key={x.id} className={styles.item}>
229:        <EditForm key={task.version} task={task} onSave={(patch) => void run({ type: "edit", ...patch }, "Đã lưu thay đổi.")} />
237:            {history.map((h, i) => <li key={i} className={styles.item}><span>{h.text}</span><span className="muted small">{formatTime(h.at)}</span></li>)}
242:            <li key={i} className={styles.item}>

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "rg -n 'children|key=|ready' web/app/phu-huynh/layout.tsx; rg -n 'done|name\\}' web/app/phu-huynh/giao-viec/page.tsx; rg -n 'aria-live|LacSays|role=' web/components/Lac.tsx; rg -n 'history|report|Hôm nay|hôm nay' 'web/app/phu-huynh/viec/[id]/page.tsx'; rg -n 'key=|children\\}' web/lib/store.tsx web/app/layout.tsx" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 195ms:
24:export default function ParentLayout({ children }: { children: React.ReactNode }) {
28:  const { mode, auth, ready, children: kids, activeChildId, setActiveChild, logout, switchToParent, child } = store;
36:  const needsChild = !demo && authed && ready && kids.length === 0 && path !== START && path !== "/phu-huynh/ho-so";
39:    if (demo ? !unlocked && !isLogin && !leaving.current : ready && auth.status === "anonymous" && !isLogin) router.replace(LOGIN);
40:  }, [demo, unlocked, isLogin, router, ready, auth.status]);
44:  if (isLogin) return <ParentSession.Provider value={session}><div className="parent-theme">{children}</div></ParentSession.Provider>;
74:  // Đổi trẻ làm việc tải lại (ready tạm thời false): giữ nguyên khung (đầu trang, thanh dưới), từng trang tự hiện khung chờ.
76:  if (!authed || needsChild || (!ready && !keepShell)) {
94:          <Link key={n.href} href={n.href} aria-current={active(n) ? "page" : undefined}>
126:              {kids.map((k) => <option key={k.id} value={k.id}>{k.nickname}</option>)}
133:        {children}
35:  const [done, setDone] = useState<{ id: string; title: string; draft: boolean; day: string } | null>(null);
98:  if (done) {
103:          <h1 id="da-giao">{done.draft ? "Đã lưu bản nháp" : `Đã giao cho ${name}`}</h1>
104:          <p><strong>{done.title}</strong> · {dayLabel(done.day)}</p>
105:          <p className="muted">{done.draft ? `${name} chưa thấy việc này. Ba mẹ giao khi sẵn sàng.` : `${name} thấy việc khi mở ứng dụng. Việc con báo xong vẫn cần ba mẹ xác nhận.`}</p>
107:            <Link className="btn primary" href={`/phu-huynh/viec/${done.id}?ve=${encodeURIComponent(overviewHref(done.day, null))}`}>Xem việc</Link>
108:            <Link className="btn" href={overviewHref(done.day, null)}>Về Hôm nay</Link>
122:          <h1>Giao việc cho {name}</h1>
123:          <p className="muted">Chọn mẫu, kiểm tra phần xem trước rồi giao. {name} thấy việc khi mở ứng dụng.</p>
134:                <span className={styles.templateText}><strong>{t.name}</strong><span className="muted small">{t.text}</span></span>
143:            <legend className={styles.legend}>Hoặc dùng lại việc gần đây của {name}</legend>
198:          <h2 id="xem-truoc">Xem trước: {name} sẽ thấy</h2>
208:          <button type="submit" className="btn primary" disabled={busy}>{busy ? "Đang gửi…" : `Giao cho ${name}`}</button>
7:export function LacSays({ pose = "hint", children, size = 112 }: { pose?: LacPose; children: React.ReactNode; size?: number }) {
11:      <div className="bubble" role="status">{children}</div>
29:  if (!task) return <Empty>Không tìm thấy việc này. <Link href="/phu-huynh">Về Hôm nay</Link></Empty>;
37:  const [history, setHistory] = useState<{ at: string; text: string; type: string }[]>([]);
45:  const [stepId, setStepId] = useState(task.status === "child_reported_done" ? "" : task.steps[0]?.id ?? "");
53:  const stepValue = task.steps.some((x) => x.id === stepId) || (stepId === "" && s === "child_reported_done")
66:  const stepSelect = task.steps.length > 0 && (demo || s !== "child_reported_done") && (
70:        {s === "child_reported_done" && <option value="">Không chọn bước cụ thể (con xem lại, các bước giữ nguyên)</option>}
79:  const reportedAt = history.find((h) => h.type === "child_report_done")?.at ?? task.events.filter((e) => e.type === "child_report_done").at(-1)?.at;
80:  const confirmedAt = history.find((h) => h.type === "confirm" || h.type === "parent_confirm")?.at ?? task.events.filter((e) => e.type === "confirm").at(-1)?.at;
85:    child_reported_done: `${child.nickname} tự báo đã xong. Đây chưa phải xác nhận của ba mẹ.`,
99:      <section className={`${styles.statusCard} ${task.needsHelp && s !== "parent_confirmed" ? styles.statusHelp : s === "child_reported_done" ? styles.statusWait : s === "parent_confirmed" ? styles.statusDone : ""}`} aria-labelledby="trang-thai">
109:          {s === "child_reported_done" && <><dt>Người báo</dt><dd>{child.nickname} (con tự báo){reportedAt ? ` · ${formatClock(reportedAt)}` : ""}</dd></>}
131:        {s === "child_reported_done" && (
233:        <h2 id="lich-su">{demo ? "Lịch sử" : "Lịch sử hôm nay"}</h2>
234:        {!demo && !history.length && <p className="muted">Hôm nay chưa có hoạt động nào của việc này.</p>}
237:            {history.map((h, i) => <li key={i} className={styles.item}><span>{h.text}</span><span className="muted small">{formatTime(h.at)}</span></li>)}
282:          <span id="han-ngay" className="muted small">Chọn từ hôm nay đến {TASK_WINDOW.after} ngày tới, để việc luôn hiện trong danh sách.</span>
web/lib/store.tsx:662:  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
web/app/layout.tsx:17:        <StoreProvider>{children}</StoreProvider>

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "rg -n 'LacSays|aria-live|role=\"status\"' web/components/Lac.tsx web/components/ui.tsx; rg -n 'aria-|htmlFor|<select|<label' web/app/phu-huynh/giao-viec/page.tsx; rg -n 'stepSelect|reopen' 'web/app/phu-huynh/viec/[id]/page.tsx'; rg -n 'key=|setActiveChild' web/app/phu-huynh/layout.tsx; rg -n 'aria-|<button' web/components/ChildShell.tsx" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 179ms:
web/components/ui.tsx:31:    <div className="loading" role="status">
web/components/ui.tsx:63:    <div className="skel" role="status" aria-busy="true">
web/components/Lac.tsx:7:export function LacSays({ pose = "hint", children, size = 112 }: { pose?: LacPose; children: React.ReactNode; size?: number }) {
web/components/Lac.tsx:11:      <div className="bubble" role="status">{children}</div>
101:        <section className={styles.success} role="status" aria-labelledby="da-giao">
120:        <Link href="/phu-huynh" className="icon-btn" aria-label="Quay lại"><Icon name="back" /></Link>
132:              <button key={t.kind} type="button" className={styles.template} aria-pressed={kind === t.kind} onClick={() => choose(t.kind)}>
133:                <span className={styles.templateArt} aria-hidden="true"><Icon name={t.icon} size={30} /></span>
154:        <section className="card stack" aria-label="Nội dung việc">
155:          <label className="field">
162:            <div className={styles.dayChips} role="group" aria-label="Chọn ngày giao">
163:              <button type="button" className={styles.chipBtn} aria-pressed={preset === "today"} onClick={() => setDueDate(today())}>Hôm nay</button>
164:              <button type="button" className={styles.chipBtn} aria-pressed={preset === "tomorrow"} onClick={() => setDueDate(tomorrow)}>Ngày mai</button>
165:              <button type="button" className={styles.chipBtn} aria-pressed={preset === "other"} onClick={() => document.getElementById("ngay-du-kien")?.focus()}>Ngày khác</button>
167:            <label className="field" style={{ marginTop: 8 }}>
178:                  <label className="grow">
183:                  <button type="button" className="icon-btn" aria-label={`Bỏ bước ${i + 1}`} onClick={() => setSteps(steps.filter((_, j) => j !== i))}>
197:        <section className={styles.preview} aria-labelledby="xem-truoc">
46:  const [reopenReason, setReopenReason] = useState("");
66:  const stepSelect = task.steps.length > 0 && (demo || s !== "child_reported_done") && (
135:            {stepSelect}
142:                if (await run({ type: "reopen", stepId: stepValue || undefined, reason: askReason.trim() || undefined }, "Đã mở lại việc cho con.")) setAskReason("");
152:            if (await run({ type: "reopen_confirmed", reason: reopenReason, stepId: stepValue || undefined }, "Đã mở lại việc. Lần xác nhận cũ vẫn còn trong lịch sử.")) setReopenReason("");
154:            {stepSelect}
157:              <textarea className="input" required maxLength={200} value={reopenReason} onChange={(e) => setReopenReason(e.target.value)} />
28:  const { mode, auth, ready, children: kids, activeChildId, setActiveChild, logout, switchToParent, child } = store;
94:          <Link key={n.href} href={n.href} aria-current={active(n) ? "page" : undefined}>
125:            <select className="input" value={activeChildId ?? ""} onChange={(e) => setActiveChild(e.target.value)} aria-label="Chọn con đang xem">
126:              {kids.map((k) => <option key={k.id} value={k.id}>{k.nickname}</option>)}
19:      <nav className="rail" aria-label="Điều hướng">
23:            <Link key={n.href} href={n.href} className={`navlink ${active ? "active" : ""}`} aria-label={n.label} title={n.label} aria-current={active ? "page" : undefined}>

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "Get-Content -Encoding utf8 web/app/phu-huynh/giao-viec/page.tsx | Select-Object -Skip 165 -First 20; rg -n 'aria|button|focus' 'web/app/(child)/hoi-bai/page.tsx' | Select-String 'focus|aria-live|aria-label' | Select-Object -First 10; rg -n 'key|ready|return' web/app/phu-huynh/layout.tsx | Select-Object -Last 9" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 103ms:
            </div>
            <label className="field" style={{ marginTop: 8 }}>
              Ngày dự kiến
              <input id="ngay-du-kien" className="input" type="date" min={today()} max={lastAssignableDay()} value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            </label>
          </fieldset>

          <details className={styles.opt} open={stepsOpen} onToggle={(e) => setStepsOpen((e.currentTarget as HTMLDetailsElement).open)}>
            <summary>{kind === "cap" ? `Sửa các bước (${steps.length}, cần 3–7)` : `Thêm các bước (${steps.length}, không bắt buộc)`}</summary>
            <div className="stack">
              {steps.map((step, i) => (
                <div key={i} className="row" style={{ flexWrap: "nowrap" }}>
                  <label className="grow">
                    <span className="sr-only">Bước {i + 1}</span>
                    <input className="input" value={step} maxLength={100} placeholder={`Bước ${i + 1}`}
                      onChange={(e) => setSteps(steps.map((s, j) => (j === i ? e.target.value : s)))} />
                  </label>
                  <button type="button" className="icon-btn" aria-label={`Bỏ bước ${i + 1}`} onClick={() => setSteps(steps.filter((_, j) => j !== i))}>
                    <Icon name="trash" size={20} />
                  </button>

270:  // Đổi bước thì nút vừa bấm biến mất: đưa focus về vùng nội dung để người dùng bàn phím/trình đọc màn hình không 
bị mất vị trí.
275:    area.current?.focus({ preventScroll: true });
362:          <div className="stack" role="group" aria-label="Các số trong đề">
465:            <div className="stack" role="group" aria-label="Chọn phép tính">
488:            <div className="card hint-card" aria-live="polite">
511:          <div className="zone mint" aria-label="Kết quả">
585:    <div aria-live="polite" className="stack">
660:    <div className="facts" role="group" aria-label={`Dữ kiện: đang có ${item.a}, ${second.toLowerCase()} 
${item.b}`}>
63:    return (
74:  // Đổi trẻ làm việc tải lại (ready tạm thời false): giữ nguyên khung (đầu trang, thanh dưới), từng trang tự hiện khung chờ.
76:  if (!authed || needsChild || (!ready && !keepShell)) {
77:    return (
85:    if (n.href === "/phu-huynh") return path === n.href || path.startsWith("/phu-huynh/viec/");
86:    return [n.href, ...(n.also ?? [])].some((h) => path === h || path.startsWith(h + "/"));
90:  return (
94:          <Link key={n.href} href={n.href} aria-current={active(n) ? "page" : undefined}>
126:              {kids.map((k) => <option key={k.id} value={k.id}>{k.nickname}</option>)}



codex
## Đánh giá vòng 16

**Kết luận:** Giao diện đủ tốt để demo nội bộ có kiểm soát với dữ liệu giả. Chưa nên nghiệm thu toàn bộ hoặc thử nghiệm với trẻ thật trước khi xử lý các P1.

### 1. Đối chiếu yêu cầu

| Nhóm | Kết quả | Nhận xét |
|---|---|---|
| PH1 | ✅ Đạt | Điều hướng, bố cục mobile, nhận diện khu ba mẹ. |
| PH2 | 🟡 Gần đạt | Đếm và lọc đúng trạng thái. Dữ liệu theo ngày còn thiếu nhất quán. |
| PH3 | 🟡 Một phần | Giao việc, phản hồi tốt. Còn lỗi đổi trẻ và chọn bước xem lại. |
| PH4 | 🟡 Gần đạt | Có phân biệt trạng thái dữ liệu, chưa đủ bằng chứng thật cho biểu đồ. |
| PH5 | ✅ Cơ bản đạt | Phân chia máy riêng và dùng chung rõ ràng. |
| BE01–03 | ✅ Đạt | Khung, Nhà, điều hướng và Lạc phù hợp. |
| BE04 | 🟡 Một phần | Phân tuổi chủ yếu ở lời chào, thiếu “Vì sao?” trong bài. |
| BE05 | 🟡 Một phần | Có nhập và xác nhận đề, chưa nối Reader ảnh thật. |
| BE06–07 | ✅ Cơ bản đạt | Phân biệt tập thử, xin giúp và báo xong. |
| BE08–12 | 🟡 Một phần | Luồng học khá đầy đủ, còn vi phạm bất biến đáp án. |
| BE13 | ❌ Chưa làm | X1/X2 là nhánh thử nghiệm riêng. |
| BE14 | 🟡 Một phần | Thiếu thẻ xem lại từng lần làm theo thiết kế. |
| BE15 | ✅ Đạt | Đọc thư đúng việc, không tự đổi trạng thái. |
| BE16 | 🟡 Một phần | Thiếu thông tin mở lại việc ở phía bé. |
| BE17 | ✅ Đúng phạm vi | Giọng nói chưa được duyệt, đang tắt. |
| BE18 | 🟡 Một phần | Có báo cáo E2E, chưa đo trên thiết bị và trẻ thật. |

### 2. Phát hiện theo mức độ

**P0 — Chưa phát hiện qua đọc mã.**

**P1 — Cần sửa trước nghiệm thu**

- **Đáp án tồn tại trong client.** `web/lib/math.ts:32,49–51` và `web/app/(child)/hoi-bai/page.tsx:242–249,526` tính kết quả và chấm ngay tại trình duyệt. Server có kiểm lại bằng chứng học tập, nhưng bất biến không chứa đáp án phía client vẫn bị vi phạm.
- **Chống dò PIN chưa an toàn khi có yêu cầu đồng thời.** `web/server/auth/child-account.ts:151–188` kiểm khóa trước `await verifyPin()`, sau đó cấp phiên mà không kiểm lại trạng thái khóa trong giao dịch.
- **Có thể hiển thị giao nhầm trẻ.** `web/app/phu-huynh/giao-viec/page.tsx:22–35,98–107` giữ form và kết quả thành công khi đổi hồ sơ. Việc vừa giao cho A có thể hiện thông báo đã giao cho B.
- **Cô lập phiên còn lỗ hổng xử lý lỗi.** `web/app/api/auth/child-login/route.ts:19–21` bắt mọi lỗi của `requirePrincipal`, kể cả lỗi lệch danh tính tab. Có thể bỏ qua chặn ghi đè cookie phụ huynh. Chưa thấy đường nâng quyền bé thành phụ huynh.

**P2 — UX và accessibility**

- PH3 chưa cho chọn bước xem lại sau khi bé tự báo trong chế độ API. `phu-huynh/viec/[id]/page.tsx:66`.
- BE16 mất lý do mở lại vì `web/lib/api.ts:103` luôn trả `events: []`.
- PH2 hiển thị luyện tập và yêu cầu hỗ trợ chưa đồng bộ ngày đang chọn. `phu-huynh/page.tsx:84–85,251`.
- BE04/14 thiếu nội dung theo tuổi và cách trình bày từng bước đã học.
- Trình đọc màn hình có thể đọc lặp dữ kiện do `Facts` vừa có `aria-label` vừa chứa nội dung tương đương. `hoi-bai/page.tsx:660–662`.

### 3. Bất biến bảo mật

| Bất biến | Đánh giá |
|---|---|
| Quyền do server quyết định | ✅ |
| Bé tự báo khác phụ huynh xác nhận | ✅ |
| Đăng nhập bé chỉ cấp quyền child | ✅ |
| Hai thiết bị có phiên độc lập | ✅ Theo thiết kế ADR-009 |
| Cô lập khi dùng chung trình duyệt | ⚠️ |
| Chống dò PIN | ⚠️ Có giới hạn nhưng còn vấn đề đồng thời |
| Không đáp án trong client | ❌ |

### 4. Sẵn sàng demo

- **Demo nội bộ:** 🟢 Có thể demo giao việc → bé thực hiện → báo xong → ba mẹ xác nhận, đăng nhập hai thiết bị và học bài mẫu.
- **Demo OCR thật, X1/X2:** 🔴 Chưa sẵn sàng.
- **Pilot trẻ thật:** 🔴 Chờ xử lý P1 và kiểm thử thiết bị thật.

Hai báo cáo ghi nhận 302/302 unit test, 136/136 kiểm tra UX phụ huynh, 57/57 UX bé và 28/28 tài khoản bé. Đây là kết quả được báo cáo trước đó.

**Vòng này chỉ đọc mã và tài liệu, không chạy lại test, không sửa file, không thay đổi trạng thái harness.**
tokens used
44,737
## Đánh giá vòng 16

**Kết luận:** Giao diện đủ tốt để demo nội bộ có kiểm soát với dữ liệu giả. Chưa nên nghiệm thu toàn bộ hoặc thử nghiệm với trẻ thật trước khi xử lý các P1.

### 1. Đối chiếu yêu cầu

| Nhóm | Kết quả | Nhận xét |
|---|---|---|
| PH1 | ✅ Đạt | Điều hướng, bố cục mobile, nhận diện khu ba mẹ. |
| PH2 | 🟡 Gần đạt | Đếm và lọc đúng trạng thái. Dữ liệu theo ngày còn thiếu nhất quán. |
| PH3 | 🟡 Một phần | Giao việc, phản hồi tốt. Còn lỗi đổi trẻ và chọn bước xem lại. |
| PH4 | 🟡 Gần đạt | Có phân biệt trạng thái dữ liệu, chưa đủ bằng chứng thật cho biểu đồ. |
| PH5 | ✅ Cơ bản đạt | Phân chia máy riêng và dùng chung rõ ràng. |
| BE01–03 | ✅ Đạt | Khung, Nhà, điều hướng và Lạc phù hợp. |
| BE04 | 🟡 Một phần | Phân tuổi chủ yếu ở lời chào, thiếu “Vì sao?” trong bài. |
| BE05 | 🟡 Một phần | Có nhập và xác nhận đề, chưa nối Reader ảnh thật. |
| BE06–07 | ✅ Cơ bản đạt | Phân biệt tập thử, xin giúp và báo xong. |
| BE08–12 | 🟡 Một phần | Luồng học khá đầy đủ, còn vi phạm bất biến đáp án. |
| BE13 | ❌ Chưa làm | X1/X2 là nhánh thử nghiệm riêng. |
| BE14 | 🟡 Một phần | Thiếu thẻ xem lại từng lần làm theo thiết kế. |
| BE15 | ✅ Đạt | Đọc thư đúng việc, không tự đổi trạng thái. |
| BE16 | 🟡 Một phần | Thiếu thông tin mở lại việc ở phía bé. |
| BE17 | ✅ Đúng phạm vi | Giọng nói chưa được duyệt, đang tắt. |
| BE18 | 🟡 Một phần | Có báo cáo E2E, chưa đo trên thiết bị và trẻ thật. |

### 2. Phát hiện theo mức độ

**P0 — Chưa phát hiện qua đọc mã.**

**P1 — Cần sửa trước nghiệm thu**

- **Đáp án tồn tại trong client.** `web/lib/math.ts:32,49–51` và `web/app/(child)/hoi-bai/page.tsx:242–249,526` tính kết quả và chấm ngay tại trình duyệt. Server có kiểm lại bằng chứng học tập, nhưng bất biến không chứa đáp án phía client vẫn bị vi phạm.
- **Chống dò PIN chưa an toàn khi có yêu cầu đồng thời.** `web/server/auth/child-account.ts:151–188` kiểm khóa trước `await verifyPin()`, sau đó cấp phiên mà không kiểm lại trạng thái khóa trong giao dịch.
- **Có thể hiển thị giao nhầm trẻ.** `web/app/phu-huynh/giao-viec/page.tsx:22–35,98–107` giữ form và kết quả thành công khi đổi hồ sơ. Việc vừa giao cho A có thể hiện thông báo đã giao cho B.
- **Cô lập phiên còn lỗ hổng xử lý lỗi.** `web/app/api/auth/child-login/route.ts:19–21` bắt mọi lỗi của `requirePrincipal`, kể cả lỗi lệch danh tính tab. Có thể bỏ qua chặn ghi đè cookie phụ huynh. Chưa thấy đường nâng quyền bé thành phụ huynh.

**P2 — UX và accessibility**

- PH3 chưa cho chọn bước xem lại sau khi bé tự báo trong chế độ API. `phu-huynh/viec/[id]/page.tsx:66`.
- BE16 mất lý do mở lại vì `web/lib/api.ts:103` luôn trả `events: []`.
- PH2 hiển thị luyện tập và yêu cầu hỗ trợ chưa đồng bộ ngày đang chọn. `phu-huynh/page.tsx:84–85,251`.
- BE04/14 thiếu nội dung theo tuổi và cách trình bày từng bước đã học.
- Trình đọc màn hình có thể đọc lặp dữ kiện do `Facts` vừa có `aria-label` vừa chứa nội dung tương đương. `hoi-bai/page.tsx:660–662`.

### 3. Bất biến bảo mật

| Bất biến | Đánh giá |
|---|---|
| Quyền do server quyết định | ✅ |
| Bé tự báo khác phụ huynh xác nhận | ✅ |
| Đăng nhập bé chỉ cấp quyền child | ✅ |
| Hai thiết bị có phiên độc lập | ✅ Theo thiết kế ADR-009 |
| Cô lập khi dùng chung trình duyệt | ⚠️ |
| Chống dò PIN | ⚠️ Có giới hạn nhưng còn vấn đề đồng thời |
| Không đáp án trong client | ❌ |

### 4. Sẵn sàng demo

- **Demo nội bộ:** 🟢 Có thể demo giao việc → bé thực hiện → báo xong → ba mẹ xác nhận, đăng nhập hai thiết bị và học bài mẫu.
- **Demo OCR thật, X1/X2:** 🔴 Chưa sẵn sàng.
- **Pilot trẻ thật:** 🔴 Chờ xử lý P1 và kiểm thử thiết bị thật.

Hai báo cáo ghi nhận 302/302 unit test, 136/136 kiểm tra UX phụ huynh, 57/57 UX bé và 28/28 tài khoản bé. Đây là kết quả được báo cáo trước đó.

**Vòng này chỉ đọc mã và tài liệu, không chạy lại test, không sửa file, không thay đổi trạng thái harness.**
