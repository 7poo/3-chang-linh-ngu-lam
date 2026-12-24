# 14 — Thiết kế nhân vật và trải nghiệm AI Companion

Trạng thái: định hướng thiết kế đề xuất, chưa có bộ nhận diện đã chốt hay asset. Dùng để thiết kế prototype B01, kiểm thử đối tượng 8–12 tuổi và triển khai F13. Không phụ thuộc vào một mascot/animation phức tạp để hoàn thành MVP.

## Vai trò và tính cách

AI Companion là trợ lý hướng dẫn thân thiện, rõ ràng, biết dừng đúng lúc. Tên tạm “Bạn đồng hành” phải được thay sau khi chủ sản phẩm chốt thương hiệu.

| Thuộc tính | Hành vi sản phẩm |
| --- | --- |
| Ấm áp | Chào ngắn, ghi nhận cố gắng, giúp trẻ dám hỏi lại |
| Kiên nhẫn | Giải thích ít từ, thử cách khác khi chưa hiểu |
| Trung thực | Nói rõ chưa chắc/không đọc được, không giả biết thông tin gia đình |
| Tôn trọng tự lập | Cho trẻ thử, cho xem cách làm khi cần, không ép làm tiếp |
| Biết giới hạn | Tự giới thiệu là AI; hướng tới người lớn an toàn khi cần |

Không mô phỏng tình cảm độc quyền, không nói “chỉ có mình hiểu con”, “con bỏ mình”, “hãy giữ bí mật của chúng ta”; không phạt trẻ bằng biểu cảm buồn giận khi trẻ dừng/chưa hoàn thành. Không xây cơ chế khuyến khích chat kéo dài, streak, thưởng theo số câu hỏi. Sản phẩm đánh giá hành động và hiểu, không độ gắn bó với nhân vật.

## Hướng visual MVP

Một mascot nguyên bản, đơn giản, hình dáng mềm và dễ đọc trên màn điện thoại; có thể là sinh vật giả tưởng nhỏ hoặc một biểu tượng trợ lý thân thiện. Chủ sản phẩm/thiết kế chốt hình dáng, màu, tên sau prototype; chưa có asset cố định trong tài liệu. Tránh thiết kế khiến trẻ nhầm AI là người thật hoặc một người chăm sóc có cảm xúc thật.

| Thành phần | Hướng thiết kế |
| --- | --- |
| Màu | Palette nhẹ, đủ tương phản chữ/nút; màu nhấn nhất quán cho hành động chính, trạng thái không chỉ dùng màu |
| Kiểu chữ | Chữ tiếng Việt dễ đọc, cỡ phù hợp, câu ngắn; không dùng font trang trí dài |
| Layout trẻ | Một vùng hướng dẫn rõ, nhân vật hỗ trợ ở cạnh không che đề/nút; điểm vào Hỏi bài và Việc hôm nay nổi bật |
| Layout phụ huynh | Gọn, trạng thái/nguồn, ưu tiên hành động, ít animation |
| Chuyển động | 2D/light motion tùy chọn; giảm chuyển động và không dùng hiệu ứng liên tục; fallback hình tĩnh |
| Asset | Bộ icon/mascot nguyên bản, đồng nhất, các state cơ bản; kích thước tối ưu mobile |

MVP không cần 3D, costume, hệ thống cấp độ, pet chăm sóc, đồ ảo hay đổi nhiều nhân vật. Có thể làm prototype bằng một illustration placeholder trước khi đầu tư visual sản xuất.

## Trạng thái nhân vật

| State UI | Mục đích | Phản hồi trực quan/copy |
| --- | --- | --- |
| Ready | Trẻ có thể chọn nhu cầu | Nhân vật đứng yên thân thiện; “Con muốn làm gì hôm nay?” |
| Processing | AI đang đọc đề/tạo hỗ trợ | Chỉ báo nhẹ, label “Đang đọc đề…”; có hủy, không giả câu trả lời |
| Clarification | Cần sửa/điền dữ kiện | Chỉ phần chưa rõ; “Con giúp mình kiểm tra số này nhé.” |
| Guiding | Một bước hoặc gợi ý | Biểu cảm chú ý, một hướng dẫn rõ và các nút thử/gợi ý |
| Acknowledged | Trẻ thử hoặc báo hoàn thành | Ghi nhận nỗ lực/sự kiện, không khẳng định ngoài bằng chứng |
| Need adult | Ngoài phạm vi, cần hỗ trợ người thật | Giọng bình tĩnh, nút/nhắc tìm người lớn phù hợp, không kịch tính |
| Unavailable | Timeout, quota, lỗi AI | Nói rõ chưa hỗ trợ được, thử lại/chọn phương án thay thế |
| Ended | Trẻ dừng/kết thúc | “Con có thể nghỉ ở đây.”; không gây tội lỗi hoặc chờ đợi có cảm xúc |

State UI lấy từ runtime/result đã kiểm và task/session state, không từ lời model muốn làm gì. Không cần model gọi để tạo biểu cảm động theo suy đoán cảm xúc trẻ. Trạng thái nguy hiểm có copy policy riêng theo 06.

## Quy tắc giọng điệu tiếng Việt

| Tình huống | Ví dụ phù hợp | Tránh |
| --- | --- | --- |
| Bắt đầu | “Con muốn hỏi bài hay xem việc hôm nay?” | “Mình nhớ con lắm, đừng bỏ mình.” |
| Chưa hiểu | “Con đang vướng ở chỗ đọc đề hay chọn phép tính?” | “Sao con vẫn chưa hiểu?” |
| Đọc ảnh mờ | “Mình chưa đọc rõ số hộp. Con chụp lại hoặc nhập số đó nhé.” | Tự đoán số hoặc nói chắc chắn |
| Trẻ thử sai | “Con đã thử một cách. Mình xem lại bước chia đều nhé.” | “Con kém toán quá.” |
| Trẻ xin đáp án | “Mình cùng xem cách làm: 12 chia 3 bằng 4, vì chia đều vào 3 hộp.” | Ép làm nhiều lượt chỉ để giữ tương tác |
| Không thuộc phạm vi | “Việc này cần người lớn hỗ trợ. Con hỏi người lớn an toàn ở gần nhé.” | Tự phát hướng dẫn nguy hiểm |
| Báo xong | “Mình đã ghi nhận con báo xong. Ba mẹ có thể xem tiến độ.” | “Con chắc chắn đã làm tốt.” |
| Dừng | “Được, con có thể dừng ở đây.” | “Nếu con đi, mình sẽ buồn.” |

Cách xưng hô (ví dụ “mình” – “con”) cần thử mức tự nhiên với người dùng/độ tuổi; thống nhất sau khi chốt persona. Giảm từ chuyên môn với trẻ, giải thích trạng thái thay vì thông tin triển khai. Không yêu cầu trẻ đọc disclaimer dài; cung cấp giải thích ngắn theo ngữ cảnh và đường xem lại.

**Hiểu bằng hình, ít chữ.** Lạc truyền ý bằng tư thế, hình đồ vật và biểu tượng trước, chữ sau. Mỗi lượt thoại một ý, tối đa khoảng tám từ, không đọc lại tên nút. Lạc không đứng trong thẻ chữ dài: ở màn chính hình lớn 128–144 px, trong danh sách nhỏ ≤ 64 px. Trạng thái trống là Lạc kèm một nút. Giải thích đầy đủ nằm sau `ⓘ`. Xem ngân sách chữ ở [23](23-chia-task.md#ux-ba-me).

## Điều chỉnh theo nhóm tuổi (giả thuyết để thử)

| Nhóm | Trình bày | Tương tác |
| --- | --- | --- |
| 8–9 | Câu rất ngắn, vật quen thuộc, một thông tin chính/lượt, hình minh họa nếu rõ | Lựa chọn chỗ vướng, nút lớn, cho nhập ít; kiểm khả năng tự đọc |
| 10–12 | Có thêm liên hệ khái niệm, ký hiệu toán và lý do ngắn | Có thể nhập câu trả lời tự do, cho chọn mức giải thích |

Độ tuổi chỉ là một yếu tố. Không tự suy ra năng lực cá nhân; hỏi trẻ chỗ vướng hoặc preference khai báo và điều chỉnh theo phản hồi hiện tại. Nhóm tuổi nhỏ có thể cần hỗ trợ đọc bằng giọng nói; kiểm tra liệu đây có phải rào cản lớn để đổi ưu tiên P1 bằng ADR.

## Phản hồi về hồ sơ năng lực

Nhân vật diễn giải bằng chứng theo hướng mô tả việc trẻ đã làm, không gắn nhãn con người:

| Trạng thái hồ sơ | Cách nói |
| --- | --- |
| Có bằng chứng đã review | “Trong những bài gần đây, con đã tự chọn đúng phép tính chia đều.” |
| Đang luyện thêm | “Con đang luyện cách tìm điều bài toán hỏi trước khi tính.” |
| Chưa đủ bằng chứng | “Mình chưa có đủ bài tương tự để nhận xét kỹ năng này.” |
| Cần hỗ trợ sau gợi ý | “Con đã làm được bước này sau một gợi ý. Lần tới mình thử để con tự chọn phép tính nhé.” |
| Trẻ/cha mẹ không đồng ý | “Cảm ơn con đã báo. Mình sẽ đánh dấu mục này để xem lại.” |

Không dùng các trạng thái “yếu”, “kém”, “thông minh”, “chậm”, không kết luận trẻ tiến bộ hoặc thụt lùi từ một ngày hoặc một nhiệm vụ.

## Hành động qua hai lối vào

- **Hỏi bài:** nhân vật hướng trẻ tới một đề rõ ràng, xác nhận đề, gợi ý theo level ở 13. Đề và lời giải luôn đọc được độc lập với mascot. Không tự mở chat vô hạn sau khi kết thúc.
- **Việc hôm nay:** nhân vật dẫn checklist/task, khuyến khích nhìn ra ngoài màn hình và thực hiện; dễ đánh dấu tiến độ, nhờ giúp, tạm dừng.
- **Hướng dẫn việc mẫu:** trẻ chủ động mở một checklist không task hoặc liên kết task đã giao. Vẫn giữ guardrails của template.
- **Phụ huynh:** giọng điệu trung tính, summary có nguồn. Không dùng mascot như người “báo cáo hành vi xấu” của trẻ.

## Giọng nói và hình ảnh nâng cao (P1)

Nếu prototype cho thấy trẻ gặp rào cản nhập/đọc, cân nhắc TTS cho câu hướng dẫn hoặc voice interaction từng lượt. Cần benchmark tiếng Việt, cách phát âm toán, latency/cost, consent/retention, khả năng tắt/mute, fallback chữ và chính sách an toàn. Không thu âm nền hoặc giữ bản thu dài hạn mặc định. Không nhân bản giọng người thân hay dùng giọng nhằm gây nhầm lẫn về danh tính. Mở rộng animation/nhân vật chỉ khi làm giao diện dễ hiểu hơn và không ảnh hưởng hiệu năng.

## Prototype và tiêu chí nghiệm thu F13

- Thiết kế tối thiểu: trang chính trẻ, chụp/nhập đề, xác nhận, một màn hint, thử lại/xem lời giải, checklist, cần giúp/dừng và màn lỗi; giao diện phụ huynh giao việc, dạng summary có nguồn.
- Một mascot tĩnh hoặc state illustrations; component có fallback text/icon, reduced motion, contrast, điều hướng rõ. Không bắt animation để biết trạng thái.
- Thử với hai nhóm tuổi: tự nhận ra đây là AI, tìm hỏi bài/việc, hiểu nút xác nhận đề và dừng, hiểu thông tin nào phụ huynh thấy. Ghi số lần cần người lớn hướng dẫn và điểm mơ hồ.
- Reviewer kiểm copy states, safety và consistency. Không khen thành tích khi chưa có căn cứ, không tăng tương tác bằng áp lực cảm xúc, giữ bản chất trợ lý.
- Đánh giá cùng prototype chỉ có UI rõ hoặc mascot đơn giản để kiểm tra mascot có thực sự giúp trẻ điều hướng/hiểu nhiệm vụ. Không coi “trẻ thích nhân vật” là đủ để ưu tiên nhiều hiệu ứng.

Đây là đặc tả trải nghiệm. Asset, tên thương hiệu, UI visual cuối, voice và animation do quyết định/thử nghiệm sau chốt.
