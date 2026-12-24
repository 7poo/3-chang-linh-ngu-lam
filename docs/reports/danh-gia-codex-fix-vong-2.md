## Phán quyết — **SỬA TIẾP · 6/10**

Vòng 2 có tiến bộ rõ rệt nhưng chưa đạt hợp đồng FIX-00 mục 3.2.

### P0 — Chặn duyệt

- **Vẫn khai khống được kết quả supporting.** `web/server/learning/verify.ts:50–52,103,122–128` giữ `outcome` và `closes` từ client khi thiếu `eventSeq`, thiếu `answer` hoặc thiếu bản chấm. Ngay cả attempt đã được server chấm sai, observation bỏ `answer` vẫn có thể khai đúng. Vi phạm trực tiếp FIX-00. Cần từ chối hoặc ghi `unscorable`, `closes=false`.
- **Gợi ý mức 3 lộ nguyên đáp án.** `web/server/learning/lesson-content.ts:44`. Đã tái hiện bằng Node với `16 + 12` và `3 × 2`. Ví dụ mẫu trùng chính đề đang giải, hiển thị cả kết quả 28 và 6.

### P1 — Lỗi chức năng

- **Chấm sai bài so sánh.** `web/lib/math-eval.ts:268–274`. Đã tái hiện với “Lan có 12 viên bi. Lan có nhiều hơn Mai 3 viên bi. Hỏi Mai có bao nhiêu viên bi?”. Server chấm **15**, đáp án đúng là **9**.
- **R05 chưa chứng minh hết lỗi 409.** `web/tests/server-vong2-grading.test.ts:200–210`, `web/server/learning/service.ts:233,253`. Test gửi sai rồi đúng và dừng. Lần tiếp theo có thể gặp `opportunity_closed` vì client vẫn điều khiển `closes`.
- **FIX-FE-01 chưa hoàn thành mục 3.** `web/app/(child)/hoi-bai/page.tsx:78` vẫn dùng `readerReady(store.mode)`. Báo cáo đã công khai việc hoãn sang Vòng 6.

### P2 — Kiểm thử và độ chính xác báo cáo

- `web/tests/server-vong2-grading.test.ts:257–266`, `web/server/learning/lesson.ts:44` — R09 kiểm tra SQLite thật nhưng `resetLessonLimits()` là hàm rỗng, chưa kiểm chứng restart thực sự.
- `docs/reports/fix-vong-2.md:14,41,47` — báo cáo có nói quá. Dòng 47 thừa nhận ngoại lệ supporting nhưng chưa nêu trường hợp **attempt đã có bản chấm mà observation bỏ answer**.
- `web/server/learning/lesson.ts:78–81,96–97` — đọc giới hạn và tăng bộ đếm chưa nằm chung giao dịch, có rủi ro khi nhiều worker xử lý đồng thời.

### Những phần đạt

| Hạng mục | Kết quả |
|---|---|
| Public bank, đồ thị import client, DTO grading | ✅ |
| Ba nơi dùng chung `resolveProblemSpec` | ✅ |
| Text/photo không nâng thành mẫu chuẩn | ✅ |
| Chia hết, `24 : 4`, gợi ý không lộ 6 | ✅ |
| `422 not_gradable` kèm `error.reason` | ✅ |
| Migration 920, giới hạn toàn phiên, phạm vi trẻ | ✅ |
| R01–R09 và R12 có mã test thực | ⚠️ Có, độ phủ còn thiếu |

**Kết luận:** Chưa duyệt Vòng 2. Ưu tiên đóng hai P0 và bổ sung regression cho từng lỗi trước khi nghiệm thu lại.

Mình chỉ đọc, không sửa file hoặc trạng thái harness. Đã chạy kiểm tra Node với dữ liệu giả, chưa chạy lại toàn bộ 444 test và E2E nên chưa xác nhận độc lập các con số trong báo cáo.
