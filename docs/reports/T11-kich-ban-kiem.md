# T11 · Kịch bản kiểm tay và kết quả chạy

Phạm vi: màn Hỏi bài của trẻ nối API thật (B10c), màn Tiến bộ của trẻ và phụ huynh (B17f, T07). Dữ liệu giả, máy chủ `next dev` cổng riêng với DB tạm, không gọi nhà cung cấp AI. Chạy bằng Playwright (Python) với Chromium headless ở 360x740, 768x1024 và 1280x800. Mỗi cỡ dùng một gia đình mới (đăng ký, tạo trẻ, bật ba đồng ý, cấp phiên trẻ qua API thật).

Đây là kết quả chạy tự động trên máy dev, không phải thử trên điện thoại thật và không có người dùng thật. Máy trẻ thật, camera, ảnh HEIC chưa kiểm.

## Kết quả đã chạy (87 kiểm tra, 29 nhánh x 3 cỡ màn hình, đạt 87/87 ở lần chạy cuối)

| # | Nhánh | Bước tái hiện | Kết quả mong đợi | Kết quả |
|---|---|---|---|---|
| 1 | Gõ đề, thử, gợi ý, xem cách làm, dừng | Gõ đề trừ, Xem lại đề, Đúng đề rồi, Con thử làm luôn; chọn Cộng (sai), chọn Trừ (đúng), nhập 30 (sai), Xem cách làm, Con xem xong, Dừng | Sự kiện server theo thứ tự: started, attempt, hint, attempt, attempt, hint, solution_viewed, stopped (hint tự hiện sau mỗi lần sai đầu tiên) | Đạt ở cả 3 cỡ |
| 2 | Không lộ đáp án khi đang hỏi | Ở bước đang hỏi, tìm đáp án 26 trong chữ trên trang | Không có | Đạt |
| 3 | Sự kiện không chứa câu trả lời | Đọc `detail` của sự kiện server | Chỉ mã ngắn (wrong, ok, l1, l4, child) | Đạt |
| 4 | Thiếu số | Gõ đề có chỗ trống `__` | Hỏi lại trẻ, không tự điền | Đạt |
| 5 | Nhiều đề | Gõ hai câu hai dòng | Màn chọn từng câu | Đạt |
| 6 | Lỗi mạng khi lưu đề | Tắt mạng rồi bấm Đúng đề rồi | Báo rõ, giữ nguyên chữ; bật mạng bấm lại vào được bài | Đạt |
| 7 | Lỗi mạng khi ghi bước | Tắt mạng rồi chọn phép tính | Báo "chưa lưu được bước", trẻ làm tiếp được; Thử lưu lại gửi đủ đúng thứ tự | Đạt |
| 8 | Sửa đề | Sửa đề sang đề khác khi đang giải | Version 2; server ghi problem_edited; stopped mang version 2 | Đạt |
| 9 | Tải lại | Mở lại /hoi-bai giữa chừng | Về màn nhập đề trống, không còn đề cũ | Đạt (xem giới hạn 3) |
| 10 | Ảnh hợp lệ | Chọn png 4x4, Dùng ảnh này | Tải lên, xác minh; chưa có Reader nên mời gõ đề, không đoán đề | Đạt |
| 11 | Ảnh sai nội dung | Tệp tên .png nhưng nội dung không phải ảnh | Server từ chối (mime_unsupported), báo rõ, có đường gõ đề | Đạt |
| 12 | Tệp không phải ảnh | Chọn pdf | Chặn ngay ở máy | Đạt |
| 13 | Quyền ảnh tắt | Phiên trẻ chỉ có guidance và learning_profile | Không có nút Chụp, Chọn ảnh; có lời nhắc gõ đề | Đạt |
| 14 | Tiến bộ của trẻ | Sau một bài làm, mở /tien-bo | Có bước đã làm, "Chưa đủ dữ liệu", không điểm tổng | Đạt |
| 15 | Dấu chân | Mở "Xem n lần làm" | Có mức giúp và nguồn | Đạt |
| 16 | Lịch sử, lọc | Tab Lịch sử; lọc Bước làm = Tính kết quả | Mỗi quan sát một dòng; lọc chạy | Đạt |
| 17 | Báo sai | Báo chưa đúng, xác nhận | Thông báo đã ghi nhận, bài tạm không tính | Đạt |
| 18 | Đổi vai | Phiên trẻ mở /phu-huynh/tien-bo | Không thấy hồ sơ phụ huynh (bị chặn ở máy chủ và giao diện) | Đạt |
| 19 | Tiến bộ phụ huynh | Đăng nhập phụ huynh, /phu-huynh/tien-bo | Có phần "Cần biết", không điểm tổng | Đạt |
| 20 | Bố cục | Mọi màn trên ở 360, 768, 1280 | Không tràn ngang; nút, ô nhập cao từ 44px | Đạt (nhập đề, vướng ở đâu, ảnh, tiến bộ trẻ, tiến bộ phụ huynh) |

Mã chạy: kịch bản Playwright nằm ngoài repo (thư mục tạm của phiên). Chưa đưa vào `web/tests` vì repo không có Playwright và `package.json` không được sửa. Đề xuất: thêm `@playwright/test` làm devDependency rồi chuyển kịch bản này sang `web/e2e/`.

## Kiểm đơn vị (node --test, `web/tests/lesson.test.ts`)

Đạt: lấy số từ đề và chỗ trống; chặn loại, cỡ ảnh; track theo bước và độ khó, payload quan sát không có đáp án, childId, purpose; hàng đợi giữ thứ tự, dừng khi mất mạng, thử lại không mất bước, bỏ lỗi 4xx; luồng uploads, content, complete và sự kiện phiên không tự thử lại; thông báo lỗi ảnh; mỗi quan sát một dòng, không nhãn khi chưa đủ bằng chứng, lọc.

## Chưa chạy hoặc chưa kiểm được

1. Ảnh hết hạn (410): cần đồng hồ server, chưa mô phỏng. Chỉ kiểm đơn vị thông báo lỗi.
2. Nhiều câu và số thiếu từ Reader (màn photoPick, photoCheck): chưa có Reader nên server chưa trả câu nào. Giao diện đã dựng theo hợp đồng `problem-confirmation` nhưng chưa chạy với dữ liệu thật. Cần seed `acceptExtraction` ở test sau khi B10b có.
3. Tải lại giữa phiên: phiên học cũ trên server còn "active" đến hạn, trẻ bắt đầu lại từ đầu. Chưa có "tiếp tục bài đang làm". Rời trang bằng đóng tab không gửi sự kiện stopped (chỉ chuyển trang trong app mới gửi).
4. Hai thiết bị cùng lúc, đổi quyền giữa lượt (thu hồi đồng ý khi đang ở giữa bài): chỉ kiểm đơn vị, chưa chạy trên trình duyệt.
5. Thiết bị thật (iOS Safari, Android Chrome), camera `capture`, ảnh HEIC, ảnh lớn thu nhỏ bằng canvas: chưa kiểm.
6. Tiến bộ với dữ liệu nhiều ngày và luật kết luận bật: luật `enabled=false` nên chưa có nhãn; chưa kiểm hiển thị "Gần đây làm tốt" ngoài đơn vị.
7. Chế độ ôn tùy chọn sau cờ `NEXT_PUBLIC_LAC_REVIEW=1`: chưa chạy.
8. Đọc màn hình (VoiceOver, TalkBack), tương phản: chưa kiểm.

## Lỗi và đề xuất cho phần ngoài phạm vi (không sửa)

- `web/lib/curriculum.ts` thiếu biến `lessons` (typecheck đỏ, `tests/curriculum.test.ts` đỏ) và `tests/fixtures.test.ts` đỏ (operationId `createAgentSession` lạ). Ngoài file của phiếu này.
- BE: `commitVersion` (sửa đề) vô hiệu `problem_results` nhưng không gọi `excludeProblemVersion` của module học tập, nên quan sát đã ghi ở phiên bản đề cũ vẫn nằm trong hồ sơ. Đề xuất gọi `excludeProblemVersion` khi tăng version.
- BE: `POST /api/learning/events` tin `outcome` và `supportBefore` do trình duyệt gửi (đã ghi trong comment route). Khi có agent Lạc, server nên tự chấm.
- BE: thiếu API xóa ảnh sớm và GET trạng thái trích xuất riêng (hiện phải gọi lại `complete`).
