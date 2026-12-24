# Kết quả đợt 2 · Dev C (Tiến bộ cả hai vai)

## Đã làm
- Ba mẹ (`phu-huynh/tien-bo`, `_components/ProgressSummary.tsx`): tiêu đề + ⓘ (giải thích nằm trong bảng trượt), nút 7/30 ngày, hai ô số (Ghi nhận, Ngày học), biểu đồ cột chồng `ActivityChart` (tự làm = xanh đặc, có gợi ý = tím sọc chéo, chưa rõ = xám chấm; chạm cột mở các lượt của ngày kèm Báo sai), ô phép tính lọc (Cộng/Trừ/Nhân, chỉ phép có lượt), nút Xem lịch sử mở lịch sử gập theo phép tính. Có tóm tắt sr-only và bảng thay thế.
- Bé (`(child)/tien-bo`): `GrowthPath` 7 ngày (lá cho ngày có học, vòng nét đứt cho ngày chưa, viền xanh cho hôm nay), Lạc, ô "Tớ đã thử", nút Xem lại; Lịch sử là tờ nhỏ (InfoSheet + ListGroup "+N"). Không điểm, chuỗi ngày, xếp hạng.
- Trạng thái: tắt lưu (Lạc + khóa, nút tới quyền, không tự bật), chưa có hoạt động (hạt mầm, không cột 0), ít hoạt động (cột thật, không kết luận), thu hồi quyền (bỏ ngay số liệu), đổi trẻ (key theo trẻ + Latest, bỏ phản hồi muộn).
- `ProfileView` tách còn tải/đổi trẻ/báo sai, render qua children; chế độ demo dựng hồ sơ giả cùng dạng (`lib/demo-profile.ts`). `activity-series.ts`: chỉ export thêm `opOf`.
- File mới: `components/visual/{ActivityChart,GrowthPath,OpTiles}.tsx`, `progressLogic.ts`, `progress.module.css`, `lib/demo-profile.ts`, `tests/progress-view.test.ts`, `e2e/progress_ux.e2e.py`.

## Đo (dữ liệu demo seed, bản build)
| Màn | Từ (không tính sr-only) | Chiều cao |
|---|---|---|
| PH Tiến bộ 390x844 | 21 (≤55) | 856 px (≤950) |
| Bé Của tớ 390x844 | 18 (≤32) | 844 px kể cả vùng cuộn |
Ảnh 390x844, 360x780, 1280x800: `docs/reports/ux-it-chu-sau/`.

## Kiểm
- `npm test` 367/367, `npm run typecheck` sạch, `npm run build` đạt.
- `progress_ux.e2e.py` 35/35 (ngân sách chữ, chiều cao, số đếm ô = tổng cột = dữ liệu, chạm cột/mầm, lọc, trống, ít, thu hồi quyền, tràn ngang). `child_ux.e2e.py` 60/60.
- `parent_ux`, `round2`, `wiring`: dừng ở bước KHÁC màn của tôi (đổi trẻ ở PH1, mở việc riêng của Ann, nút "Xóa toàn bộ hồ sơ" của Dev A) nên các ca PH4 sau đó trong parent_ux và ca dispute round2/M-09 wiring CHƯA chạy được. Tôi đã sửa selector của các ca đó (Xem lịch sử → mở nhóm → "Báo sai"/"Đúng, báo sai"; "Xem lại"), chưa chạy lại.

## Sửa assert (giữ ý nghĩa)
- Chữ cũ → mới: "Chưa có quan sát nào" → "Chưa có hoạt động"; "Đang tắt lưu tiến bộ" → "Đang tắt lưu"; "Báo chưa đúng" → "Báo sai"; "Xem lịch sử"(bé) → "Lịch sử"; "Lạc là ai" → "Lạc là AI". Kiểm "biểu đồ có >=7 cột/30 cột, không điểm/xếp hạng, đổi trẻ bỏ số liệu cũ, thu hồi quyền" được giữ, đổi sang DOM mới (`aria-label='Số lượt luyện theo ngày'`).

## Hạn chế
- Màn bé không còn mục "Ôn cùng mình" ở demo (chỉ còn sau cờ NEXT_PUBLIC_LAC_REVIEW=1, theo đặc tả). Liên kết "Lạc là AI"/"Cần giúp" ở cuối trang bé, dưới màn đầu.
- Hàng lịch sử vẫn giữ câu "dấu chân" (cần cho M-09) nên dài hơn; chỉ hiện khi mở.
- Luật Toán vẫn tắt; chưa kiểm với người dùng thật.
