# UX vòng 19 — Phía ba mẹ

Nguồn: `danh-gia-codex-ux-vong18.md` mục 1.A, 2, 5 (P1.1, P1.4, P2.1). Ảnh 390×844 mới: `docs/reports/ux-it-chu-sau2/` (ph-hom-nay, ph-gia-dinh, ph-giao-may, ph-giao-viec). Dữ liệu giả.

## Đã sửa
- **Giao việc**: tiêu đề "Giao việc" một dòng; tên bé chỉ còn ở đầu trang và nút "Giao cho <tên>" (tên dài cắt "…"); xem trước gấp sẵn, mở bằng 1 chạm, ảnh đúng tỷ lệ; việc gần đây còn 2 chip trên một hàng, không bị cắt; bớt viền (nền nhạt thay viền).
- **Hôm nay**: việc ưu tiên không lặp trong danh sách (tiêu đề nhóm "Việc khác", huy hiệu = số việc còn lại; đang lọc đúng nhóm của nó thì ẩn thẻ, danh sách hiện đủ); "+2" thành nút liên kết "Xem thêm N" (prop `moreLabel` của `ListGroup`; phía bé giữ "+N"); dòng hoạt động cụ thể ("An báo xong 20:15" / "Đã xác nhận 20:15"); chấm bước cỡ vừa (≥16px).
- **Gia đình**: ba quyền gom một thẻ, hàng 62px có đường ngăn; ⓘ 44×44; tên bé một dòng, tuổi nằm dưới; "Thêm bé" thành liên kết phụ. **Giao máy**: bỏ "Thêm bé"; nút Tiếp tục khóa có chữ/nền tương phản ≥4,5:1; thẻ chọn cao hơn bớt khoảng trống.
- Icon xác nhận ba mẹ vốn đã là khiên ở mọi chỗ phía ba mẹ; giữ nguyên.

## Số đo (build mới, dữ liệu demo)
| Màn | Từ / ngưỡng | Cao / ngưỡng |
|---|---|---|
| Hôm nay | 51 / 65 | 973 / 1.000 |
| Giao việc | 39 / 45 | 844 (360: 783) / 900 |
| Gia đình | 37 / 45 | 844 / 900 |
| Giao máy | 24 / 32 | 844 / 844 |

## Kiểm
`npm test` 367/367; `typecheck` sạch; `build` thành công. E2E đạt: ux_it_chu_a 36/36, ux_it_chu_giao_viec 55/55, parent_ux 152/152, round16 21/21, review_fe 66/66, a11y_keyboard 18/18, child-account 28/28, round2–10 và wiring đều đạt.
`child_words` 51/52: lỗi "Nhà: Lạc 128-144px [120]" thuộc phía bé (không phải phạm vi của tôi, chưa sửa).

## Sửa test (giữ ý nghĩa kiểm, đổi theo giao diện mới)
- parent_ux: xem trước phải bấm mở; kiểm tên bé ở đầu trang + nút giao thay vì trong xem trước; "5 mục" thành "4 mục" cộng thẻ ưu tiên; "+2" thành "Xem thêm 1" kèm kiểm không lặp việc ưu tiên và không viền đứt; regex hoạt động gần nhất theo mẫu "<tên> … giờ".
- round16: tiêu đề "Giao việc cho Bo/Ann" thành tiêu đề "Giao việc" cộng kiểm ô chọn con đúng.
- Thêm kiểm mới vào ux_it_chu_a (không lặp, Xem thêm, hoạt động cụ thể, chấm ≥16px, phần tử cuối không bị thanh dưới che, hàng quyền 60–64, ⓘ ≥44, tên một dòng, Thêm bé phụ, Giao máy không có Thêm bé, tương phản nút khóa) và ux_it_chu_giao_viec (tiêu đề một dòng, tên ≤2 lần, xem trước gấp/1 chạm/không méo, chip không bị cắt).

## Hạn chế
- Chỉ còn 2 việc gần đây (đổi từ 3) để vừa một hàng ở 360px.
- Ảnh full-page vẫn hiện thanh dưới đè lên cuối trang do chụp toàn trang; phép kiểm cuộn thật xác nhận phần tử cuối không bị che.
- Chưa thử trên thiết bị thật, chưa đo chữ 200% ngoài kiểm không tràn ngang.
- Bất biến giữ nguyên (quyền server, PIN/tab-identity, xóa nhiều bước, chống giao nhầm trẻ, bé tự báo khác xác nhận); không sửa phần bé, biểu đồ, StepDots.
