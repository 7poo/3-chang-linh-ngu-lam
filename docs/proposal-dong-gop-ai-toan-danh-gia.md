# Báo cáo đóng góp cá nhân cho đề xuất dự án Lạc

## Tóm tắt đóng góp

Tôi phụ trách mảng AI, nội dung Toán và đánh giá trong giai đoạn phát triển bản mẫu Lạc. Phần việc của tôi tập trung vào luồng hỏi bài Toán lớp 3. Tôi đề xuất trải nghiệm **Hành trình khám phá**, rà soát **44 mẫu bài** để chọn phạm vi thử ban đầu, thiết kế **hai ca kiểm thử giả lập** và soạn **quy trình quan sát có đồng ý**. Các đầu ra này giúp nhóm xác định Lạc cần hỗ trợ trẻ ở bước nào, kiểm tra phản hồi có đúng với dữ kiện của đề hay không và chuẩn bị điều kiện trước khi quan sát người dùng. [Phân công mảng AI, Toán và đánh giá](23-chia-task.md#nguoi-c)

## 1. Đề xuất trải nghiệm học tập

Với một bài toán có lời văn, cùng một đáp số sai có thể xuất hiện khi trẻ hiểu sai quan hệ trong đề hoặc khi trẻ đã chọn đúng phép tính nhưng tính nhầm. Hai tình huống cần hai loại hỗ trợ. Tôi đề xuất tổ chức luồng hỏi bài thành một chặng ngắn gồm xác nhận đề, tự thử, xin gợi ý khi cần và nhìn lại bước vừa làm. Trẻ có thể xem lời giải, làm bài tương đương hoặc nghỉ theo lựa chọn của mình.

Trong kịch bản An có 42 nhãn vở và tặng 16 nhãn, nếu trẻ chọn phép cộng, Lạc hướng sự chú ý về số nhãn còn lại sau khi tặng. Nếu trẻ chọn đúng phép trừ nhưng trả lời 36, Lạc gợi ý tách 16 thành 10 và 6 để trẻ thử tính lại. Câu gợi ý hướng dẫn thao tác mà vẫn để trẻ tự tìm kết quả. Khi kết thúc, **Dấu chân học tập** có thể ghi “Con chọn đúng phép trừ và tính lại đúng sau một gợi ý”. Gợi ý dành cho phụ huynh trong **Một phút cùng con** chuyển bước vừa luyện thành một hoạt động ngắn với đồ vật quen thuộc. Đây là các phương án thiết kế để nhóm thử nghiệm. [Đặc tả Hành trình khám phá](22-hanh-trinh-kham-pha.md)

## 2. Rà soát nội dung Toán cho bản mẫu (B01b)

Tôi rà 44 mẫu tham chiếu Toán lớp 3 theo mã bài và dạng toán. Tôi đề xuất phạm vi thử gồm bài tiếng Việt có một câu hỏi, giải bằng một phép tính với số nguyên không âm đến 100. Phép nhân và chia hết giới hạn trong bảng 1–9. Mỗi quyết định giữ, sửa hoặc loại đều có lý do để người kiểm tra đối chiếu. Kết quả sơ bộ gồm **10 mẫu đề xuất giữ** (có cả ca dự phòng và ca từ chối), **2 mẫu đề xuất sửa** và **32 mẫu loại khỏi đợt thử đầu**. [Quy tắc phân loại bài](17-math-assessment.md) · [Bộ mẫu tham chiếu](21-textbook-reference.md)

| Ví dụ trình giáo viên duyệt | Kết quả đối chiếu | Mục tiêu đánh giá |
| --- | --- | --- |
| Có 42 nhãn vở, tặng đi 16 nhãn | `42 − 16 = 26` | Nhận ra tình huống số lượng giảm và tính phép trừ có nhớ. |
| Gộp 23 bút đỏ và 14 bút xanh | `23 + 14 = 37` | Chọn phép cộng để gộp hai phần. Chấp nhận đổi thứ tự hai số hạng. |
| Chia đều 32 bút vào 4 hộp | `32 : 4 = 8` | Nhận ra cần tìm số bút trong mỗi hộp bằng phép chia hết. |
| Xếp 26 bút thành nhóm 4 bút | 6 nhóm đầy, dư 2 bút | Kiểm tra phản hồi khi gặp phép chia có dư, nằm ngoài phạm vi thử đã đề xuất. |

Bốn ví dụ có dữ kiện, đáp án đối chiếu, bước cần quan sát và lý do chọn. Phạm vi chính thức và mức độ phù hợp của từng bài đang chờ nhóm chốt và giáo viên tiểu học duyệt.

## 3. Định nghĩa hành vi và thiết kế ca kiểm thử (B01g)

Tôi tách **chọn biểu thức (PLAN)** và **tính kết quả (CALC)** thành hai bước quan sát. Cách ghi này giúp nhóm kiểm tra Lạc có đưa đúng loại gợi ý ở từng bước hay không. Tôi chuẩn bị hai ca ảnh mô phỏng dưới dạng JSON có phiên bản. Mỗi ca ghi dữ kiện, thao tác theo thứ tự và kết quả mong đợi để nhóm có thể chạy lại cùng kịch bản. [Thiết kế luồng hỏi bài](13-ai-pipeline-design.md)

| Ca kiểm thử | Thao tác giả lập | Hành vi mong đợi |
| --- | --- | --- |
| Đề có đủ dữ kiện | Xác nhận đề, chọn `42 − 16`, nhập 36, xin gợi ý và nhập lại 26. | Chỉ mở bước chọn biểu thức sau xác nhận. Ghi PLAN đúng. Ở bước CALC, giữ riêng kết quả sai lần đầu và đúng sau gợi ý. |
| Đề thiếu số nhãn đã tặng | Đọc ảnh có một số bị che, thử xác nhận khi số vẫn thiếu, rồi chọn dừng. | Chỉ rõ dữ kiện cần bổ sung. Tiếp tục chờ làm rõ khi dữ kiện còn thiếu, kết thúc khi người dùng dừng và ghi nhận 0 bước được chấm. |

Hai ca cung cấp đầu ra chuẩn để kiểm thử việc xác nhận đề, hỏi lại và hỗ trợ theo từng bước. Đáp án chuẩn nằm trong dữ liệu kiểm thử để người kiểm đối chiếu. Lần trả lời sau gợi ý được lưu cùng mức trợ giúp tương ứng, giúp *Dấu chân học tập* mô tả đúng điều đã xảy ra.

## 4. Chuẩn bị quan sát người dùng (B01d)

Tôi soạn lời mời cho người giám hộ, lời giải thích phù hợp với trẻ, mẫu xác nhận trống và danh sách điều kiện trước buổi thử. Quy trình yêu cầu cả người giám hộ và trẻ đồng ý. Người điều phối cần kiểm tra trẻ hiểu cách bỏ qua hoặc dừng trước khi bắt đầu quan sát.

Phiếu dự kiến chỉ ghi mã buổi, mã bước, điểm vướng, mức trợ giúp và kết quả. Quy trình nêu vai trò được xem phiếu, đầu mối tiếp nhận yêu cầu dừng hoặc xóa, và cách lưu riêng xác nhận đồng ý. Nhóm có thể diễn tập nội bộ bằng đề và ảnh giả trong khi chờ duyệt. Buổi quan sát với trẻ chỉ mở sau khi các điều kiện được xác nhận. [Yêu cầu an toàn và quyền riêng tư của dự án](06-safety-and-privacy.md)

## 5. Kết quả kiểm tra và bước tiếp theo

Kiểm tra cục bộ đạt **3/3 ca dữ liệu Python** và **4/4 ca logic của bản mẫu Toán**. Bộ Python kiểm tra liên kết với mẫu nguồn, độ phủ và lý do của bảng rà, cấu trúc ca JSON và kỳ vọng trên hai đề giả. Bộ JavaScript kiểm tra riêng hành vi của bản mẫu, trong đó có giữ lần thử đầu và phân biệt bước chọn phép với bước tính. Kết quả phản ánh tính nhất quán của dữ liệu và logic bản mẫu. Hiệu quả học tập cần được đo với người dùng sau khi quy trình quan sát được duyệt. [Kiểm tra dữ liệu](../tests/test_textbook_reference.py) · [Kiểm tra bản mẫu Toán](../tests/math.test.js)

Ở bước tiếp theo, tôi sẽ dùng phản hồi của giáo viên và người kiểm kỹ thuật để chốt cách chấm chọn biểu thức và tính kết quả (B01h). Sau đó, tôi sẽ đóng gói bộ đề chữ và ảnh giả có phiên bản cho vòng đánh giá luồng đọc đề (B01k). Phần quan sát đang chờ kiểm nội bộ và xác định người có thẩm quyền duyệt quy trình. [Trạng thái bàn giao theo đầu việc](23-chia-task.md#nguoi-c)

### Tệp đối chiếu nội bộ

| Đầu ra | Tệp trong `docs/` |
| --- | --- |
| Bảng rà và bộ ví dụ Toán | `b01-c-math-review.md`, `data/b01-c-template-review.csv` |
| Hai ca kiểm thử bằng dữ liệu giả | `data/b01-c-cases.v1.json` |
| Quy trình và mẫu quan sát | `b01-observation-consent.md` |
| Đề xuất trải nghiệm học tập | [Hành trình khám phá](22-hanh-trinh-kham-pha.md) |
