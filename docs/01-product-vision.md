# 01 — Tầm nhìn và chiến lược sản phẩm

## Tầm nhìn

Trở thành AI Companion tiếng Việt giúp trẻ 8–12 tuổi chủ động hơn trong học tập và sinh hoạt, biết tìm hỗ trợ khi gặp khó khăn và tạo điều kiện để gia đình đồng hành đúng lúc.

Sản phẩm giúp trẻ **hiểu việc cần làm, thực hiện từng bước và dần tự làm được**. Tương tác có thể bắt đầu từ chính trẻ hoặc từ nhiệm vụ phụ huynh giao. Một nhân vật AI nhất quán tạo trải nghiệm thân thiện, không thay thế quan hệ với người thật.

## Vấn đề và người dùng

| Người dùng | Nhu cầu | Giả thuyết cần kiểm chứng |
| --- | --- | --- |
| Trẻ | Hỏi khi không hiểu bài hoặc không biết làm một việc | Ngại hỏi lại, câu trả lời thông thường khó hiểu, thiếu bước tiếp theo |
| Phụ huynh | Hỗ trợ đúng lúc, giao việc vừa sức, thấy chỗ con cần giúp | Tốn thời gian nhắc, dễ làm thay, khó biết mức trợ giúp con cần |
| Người mua | Phụ huynh/người giám hộ | Sẵn sàng trả phí khi giá trị rõ hơn công cụ hỏi đáp và việc nhắc thủ công |

Trẻ là người trực tiếp nhận hỗ trợ; phụ huynh là người quản lý tài khoản, phối hợp và quyết định chi trả. Không mặc định phụ huynh muốn đọc toàn bộ hoạt động riêng của trẻ. MVP hỗ trợ một tài khoản phụ huynh cho một hoặc nhiều hồ sơ trẻ.

## Lời hứa và trụ cột

> Khi con không biết phải làm thế nào, AI giúp con hiểu và thử bước tiếp theo; ba mẹ biết chỗ nào cần đồng hành.

1. **Hỗ trợ vừa sức:** hỏi chỗ vướng, chia nhỏ, tăng gợi ý khi cần, kiểm tra hiểu.
2. **Trẻ chủ động:** yêu cầu hỗ trợ tự khởi tạo, không phải chờ phụ huynh giao việc.
3. **Phối hợp gia đình:** nhiệm vụ, tiến độ, yêu cầu hỗ trợ và phản hồi được kết nối bằng thông tin có nguồn.
4. **Tiến bộ có bằng chứng:** trẻ và phụ huynh xem kỹ năng cụ thể đã thể hiện, đang luyện và lịch sử nhiệm vụ; không quy trẻ thành một điểm tổng.
5. **Liên tục:** hồ sơ khai báo và ngữ cảnh phù hợp giúp hỗ trợ; chỉ mở rộng bộ nhớ suy ra khi có bằng chứng giá trị, quyền phù hợp và cơ chế sửa/xóa.

## Hai điểm vào, một vòng lặp

| Điểm vào | Ví dụ | Kết quả |
| --- | --- | --- |
| Trẻ chủ động | Chụp bài tập toán; hỏi cách sắp xếp cặp | Nhận hướng dẫn, thử thực hiện, có thể báo cần người lớn |
| Phụ huynh chủ động | Giao chuẩn bị cặp, hoặc làm bài tập đã giao | Trẻ nhận việc; gia đình thấy tiến độ và phản hồi tương ứng |

Hỏi bài độc lập không buộc tạo task. Nếu được giao làm bài, phiên hỏi bài có thể liên kết với task đó. Báo hoàn thành nhiệm vụ và hoàn tất phiên hướng dẫn là hai sự kiện khác nhau.

Giá trị sử dụng thường ngày đến từ nhu cầu tự nhiên của trẻ và sự phối hợp có ích của gia đình. Không dùng thời gian trò chuyện, streak hoặc mức gắn bó cảm xúc với AI làm chỉ số thành công.

## Phạm vi theo giai đoạn

| Giai đoạn | Giả thuyết chính | Năng lực |
| --- | --- | --- |
| Khám phá / prototype | Trẻ có thể tự yêu cầu giúp, hiểu phản hồi; phụ huynh hiểu cách phối hợp | Prototype nhân vật, thử text/vision, một luồng học và một checklist |
| MVP | Hỗ trợ bài tập là điểm vào có giá trị; vòng lặp gia đình hữu ích | Text/ảnh toán tiếng Việt phạm vi hẹp, hướng dẫn từng bước, hồ sơ tiến bộ toán trong miền đã đánh giá được, giao việc, một luồng sinh hoạt mẫu, tiến độ/phản hồi |
| Giai đoạn 2 | Gia đình cần nhiều tình huống và hỗ trợ nhất quán | Nhiều môn/danh mục sinh hoạt, nhiệm vụ lặp, cá nhân hóa có kiểm chứng, đề xuất bộ nhớ |
| Giai đoạn 3 | Tương tác đa phương thức và chủ động có ích trong phạm vi cho phép | Giọng nói, giao diện trực quan phong phú, đề xuất hoạt động có xác nhận |

Tính năng học tập là điểm vào đầu tiên để thử giá trị và rủi ro kỹ thuật. Tầm nhìn vẫn bao gồm sinh hoạt và kỹ năng tự lập. MVP chứng minh kết nối hai mảng bằng một luồng sinh hoạt đơn giản, không mở hỗ trợ tự do cho mọi việc/mọi môn.

## Định vị và khác biệt cần chứng minh

| Tình huống | Giá trị cần chứng minh |
| --- | --- |
| Trẻ hỏi bài | Từ ảnh/đề đến hướng dẫn phù hợp tuổi; trẻ tự thử và có đường thoát khi chưa hiểu |
| Trẻ cần làm việc | Checklist ngắn và hỗ trợ sát tình huống, không làm thay hoặc hướng dẫn nguy hiểm |
| Phụ huynh xem tiến độ | Biết việc nào con tự báo xong, chỗ cần giúp, không suy diễn tính cách |
| Gia đình xem tiến bộ | Biết kỹ năng nào có bằng chứng, mức trợ giúp, thời điểm và nội dung cần luyện thêm |
| Gia đình quay lại | Dễ bắt đầu công việc, ít gánh nặng nhập lại và quản lý |

Chưa có bằng chứng rằng mô hình này tốt hơn ChatGPT, ứng dụng giải bài tập hay ứng dụng quản lý việc gia đình. So sánh thực tế bằng các nguyên mẫu và nhiệm vụ tương đương, sử dụng tiêu chí trẻ hiểu và tự thực hiện, phụ huynh thấy hữu ích, chi phí phục vụ.

## Kiểm chứng sản phẩm

- Phỏng vấn 5–8 gia đình (đề xuất), quan sát trẻ/phụ huynh thao tác với prototype.
- Kiểm tra trẻ có tự tìm được điểm vào hỏi bài, hiểu bước xác nhận đề và biết cách nhờ người lớn.
- Kiểm tra phụ huynh có hiểu phạm vi chia sẻ dữ liệu, giao một việc và phản hồi mà không tăng gánh nặng quá mức.
- Thử hai nhóm tuổi 8–9 và 10–12. Nếu mức đọc/tương tác khác đáng kể, ưu tiên một cohort đầu tiên hoặc điều chỉnh cách hướng dẫn; chưa mặc định cả hai nhóm phù hợp như nhau.
- Mẫu nhỏ phát hiện vấn đề và định hướng sản phẩm, không chứng minh hiệu quả phát triển trẻ. Hồ sơ năng lực cần review nội dung/rubric và đủ bằng chứng trước khi gán trạng thái ổn định.

## Kinh doanh và định vị dự thi

Giả thuyết mô hình kinh doanh: thuê bao gia đình; chưa chốt giá. Đo giá trị sử dụng, ý định chi trả và chi phí mỗi gia đình hoạt động trước khi lập gói. Không quảng cáo nhắm mục tiêu trẻ hoặc bán dữ liệu.

Thông điệp dự thảo: nền tảng AI đồng hành giúp trẻ từng bước tự thực hiện việc học tập và sinh hoạt, kết nối sự hỗ trợ của gia đình theo nhu cầu.

Hồ sơ dự thi và tính năng demo chỉ được chốt khi đối chiếu thể lệ, thời hạn và yêu cầu chính thức; chưa tuyên bố đáp ứng một cuộc thi cụ thể.
