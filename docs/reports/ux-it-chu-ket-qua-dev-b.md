# Kết quả đợt 2 · Dev B: Bé – Nhà, Việc hôm nay, Soạn cặp

Phạm vi: `docs/reports/ux-it-chu-dac-ta.md` mục A, B (màn 6, 8, 10), C, E, G. Chỉ làm phần hiển thị; không đụng Hỏi bài, Của tớ, khu ba mẹ, `globals.css`.

## Đã làm

- **Nhà** (`app/(child)/page.tsx`, `nha.module.css`): tiêu đề + Trả máy; Lạc 136 px (chỉ có lời thoại 1 câu khi chưa có việc); thẻ việc ưu tiên là khối nền đặc duy nhất (hình đồ vật, `StepDots`, chip chỉ-icon cho tạm nghỉ/cần giúp, ngày dd/MM cho việc cũ, nút "Làm tiếp"/"Mở việc"); hàng "Việc hôm nay" + số; `Chụp bài` (nút nhẹ khi có việc, thành nút chính khi không có việc) + `Chọn ảnh` + `Gõ đề`; hai ô `Đề mẫu`/`Ôn Toán` và `Soạn cặp`; chân trang `Lạc là AI` / `Cần giúp`. Dùng `homeSummary`. Tắt ảnh: `Gõ đề` thành nút chính. Chạm thẻ chỉ mở việc (đã kiểm: trạng thái và version không đổi).
- **Việc hôm nay** (`viec-hom-nay/page.tsx`, `groups.ts`, `viec.module.css`): Lạc nhỏ + `StepDots` + khiên `n/N` (chỉ ba mẹ xác nhận mới tính); thẻ ưu tiên 1 + `ProgressBar` + nút lớn; tối đa 3 việc hôm nay, thêm "+N"; bốn nhóm gấp bằng `ListGroup` (`Việc trước`, `Con đã báo`, `Ba mẹ duyệt`, `Sắp tới`), mỗi việc đúng một nhóm (hàm `groupOf`, có test), mở nhóm hiện 5 hàng + "+N", mọi hàng cũ có ngày dd/MM, cùng tên cùng ngày thêm giờ tạo (nếu có) hoặc `#n`. Chip riêng: đồng hồ tím (con báo) khác khiên xanh (ba mẹ xác nhận).
- **Chi tiết việc** (`[id]/page.tsx`, `StepGuide.tsx`): chip trạng thái thị giác, nút xin giúp bằng hình bàn tay, `StepDots` + hình đồ vật 96 px cho bước, bước/gợi ý bằng bóng đèn, phong bì cho lời nhắn, tem khi ba mẹ xác nhận; bỏ các đoạn hướng dẫn dài. Logic hành động, stale guard, quyền giữ nguyên.
- **Soạn cặp** (`chuan-bi-cap/page.tsx`, `cap.module.css`): thẻ `Cặp hôm nay` (đúng hôm nay trước) + `Mở việc`; `Việc khác` gấp, luôn hiện ngày; `Tập thử` + chip vàng `Không báo ba mẹ` (xuyên suốt). Tập thử là lưới 5 ô đồ vật to, chạm để đánh dấu/bỏ đánh dấu, `StepDots`, gợi ý/cần giúp/dừng, xong cả 5 thì hiện tem sao + `Xong lượt tập`. Không tạo task, không báo ba mẹ.
- **Thành phần/hình**: `IllustratedAction` thêm `href` (liên kết thật); `TaskVisualRow` cho phép tên 2 dòng và đánh dấu `data-user-text`; thêm SVG `camera, photo, math-blocks, stamp, bulb, stop` (đã vào `ILLUSTRATIONS`).
- **Test**: `tests/child-task-groups.test.ts` (4 ca mới); `e2e/child_words.e2e.py` (mới: ngân sách chữ, chiều cao ≤ 1,5 viewport, 4 kích thước, một CTA, đúng một nhóm, việc tự báo ≠ xác nhận, chụp ảnh).

## Số từ giao diện (390×844, dữ liệu demo 36 việc, gồm thanh điều hướng)

| Màn | Trước (ước lượng theo đặc tả A) | Sau (đo thật) | Ngưỡng F3 | Chiều cao sau |
|---|---:|---:|---:|---:|
| Nhà | 75 | 30 (+9 từ biệt danh/tên việc) | 40 | ≤ 844 px |
| Việc hôm nay | 80+ (>5.000 px) | 29 (+17 từ tên việc) | 50 | ≤ 1.050 px (780 px) |
| Soạn cặp | 110 | 23 (landing), 32 (tập thử) | 35 | ≤ 844 px |

Cách đếm: tách khoảng trắng chữ nhìn thấy, gồm thanh điều hướng; bỏ `.sr-only`, aria-label, nội dung gấp, liên kết "Bỏ qua", dấu/biểu tượng đơn lẻ. Biệt danh và tên việc là nội dung người dùng (`data-user-text`) được tính riêng, ghi ở cột trong ngoặc. Cột "Trước" là số ước lượng của đặc tả, chưa đo lại bản cũ.

## Kiểm tra đã chạy (tuần tự, sau build cuối)

- `npm test` 367/367, `npm run typecheck` sạch, `npm run build` đạt.
- e2e đạt: `child_words` 52/52, `child_ux` 60/60, `review_fe` 66/66, `wiring` 21/21, `a11y_keyboard` 18/18, `round3` 9/9, `round4` 7/7, `round5` 16/16, `round6` 10/10, `round7` 13/13, `round16` 21/21. (Ba lần chạy riêng; bản build cuối chỉ chạy lại `child_words` sau chỉnh CSS 360 px.)
- Ảnh chụp 360×780, 390×844, 768×1024, 1280×800 trong `docs/reports/ux-it-chu-sau/` (Nhà, Việc, Soạn cặp; thêm nhóm mở, tập thử, xong lượt). Đã xem và sửa: chữ tiêu đề Nhà bị cắt ở 360 px, ô công cụ Soạn cặp xuống dòng, tên việc bị cắt một dòng.

## Sửa e2e (đổi theo thiết kế mới, giữ ý nghĩa kiểm)

`child_ux.e2e.py`: selector thẻ việc `.task-card` thành `[data-testid=home-task]`; nhãn `Không báo cho ba mẹ` thành `Không báo ba mẹ`; Ca 06 tập thử đổi từ bước tuần tự (`Xong bước này`/`Tạm dừng`/`Làm tiếp`) sang chạm 5 ô (kiểm 0 ô → chạm → bỏ → đủ 5 ô mới có `Xong lượt tập`; việc thật vẫn không đổi). Kiểm giảm chuyển động lấy phần tử `a[href="/hoi-bai?anh=chup"]` vì Nhà không còn `.btn`. Không xóa/hạ ca nào. Tên truy cập (aria-label) giữ nhiều tên cũ (`Chụp bài hỏi Lạc`, `Gõ đề bài`, `Báo ba mẹ con cần giúp`, `Tìm người lớn giúp`…) nên phần lớn e2e khác chạy nguyên.

## Chưa làm / hạn chế

- Tập thử không còn nút `Tạm dừng`/`Làm tiếp` (lưới tự do nên không cần). Trường `paused` của phiên lưu trong tab vẫn còn nhưng luôn false. Việc thật vẫn có Tạm dừng/Làm tiếp.
- Chưa có hình Lạc ôm cặp (dùng Lạc `welcome` cạnh hình cặp); chưa làm cuộn ngang cho danh sách.
- Hỏi bài (`hoi-bai/**`), Của tớ, ChildShell/HandBack không sửa (ChildShell/HandBack không cần đổi).
- `child-account.e2e.py` đang FAIL ở bước ba mẹ tạo tài khoản bé (`ba mẹ thấy tên đăng nhập + PIN một lần`, trang `/phu-huynh/giao-may` thuộc Dev A), chưa xác định nguyên nhân, không liên quan màn bé của tôi; cần Dev A kiểm.
- `child_ux` ghi đè ảnh cũ trong `docs/reports/ux-be/` như thiết kế sẵn có của nó.
- Chưa thử trên máy thật hay với trẻ thật; kích thước chỉ là viewport trình duyệt.
