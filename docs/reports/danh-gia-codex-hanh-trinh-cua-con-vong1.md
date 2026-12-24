# Đánh giá độc lập — 6,5/10

**Phán quyết: Chưa duyệt thử có quan sát với phụ huynh.** Cần sửa các lỗi P1 về tính trung thực của dữ liệu và quyền truy cập trước.

### P0 — Chưa phát hiện

Không phát hiện đường đọc chéo hồ sơ trẻ A/B qua mã đã kiểm tra. Server kiểm tra phạm vi gia đình, phiên trẻ và quyền tiến bộ tại `web/server/learning/service.ts:272–292`, `web/server/learning/profile.ts:137–148`. Chưa kiểm chứng bằng kiểm thử API đối kháng.

### P1 — Phải sửa

| Vị trí | Lỗi và đề xuất |
|---|---|
| `web/lib/journey.ts:140–149` | **Đếm sai bài.** Một bài làm lại thành công cả PLAN và CALC sinh câu “Con làm lại 2 bài”. Đã tái hiện. Đếm `itemKey` duy nhất hoặc đổi đơn vị thành “bước”. |
| `web/lib/journey.ts:51–54,88–105` | **Bịa số khi thiếu một phần mã bài.** Hai bước, một bước thiếu mã, vẫn trả 2 bài và “Chưa có bài làm lại”. Đã tái hiện. Trả `null` cho tổng bài chưa xác định và `insufficient` khi chưa đủ căn cứ phủ định. |
| `web/lib/journey.ts:98–101`, `JourneyPanel.tsx:125–132` | **TB05 đánh đồng lần ghi nhận với lần thử.** Server có thể gộp nhiều lần thử thành một observation (`web/server/learning/service.ts:249–261`). Đổi thành “Ghi nhận 1, 2” hoặc lấy dữ liệu lần thử thực. |
| `web/server/summary/service.ts:47–75` | **Quyền tiến bộ chưa được cưỡng chế đầy đủ phía server.** API vẫn đếm phiên học khi quyền tắt. Kiểm consent trước khi trả `practice`, bổ sung test thu hồi quyền và truy cập chéo trẻ. |
| `web/lib/journey.ts:154–155` | `explained_solution` cũng sinh “Con đã xem ví dụ”, số observation được diễn đạt thành số lần xem. Tách lời giải và ví dụ, dùng đơn vị bước có hỗ trợ nếu thiếu sự kiện xem. |

### P2 — Nên sửa

- `JourneyPanel.tsx:82–84`, `ProgressSummary.tsx:91–97,152` — Dòng thời gian dùng toàn bộ lịch sử trong khi số liệu dùng 7/30 ngày. Gắn nhãn phạm vi hoặc thống nhất bộ lọc. Trẻ chỉ có sự kiện sinh hoạt cũng đang bị màn trống che mất.
- `web/e2e/hanh_trinh.e2e.py:100–106,131,146` — Chỉ đo ngân sách trên hồ sơ mẫu, kiểm một nút theo tên, chấp nhận nhiều trạng thái TB05 và kiểm số nguồn thay vì ID. Bổ sung ca câu dài nhất, dữ liệu hỗn hợp và đối chiếu ID nguồn.
- `docs/23-chia-task.md:1181–1187` — Hạ TB02, TB07, TB08 xuống **Xong một phần** đến khi kiểm đủ các trường hợp trên.

### Đối chiếu sáu tiêu chí

| Tiêu chí | Kết quả |
|---|---|
| Câu mẫu, không gắn nhãn | Không thấy điểm tổng, chẩn đoán, so sánh hay nhãn tính cách. Còn câu sai sự kiện. |
| Không bịa khi thiếu dữ liệu | ❌ TB05 và mã bài thiếu một phần |
| Quyền truy cập | ⚠️ Hồ sơ có kiểm server, API tóm tắt còn thiếu |
| ≤55 từ, 1 CTA, ≤950 px | ⚠️ Báo cáo ghi 55 từ, 939 px, một CTA chính trên mẫu demo. Chưa chứng minh mọi trạng thái. |
| Tách lượt/bước/bài | ⚠️ Cơ bản đúng, sai khi tổng hợp câu làm lại. Lượt chỉ có hôm nay. |
| Trung thực của báo cáo | ⚠️ Khá minh bạch về giới hạn, nhưng kết luận hoàn thành và độ chính xác nguồn còn quá mức bằng chứng. |

**Kiểm chứng độc lập:** Đã chạy `node --test tests/journey.test.ts`, đạt **12/12**, và tái hiện hai lỗi đếm bằng dữ liệu tổng hợp. Chưa chạy lại E2E, đo trình duyệt hoặc kiểm thử API. Không sửa file hay trạng thái harness.
