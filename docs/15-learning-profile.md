# 15 — Hồ sơ năng lực học tập và theo dõi tiến bộ

**Trạng thái:** Đề xuất cho MVP; cần chuyên gia Toán/đo lường giáo dục rà soát nội dung, task bank và cách diễn giải trước khi dùng với trẻ thật. Đây là công cụ hỗ trợ học tập mang tính hình thành (formative), không phải bài kiểm tra chuẩn hóa, chẩn đoán hay xếp loại.

## 1. Mục đích

Giúp trẻ hiểu mình đã làm được gì, đang luyện thêm điều gì và thử bước nào tiếp theo. Giúp phụ huynh xem tiến trình dựa trên ví dụ/bằng chứng cụ thể qua thời gian. Mỗi nhận định phải cho biết **năng lực nào, trên dạng bài nào, với mức hỗ trợ nào, từ những lần quan sát nào**.

Tên dùng trong ứng dụng: **Hồ sơ năng lực và tiến bộ học tập**. Không hiện một “điểm năng lực tổng” hoặc kết luận trẻ giỏi/yếu toàn diện. Mọi trạng thái đều có thể thay đổi khi có bằng chứng mới.

## 2. Khung tham chiếu

Hồ sơ MVP không áp dụng một khung tổng quát để đánh giá mọi mặt của trẻ. Trước hết, hồ sơ chỉ phản ánh các năng lực toán học mà ứng dụng có thể quan sát trong phạm vi bài toán đang hỗ trợ.

- Chương trình GDPT 2018 của Việt Nam xác định năm thành phần năng lực toán học: **tư duy và lập luận toán học; mô hình hóa toán học; giải quyết vấn đề toán học; giao tiếp toán học; sử dụng công cụ, phương tiện học toán**. Dùng chương trình Việt Nam để xác định nội dung, yêu cầu theo lớp và cách gọi năng lực phù hợp với môi trường học của trẻ.
- Báo cáo *Adding It Up: Helping Children Learn Mathematics* của National Research Council mô tả năm thành tố đan xen của năng lực toán học: **hiểu biết khái niệm; thành thạo quy trình; năng lực chiến lược; lập luận thích ứng; khuynh hướng học toán tích cực**. Báo cáo áp dụng cho giai đoạn pre-K đến lớp 8. Dùng các thành tố này làm cơ sở lý thuyết để thiết kế bằng chứng, không coi chúng là một thang đo có sẵn hay thang điểm chuẩn hóa cho ứng dụng.
- Bản thân khung phân loại không chứng minh rằng sản phẩm đo chính xác năng lực của từng trẻ. Việc diễn giải kết quả cá nhân cần đủ bằng chứng; hồ sơ chỉ dùng để hỗ trợ học tập và đề xuất hoạt động.

Nguồn tham chiếu:

1. Bộ Giáo dục và Đào tạo, [Chương trình giáo dục phổ thông 2018 — Chương trình tổng thể](https://moet.gov.vn/content/tintuc/Lists/News/Attachments/8421/chuong-trinh-tong-the-ctgdpt-2018.pdf), phần Giáo dục Toán học.
2. National Research Council, [Adding It Up: Helping Children Learn Mathematics](https://nap.nationalacademies.org/catalog/9822/adding-it-up-helping-children-learn-mathematics), 2001, DOI: 10.17226/9822.
3. Harris, Adie & Wyatt-Smith, [Learning Progression-Based Assessments: A Systematic Review of Student and Teacher Uses](https://doi.org/10.3102/00346543221081552), *Review of Educational Research*, 2022.
4. National Research Council, [Measuring What Counts: A Conceptual Guide for Mathematics Assessment](https://nap.nationalacademies.org/catalog/2235/measuring-what-counts-a-conceptual-guide-for-mathematics-assessment), DOI: 10.17226/2235.

## 3. Phạm vi năng lực đo trong MVP

Ứng dụng chỉ cập nhật năng lực khi task được thiết kế để tạo bằng chứng cho năng lực đó. Một câu trả lời đúng/sai không đại diện toàn bộ năng lực. Mỗi mục dưới đây là **năng lực cụ thể trong một miền bài toán**, không phải nhãn về trí thông minh hay năng lực cố định.

| Năng lực hiển thị cho gia đình | Bằng chứng cần quan sát | Liên hệ khung |
|---|---|---|
| Hiểu đề | Xác định dữ kiện, câu hỏi và quan hệ được nêu; phát hiện thông tin thiếu | Giao tiếp toán học; hiểu biết khái niệm |
| Biểu diễn tình huống | Chuyển lời văn thành phép tính, sơ đồ hoặc mô hình đơn giản phù hợp | Mô hình hóa; hiểu biết khái niệm |
| Chọn cách giải | Chọn phép tính/chiến lược phù hợp và giải thích lựa chọn khi task yêu cầu | Giải quyết vấn đề; năng lực chiến lược |
| Thực hiện phép tính | Tính đúng trong phạm vi số học đã kiểm chứng; dùng quy trình phù hợp | Thành thạo quy trình |
| Giải thích và kiểm tra | Giải thích bước làm, kiểm tra kết quả với câu hỏi/đơn vị/dữ kiện | Tư duy và lập luận; lập luận thích ứng |

**Chưa đo trong MVP:** sử dụng công cụ toán học ngoài màn hình; năng lực Toán tổng thể; đọc hiểu chung; sự chăm chỉ/động lực/khuynh hướng học toán; kỹ năng sống; trí thông minh, cảm xúc, chú ý hay tính cách. “Giao tiếp toán học” chỉ phản ánh phần giải thích toán trong task được thiết kế; lỗi chính tả, tốc độ gõ, giọng nói hoặc việc trẻ chọn không giải thích không được tính là yếu Toán.

Năm thành tố của *Adding It Up* đan xen, không quy đổi máy móc một-một sang các năng lực của chương trình Việt Nam. Khuynh hướng học toán tích cực không suy ra từ số lần mở ứng dụng, streak, thời gian trò chuyện hoặc việc trẻ xin gợi ý; để ngoài điểm hồ sơ MVP. Nếu sau này muốn đo thái độ, cần tự nguyện khai báo bằng công cụ phù hợp và một thiết kế đánh giá riêng.

## 4. Thu thập và diễn giải bằng chứng

### Nguồn bằng chứng

#### Đặc tả dùng khi viết code

Áp dụng [17](17-math-assessment.md) để tách chỉ báo, kiến thức, chủ đề và độ khó. [18](18-learning-data.md) quy định phiên bản, lưu và xóa. [19](19-practice-ranking.md) quy định cách đếm, trạng thái và thuật toán ôn. Kiểm tra bằng [20](20-learning-harness.md). Ngưỡng thử nghiệm chỉ có giá trị với dữ liệu giả khi chưa được duyệt.

#### Phạm vi bản thử B01 hiện có

Mở [bản thử di động](../prototype/index.html) bằng trình duyệt. Dữ liệu giả lập lớp 3, bốn đề rõ, một đề thiếu dữ kiện và 11 bài luyện. Chưa chốt lớp, độ khó hay quy tắc xếp bài.

1. Tách từng đề trên ảnh, để trẻ chọn và xác nhận phần chữ. Gắn phiên bản đề, lớp, chủ đề, kiến thức cần dùng, độ khó kèm lý do và kỹ năng quan sát được ở từng bước. Nếu sửa đề, phân loại lại. Chỉ dùng kết quả đã kiểm theo rubric. Đề chưa rõ hoặc ngoài danh mục thì dừng và cho sửa hoặc chụp lại.
2. Ví dụ ảnh B thuộc chủ đề tìm phần còn lại, cần phép trừ có mượn vì 2 nhỏ hơn 6 ở hàng đơn vị của 42 − 16. Quan sát riêng việc chọn dấu và tính. Nếu trẻ chọn đúng dấu nhưng tính sai, chỉ ưu tiên luyện tính. Chưa có bước kiểm riêng về mượn thì chưa thể kết luận trẻ sai vì mượn.
3. Trong bản thử, mỗi lần trả lời xong một bước sẽ cập nhật lịch sử phiên và tính lại gợi ý. Với từng tổ hợp kỹ năng, kiến thức, chủ đề và mức khó, lấy lần gần nhất của tối đa hai đề khác nhau. Ưu tiên nhóm có nhiều lần cần gợi ý hơn, nếu bằng nhau ưu tiên nhóm vừa cần hỗ trợ, sau đó xét độ gần đây. Chọn bài chưa làm ở bước đó cùng tổ hợp. Khi hết bài thì dừng đề xuất cho nhóm đó. Đây là cách sắp bài thử nghiệm, không dùng làm ngưỡng kết luận năng lực.
4. Khi mở rộng ngân hàng, cần tách các chủ đề dùng chung phép tính và các kiến thức trong cùng chủ đề. Chỉ gợi ý ôn kiến thức nền khi có quan sát trực tiếp tương ứng. Trước khi lưu thật cần kiểm quyền, đồng ý cho hồ sơ, phiên bản phân loại, khả năng báo sai và tính lại khi xóa bằng chứng.

#### Điều kiện sử dụng

1. Tạo **task bank nhỏ có chủ đích**, bám nội dung/yêu cầu phù hợp lớp học và các năng lực ở bảng trên. Mỗi task có grade band, dạng bài, độ khó đã review, kỹ năng mục tiêu, đáp án/các cách giải hợp lệ và rubric.
2. Dùng các bài tập trẻ tự chụp/nhập làm bằng chứng hỗ trợ khi đề đã được trẻ xác nhận và người đánh giá/validator xác nhận đúng phạm vi. Bài tập tùy ý không mặc định tương đương về độ khó hoặc cấu trúc.
3. Khi cần theo dõi tiến trình một năng lực, dùng câu hỏi luyện ngắn hoặc phiên kiểm tra hình thành được gắn nhãn rõ. Trẻ/phụ huynh biết kết quả được dùng để cập nhật hồ sơ; không kiểm tra ngầm trong mọi cuộc trò chuyện.
4. Với mỗi cơ hội, lưu kết quả ban đầu trước gợi ý và thay đổi sau gợi ý riêng. Kết quả sau khi được làm mẫu không được ghi là trẻ tự làm độc lập.
5. Bài có lỗi đọc ảnh, đề chưa xác nhận, dữ kiện ngoài phạm vi hoặc đáp án hệ thống không kiểm được bị loại khỏi tính toán hồ sơ; có thể ghi sự kiện lỗi kỹ thuật riêng.

### Bản ghi quan sát

Mỗi quan sát gắn với:

- child_id, competency_id, competency/framework version;
- task_id/problem_version, nguồn và grade band/độ khó đã review;
- tham chiếu lượt thử đầu và kết quả có cấu trúc theo tiêu chí rubric, không sao chép câu trả lời tự do vào snapshot;
- mức hỗ trợ trước khi hoàn thành: tự làm / sau gợi ý định hướng / sau gợi ý cụ thể / sau ví dụ hoặc lời giải;
- thời điểm, nguồn bằng chứng, model/prompt/validator version nếu AI tham gia trích xuất;
- trạng thái bằng chứng: đủ dùng, cần người rà soát, không dùng được và lý do.

Không lưu “confidence 0.93” do model tự báo như xác suất năng lực. Mức chắc chắn của hồ sơ được thể hiện bằng số/chất lượng quan sát hợp lệ, phạm vi task và trạng thái “chưa đủ dữ liệu”; cách tính mức bằng chứng phải được đánh giá riêng.

### Quy tắc cập nhật

- Không kết luận một kỹ năng từ một câu trả lời. Thu thập nhiều cơ hội khác nhau và chỉ so sánh các task tương đối tương đương, nhắm cùng kỹ năng/grade band và điều kiện hỗ trợ đã ghi.
- Hệ thống giữ các lần quan sát riêng. Bản tổng hợp không ghi đè lịch sử; mỗi lần cập nhật lưu thời điểm, window, rule/version, số bằng chứng và refs.
- Ngưỡng số lần tối thiểu và tiêu chí ổn định **chưa chốt**. Chuyên gia thiết kế task bank/rubric, chạy thử với người chấm, kiểm độ ổn định và khác biệt theo tuổi/định dạng trước khi gán nhãn năng lực. Trước khi đạt ngưỡng, chỉ hiện hoạt động đã quan sát và “chưa đủ dữ liệu”.
- Nếu bằng chứng mâu thuẫn, task quá khác nhau hoặc chỉ có kết quả sau hỗ trợ mạnh, giữ trạng thái chưa kết luận; giải thích điều còn thiếu, không ép thành một điểm.
- Nêu cơ hội luyện tiếp gắn với kỹ năng cụ thể, ví dụ “thử xác định câu hỏi cần tìm trước khi chọn phép tính”. Không đưa chẩn đoán hoặc khẳng định AI biết nguyên nhân tâm lý.

## 5. Cách hiển thị và lịch sử

### Trẻ xem

Một thẻ cho mỗi kỹ năng có ba trạng thái ngôn ngữ dễ hiểu:

- **Con đã thể hiện được trong các bài gần đây** — nêu ví dụ và điều kiện/mức trợ giúp.
- **Con đang luyện thêm** — nói kỹ năng cụ thể, gợi ý một hoạt động tiếp theo.
- **Chưa đủ lần thử để kết luận** — giải thích hồ sơ sẽ đầy đủ hơn khi có thêm task phù hợp.

Tên và tiêu chí trạng thái phải được thử với trẻ trước khi chốt. Không dùng huy hiệu “giỏi/yếu”, thứ hạng, phần trăm so với trẻ khác hoặc lời khen gắn với danh tính (“con là thiên tài toán”).

### Phụ huynh xem

Phụ huynh có thể xem cùng các trạng thái, ví dụ bằng chứng, số lần thử đủ điều kiện, thời điểm, grade band/độ khó, mức gợi ý, task bị loại và lý do tổng hợp. Có bộ lọc thời gian và lịch sử theo kỹ năng; có cách báo kết quả không đúng/ngữ cảnh khác. Không mặc định công khai toàn bộ hội thoại hoặc ảnh bài tập chỉ vì có hồ sơ.

### Biểu diễn tiến bộ theo thời gian

- Lịch sử có thể ghi mỗi lần luyện để gia đình biết ngày nào trẻ đã thực hành gì.
- Biểu đồ xu hướng chỉ so task tương đương và hiển thị khoảng thời gian đủ quan sát; không tuyên bố “tốt lên từng ngày” từ các task khác nhau hoặc một lần làm đúng.
- Khi dữ liệu còn ít, hiển thị các ví dụ có ngày và mức hỗ trợ thay vì điểm/đường xu hướng.
- Thành công sau gợi ý là tiến bộ về bước trẻ làm được khi có trợ giúp; không đánh đồng với làm độc lập. Có thể đồng thời hiển thị cả hai để phụ huynh biết cách hỗ trợ phù hợp.

## 6. Nguyên tắc diễn giải cho gia đình

Hồ sơ mô tả **bằng chứng trong các nhiệm vụ ứng dụng đã quan sát**; không phải phán quyết về con. Dùng “đã thể hiện ở dạng bài…” và “đang cần luyện thêm…”, tránh “trẻ yếu toán”, “lười”, “mất tập trung”. Không dùng để xếp lớp, tuyển chọn, chẩn đoán hoặc so sánh anh chị em.

Dịch vụ chọn bài theo quy tắc đã duyệt. Trẻ và cha mẹ chọn làm hay không. Parent view và child view cùng một nguồn dữ liệu, copy có thể khác theo tuổi nhưng không giấu cho trẻ biết phụ huynh được xem phần nào. Thu hồi/xóa theo consent và quy trình ở 05–06; xoá nguồn làm mất hiệu lực những kết luận phụ thuộc nguồn đó.

## 7. Kiểm chứng trước khi bật

1. Chuyên gia Toán tiểu học rà soát mapping chương trình, grade band, task bank, đáp án và rubric.
2. Chuyên gia đo lường/đánh giá rà soát cách suy luận từ quan sát sang trạng thái; khung tốt không tự làm chỉ số hợp lệ.
3. Thử suy nghĩ thành tiếng/usability với trẻ theo nhóm tuổi; kiểm tra trẻ hiểu trạng thái, không bị nản hoặc hiểu thành xếp loại.
4. Đánh giá tính nhất quán của người chấm/AI trên các ví dụ; review sai lệch do extraction/OCR, ngôn ngữ, nhóm tuổi, đáp ứng sau gợi ý và dạng bài. Sửa task/rubric trước khi mở rộng.
5. So profile với đánh giá/nhận xét giáo viên chỉ khi có cơ sở, đồng ý phù hợp và một kế hoạch nghiên cứu rõ; không dùng tương quan nhỏ làm tuyên bố chuẩn hóa.
6. Theo dõi hậu quả: trẻ tránh bài khó, phụ huynh gây áp lực, hồ sơ mâu thuẫn với trải nghiệm lớp học. Có nút phản hồi, tắt cập nhật profile hoặc ẩn profile trong lúc điều tra.
7. Chỉ mô tả là “được xây dựng dựa trên khung tham chiếu” sau khi hoàn tất mapping và review. Chỉ gọi một phép đo là chuẩn hóa/đã kiểm định khi có bộ công cụ, quy trình, dữ liệu đại diện và bằng chứng validity/reliability phù hợp cho đúng mục đích/use case.

Đánh giá theo learning progressions có bằng chứng hỗ trợ cho sử dụng hình thành trong lớp học, nhưng bằng chứng cho sử dụng tổng kết/accountability còn hạn chế; ứng dụng vì vậy giới hạn hồ sơ vào mục đích hỗ trợ học tập, không đưa quyết định điểm số hay xếp loại.

## 8. Ranh giới phát hành

MVP có thể phát hành phần **nhật ký quan sát có nguồn + hồ sơ trạng thái chưa kết luận** sau khi test UX/quyền dữ liệu đạt. Tự động gán nhãn “đã thể hiện ổn định” hoặc biểu đồ xu hướng cần ngưỡng và rubric đã được kiểm tra. Nếu chưa có nội dung task bank và reviewer phù hợp, chỉ hiển thị lịch sử task/hỗ trợ, chưa kết luận năng lực.
