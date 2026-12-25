# Cập nhật tài liệu: giao diện ít chữ, trực quan

Phạm vi: chỉ tài liệu. Không sửa `web/**`, không đổi dấu tích `[x]/[ ]`, dòng Minh chứng, người làm/kiểm, phụ thuộc, trạng thái phiếu, quyết định ở 09.
Nguồn: `ux-it-chu-dac-ta.md` (A–G, F3) và số đo trong `ux-it-chu-ket-qua-dev-a/b/c.md`.

## docs/23-chia-task.md (từ mục "Cải thiện trải nghiệm phụ huynh" đến cuối)
- Viết lại PH1–PH5 và BE01–BE18: sơ đồ chữ + bảng ngắn, bỏ đoạn văn và câu ví dụ dài. Giữ nguyên mã phiếu gắn kèm và mọi điều kiện an toàn (quyền do máy chủ, tự báo khác xác nhận, bỏ phản hồi muộn khi đổi trẻ, không lộ đáp án).
- Thêm "Quy tắc ít chữ" (tiêu đề ≤ 6 từ, nút ≤ 3, mô tả ≤ 10, một nút chính, ≤ 1,5 màn hình, giải thích sau `ⓘ`, trống bằng hình).
- Thêm hai bảng ngân sách chữ/chiều cao (ba mẹ, bé) kèm cột "Đã đo" lấy từ báo cáo dev; Giao việc và Hỏi bài ghi "chưa đo" (chưa được code lại).
- PH2: ba ô số + "Còn lại" (1+1+1+2 = 5), bỏ thẻ "Lạc kể ba mẹ nghe". PH4: biểu đồ hoạt động, tách khỏi đánh giá B17. PH5: quyền bằng công tắc + `ⓘ`, xóa dữ liệu ở màn riêng, Giao máy hai thẻ hình.
- PH5 nêu mô hình hai tài khoản, hai thiết bị (ADR-009, `/vao`, PIN), máy dùng chung là dự phòng.
- BE02: bỏ quy tắc "ngày sớm hơn trước", thay bằng "việc hôm nay trước" (khớp E của đặc tả). BE07: nhãn "Tìm người lớn" và "Báo ba mẹ" khác nhau bằng biểu tượng. BE14: đường mầm cây. BE15: phong bì.
- Bảng kiểm ba mẹ và BE18 thêm các chỉ tiêu: ngân sách chữ, chiều cao, một CTA, trạng thái trống bằng hình, số đếm, vị trí CTA, mỗi việc một nhóm, tự báo khác xác nhận, kèm cách đo bằng e2e (`ux_it_chu_a`, `parent_ux`, `child_words`, `child_ux`, `progress_ux`, `a11y_keyboard`) và test (`overview-counts`, `child-task-groups`).
- Thêm mục "Thành phần dùng chung" (anchor `thanh-phan-chung`): 14 thành phần visual và thư mục hình, kèm đường dẫn.
- Giữ nguyên anchor: `ux-ba-me`, `ph1`–`ph5`, `kiem-ba-me`, `ux-be`, `be-nha`, `be-de`, `be-viec`, `be-toan`, `be-gia-dinh`, `be-kiem`.

## docs/03-user-experience.md
- Nguyên tắc: thêm đoạn "Hiểu bằng hình, ít chữ" trỏ tới 23.
- Luồng 1: đồng ý giữ đủ nghĩa nhưng quyền là công tắc + `ⓘ`; thêm mô hình hai tài khoản và Giao máy.
- Luồng 5: nêu màn ba mẹ (biểu đồ lượt hoạt động) và màn bé (đường mầm cây).
- Responsive: bỏ "trình bày dữ liệu gọn, ghi nguồn" thành số lớn, biểu đồ, biểu tượng; chữ không là cách duy nhất.

## docs/14-companion-design.md
- Thêm đoạn "Hiểu bằng hình, ít chữ" ở phần giọng điệu: thoại ≤ 8 từ, Lạc lớn ở màn chính, nhỏ trong danh sách, trống = Lạc + một nút.

## Kiểm liên kết
- Script nhỏ kiểm mọi liên kết Markdown trong 23: không còn liên kết hỏng (tệp và anchor đều tồn tại).

## Chưa làm / lưu ý
- Số đo thật chỉ có cho Hôm nay, Tiến bộ, Gia đình, Giao máy, Nhà, Việc, Soạn cặp, Của tớ. Hỏi bài và Giao việc ghi "chưa đo".
- Không chạy lại e2e/test; số liệu là trích từ báo cáo dev. Chưa thử với người dùng thật.
- Các dòng phiếu A/B/C ở phần đầu 23 không sửa; chưa kiểm xem chúng còn nhắc câu chữ cũ của PH/BE.

## Cập nhật vòng 19 (23/12)
- Cột "Đã đo" của cả 10 màn trong 23 thay bằng số đo chuẩn từ `web/e2e/_wordcount.py` (cùng seed demo 36 việc). Hỏi bài (16 từ) và Giao việc (43 từ) không còn "chưa đo".
- Thêm "Cách đếm chữ chuẩn" vào bảng kiểm ba mẹ; sửa đặc tả khớp thực tế: ô số 80 px, ô phép tính 95 px và lưới tự chia, vùng chạm cột 44 px, hàng quyền 60–62 px, BE16 dùng khiên cho "Đã xác nhận".
- Thêm mục "Việc còn lại sau đo chuẩn" (code chưa khớp: PH Hôm nay 1.045 px, BE11 gợi ý 10–13 từ, Lạc 120 px). Không đổi trạng thái, dấu tích phiếu. Liên kết nội bộ của 23 kiểm lại: không hỏng.
