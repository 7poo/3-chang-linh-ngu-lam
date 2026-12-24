# Đánh giá vòng 2 — 7,5/10
**Tăng 1 điểm so với vòng 1 (6,5/10). Chưa duyệt thử có quan sát với phụ huynh.**

Đã sửa phần lớn lỗi cũ, đặc biệt là đếm bài và kiểm quyền phía server. Vẫn còn mâu thuẫn giữa nhận xét và lịch sử thực tế.

## 1. Đối chiếu lỗi vòng 1

| Lỗi | Kết quả vòng 2 |
|---|---|
| P1 — PLAN + CALC đếm thành hai bài | ✅ Đã sửa, đếm `itemKey` duy nhất. `journey.ts:147–154` |
| P1 — Thiếu một phần mã bài vẫn tự điền số | ✅ Đã sửa, trả `null` và `insufficient`. `journey.ts:53,89–107` |
| P1 — Đồng nhất ghi nhận với lần thử | ⚠️ Đã đổi nhãn, còn mâu thuẫn TB05 bên dưới. |
| P1 — Tắt quyền vẫn trả số phiên học | ✅ Đã sửa phía server. `server/summary/service.ts:47–77` |
| P1 — Nhầm ví dụ với lời giải | ⚠️ Đã tách câu và đơn vị bước, vẫn suy diễn hành vi xem. |
| P2 — Phạm vi lịch sử và sinh hoạt bị che | ❌ Chưa sửa trọn vẹn. |
| P2 — E2E thiếu ca biên và đối chiếu nguồn | ⚠️ Đã thêm dữ liệu hỗn hợp, chưa kiểm đúng ID và câu dài nhất. |
| P2 — Trạng thái hoàn thành quá mức | ✅ TB02, TB07, TB08 đã hạ trạng thái. `docs/23-chia-task.md:1181–1187` |

## 2. Lỗi còn lại và lỗi mới

### P0 — Chưa phát hiện

Không thấy đường đọc chéo hồ sơ A/B trong mã đã kiểm tra.

### P1 — Phải sửa trước khi duyệt

| Vị trí | Lỗi và đề xuất |
|---|---|
| `web/lib/journey.ts:87–107,157–158`, `JourneyPanel.tsx:118` | **TB05 tự mâu thuẫn.** Đã tái hiện một ghi nhận có `first_try=incorrect`, `after_help=correct`. Thẻ nói “Con làm lại đúng 1 bước”, lịch sử lại nói “Chưa có bài làm lại”. Đổi thành “Chưa có ghi nhận lặp cùng bước” hoặc hiện trạng thái thiếu thông tin về trình tự thử. |
| `web/components/ProfileView.tsx:97`, `ProgressSummary.tsx:97–98` | **Trẻ chỉ có sinh hoạt vẫn bị màn trống che.** `ProfileView` chặn trước khi `ProgressView` được render. Chuyển quyết định trạng thái trống xuống `ProgressView`, kiểm cả sự kiện việc. |
| `web/server/learning/profile.ts:19,140–148`, `JourneyPanel.tsx:121,132` | **Sai phạm vi dữ liệu.** Server chỉ lấy 28 ngày, giao diện cho chọn 30 ngày và ghi “Toàn bộ lịch sử”, đồng thời chỉ hiện 5 nhóm. Đồng bộ cửa sổ dữ liệu và ghi đúng phạm vi, số nhóm đang hiển thị. |
| `web/lib/journey.ts:65–74,157–163`, `web/server/learning/service.ts:124–135` | **TB03/TB07 diễn đạt quá bằng chứng.** Server lưu mức hỗ trợ cao nhất và kết quả có hỗ trợ cuối cùng. Chưa đủ căn cứ nói “ngay sau gợi ý”, “đã xem” hoặc “chưa thử lại”. Dùng “Sau hỗ trợ”, “Bước có ví dụ/lời giải”, “Chưa ghi nhận kết quả sau hỗ trợ”. |

### P2 — Nên sửa

- `web/e2e/hanh_trinh.e2e.py:144,165–175` — Ca được gọi là “câu dài nhất” thực tế ngắn hơn câu có “ở bước tính kết quả”. Đo chính câu dài nhất, kiểm tổng CTA chính thay vì đếm nút theo tên.
- `web/e2e/hanh_trinh.e2e.py:131,146,171–172,190–193` — Vẫn kiểm số lượng thay vì ID nguồn, chấp nhận nhiều trạng thái TB05. Ca chỉ có sinh hoạt chỉ kiểm `h1` và tràn ngang. Cần xác nhận nội dung sinh hoạt thực sự xuất hiện.
- `web/tests/overview-counts.test.ts:102–123` — Ca A/B dùng cùng principal phụ huynh. Đã chứng minh tách số phiên theo trẻ, chưa chứng minh phiên trẻ A bị từ chối khi yêu cầu dữ liệu B. Bổ sung kiểm thử trực tiếp bằng phiên trẻ.

## 3. Sáu tiêu chí sản phẩm

| Tiêu chí | Đánh giá |
|---|---|
| Câu mẫu, không điểm/nhãn/chẩn đoán/so sánh | ⚠️ Không thấy nội dung bị cấm, còn suy diễn sự kiện. |
| Không bịa khi thiếu dữ liệu | ⚠️ Sửa tốt mã bài thiếu, TB05 còn mâu thuẫn. |
| Quyền truy cập | ✅ Logic server kiểm quyền và phạm vi trẻ. Chưa kiểm độc lập bằng API. |
| ≤55 từ, 1 CTA, ≤950 px ở 390 | ⚠️ Báo cáo ghi 55 từ, 939 px trên mẫu. Chưa đủ bằng chứng cho mọi trạng thái. |
| Tách lượt/bước/bài | ✅ Cơ bản đúng. Lượt hỏi bài chỉ có hôm nay. |
| Trung thực báo cáo | ⚠️ Đã minh bạch hơn, vẫn nói quá về sinh hoạt và câu dài nhất tại `docs/reports/hanh-trinh-cua-con.md:52`. |

**Bước lưu quyền:** Đạt qua đọc mã. `web/app/phu-huynh/bat-dau/page.tsx:143–151,199–206,272–285` có khóa đồng bộ `saving.current`, vô hiệu hóa công tắc, hai nút lưu, quay lại và thoát trong lúc lưu. Chưa kiểm trình duyệt với mạng chậm.

**Kiểm chứng độc lập:** Đã chạy `node --test tests/journey.test.ts`, đạt **16/16**, và tái hiện mâu thuẫn TB05 bằng dữ liệu tổng hợp. Chưa chạy lại E2E, kiểm thử database/API hoặc đo trình duyệt. Không sửa tệp hay trạng thái harness.

**Phán quyết cuối:** Chưa duyệt. Sửa bốn P1 và kiểm lại ngân sách trên câu dài nhất trước khi mời phụ huynh thử.
