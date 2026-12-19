# 21 — Đối chiếu kiến thức Toán lớp 3 với một tập sách

**B01 · tham khảo ngoại tuyến · 19/12/2026.** Chọn *Toán 3, tập một*, bộ Kết nối tri thức với cuộc sống, NXB Giáo dục Việt Nam. [Mục lục SGKVN](https://www.sgkvn.com/lop-3-9/ket-noi-tri-thuc-voi-cuoc-song-3/toan-3-tap-mot-1070.html) cung cấp liên kết từng bài. [Mục lục SGKAI](https://sgkai.app/sach/sgk-toan-3-tap-mot-4698702815) cung cấp trang bắt đầu và thông tin tập sách. Đây là hai nguồn tra cứu của cùng một tập. Chưa đối chiếu trực tiếp với bản in hoặc xác định lần tái bản.

## 1. Dữ liệu đã lấy và phần tự biên soạn

| Tệp | Nguồn và cách dùng |
|---|---|
| [Chỉ mục bài học](data/toan3-kntt-t1-index.json) | Agent Luna lấy số bài, số chủ đề và liên kết của từng bài từ mục lục SGKVN. Chủ đề 7 dùng tiền tố đường dẫn khác sáu chủ đề đầu |
| [Trang và dấu hiệu từ văn bản](data/toan3-kntt-t1-signals.json) | start_page lấy từ mục lục SGKAI. signals là các nhóm từ khóa xuất hiện trong phần nội dung HTML của từng bài ở SGKVN. Không lưu lại toàn văn, hình hoặc đáp án của sách |
| [Bảng tra cứu cho người soạn bài](data/toan3-kntt-t1-templates.csv) | 44 hàng có số bài, trang, đường dẫn, trọng tâm diễn giải, mã dạng thử, kiến thức, kỹ năng, mức khó thử, lý do, câu hỏi tự soạn, đáp án tham khảo và ví dụ kiến thức nền. Mở bằng Excel với UTF-8 |

Bảng có một mẫu cho mỗi bài học, không phải danh sách đầy đủ mọi bài tập trong sách. Đặc biệt các bài luyện tập chung có thể chứa nhiều dạng. Tên trọng tâm, nhãn kỹ năng, cạnh kiến thức nền và mức khó là đề xuất của dự án. Không gắn chúng với thẩm quyền của NXB.

| Chủ đề trong tập | Bài | Trang mở đầu | Trọng tâm tóm tắt |
|---|---|---|---|
| 1 | 1–8 | 6 | Cấu tạo số, cộng trừ, bảng tính đầu năm và đo lường |
| 2 | 9–15 | 28 | Bảng nhân chia tiếp theo, số chưa biết, các phần bằng nhau |
| 3 | 16–22 | 49 | Đoạn thẳng, đường tròn, góc, các hình và khối |
| 4 | 23–29 | 67 | Nhân chia tới 100, so sánh theo số lần, bài hai bước |
| 5 | 30–35 | 85 | Mi-li-mét, gam, mi-li-lít và nhiệt độ |
| 6 | 36–40 | 97 | Nhân chia tới 1 000, thứ tự tính và số lần |
| 7 | 41–44 | 113 | Ôn tập và vận dụng cuối học kỳ |

## 2. Hợp đồng tích hợp

1. Khóa tra cứu gồm bộ sách, lớp, tập và số bài. Khi xác định được bản in thì thêm edition. Không nối bằng tiêu đề “Luyện tập chung”. book_topic là vị trí trong sách, khác topic ngữ nghĩa ở [17](17-math-assessment.md). Một bài học có thể nối nhiều template, cùng template có thể quay lại ở các bài ôn.
2. Trích dấu hiệu từ các thẻ p, h3, h4 trong #content, bỏ phần điều hướng, không đọc chữ trong ảnh. Nhóm addition, subtraction, multiplication, division, remainder và expression báo từ liên quan đến phép tính. groups, increase, decrease, combined, scale, reduce và compare gợi ý quan hệ. fraction, geometry, units và unknown gợi ý phân số, hình, đo lường và tìm thành phần. Một từ có thể xuất hiện ở ngữ cảnh khác. Mảng rỗng nghĩa là không khớp từ, null là thiếu phần chữ dùng được. Không suy bài không dạy kiến thức đó.
3. draft_code chỉ định một dạng thử nội bộ. skill là hành vi **muốn kiểm**. PLAN cần thêm bước trẻ chọn phép tính hoặc nêu quan hệ trước khi chấm. Nếu chỉ có kết quả số, không suy ra trẻ chọn đúng cách giải. prerequisite_example là gợi ý một kiến thức cần kiểm riêng, ô trống nghĩa là chưa gắn cạnh.
4. trial_d mô tả câu hỏi tự soạn. D1 áp dụng trực tiếp, D2 cần biến đổi hoặc kết hợp điều kiện, D3 có hai bước phụ thuộc. Ngoài các mẫu được hỗ trợ ở 17, mức này chỉ dùng để người duyệt thảo luận. Không tự gán D cho cả bài học hoặc cả trẻ.
5. Toàn bộ dòng giữ draft_reference_only. Chỉ chuyển sang danh mục của [18](18-learning-data.md) sau khi điều chỉnh đáp án tương đương, xác định rubric, kiểm đúng chương trình và duyệt. Không tự đưa CSV vào xếp bài ở [19](19-practice-ranking.md). Đặc biệt phép chia có dư, số trên 100, hình học, đơn vị đo và biểu thức nhiều phép tính vẫn cần bộ kiểm tương ứng.

## 3. Những khác biệt cần kiểm khi trẻ chụp bài

| Đối chiếu | Dấu hiệu cần xác minh | Kết quả phân loại giả định |
|---|---|---|
| Bài 24, trang 70 và bài 27, trang 79 | Đã biết lượng ban đầu, hỏi lượng mới lớn hay nhỏ hơn theo hệ số? | Gấp 4 lần → nhân 4, giảm 4 lần → chia 4. Giảm 4 đơn vị lại là trừ 4 |
| Bài 39, trang 109 và bài 24 | Đã biết cả hai lượng hay chỉ biết một lượng và số lần? | Tìm số lần bằng chia, khác tìm lượng lớn bằng nhân |
| Bài 25, trang 72 và bài 26, trang 75 | Có yêu cầu thương và dư không? | Không gán sai khi bộ chấm mới hỗ trợ chia hết. Chuyển unsupported nếu ngoài phạm vi |
| Bài 28, trang 81 | Cần tìm đại lượng trung gian nào? | Ví dụ MORE_TOTAL tìm phần thứ hai rồi cộng. Mẫu TOTAL_TAKE ở 17 không đại diện mọi bài hai bước |
| Bài 16, trang 49 và bài 43, trang 118 | Hỏi nhận biết trung điểm hay tính độ dài? | Kiểm khái niệm riêng với phép tính. Ảnh thiếu hình hoặc số đo thì hỏi lại |

Khi xây bộ đề chuẩn, lưu thêm exercise_ref, vị trí trang cụ thể, phiên bản nguồn, người đối chiếu và quyền sử dụng trước khi liên kết tới một bài tập thực. start_page chỉ trỏ đầu bài học. Không coi câu hỏi do dự án soạn là bản chép của một bài ở trang đó.
