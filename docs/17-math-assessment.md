# 17 — Phân loại đề Toán và chấm từng bước

**Đề xuất ADR-007 · F15 · B01/B02/B10/B17.** Đầu vào là một câu đã xác nhận theo [13](13-ai-pipeline-design.md). Đầu ra là bản phân loại có phiên bản, các bước có thể quan sát và điều kiện dùng bằng chứng cho [18](18-learning-data.md). Dùng bộ mã nội bộ dưới đây để viết fixture. Chưa công nhận tương đương chuẩn lớp hay duyệt dùng với trẻ.

Tham khảo [21 — Toán 3 tập một](21-textbook-reference.md) để đối chiếu bài học, trang và dạng thử. Nguồn này rộng hơn 11 mẫu đang đề xuất. Không tự mở rộng evaluator theo tên bài học.

## 1. Câu hỏi thiết kế

Khi phụ huynh giao một tờ có ba câu, task của gia đình vẫn là một task. Mỗi câu có một phiên học, mỗi lần sửa có phiên bản đề mới. Mỗi bước trong đề có thể đo một hành vi khác nhau. Chỉ chụp đề, xem lời giải hoặc bấm hoàn thành task đều tạo **0 quan sát năng lực**. Bài ôn có thể không gắn task.

| Trục | Ví dụ cho “An có 42 nhãn vở, tặng 16 nhãn vở. An còn bao nhiêu?” | Dùng để làm gì |
|---|---|---|
| Lớp và phạm vi | G3 thử nghiệm, số tự nhiên đến 100 | Lọc nội dung theo lớp do gia đình khai báo. Không suy từ tuổi hoặc ảnh |
| Chủ đề (topic) | CHANGE, thay đổi số lượng | Nhóm tình huống để chọn ngữ cảnh luyện |
| Dạng (template) | TAKE_END, biết ban đầu và phần bớt, tìm cuối | Xác định quan hệ và vị trí ẩn, kiểm lời giải |
| Kiến thức (concept) | SUB_REGROUP, trừ có mượn | Xác định nội dung phép tính, kiến thức nền cần kiểm riêng |
| Kỹ năng (skill) | PLAN chọn phép tính, CALC tính giá trị | Chấm riêng từng hành vi bằng rubric |
| Chỉ báo (indicator) | CALC.SUB_REGROUP trong G3 | Đơn vị kết luận hẹp, có phiên bản, không quy ra điểm môn |
| Độ khó | D2 do hàng đơn vị 2 < 6 | So sánh trong cùng điều kiện. Không suy độ khó từ lần trẻ làm sai |

Một chủ đề có thể cần nhiều phép tính. Cùng phép trừ xuất hiện ở CHANGE, PART và COMPARE. Với PLAN, dùng concept về quan hệ (ví dụ DECREASE), không gán lỗi SUB_REGROUP. Với CALC, chỉ đo giá trị của biểu thức được chỉ rõ. Gắn các kiến thức liên quan dưới vai trò required. Chỉ concept có vai trò target ở bước thực sự hỏi mới cập nhật hồ sơ.

## 2. Danh mục đề thử và lời giải chuẩn

Giới hạn đề xuất cho lát cắt đầu là tiếng Việt, một câu hỏi, một đơn vị đếm, số nguyên 0–100 cả ở kết quả trung gian, không âm. Nhân hai thừa số 1–9, chia hết là phép ngược của bảng này, mẫu khác 0. Mỗi dòng là một mẫu để người duyệt xây nhiều phiên bản, chưa phải toàn bộ chương trình 8–12 tuổi.

| Topic / template | Ví dụ tổng hợp | Quan hệ và biểu thức cần kiểm | Concept quan hệ cho PLAN | D |
|---|---|---|---|---|
| PART / WHOLE | Có 23 bút đỏ, 14 bút xanh. Tất cả bao nhiêu bút? | toàn bộ = đỏ + xanh, 23 + 14 = 37 | COMBINE | D1 |
| PART / MISSING | Có 42 bút gồm 16 đỏ và số còn lại xanh. Có bao nhiêu bút xanh? | 16 + ? = 42, 42 − 16 = 26 | COMPLEMENT | D2 |
| CHANGE / GIVE_END | Có 27 viên bi, nhận thêm 15. Nay có bao nhiêu? | 27 + 15 = 42 | INCREASE | D2 |
| CHANGE / TAKE_END | Có 42 nhãn vở, tặng 16. Còn bao nhiêu? | 42 − 16 = 26 | DECREASE | D2 |
| CHANGE / TAKE_START | Tặng 16 nhãn vở thì còn 26. Lúc đầu có bao nhiêu? | ? − 16 = 26, 26 + 16 = 42 | REVERSE_CHANGE | D2 |
| COMPARE / GAP | An có 35 que, Bình có 23 que. An hơn Bình mấy que? | 35 − 23 = 12 | DIFFERENCE | D2 |
| COMPARE / SMALLER | An có 35 que, nhiều hơn Bình 12 que. Bình có mấy que? | ? + 12 = 35, 35 − 12 = 23 | FIND_SMALLER | D2 |
| GROUP / TOTAL | 4 hộp, mỗi hộp 6 bút. Tất cả bao nhiêu bút? | 4 × 6 = 24 | EQUAL_GROUPS | D1 |
| GROUP / SHARE | Chia đều 24 bút vào 4 hộp. Mỗi hộp mấy bút? | 24 : 4 = 6 bút mỗi hộp | PER_GROUP | D1 |
| GROUP / COUNT | Xếp 24 bút, mỗi hộp 6 bút. Cần mấy hộp? | 24 : 6 = 4 hộp | GROUP_COUNT | D1 |
| COMPOSE / TOTAL_TAKE | Có 4 hộp, mỗi hộp 6 bút. Tặng 7 bút. Còn mấy bút? | s1 = 4 × 6 = 24, s2 = s1 − 7 = 17 | EQUAL_GROUPS rồi DECREASE | D3 |

**Không phân loại theo từ khóa.** “Tặng” ở TAKE_START cần cộng. “Nhiều hơn” ở SMALLER cần trừ. Hai bài SHARE và COUNT có cùng phép chia nhưng cần trả về đại lượng khác nhau. Đổi tên hoặc đồ vật không tạo dạng mới.

### Cách xác định độ khó có thể tái lập (difficulty-v1)

1. Đối chiếu các vai trò, đơn vị, đại lượng cần tìm với đúng một mẫu đã duyệt. Lưu từng fact_ref và phương trình, kiểm lại bằng evaluator [13](13-ai-pipeline-design.md). Nhiều câu thì cho chọn. Ảnh thiếu chữ số, thiếu dữ kiện hay không phân biệt được đại lượng thì hỏi lại. Ngoài phạm vi như 25 : 4 có dư, đổi đơn vị, nhiều cách hiểu chưa giải quyết thì từ chối chấm. Không đẩy vào D3.
2. Gán concept cho từng CALC bằng toán hạng thực. ADD_REGROUP khi tổng hàng đơn vị ≥10 hoặc tổng hàng chục kể cả nhớ ≥10. SUB_REGROUP khi hàng đơn vị số bị trừ nhỏ hơn số trừ ở hàng tương ứng hoặc hàng chục sau mượn không đủ trừ. Còn lại ADD_BASIC, SUB_BASIC. Xét cả trường hợp có hàng trăm, ví dụ 100 − 1 mượn qua hai hàng, 100 − 100 không mượn. Nhân và chia trong bảng là MUL_TABLE, DIV_EXACT. Lưu lý do dạng mã, ví dụ UNITS_BORROW. Kiểm biên 90 + 10, 100 − 10 và 100 − 1.
3. D3 nếu mẫu hai bước phụ thuộc. Nếu một bước, D2 khi có nhớ/mượn, tìm thành phần chưa biết (MISSING, TAKE_START) hoặc thuộc COMPARE. Còn lại D1. Lưu tất cả lý do đồng thời. D của bước CALC xét riêng phép tính trực tiếp, ví dụ 35 − 23 ở GAP có D1 khi tách phép tính. PLAN xét cấu trúc quan hệ, bỏ cờ nhớ/mượn. Với D3 giữ ngữ cảnh hai bước trong khóa so sánh dù CALC đơn giản.
4. Lưu cả D của đề và D của bước. Dự đoán độ khó dùng cho chọn bài và phân tầng báo cáo. Chỉ so sánh các cơ hội có cùng lớp, chỉ báo, dạng, hai D, cách hỏi, rubric, nhóm tương đương đã duyệt và điều kiện hỗ trợ. Không mặc định mọi bài D2 tương đương.
5. Khi có dữ liệu được phép, kiểm tỉ lệ đúng độc lập lần đầu theo từng mẫu, lớp, cách nhập và khoảng bất định, tách lỗi OCR và bài đã thấy. So với nhận định hai người duyệt. Nếu đảo thứ tự D hoặc thiếu dữ liệu, dừng tự nâng mức, rà lại nguyên nhân và phát hành phiên bản mới. Không đổi nhãn lịch sử tại chỗ.

## 3. Rubric cho một cơ hội quan sát

| Skill | Hỏi gì trước khi lộ đáp án | Đúng khi | Giới hạn suy luận |
|---|---|---|---|
| READ | Chọn đại lượng cần tìm từ danh sách | ID khớp vai trò ẩn | Không chấm nếu UI đã tô sẵn đáp án |
| MODEL | Ghép số vào sơ đồ có ô trống | Gán đúng vai trò, chấp nhận hoán vị phần đối xứng | Không buộc một cách vẽ, ảnh tự do chưa có bộ chấm |
| PLAN | Chọn biểu thức đầy đủ cho bước | Nằm trong tập kế hoạch hợp lệ đã duyệt | Chỉ chọn dấu là format khác, không chứng minh hiểu thứ tự toán hạng |
| CALC | Điền số cho biểu thức hiển thị | Số nguyên khớp evaluator | Không suy con sai quy trình mượn từ số sai |
| CHECK | Chọn đơn vị hoặc phép kiểm ngược theo câu hỏi riêng | ID thuộc đáp án duyệt của tiêu chí đang hỏi | Không chấm khả năng giải thích tự do từ lựa chọn đơn vị |

Khởi đầu chỉ bật PLAN và CALC cho mẫu có đáp án duyệt. READ, MODEL, CHECK cần bộ câu hỏi và review riêng. Mỗi cơ hội có đúng một chỉ báo chính. Không phát sinh năm chỉ báo từ một đáp số. Với cộng, nhân chấp nhận đảo toán hạng cùng ý nghĩa. Không đảo trừ, chia. Biểu thức tương đương ngoài tập chấp nhận chuyển review, không gán sai. Chuỗi rỗng, lỗi định dạng, nhiều đáp án hay phản hồi mơ hồ cho nhập lại, không tính một lần sai.

**Tránh lỗi dây chuyền.** Khi trẻ chọn 42 + 16 rồi tính 58, chỉ ghi PLAN sai. Tách câu mới “Con tính 42 − 16 được bao nhiêu?” để quan sát CALC. Việc cấp biểu thức là điều kiện của format CALC_GIVEN, đồng thời đã lộ PLAN. Nếu đã cho biết cả kết quả thì không còn lần CALC độc lập. Với TOTAL_TAKE, nếu s1 sai thì s2 chưa đủ điều kiện. Có thể cấp s1 đúng và hỏi lại s2 dưới format GIVEN_INTERMEDIATE, không gộp với tự giải chuỗi. Hai lời giải hợp lệ cần hai đường được duyệt, không ép mọi trẻ theo đường đầu tiên.

### Quy tắc xác định kết quả

- Server sắp sự kiện theo sequence của phiên. Hỗ trợ gắn đúng phạm vi bước bị ảnh hưởng, lấy mức cao nhất đã hiển thị trước lần nộp theo thứ tự none < orientation < concrete_hint < worked_example < explained_solution ở [13](13-ai-pipeline-design.md). Lộ trực tiếp đáp án của tiêu chí tương đương explained_solution cho tiêu chí đó. Không đặt lại mức khi tải lại trang.
- Lần trả lời chấm được đầu tiên trước mọi hỗ trợ là initial = correct hoặc incorrect. Nếu đã xem gợi ý trước khi thử, initial = unobserved. post_support là kết quả lần chấm được cuối sau hỗ trợ, mặc định unobserved. Giữ từng lượt trong phạm vi lưu cho phép. Tự sửa không hint có thể ghi riêng, không thay đổi initial. Không nộp, bỏ qua, ngắt mạng hoặc chỉ xem mẫu không tạo sai.
- Nếu có initial, chỉ nó được dùng để đếm cơ hội độc lập. Lần đúng sau gợi ý được mô tả riêng. Chỉ làm sau hỗ trợ mạnh không dùng để tăng mức. Quan sát sai do lỗi hệ thống bị loại. Mức none chỉ nói không nhận hỗ trợ được ghi trong ứng dụng.
- Đề chụp/nhập đã xác nhận, map duy nhất và kiểm được chỉ là bằng chứng hỗ trợ. Bài ngân hàng đã duyệt dùng cho cơ hội so sánh. Bài chụp không được tự động đưa vào ngân hàng chung.

## 4. Kiểm định nội dung và bàn giao

Mỗi release cần lớp, tham chiếu yêu cầu cần đạt kèm vị trí nguồn, phạm vi số, phiên bản mẫu, biểu thức và các biến thể chấp nhận, bước phụ thuộc, lý do D, rubric, distractor, nhóm tương đương, nhóm chống lặp, người duyệt và ngày duyệt. Người soạn tạo bản nháp, chuyên gia Toán đối chiếu chương trình, chuyên gia đo lường rà bằng chứng và khả năng so sánh. Bất đồng chuyển sửa, không phát hành tự động. Thu hồi item lỗi theo [18](18-learning-data.md). Chưa có mapping chương trình đã duyệt trong repo.

Gợi ý xây bộ đề theo cấu trúc tình huống dựa trên hướng dạy toán lời văn của [IES/WWC, 2021](https://ies.ed.gov/ncee/wwc/Docs/PracticeGuide/WWC-PraxGuide-Elementary-Math-Summary-508c.pdf). Mã, mức D và các quy tắc ở đây là giả thuyết thiết kế của dự án. Cơ sở diễn giải hồ sơ xem [15](15-learning-profile.md).
