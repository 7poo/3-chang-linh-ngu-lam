# Đo 10 màn, vòng 23 (23/12)

Đo bằng `web/e2e/_wordcount.py` trên bản build production (`LAC_DIST_DIR=.next-v`), cùng seed demo 36 việc (CSDL tạm). Chữ = chữ giao diện + nội dung người dùng (tên việc, biệt danh, đề bài); cao = `scrollHeight` lớn nhất (px). Ở 768 màn bé/ba mẹ chỉ co theo khung nhìn 1024 nên chiều cao bằng khung, không phản ánh nội dung. Số đo chỉ mô phỏng bằng viewport trên Chrome, chưa đo máy thật.

| Màn | Chữ UI + nội dung | Cao 360 | Cao 390 | Cao 768 |
|---|---|---:|---:|---:|
| PH Hôm nay | 42 + 26 | 991 | 951 | 1024 |
| PH Tiến bộ | 42 + 3 | 847 | 847 | 1024 |
| PH Giao việc | 31 + 18 | 786 | 844 | 1024 |
| PH Gia đình | 35 + 6 | 855 | 844 | 1024 |
| PH Giao máy | 23 + 3 | 780 | 844 | 1024 |
| Bé Nhà | 31 + 9 | 780 | 844 | 1024 |
| Bé Hỏi bài | 16 + 0 | 780 | 844 | 1024 |
| Bé Việc | 44 + 17 | 782 | 844 | 1024 |
| Bé Của tớ | 30 + 0 | 780 | 844 | 1024 |
| Bé Soạn cặp | 20 + 0 | 780 | 844 | 1024 |

Bé Việc: 44 chữ giao diện sau khi thẻ chính hiện "2/3 bước" (child_words vẫn đạt, ngân sách <= 50).

## Kiểm tra vòng 23 (bản production, dữ liệu giả)
- text200: 109/109 (thêm 5 màn ba mẹ ở 360 và 390 chữ 200%: không mất chữ, không tràn ngang, không chữ bị cắt, CTA chính bấm được, điều khiển không chồng nhau, cuộn tới phần tử cuối không bị thanh dưới che). Lần chạy đầu thấy chữ bị cắt thật ở chip "gần đây" của Giao việc và tên bé ở Gia đình (ellipsis), đã sửa bằng cho xuống dòng.
- hoi_bai_focus (mới): 6/6. Chạm: H1 giữ focus, không khung. Bàn phím: H1 có khung solid. Ảnh: `docs/reports/ux-vong23/hoi-bai-focus-cam-ung.png`, `hoi-bai-focus-ban-phim.png`.
- child_ux 62, parent_ux 152, ux_it_chu_a 37, ux_it_chu_giao_viec 55, ux_it_chu_hoi_bai 81, progress_ux 36, child_words 52, a11y_keyboard 18, round16 21, wiring 21, review_fe 66: không lỗi. npm test 369/369. typecheck sạch.

## Đo lại vòng 24 (23/12): mốc 360 / 390 / 1280, chiều cao nội dung thật
`_wordcount.py` đã đổi cách đo chiều cao: không dùng `scrollHeight` thô (ở khung 768 × 1024 nó chỉ trả 1024 = chiều cao khung) mà lấy đáy lớn nhất của các phần tử lá nhìn thấy, bỏ thanh dưới và phần tử cố định, cộng đệm đáy của khung nội dung. Vì vậy số cao nhỏ hơn bảng vòng 23 khoảng 60–90 px; không so trực tiếp hai bảng. Chữ không đổi, trừ Bé Hỏi bài 16 → 21 (thêm hàng phụ Chụp bài/Chọn ảnh và dòng "Đọc ảnh chưa sẵn sàng.", ngân sách 24). Mốc 768 không còn trong bảng mặc định (bật bằng `LAC_WC_768=1`).

| Màn | Chữ UI + nội dung | Cao 360 | Cao 390 | Cao 1280 |
|---|---|---:|---:|---:|
| PH Hôm nay | 42 + 26 | 916 | 876 | 900 |
| PH Tiến bộ | 42 + 3 | 760 | 760 | 784 |
| PH Giao việc | 31 + 18 | 717 | 704 | 728 |
| PH Gia đình | 35 + 6 | 768 | 739 | 763 |
| PH Giao máy | 23 + 3 | 522 | 522 | 546 |
| Bé Nhà | 31 + 9 | 706 | 706 | 710 |
| Bé Hỏi bài | 21 + 0 | 640 | 640 | 664 |
| Bé Việc | 44 + 17 | 772 | 772 | 796 |
| Bé Của tớ | 30 + 0 | 543 | 543 | 567 |
| Bé Soạn cặp | 20 + 0 | 591 | 591 | 615 |

Kiểm tra vòng 24: typecheck sạch; npm test 369/369; text200 211/211; hoi_bai_focus 9/9; help_sync 9/9; child_ux 62; parent_ux 152; ux_it_chu_a 37; ux_it_chu_giao_viec 55; ux_it_chu_hoi_bai 253; progress_ux 36; child_words 52; a11y_keyboard 18; round16 21; wiring 21; review_fe 66; child-account 28. Chỉ mô phỏng bằng viewport Chrome, chưa máy thật.
