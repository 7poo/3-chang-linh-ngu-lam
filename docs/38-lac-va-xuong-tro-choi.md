# 38. Một màn trò chuyện và Xưởng trò chơi

Ngày 25/12/2026. **Quyết định 1 (một màn) và 5 (bỏ phần hành trình) đã sửa ở [39](39-dong-hanh-va-lon-len.md).** Trạng thái: đang làm theo yêu cầu của chủ dự án ("quá chán, khó dùng, phải bấm liên tục; không đủ ấn tượng thì xóa"). Thay cho hướng ở docs/32–37 về phía trẻ.

## Vì sao đổi

Bốn agent đóng vai (8, 10, 11 tuổi và một người mẹ) và người điều phối chơi bản có AI thật. Đây là đóng vai, **không phải bằng chứng từ trẻ thật**.

| Đo được | Con số |
|---|---|
| Bé 8 tuổi, một buổi | 82 lần bấm; tập truyện đầu khoảng 600 chữ |
| Bé 10 tuổi | muốn bỏ ở khoảng lần bấm 27, sau 3 lần bị ô Hỏi bài từ chối |
| Kể "cãi nhau với bạn thân, buồn lắm" | bị biến thành "luật của làng" trong truyện |
| "Vì sao trời lạnh nổi da gà?" | chờ hơn 10 giây, 2 lần bấm, gặp câu đố ngược, chưa có câu trả lời |
| "7 nhân 8" | khoảng 23 giây rồi báo không chắc cách giải |
| Việc mẹ giao | bấm "Xong" 6 lần, không làm phép tính nào, mẹ thấy 6/6 |

Nguyên nhân chung: mọi thứ là chữ soạn sẵn chia thành màn, bé bấm để sang màn. Quy tắc cũ "mỗi màn một câu hỏi" sinh ra đúng việc đó, nay **bỏ**.

Chỗ được cả ba vai trẻ khen là một: Lạc dùng lại đúng điều bé vừa nghĩ ra.

## Quyết định

1. **Phía trẻ chỉ còn một màn.** Lạc, một ô nói/gõ/chụp, ba gợi ý chạm được. Không thanh tab, không menu.
2. **Hỏi gì đáp nấy.** Câu đầu tiên phải trả lời đúng điều bé hỏi. Không hỏi lại đề, không đố ngược, không bắt xác nhận.
3. **Xưởng trò chơi.** Bé tả một câu, Lạc dựng thành trò chơi chơi được ngay, hình do mô hình vẽ. Bé nói tiếp thì trò chơi đổi. Trò nào cũng phải nghĩ mới thắng. Bé là người làm ra; ba mẹ chơi được trò của con.
4. **Việc mẹ giao** là một thẻ trên màn Lạc, một nút "Xong rồi". Ghi đúng là "con báo đã làm", không giả làm bằng chứng học.
5. **Xóa** khu Chơi cũ, phòng "Của tớ" và các sổ, Soạn cặp, Luyện Toán cũ, Nói với Lạc, Tập nói. Lấy lại được từ git (`e08127e`). Bảng dữ liệu cũ giữ nguyên, không migration xóa.

Không dùng điểm tích lũy, chuỗi ngày, bảng xếp hạng, thông báo gọi về. Điểm trong một ván chơi được phép có, vì đó là luật của trò bé tự làm; kỷ lục chỉ so với chính ván trước.

## Màn Lạc

- Lạc to ở trên, bong bóng lời chào ngắn. Ô nhập luôn ở dưới, trong tầm ngón cái. Ba gợi ý đổi mỗi lần mở, luôn có ít nhất một ý dựng trò chơi.
- Chữ trả lời hiện theo câu, đọc thành tiếng nếu máy giọng bật. Mic: chạm một lần; Lạc nói xong thì tự nghe lại, có đèn đỏ và nút tắt. Không có máy nghe thì không hiện mic.
- Góc trên: trò chơi của con, Tìm người lớn, Trả máy.
- Nhãn "Lạc là AI" luôn thấy.

### Luật trả lời (server/lac)

- `guardInput` chạy trước: nguy hiểm thì không gọi AI, mở "Tìm người lớn"; riêng tư thì nhắc bằng câu soạn sẵn.
- Một lượt gọi mô hình, trả dần. Dòng đầu mô hình ghi loại: `noi`, `bai`, `ke`, `tro`. Mã tách loại ra khỏi lời.
- Chỉ thả từng câu trọn vẹn sau khi qua `unsafeText` và máy soát phép tính (`a × b = c` sai thì không thả câu đó, thay bằng kết quả mã tính).
- Toán: `openText` giải được thì đưa lời giải của mã vào ngữ cảnh, mô hình chỉ diễn lời; kèm sự kiện `lesson`. Mã không giải được thì mô hình giảng, các phép tính vẫn bị soát.
- Bài tập: đưa cách làm ngay trong lượt đầu; đáp số nằm ở `answer`, chạm một cái là hiện. Không giấu quá một chạm.
- Tập làm văn: không viết hộ cả bài; đưa ngay 3 ý mở bài hoặc câu mẫu ngắn theo điều bé kể.
- Bé buồn: nghe, gọi tên đúng chuyện bé kể, hỏi một câu. Không khuyên dài, không chẩn đoán, không đề nghị giữ bí mật; chuyện lặp lại hoặc nặng thì rủ nói với người lớn.
- Kể chuyện: mỗi lượt 2–4 câu, một hình `draw`, ba lối đi tiếp, dùng đúng ý bé vừa nói.
- Cuộc nói chuyện không lưu ở máy chủ; giao diện gửi lại tối đa 12 lượt gần nhất. Cảnh báo cũ: đừng log lời bé.
- Trần: 150 lượt trò chuyện, 25 trò, 120 hình mỗi bé mỗi ngày, đếm trong bộ nhớ.

## Xưởng trò chơi

- Mô hình chỉ trả **dữ liệu** theo `GameSpec`. Không chạy mã do mô hình viết. Mã kẹp mọi số, cắt chữ, lọc chữ, thiếu thì điền.
- Sáu kiểu: hứng/né, chạy qua cổng, nhảy bậc, chạm bắt, vẽ đường đi, tìm thủ phạm. Một ngón tay. Có trùm, tám biến tấu.
- **Mưu** (yêu cầu của chủ dự án 25/12: trò chơi phải kết hợp trí tuệ, không làm game thuần). Trò nào cũng có `brain`. Suy nghĩ **là** cách chơi, không phải câu hỏi dừng trò lại:
  - hứng/bắt: chỉ lấy thứ đúng luật (bội của 7, phân số lớn hơn 1/2, từ chỉ con vật), hoặc gom đủ tổng;
  - chạy: tới ngã ba thì chọn cổng đúng; nhảy: bậc kế tiếp phải nối đúng quy luật dãy số;
  - vẽ đường: kéo ngón tay lập cả đường đi trước, nhân vật chạy sau, phải lấy đủ đồ trong số bước có hạn;
  - tìm thủ phạm: đọc manh mối, loại dần nghi phạm.
  - Trùm không thua vì bị chạm nhiều mà vì bé phá được thế của nó (một câu khó hơn một bậc cùng loại mưu).
  - **Tiêu chí nhận:** máy chơi giỏi tay chân nhưng chọn bừa phải thua ít nhất 80% ván mức 2 trở lên; máy biết nghĩ mà tay chậm phải thắng ít nhất 90%.
  - Lúc cần nghĩ thì trò chậm lại, không thúc giờ. Sai thì hiện lý do bằng hình hoặc một dòng ngắn ("21 = 3 × 7"), rồi gặp lại dạng đó sớm.
  - Mức theo tuổi và theo hai ván gần nhất. Bé vừa hỏi Lạc chuyện gì thì trò có thể dùng đúng chuyện đó.
  - Số, từ, câu đố, đáp án do mã sinh hoặc lấy từ kho đã kiểm. Mô hình không viết.
- **Bé là người ra đề.** Sau khi thắng, bé được tự đặt luật mưu ("chỉ được ăn số nào?") rồi đưa máy cho ba mẹ hay bạn chơi; mã kiểm đề có lời giải trước khi cho chơi.
- Hình: một lượt gọi mỗi hình, chạy song song, khoảng 2–4 giây (đo). SVG qua danh sách thẻ và thuộc tính cho phép ở máy chủ: không script, không liên kết, không style, không foreignObject. Lúc chờ, bé thấy từng nét đang được vẽ; chờ quá 8 giây thì chơi trước bằng hình thay thế, hình thật vào sau.
- Mục tiêu: từ lúc gửi câu tới lúc chơi được dưới 8 giây, tối đa 1 lần chạm.
- Hết ván: một câu theo truyện của trò, nút Chơi lại, ba ý đổi và ô "Đổi gì nữa?".
- Tự lưu vào "Trò chơi của con" (quyền `companion`), tối đa 12 trò, xóa cùng hồ sơ. Ba mẹ mở chơi được từ trang của mình.
- Hài kiểu trẻ con được phép (mẹ cầm chổi, bố chạy trốn). Không máu me, không bắn giết người, không chế giễu bạn hay thầy cô có tên thật: đổi sang ý hài khác, nói vui một câu.
- Không có AI: ba trò mẫu kèm sẵn hình vẫn chơi được.

## Nhà cung cấp AI

DeepSeek đang dùng để **người lớn thử nội bộ bằng dữ liệu giả**. [Điều khoản DeepSeek](https://cdn.deepseek.com/policies/en-US/deepseek-terms-of-use.html) mục 3.4(8), bản 27/03/2026, cấm dùng dịch vụ cho chatbot "designed to specifically appeal to … any person under the age of 18"; điều khoản nền tảng API mục 3.1 buộc nhà phát triển theo điều khoản đó. Chính sách riêng tư nói dịch vụ không nhắm tới trẻ em. Vì vậy **không cho trẻ thật dùng Lạc trên DeepSeek**. Mã đổi nhà cung cấp bằng biến môi trường. Đồng ý của ba mẹ gắn với từng nhà cung cấp: đổi nhà cung cấp là phải hỏi lại.

## Chưa biết

Trẻ thật có thích không; giọng trẻ Việt nghe đúng cỡ nào; tuần thứ hai có còn muốn làm trò mới không. Cần 5 em chơi thử có ba mẹ ngồi cùng, sau khi đã có nhà cung cấp cho phép.
