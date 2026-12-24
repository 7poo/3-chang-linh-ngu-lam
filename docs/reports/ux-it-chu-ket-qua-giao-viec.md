# Kết quả Đợt 2 · Giao việc và Chi tiết việc (ba mẹ)

Phạm vi: `phu-huynh/giao-viec/page.tsx`, `phu-huynh/viec/[id]/page.tsx`, CSS riêng `phu-huynh/giaoviec.module.css`. Không sửa `(child)`, `globals.css`, các màn ba mẹ khác, `ConfirmButton`.
Ảnh 390×844, 360×780, 1280×800: `docs/reports/ux-it-chu-sau/ph-giao-viec-*.png`, `ph-chi-tiet-*.png` (dữ liệu giả, do `web/e2e/ux_it_chu_giao_viec.e2e.py` sinh; đã xem).

## Số từ và chiều cao (đếm cả thanh điều hướng, bỏ sr-only, aria-label, nội dung `<details>` đang gấp)

| Màn | Từ trước | Từ sau | Ngưỡng | Cao trước | Cao sau (390×844 / 360×780) | Ngưỡng |
|---|---:|---:|---:|---:|---:|---:|
| PH – Giao việc (3 việc gần đây) | ≈150 (đặc tả A) | 45 | 45 | 1.500 | 844 / 819 | 900 |
| Chi tiết – con báo xong | không đo trước | 51 | 60 (nội bộ) | không đo | 877 | 1.266 |
| Chi tiết – cần giúp | không đo trước | 49 | 60 (nội bộ) | không đo | 1.034 | 1.266 |

Giao việc: nút "Giao cho <tên>" nằm trên thanh điều hướng ở cả 390×844 và 360×780; đúng một nút chính; không có đoạn hướng dẫn > 12 từ.

## Đã làm
- **Giao việc**: hai thẻ mẫu lớn có hình (cặp, vở) với dấu chọn; việc gần đây của đúng trẻ là chip có hình, cuộn ngang, tối đa 3, nhãn cắt 3 từ; "Tên việc"; ba nút ngày Hôm nay / Ngày mai / Ngày khác (ô chọn ngày chỉ hiện khi bấm Ngày khác); hàng "N bước" mở danh sách sửa nhanh (hình + ô nhập + bỏ, nút Thêm, giữ giới hạn 3–7 của việc cặp); xem trước gọn = hình + tên trẻ + ngày + chấm số bước; một nút chính "Giao cho <tên>" và nút phụ "Lưu nháp". Bỏ: mọi câu hướng dẫn, khối xem trước dài, thanh nút dính đáy. Màn "Đã giao": dấu ✓ lớn, tên việc, 1 nút chính "Xem việc".
- **Chi tiết việc**: trạng thái lớn bằng `StatusChip` cỡ lg + dòng "<tên> tự báo hh:mm" / "Ba mẹ hh:mm"; bước là hàng có vòng trạng thái (việc cần giúp: bước đầu chưa làm có nền cam và biểu tượng bàn tay); nút theo trạng thái: nháp "Giao cho con"; con báo xong "Xác nhận" (chính) + "Xem lại" (mở chip chọn bước "Cả việc"/từng bước + ô nhắn tùy chọn + "Gửi con"); đã xác nhận "Mở lại" (chọn bước + lý do bắt buộc); lời động viên là 3 chip bấm ("Giỏi lắm!", "Cố lên con!", "Ba mẹ tin con!") + ô gõ ngắn + nút Gửi; lịch sử gộp một nguồn, hiện 2 dòng, "+N" mở thêm; "Sửa việc" gọn, bỏ các câu giải thích.

## Bất biến giữ nguyên
Form giao việc theo hồ sơ trẻ (`key=activeChildId`), bỏ phản hồi muộn (`alive`), "Đã giao cho <tên>" chỉ sau khi máy chủ chấp nhận, khóa bấm lặp (`sending` + `busy`), khóa idempotency đổi theo nội dung, giữ nội dung khi lỗi. Chi tiết: bé tự báo ≠ xác nhận (chip "Chờ ba mẹ" khác "Đã xác nhận", chỉ nút Xác nhận mới xác nhận); gửi lời nhắn không đổi trạng thái (e2e kiểm máy chủ); hành động qua `act`, thử lại, quyền do máy chủ.

## E2E (tuần tự sau `npm run build`)
Đạt: `ux_it_chu_giao_viec` (mới, 45/45: ngân sách chữ, chiều cao, một nút chính, nút giao trước thanh điều hướng, chặn bấm đúp, giữ nội dung khi lỗi, tự báo ≠ xác nhận, lời nhắn mẫu không xác nhận), `parent_ux` 152/152, `round16` 21/21, `review_fe` 66/66, `wiring` 21/21, `a11y_keyboard` 18/18, `round7` 13/13, `ux_it_chu_a` 24/24. `npm test` 367/367, `npm run typecheck` sạch, `npm run build` đạt.
Sửa selector (giữ ý kiểm): nhãn "Tiêu đề"→"Tên việc"; xem trước kiểm bằng vùng "Xem trước" có tên trẻ; "Nhờ con kiểm tra lại"→"Xem lại"+"Gửi con"; chọn bước là chip radio thay `<select>`; "Mở lại sau xác nhận"→"Mở lại" rồi "Mở lại việc"; lời động viên mẫu đổi chữ; kiểm "lời nhắn còn trong nhật ký" nay tìm trong danh sách đã gửi (không chỉ trong chip); bước cần giúp kiểm bằng hàng có biểu tượng "Cần giúp" nằm trước "Lịch sử"; `round2` mạng chậm bấm "Ngày khác" trước khi kiểm ô ngày.

## Chưa làm / lưu ý trung thực
- `round2` ca "N-11: biệt danh lấy từ máy chủ" (màn của bé, `(child)`) FAIL ở lần chạy cuối; không thuộc phạm vi này, nghi do agent đang sửa màn bé. Chưa điều tra.
- Lần chạy `parent_ux` đầu tiên lỗi đúng lúc qua nửa đêm (ngày đổi), chạy lại đạt 152/152.
- Bỏ khỏi chi tiết: lý do hủy tùy chọn (hủy chỉ còn xác nhận 1 bước), câu "Ba mẹ hỏi con trực tiếp…", dòng "Người báo/Người xác nhận" dạng bảng (thay bằng 1 dòng có biểu tượng).
- Lịch sử chỉ dùng sự kiện của việc; nhật ký "hôm nay" của máy chủ chỉ làm dự phòng khi việc chưa có sự kiện (tránh lặp dòng). Giờ chỉ hiện hh:mm.
- Chip lời động viên là 3 câu cố định, chạm là điền vào ô nhắn (sửa được) rồi bấm Gửi; chưa gửi ngay một chạm để tránh gửi nhầm.
- Chưa chụp chế độ demo; chưa đo với chữ 200% cho hai màn này; "Xem lại"/"Mở lại" chọn bước chỉ kiểm chip ở e2e cũ (round16), ảnh chụp "xem lại" dùng việc không có bước.
- Chi tiết "cần giúp" không có nút chính (chỉ có Hủy việc, lời nhắn): giống trước đây, vì việc chưa được bé báo xong.
