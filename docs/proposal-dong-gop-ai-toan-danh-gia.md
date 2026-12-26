# Proposal Lạc — Đóng góp về AI, Toán và đánh giá

Tôi phụ trách phần AI, Toán và đánh giá cho luồng hỏi bài của Lạc, trợ lý tiếng Việt dành cho trẻ 8–12 tuổi. Trong giai đoạn bản mẫu, tôi chọn nội dung Toán lớp 3, định nghĩa hành vi cần kiểm thử khi Lạc hướng dẫn trẻ, và chuẩn bị quy trình quan sát có đồng ý. Mục tiêu là giúp trẻ tự thử từng bước và ghi nhận cụ thể bước trẻ đã làm được, mức hỗ trợ đã dùng.

## Công việc đã thực hiện

**Rà soát bộ mẫu Toán lớp 3 (B01b).** Tôi rà 44 mẫu cho đợt thử đầu, đề xuất giữ 10 mẫu gồm cả ca dự phòng và ca từ chối, sửa 2 mẫu và loại 32 mẫu khỏi phạm vi thử ban đầu. Tôi soạn bốn ví dụ để duyệt: trừ có nhớ, gộp hai nhóm, chia đều và chia có dư để kiểm tra cách hệ thống xử lý đề ngoài phạm vi. Mỗi ví dụ có đáp án, phép tính hợp lệ, bước cần đánh giá, lý do phân loại độ khó và nguồn đối chiếu. [Tài liệu nguồn của bộ mẫu](21-textbook-reference.md)

**Thiết kế ca kiểm thử cho luồng hỏi bài (B01g).** Tôi tạo hai ca ảnh mô phỏng trong JSON có phiên bản, ghi dữ kiện đầu vào và hành vi mong đợi ở từng bước. Với bài `42 − 16`, ca thử tách bước chọn biểu thức (PLAN) khỏi bước tính kết quả (CALC). Trẻ chọn đúng phép trừ, tính lần đầu ra 36 rồi tính lại được 26 sau gợi ý tách 16 thành 10 và 6. Ca thử giữ cả kết quả lần đầu và kết quả sau hỗ trợ. Với đề bị che một số, hành vi mong đợi là hỏi lại dữ kiện, cho trẻ nhập lại hoặc dừng, và ghi nhận 0 bước được chấm.

**Soạn quy trình quan sát có đồng ý (B01d).** Tôi chuẩn bị lời mời, cách giải thích mục đích và quyền dừng cho trẻ, mẫu xác nhận trống và danh sách việc cần kiểm trước buổi quan sát. Quy trình yêu cầu xác nhận của cả người giám hộ và trẻ, quy định ai được xem dữ liệu, chỉ ghi dữ liệu cần thiết, và mô tả cách dừng, rút lại đồng ý hoặc xóa dữ liệu theo yêu cầu.

**Đề xuất trải nghiệm Hành trình khám phá.** Tôi soạn luồng học ngắn để trẻ tự thử, xin gợi ý, xem cách làm hoặc nghỉ. Cuối lượt, *Dấu chân học tập* tóm tắt bước trẻ đã làm và mức trợ giúp đã dùng. Hoạt động *Một phút cùng con* gợi ý một việc nhỏ để phụ huynh thực hành cùng trẻ. Tôi dùng bài 42 nhãn vở, tặng đi 16 nhãn, để minh họa cách hỗ trợ khi trẻ chọn sai phép tính hoặc chọn đúng phép trừ nhưng tính sai. Đây là đề xuất trải nghiệm để nhóm xem xét cho bản mẫu. [Hành trình khám phá](22-hanh-trinh-kham-pha.md)

## Kết quả kiểm tra và trạng thái bàn giao

Kiểm tra cục bộ đạt **3/3 bài test dữ liệu Python** và **4/4 bài test của bản mẫu Toán**. Các kiểm tra xác nhận bảng rà khớp 44 mẫu nguồn, ca JSON ghi đúng dữ kiện và kết quả mong đợi, và logic bản mẫu giữ được kết quả lần đầu khi có hỗ trợ. Các lượt chạy này dùng dữ liệu giả. [Test dữ liệu](../tests/test_textbook_reference.py) · [Test bản mẫu Toán](../tests/math.test.js)

Bộ ví dụ đang chờ kiểm tra kỹ thuật và giáo viên tiểu học duyệt. Hai ca JSON đang chờ kiểm tra đầu ra. Quy trình quan sát đang chờ kiểm nội bộ và xác định người có thẩm quyền phê duyệt trước khi mời người tham gia. Bước tiếp theo của phần tôi phụ trách là dùng kết quả duyệt để chốt cách chấm PLAN/CALC và mở rộng bộ ca đánh giá cho luồng đọc đề. [Bảng phân công và trạng thái](23-chia-task.md#nguoi-c)

Các bản làm việc dùng để đối chiếu gồm `b01-c-math-review.md`, `data/b01-c-template-review.csv`, `data/b01-c-cases.v1.json` và `b01-observation-consent.md` trong thư mục `docs/` của workspace.
