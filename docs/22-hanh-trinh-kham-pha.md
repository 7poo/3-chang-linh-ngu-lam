# 22 — Đề xuất tính năng: Hành trình khám phá

**Trạng thái:** nghiên cứu và đề xuất cho B01, chưa phải quyết định sản phẩm; cập nhật 20/12/2026. Phạm vi ban đầu: prototype Toán lớp 3 bằng dữ liệu giả. Các quyết định về phạm vi vẫn theo [09](09-decisions-and-open-questions.md).

## Một hành trình mẫu cho bản thử

**Đề xuất thử nghiệm, chưa thêm vào P0.** Dùng đúng một câu chuyện từ hỏi bài đến gia đình. Lấy dữ kiện tổng hợp ở [02](02-prd-mvp.md). Bắt đầu bằng hai nhánh lỗi, sau đó cho trẻ chọn một hoạt động. Mỗi bước đều có lối thoát. Trên điện thoại luôn có cách chạm hoặc chọn thay cho kéo thả.

```mermaid
flowchart TD
    A["Xác nhận đề 42 nhãn, tặng 16"] --> B{"Trẻ chọn cách làm"}
    B -->|"Chọn cộng"| C["Chuyển nhãn sang hộp bạn"]
    B -->|"Chọn trừ, ra 36"| D["Tách 16 thành 10 và 6"]
    C --> E["Tự thử lại hoặc xem cách làm"]
    D --> E
    E --> F["Dấu chân của lượt này"]
    F --> G["Dạy Lạc · tùy chọn"]
    F --> H["Một phút cùng con · tùy chọn"]
    F --> I["Nghỉ"]
```

| Mã | Trải nghiệm và đầu ra | Trường hợp cần chặn |
|---|---|---|
| X1 · Minh họa | A chuyển 16 nhãn từ 42 nhãn, B bớt 10 rồi bớt 6. Bộ hiển thị kiểm tổng hai vùng luôn là 42, có làm lại | Không gán lỗi “quên mượn” từ đáp số. Hiện 26 trước khi trẻ trả lời phải tính là đã lộ kết quả |
| X2 · Dạy Lạc | Mở thẻ **Trò chơi tìm lỗi**. Với 3 hộp, mỗi hộp 4 bút, Lạc đưa cách sai 3 + 4. Cho chọn lỗi, xếp 3 nhóm, xem 4 + 4 + 4 = 12 kể cả khi bỏ qua thử | Chỉ dùng thẻ soạn sẵn đã rà. Khi đóng thẻ bỏ lời giải sai. Không chấm trò chơi thành PLAN/CALC hay tự suy khả năng giải thích |
| X3 · Dấu chân | “Con chọn đúng phép trừ. Con tính lại đúng sau một gợi ý.” Mở lại được bước và mức giúp khi còn quyền. Bài mới hiện ở dòng khác | Không ghép bài khác độ khó thành xu hướng. Xem lời giải trước hoặc dừng thì ghi đúng sự kiện |
| X4 · Một phút cùng con | Gợi ý ba mẹ dùng 12 bút xếp vào 3 hộp, hỏi “Mỗi hộp có mấy bút?”. Đây là hoạt động mở rộng, tách khỏi bài nhân. Nếu chọn chuẩn bị cặp, vào đúng luồng checklist ở [03](03-user-experience.md) | Không tự giao việc hoặc thông báo. Trẻ báo xong và người lớn xác nhận riêng. Không yêu cầu chụp bằng chứng |
| X5 · Giảm dần trợ giúp | Khi có lần tự làm phù hợp, mời thử trước. Nút gợi ý, cách làm và nghỉ vẫn hiện. Thử bằng hai lịch sử giả | Không hạ trợ giúp bắt buộc, không dùng lịch sử khi thiếu quyền. Chưa bật xếp bài thật trước ADR-008 |
| X6 · Vườn | Sau chặng đủ điều kiện ở mục 6, một bông hoa mở lại dấu chân trong tab | Bấm lặp chỉ có một hoa. Nghỉ không mất hoa, không suy năng lực từ số hoa |

**Thứ tự thử.** Làm X1–X3 trước. X4 nối phụ huynh. Tách X5 và X6 thành hai thử nghiệm sau để nhận biết thay đổi nào có ích. Xem [phiếu T01–T14 theo người](23-chia-task.md) và [kịch bản 5 phút](08-evaluation-and-demo.md).

## 1. Ý tưởng

Một chặng học ngắn cho phép trẻ chọn một bài, tự thử hoặc xin hỗ trợ, xem cách làm, rồi chọn làm tiếp hay nghỉ. Sau chặng, một **Dấu chân học tập** tóm tắt hành động thực tế và bước Toán vừa luyện; một chi tiết trong khu vườn xuất hiện để ghi nhận đã tham gia. Không có bảng xếp hạng, streak, tiền ảo hay phạt khi cần hỗ trợ.

**Giả thuyết giá trị:** trẻ có thể dễ bắt đầu, biết lựa chọn hỗ trợ và hiểu mình vừa luyện gì; phụ huynh có một gợi ý đồng hành cụ thể thay vì chỉ hỏi đúng bao nhiêu câu. Cần thử nghiệm để biết giả thuyết có đúng hay không.

**Điểm khác biệt đề xuất:** kết hợp một chặng Toán tiếng Việt ngắn với dấu chân phản ánh mức hỗ trợ và một câu hướng dẫn đồng hành có căn cứ. Bản đồ, nhiệm vụ và trang trí đã tồn tại ở các ứng dụng khác; chưa có cơ sở khẳng định tổ hợp này độc nhất hoặc đột phá về hiệu quả.

## 2. Trải nghiệm một chặng

1. **Chọn:** “Hôm nay con muốn thử 1 bài, 2 bài hay chọn sau?” Mục tiêu tùy chọn, đổi hoặc dừng bất kỳ lúc nào. Một bài gồm hai bước nếu đề có cả chọn phép tính và tính kết quả.
2. **Khám phá:** chọn khu vực “Chọn phép tính” hoặc “Tính kết quả” và một bài mẫu. Các khu vực và nút hỗ trợ luôn mở; không buộc trả lời đúng để tiếp cận trợ giúp.
3. **Thử và hỗ trợ:** trẻ có thể trả lời hoặc bấm “Cho con gợi ý” ngay. Gợi ý đầu hướng chú ý vào quan hệ trong đề, gợi ý tiếp theo cụ thể hơn; nếu vẫn cần, cho xem lời giải và quyền nghỉ. Nội dung phải được kiểm duyệt phù hợp từng bài.
4. **Hiểu:** sau khi trẻ kết thúc, giải thích ngắn bằng đúng dữ kiện của bài. Đề nghị một bài tương đương mới để thử độc lập, nhưng không ép.
5. **Nhìn lại:** ví dụ: “Con đã thử chọn phép tính. Con dùng gợi ý và chọn lại.” Nếu đã xem gợi ý trước khi trả lời, ghi đúng điều đó; nếu bỏ giữa chừng, ghi “Chặng chưa hoàn tất”, không khẳng định đã tự thử hay đã hiểu.
6. **Chọn tiếp hoặc nghỉ:** nếu chặng đủ điều kiện hoàn tất, hiện một bông hoa trang trí. Cho trẻ chọn bài tiếp theo hoặc kết thúc; không đếm ngược, không nhắc mất chuỗi.

**Ví dụ cụ thể:** “Có 3 hộp, mỗi hộp 4 bút. Có tất cả bao nhiêu bút?” Gợi ý 1: “Mỗi hộp có cùng số bút. Con thử xem có bao nhiêu nhóm?” Gợi ý 2: “Có 3 nhóm, mỗi nhóm 4 bút; con có thể viết 4 + 4 + 4.” Giải thích: “3 nhóm, mỗi nhóm 4 bút: 3 × 4 = 12 bút.” Bài tiếp theo đổi ngữ cảnh và số, không coi trả lời sau gợi ý là bằng chứng làm độc lập.

### Dấu chân và người lớn

- Thẻ trẻ xem: kỹ năng/bước cụ thể, hành động đã xảy ra và mức hỗ trợ. Ví dụ: “Con đã chọn phép tính sau một gợi ý.” Không viết “con rất kiên trì” chỉ từ số lần bấm.
- Câu đồng hành mẫu, dựa trên bước đã luyện: “Có thể cùng con dùng các nhóm đồ vật để giải thích vì sao chọn phép nhân.” Đây là gợi ý, không phải yêu cầu kiểm tra hay gây áp lực.
- Trong prototype chỉ hiện thẻ ngay trên thiết bị; có thể cho trẻ chủ động đưa màn hình cho người lớn. Quyền phụ huynh xem dữ liệu trong sản phẩm thật cần thiết kế minh bạch cho trẻ và phù hợp consent; không hứa trẻ có toàn quyền chặn mọi chia sẻ.
- Bấm “Nhờ người lớn giúp” chỉ ghi nhận yêu cầu trên màn hình, không xác nhận người lớn đã nhận hay hỗ trợ. MVP không gửi thông báo.

## 3. Ưu điểm, nhược điểm và cách xử lý

| Đề xuất | Ưu điểm kỳ vọng | Nhược điểm / rủi ro | Cách kiểm tra hoặc giảm rủi ro |
| --- | --- | --- | --- |
| Chặng ngắn, mục tiêu tự chọn | Dễ bắt đầu và dừng; trẻ có quyền chọn | Chia quá nhỏ làm đứt mạch, trẻ chọn theo số lượng thay vì hiểu | Một bài có ngữ cảnh trọn vẹn; thử không đặt mục tiêu; quan sát trẻ có hiểu và biết dừng |
| Gợi ý chủ động, theo mức | Dễ tìm trợ giúp, cho cơ hội sửa | Gợi ý sai/lộ đáp án; trẻ bấm nhanh hoặc ngại xin | Nội dung được duyệt theo bài; luôn có lời giải; thử bài mới độc lập khi trẻ muốn; không phạt hint |
| Dấu chân học tập | Mô tả được bước và mức hỗ trợ; giúp phụ huynh hỏi cụ thể | Có thể biến thành giám sát; dữ liệu ít dễ gây kết luận sai | Chỉ ghi quan sát cần thiết, mô tả chia sẻ rõ ràng; không gán tính cách, trình độ hay xu hướng từ một lượt |
| Khu vườn trang trí | Tạo cảm giác tiến triển nhẹ | Trẻ có thể học thêm chỉ để mở vật phẩm, hoặc hiểu hoa là điểm năng lực | Chỉ một thay đổi nhỏ sau chặng đã kết thúc, không mất khi nghỉ, không khóa bài; kiểm tra trẻ có thấy bị ép |
| Bài tiếp theo theo kỹ năng | Tận dụng dữ liệu để đề xuất bước phù hợp | Gợi ý lặp, sai độ khó, ngân hàng nhỏ; giảm quyền chọn | Nêu lý do ngắn, cho chọn bài khác/nghỉ; có fallback khi hết bài, kiểm duyệt nội dung |
| Phụ huynh đồng hành | Có câu hỏi hỗ trợ thay vì chỉ xem điểm | Phụ huynh có thể biến mục tiêu thành chỉ tiêu | Chỉ đề xuất cách hỗ trợ, không giao KPI, không mặc định chia sẻ toàn bộ hội thoại |

## 4. Bằng chứng và giới hạn

- [EEF: Metacognition and Self-Regulated Learning](https://educationendowmentfoundation.org.uk/education-evidence/guidance-reports/metacognition) tổng hợp bằng chứng về hướng dẫn lập kế hoạch, theo dõi và đánh giá việc học trong nội dung môn học. Đây là cơ sở để thử câu hỏi hướng dẫn trong bài Toán; không chứng minh chỉ thêm nút mục tiêu tạo ra tự học.
- [IES/What Works Clearinghouse: can thiệp Toán tiểu học](https://ies.ed.gov/ncee/wwc/practiceguide/26) khuyến nghị hướng dẫn có hệ thống, biểu diễn cụ thể và dạy giải toán có lời văn. Đây là hướng dẫn cho can thiệp giáo dục; cần tự kiểm tra cách áp dụng trong sản phẩm này.
- [EEF: Feedback](https://educationendowmentfoundation.org.uk/education-evidence/teaching-learning-toolkit/feedback) nhấn mạnh phản hồi cụ thể cho nhiệm vụ và cơ hội sử dụng phản hồi. Điều này hỗ trợ thiết kế gợi ý rồi thử lại, nhưng không chứng minh một câu gợi ý bất kỳ có hiệu quả.
- [Sailer & Homner, phân tích tổng hợp trò chơi hóa](https://link.springer.com/article/10.1007/s10648-019-09498-w) tìm thấy hiệu ứng trung bình tích cực trong các nghiên cứu được tổng hợp; kết quả về động lực và hành vi kém ổn định hơn. Các thiết kế, độ tuổi và bối cảnh khác nhau, nên không thể suy ra khu vườn của repo sẽ cải thiện kết quả.
- [Deci và cộng sự, phân tích phần thưởng và động lực nội tại](https://pubmed.ncbi.nlm.nih.gov/10589297/) nêu rủi ro với một số dạng phần thưởng hữu hình được kỳ vọng. Không thể đồng nhất bông hoa số với tiền hoặc quà; đây là lý do để đo cảm nhận áp lực, không phải bằng chứng rằng hoa gây hại.

## 5. Đối chiếu sản phẩm

| Sản phẩm / nguồn mô tả | Đã có | Bài học cho đề xuất |
| --- | --- | --- |
| [Khan Academy Kids](https://support.khanacademy.org/hc/en-us/community/posts/360015871871-Update-Introducing-Khan-Academy-Kids) | Nhân vật, lộ trình, vật phẩm trang trí và hoạt động cùng người lớn | Nhân vật và trang trí không tự tạo khác biệt |
| [Duolingo ABC](https://abc.duolingo.com/how-we-teach) | Bài ngắn, tiến trình đọc theo nhịp trẻ | Chặng ngắn không phải tính năng mới; đây là sản phẩm đọc, không phải so sánh trực tiếp Toán lớp 3 |
| [Prodigy: Goals and Rewards](https://www.prodigygame.com/main-en/blog/goals-rewards-tool) | Người lớn đặt mục tiêu và phần thưởng | Nên thử trao quyền chọn cho trẻ và quan sát rủi ro biến mục tiêu thành áp lực; chưa có bằng chứng trực tiếp để kết luận về sản phẩm này |
| [Duolingo: Time Spent Learning Well](https://blog.duolingo.com/time-spent-learning-well/) | Mô tả cách điều chỉnh thiết kế để quan tâm thời gian học có chất lượng | Số lượt và thời gian dùng không đủ để kết luận hiệu quả học |

Các trang sản phẩm là nguồn mô tả tính năng của nhà cung cấp, không phải nghiên cứu độc lập về hiệu quả. Khảo sát này không bao quát toàn bộ thị trường.

### Phân biệt hai bản thử

Phần mô tả ở mục 6 nói về bản JavaScript cũ. [Web B01](../web/README.md) đã có 4 mức hỗ trợ, kiểm tra hiểu, Lạc và khu phụ huynh giả lập. [Luồng hiện tại](../web/app/%28child%29/hoi-bai/luyen/flow.ts) khớp nguyên đề với mẫu sau chuẩn hóa. Thử bằng dữ liệu giả trong tab, chưa có nhận dạng ảnh hay AI thật. Kiểm lại trước khi giao việc để tránh xây lại phần đã có.

## 6. Gắn vào repo và MVP

Hiện [math.js](../prototype/math.js) có hai kỹ năng, đề và bài mẫu, `observe()` phân biệt đúng ngay/sửa sau gợi ý, `recommend()` chọn bài theo quy tắc đơn giản. [ui.js](../prototype/ui.js) tự hiện gợi ý sau câu trả lời sai đầu tiên; `log` chỉ nằm trong bộ nhớ tab. Chưa có gợi ý chủ động, vườn, mục tiêu, lưu bền, tài khoản, phụ huynh, OCR hay LLM thật.

Đề xuất một lát cắt B01:

1. Thêm lựa chọn 1 hoặc 2 bài, bỏ qua và dừng; định nghĩa đơn vị đếm là **bài**, không phải mỗi bước hoặc mỗi lần bấm.
2. Thêm nút xin gợi ý và nội dung được soạn cho từng bài; tách lần thử đầu, thời điểm/mức hỗ trợ, kết quả sau hỗ trợ, xem lời giải và trạng thái dừng. Không ghi “độc lập” nếu đã xem gợi ý trước lần đầu.
3. Hoàn tất chặng khi trẻ đã gửi ít nhất một câu trả lời và kết thúc bài hoặc chủ động chọn xem lời giải; chỉ trao một chi tiết trên mỗi bài hoàn tất, kể cả khi đáp án chưa đúng. Dừng trước thời điểm đó không trao chi tiết và không bị phạt. Đây là quy tắc prototype để kiểm tra, không phải đánh giá năng lực.
4. Hiện dấu chân từ các sự kiện thực tế và hai lựa chọn “Bài tiếp theo” / “Nghỉ”. Khi không có bài phù hợp, báo rõ và cho quay về trang chủ.
5. Dùng dữ liệu giả trong tab; làm mới xóa kết quả như hiện tại. Chưa triển khai hồ sơ thật, lưu bền hay chia sẻ phụ huynh trước khi xử lý các phụ thuộc quyền, consent và dữ liệu trong [05](05-data-and-memory.md), [06](06-safety-and-privacy.md), [18](18-learning-data.md).

Thay đổi `observe()` có thể ảnh hưởng kiểm thử và thuật toán gợi ý hiện tại: giữ rõ bằng chứng độc lập, có hỗ trợ, chỉ xem lời giải và bỏ dở; kiểm tra trường hợp xin gợi ý trước lần đầu, thử sai rồi sửa, xin xem lời giải, bấm lặp và dừng. Quy tắc hồ sơ và lịch ôn trong [19](19-practice-ranking.md) là đề xuất đầy đủ hơn, không coi hàm prototype hiện có là đã triển khai chúng.

## 7. Cách kiểm chứng

**Vòng 1 — dữ liệu giả và kiểm thử chức năng:** kiểm tra các nhánh hỗ trợ, không trao trùng hoa, không ghi hành động chưa xảy ra, không mất quyền nghỉ, giải thích/đáp án đúng. Người có chuyên môn Toán rà lại đề và gợi ý.

**Vòng 2 — thử khả dụng có giám sát:** sau khi đáp ứng quy trình đồng ý và an toàn của dự án, mời trẻ thuộc cohort dự kiến cùng người giám hộ; quan sát trẻ có tìm được nút gợi ý/nghỉ, hiểu dấu chân và phân biệt hoa với điểm học hay không. Hỏi mở về cảm giác áp lực; không dùng thời lượng màn hình làm mục tiêu tăng trưởng. Số người và ngưỡng quyết định cần nhóm nghiên cứu chốt trước; đây không phải thử nghiệm chứng minh hiệu quả.

**Vòng 3 — so sánh giả thuyết:** nếu vòng 2 cho kết quả khả dụng, thiết kế so sánh prototype với và không có dấu chân/vườn, cùng bài và gợi ý. Đo bài tương đương làm độc lập sau một khoảng nghỉ định trước, khả năng giải thích, nhu cầu hỗ trợ, cảm giác áp lực và quyền dừng; báo cả kết quả bất lợi. Cần quy trình phân nhóm, cỡ mẫu và tiêu chí do người có chuyên môn đánh giá thiết kế trước. Tách tác động của dấu chân và vườn khi nguồn lực cho phép.

**Chưa thể tuyên bố:** cải thiện điểm số, động lực dài hạn, an toàn cho mọi trẻ, hoặc độc nhất thị trường. Chưa có kết quả thử với trẻ, bằng chứng reviewer nội dung hay phê duyệt phát hành trong tài liệu này.
