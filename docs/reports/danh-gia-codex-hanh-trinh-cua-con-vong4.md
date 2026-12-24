# Vòng 4 — 8,5/10 (+0,5)

**Phán quyết: Chưa duyệt thử có quan sát với 5 phụ huynh.** Đã sửa 3/4 P1 vòng trước và phần lớn P2. Còn một P1 cũ chưa xử lý triệt để và một P1 mới phát hiện ở nội dung nguồn.

## 1. Đối chiếu vòng 3

| Lỗi | Kết quả vòng 4 |
|---|---|
| P1.1 — 30 ngày nhưng hồ sơ chỉ có 28 ngày | ✅ Đã chuyển sang 7/28 ngày. |
| P1.2 — Sinh hoạt đếm thiếu | ⚠️ Sửa một phần. Đã mở rộng truy vấn, vẫn lọc theo hạn việc. |
| P1.3 — Màn trống che sinh hoạt | ✅ Đổi thành “Chưa có bài Toán”, giữ bộ chọn ngày khi còn việc trong 28 ngày. |
| P1.4 — TB07 ngụ ý lần kế tiếp đúng | ✅ “Một bài có bước làm lại đúng.” xử lý đúng cả chuỗi chưa đúng → chưa đúng → đúng. |
| P2 — Nhầm thời hạn lưu | ✅ `JourneyPanel.tsx:133` đã sửa. |
| P2 — Gộp bước chưa có hỗ trợ | ✅ `journey.ts:76–77`, `JourneyPanel.tsx:108–109` đã tách. |
| P2 — Tài liệu TB lỗi thời | ✅ `docs/23-chia-task.md:1182–1189` đã cập nhật, còn một chi tiết đo lường chưa chuẩn. |

## 2. Lỗi còn lại và lỗi mới

### P0 — Chưa phát hiện

Không thấy đường truy cập chéo trẻ hoặc gia đình trong phạm vi mã đã đọc.

### P1 — Cần sửa trước khi duyệt

| Vị trí | Phát hiện và đề xuất |
|---|---|
| `ProgressSummary.tsx:79–89`, `server/tasks/service.ts:131`, `lib/api.ts:81–95` | **TB06 vẫn đếm thiếu.** Phụ huynh được giao việc có hạn tới 45 ngày sau, nhưng truy vấn mới chỉ lấy tới 33 ngày. Việc giao hôm nay, hạn sau 40 ngày sẽ biến mất khỏi thống kê. Khi tải lỗi còn âm thầm dùng kho 14 ngày. Cần truy vấn theo thời điểm sự kiện và trẻ, hiện trạng thái chưa tải đủ khi lỗi. |
| `JourneyPanel.tsx:32`, `components/ProfileView.tsx:115`, `lib/lesson.ts:153–157` | **Mới phát hiện — TB08 kể thêm sự kiện không có bằng chứng.** Đã tái hiện với `first_try=unobserved`, `after_help=correct`, `worked_example`. Nguồn ghi “Con xem gợi ý trước khi làm bước… Con làm lại đúng sau một gợi ý.” Không có bằng chứng về lần làm trước hoặc số gợi ý. Đổi thành “Chưa ghi nhận lần đầu. Sau hỗ trợ, bước này được ghi nhận đúng.” Bỏ cả suy luận “cần luyện thêm”. |

### P2 — Nên sửa

- `web/e2e/hanh_trinh.e2e.py:215–227` — Mock trả mọi việc bất kể `from/to`, cả ba đều có hạn hôm nay. Ca này chỉ chứng minh lọc ngày sự kiện phía client. Bổ sung kiểm thử API thật với hạn −20 và +40 ngày, cùng trường hợp tải lỗi.
- `ProgressSummary.tsx:167–168`, `ProfileView.tsx:124–133` — Lịch sử cũ vẫn lấy toàn bộ hồ sơ khi chọn 7 ngày. Lọc đồng bộ hoặc ghi rõ phạm vi 28 ngày.
- `web/e2e/hanh_trinh.e2e.py:178–186`, `docs/23-chia-task.md:1182` — Câu được gọi là “dài nhất” chưa bao phủ mọi mẫu. “Sau hỗ trợ, 12 bước ghi nhận đúng.” dài hơn theo số từ. Nên đo từng mẫu có thể đứng đầu.

## 3. Sáu tiêu chí sản phẩm

| Tiêu chí | Đánh giá |
|---|---|
| Câu mẫu đúng sự kiện, không điểm tổng/nhãn/chẩn đoán/so sánh | ⚠️ Thẻ chính đạt. Nội dung nguồn còn suy diễn. |
| Không bịa khi thiếu dữ liệu | ✅ TB05 xử lý hợp lý, chỉ xếp thứ tự trong cùng bài và bước, thiếu mã thì không tự dựng chuỗi. |
| Quyền truy cập | ✅ Quyền học và phạm vi trẻ được kiểm phía server ở `learning/profile.ts:137–148`, `learning/service.ts:272–283`, `summary/service.ts:48,70–72`. Có test A/B. Quyền sinh hoạt riêng vẫn chưa triển khai. |
| ≤55 từ, 1 CTA, ≤950 px ở 390 | ⚠️ Đạt trên mẫu E2E theo báo cáo. Chưa chứng minh mọi mẫu. |
| Tách lượt/bước/bài | ✅ Đúng theo dữ liệu hiện có. Bài đếm theo `item_key`, bước theo ghi nhận, lượt hỏi bài chỉ tính hôm nay. |
| Trung thực báo cáo | ⚠️ Khá tốt, có công khai giới hạn. Bằng chứng TB06 và phạm vi đo câu dài nhất vẫn bị diễn giải quá mức. |

**Báo cáo agent** tại `docs/reports/hanh-trinh-cua-con.md:74–82` ghi nhận đúng phần lớn thay đổi và công khai giới hạn +33 ngày. Tuy nhiên, câu “không dùng kho chung” chưa chính xác vì vẫn có fallback tại `ProgressSummary.tsx:89`.

**Kiểm chứng độc lập:** Đã chạy `journey.test.ts` và `activity-series.test.ts`, đạt **31/31**. Đã tái hiện lỗi lời nguồn bằng Node. Chưa chạy lại trình duyệt, API hoặc toàn bộ 421 test. Không sửa tệp hay trạng thái harness.

## 4. Quyết định cuối

**Chưa duyệt mời 5 phụ huynh.** Chỉ cần đóng hai P1 về tính đầy đủ của sinh hoạt và tính trung thực của lời nguồn, kèm kiểm thử hồi quy tương ứng. Các P2 còn lại có thể theo dõi trong đợt thử có quan sát.
