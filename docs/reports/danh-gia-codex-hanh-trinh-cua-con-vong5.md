# Vòng 5 — 8,8/10 (+0,3)

**Phán quyết: Chưa duyệt thử có quan sát với 5 phụ huynh.** Hai P1 vòng 4 đều đã được xử lý đáng kể, nhưng vẫn còn trường hợp kể sai sự kiện và che lỗi tải dữ liệu.

## 1. Đối chiếu vòng 4

| Lỗi | Kết quả vòng 5 |
|---|---|
| P1.1 — TB06 đếm thiếu | ⚠️ Đã mở rộng đến +45 ngày, bỏ fallback kho chung, ghi giới hạn. Còn lỗi khi hồ sơ Toán trống. |
| P1.2 — TB08 kể thêm sự kiện | ⚠️ Đã sửa trường hợp chưa ghi lần đầu và sau hỗ trợ đúng. Các nhánh khác vẫn suy diễn. |
| P2 — Kiểm thử khoảng ngày | ✅ Có kiểm thử service thật với hạn −20/+40 ngày và trẻ khác. E2E có mô phỏng lỗi mạng. |
| P2 — Phạm vi lịch sử | ✅ `JourneyPanel.tsx:96` ghi rõ lịch sử theo 28 ngày. |
| P2 — Ngân sách chữ | ✅ Đã bổ sung mẫu dài 12 bước. Tài liệu vẫn còn mô tả cũ. |

## 2. Lỗi còn lại

### P0 — Chưa phát hiện

Không thấy đường truy cập chéo trẻ hoặc gia đình trong phạm vi mã đã đọc.

### P1 — Cần sửa trước khi duyệt

| Vị trí | Phát hiện và đề xuất |
|---|---|
| `web/lib/lesson.ts:160–161`, `web/tests/journey.test.ts:242` | **TB08 vẫn kể sai sự kiện.** Đã tái hiện `incorrect → correct + worked_example` cho ra “Con làm lại đúng sau một gợi ý.” Trường hợp `unobserved → incorrect` vẫn thêm “cần luyện thêm”. Test dòng 242 còn khóa câu suy diễn cũ. Dùng thống nhất câu “Sau hỗ trợ (ví dụ), bước này ghi nhận đúng/chưa đúng”, bỏ số lượng gợi ý và kết luận cần luyện. |
| `web/app/phu-huynh/_components/ProgressSummary.tsx:93–96,114–119` | **TB06 che lỗi tải khi chưa có bài Toán.** Nếu một truy vấn việc thất bại, `tasks=[]`, `anyLiving=false`, component trả về `ProgressEmpty` trước khi hiện “Chưa tải được”. Phụ huynh không biết dữ liệu sinh hoạt đang thiếu. Tách trạng thái đang tải, lỗi và thực sự trống. Bổ sung E2E hồ sơ Toán rỗng + API việc lỗi. |

### P2 — Nên sửa

- `ProgressSummary.tsx:52–53` — Màn tắt quyền vẫn viết “Bước đã xem gợi ý” dù hệ thống chỉ ghi mức hỗ trợ. Đổi thành “Bước có hỗ trợ”.
- `docs/23-chia-task.md:1182`, `web/e2e/hanh_trinh.e2e.py:185,250–255` — Vẫn gọi câu 7 từ là câu dài nhất dù đã bổ sung mẫu 8 từ. Đồng bộ tài liệu.
- `docs/reports/hanh-trinh-cua-con.md:88–89` — Báo cáo nói hơi quá. Kiểm thử `overview-counts.test.ts:141–155` gọi trực tiếp service, chưa kiểm toàn tuyến HTTP. Khẳng định tải lỗi luôn hiện thông báo cũng chưa đúng với hồ sơ Toán rỗng.

## 3. Chấm theo sáu tiêu chí

| Tiêu chí | Đánh giá |
|---|---|
| Câu mẫu, không gán nhãn | ⚠️ TB07 đạt. TB08 còn suy diễn. Không thấy điểm tổng, chẩn đoán hay so sánh. |
| Không bịa khi thiếu dữ liệu | ✅ TB05 giữ thứ tự trong cùng bước, cùng bài, dùng “Ghi nhận n”, xử lý thiếu mã bài đúng. |
| Quyền truy cập | ✅ Qua đọc mã. `page.tsx:15–18`, `server/learning/profile.ts:136–148`, `server/learning/service.ts:272–291` kiểm quyền và phạm vi trẻ tất định. |
| Ngân sách chữ | ✅ Theo báo cáo và mã E2E, mẫu mới đạt **53 từ, 939 px, 1 CTA chính** ở 390 px. |
| Tách lượt/bước/bài | ✅ Đúng theo dữ liệu hiện có. Lượt hỏi bài chỉ tính hôm nay, bài đếm theo `item_key`. |
| Trung thực báo cáo | ⚠️ Có công khai giới hạn −50/+45 ngày và các kiểm thử chưa chạy, nhưng còn diễn giải quá mức hai điểm trên. |

**Kiểm chứng độc lập:** Đã chạy `journey.test.ts` và `activity-series.test.ts`, đạt **33/33**. Đã tái hiện hai lỗi lời nguồn bằng Node. Chưa chạy lại trình duyệt, kiểm thử database hoặc toàn bộ 424 test. Không sửa tệp hay trạng thái harness.

## 4. Quyết định cuối

**Chưa duyệt mời 5 phụ huynh.** Đóng hai P1 trên và bổ sung kiểm thử hồi quy tương ứng là đủ để xem xét duyệt thử có quan sát. Không cần mở rộng tính năng giai đoạn 1.
