# Kết quả sửa giao diện phụ huynh trên điện thoại (PH1–PH5)

Người làm: A (FE). Căn cứ: `docs/23-chia-task.md` mục "Cải thiện trải nghiệm phụ huynh trên điện thoại" và bảng kiểm. Chỉ dùng dữ liệu giả. Chưa commit, chưa chạy `scripts/harness.py`.

## Đã làm

**PH1 · Khung chung**
- Đầu trang: avatar Lạc, "Chào ba mẹ!", nhãn "Khu ba mẹ", tên con, nút "Đăng xuất" (từ 380 px trở xuống chỉ còn biểu tượng nhưng vẫn có tên cho trình đọc màn hình). Nhiều hồ sơ có hàng "Đang xem" với ô chọn con riêng.
- Thanh dưới bốn mục có biểu tượng và chữ: Hôm nay, Tiến bộ, Giao việc, Gia đình. Mục đang chọn có nền, chữ đậm và thanh chỉ báo, không chỉ dựa vào màu. "Tài khoản của con" và "Giao máy" nằm trong Gia đình; Hôm nay có lối tắt "Giao máy". Mọi đường dẫn cũ giữ nguyên.
- Thanh dưới chuyển từ `fixed` sang `sticky` nằm trong luồng nên không che nội dung ở mọi cỡ chữ. Từ 900 px là thanh bên.
- Bảng màu riêng cho `.parent` và `.parent-theme` (nền #FAFAF7, chữ #20343B, nút chính #147D73, mint, tím nhạt, cam nhạt; đỏ chỉ cho lỗi và xóa). Khai báo bằng biến CSS trong `web/app/globals.css`, nên phía của bé không đổi.
- Trong khi tải lại do đổi con, khung (đầu trang, thanh dưới) được giữ; trước đó cả khung bị thay bằng màn "Đang mở khu ba mẹ…". Gốc của việc này là điều kiện `!ready` trong `layout.tsx`. Chỉ đổi cách hiển thị, kiểm soát truy cập vẫn theo `auth.status === "parent"`.
- Nút quay lại từ chi tiết việc về đúng ngày và bộ lọc: địa chỉ Hôm nay giữ `?ngay=` và `?loc=`, chi tiết nhận `?ve=` đã kiểm hợp lệ (chỉ nhận đường dẫn trong `/phu-huynh`, chặn `//`, `..`, `\`).

**PH2 · Hôm nay** (`web/app/phu-huynh/page.tsx`, logic đếm ở `web/lib/overview.ts`)
- Thứ tự: ngày và lối tắt, "Cần ba mẹ giúp / Chờ ba mẹ xác nhận" (một yêu cầu ưu tiên + "Còn N yêu cầu khác"), ba ô số lớn có lọc, "Lạc kể ba mẹ nghe" có nguồn, danh sách việc tối đa 3 + "Xem tất cả", Luyện tập và Nhật ký gia đình thu gọn.
- Đếm mỗi việc một lần, theo ngày dự kiến và trạng thái hiện tại; bản nháp và việc hủy không đếm; mở lại rời "Đã xác nhận"; yêu cầu giúp từ ngày khác hiện kèm ngày, không cộng vào số của ngày đang xem.
- Chưa có việc nào: thẻ mời "Thử giao cho An việc chuẩn bị cặp tối nay" + "Chọn việc mẫu", không có ba ô số 0. Chỉ có việc ba mẹ giao: "Ba mẹ đã giao 3 việc. Chưa có cập nhật nào từ An." Bản tin của Lạc chỉ dựng từ sự kiện của con.
- Đang tải: khung chờ (skeleton). Lỗi: "Chưa tải được hoạt động" + "Thử lại", không thay bằng số 0. Đổi con hay ngày: xóa ngay dữ liệu cũ, bỏ phản hồi muộn (dùng lại `Latest`).

**PH3 · Giao việc và chi tiết việc**
- Giao việc: hai mẫu có hình ("Chuẩn bị cặp" điền sẵn từ checklist, "Học bài"), việc gần đây của đúng trẻ (sao chép tiêu đề và bước, đặt lại ngày), chọn nhanh Hôm nay / Ngày mai / Ngày khác (ô ngày vẫn hiện, giữ nhãn "Ngày dự kiến"), bước thu gọn, xem trước "An sẽ thấy", nút chính "Giao cho An" và "Lưu nháp" nằm trong thanh dính ngay trên thanh dưới nên luôn thấy trong màn hình đầu. Chặn bấm lặp (khóa trong `ref` + `busy`), giữ nội dung khi lỗi, khóa idempotency chỉ đổi khi nội dung đổi; hiện "Đã giao cho An" chỉ sau khi máy chủ chấp nhận.
- Chi tiết việc: thẻ trạng thái, người báo/xác nhận, giờ (khi nguồn có), bước cần giúp nằm trước lịch sử; "Xác nhận đã xong" và "Nhờ con kiểm tra lại"; ba câu động viên mẫu bấm là điền vào ô nhắn, sửa được rồi "Gửi lời nhắn". Gửi lời nhắn, xem hướng dẫn, kết thúc phiên không gọi hành động xác nhận (có kiểm trên máy chủ thật).

**PH4 · Tiến bộ** (`web/app/phu-huynh/tien-bo/page.tsx`, `_components/ProgressSummary.tsx`)
- Năm trạng thái: tắt lưu tiến bộ (Lạc + "Quản lý quyền" mở `/phu-huynh/ho-so#quyen-rieng-tu`, không tự bật), chưa có quan sát (không biểu đồ, không điểm 0), ít quan sát (từng lần, chưa kết luận), đủ bằng chứng (biểu đồ cột 7/30 ngày, đơn vị "lần", từng bước "Tự làm đúng ngay 3 trong 5 lần quan sát", lối xem từng lần và báo sai), thu hồi quyền hoặc đổi con (bỏ ngay số liệu, bỏ phản hồi muộn nhờ `key` theo trẻ).
- Biểu đồ chỉ đếm số quan sát đã tính theo ngày từ hồ sơ thật của API; không điểm tổng, không xếp hạng; có tóm tắt bằng chữ và `role="img"` với nhãn đọc được.
- `ProfileView` (dùng chung với bé) chỉ thêm ba props tùy chọn (`summary`, `emptyState`, `offState`); mặc định phía bé không đổi.

**PH5 · Gia đình, giao máy**
- `/phu-huynh/ho-so` nhóm theo "Hồ sơ của con / Thiết bị và tài khoản / Quyền riêng tư của An / Quản lý và xóa dữ liệu", có hàng liên kết nhảy tới từng nhóm. Mỗi quyền có trạng thái, "Khi bật", "Khi tắt". Nút xóa dùng màu đỏ.
- `/phu-huynh/giao-may`: hai thẻ có minh họa ngay màn đầu ("Dùng chung máy", "Con có máy riêng"). Dùng chung mở phần quyền + "Giao máy cho An" (không có form tạo tài khoản); máy riêng mở hướng dẫn `/vao` + `ChildAccountPanel`. `?cach=chung|rieng` chọn sẵn nhánh. Lỗi khi giao máy thì vẫn là vai ba mẹ và thử lại được; chỉ chuyển sang màn của con sau khi máy chủ xác nhận.
- Giữ nguyên: quyền do máy chủ, tab-identity và cờ PIN, ChildGate, DeletionPanel, idempotency, stale guard.

## Đã kiểm gì thật
- `npm test`: 302/302 đạt (có file mới `web/tests/overview.test.ts`: đếm, mở lại, ngày khác, lọc, địa chỉ quay lại, biểu đồ theo ngày). `npm run typecheck` sạch. `npm run build` thành công.
- Toàn bộ e2e Python đạt khi chạy trên Chrome hệ thống: a11y_keyboard, child-account, child_ux (của người khác), review_fe, round2–round10, wiring. Lần chạy chung đầu tiên `parent_ux` bị `ERR_CONNECTION_REFUSED` giữa chừng (nhiều khả năng một lần `next build` khác chạy song song làm hỏng `.next` của máy chủ thử; chưa xác minh); chạy lại riêng đạt.
- `web/e2e/parent_ux.e2e.py` mới: 136/136 đạt, chạy trên 360×780, 390×844, 1280×800. Gồm: không tràn ngang, thanh dưới không che nội dung, vùng chạm >= 44 px, tương phản chữ >= 4,5:1 (tính từ màu thật trên trang), nút chính trong màn hình đầu, chữ phóng to 200%, tên dài ở 360 px, bàn phím (Tab tới thanh dưới, khung focus rõ, vị trí đang chọn), và các ca của bảng kiểm: mở lần đầu rồi giao ba việc; một việc cần giúp và một việc tự báo; lời nhắn, xác nhận, mở lại, tải lại, khớp máy chủ; đổi con khi yêu cầu còn treo (giữ yêu cầu rồi nhả lệch thứ tự) và lỗi có "Thử lại"; máy chung/máy riêng, giao máy rồi mở thẳng URL, back/forward, tải lại đều bị khóa cho tới khi nhập lại PIN.
- Đã tự xem ảnh chụp và sửa các chỗ lệch: nhãn "Đang xem" bị rớt dòng và đè nút đăng xuất, khoảng trống ở lưới desktop, bản tin Lạc lấy sự kiện của việc đã xác nhận, thanh dưới che nội dung khi phóng to chữ, thẻ mô tả Giao máy trùng tên với nút "Giao máy cho An".
- Ảnh (dữ liệu giả) ở `docs/reports/ux-ba-me/` (42 ảnh): `*-dau.png` là màn hình đầu như người dùng thấy, các ảnh còn lại là toàn trang với thanh dưới đặt ở cuối.

## Sửa e2e cũ (không làm yếu kiểm tra)
- `round2`: link "Tổng quan" đổi thành "Hôm nay" (tên mục mới).
- `a11y_keyboard`, `review_fe`, `round8`: mở `/phu-huynh/giao-may?cach=chung` vì nút "Giao máy cho X" nay nằm sau lựa chọn "Dùng chung máy". Nội dung kiểm giữ nguyên.
- `child-account`: thêm kiểm hai lựa chọn hiện ngay, bấm "Con có máy riêng" rồi mới kiểm nút tạo tài khoản; bấm "Dùng chung máy" rồi kiểm "Giao máy cho Ann"; ca đăng xuất máy bé mở `?cach=rieng`.
- `review_fe` đo "chữ chính >= 16px" bắt được chữ "Đang xem" 15 px lúc đầu; đã sửa giao diện (16 px), không sửa ngưỡng.

## Chưa làm / hạn chế
- Mục tiêu quan sát B01e (cho phụ huynh xem 5 giây, đo thời gian thao tác, đếm số người thử) **chưa đo với người thật**. Số "giao một mẫu dưới 10 giây" chỉ là thao tác tự động (khoảng 0,1 giây), không phản ánh người dùng.
- Hai trạng thái Tiến bộ "ít quan sát" và "đủ bằng chứng" kiểm bằng phản hồi API giả (`page.route`); chưa có đường tạo bằng chứng thật qua API trong e2e. Khung 7/30 ngày chỉ đếm số quan sát theo `local_day`; nguồn chưa có chuỗi điểm theo ngày nên không có biểu đồ nào khác.
- Việc đổi ngày lọc trên danh sách việc đang tải trong máy (cửa sổ 14 ngày trước đến 45 ngày sau); bản tin Lạc và Nhật ký lấy theo ngày xảy ra sự kiện của `/api/summary`, không phải ngày dự kiến của việc, nên hai ngày này có thể lệch nhau. Chưa nói rõ lệch này trên giao diện.
- Chế độ demo: giữ luồng cũ, thêm biểu đồ từ dữ liệu giả có nhãn "Dữ liệu giả, minh họa", nhưng không có "Giao máy" và không kiểm e2e riêng.
- Tương phản đo bằng màu tính được trên trang trong Chrome; chưa dùng công cụ ngoài hay kiểm bằng trình đọc màn hình thật. Chỉ chạy Chrome (Chromium) trên Windows, không thử thiết bị thật hay Safari/Firefox.
- Màn `bat-dau` (tạo hồ sơ), `dang-nhap` chỉ hưởng bảng màu mới, bố cục giữ nguyên. Thẻ ngày/bước của `ChildAccountPanel` và `HandOver` chưa thiết kế lại.
- "Hôm nay" có hai liên kết "Giao việc" (nút trên trang và thanh dưới), chủ ý để lối đi nhanh; nếu muốn tối đa một nút chính mỗi thẻ thì cần B quyết định.
- Đã chạy `next build` trong checkout chung, có thể làm một máy chủ dev/start khác đang dùng `.next` bị lỗi tạm thời; không tắt cổng 3000.
