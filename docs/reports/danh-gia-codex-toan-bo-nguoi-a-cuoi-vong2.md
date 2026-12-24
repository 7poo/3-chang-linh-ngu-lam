# Duyệt độc lập vòng cuối — Người A

**Điểm 8,6/10**, tăng từ **8,1/10**. Hai lỗi trọng tâm đã được xử lý về mặt mã nguồn. Đủ duyệt demo và thử nghiệm có kiểm soát bằng dữ liệu giả.

## 1. Kết quả kiểm tra các sửa đổi

| Hạng mục | Phán quyết | Nhận xét |
|---|---|---|
| Seed demo | ✅ Đạt | `seed-demo.ts:28–39` giới hạn xóa theo `is_demo`. Test hồi quy tại `server-child-account.test.ts:281–291` đã chạy đạt. |
| R15-01 | ✅ Đạt trong phạm vi đã xét | `service.ts:124–148,247–251` sắp xếp theo sự kiện nguồn, đóng riêng từng phiên và tính lại quan sát tổng hợp. |
| R5-05 | ✅ Theo mã | Vẫn ghi bù các lần thử trước, không làm mất lần đầu. |
| R6-05 | ✅ Theo mã | Lần ôn sau lần đúng đầu tiên cùng phiên không thay đổi quan sát tổng hợp. |
| R14-01 | ✅ Theo mã | Dấu chân vẫn tách theo phiên, không lấy mức hỗ trợ của phiên khác. |
| B05a | ✅ Có minh chứng | `auth.test.ts:46–189` kiểm phiên, thu hồi, sai quyền, xác thực lại. |
| B10i | ✅ Có minh chứng | `media.test.ts:31–214` có các ca MIME, TTL, sai trẻ, sửa đề, callback trễ. |
| B17b | ✅ Có minh chứng | `learning.test.ts:63–276` kiểm hai quan sát hỗ trợ, N=0, ghi lặp, loại bài và khóa ghép. |
| B03b | ✅ Hạ đúng | ADR-003–005 vẫn là đề xuất, chưa duyệt. |
| PH20 | ✅ Hạ đúng | Có giao diện và mô phỏng, chưa nghiệm thu hai thiết bị thật. |

**Không phát hiện tích khống trong năm phiếu được yêu cầu kiểm tra.**

### Lưu ý riêng về R15-01

Bản sửa có cơ sở kỹ thuật tốt. Tuy nhiên, `server-round37.test.ts` mới kiểm ba thứ tự xen kẽ giữ A1 trước A2, với hai trường hợp thời gian. Chưa chứng minh mọi hoán vị gửi hoặc toàn bộ thuộc tính hồ sơ.

Khi trùng thời điểm và số thứ tự, thuật toán ưu tiên ít hỗ trợ rồi sai trước đúng. Đây là quy ước tất định, chưa chứng minh được trình tự thực tế.

## 2. Vấn đề còn lại

### Cần mã

| Mức | Nội dung |
|---|---|
| **P0** | Chưa phát hiện trong phạm vi rà soát. |
| **P1** | Xóa dữ liệu phía provider vẫn luôn `unconfirmed` tại `server/consent/purge.ts:28`. Chặn sử dụng dữ liệu thật khi có provider liên quan. |
| **P1 có điều kiện** | Toán 3 thiếu tập hai, chưa đủ để công bố hỗ trợ cả năm. |
| **P2** | Bổ sung kiểm gửi đảo trong cùng phiên, đối chiếu thời điểm quan sát và Dấu chân sau lần ôn. |
| **P2** | Thống kê có thể bỏ sót việc có hạn quá 50 ngày, giới hạn tại `ProgressSummary.tsx:72–83`. |
| **P2** | Cập nhật minh chứng B16c đang dẫn báo cáo vòng 11 sang test seed mới. |

### Cần người thật/máy thật

- Duyệt ADR, quyền riêng tư, quy tắc đánh giá năng lực và giáo trình.
- Kiểm hai thiết bị qua HTTPS, iPhone Safari, Android Chrome, tablet.
- Kiểm bàn phím ảo, chữ 200%, VoiceOver/TalkBack.
- B01e với năm phụ huynh và hai nhóm tuổi trẻ sau khi đủ điều kiện đồng ý.

## 3. Phán quyết cuối

| Mức sử dụng | Phán quyết |
|---|---|
| Demo kỹ thuật | 🟢 Duyệt |
| Thử có quan sát với phụ huynh, dữ liệu giả, một máy | 🟢 Duyệt |
| Trẻ thật | 🔴 Chưa duyệt |
| Pilot dữ liệu thật | 🔴 Chưa duyệt |
| Production | 🔴 Chưa duyệt |

**Giới hạn kiểm chứng:** Tôi đã chạy độc lập **50/50 test đạt** thuộc auth, learning, child-account và seed-history. Năm tệp test còn lại, gồm vòng 37, bị sandbox chặn tạo thư mục tạm và yêu cầu cấp quyền chạy lại bị từ chối. Tôi đã đọc mã và test của chúng, chưa xác nhận độc lập kết quả chạy. Không sửa tệp hoặc trạng thái harness.

**Kết luận:** Có thể chốt phần A ở mức prototype tích hợp **8,6/10**. Ưu tiên tiếp theo là kiểm chứng thực tế và đóng các điều kiện dữ liệu thật. Chưa có cơ sở nâng lên mức sẵn sàng pilot.
