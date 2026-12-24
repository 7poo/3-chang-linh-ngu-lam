# Rà soát giáo trình Toán 3 tập một (Kết nối tri thức) để tuning phần Toán

Trạng thái: **đề xuất chờ giáo viên duyệt**. Không tuyên bố tương đương chuẩn lớp. Dữ liệu tham khảo, không có dữ liệu trẻ thật. Câu hỏi trong CSV do dự án tự soạn, không chép sách. Mục lục đã đối chiếu lại qua trang mục lục SGKVN (44 bài, 7 chủ đề, khớp). Nội dung từng bài chỉ được rà qua tên bài, chỉ mục, dấu hiệu từ khóa và kiến thức chung, chưa đọc kỹ từng bài hay đối chiếu bản in. Repo không chứa văn bản chương trình GDPT 2018, nên phần đối chiếu chương trình dưới đây dựa trên hiểu biết chung và cần giáo viên xác nhận.

Máy đọc được: `web/lib/curriculum.ts`. Kiểm nhất quán: `web/tests/curriculum.test.ts`.

## 1. Kết luận độ đầy đủ

- **Phủ tập một: đủ về cấu trúc.** 44 bài, 7 chủ đề, mỗi bài một hàng, không thiếu bài so với mục lục. Chỉ mục, CSV, signals khớp nhau (số bài, chủ đề, trang, đường dẫn: 0 lệch).
- **Không đủ Toán 3 cả năm.** Thiếu hoàn toàn **tập hai**: số đến 10 000 và 100 000, nhân chia số lớn hơn, phân số (so sánh, cộng trừ cùng mẫu), chu vi và diện tích, tiền Việt Nam, thời gian và đồng hồ chính xác, thống kê và khả năng xảy ra. Đây là hiểu biết chung về chương trình, cần giáo viên xác nhận danh sách.
- **Phủ nông trong tập một.** CSV chỉ một mẫu mỗi bài. Các bài luyện tập chung (8, 15, 22, 29, 35, 40, 44) chứa nhiều dạng nhưng chỉ có một mẫu. Các mảng thiếu mẫu: so sánh, sắp xếp số (bài 1); số trừ, số bị trừ chưa biết (3); bảng nhân 2, phép chia cho 2, 3, 5, 6, 8; số bị chia chưa biết (13); các phân số 1/2 đến 1/9 (14); đường gấp khúc; nhân chia có nhớ ở nhiều hàng; đổi kg, l, m (tập một chỉ có mm, g, ml, °C).
- **Mẫu chưa kiểm được năng lực thật:** các bài hình (16 đến 22), nhiệt kế (33), thực hành (20, 34) cần hình hoặc thao tác. Câu chữ trong CSV chỉ kiểm nhớ định nghĩa.

## 2. Mâu thuẫn và bất nhất trong CSV

Tự tính lại 44 đáp án tham khảo: **0 đáp án sai**. Mã draft_code: **0 trùng**. Chỉ mục so với CSV: **0 lệch**. Các bất nhất khác: **12**.

| # | Nội dung | Bài | Xử lý đề xuất |
|---|---|---|---|
| M1 | Tiên quyết của bài gấp lên là DIV_4, nhưng cần phép nhân | 24 | Đổi thành bảng nhân (bài 12 trong `curriculum.ts`) |
| M2 | Tiên quyết của thứ tự phép tính là DIV_4, không liên quan | 38 | Đổi thành nhân hai chữ số (23) và chia (26) |
| M3 | Hướng phép tính của tiên quyết không khớp: bài 15 (36 : 6) ghi MULT_6, bài 44 ghi MULT_6 nhưng cần chia, bài 13 ghi DIV_7 cho phép chia ngược | 13, 15, 44 | Tách mã nhân và mã chia, nối tới cả hai |
| M4 | Mã một phép (MULT_5, MULT_3, DIV_4, MULT_6, DIV_7, MULT_8, DIV_9) nhưng bài dạy cả nhân lẫn chia | 4 đến 6, 9 đến 12 | Mỗi bảng có hai mẫu: MUL_n và DIV_n |
| M5 | Kỹ năng lệch định nghĩa ở 17: bài 20 là PLAN, bài 34 là MODEL, cả hai chỉ chọn một đáp án (CHECK) | 20, 34 | Gán CHECK, chỉ bật khi có bộ câu hỏi duyệt |
| M6 | Nhiều hàng PLAN chỉ có đáp số cuối. Theo 21 mục 2.3, PLAN cần bước chọn phép tính trước khi chấm | 3, 13, 24, 27, 28, 29, 39, 40, 44 | Thêm đáp án bước (biểu thức đúng) vào template |
| M7 | Trọng tâm nói đọc nhiệt độ nhưng câu mẫu chỉ so sánh hai số | 33 | Thêm mẫu nhiệt kế (cần hình) hoặc đổi tên trọng tâm |
| M8 | Trọng tâm nói đến nghìn nhưng câu mẫu nhỏ hơn 100 (12 × 3 + 12) | 40 | Thêm mẫu thật sự trên 100 |
| M9 | Trọng tâm phân biệt tam giác, tứ giác nhưng mẫu chỉ hình vuông | 19 | Thêm mẫu tam giác, chữ nhật |
| M10 | Định dạng đáp án không đồng nhất: có đơn vị ("15 cm"), câu ("Không vì AM khác MB"), phân số ("1/4"), cụm ("Thương 6 dư 2") | 7, 14, 16, 25, 30 đến 32, 41 | Chuẩn hóa thành giá trị cộng đơn vị, hoặc trắc nghiệm cấu trúc |
| M11 | Signals ồn: "geometry" xuất hiện ở nhiều bài tính (2, 4, 8, 15, 23, 26, 36, 37, 38, 39), thiếu "compare" ở bài 33 | nhiều | Chỉ dùng signals làm gợi ý, không xếp loại |
| M12 | Bài 18 dùng đồng hồ lúc 3 giờ nhưng không có tiên quyết đọc đồng hồ | 18 | Đổi câu mẫu sang hình chữ L hoặc êke |

## 3. Bảng 44 bài

Chú giải. Kỹ năng ghi "CSV → đề xuất" khi có lệch (M5). Cột "Sẵn sàng app": **Bật được** nghĩa là văn bản, đáp án số, có mẫu tương đương ở 17, đã đủ tính toán để chấm; vẫn chờ giáo viên duyệt. "Ảnh/chữ": mức dùng được cho hỏi bài từ ảnh hoặc chữ (yes, limited, no). Kiến thức nền: số trong ngoặc "tiên quyết" là bài trong đồ thị đề xuất.

| Bài | Chủ đề | Kiến thức (mã) | Kỹ năng (CSV → đề xuất) | Nền | Lỗi thường gặp | Sẵn sàng app | Ảnh/chữ | Ghi chú |
|---|---|---|---|---|---|---|---|---|
| 1 (tr.6) | 1 | Giá trị theo hàng (`PLACE_VALUE`, D1) | READ | Đọc, viết số đến 1 000; hàng trăm, chục, đơn vị; tiên quyết: – | Lẫn giá trị với chữ số (nói 6 thay vì 60); sai khi có chữ số 0 | Chưa | limited | Cần khái niệm PLACE_VALUE mới trong 17; không phải phép tính |
| 2 (tr.9) | 1 | Trừ có mượn (`SUB_REGROUP`, D2) | CALC | Cộng trừ trong 100, ý nghĩa hàng chục; tiên quyết: 1 | Quên mượn; lấy số bé trừ số lớn ở từng hàng (6−2 thay vì mượn) | Bật được | yes | Đã có mẫu CHANGE/TAKE_END và SUB_REGROUP ở 17 |
| 3 (tr.11) | 1 | Số hạng chưa biết (`ADD_UNKNOWN`, D2) | PLAN | Quan hệ cộng trừ; ý nghĩa số chưa biết; tiên quyết: 2 | Lấy 45+18 thay vì 45−18; không đảo phép tính | Bật được | yes | Ở 17 là PART/MISSING, CHANGE/TAKE_START. Thiếu số trừ, số bị trừ chưa biết ở CSV |
| 4 (tr.14) | 1 | Các nhóm năm (`MULT_5`, D1) | CALC | Ý nghĩa nhóm bằng nhau, bảng nhân chia 2 và 5; tiên quyết: 1 | Nhầm 5×7 với 5+7; quên bảng | Chưa | yes | CSV chỉ có một phép nhân; bảng 2 và phép chia 2, 5 chưa có mẫu riêng |
| 5 (tr.16) | 1 | Các nhóm ba (`MULT_3`, D1) | CALC | Bảng nhân 3; nhóm bằng nhau; tiên quyết: 4 | Nhớ sai tích gần nhau (3×7, 3×8) | Bật được | yes | Chia cho 3 chưa có mẫu |
| 6 (tr.19) | 1 | Chia trong bảng bốn (`DIV_4`, D1) | CALC | Bảng chia 4 từ bảng nhân 4; tiên quyết: 5 | Nhầm chia với trừ; không dùng phép nhân ngược | Bật được | yes | Mã DIV_4 nhưng bài dạy cả nhân và chia 4 |
| 7 (tr.21) | 1 | Độ dài đường gấp khúc (`LENGTH_SUM`, D1) | CALC | Cộng số đo cùng đơn vị; đường gấp khúc; tiên quyết: 2 | Quên ghi đơn vị; không nhận ra đường gấp khúc là tổng các đoạn | Chưa | limited | Đáp án có đơn vị; cần chuẩn hóa chuỗi (số + đơn vị) |
| 8 (tr.24) | 1 | Tìm phần còn thiếu (`PART_MISSING`, D2) | PLAN | Tìm phần còn thiếu trong tổng; tiên quyết: 3 | Cộng thay vì trừ; lẫn số tổng với số phần | Bật được | yes | Bài luyện tập chung nên còn nhiều dạng khác không có trong CSV |
| 9 (tr.28) | 2 | Các nhóm sáu (`MULT_6`, D1) | CALC | Bảng nhân 6, quan hệ với bảng nhân 3; tiên quyết: 6 | Nhớ sai 6×7, 6×8; đếm cách cộng dồn dễ sai | Bật được | yes | Chia cho 6 chưa có mẫu |
| 10 (tr.31) | 2 | Chia trong bảng bảy (`DIV_7`, D1) | CALC | Bảng chia 7 từ bảng nhân 7; tiên quyết: 9 | Nhớ sai 7×8=56; nhầm 56:7 với 56:8 | Bật được | yes | Mã DIV_7; không có mẫu nhân 7 trong CSV |
| 11 (tr.33) | 2 | Các nhóm tám (`MULT_8`, D1) | CALC | Bảng nhân 8; tiên quyết: 10 | Nhớ sai 8×7, 8×9 | Bật được | yes | Chia cho 8 chưa có mẫu |
| 12 (tr.36) | 2 | Chia trong bảng chín (`DIV_9`, D1) | CALC | Bảng chia 9 từ bảng nhân 9; tiên quyết: 11 | Nhầm 9×6 với 9×7; không dùng quy luật tổng chữ số | Bật được | yes | Mã DIV_9; không có mẫu nhân 9 |
| 13 (tr.39) | 2 | Thừa số chưa biết (`FACTOR_UNKNOWN`, D2) | PLAN | Quan hệ nhân chia; số chưa biết; tiên quyết: 3, 12 | Nhân thay vì chia (42×7); viết sai vị trí ẩn | Bật được | yes | Chưa có mẫu số bị chia chưa biết (? : 6 = 7) |
| 14 (tr.42) | 2 | Một phần của hình (`UNIT_FRACTION`, D1) | READ | Chia hình thành các phần bằng nhau; ký hiệu 1/n; tiên quyết: 6 | Đếm số phần đã tô thay vì tổng số phần; viết 4/1 | Chưa | no | Cần hình hoặc sơ đồ; đáp án phân số cần chuẩn hóa. Chỉ nên làm câu chữ (một phần mấy của số nhóm) sau |
| 15 (tr.46) | 2 | Số nhóm bằng nhau (`GROUP_COUNT`, D1) | PLAN | Chia số nhóm bằng nhau (đo bằng); tiên quyết: 12, 13 | Nhân thay vì chia; kết quả không đúng đơn vị (hộp, không phải bút) | Bật được | yes | Mã MULT_6 nhưng câu hỏi là chia 36:6 |
| 16 (tr.49) | 3 | Điểm ở giữa và cách đều (`MIDPOINT`, D2) | CHECK | Điểm nằm giữa, hai đoạn bằng nhau; tiên quyết: 7 | Chỉ kiểm điểm ở giữa mà không kiểm hai đoạn bằng nhau | Chưa | no | Đáp án là câu có lý do; cần trắc nghiệm có cấu trúc. Chưa bật |
| 17 (tr.52) | 3 | Bán kính (`RADIUS`, D1) | READ | Hình tròn, tâm O, bán kính, đường kính; tiên quyết: – | Lẫn bán kính với đường kính; nhầm đoạn nối hai điểm bất kỳ | Chưa | no | Hỏi định nghĩa đơn thuần; chưa bật |
| 18 (tr.54) | 3 | Góc vuông (`RIGHT_ANGLE`, D1) | CHECK | Góc, góc vuông và góc không vuông; liên hệ êke; tiên quyết: – | Dựa vào hướng hình thay vì độ mở; không biết kiểm bằng êke | Chưa | no | Câu mẫu dùng đồng hồ lúc 3 giờ nên ngầm cần đọc đồng hồ |
| 19 (tr.56) | 3 | Nhận dạng hình vuông (`SQUARE`, D2) | CHECK | Đặc điểm cạnh và góc của tam giác, tứ giác, chữ nhật, vuông; tiên quyết: 18 | Cho mọi hình có 4 cạnh là hình vuông; quên điều kiện góc vuông | Chưa | limited | Mẫu CSV chỉ kiểm hình vuông, chưa phủ tam giác/tứ giác |
| 20 (tr.61) | 3 | Chọn dụng cụ vẽ (`DRAW_CIRCLE`, D1) | PLAN → CHECK | Dụng cụ vẽ: compa, thước, êke; tiên quyết: 17 | Dùng thước vẽ đường tròn; nhầm tâm với điểm trên đường tròn | Chưa | no | Chọn dụng cụ là kiểm lựa chọn, không phải PLAN theo 17 (nên là CHECK) |
| 21 (tr.63) | 3 | Đặc điểm khối lập phương (`CUBE`, D1) | READ | Khối lập phương, khối hộp chữ nhật: mặt, cạnh, đỉnh; tiên quyết: 19 | Lẫn mặt, cạnh, đỉnh; nhầm số mặt khối hộp với khối lập phương | Chưa | no | Đếm 6 mặt của khối lập phương là nhớ kiến thức |
| 22 (tr.65) | 3 | Đặc điểm hình chữ nhật (`RECTANGLE`, D1) | CHECK | Ôn hình phẳng và khối; tiên quyết: 19, 21 | Cho hình chữ nhật có 2 góc vuông; nhầm hình vuông và hình chữ nhật | Chưa | no | Bài luyện tập chung có nhiều dạng hơn CSV |
| 23 (tr.67) | 4 | Nhân số hai chữ số (`MUL_2D`, D2) | CALC | Nhân số hai chữ số với số một chữ số, có nhớ; tiên quyết: 2, 5 | Quên cộng số nhớ; nhân từng hàng nhưng sai vị trí | Bật được | yes | Trong phạm vi 100 đến 1 000: nên tách ngưỡng 100 và 1 000 trong evaluator |
| 24 (tr.70) | 4 | Gấp một số lên nhiều lần (`SCALE_UP`, D1) | PLAN | Gấp một số lên nhiều lần; khác với cộng thêm; tiên quyết: 12 | Cộng 6+4 thay vì nhân; nhầm với phép gấp thêm đơn vị | Chưa | yes | CSV ghi tiên quyết DIV_4 là chưa hợp (cần phép nhân). Cần mẫu SCALE/UP mới |
| 25 (tr.72) | 4 | Thương và số dư (`DIV_REM`, D2) | CALC | Phép chia có dư; số dư nhỏ hơn số chia; tiên quyết: 6, 12 | Số dư lớn hơn hoặc bằng số chia; quên viết số dư; viết thương sai | Chưa | limited | 17 hiện từ chối chia có dư. Cần hai quan sát: thương, số dư |
| 26 (tr.75) | 4 | Chia số hai chữ số (`DIV_2D`, D2) | CALC | Chia số hai chữ số cho một chữ số; tiên quyết: 6 | Chia sai khi chữ số hàng chục nhỏ hơn số chia; quên số 0 ở thương | Chưa | yes | Cần evaluator chia nhiều chữ số |
| 27 (tr.79) | 4 | Giảm một số theo số lần (`SCALE_DOWN`, D1) | PLAN | Giảm một số đi nhiều lần; khác với bớt đi; tiên quyết: 24, 26 | Trừ 36−4 thay vì chia; lẫn với 'giảm đi 4 đơn vị' | Chưa | yes | Cần mẫu SCALE/DOWN; phân biệt ngôn ngữ 'đi n lần' và 'đi n' |
| 28 (tr.81) | 4 | Tìm phần thứ hai rồi tìm tổng (`MORE_TOTAL`, D3) | PLAN | Bài toán hai bước: tìm đại lượng trung gian rồi cộng; tiên quyết: 2, 3 | Cộng ngay hai số trong đề (8+3) bỏ bước tìm phần thứ hai | Chưa | yes | D3; cần mẫu COMPOSE/MORE_TOTAL và chấm từng bước s1, s2 |
| 29 (tr.83) | 4 | Gộp nhóm rồi bớt (`TOTAL_TAKE`, D3) | PLAN | Nhân chia đến 100 trong bài toán hai bước; tiên quyết: 2, 12 | Làm sai thứ tự: bớt 5 trước rồi nhân; nhầm đại lượng | Chưa | yes | Đã có mẫu COMPOSE/TOTAL_TAKE ở 17 nhưng phạm vi nhân chia 100 chưa duyệt |
| 30 (tr.85) | 5 | Đổi xăng-ti-mét sang mi-li-mét (`CM_MM`, D1) | CALC | 1 cm = 10 mm; một lần đổi đơn vị; tiên quyết: 7 | Nhầm 1 cm = 100 mm; đổi ngược nhân chia | Chưa | limited | Cần hệ đổi đơn vị trong evaluator |
| 31 (tr.87) | 5 | Cộng khối lượng (`MASS_G`, D1) | CALC | Gam; cộng khối lượng cùng đơn vị; tiên quyết: 2 | Lẫn g với kg; quên đơn vị | Chưa | limited | Chưa có kg trong tập 1 CSV; chuẩn hóa đơn vị |
| 32 (tr.89) | 5 | Phần nước còn lại (`VOLUME_ML`, D1) | CALC | Mi-li-lít; dung tích; tiên quyết: 2 | Lẫn ml với l; trừ sai khi có mượn | Chưa | limited | Dạng giống CHANGE/TAKE_END có đơn vị |
| 33 (tr.91) | 5 | So sánh nhiệt độ (`TEMP_C`, D1) | CHECK | Nhiệt độ, nhiệt kế, so sánh số; tiên quyết: 1 | Hiểu nhiệt độ lớn hơn thì lạnh hơn; chưa đọc được vạch | Chưa | limited | Câu mẫu chỉ so sánh hai số, không kiểm đọc nhiệt kế |
| 34 (tr.93) | 5 | Chọn đơn vị đo (`UNIT_CHOICE`, D1) | MODEL → CHECK | Phân biệt đại lượng và đơn vị phù hợp; tiên quyết: 30, 31, 32, 33 | Chọn g cho nước; chọn cm cho khối lượng | Chưa | limited | Chọn đơn vị là CHECK theo 17, CSV ghi MODEL |
| 35 (tr.95) | 5 | So sánh độ dài khác đơn vị (`MIX_LENGTH`, D2) | CHECK | So sánh đại lượng khác đơn vị bằng đổi; tiên quyết: 30 | So sánh số 4 và 38 không đổi đơn vị | Chưa | limited | Cần đổi về cùng đơn vị rồi so sánh |
| 36 (tr.97) | 6 | Nhân số ba chữ số (`MUL_3D`, D2) | CALC | Nhân số ba chữ số với một chữ số có nhớ; tiên quyết: 23 | Quên số nhớ ở hàng chục; sai vị trí hàng trăm | Chưa | yes | Vượt phạm vi 100 của 17 |
| 37 (tr.99) | 6 | Chia số ba chữ số (`DIV_3D`, D2) | CALC | Chia số ba chữ số cho một chữ số; tiên quyết: 26 | Bỏ sót chữ số 0 trong thương; chia sai khi dư giữa chừng | Chưa | yes | Vượt phạm vi 100 của 17 |
| 38 (tr.104) | 6 | Ưu tiên phép tính (`ORDER`, D2) | PLAN | Thứ tự thực hiện phép tính (nhân chia trước, cộng trừ sau); tiên quyết: 23, 26 | Tính từ trái sang phải; bỏ quy tắc nhân trước | Chưa | limited | CSV ghi tiên quyết DIV_4 là chưa hợp |
| 39 (tr.109) | 6 | Tìm số lần (`RATIO`, D1) | PLAN | So sánh số lớn gấp mấy lần số bé; tiên quyết: 12, 26 | Trừ 35−7 thay vì chia; hiểu 'gấp' là cộng | Chưa | yes | Khác SCALE_UP vì biết cả hai lượng |
| 40 (tr.111) | 6 | Gấp lên rồi cộng (`MUL_SUM`, D3) | PLAN | Vận dụng gấp lên rồi cộng; tiên quyết: 24, 2 | Nhầm 'gấp 3 lần' là cộng 3; chỉ tìm một bước | Chưa | yes | Số trong mẫu nhỏ hơn 100 dù đề mục nói đến nghìn |
| 41 (tr.113) | 7 | Kiểm phép chia bằng phép nhân (`CHECK_DIV`, D2) | CHECK | Kiểm tra phép chia bằng phép nhân; tiên quyết: 26, 37 | Kiểm bằng phép chia lại; quên so sánh với số bị chia | Chưa | limited | Đáp án là câu; cần dạng chọn cấu trúc |
| 42 (tr.116) | 7 | Biểu thức có ngoặc (`PARENTHESES`, D2) | CALC | Giá trị biểu thức có ngoặc; tiên quyết: 38 | Bỏ qua ngoặc, tính 6:4 trước; sai thứ tự | Chưa | limited | Cần evaluator biểu thức an toàn |
| 43 (tr.118) | 7 | Độ dài từ đầu đoạn tới trung điểm (`HALF_SEGMENT`, D2) | PLAN | Trung điểm: chia đoạn thành hai phần bằng nhau; chia đôi; tiên quyết: 16, 26 | Lấy 18−2 thay vì chia 2; không biết trung điểm cách đều hai đầu | Chưa | limited | Câu mẫu đủ chữ; hỏi nhận biết riêng với tính toán |
| 44 (tr.120) | 7 | Bớt rồi chia đều (`SHARE_REMAINING`, D3) | PLAN | Bớt rồi chia đều; ôn tổng hợp; tiên quyết: 28, 29, 41 | Chia 45 thay vì bớt 9 trước; bỏ bước | Chưa | yes | Bài ôn chung; CSV chỉ một dạng. Tiên quyết nên là phép chia 6 |

## 4. Đồ thị tiên quyết và mức khó

Đồ thị nằm trong trường `requires` của `curriculum.ts`, chỉ trỏ tới bài có số nhỏ hơn và không vòng. Chuỗi chính: 1 → 2 → 3 → 8; 1 → 4 → 5 → 6 → 9 → 10 → 11 → 12 → 13 → 15; 12 → 24 → 27, 40; 6 → 26 → 37, 39, 41; 5 + 2 → 23 → 36 → 38 → 42. Nhánh hình (16 đến 22) và đo lường (30 đến 35) gần như độc lập với bảng nhân. Mức khó trong CSV: D1 24 bài, D2 16, D3 4 (28, 29, 40, 44). Mọi D chỉ dùng để thảo luận, không gán cho trẻ (theo 21).

## 5. Đối chiếu bộ phân loại hiện có

Hiện có ở `web/lib/math.ts`: ba chủ đề gộp nhóm, tìm phần còn lại, nhóm bằng nhau; hai kỹ năng chọn phép tính và tính kết quả; hai mức (cơ bản, có nhớ hoặc mượn); phép +, −, ×, số nhỏ. Ở 17 có thêm các mẫu PART, CHANGE, COMPARE, GROUP, COMPOSE/TOTAL_TAKE trong phạm vi 100.

| Dạng trong CSV | Hiện hỗ trợ | Thiếu |
|---|---|---|
| Cộng, trừ có nhớ, tìm số chưa biết (bài 2, 3, 8) | Có ở 17 (CHANGE, PART) | Số trừ, số bị trừ chưa biết |
| Bảng nhân, chia (4 đến 6, 9 đến 12, 15) | Nhân (math.ts), chia ở 17 | Chia trong `math.ts`; hai chiều mỗi bảng |
| Nhân, chia số hai, ba chữ số (23, 26, 36, 37) | Không | MUL_2D, MUL_3D, DIV_2D, DIV_3D, ngưỡng phạm vi |
| Gấp, giảm, số lần (24, 27, 39, 40) | Không | SCALE |
| Chia có dư (25) | Từ chối | DIV_REM |
| Hai bước (28, 29, 40, 44) | TOTAL_TAKE ở 17 | MORE_TOTAL, MUL_SUM, SHARE_REMAINING |
| Biểu thức, ngoặc (38, 42) | Không | EXPR |
| Đơn vị đo (30 đến 35) | Không | MEASURE |
| Hình, trung điểm, góc, khối (14, 16 đến 22, 43) | Không | Cần hình; chưa nên bật |

### Mã và rubric từng bước đề xuất bổ sung

| Mã đề xuất | Bài | Bước và rubric |
|---|---|---|
| `PLACE_VALUE` | 1 | READ: chọn giá trị đúng của chữ số trong danh sách |
| `SCALE/UP` | 24, 40 | PLAN: chọn biểu thức × đúng, loại + khi đề có "gấp"; CALC: tích. Hai quan sát độc lập |
| `SCALE/DOWN` | 27 | PLAN: chọn : đúng, loại − khi đề có "giảm đi n lần"; CALC: thương |
| `SCALE/TIMES` | 39 | PLAN: chọn lớn : bé; CALC: số lần, đơn vị là "lần" |
| `DIV_REM` | 25 | CALC thương; CALC số dư; CHECK số dư nhỏ hơn số chia (ba quan sát riêng, không suy lỗi từ đáp án lệch) |
| `COMPOSE/MORE_TOTAL` | 28 | PLAN bước 1 (a + b); CALC s1; PLAN bước 2 (s1 + a); CALC s2. Nếu s1 sai thì s2 chưa đủ điều kiện, cấp s1 đúng rồi hỏi lại |
| `COMPOSE/MUL_SUM` | 40 | Tương tự: nhân rồi cộng |
| `COMPOSE/SHARE_REMAINING` | 44 | Trừ rồi chia đều |
| `MUL_2D`, `MUL_3D`, `DIV_2D`, `DIV_3D` | 23, 26, 36, 37 | CALC chỉ đo biểu thức đã cho. Cờ nhớ hoặc dư giữa chừng quyết định D2. Chưa chẩn đoán sai từng hàng |
| `EXPR/ORDER`, `EXPR/PARENTHESES` | 38, 42 | CHECK: chọn phép tính làm trước; CALC giá trị. Evaluator ngoặc an toàn, không dùng eval |
| `MEASURE/CONVERT`, `MEASURE/ADD`, `MEASURE/SUB`, `MEASURE/COMPARE` | 30 đến 32, 35 | CHECK chọn đơn vị đúng; CALC giá trị cùng đơn vị. Đáp án có đơn vị chuẩn hóa. Câu ngoài tập đơn vị hỗ trợ thì từ chối |
| `UNIT_FRACTION`, `MIDPOINT`, `RIGHT_ANGLE`, `CUBE` ... | 14, 16 đến 22 | Chưa bật; cần hình, bộ câu hỏi trắc nghiệm có cấu trúc và duyệt |

## 6. Bài nào ứng dụng cho hỏi bài ảnh hoặc chữ

- **Nên bật trước (yes, có mẫu ở 17 hoặc gần):** bài 2, 3, 5, 6, 8, 9, 10, 11, 12, 13, 15, 23 (12 bài, cờ `appReady`). Bài 4 cũng ổn nhưng bảng 2 và 5 chưa đủ mẫu.
- **Bật sau khi có mẫu và rubric mới (yes, nhưng thiếu mẫu):** 24, 26, 27, 28, 29, 36, 37, 39, 40, 44.
- **Hạn chế (limited):** bài đo lường 30 đến 35 (cần chuẩn hóa đơn vị), chia có dư (25), biểu thức (38, 42), 7, 19, 41, 43. Hỏi lại khi ảnh thiếu đơn vị.
- **Chưa nên bật (no):** hình học cần hình (14, 16, 17, 18, 20, 21, 22). Ảnh bài hình dễ thiếu số đo hoặc hình, nên trả lời "chưa chấm được" và hỏi lại.

## 7. Đề xuất tuning chính

1. Sửa các cạnh tiên quyết M1 đến M3 trong CSV theo đồ thị `requires`; tách mã nhân và chia (M4).
2. Mở rộng `math.ts` theo thứ tự: chia (hai chiều bảng) → SCALE (24, 27, 39) → hai bước (28, 29, 40, 44) → chia có dư → nhân chia nhiều chữ số → biểu thức → đo lường. Hình học để sau.
3. Thêm đáp án bước vào template PLAN (M6) và chuẩn hóa định dạng đáp án (M10) trước khi nối vào 18, 19.
4. Tách ngưỡng 100 và 1 000 trong evaluator; hiện `math.ts` chỉ có số nhỏ.
5. Bổ sung nhiều mẫu mỗi bài (đặc biệt các bài luyện tập chung) và tập hai sau khi có nguồn; mọi mẫu mới qua giáo viên duyệt.
6. Giữ `appReady` là cờ ứng viên, không phải trạng thái duyệt. Hệ thống thật vẫn dùng ngân hàng đã duyệt theo 17, 19.

## 8. Giới hạn

Chưa mở từng liên kết bài để đọc nội dung; kiến thức nền, lỗi thường gặp, dạng lời văn là đề xuất dựa trên tên bài, mẫu CSV và hiểu biết chung. Chưa đối chiếu bản in. Phần chương trình GDPT 2018 chưa kiểm với văn bản gốc. Tập hai chưa có.
