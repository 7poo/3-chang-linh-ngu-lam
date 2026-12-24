# 03 — Trải nghiệm và luồng người dùng

## Nguyên tắc

Giọng điệu theo [Companion Design](14-companion-design.md). Trẻ luôn thấy mình đang làm gì, có thể chọn bước tiếp theo, nhờ người lớn hoặc dừng. Ưu tiên hành động ngoài màn hình. Nhân vật AI tạo sự thân thiện và nhất quán, không ép duy trì tương tác.

**Hiểu bằng hình, ít chữ.** Mỗi màn có một nút chính. Trạng thái dùng biểu tượng, màu và nhãn ngắn (nút ≤ 3 từ, tiêu đề ≤ 6 từ, mô tả ≤ 1 dòng). Giải thích dài nằm sau `ⓘ` hoặc tờ trượt, trạng thái trống là hình Lạc kèm một nút. Màn mặc định không dài quá 1,5 màn hình. Ngân sách chữ từng màn nằm ở [23](23-chia-task.md#ux-ba-me); đề toán, đồng ý và xác nhận xóa vẫn giữ đủ nghĩa.

**Ca thiết kế chung.** Xem hai nhánh lỗi ở [02](02-prd-mvp.md). Nếu thử X1–X4 theo [22](22-hanh-trinh-kham-pha.md), mở minh họa tại bước đang vướng, mời Dạy Lạc sau khi kết thúc rồi cho chọn nghỉ. Thẻ phụ huynh nằm trong phiên phụ huynh. Không bắt trẻ qua trò chơi mới xem được cách làm.

## Bản đồ màn hình

| Khu vực trẻ | Khu vực phụ huynh |
| --- | --- |
| Trang chính: Hỏi bài, Việc hôm nay, Hướng dẫn việc mẫu | Đăng ký/đăng nhập, xác thực lại |
| Hỏi bài bằng chữ hoặc ảnh; xác nhận đề | Quản lý hồ sơ trẻ và consent |
| Hướng dẫn từng bước, thử lại/xem cách làm/dừng | Tổng quan, giao/sửa/hủy việc |
| Checklist từng bước, cần giúp | Chi tiết task, xác nhận/mở lại, phản hồi |
| Hồ sơ tiến bộ theo kỹ năng, nguồn và lịch sử | Hồ sơ năng lực, bằng chứng và lịch sử |
| Việc đã làm, lời nhắn và thông tin chia sẻ | Cài đặt dữ liệu, báo cáo/xóa |

Trang chính trẻ có hai lối vào rõ ràng: **Con cần giúp** và **Việc hôm nay**. Trong Con cần giúp, Hỏi bài là lựa chọn chủ lực; Hướng dẫn chuẩn bị cặp là tình huống mẫu. Không yêu cầu trẻ khởi tạo task trước khi hỏi bài.

## Luồng 1 — Thiết lập gia đình (F01/F02/F08/F09)

1. Phụ huynh đăng nhập, tạo hồ sơ (biệt danh, nhóm tuổi 8–9 hoặc 10–12; sở thích/cách nhận hướng dẫn tùy chọn). Không hỏi trường, địa chỉ, ngày sinh chính xác trong trải nghiệm mặc định.
2. Giải thích các loại dữ liệu và mục đích, quyền xem/xóa, điều kiện dùng ảnh/nội dung AI. Cấp đồng ý rõ từng mục đích áp dụng, có phiên bản chính sách và đường thu hồi. Màn đồng ý giữ đủ nghĩa; sau đó mỗi quyền là một công tắc có biểu tượng, nghĩa đầy đủ nằm sau `ⓘ`.
3. Ba mẹ và bé là hai tài khoản trên hai thiết bị (ADR-009): ba mẹ tạo tên đăng nhập và PIN cho bé, bé vào ở `/vao`. Máy dùng chung chỉ là dự phòng, chọn ở màn Giao máy bằng hai thẻ hình (Dùng chung, Máy riêng). Chuyển vai trò phải dựa trên phiên server; mở lại vùng phụ huynh cần xác thực lại.
4. Trẻ xem lời giới thiệu ngắn: AI là trợ lý; ba mẹ thấy tiến độ task và hỗ trợ cần thiết, không mặc định xem toàn bộ cuộc trò chuyện. Có nút đọc lại thông tin.
5. Trẻ chọn hỏi bài hoặc xem việc. Không bắt buộc phụ huynh giao việc ngay để trẻ nhận hỗ trợ.

## Luồng 2 — Trẻ chủ động hỏi bài (F05/F13/F14)

1. Trẻ chọn Hỏi bài, nhập vài dòng hoặc chụp/tải một ảnh. Gợi ý cắt đúng bài, tránh mặt/tên/địa chỉ. Nếu không cấp quyền ảnh, chuyển sang chữ. Upload không tự bắt đầu trước khi có thao tác xác nhận.
2. Trình xử lý trả đề đã đọc, đánh dấu phần chưa rõ. Trẻ có thể sửa chữ hoặc chụp lại; xác nhận đề trước khi giải. Nếu có hai bài, hỏi chọn bài nào. Không cho bước giải tự động khi thiếu dữ kiện.
3. AI hỏi chỗ vướng bằng lựa chọn ngắn: Không hiểu đề / Không biết phép tính / Chưa tính được / Chưa biết bắt đầu. Có thể thử làm luôn.
4. Hiển thị một hướng dẫn cụ thể. Trẻ thử trả lời hoặc chọn Gợi ý thêm. Không bắt buộc phải gõ dài. 
5. Phản hồi theo kết quả. Gợi ý tăng dần, có nút Xem cách làm với giải thích; dừng nếu trẻ mệt hoặc không muốn tiếp tục.
6. Hỏi một câu kiểm tra hiểu ngắn, có thể bỏ qua. Kết thúc ghi nhận sự kiện phiên được hoàn tất/dừng, mức hỗ trợ thực tế. Không tự đánh dấu task đã làm xong.
7. Nếu trẻ đang hỏi từ task học, quay lại task và tự báo tiến độ nếu muốn. Phiên hỏi độc lập vẫn có thể hiện tóm tắt sự kiện được phép cho phụ huynh.

**Ví dụ:** “Có 12 chiếc bút, chia đều vào 3 hộp. Mỗi hộp có bao nhiêu chiếc?” → AI cho trẻ xác định tổng số và số hộp, sau đó gợi ý cách chia nhóm. Nếu trẻ cần lời giải, giải thích 12 : 3 = 4 và vì sao mỗi hộp bằng nhau.

## Luồng 3 — Hướng dẫn việc sinh hoạt mẫu (F04/F03/F06)

Trẻ chủ động chọn mẫu Chuẩn bị cặp, hoặc mở task phụ huynh đã giao. Nếu không có task, hướng dẫn là phiên độc lập; nếu cần phụ huynh phối hợp thì yêu cầu họ giao việc. Không tự đưa vào danh sách việc.

1. Xem danh sách đồ cần mang do gia đình cung cấp hoặc checklist mẫu có nhãn. AI không biết thời khóa biểu thật nếu thiếu dữ liệu.
2. Checklist mẫu: xem danh sách → lấy sách vở → kiểm tra đồ dùng → đặt vào cặp → kiểm tra lại.
3. Mỗi màn hình có một chỉ dẫn chính, “Xong bước này”, “Gợi ý thêm”, “Con cần người lớn” và “Tạm dừng”.
4. Nếu thiếu đồ, gợi ý kiểm tra chỗ quen thuộc an toàn hoặc hỏi người lớn đang có mặt. Không hướng dẫn hành vi nguy hiểm.
5. Với task, trẻ nhấn “Con đã báo xong”, xác nhận checklist; với phiên độc lập, chỉ kết thúc hướng dẫn.
6. Phụ huynh xem trạng thái task, phản hồi, xác nhận hoặc yêu cầu thử lại bước cụ thể.

MVP checklist dựa trên template đã review. AI có thể diễn đạt/gợi ý trong giới hạn bước đó, không tái cấu trúc mục tiêu hoặc thêm hành động tự do. Khi AI lỗi, checklist vẫn hoạt động.

## Luồng 4 — Giao việc, theo dõi và phản hồi (F03/F06/F07/F10)

1. Phụ huynh chọn hồ sơ, loại task học/chuẩn bị cặp, mẫu hoặc tiêu đề, danh sách cần thiết, ngày dự kiến/giờ tùy chọn.
2. Bấm giao; trẻ thấy Việc hôm nay và việc quá hạn nếu có. Không hứa notification khi app đóng.
3. Tổng quan phân biệt trạng thái theo PRD: đã giao, đang làm, trẻ tự báo xong, phụ huynh xác nhận, hủy; nhãn cần giúp/tạm dừng trên đang làm.
4. Chi tiết task hiển thị các cập nhật có nguồn, mức gợi ý và cờ cần giúp. Phiên học hiển thị số lần hỏi, hỗ trợ, đã kết thúc/dừng theo chính sách; không mặc định có nội dung chat/ảnh, mức học lực hoặc phân tích cảm xúc.
5. Gửi lời nhắn ngắn hoặc xác nhận. Yêu cầu xem lại bước cho phép mở lại task, ghi sự kiện; nếu đã xác nhận phải nhập lý do. Trẻ thấy lời nhắn khi mở app.
6. Phụ huynh chỉnh hồ sơ khai báo hoặc khởi tạo yêu cầu xóa theo quyền dữ liệu. Chưa có màn hình duyệt memory AI trong P0.

Ví dụ summary hợp lệ: “An tự báo đã chuẩn bị cặp. Con xin thêm hướng dẫn ở bước kiểm tra đồ dùng. Ba mẹ có thể hỏi con có thiếu món nào không.” Nguồn: các sự kiện task cụ thể. Nếu chỉ có trẻ tự báo thì không dùng “đã hoàn thành đúng”.

### Từ ảnh sang hồ sơ (đề xuất F15)

Một ảnh nhiều câu → chọn một câu → sửa/xác nhận → thông báo trước bước có quan sát → làm từng bước → hoàn tất hoặc dừng. Ví dụ lời báo khi có quyền lưu là “Mình sẽ lưu bước con thử và gợi ý con đã xem để con và bố mẹ xem lại.” Nếu không lưu, nói rõ “Lần này mình chỉ cùng làm bài.” Trước khi trẻ chọn phép tính, không hiện nhãn “trừ có mượn” hay lý do D làm lộ đáp án.

## Luồng 5 — Xem hồ sơ năng lực và tiến bộ (F15)

1. Từ trang chính chọn “Tiến bộ của con” (phụ huynh) hoặc “Mình đang luyện gì?” (trẻ).
2. Xem các kỹ năng trong phạm vi Toán đang được đánh giá: hiểu đề, biểu diễn tình huống, chọn cách giải, thực hiện phép tính, giải thích/kiểm tra. Chưa có bằng chứng hợp lệ đủ ngưỡng thì trạng thái là “chưa đủ lần thử để kết luận”.
3. Chọn một kỹ năng để xem các nhiệm vụ minh họa, ngày, grade band/độ khó, trẻ làm độc lập hay sau gợi ý. Một lần đúng không tự biến thành “đã giỏi”; task ảnh đọc sai hoặc đề chưa xác nhận bị loại và có lý do.
4. Lịch sử ghi điều trẻ đã luyện theo ngày; xu hướng chỉ hiện khi có các nhiệm vụ đủ tương đương. Nếu chưa đủ, chỉ hiện ví dụ, không vẽ đường tăng điểm. Màn ba mẹ mặc định là biểu đồ số lượt hoạt động 7 hoặc 30 ngày và ba ô phép tính, lịch sử mở theo chạm. Màn của bé là đường mầm cây 7 ngày, không điểm, không chuỗi ngày.
5. Lọc theo “Bước làm”, “Kiến thức” hoặc “Chủ đề”. Cùng một lần làm có thể hiện ở cả ba. Phân biệt “Bài con hỏi” với “Bài luyện đã kiểm tra”. Nút “Báo chưa đúng” tạm loại bằng chứng liên quan.
6. Chọn “Ôn cùng mình” để xem tối đa ba thẻ. Mỗi thẻ có mục tiêu, lý do, “Thử bài này” và “Để sau”. Ví dụ “Lần trước con tìm đúng phép tính. Mình thử thêm một bước tính nhé!” Phụ huynh xem bằng chứng được phép và có thể cùng trẻ chọn. Bắt đầu làm trong phiên trẻ.
7. Khi đang cập nhật, hiện “Mình đang lưu lần làm vừa rồi”. Nếu hết bài tương đương, cho dừng hoặc chọn ôn chung. Thiếu quyền cá nhân hóa chỉ cho ôn chung, không gợi ý rằng ứng dụng biết điểm cần cải thiện. Làm xong xem lần đầu, mức hỗ trợ, bài tiếp theo hoặc ngày ôn nếu có theo [19](19-practice-ranking.md).

## Trạng thái trống, lỗi và phương án thay thế

| Tình huống | Phản hồi |
| --- | --- |
| Chưa có task | Trẻ vẫn có thể hỏi bài/chọn mẫu; phụ huynh được gợi ý giao một việc |
| Camera không khả dụng, từ chối quyền ảnh | Cho nhập/tải ảnh được phép bằng cách phù hợp hoặc nhập đề |
| Ảnh mờ, cắt mất số, nhiều đề | Yêu cầu sửa/chụp lại/chọn một bài; không tự đoán |
| AI đang xử lý/timeout | Nhân vật có trạng thái nhẹ, hủy/thử lại; thông báo rõ khi không có kết quả |
| AI không kiểm tra được đáp án | Nói chưa chắc, đưa yêu cầu bổ sung hoặc nhờ người lớn; không bịa lời giải |
| Quota hết | Giải thích đơn giản, giữ checklist/tiến độ hoạt động; phụ huynh thấy giới hạn |
| Việc ngoài phạm vi, nguy hiểm | Không lập hướng dẫn tự do; hướng tìm người lớn an toàn |
| Mất mạng khi cập nhật | Hiển thị chưa đồng bộ, giữ nội dung đang thao tác trong phiên nếu phù hợp, retry cùng ID |
| Session hết hạn, consent bị thu hồi | Dừng xử lý, thông báo thân thiện, về lối vào đúng vai trò |
| Trẻ muốn dừng | Lưu phần đã đồng bộ; không gây áp lực quay lại |

## Responsive và khả năng tiếp cận

Ưu tiên điện thoại, cả dọc trang, camera/upload thật, chữ lớn, vùng chạm rõ, không phụ thuộc hover hoặc màu đơn lẻ. Mỗi bước có hành động chính; nút dừng/nhờ giúp luôn dễ tìm. Đồ họa nhân vật không che nội dung, không bắt dùng animation. Hỗ trợ reduced motion, label ngữ nghĩa, focus, bàn phím và thông báo lỗi dễ hiểu. Màn phụ huynh trình bày dữ liệu bằng số lớn, biểu đồ và biểu tượng trạng thái; nguồn và giải thích mở theo chạm. Chữ không là cách duy nhất để hiểu trạng thái.

## Prototype cần kiểm chứng

Quan sát (không chỉ hỏi cảm nhận): trẻ có tự tìm nút hỏi bài, xác nhận/sửa đề, hiểu một gợi ý, chọn người lớn khi cần; phụ huynh có giao task nhanh, hiểu tự báo/xác nhận, xóa hoặc thay đổi hồ sơ. Ghi số lần cần trợ giúp từ điều phối viên, thời gian, điểm bối rối và khác biệt giữa hai nhóm tuổi. Điều chỉnh trước khi làm visual cuối.
