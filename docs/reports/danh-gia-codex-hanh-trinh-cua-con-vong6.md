# Vòng 6 — 9,0/10 (+0,2)

**Phán quyết: Chưa duyệt thử có quan sát với 5 phụ huynh.** Hai trường hợp P1 cụ thể của vòng 5 đã được sửa. Tuy nhiên, phát hiện thêm một nhánh TB08 vẫn kể sự kiện chưa có bằng chứng.

## 1. Đối chiếu vòng 5

| Phát hiện | Kết quả vòng 6 |
|---|---|
| P1 — TB08 lời nguồn sai | ⚠️ Đã sửa hai trường hợp cũ, bảng 45 tổ hợp chạy đạt. Vẫn còn câu suy diễn ở nhánh bước dở. |
| P1 — TB06 che lỗi khi Toán trống | ✅ Đã sửa tại `ProgressSummary.tsx:119`, có E2E hồi quy tại `hanh_trinh.e2e.py:269–274`. |
| P2 — Màn tắt quyền | ✅ Đã đổi thành “Bước có hỗ trợ” tại `ProgressSummary.tsx:53`. |
| P2 — Ngân sách chữ | ✅ Đã bổ sung nhiều mẫu hai chữ số và cập nhật tài liệu. Còn chú thích E2E cũ. |
| P2 — Báo cáo quá mức | ⚠️ Đã đính chính kiểm thử service/HTTP, nhưng vẫn nói quá về lời nguồn TB08. |

## 2. Lỗi còn lại

**P0 — Chưa phát hiện.**

**P1 — TB08 vẫn suy diễn việc trẻ rời bài.**

- `web/lib/lesson.ts:161,167–172`
- `web/server/learning/service.ts:129–135,221–225`
- `web/tests/journey.test.ts:233–253`

Đã tái hiện trực tiếp với `incorrect → unobserved`, `support_level=none`, `stopped_by_child=false`:

> Bước “Tính kết quả”: lần đầu chưa đúng. Bước này con chưa làm xong, con rời bài ở đây.

Máy chủ có thể ghi nhận bước chưa đúng khi cơ hội làm bài vẫn mở. Không có bằng chứng trẻ đã rời bài. Bảng 45 tổ hợp chưa kiểm tra câu này.

**Sửa:** Bỏ “con rời bài ở đây”. Chỉ mô tả kết quả đã ghi nhận. Bổ sung kiểm thử cấm suy diễn rời bài khi không có sự kiện tương ứng, cập nhật cả `web/tests/wiring.test.ts:109` đang khóa câu cũ.

**P2 — Hai điểm nhỏ.**

- `web/e2e/hanh_trinh.e2e.py:178,185` — Vẫn gọi câu 7 từ là câu dài nhất. Đổi thành “mẫu bài làm lại”.
- `docs/reports/hanh-trinh-cua-con.md:98` — Nhận định giữ câu bước dở vì có cờ riêng chưa chính xác. Cờ xác nhận trẻ chủ động dừng, còn nhánh `false` không chứng minh trẻ rời bài.

## 3. Đánh giá sáu tiêu chí

| Tiêu chí | Kết luận |
|---|---|
| Câu mẫu đúng sự kiện | ⚠️ TB07 đạt, TB08 còn P1. Không thấy điểm tổng, nhãn tính cách, chẩn đoán hay so sánh. |
| Không bịa khi thiếu dữ liệu | ✅ TB05 nhóm đúng cùng bài, cùng bước, giữ thứ tự máy chủ, xử lý thiếu mã bài và ghi rõ giới hạn 28 ngày. |
| Quyền truy cập | ✅ Qua đọc mã. `page.tsx:15–18`, `profile.ts:136–148`, `service.ts:272–292` kiểm quyền và phạm vi trẻ tất định. |
| Ngân sách chữ | ✅ Theo báo cáo E2E, 50–53 từ, tối đa 939 px tại 390 px, một CTA chính. |
| Tách lượt/bước/bài | ✅ Lượt hỏi bài hôm nay, bước theo quan sát, bài theo `item_key`. |
| Trung thực báo cáo | ⚠️ Tiến bộ rõ, còn nói quá về nhánh bước dở. |

**Kiểm chứng độc lập:** Đã chạy `journey.test.ts`, `activity-series.test.ts`, `lesson.test.ts`, đạt **40/40**. Đã tái hiện lỗi P1 bằng Node. Chưa chạy lại trình duyệt, database hoặc toàn bộ 424 kiểm thử. Không sửa tệp hay trạng thái harness.

## 4. Quyết định cuối

**Chưa duyệt mời 5 phụ huynh.** Chỉ còn một P1 về tính trung thực của lời nguồn. Sửa câu này và bổ sung hồi quy là đủ để xem xét duyệt thử có quan sát. Không cần mở rộng tính năng TB01–TB08.
