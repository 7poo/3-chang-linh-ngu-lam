# Vòng 7 — 9,3/10

**Phán quyết: DUYỆT thử có quan sát với 5 phụ huynh, dữ liệu giả, một điện thoại dùng chung.**

Không phát hiện P0/P1 còn tồn tại trong phạm vi thử nghiệm này.

## 1. Kiểm tra P1 vòng 6

**Đã sửa đạt.**

- `web/lib/lesson.ts:167–172` — Không có cờ dừng thì chỉ nói “Bước này chưa làm xong.” Có cờ mới nói “chủ động dừng”.
- `web/tests/wiring.test.ts:106–111` — Kiểm tra hai trường hợp và cấm suy diễn “rời bài”.
- `web/e2e/wiring.e2e.py:139–154` — Kiểm tra hành vi thực trên giao diện.

Tôi đã chạy trực tiếp cả ba trường hợp cờ thiếu, `false`, `true`. Kết quả đúng.

## 2. Đánh giá sáu tiêu chí

| Tiêu chí | Kết luận |
|---|---|
| Câu mẫu đúng sự kiện | Đạt. Không điểm tổng, nhãn tính cách, chẩn đoán hay so sánh. |
| Thiếu dữ liệu, TB05 | Đạt. Giữ thứ tự ghi nhận cùng bài và bước, không dựng số lần thử. |
| Quyền truy cập | Đạt trong phạm vi thử. Server kiểm tra quyền, gia đình và định danh trẻ. |
| Ngân sách chữ | Đạt trên các mẫu Toán đã đo. 50–53 từ, một CTA chính, 930–939 px ở 390. |
| Lượt/bước/bài | Đạt có giới hạn. Lượt chỉ tính hôm nay, bước và bài được tách đúng. |
| Báo cáo agent | Khá trung thực, còn một chỗ diễn đạt quá phạm vi kiểm chứng. |

## 3. Lỗi còn lại

**P0: 0 · P1: 0 · P2: 3**

| Mức | File:dòng | Vấn đề và đề xuất |
|---|---|---|
| P2 | `web/app/phu-huynh/_components/JourneyPanel.tsx:91–96` | Ba phạm vi thời gian cùng xuất hiện. Gắn trực tiếp nhãn hôm nay, 7/28 ngày và 28 ngày vào từng nhóm số liệu. |
| P2 | `web/app/phu-huynh/_components/ProgressSummary.tsx:72–93` | Sinh hoạt có thể thiếu việc hạn quá 50 ngày trước. Đã công khai giới hạn. Sau thử nghiệm nên truy vấn theo ngày sự kiện. |
| P2 | `docs/reports/hanh-trinh-cua-con.md:100`, `web/e2e/hanh_trinh.e2e.py:258–268` | “TỪNG mẫu câu” hơi quá. Bảng đo mới phủ năm mẫu Toán. Bổ sung hai mẫu báo xong và xin giúp, hoặc thu hẹp tuyên bố. |

Không cần chặn buổi thử vì ba điểm này.

## 4. Điều kiện duyệt

- Chỉ dùng hồ sơ giả, đặt lại phiên và dữ liệu giữa các phụ huynh.
- Quan sát phụ huynh tự giải thích lượt, bước, bài và sự khác nhau giữa con báo xong với ba mẹ xác nhận.
- Kiểm tra họ có hiểu “Ghi nhận” khác từng lần thử và có tìm được nguồn nhận xét hay không.
- Giữ TB01–TB08 ở trạng thái nghiệm thu từng phần cho đến khi có kết quả quan sát thật.

**Bằng chứng:** Tôi chạy lại `journey.test.ts` đạt **25/25**. Các kết quả wiring 21/21, phụ huynh mới 362/362, hành trình 49/49 và npm test 424/424 là kết quả bạn cung cấp, tôi không chạy lại toàn bộ.

**Chốt vòng 7:** Có thể dừng sửa để tiến hành thử với 5 phụ huynh. Chưa duyệt triển khai với dữ liệu trẻ thật.

Không sửa file hoặc thay đổi trạng thái harness.
