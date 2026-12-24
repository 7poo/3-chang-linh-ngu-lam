# Báo cáo phản biện độc lập — Anthropic Claude Code (`claude.exe` v2.1.356)

> Bản lưu nguyên văn kết quả rà soát chỉ đọc của Claude Code ngày 23/12/2026 đối với kho mã và bản nháp đầu tiên của `docs/26-de-nghi-chinh-sua-fe-be.md`. Các phát hiện hợp đồng FE–BE và bẫy kiểm thử dưới đây đã được kiểm chứng trên mã nguồn thật và hợp nhất vào bản chốt cuối tại [26 — Đề nghị chỉnh sửa FE/BE](../26-de-nghi-chinh-sua-fe-be.md).

---

## Tóm tắt 4 điểm nghẽn Claude phát hiện trước khi giao code

1. **Thiếu hợp đồng FE–BE cho đề tự nhập (`ProblemView` / `grading`):**
   - `hoi-bai/page.tsx:167-177` và `useLesson.ts:105` hiện phụ thuộc đối tượng `Item` lấy từ kho client qua `matchItem()`. Nếu chỉ bỏ `matchItem()` mà API xác nhận đề không trả `grading: { gradable, level, topic, knowledge, steps } | { gradable: false, reason, message }`, giao diện không dựng được màn giải và nuốt mất mã lỗi `422`.
2. **Bẫy test đọc mã nguồn tĩnh (`readFileSync`) và kiểm đồ thị bundle:**
   - `web/tests/journey.test.ts:178,225,277-278` và `web/tests/onboarding.test.ts:132-160` khớp regex trực tiếp trên mã nguồn `JourneyPanel.tsx`, `ProgressSummary.tsx`, `bat-dau/page.tsx`, `store.tsx`.
   - `web/tests/server-ui-round16-lesson.test.ts:111-122` bắt buộc đề không chấm được phải trả `422` với `error.code === "not_gradable"` (lý do chi tiết phải đặt ở `error.reason`, không được đổi `error.code`).
   - `web/tests/server-ui-round16-lesson.test.ts:170-193` cấm client import `lib/math.ts`, `lib/math-eval.ts`, `server/*`, đồng thời quét bundle `.next/static` sau khi build — do đó **phải chạy `npm run build` TRƯỚC `npm test`**.
3. **Các tệp dùng chung bị sót khi chia làn FE / BE:**
   - `web/lib/lesson.ts:8` (`ItemLike["op"]`), `web/lib/reader.ts`, `web/server/learning/verify.ts:13-17` (`OP_CODE` thiếu `":"`), `web/server/learning/lesson-content.ts:5,22,33,39-43` và `web/server/learning/lesson-core.ts:8` (`OP_ALIAS` thiếu `:`, `÷`, `/`).
4. **Ngân sách chữ và an toàn `MockReader`:**
   - `Giao việc` chỉ có trần `45 từ` (`ux_it_chu_giao_viec.e2e.py:19`), `Của tớ` trần `32 từ` (`progress_ux.e2e.py:182`), `Vào Lạc` trần `30 từ` (`ux_it_chu_a.e2e.py:235`).
   - `MockReader` chỉ được khớp đúng hash/fixture mẫu thử, tuyệt đối không trả đề mẫu giả khi người dùng tải ảnh thật lên; `ai_stage_calls` có `family_id` nên phải nằm trong luồng xóa dữ liệu (`purge`).

## Khuyến nghị phân chặng của Claude

- **Chặng ưu tiên ngay (trước quan sát người dùng thật `B01-2`):** Mở đề tự nhập **1 bước (`+`, `−`, `×`, `:` chia hết)** có gợi ý `≤ 8 từ`, mở cổng full test + CI, sửa bẫy nút `"Trả máy"` trên máy riêng của bé, nối `ask_hint` & trẻ tự `reopen`, đổi tên mẫu `"Soạn cặp sách buổi tối"`, nối việc học sang `/hoi-bai` và giữ thẻ **Sinh hoạt** khi tắt lưu tiến bộ Toán.
- **Chặng sau `B01-2`:** Bài Toán 2 bước & chia có dư, `LiveVisionReader` & `LLM Planner` (sau khi chốt provider/consent), lặp việc nhiều ngày và thu gọn sâu màn Tiến bộ.
