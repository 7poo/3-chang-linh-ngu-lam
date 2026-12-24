# Biên bản B01f: Kiểm kê web B01 và bản Toán cũ

Ngày chạy: 2026-12-22. Dữ liệu: toàn bộ là dữ liệu giả có sẵn trong repo. Không sửa mã nguồn, không dùng harness start/complete.

## 1. Lệnh đã chạy và kết quả thật

| Lệnh | Thư mục | Kết quả |
|---|---|---|
| `npm test` | `web/` | Đạt. 4 test, 4 pass, 0 fail (`tests/logic.test.ts`), chạy lại sau khi sửa B01i/B01j. |
| `npm run typecheck` | `web/` | Đạt. `tsc --noEmit` không báo lỗi. |
| `npm run build` | `web/` | Đạt. Next.js 16.5.3, biên dịch và TypeScript xong, 13/13 trang. Tuyến: `/`, `/chuan-bi-cap`, `/gioi-thieu`, `/hoi-bai`, `/tien-bo`, `/viec-hom-nay`, `/phu-huynh`, `/phu-huynh/dang-nhap`, `/phu-huynh/giao-viec`, `/phu-huynh/ho-so`, `/phu-huynh/tien-bo` (tĩnh); `/phu-huynh/viec/[id]`, `/viec-hom-nay/[id]` (động). |
| `node --test tests/math.test.js` | gốc repo | Đạt. 4 test, 4 pass, 0 fail. |

Tái hiện: chạy đúng ba lệnh trên. Lưu ý trong lúc chạy, `git status` cho thấy một số tệp trong `web/app/(child)/viec-hom-nay/`, `web/app/phu-huynh/viec/[id]/`, `web/lib/tasks.ts` và `web/tests/logic.test.ts` đang ở trạng thái đã sửa (không phải do phiếu này). Kết quả test và build ở trên ứng với cây làm việc tại thời điểm chạy, có thể thay đổi nếu các tệp đó còn đổi.

## 2. So sánh bằng trình duyệt ở 360 px

Đã chạy trình duyệt thật: Playwright (Python) với Chromium 1234 cài sẵn, khung nhìn 360x740, `next start` ở cổng 3457 (đã dừng sau khi xong). Ảnh chụp lưu ở thư mục tạm của phiên, không đưa vào repo.

Chiều rộng cuộn ngang (`scrollWidth` so với `innerWidth`) đều bằng 360, tức không tràn ngang ở các màn sau:

| Màn | scrollWidth / innerWidth |
|---|---|
| prototype `index.html` (trang chủ, Ảnh B) | 360 / 360 |
| web `/hoi-bai` (nhập đề, xem đề mẫu, mờ, xác nhận đề B) | 360 / 360 |
| web `/viec-hom-nay` | 360 / 360 |
| web `/phu-huynh` (đăng nhập và tổng quan sau đăng nhập) | 360 / 360 |
| web `/phu-huynh/giao-viec`, `/phu-huynh/tien-bo`, `/phu-huynh/ho-so`, `/viec-hom-nay/t-cap` | 360 / 360 |

Lỗi console và lỗi trang (`pageerror`) trong các lượt trên: không có.

Đối chiếu nội dung:

- Ảnh B (prototype): đọc đề "An có 42 nhãn vở, tặng bạn 16 nhãn vở...", nút "Đúng rồi, bắt đầu". Web `/hoi-bai`: "Xem đề mẫu", chọn đề B, màn xác nhận có đề sửa được và nút "Đúng đề rồi, bắt đầu". Khớp luồng; web có thêm "Chụp lại", "Con cần người lớn", "Dừng".
- Ảnh E (prototype): nút "Ảnh E · Có 3 hộp, mỗi hộp ..." dẫn tới thông báo "Chưa đọc rõ số đồ vật mỗi hộp... chưa được ghi vào hồ sơ". Web không có đề tên E. Trường hợp tương đương là mẫu "ảnh mờ, không đọc rõ số", hiện "Mình chưa đọc rõ các số trong ảnh, nên mình không đoán" với "Chụp lại" và "Gõ đề". Khớp ý (không đoán, không ghi hồ sơ) nhưng khác tên và chữ.
- Prototype có 4 đề ảnh A-D (`photos`) cộng nút E cố định; web dùng 4 đề A-D trong `web/lib/math.ts` (cổng từ prototype) cộng mẫu mờ.
- `/viec-hom-nay`: không có trong prototype, nên không có ảnh để so. Web hiển thị 2 việc giả ("Chuẩn bị cặp cho ngày mai" 0/5 bước, "Ôn 2 bài toán lời văn" 1/2 bước), có chip trạng thái, thanh tiến độ, nút "Hỏi bài" và "Checklist mẫu".
- `/phu-huynh`: không có trong prototype. Màn đăng nhập mô phỏng (mã thử 1234), sau đó tổng quan, thanh điều hướng 4 mục (Tổng quan, Giao việc, Tiến bộ, Hồ sơ và dữ liệu).

## 3. Phần đang giả lập

- Đăng nhập phụ huynh: mã cố định 1234 phía client, không có xác thực hay kiểm quyền phía máy chủ. Chuyển vai trẻ/phụ huynh chỉ là mô phỏng.
- Dữ liệu: `web/lib/store.tsx` lưu trong `sessionStorage` của tab, đóng tab là mất; có seed giả (nickname "An", 2 việc, 2 quan sát).
- OCR/đọc ảnh: không đọc chữ trong ảnh; "Xem đề mẫu" và so khớp đề với danh sách đã soạn (`matchItem`). Ảnh chọn chỉ xem trước trên máy, không gửi đi.
- Gợi ý bốn mức: soạn sẵn trong `web/app/(child)/hoi-bai/flow.ts`, không gọi mô hình.
- Ngân hàng bài và ca ảnh A-D: dữ liệu giả cổng từ `prototype/math.js`.
- Trạng thái việc, tóm tắt, tiến bộ: logic client trong `web/lib/tasks.ts` và store, chưa có API hay CSDL.

## 4. Chưa kiểm

- Đã chạy `npm run typecheck`: đạt (xem mục 1). Build cũng chạy lại sau sửa và đạt, 13/13 trang.
- Chưa đối chiếu điểm ảnh (so sánh trực quan chi tiết) giữa prototype và web; chỉ đọc nội dung chữ, luồng và đo chiều rộng. Đã chụp ảnh nhưng chưa đánh giá bố cục từng pixel.
- Chỉ đo 360 px; chưa đo 320, 390, 720 hay máy tính.
- Chưa chạy hết luồng làm bài trong `/hoi-bai` (gợi ý, kiểm tra hiểu, hoàn thành), checklist `/chuan-bi-cap`, và các thao tác giao việc, báo xong, xác nhận, mở lại.
- Chưa kiểm bàn phím, trình đọc màn hình, tương phản, chạm tối thiểu 44 px (chỉ đọc CSS: nút icon 44 px).
- Chưa kiểm trình duyệt khác ngoài Chromium, thiết bị thật, hay `next dev`.
- Chưa kiểm tính cạnh tranh giữa nhiều tab, và chưa kiểm hành vi khi `sessionStorage` bị chặn.
- Chưa có kiểm thử tự động cho giao diện; test hiện có chỉ phủ logic thuần.

## 5. Lỗi và việc cho B01i/B01j

- Không phát hiện lỗi chạy, lỗi console hay tràn ngang ở 360 px trong phạm vi đã đo.
- Khác biệt cần B xác nhận: tên "Ảnh E" ở prototype không có trong web (tương ứng là mẫu ảnh mờ).
- Không xây lại phần đã chạy: `/hoi-bai`, `/viec-hom-nay`, khu phụ huynh và các test logic đều đã có và chạy được ở mức mô phỏng.

## 6. Thay đổi B01i/B01j sau review (đã chạy lại test, typecheck, build; chưa kiểm bằng trình duyệt hay trình đọc màn hình)

- `StepGuide.tsx`: bỏ cờ `first` (không tin cậy dưới StrictMode); `StepCard` chỉ focus tên bước khi prop `focusOnMount` là true. Bỏ `role="status"` sr-only trùng với h2 được focus.
- `viec-hom-nay/[id]/page.tsx`: state `guideFocus` chỉ do thao tác người dùng đặt (Xong bước, Làm tiếp), tắt khi Tạm dừng hoặc Bỏ đánh dấu. Khi xong bước cuối, StepCard bị gỡ thì focus chuyển tới tiêu đề "Con xem lại danh sách nhé" (`tabIndex=-1`). Nút "Làm tiếp" chỉ `autoFocus` khi vừa bấm Tạm dừng, không khi tải trang.
- `phu-huynh/viec/[id]/page.tsx`: khi việc ở trạng thái con báo xong, mặc định chọn "Không chọn bước cụ thể" thay vì bước 1.
