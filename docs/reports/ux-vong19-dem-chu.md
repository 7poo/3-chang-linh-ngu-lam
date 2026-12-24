# Vòng 19 · Đếm chữ chuẩn, biểu đồ Tiến bộ ba mẹ

Bộ đếm duy nhất: `web/e2e/_wordcount.py` (quy tắc ở docs/23, bảng kiểm). Chạy: `python e2e/_wordcount.py` sau `npm run build`. Dữ liệu: `npm run seed:demo` (36 việc), tài khoản giả. Số từ giống nhau ở 360, 390 và 1280.

## Bảng đếm chữ chuẩn (từ giao diện + nội dung người dùng · cao px; 360 / 390 / 1280)

| Màn | Từ UI + người dùng | Ngưỡng F3 | Cao 360 / 390 / 1280 | Kết quả |
|---|---|---:|---|---|
| PH Hôm nay | 47 + 17 | 65 | 1.085 / 1.045 / 1.000 | Từ đạt. **Cao vượt 1.000 px** ở 360 và 390 |
| PH Tiến bộ | 35 + 0 | 55 | 857 / 857 / 812 | Đạt |
| PH Giao việc | 43 + 0 | 45 | ≤ 780 / ≤ 844 / ≤ 800 | Đạt |
| PH Gia đình | 41 + 0 | 45 | 836 / ≤ 844 / ≤ 800 | Đạt |
| PH Giao máy | 26 + 0 | 32 | ≤ 780 / ≤ 844 / ≤ 800 | Đạt |
| Bé Nhà | 30 + 9 | 40 | ≤ 780 / 775 / ≤ 800 | Đạt |
| Bé Hỏi bài (bước chọn) | 16 + 0 | 24 | ≤ 780 / ≤ 844 / ≤ 800 | Đạt |
| Bé Việc | 32 + 17 | 50 | 782 / 782 / 806 | Đạt |
| Bé Của tớ | 27 + 0 | 32 | ≤ 780 / ≤ 844 / ≤ 844 | Đạt |
| Bé Soạn cặp | 20 + 0 | 35 | ≤ 780 / ≤ 844 / ≤ 800 | Đạt (29 khi tập thử) |

"≤ viewport" nghĩa là nội dung nằm gọn trong màn hình, không cuộn. Không hạ ngưỡng F3 nào. Số cũ 18 (Của tớ) và 21 (PH Tiến bộ) thay bằng 27 và 35 theo cách đếm chuẩn.

## Đã làm
- Biểu đồ: vùng chạm mỗi cột đo 44 × 216 px ở 7 và 30 ngày (30 ngày cuộn ngang trong khung, trang không tràn); nhãn trục, số dưới phép tính 14 px; lưới ô phép tính tự chia (2 ô phủ đều 174 + 174 px ở 390, không còn khoảng trắng).
- Bộ đếm chung thay cách đếm riêng trong `child_words`, `progress_ux`, `ux_it_chu_a`, `ux_it_chu_giao_viec`, `ux_it_chu_hoi_bai` (không đổi ngưỡng, hoi_bai tính đề bài và bàn phím số là nội dung người dùng như trước). `parent_ux` không có ca đếm chữ.
- Docs: xem `ux-it-chu-docs.md`. Ảnh: `docs/reports/ux-it-chu-sau2/` (ph-tien-bo 390, 1280, 30 ngày).

## Kết quả kiểm
`npm test` 367/367 · typecheck sạch · build ok · e2e: progress_ux 34/34, ux_it_chu_a 36/36, ux_it_chu_giao_viec 55/55, ux_it_chu_hoi_bai 249/249, child_words 51/52.

## Ghi nhận trung thực
- child_words FAIL "Nhà: Lạc 128-144px": ảnh Lạc đo 120 px (thay đổi bên màn bé, ngoài phạm vi). Không nới ngưỡng.
- PH Hôm nay cao 1.045 px (> 1.000 px). Màn không thuộc phạm vi này.
- Tên bé ở màn ba mẹ chưa có `data-user-text`, số từ UI ba mẹ hơi cao hơn thực tế.
- Khi chạy, một agent khác build lại `.next` giữa chừng làm bộ đếm gặp trang lỗi; đã đo lại sau khi build ổn định.
