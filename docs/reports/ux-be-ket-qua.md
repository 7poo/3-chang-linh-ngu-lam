# Kết quả sửa giao diện của bé (BE01–BE18)

Người làm: Người A (FE). Nguồn: `docs/23-chia-task.md` mục "Giao diện của bé 8–12 tuổi". Dữ liệu giả. Không commit, không chạy harness.

## Đã làm

| Mục | Nội dung | Tệp chính |
|---|---|---|
| BE01 | Bộ kiểu riêng cho bé, phạm vi `.shell`, `.gate`, `.child-theme` (nền kem `#FFFBF3`, chữ `#253653`, nút chính `#1D4E89`, nền xanh trời, bạc hà, đào; cam chỉ để nhấn). Cỡ chữ 26/21/18/16/14, nút chính cao 56 px, bo 18 px, vùng chạm 48 px, viền tập trung rõ. Font đặt theo rem nên theo chữ phóng to. Không đổi lớp dùng chung của khu ba mẹ (ba mẹ có biến riêng trong `.parent`). | `app/globals.css` (khối cuối file) |
| BE02 | Thanh điều hướng 4 mục (Nhà, Hỏi bài, Việc, Của tớ), `aria-current`, thanh dưới ở điện thoại, thanh trái từ 721 px. Nhà dựng theo sơ đồ: Chào + "Trả máy" (khóa), Lạc, Chụp bài / Chọn ảnh / Gõ đề bài, thẻ việc ưu tiên (đang làm, rồi đến hạn, rồi chờ ba mẹ), hai ô (Ôn Toán nếu có ôn, nếu không là Xem đề mẫu; Tự soạn cặp). Quyền ảnh tắt thì đưa Gõ đề lên đầu. Lịch sử chuyển vào Của tớ (nút đóng và Escape trả tiêu điểm). Lối "Lạc là ai" và "Con cần người lớn" luôn có. | `ChildShell.tsx`, `HandBack.tsx`, `ChildHistory.tsx`, `(child)/page.tsx`, `lib/child-home.ts` |
| BE03–04 | Lạc `welcome` ở Nhà, `hint` 72 px cạnh lời trong bài, `success` ở kết quả. Hình tĩnh, chuyển cảnh ≤180 ms, tắt khi giảm chuyển động. Câu chào theo nhóm tuổi (8–9 ngắn hơn). Chỉ dùng ảnh đã có. | `Lac.tsx`, `page.tsx` |
| BE05 | Hỏi bài có màn chọn cách hỏi (Chụp bài, Chọn ảnh, Gõ đề, Xem đề mẫu). Ô gõ đề 4 dòng có bộ đếm, cắt khoảng trắng đầu cuối. Màn ảnh có khung tờ giấy, nhắc "Chỉ chụp phần bài toán", nút camera lớn, xem trước, Chụp lại, Dùng ảnh này. Lối vào mới `?go=1` và `?mau=1` (không đưa nội dung đề lên URL). Điểm nối Reader ảnh giữ nguyên: Reader chưa có thì Lạc nói chưa đọc được và mời gõ đề, không giả vờ đã đọc. | `hoi-bai/page.tsx` |
| BE06–07 | Danh sách Việc: hàng có hình 48 px, nhóm Đang làm / Cần làm hôm nay / Chờ ba mẹ xem / Đã xác nhận / Sắp tới, mục "Tự tập cùng Lạc" ở cuối. Chi tiết: nhãn "Ba mẹ giao", thẻ "Có lời nhắn", bước "Bước 2/5" kèm thanh đoạn và hình theo ID bước mẫu. Nhãn giúp đỡ đúng tác dụng: chưa bắt đầu "Tìm người lớn giúp" (Lạc chưa báo ba mẹ); đang làm "Báo ba mẹ con cần giúp", "Đang gửi…", "Đang cần giúp", "Con đã được giúp", lỗi "Chưa báo được" + "Thử lại". Báo xong chỉ hiện "Đã báo · Chờ ba mẹ xem" sau khi máy chủ nhận. Soạn cặp: chọn mở việc được giao (chọn theo tên và ngày nếu nhiều) hoặc "Chỉ tập thử", nhãn "Tập thử · Không báo cho ba mẹ", "Xong lượt tập", "Về Nhà". | `viec-hom-nay/**`, `chuan-bi-cap/page.tsx` |
| BE08–12 | Khung học: đề, hai ô dữ kiện có hình chấm (chỉ cộng/trừ số ≤ 20, không chứa kết quả; mô tả chữ cho trình đọc, không đọc từng chấm), lời Lạc thay tại chỗ, ba nút phép tính lớn, ô "13 + 4 bằng bao nhiêu?" bàn phím số, gợi ý chuyển xuống dưới lựa chọn để đề và lựa chọn không bị đẩy ra khỏi màn. Dừng cố định ở đầu. Gợi ý, Xem cách làm, Con cần người lớn ngay từ đầu. Sau đúng: Lạc vui, phép tính, một điều quan sát (chỉ "ngay lần đầu" nếu chưa dùng gợi ý), "Xong rồi" kết thúc ngay, "Thử một câu nhỏ" mới mở câu tùy chọn. Đáp án và chấm vẫn do máy chủ; lời Lạc dùng kịch bản có sẵn. Đề dài thu gọn sau khi đọc, luôn có "Xem đề". | `hoi-bai/page.tsx` |
| BE14 | Của tớ: Điều tớ vừa làm, Ôn cùng Lạc (nếu có), Lịch sử, Về Lạc. | `tien-bo/page.tsx` |
| BE15 | Thẻ phong bì "Có lời nhắn", "Đọc lời nhắn" mở nội dung mới nhất nguyên văn, lời cũ trong "Lời nhắn cũ hơn", "Đóng" trả tiêu điểm. Mở thư không đổi trạng thái. Không có số thư chưa đọc. | `viec-hom-nay/[id]/page.tsx` |
| BE16 | Đối chiếu hai vai bằng e2e (ca 05, 07) qua API máy chủ. | `e2e/child_ux.e2e.py` |
| BE18 | `web/e2e/child_ux.e2e.py`: 10 ca và ảnh chụp 9 màn x 4 kích thước vào `docs/reports/ux-be/`. | xem dưới |

## Chưa làm (nói thẳng)

- **BE13 (X1 kéo nhãn 42 − 16, X2 "Trò chơi tìm lỗi")**: chưa làm. Doc ghi là bản thử riêng có nhãn mô phỏng. Ca 10 chỉ xác nhận luồng cơ bản không phụ thuộc tính năng thử (không có tính năng thử để tắt), chưa chạy được X1/X2.
- **BE17 giọng nói**: không làm theo đúng doc (nhánh V chưa duyệt). Không có nút Nghe, không xin micro.
- **BE14 chi tiết**: nhánh `role="child"` của `ProfileView.tsx` chưa viết lại thành thẻ "hình + tên bước + Xem lần làm"; mới đổi khung trang và thứ tự mục. Hiển thị bên trong ProfileView còn như cũ.
- **Lời "Ba mẹ nhờ con xem lại"** sau khi ba mẹ mở lại: chế độ api chưa hiện vì `ApiTask` không có `events`. Bé chỉ thấy nhãn mới (Đang làm). Cần API trả lý do/bước mở lại mới hiển thị được.
- Chưa có chỉ báo "chưa đọc" cho thư (doc cấm tạo số thư chưa đọc khi chưa có dữ liệu).
- Cắt ảnh trước khi dùng (nếu trình duyệt hỗ trợ) chưa làm. Chưa thử camera thật, thu hồi quyền giữa lúc đọc ảnh, ảnh hai câu bằng Reader thật (Reader chưa nối). Câu chọn trong đề nhiều câu dùng luồng cũ.
- Việc quá hạn: chip ghi ngày thật; chưa có khung riêng.
- Kích thước chỉ mô phỏng bằng viewport Chrome. **Chưa thử máy thật.** B01e (quan sát bé thật, mục tiêu 5 giây): **chưa đo**.

## Đã kiểm thật

Chạy bằng Chrome hệ thống, dữ liệu giả, CSDL tạm, sau `npm run build`:

- `npm test`: 302/302 đạt (có thêm `tests/child-home.test.ts`: thứ tự việc ưu tiên và đếm việc). `npm run typecheck` sạch. `npm run build` thành công.
- e2e: `child_ux` 57/57 (mới, gồm 10 ca BE18 và kiểm không tràn ngang), `a11y_keyboard` 18/18, `child-account` 28/28, `review_fe` 66/66, `round2` 41/41, `round3` 9/9, `round4` 7/7, `round5` 16/16, `round6` 10/10, `round7` 13/13, `round8` 19/19, `round9` 14/14, `round10` 6/6, `wiring` 21/21, `parent_ux` 136/136 (lần chạy đầu bị từ chối kết nối cổng 3480 do tranh chấp lúc khởi động máy chủ, chạy lại đạt).
- Ảnh chụp 9 màn x 4 kích thước (360x780, 390x844, 768x1024, 1280x800) và một số ca (sai phép tính, đúng, ảnh xem trước, xác nhận đề, lời nhắn, chữ 200%) ở `docs/reports/ux-be/`. Đã tự xem ảnh Nhà 360/1280, Hỏi bài chọn 360, bước sai 390, soạn cặp 390, danh sách Việc 768.
- Các kiểm tra tự động nêu trên không thay cho thử với trẻ thật hay máy thật.

## Thay đổi e2e cũ (giữ ý nghĩa kiểm)

- `wiring.e2e.py`: bài gõ tay phải bấm "Gõ đề" ở màn chọn trước khi có ô nhập (BE05 thêm màn chọn).
- `child-account.e2e.py`: dấu hiệu đã vào màn bé là chữ "Nhà" thay "Chính" (nhãn thanh điều hướng).
- `review_fe.e2e.py`: nút trả máy là `button.handback` ở Nhà (vào "/" trước khi bấm); "Chỉ xem hướng dẫn mẫu" thành "Chỉ tập thử".
