# Kiểm bàn phím và focus (L-02)

Công cụ: Playwright (Python) + Chrome hệ thống, viewport 390px, CSDL tạm, dữ liệu giả. Script: `web/e2e/a11y_keyboard.e2e.py`. Kết quả lần chạy cuối: **18/18 đạt**.

## Đã kiểm

| Màn | Thao tác | Kết quả |
|---|---|---|
| Xóa hồ sơ (DeletionPanel) | Tab tới nút "Xóa toàn bộ hồ sơ" | Đạt |
| | Enter mở bước 1; focus vào "Không, giữ nguyên" (lựa chọn an toàn) | Đạt |
| | Esc đóng bước 1, focus về nút mở | Đạt (đã sửa: trước đây không có Esc và focus mất về body) |
| | Space mở lại; sang bước 2 bằng bàn phím; focus vào ô biệt danh | Đạt |
| | Nút xóa khóa khi chưa gõ biệt danh; Enter trong ô trống không xóa | Đạt |
| | Esc ở bước 2 hủy, focus về nút mở | Đạt |
| ConfirmButton (xóa hồ sơ tiến bộ, xóa ảnh) | Enter mở, focus "Không, giữ nguyên"; Esc đóng và trả focus về nút mở | Đạt (đã sửa như trên) |
| Giao máy | Tab tới "Giao máy cho Ann"; chọn thời gian bằng phím mũi tên; Enter giao máy | Đạt |
| Hỏi bài | Mở bài ôn: focus nằm trong vùng nội dung | Đạt |
| | Chọn phép tính bằng Enter: focus không rơi về `<body>` | Đạt (đã sửa: bước "chọn phép tính" sang "nhập kết quả" không đổi `step` nên focus mất; nay theo dõi cả kỹ năng và mức "Xem cách làm") |
| | Nhập số rồi Enter gửi được; Tab qua 8 điểm dừng đều có tên đọc được | Đạt |

## Chưa kiểm

- **Trình đọc màn hình thật** (NVDA, JAWS, VoiceOver, TalkBack): chưa nghe thử. Chỉ có kiểm DOM/ARIA bằng script (ví dụ không có đáp án trong DOM ở bước đang hỏi), không chứng minh trình đọc đọc đúng thứ tự và thông báo `aria-live`.
- Thiết bị thật (điện thoại, bàn phím cứng, chuyển đổi/switch control), Safari và Firefox.
- Tab order trên toàn bộ ứng dụng; chỉ kiểm ba màn nêu trên. Các màn khác (tiến bộ, giao việc, chuẩn bị cặp, đăng nhập) chưa kiểm bàn phím.
- Hỏi bài nhánh ảnh (chọn tệp), mở hộp chọn tệp của hệ điều hành.
- Tương phản màu, phóng to chữ 200%, giảm chuyển động.
- Không có hộp thoại modal thật: các bước xác nhận là khối trong trang nên không có bẫy focus; chưa đánh giá điều đó có phù hợp với người dùng trình đọc màn hình.
