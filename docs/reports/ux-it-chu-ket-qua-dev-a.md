# Kết quả Đợt 2 · Dev A (ít chữ, trực quan: phía ba mẹ)

Phạm vi: PH – Hôm nay, PH – Gia đình (kèm màn Dữ liệu), PH – Giao máy (kèm Dùng chung và Máy riêng), tài khoản bé, đăng nhập ba mẹ, `/vao`. Không sửa `giao-viec`, `viec/[id]`, `tien-bo`, `(child)`, `globals.css`.
Ảnh chụp 390×844, 360×780, 1280×800: `docs/reports/ux-it-chu-sau/` (dữ liệu giả, sinh bởi `web/e2e/ux_it_chu_a.e2e.py`).

## Số từ và chiều cao (dữ liệu demo 5 việc, đếm cả thanh điều hướng, bỏ sr-only/aria-label)

| Màn | Từ trước (đặc tả A) | Từ sau | Ngưỡng F3 | Cao trước | Cao sau (390) | Ngưỡng |
|---|---:|---:|---:|---:|---:|---:|
| PH – Hôm nay | ≈210 | 60 | 65 | 1.656 | 978 | 1.000 |
| PH – Gia đình | ≈330 | 38 | 45 | 2.113 | 844 | 900 |
| PH – Giao máy (màn chọn) | ≈105 | 26 | 32 | 844 | 844 | 844 |
| Đăng nhập ba mẹ | (không đo trước) | 23 | – | – | – | – |
| Vào Lạc `/vao` | (không đo trước) | 17 | – | – | – | – |

Đã đo thêm: ba ô số và nút ưu tiên trong 480 px đầu, thẻ ưu tiên ≤152 px, mỗi màn đúng một nút chính (Hôm nay), chạm ô lọc ra đúng số việc, chữ 200% không tràn ngang.

## Đã làm
- **Đầu trang** (layout): một hàng 56 px: avatar có khiên, biệt danh (chọn con bằng select ngay tên), Giao máy, menu ⋯ (Đăng xuất; demo: nhắc dữ liệu giả). Bỏ "Chào ba mẹ!", bỏ đoạn trong thanh bên. Màn khóa PIN rút còn 1 câu, giữ nguyên tiêu đề và đường vào PIN.
- **Hôm nay**: ngày ‹ › ; ba `BigNumberTile` lọc (Cần giúp / Con báo / Xác nhận) + dòng "Còn lại N" (đủ 1+1+1+2=5); thẻ ưu tiên 1 nút ("Giúp con" hoặc "Xem việc"); danh sách `ListGroup` + `TaskVisualRow` (3 hàng, "+N", chip chỉ icon, StepDots); nhóm "Ngày khác" cho yêu cầu của ngày khác; "Luyện tập" = `summary.practice.sessions` (máy chủ), ẩn khi thiếu nguồn; chưa tải = khung chờ, không phải 0; dòng Lạc 40 px + hoạt động gần nhất, chạm mở tờ "Hoạt động" (nhật ký có nguồn, chip "Con tự báo" khác "Ba mẹ xác nhận", lối "Mở việc"). Bỏ thẻ "Lạc kể ba mẹ nghe", các câu giải thích, nút Giao việc lặp.
- **Gia đình**: avatar + tuổi + "Thêm bé"; nhóm Thiết bị (Giao máy, Tài khoản con); ba `IconToggle` quyền (nghĩa đồng ý và hệ quả khi tắt nằm sau ⓘ); hàng Dữ liệu, Đăng xuất. Xóa dữ liệu sang màn riêng `/phu-huynh/ho-so/du-lieu`: hàng biểu tượng, nút đỏ chỉ trong khung xác nhận có tên bé và phạm vi; xóa toàn bộ vẫn 2 bước (gõ đúng biệt danh), idempotency key, thử lại, theo dõi từng bước.
- **Giao máy**: hai thẻ radio có hình (`shared-device.svg`, `private-device.svg`, mới thêm), nút "Tiếp tục" khóa tới khi chọn rồi thành "Giao máy"/"Tài khoản"; đường dẫn cũ `?cach=` vào thẳng bước sau. Dùng chung: các quyền dạng pill, 4 nút thời gian, 1 nút (aria-label vẫn "Giao máy cho {tên}"). Máy riêng: địa chỉ `/vao` (ⓘ), trạng thái bằng chip, 4 thao tác icon (Đặt lại PIN, Khóa/Mở khóa, Đăng xuất máy, Xóa) đều có xác nhận nêu tên bé; PIN hiện một lần trong hộp riêng.
- **Đăng nhập** ba mẹ và bé: Lạc, trường có icon, nút chính 1; tab đổi thành nút phân đoạn.
- Phần dùng `ConsentChoices` ở `bat-dau` giữ nguyên (đồng ý ban đầu cần đủ nội dung).

## Bất biến giữ nguyên
Quyền do máy chủ quyết định (bật/tắt gọi `setConsent`/PATCH, công tắc khóa khi đang lưu); cờ PIN/tab-identity và các màn khóa; ChildGate; xóa nhiều bước + idempotency + thử lại; stale guard (`Latest`) ở summary và tài khoản bé; bé tự báo ≠ xác nhận (chip và tờ hoạt động tách riêng; xác nhận chỉ ở trang chi tiết việc).

## E2E (đã chạy tuần tự sau `npm run build`, Chrome hệ thống)
Đạt: `parent_ux` (cập nhật nhiều ca theo thiết kế mới), `ux_it_chu_a` (mới, 24 ca ngân sách chữ/chiều cao/một nút chính/ảnh), `review_fe`, `a11y_keyboard`, `wiring`, `round2`, `round4`, `round5`, `round6`, `round7`, `round8`, `round9`, `round10`, `round16`, `child-account`, `child_ux` (Dev B, không sửa, chạy để kiểm không hỏng). `npm test` 367/367, `npm run typecheck` sạch, `npm run build` đạt.

Sửa selector (giữ ý kiểm, không hạ): hàng việc là nút thay vì liên kết; ô tóm tắt đổi nhãn "Chờ ba mẹ→Con báo", "Đã xác nhận→Xác nhận"; đăng xuất qua menu; quyền là công tắc (`role=switch`) thay hộp tick; xóa dữ liệu ở `/ho-so/du-lieu`; giao máy là radio + nút; chọn thời gian là nút (không còn `<select>`); chip "Đang đăng nhập"→"Đang vào"; M-07 xem việc +30 ngày bằng `?ngay=` (Hôm nay chỉ liệt kê việc của ngày đang xem). Ba chỗ thêm chữ để giữ nghĩa kiểm cũ: "Phiên đang mở của con kết thúc ngay", "Yêu cầu xóa chưa xong", "Phiên trên máy này vừa thay đổi".

## Chưa làm / lưu ý trung thực
- Chưa dùng `groupTasks` cho màn Hôm nay: nhóm của nó theo ngày thực tế (dành cho Việc của bé). Hôm nay gom theo ngày đang xem + "Ngày khác" bằng `listFor`/`carriedOver`, xếp ưu tiên Cần giúp > Con báo > Còn lại > Xác nhận.
- `MascotSpeech` chỉ dùng ở lời mời giao việc đầu tiên; hoạt động gần nhất dùng Lạc 40 px + nút (không lồng thành phần trong nút).
- Chi tiết "Luyện tập" cục bộ theo phiên (danh sách phiên, mức hỗ trợ) bị bỏ khỏi Hôm nay theo đặc tả.
- Hôm nay chỉ có mũi tên ngày ±1; xem việc xa phải bấm nhiều lần (như trước).
- Ảnh giao máy/tài khoản chỉ chụp chế độ API; chế độ demo chưa chụp. Ngân sách chữ chỉ đo với dữ liệu 5 việc; danh sách dài hơn vẫn ≤3 hàng nhờ "+N".
- `giao-viec`, `viec/[id]`, `tien-bo` chưa chạm; một số ca của `parent_ux` kiểm các màn đó và vẫn đạt ở thời điểm chạy.
- Hạn chế đo: một lần chạy; không kiểm bằng trình đọc màn hình thật.
