# Đo 10 màn, vòng 25 (23/12/2026)

Bản build production: `LAC_DIST_DIR=.next-v`, BUILD_ID `1ghUSks9MDGiPxi3PCsjM`, ngày 23/12/2026. Lệnh đo: `LAC_DIST_DIR=.next-v LAC_E2E_CHROME=<chrome> python web/e2e/_wordcount.py` (máy chủ `next start` với CSDL tạm, seed demo 36 việc, Reader tắt vì không đặt `NEXT_PUBLIC_LAC_READER`).

Cách đo: chữ UI = chữ nhìn thấy kể cả thanh điều hướng, loại phần tử `data-user-text` (tên việc, biệt danh, đề bài); nội dung = phần bị loại đó. Chiều cao nội dung thật = đáy lớn nhất của các phần tử lá nhìn thấy, bỏ thanh dưới và phần tử cố định, cộng đệm đáy khung nội dung (px). Chỉ mô phỏng bằng viewport Chrome, chưa đo máy thật.

| Màn | Chữ UI + nội dung | Cao 360 | Cao 390 | Cao 1280 |
|---|---|---:|---:|---:|
| PH Hôm nay | 42 + 26 | 916 | 876 | 900 |
| PH Tiến bộ | 42 + 3 | 760 | 760 | 784 |
| PH Giao việc | 31 + 18 | 717 | 704 | 728 |
| PH Gia đình | 35 + 6 | 768 | 739 | 763 |
| PH Giao máy | 23 + 3 | 522 | 522 | 546 |
| Bé Nhà | 27 + 9 | 706 | 706 | 710 |
| Bé Hỏi bài | 17 + 0 | 522 | 522 | 546 |
| Bé Việc | 44 + 17 | 772 | 772 | 796 |
| Bé Của tớ | 30 + 0 | 543 | 543 | 567 |
| Bé Soạn cặp | 20 + 0 | 591 | 591 | 615 |

Thay đổi so với vòng 24: Reader tắt thì Nhà chỉ còn Gõ đề, Đề mẫu, Soạn cặp (31 -> 27 chữ), Hỏi bài chỉ còn Gõ đề, Đề mẫu và dòng "Đọc ảnh chưa sẵn sàng." (21 -> 17 chữ, cao 640 -> 522). Chữ các màn còn lại không đổi.

Kiểm tra (cùng một bản build): typecheck sạch; npm test 370/370; e2e: a11y_keyboard 18, child-account 28, child_ux 62, child_words 52, help_sync 9, hoi_bai_focus 9, parent_ux 152, progress_ux 36, review_fe 66, round10 6, round16 21, round2 41, round3 9, round4 7, round5 16, round6 10, round7 13, round8 19, round9 14, text200 211, ux_it_chu_a 37, ux_it_chu_giao_viec 55, ux_it_chu_hoi_bai 270, wiring 21; không ca nào fail. Luồng ảnh khi Reader bật chỉ được kiểm bằng unit test `readerReady` (chưa có e2e build bật cờ).
