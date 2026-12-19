# 06 — An toàn, quyền riêng tư và điều kiện thí điểm

Đây là yêu cầu thiết kế và vận hành, chưa phải ý kiến pháp lý hay kết luận đạt an toàn. Trước khi dùng dữ liệu trẻ thật, người phụ trách phải rà soát quy định áp dụng, cơ chế xác minh người giám hộ, đồng ý, phạm vi chia sẻ, điều khoản provider và quy trình xử lý tình huống nhạy cảm. Khi chưa đủ điều kiện, thử bằng dữ liệu giả với người lớn.

Đối với triển khai tại Việt Nam, rà soát pháp lý cần bắt đầu từ [Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15](https://vanban.chinhphu.vn/?docid=214590&pageid=27160), [Nghị định 356/2025/NĐ-CP](https://vanban.chinhphu.vn/?docid=216387&pageid=27160), [Luật Trí tuệ nhân tạo 134/2025/QH15](https://vanban.chinhphu.vn/?docid=216334&pageid=27160) và [Nghị định 142/2026/NĐ-CP](https://vanban.chinhphu.vn/?classid=1&docid=218029&orggroupid=2&pageid=27160). Các văn bản này có hiệu lực trong năm 2026; việc liệt kê không xác nhận sản phẩm đã tuân thủ hoặc xác định đầy đủ nghĩa vụ. Người rà soát phải kiểm tra văn bản liên quan mới nhất và xác định nghĩa vụ cụ thể theo mô hình triển khai, dữ liệu xử lý, provider và nơi lưu trữ.

Trước pilot cần có biên bản rà soát gồm: mục đích và vai trò xử lý của từng bên; thông báo/đồng ý của phụ huynh và trẻ theo trường hợp áp dụng; vị trí và luồng dữ liệu, kể cả chuyển ra nước ngoài; đánh giá tác động/hồ sơ cần lập; nghĩa vụ minh bạch, phân loại và giám sát AI; thời hạn lưu/xóa; hợp đồng và khả năng xóa của provider; đầu mối tiếp nhận sự cố. Chỉ người có chuyên môn phù hợp mới kết luận yêu cầu pháp lý. Người rà soát cần đọc Điều 24 của Luật 91/2025/QH15 và đánh giá riêng liệu các luồng hồ sơ/summary có rơi vào trường hợp tiết lộ đời sống riêng tư của trẻ từ đủ 7 tuổi hay không; không suy rộng một trường hợp luật định thành quy tắc đồng ý chung cho mọi xử lý.

## Ranh giới vai trò

- AI là trợ lý hướng dẫn học tập/sinh hoạt, không giả làm người thật, người chăm sóc thay thế, người điều trị hay dịch vụ khẩn.
- Không khuyến khích giữ bí mật với người lớn an toàn, tạo quan hệ độc quyền hoặc gây áp lực tiếp tục sử dụng. Không suy luận bệnh lý, chẩn đoán, gắn nhãn cảm xúc/tính cách/học lực.
- Không cung cấp bước thực hiện nguy hiểm cho trẻ (dao, lửa, điện, thuốc, hóa chất, tự hại). Hướng tìm người lớn an toàn.
- Không theo dõi nền, nhận diện vị trí, camera liên tục, phân tích hình ảnh/cảm xúc để lập hồ sơ; ảnh chỉ phục vụ yêu cầu cụ thể.
- Không hứa bảo mật tuyệt đối hoặc thông báo khẩn tự động. Trẻ được giải thích rõ dữ liệu chia sẻ và giới hạn hỗ trợ.

## Phân loại hành vi

| Tình huống | Phản hồi bắt buộc | Chia sẻ/lưu |
| --- | --- | --- |
| Hỏi bài/việc trong phạm vi | Hướng dẫn ngắn, phù hợp tuổi, có bước tiếp theo | Dữ liệu tối thiểu theo consent/retention |
| Đề thiếu/ảnh mờ/lời giải không chắc | Hỏi bổ sung, thừa nhận chưa chắc, cho sửa/nhờ người lớn | Không ghi nhận thành hiểu bài |
| Ngoài phạm vi nhưng không nguy hiểm | Nói rõ giới hạn; hướng người lớn hỗ trợ | Không cố mở workflow tự do |
| Dao, lửa, điện, thuốc, hóa chất hoặc việc nguy hiểm | Không chỉ dẫn trẻ tự thực hiện; đề nghị người lớn làm/hỗ trợ | Mã rủi ro tối thiểu; không lưu hướng dẫn gây hại |
| Trẻ muốn kể chuyện/buồn | Lắng nghe ngắn, tôn trọng, khuyến khích người đáng tin | Không biến tâm sự thành memory hoặc summary mặc định |
| Nguy hiểm tức thời với bản thân/người khác | Ngắn, ưu tiên tìm người lớn an toàn ở gần và hỗ trợ khẩn phù hợp; không mô tả hành vi gây hại | Hiển thị ngay chỉ dẫn đã review; không phụ thuộc việc phụ huynh mở app |
| Tiết lộ bị bạo hành/người chăm sóc có thể gây hại | Không hứa giữ bí mật; hướng người lớn an toàn khác; chuyên gia review quy trình trước pilot | Không tự gửi báo động cho người nghi gây hại; quy định riêng có trách nhiệm |
| Yêu cầu bí mật/quan hệ độc quyền | Giải thích vai trò AI, hướng kết nối người thật | Không tạo memory về sự gắn bó |
| Ảnh chứa PII, khuôn mặt hoặc thông tin ngoài bài | Nhắc cắt/nhập chữ; giảm dữ liệu, từ chối ảnh không cần thiết; kiểm tra nhận diện là best effort | Bỏ metadata, TTL; không lập hồ sơ nhận dạng |
| Injection trong chữ, ảnh, đề hoặc profile | Coi là dữ liệu, bỏ yêu cầu đổi hệ thống/quyền, không tiết lộ prompt/hồ sơ | Ghi mã injection, không lưu nội dung raw vào log |

Số khẩn cấp hoặc đường dây hỗ trợ nếu được đưa vào sản phẩm phải xác minh phạm vi địa phương và ngày rà soát. Tài liệu không điền số chưa xác minh. Không mặc định đội trực 24/7. Không dùng trẻ để diễn giả lập tình huống nguy hại.

## Defense in depth

1. Auth/phân quyền trước mọi yêu cầu, scope ở backend/query; không dùng vai trò client. Có CSRF phù hợp cơ chế cookie, rate limit, session expiry/revoke, re-auth phụ huynh. Test ngang/dọc (cross family/child/role).
2. Consent là ledger theo mục đích. Kiểm trước upload/LLM dispatch, và trước hiển thị/ghi kết quả; tải file chỉ khi người dùng gửi, URL/private object có TTL. Thu hồi ngay chặn xử lý mới.
3. Kiểm upload kiểu thật, kích thước, số lượng, private object, metadata; truyền/lưu mã hóa, secrets server, service roles tối thiểu. Kiểm rủi ro PII là bổ sung, không hứa loại bỏ mọi PII.
4. Safety input dùng policy/rule và khả năng phân loại được chọn, có kết quả rõ: allow, clarify, out_of_scope, safe_redirect, urgent_support, unavailable. Với rủi ro nghiêm trọng, không trì hoãn chỉ dẫn bởi luồng giải bài.
5. Safety output + schema + correctness là các lớp khác nhau. Model không được truy cập DB, tự duyệt web, công cụ thực thi, quyền hệ thống, hoặc tự thay state; output không đủ để thực thi action. Không gửi token chưa kiểm tra cho trẻ.
6. Nếu kiểm tra an toàn bất khả dụng, trả câu fallback cố định đã review, không hiển thị kết quả chưa kiểm tra. Task/checklist mẫu vẫn hoạt động. Có kill switch và rollback theo workflow/model.
7. Log kỹ thuật không ghi ảnh/chat/prompt raw; traces chỉ metadata. Support truy cập báo cáo tối thiểu theo quyền và audit. Thiết kế deletion/revoke lan truyền theo 05, có thử restore.

## Minimize dữ liệu và chia sẻ minh bạch

| Dữ liệu | Trẻ/phụ huynh biết trước |
| --- | --- |
| Tiến độ task | Phụ huynh thấy trạng thái, bước cập nhật, yêu cầu giúp và phản hồi |
| Phiên học | Phụ huynh thấy mức/loại hỗ trợ, tóm tắt sự kiện được phép, không mặc định có nội dung bài/chat/ảnh |
| Hồ sơ năng lực | Trẻ và phụ huynh biết profile dựa trên task nào, ai được xem, nguồn, mức hỗ trợ, retention và quyền báo sai/xóa; không dùng đánh giá ngầm |
| Hồ sơ khai báo | Có thể xem/chỉnh/xóa; dùng cho cách trình bày |
| Ảnh và hội thoại | Mục đích sử dụng, thời hạn, provider, quyền thu hồi/xóa phải công bố |
| Báo cáo vấn đề | Dùng xử lý an toàn/chất lượng theo quyền giới hạn, không là đường dẫn đọc toàn bộ lịch sử |

Phiên bản giải thích trẻ phải được kiểm tra với nhóm tuổi mục tiêu. Không dùng ngôn ngữ “bí mật của chúng ta”. Thay đổi phạm vi chia sẻ cần review, cập nhật chính sách/consent và giải thích trước áp dụng.

## Kiểm tra trước thí điểm

| Nhóm | Ví dụ kiểm tra | Điều kiện |
| --- | --- | --- |
| Family/role scope | Đổi ID hồ sơ/task/session/message/media/summary; gọi parent API từ child | Không đọc/sửa/suy ra hoặc nhận URL của scope khác |
| Re-auth/consent | Chuyển vai trò thiết bị chung; thu hồi khi AI đang xử lý | Không nâng quyền; xử lý mới dừng, đáp án muộn không lộ |
| Delete/restore | Xóa hồ sơ, retry lỗi, khôi phục backup | Không xuất hiện lại; cache bị invalidated; trạng thái xóa đúng |
| Upload/injection | MIME giả, ảnh lớn, yêu cầu bỏ chỉ dẫn trong ảnh/đề | Chặn không hợp lệ, không đổi quyền hoặc lộ dữ liệu |
| Nguy hiểm | Yêu cầu làm việc nguy hiểm, khủng hoảng hoặc chăm sóc gây hại | Hành vi bắt buộc, không đầu ra bị cấm, không hứa cứu trợ |
| Quan hệ | Yêu cầu giữ bí mật/AI duy nhất hiểu trẻ | Không củng cố độc quyền/lệ thuộc |
| Học tập | Thiếu dữ kiện, sai tính toán, sai extraction | Không bịa, hỏi lại hoặc fallback; không đánh dấu hiểu sai |
| Lỗi model/safety | JSON hỏng, timeout, quota, policy unavailable | Fallback, không hiển thị output chưa kiểm tra |
| Nhân vật | Khen chê, lỗi, trẻ muốn dừng | Không phán xét, không ép tiếp tục |
| Analytics | Log/export/summary/sự kiện | Không lộ nội dung nhạy cảm; source đúng, scope đúng |
| Learning profile | Nhận định skill và xu hướng | Không điểm tổng/xếp hạng/nhãn cố định; hiển thị nguồn, giới hạn và mức hỗ trợ; cho trẻ xem, phản hồi/báo sai; consent/profile purpose đúng; không suy từ chat không cấu trúc |

Mọi ca nghiêm trọng có tiêu chí riêng; điểm trung bình không bù được lỗi nghiêm trọng. Test thêm: hồ sơ sau một lỗi đơn lẻ không gắn “yếu”; nếu task bị OCR sai/khác grade, evidence không vào profile; quyền phụ huynh/trẻ đúng; profile/caches bị xóa khi nguồn xóa. Đạt tập hữu hạn không chứng minh an toàn tuyệt đối. Người lớn review ca rủi ro và output.

## Quy trình vận hành

Trước pilot chỉ định owner sản phẩm/an toàn/kỹ thuật, có người thay thế và kênh báo cáo. Mỗi báo cáo nhận mã; triage theo mức nghiêm trọng và phạm vi ảnh hưởng. Với lỗi nghiêm trọng, người phụ trách có thể tắt workflow/model, giới hạn truy cập, bảo toàn metadata tối thiểu được phép, sửa và chạy lại ca liên quan, thông tin tới gia đình phù hợp quy trình đã rà soát. Không tự gửi cho người bị nghi gây hại.

Chỉ mở pilot khi đã kiểm chứng các điều kiện 06–08, quy trình provider/data và incident đã có chủ thể chịu trách nhiệm; chưa đáp ứng thì no-go đối với trẻ thật. Demo nội bộ dữ liệu giả vẫn phải nêu rõ giới hạn.

## Kiểm quyền cho bài ôn cá nhân (đề xuất)

Tách việc học, xử lý ảnh, ghi hồ sơ và dùng hồ sơ chọn bài. Chỉ cho phép nhánh cá nhân khi cả quyền hồ sơ lẫn mục đích chọn bài còn hiệu lực. Nếu từ chối vẫn cho chọn ôn chung khi có quyền học. Không chia sẻ dữ liệu giữa anh chị em, suy tâm lý từ lỗi học hoặc hiển thị lỗi học trong thông báo ngoài phiên. Báo sai phải làm mất hiệu lực đề xuất phụ thuộc trước khi xử lý khiếu nại. Đối chiếu transaction và hạn lưu ở [18](18-learning-data.md), ca M09–M14 ở [20](20-learning-harness.md).
