# Báo cáo phản biện độc lập — OpenAI GPT / Codex (`codex.exe` · `gpt-6.3-astra`)

> Bản lưu kết quả rà soát chỉ đọc của OpenAI Codex CLI ngày 23/12/2026 đối với kho mã và bản nháp đầu tiên của `docs/26-de-nghi-chinh-sua-fe-be.md`. Toàn bộ phát hiện mức P0/P1 và bộ 20 ca kiểm thử hồi quy (`R01`–`R20`) đã được kiểm chứng trên mã nguồn thật và đưa vào bản chốt cuối tại [26 — Đề nghị chỉnh sửa FE/BE](../26-de-nghi-chinh-sua-fe-be.md).

---

## 1. Bảng chấm điểm độc lập của GPT trước khi nâng cấp `docs/26`

| Hạng mục | Điểm đánh giá | Nhận định chính |
|---|---:|---|
| Nền tảng kỹ thuật hiện tại | 8,0 / 10 | 20 migrations, 53 tệp unit test, 26 tệp E2E; phân quyền, idempotency và thu hồi rất sâu |
| Giá trị sử dụng gia đình hiện tại | 6,0 / 10 | Vòng lặp giao việc – báo xong – xác nhận tốt, nhưng vướng mẫu ngày, thiếu nối việc học |
| Khả năng hỗ trợ bài Toán thực tế | 4,0 / 10 | `math-eval.ts` bị bỏ trống ngoài runtime; trẻ gõ đề khác 15 câu cứng là rơi vào `unsure` |
| Mức độ sẵn sàng thử nghiệm có kiểm soát | 5,0 / 10 | Cần mở giải Toán 1 bước tự nhập + khép vòng việc học trước khi quan sát `B01-2` |
| Định hướng sản phẩm của `docs/26` (bản đầu) | 8,5 / 10 | Bắt đúng điểm nghẽn sản phẩm và trải nghiệm Phụ huynh – Học sinh |
| Độ chính xác hợp đồng kỹ thuật (bản đầu) | 5,5 / 10 | Cần bổ sung `FIX-00` khóa DTO FE–BE và vá lỗ hổng xác minh bằng chứng bài tự nhập |

---

## 2. Các lỗ hổng kỹ thuật trọng yếu GPT phát hiện và đã được vá trong bản chốt `docs/26`

1. **Xác minh kết quả chấm ở Server cho bài tự nhập (`supporting` evidence):**
   - Trong `web/server/media/service.ts:365-384` (`appendEvent`), máy chủ hiện chỉ lưu `graded_step`, `graded_outcome`, `graded_hash` khi có `bank_item_id`. Với đề tự gõ/ảnh (`source="text"|"photo"`), `web/server/learning/verify.ts:121-123` rơi vào nhánh `supporting` và giữ nguyên `outcome` do client gửi!
   - **Cách sửa bắt buộc:** Cả `lesson.check`, `appendEvent` và `verifyClientObservation` phải dùng chung `resolveProblemSpec` ở server để tự chấm và đóng dấu `graded_*`; bài ngoài `bank` vẫn mang hậu tố `#support:` (`verifiedBank = false`, không vào mẫu chuẩn), nhưng **không bao giờ chấp nhận `outcome: "correct"` giả từ client (`R03`)**.
2. **Không đưa trường `op` vào `web/lib/bank-public.ts`:**
   - `web/tests/server-ui-round16-lesson.test.ts:31-34` cấm đối tượng public chứa `op`, `result`, `hint`, `a`, `b`. Trường `op: "+" | "−" | "×" | ":"` chỉ mở rộng trong `web/lib/math.ts` (server) và kiểu tùy chọn `ItemLike` ở `web/lib/lesson.ts:8`.
3. **Thiết kế đúng `lesson_step_guards` và `runGuarded`:**
   - Rate-limit 30 lần/phút trong `web/server/learning/lesson.ts:51-55` là **theo toàn phiên (`session_id`)**, không được chia nhỏ theo từng `(problem_version, step_key)` khiến trẻ đổi đề là reset giới hạn.
   - Bảng `lesson_step_guards` phải có `REFERENCES study_sessions(id) ON DELETE CASCADE`, và `quiz` mở khi `solved = 1` **hoặc** đã có sự kiện `solution_viewed`.
   - `runGuarded` (`web/server/auth/guard.ts:44-62`) có chữ ký `{ call: async () => ..., write: (res) => ... }`, kiểm quyền ở cả 3 mốc `before_call`, `before_write`, `before_return`.
   - Chống gọi OCR trùng khi `completeUpload` được retry: khóa theo `(upload_id, extraction_version)` khi `extraction_json IS NULL`.
4. **Chuẩn hóa tên sự kiện Task và chuỗi thao tác có `expected_version`:**
   - Trong `task_events`, tên sự kiện domain là `assign` (không phải `assigned`) và `ask_help` (trong khi action HTTP là `request_help`).
   - Trong `web/lib/store.tsx:430-435`, phải thêm rõ `case "ask_hint":` vào nhánh `api.stepAction`. Khi chạy chuỗi `start` rồi `ask_help`, lệnh thứ hai phải dùng `version` mới trả về từ lệnh `start` để không bị `409 version_conflict`.
5. **Tách bạch Đồng ý (Consent) và Ngân sách chữ (`_wordcount.py`):**
   - Không gộp cứng một nút ép phụ huynh phải bật cả `Lưu tiến bộ` mới dùng được `Hướng dẫn`; giữ lựa chọn rõ ràng và đồng bộ `readerReady` ở cả 4 màn hình (`(child)/page.tsx`, `hoi-bai/page.tsx`, `bat-dau/page.tsx`, `xem-truoc/page.tsx`).
   - Giữ màn `Giao việc` `≤ 45 từ` (chỉ hiện chip gợi ý Toán khi chọn tab `Học bài`) và màn `Của tớ` `≤ 32 từ` (`30/32` hiện tại, chỉ dư 2 từ).
