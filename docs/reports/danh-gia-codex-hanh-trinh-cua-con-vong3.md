# Đánh giá vòng 3 — 8/10

**Tăng 0,5 điểm so với vòng 2 (7,5/10). Chưa duyệt thử có quan sát với phụ huynh.**

Bản sửa đã cải thiện rõ tính trung thực của câu mẫu và kiểm thử nguồn. Tuy nhiên, phạm vi dữ liệu vẫn chưa khớp với lựa chọn trên giao diện.

## 1. Đối chiếu lỗi vòng 2

| Lỗi cũ | Kết quả vòng 3 |
|---|---|
| P1.a — TB05 tự mâu thuẫn | ✅ Đã sửa trường hợp một ghi nhận sau hỗ trợ. |
| P1.b — Màn trống che sinh hoạt | ⚠️ Đã mở được lịch sử, vẫn hiện thông báo trống gây hiểu nhầm. |
| P1.c — Phạm vi 28/30 ngày | ⚠️ Đã ghi số nhóm, chưa đồng bộ phạm vi thực tế. |
| P1.d — Diễn đạt quá bằng chứng | ✅ Đã sửa các câu về hỗ trợ, ví dụ, lời giải. |
| P2 — Câu dài nhất và CTA | ✅ Đã bổ sung kiểm tra tổng nút chính trên mẫu mới. |
| P2 — ID nguồn, TB05, sinh hoạt | ✅ Đã bổ sung đối chiếu bốn ID và kiểm nội dung sinh hoạt. |
| P2 — Phiên trẻ A đọc dữ liệu B | ✅ Đã bổ sung kiểm thử trực tiếp bằng phiên trẻ tại `overview-counts.test.ts:125–138`. |

## 2. Lỗi còn lại và lỗi mới

### P0 — Chưa phát hiện

Không thấy đường truy cập chéo trẻ hoặc gia đình trong mã đã kiểm tra.

### P1 — Phải sửa trước khi duyệt

| Vị trí | Lỗi và đề xuất |
|---|---|
| `ProgressSummary.tsx:82–103,116`, `server/learning/profile.ts:19,148` | **Chọn 30 ngày nhưng hồ sơ Toán chỉ có 28 ngày.** Biểu đồ và số đếm có thể khiến phụ huynh hiểu hai ngày thiếu dữ liệu là không hoạt động. Đổi lựa chọn thành 7/28 ngày hoặc cung cấp đủ dữ liệu 30 ngày. |
| `lib/api.ts:81–83`, `lib/store.tsx:227–228`, `server/tasks/service.ts:131`, `ProgressSummary.tsx:93` | **Mới — Sinh hoạt có thể đếm thiếu.** Store chỉ tải việc có hạn từ 14 ngày trước, sau đó mới lọc sự kiện theo khung 30 ngày. Việc có hạn cách đây 20 ngày bị bỏ sót. Cần truy vấn theo thời điểm sự kiện và đúng phạm vi trẻ. |
| `ProgressSummary.tsx:68–69,97–103,116` | **Trạng thái trống vẫn sai ngữ cảnh.** Có việc nhưng không có Toán vẫn hiện “Chưa có hoạt động”. Nếu chỉ có việc cách đây 8 ngày, mặc định 7 ngày còn làm mất cả nút chọn 30 ngày. Giữ bộ chọn khoảng ngày và đổi thành “Chưa có hoạt động Toán trong khoảng này”. |
| `journey.ts:144–154` | **Mới — TB07 có thể gây hiểu sai trình tự.** Đã tái hiện chuỗi chưa đúng → chưa đúng → đúng, thẻ vẫn nói “Con làm lại một bài, lần sau đúng”. Đổi thành “Một bài có bước làm lại đúng” để tránh ngụ ý lần kế tiếp đúng hoặc toàn bài đúng. |

### P2 — Nên sửa

- `JourneyPanel.tsx:132` — “Máy chủ chỉ giữ bấy nhiêu” nhầm cửa sổ truy vấn với thời hạn lưu tối đa 90 ngày (`server/learning/service.ts:22`). Đổi thành “Hồ sơ hiển thị dữ liệu 28 ngày gần nhất”.
- `JourneyPanel.tsx:108–109`, `journey.ts:71–76` — Bước sai lần đầu nhưng chưa có hỗ trợ vẫn được gộp vào “Chưa ghi kết quả sau hỗ trợ”. Nên tách trường hợp chưa ghi nhận hỗ trợ.
- `docs/23-chia-task.md:1182–1189` — Các dòng TB vẫn chứa mô tả vòng cũ về 55 từ, toàn bộ lịch sử và chưa đối chiếu ID, dù phần cập nhật vòng 33 đã thay đổi.

## 3. Sáu tiêu chí sản phẩm

| Tiêu chí | Đánh giá |
|---|---|
| Câu mẫu, không điểm tổng/nhãn/chẩn đoán/so sánh | ⚠️ Không thấy nội dung bị cấm, còn câu làm lại chưa đủ chính xác. |
| Không bịa khi thiếu dữ liệu | ⚠️ TB05 cải thiện tốt, còn vấn đề phạm vi và trình tự. |
| Quyền truy cập | ✅ Kiểm quyền tất định phía server, có kiểm thử phiên trẻ A/B. |
| ≤55 từ, 1 CTA, ≤950 px ở 390 | ✅ Theo báo cáo đo 52 từ, 939 px, một CTA chính. |
| Tách lượt/bước/bài | ✅ Đếm đúng bài theo `item_key`, bước theo ghi nhận. Lượt hỏi bài chỉ có hôm nay. |
| Trung thực báo cáo | ⚠️ Có công khai hạn chế, nhưng vẫn nói quá về phạm vi lưu và mức hoàn thiện màn trống. |

**Báo cáo agent:** `docs/reports/hanh-trinh-cua-con.md:60–68` đáng tin hơn vòng trước. Tuy nhiên, kết quả E2E đạt chưa chứng minh số liệu sinh hoạt đầy đủ theo khoảng ngày.

**Kiểm chứng độc lập:** Đã chạy `journey.test.ts` đạt **19/19**, tái hiện lỗi chuỗi ba ghi nhận bằng Node. Đã đọc mã kiểm thử A/B và E2E, chưa chạy lại browser, API hoặc toàn bộ 417 test. Không sửa tệp hay trạng thái harness.

## Phán quyết

**Chưa duyệt thử có quan sát.** Cần xử lý bốn P1 và bổ sung ca kiểm thử mốc 8, 20, 29 ngày cùng chuỗi ba ghi nhận trước khi mời phụ huynh thử.
