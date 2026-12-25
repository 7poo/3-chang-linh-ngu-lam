# 32 · Đơn giản hóa khu của bé: mỗi màn một việc

Trạng thái: chủ sản phẩm yêu cầu ngày 24/12/2026. Chỉ làm **khu của bé**, dữ liệu giả. Chưa có trẻ thật nào thử, nên mọi câu "dễ hơn" dưới đây là giả thuyết cho tới khi làm mục 8.

Khi trái với [30](30-luong-cua-be.md) hoặc [31](31-bang-trang-va-can-cu.md) về bố cục, số bước hay nhãn nút thì theo tài liệu này. Luật về quyền, an toàn, không điểm, không xu, không chuỗi ngày **giữ nguyên**.

> Từ [33](33-ban-dong-hanh.md), thanh dưới có **năm** tab (thêm **Chơi**). Chỗ nào dưới đây ghi "bốn tab" là số lúc viết.

## 1. Kết luận ngắn

Các vòng trước đã cắt chữ: mỗi màn còn 15–44 chữ giao diện. Bé vẫn mệt vì bốn chuyện khác:

1. **Quá nhiều chỗ bấm ngang nhau.** Màn việc chưa làm có 10, Tự chọn việc 15, chọn phép tính 16.
2. **Hai nút cùng một ý.** "Con chưa hiểu" cạnh "Gợi ý". "Gõ đề" cạnh ô "Gõ đề hoặc hỏi Lạc". "Báo ba mẹ" nghĩa là *cần giúp*, còn "Con báo đã xong" lại là *báo xong*.
3. **Hỏi lại điều bé vừa làm.** Gõ đề xong phải bấm "Xem lại đề" rồi "Đúng". Xong ba bước phải đánh dấu "Con đã làm xong" rồi mới bấm được "Con báo đã xong".
4. **Chỗ cụt.** Trang Thư và Điều tớ thích khi trống chỉ có một câu, không có nút nào để đi tiếp.

**Cách sửa:** mỗi màn hỏi một câu, có một nút to và tối đa ba lựa chọn nhỏ. Đang làm dở thì ẩn thanh điều hướng. Lạc đọc to được câu đang hiện.

## 2. Đo trên app thật trước khi sửa

Máy chủ thật, CSDL tạm, bé giả 8 tuổi, màn 390 × 844, buổi tối ngày 24/12/2026. "Chỗ bấm" là số nút, liên kết và ô nhập nhìn thấy trong thân trang, không tính bốn tab dưới. Ảnh ở [reports/ux-32/truoc](reports/ux-32/truoc).

| Màn | Chữ giao diện | Chỗ bấm | Điều làm bé khựng lại |
|---|---:|---:|---|
| Nhà | 28 | 8 | Sáu lối vào, trong đó Hỏi bài trùng với tab dưới |
| Việc | 20 | 5 | "0/2 bước" lặp ở mỗi dòng |
| Việc, chưa làm | 42 | 10 | Lưới sáu thời điểm to hơn cả nút Bắt đầu |
| Việc, đang làm | 30 | 7 | Tiến độ hiện ba lần: chip, thanh và chấm |
| Việc, xem lại | 44 | 7 | Ô đánh dấu và một nút xám không bấm được |
| Tự chọn việc | 27 | 15 | Chín nút lọc nằm trên bốn lá bài |
| Tự chọn, đã mở thẻ | 38 | 9 | Đọc năm bước, chọn sáu giờ, rồi mới tới nút. Phải cuộn |
| Hỏi bài | 15 | 9 | Ba cách cùng để gõ đề |
| Đọc đề | 24 | 12 | Hai câu để chạm nằm lẫn với tám nút khác |
| Chọn phép tính | 22 | 16 | Bốn phép tính lẫn với mười hai nút khác |
| Tính | 30 | 24 | Trừ 12 phím số vẫn còn 12 nút |
| Soạn cặp, lần đầu | 21 | 3 | Phải bấm "Chọn môn" mới thấy môn. Có thêm chế độ "Tập thử" |
| Của tớ | 26 | 9 | Có hai lối vào lịch sử |
| Lạc là ai? | 115 | 3 | Trang dài nhất của bé |

## 3. Nghiên cứu nói gì

Cột "Tin tới đâu" là đánh giá của người viết.

| Điều tìm được | Tin tới đâu | Dùng vào đâu |
|---|---|---|
| Trẻ **bỏ qua đoạn hướng dẫn dài**. Thấy năm 2010 và lặp lại năm 2018. Quan sát 125 trẻ 3–12 tuổi qua ba đợt ([NN/g](https://nngroup.com/articles/childrens-websites-usability-issues)) | Khá. Là quan sát, không có tỉ lệ | Mỗi màn một câu |
| Nhiều lối dẫn tới cùng một chỗ làm trẻ **rất rối** (cùng nguồn) | Khá | Bỏ lối trùng ở Nhà và Hỏi bài |
| Phải tách nhóm 6–8 và 9–12 tuổi. Trẻ khó chịu với nội dung lệch **dù chỉ một lớp** (cùng nguồn) | Khá | Không làm app trẻ con hơn, chỉ bớt việc phải nghĩ |
| Trẻ chờ đợi nhân vật và hình **bấm được** (cùng nguồn) | Khá | Chạm vào Lạc thì mở "Lạc là ai?" |
| Trẻ nhỏ không hiểu nút mũi tên hoàn tác. Con số đứng một mình làm trẻ 7 tuổi bối rối ([NN/g](https://www.nngroup.com/articles/kids-cognition/)) | Khá, ít trẻ | Nút nào cũng có chữ. Bỏ "0/2" |
| Hình đi cùng câu nêu **mục tiêu và cách làm** thì trẻ theo được (cùng nguồn) | Khá | Một hình to và một câu cho mỗi bước |
| Đích chạm cho trẻ nhỏ nên từ 2 × 2 cm. Trẻ 9–12 tuổi vận động tinh đã tốt ([NN/g](https://www.nngroup.com/articles/children-ux-physical-development/)) | Khá | Nút chính cao từ 64 px, nút khác từ 56 px |
| 90 em 8–10 tuổi được đọc **năm chỉ dẫn** trước mỗi lượt tập ném bóng. Trong 48 em tập, nhóm trí nhớ làm việc tốt thì tiến bộ, nhóm thấp thì không ([Buszard 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5572292)) | Vừa. Là vận động, và không có nhóm ít chỉ dẫn hơn để so | Đưa từng bước, không đưa cả danh sách |
| Máy đọc to giúp trẻ **đọc khó** hiểu bài hơn một chút: 22 nghiên cứu, d = 0,35 ([Wood 2018](https://apps.asha.org/EvidenceMaps/Articles/ArticleSummary/8f7b9dd3-41fb-48c6-86a5-3e25ad47bc7b)) | Khá. Mới đọc bản tóm tắt | Nút "Nghe" ở mọi màn |
| Được chọn thì hứng thú hơn, trẻ em rõ hơn người lớn (Patall 2008, đã dẫn ở [31](31-bang-trang-va-can-cu.md) mục B). Mốc 2–4 trong bài đó là số **lần** chọn, không phải số nút trên màn | Khá | Giữ Tự chọn việc, không biến app thành một đường thẳng |

**Bằng chứng ngược chiều:** một nghiên cứu cho thấy trẻ mẫu giáo bị ngợp khi có nhiều lựa chọn, còn **học sinh lớp 4 lại hài lòng hơn khi có nhiều hơn** (Schupak và Peer; chỉ thấy qua tóm tắt tìm kiếm, chưa mở được bài gốc). Vì vậy ta không xóa lựa chọn, chỉ cất bớt sau một nút.

**Tìm mà không có:** con số "bao nhiêu lựa chọn là vừa" cho 8–12 tuổi; so sánh hình có chữ với hình không chữ ở lứa tuổi này; nghiên cứu về trẻ Việt Nam dùng app. Mức "một nút to, ba nút nhỏ" là lựa chọn thiết kế, không phải kết quả nghiên cứu.

## 4. App cùng loại làm thế nào

| App | Cách làm | Ta học | Ta không lấy |
|---|---|---|---|
| **Khan Academy Kids** (2–8 tuổi) | Màn đầu có một nút PLAY to ở giữa. Nhân vật chào và dẫn. Muốn tự chọn thì vào Thư viện ([hướng dẫn cho giáo viên](https://sites.google.com/khanacademy.org/khanacademykids/getting-students-into-the-app/three-ways-to-play)) | Một nút to cho "giờ làm gì", phần tự chọn để riêng | Nội dung quá nhỏ tuổi |
| **Duolingo** (mọi tuổi) | Năm 2022 đổi cây kỹ năng thành **một đường đi**, vì người học không chắc mình đang dùng đúng cách ([Duolingo](https://blog.duolingo.com/new-duolingo-home-screen-design)) | Luôn có đúng một "việc tiếp theo" | Chuỗi ngày, xếp hạng. Một số người dùng [phàn nàn](https://piunikaweb.com/blog/duolingo-app-update-with-path-ui-faces-backlash-from-users) sau khi đổi, nên ta giữ lối tự chọn |
| **KidWins** (việc nhà, 5–14 tuổi) | Tự giới thiệu là bé dùng được mà không phải đọc nhiều. Ba mẹ duyệt một chạm ([App Store](https://apps.apple.com/us/app/-/id6771378876)) | Hình dẫn việc | Xu, chuỗi ngày, chụp ảnh làm bằng chứng |
| **App Toán nhỏ** trên App Store | Mỗi màn một câu hỏi, ô đáp án to, có chỗ nháp | Mỗi màn một câu | Quảng cáo của nhà làm app, không phải bằng chứng |

Chưa tìm được tài liệu đủ rõ về Monkey Junior, VioEdu, Duolingo Math, Prodigy và Photomath. Nên cài thử và xem cùng một bé, thay vì đoán.

## 5. Tám luật cho mọi màn của bé

1. **Một màn, một câu hỏi.** Che hết trừ tiêu đề và nút to mà bé vẫn biết phải làm gì.
2. **Một nút to, tối đa ba lựa chọn nhỏ.** Không tính đầu trang, bàn phím số, bốn phép tính và các lưới chọn hình (khuôn mặt, môn học, đồ trong cặp).
3. **Không hỏi lại điều bé vừa tự làm.** Chỉ hỏi lại khi *máy* có thể sai (đọc ảnh, nghe giọng) hoặc khi xóa, gửi điều nhạy cảm.
4. **Không bày nút xám.** Chưa dùng được thì chưa hiện. Bấm khi còn thiếu thì Lạc nói thiếu gì. Riêng phím ✓ của bàn phím số được giữ mờ để phím không nhảy chỗ.
5. **Một từ, một nghĩa** (bảng dưới).
6. **Đang làm thì chỉ có việc đó.** Ẩn bốn tab dưới, và luôn có đúng một lối ra ở góc trái.
7. **Màn trống phải có một nút đi tiếp.**
8. **Nghe được.** Lạc đọc to câu đang hiện, khi bé bấm.

| Từ | Nghĩa duy nhất | Có gửi cho ba mẹ? |
|---|---|---|
| ✋ **Tìm người lớn** | Mở màn nhắc bé đi tìm người ở gần | Không |
| **Cần giúp** | Báo ba mẹ là bé đang vướng ở việc này | Có |
| **Con làm xong rồi** | Bé báo xong, chờ ba mẹ xem | Có |
| **Gợi ý** | Lạc giúp một nấc | Không gửi ngay, có ghi vào hồ sơ học |
| **Hỏi Lạc** | Mở ô để hỏi bằng chữ | Không |
| **Nghỉ** | Tạm dừng việc, còn quay lại | Ba mẹ thấy "tạm nghỉ" |
| **Dừng** | Kết thúc bài đang hỏi | Không |

## 6. Từng màn sau khi sửa

### 6.0 Phần chung
- **Đầu trang giống nhau ở mọi màn** (`KidHeader`): góc trái là lối ra, giữa là tên màn, góc phải là 🔊 Nghe và ✋ Tìm người lớn.
- Bốn trang gốc của tab (Nhà, Hỏi bài, Việc, Của tớ) không có mũi tên quay lại, vì đã có tab.
- **Nghe** chỉ dùng giọng tiếng Việt cài sẵn trong máy, dùng lại `useVoice`. Chữ không rời máy. Máy không có giọng thì ẩn nút. Không tự đọc khi mở trang. Bấm lần nữa hoặc rời trang thì im.
- **Chế độ tập trung** (`FocusMode`): ẩn bốn tab trên điện thoại khi đang làm việc, đang giải bài hoặc đang viết chuyện. Màn rộng giữ thanh bên.
- Biểu tượng tab Hỏi bài đổi từ dấu "+" sang quyển sách, vì "+" trông như "thêm" hoặc "phép cộng".
- Câu chính từ 22 px, chữ trên nút từ 17 px, không chữ nào dưới 15 px, trừ nhãn tab.

### 6.1 Nhà: "Giờ mình làm gì?"
```text
Chào Mít!                 🔊 ✋
        [ Lạc ]   Lạc là AI
┌──────────────────────────────┐
│      [hình to]  Ôn bảng nhân │
│         [  Bắt đầu  ]        │
└──────────────────────────────┘
[📖 Hỏi bài] [💬 Kể chuyện] [🎒 Soạn cặp]
                         Trả máy
```
- Giữ luật chọn việc nổi bật theo buổi (`homeFocus`).
- Dưới thẻ to **tối đa ba** ô, hình trên chữ dưới. Nếu thẻ to không phải là việc thì việc đang chờ chiếm một dòng, còn hai ô.
- **Tự chọn việc** chỉ hiện ở Nhà khi không còn việc nào đang mở. Bình thường nó nằm trong tab Việc.
- Chạm vào Lạc hoặc chữ "Lạc là AI" thì mở "Lạc là ai?". Đó là một liên kết duy nhất.
- "Trả máy" xuống cuối trang, vì là nút của ba mẹ.
- Có thư thì phong bì vẫn cạnh Lạc.

### 6.2 Việc
- Việc đầu tiên là thẻ to có hình và một nút: "Bắt đầu" hoặc "Làm tiếp". Các việc sau là một dòng: hình, tên, mũi tên. Bỏ "0/2 bước".
- Các nhóm Việc trước, Con đã báo, Ba mẹ duyệt và Sắp tới gộp sau một nút **"Việc khác"**. Mở ra vẫn đủ như cũ.
- Màn trống: nút to "Tự chọn việc".

### 6.3 Làm một việc

| Lúc | Trên màn |
|---|---|
| **Chưa làm** | Hình to, tên việc, "3 bước nhỏ". Nút to **Bắt đầu**. Một nút nhỏ **Hẹn lúc khác** |
| **Hẹn** | Màn riêng: "Con làm lúc nào?" và sáu hình. Chọn xong tự quay lại, thấy câu "Khi… thì…", có Đổi và Bỏ |
| **Đang làm** | Chấm tiến độ, hình to, một câu của bước. Nút to **Xong**. Dưới có ba ô: Gợi ý, Cần giúp, Nghỉ |
| **Lỡ bấm Xong** | Dòng chữ "Quay lại bước trước" |
| **Hết bước** | "Con làm hết ba bước rồi!" Nút to **Con làm xong rồi**, nút nhỏ "Chưa xong" (quay lại bước cuối) |
| **Đã báo** | Lạc vui, "Ba mẹ sẽ xem nhé." Nút to "Việc khác", tim "Tớ thích việc này" |

- Bỏ chip trạng thái, thanh phần trăm, ô đánh dấu và danh sách "Cả 3 bước" khi chưa làm hoặc đang làm. Chấm tiến độ đủ rồi.
- "Hỏi bài" ở việc học nằm trong phần Gợi ý.
- **Bất biến giữ nguyên:** hết bước không tự thành xong. Bé phải bấm "Con làm xong rồi", và chỉ ba mẹ mới xác nhận.
- Dấu "Làm cùng người lớn" vẫn ở đầu trang và cạnh nút Bắt đầu.

### 6.4 Tự chọn việc
- Chỉ còn bốn lá bài và "Đổi thẻ khác". Bỏ hàng lọc chín nút. Đi từ "Điều tớ thích" thì vẫn lọc sẵn, kèm nút "Xem tất cả".
- Mở thẻ: hình to, tên, "5 bước nhỏ", nút to **Tớ làm việc này**, nút nhỏ "Thẻ khác". Không đọc trước năm bước, không chọn giờ ở đây. Muốn hẹn thì hẹn ở trang của việc.

### 6.5 Hỏi bài
```text
Chưa bật ảnh:                 Đã bật ảnh:
 Lạc: Con gõ đề vào đây nhé.   [ 📷 Chụp bài ]
 [            ô đề          ]  [Chọn ảnh] [Gõ đề] [Đề mẫu]
 [           Xong           ]
          Đề mẫu
```
- Chưa bật ảnh thì **vào thẳng ô gõ đề**, không qua màn chọn. Bàn phím không tự bật khi vừa vào.
- **Đề tự gõ hoặc đề mẫu thì vào bài luôn**, không hỏi "Đúng đề chưa?". Bút chì "Sửa đề" vẫn ở cạnh đề khi đọc đề và chọn phép tính. **Đề từ ảnh vẫn phải xác nhận** như [02](02-prd-mvp.md) F05 và [03](03-user-experience.md).
- Bé gõ lời chào hay gõ linh tinh thì Lạc đáp ngay trên màn gõ đề. **Từ nguy hiểm vẫn được bắt trước tiên** và hiện nút Tìm người lớn.
- **Đang giải:** một lối ra "Dừng" ở góc trái, thay cho cả mũi tên lẫn nút tạm dừng.
- Còn **hai** nút trợ giúp: **Gợi ý** và **Hỏi Lạc**. Ở bước đọc đề, Gợi ý là kể lại đề và vẽ hình (việc của "Con chưa hiểu" cũ). Hỏi Lạc mở ô nhắn có sẵn hai câu "Con chưa hiểu" và "Vì sao?", cùng bảng nháp.
- Đọc đề: chạm vào câu hỏi, hoặc bấm "Con hiểu rồi".
- "Nháp" chỉ hiện sẵn ở bước tính. Các bước khác mở trong Hỏi Lạc.
- "Ba mẹ thấy gì?" đặt ở màn gõ đề và màn xác nhận ảnh, tức là **trước** khi có gì được lưu.

### 6.6 Soạn cặp
- Chưa có môn: thấy ngay câu "Mai con học gì?" và các hình môn. Bỏ nút "Chọn môn".
- Bỏ "Tập thử": bé dễ tưởng đã soạn thật. Danh sách năm bước đã duyệt (B09) vẫn dùng ở việc ba mẹ giao và thẻ tự chọn.
- Chọn thứ khác trong tuần chỉ nằm trong "Sửa môn".

### 6.7 Của tớ
- Giữ căn phòng. Bỏ nút "Lịch sử" ở đầu trang, lịch sử nằm trong Khu vườn ("Xem lại").
- **Kể chuyện:** chạm một khuôn mặt thì lưới thu lại còn khuôn mặt đó, với hai nút **Gửi** và **Kể thêm**. "Chuyện tớ đã kể" chỉ hiện khi đã có chuyện. "Ba mẹ sẽ đọc được" vẫn cạnh nút Gửi.
- **Nhìn lại:** ba đèn. Nút Gửi chỉ hiện khi đã viết.
- **Thư trống:** nút "Kể chuyện cho ba mẹ". **Điều tớ thích trống:** nút "Chọn việc để thử".
- **Khu vườn:** bỏ hai liên kết cuối trang, vì đã có ✋ ở đầu trang.

### 6.8 Lạc là ai? và Tìm người lớn
- "Lạc là ai?" còn một câu của Lạc và hai ô bấm mở: **Ba mẹ thấy gì** và **Ba mẹ không thấy gì**. Nội dung bên trong giữ đủ, không bớt mục nào.
- "Tìm người lớn" thêm **nút gọi 111**, trước đây chỉ có ở "Lạc là ai?". Vẫn ghi "Lạc không tự gọi ai được."

## 7. Nghiệm thu

### Số chạm

| Việc bé làm, tính từ Nhà | Trước | Sau |
|---|---:|---:|
| Làm và báo xong một việc 3 bước | 7 | 6 |
| Gõ một đề và bắt đầu giải (không tính gõ chữ) | 4 | 2 |
| Chọn một đề mẫu và bắt đầu giải | 4 | 3 |
| Soạn cặp lần đầu, tới lúc thấy các môn | 2 | 1 |
| Gửi một khuôn mặt cảm xúc | 3 | 3 |

Cột Trước đi theo nút chính của từng màn. Trước đây còn hai lối tắt ở màn đầu Hỏi bài (ô nhắn và hai đề gợi ý) chỉ mất 2 chạm. Vòng này bỏ hai lối đó để màn đầu bớt rối, nên người đã quen lối tắt sẽ thấy đề mẫu xa hơn một chạm.

### Trần cho mỗi màn (390 × 844)
Đếm như mục 2, gồm cả đầu trang. Máy thử không có giọng tiếng Việt nên không tính nút Nghe.

| Màn | Trước | Trần |
|---|---:|---:|
| Nhà | 8 | 7 |
| Việc | 5 | 6 |
| Việc, chưa làm | 10 | 4 |
| Việc, đang làm | 7 | 7 |
| Việc, hết bước | 7 | 4 |
| Tự chọn việc | 15 | 7 |
| Tự chọn, đã mở thẻ | 9 | 4 |
| Hỏi bài (chưa bật ảnh) | 9 | 5 |
| Đọc đề | 12 | 8 |
| Chọn phép tính | 16 | 9 |
| Tính (không kể phím số) | 12 | 7 |
| Của tớ | 9 | 7 |
| Lạc là ai? | 115 chữ | 45 chữ |

Các trần này kiểm bằng `web/e2e/don_gian.e2e.py`.

> **Đổi ở vòng 3 ([34](34-lam-cung-lac.md)):** màn việc "chưa làm" và "hết bước" nâng trần từ 4 lên 7 chỗ bấm, vì đặc tả mới thêm ba ô chọn kiểu làm và ba mặt Dễ, Vừa, Khó. Cả hai đều bỏ qua được; số chạm từ Nhà tới lúc báo xong vẫn là 6. Các trần khác giữ nguyên.

### Phải còn đúng
1. Báo xong là do bé bấm, ba mẹ mới xác nhận được. Máy chủ không đổi.
2. Từ nguy hiểm được bắt ở màn gõ đề, ở Hỏi Lạc và ở Kể chuyện.
3. Đề từ ảnh phải xác nhận. Thiếu số thì không giải.
4. Mọi chỗ giúp vẫn ghi "có gợi ý", không ghi là tự làm.
5. Bàn phím, trình đọc màn hình, 360 px, chữ 200%, giảm chuyển động, lỗi mạng.
6. Sửa kiểm thử vì **bố cục đổi** thì được. Bỏ một kiểm tra về quyền, an toàn hay trạng thái thì không.

## 8. Thử với trẻ thật trước khi tin

Sáu em: ba em 8–9 tuổi, ba em 10–12 tuổi. Mỗi em 20 phút, có ba mẹ đồng ý, **không ai chỉ tay**. Không ghi tên, mặt hay giọng của trẻ vào repo.

| Nhờ em | Đạt khi |
|---|---|
| "Con xem hôm nay phải làm gì, rồi làm đi" | Bấm đúng nút đầu tiên trong 10 giây, không hỏi người lớn |
| "Con làm xong rồi, báo ba mẹ đi" | Không nhầm với "Cần giúp" |
| "Con hỏi Lạc bài này" (đưa đề giấy) | Vào được bài. Ghi lại em mất bao lâu để gõ |
| "Con không hiểu, làm sao bây giờ?" | Tự tìm ra Gợi ý hoặc ✋ |
| "Con thấy app này cho mấy tuổi?" | Em 11–12 tuổi không chê là app của em bé |

Từ hai em trở lên vướng cùng một chỗ thì sửa chỗ đó trước. Nếu gõ đề quá lâu thì ưu tiên chụp ảnh hoặc nói, không trau chuốt thêm ô gõ.

## 9. Chia việc

Chủ sản phẩm yêu cầu dùng agent phụ. Mỗi agent chỉ sửa file của mình.

| Đợt | Phần | File |
|---|---|---|
| 1 | Phần chung (6.0), 6.8 | `components/child/*` (mới), `ChildShell.tsx`, `growth/child/ChildPage.tsx`, `globals.css`, `(child)/gioi-thieu/**` |
| 2A | Nhà, Việc, Tự chọn (6.1–6.4) | `(child)/page.tsx`, `nha.module.css`, `(child)/viec-hom-nay/**` |
| 2B | Hỏi bài (6.5) | `(child)/hoi-bai/**` |
| 2C | Soạn cặp, Của tớ (6.6, 6.7) | `(child)/chuan-bi-cap/**`, `(child)/tien-bo/**`, `growth/child/**` |
| 3 | Kiểm thử chung, đo lại, chụp ảnh sau | `e2e/**`, mục 10 |

## 10. Kết quả

Đo ngày 25/12/2026, cùng cách với mục 2: máy chủ thật, CSDL tạm, bé giả 8 tuổi, 390 × 844. Ảnh ở [reports/ux-32/sau](reports/ux-32/sau), so với [reports/ux-32/truoc](reports/ux-32/truoc).

| Màn | Chữ trước | Chữ sau | Chỗ bấm trước | Chỗ bấm sau |
|---|---:|---:|---:|---:|
| Nhà | 28 | 19 | 8 | 7 |
| Việc | 20 | 14 | 5 | 5 |
| Việc, chưa làm | 42 | 14 | 10 | 4 |
| Việc, đang làm | 30 | 8 | 7 | 6 |
| Việc, hết bước | 44 | 12 | 7 | 4 |
| Tự chọn việc | 27 | 12 | 15 | 7 |
| Tự chọn, đã mở thẻ | 38 | 18 | 9 | 4 |
| Hỏi bài | 15 | 17 | 9 | 5 |
| Đọc đề | 24 | 19 | 12 | 8 |
| Chọn phép tính | 22 | 15 | 16 | 9 |
| Tính (gồm 12 phím số) | 30 | 24 | 24 | 18 |
| Soạn cặp, lần đầu | 21 | 33 | 3 | 13 |
| Của tớ | 26 | 21 | 9 | 7 |
| Lạc là ai? | 115 | 41 | 3 | 4 |

- **Soạn cặp nhiều chữ hơn là có chủ ý.** Mười môn hiện ngay thay vì nằm sau nút "Chọn môn", nên bớt một chạm. Trên màn chỉ có một câu hỏi, và mỗi môn có hình.
- Màn đang làm việc và đang giải bài ít chữ hơn một phần vì bốn tab dưới đã ẩn (6 chữ).
- Số chạm đúng như mục 7: báo xong việc 3 bước là 6, gõ đề là 2, đề mẫu là 3, soạn cặp là 1, gửi khuôn mặt là 3.

### Khi mở thêm trợ giúp thì vượt trần
Các trần ở mục 7 tính cho lúc mới vào màn. Khi bé bấm thêm, số chỗ bấm tăng:

| Tình huống | Chỗ bấm |
|---|---:|
| Đang làm, đã xong một bước, mở Gợi ý (thêm "Hỏi bài" và "Quay lại bước trước") | 8 |
| Chọn phép tính, sau khi xin Gợi ý (thêm "Xem cách làm") | 10 |
| Chọn phép tính, đang mở Hỏi Lạc | 15 |

Trường hợp cuối là chỗ rối nhất còn lại. Nên xem khi thử với trẻ.

### Khác với đặc tả
- Việc không có bước nào vẫn hiện "Cần giúp", vì nếu bỏ thì bé không còn cách báo ba mẹ.
- Khi đã báo cần giúp, dòng "Đang cần giúp" ở lại để bé biết đã gửi.
- Màn đã báo xong không còn danh sách bước. Câu hẹn giờ không hiện lại khi đang làm.
- "Xem lại" trong Khu vườn gộp cả danh sách Lịch sử cũ.
- Nút "Thôi" ở Kể chuyện và Nhìn lại đã bỏ. Bé thoát bằng mũi tên ở đầu trang, không gửi gì.
- Lúc hỏi "Mai con học gì?", dòng việc ba mẹ giao tạm ẩn. Nó hiện lại sau khi chọn môn, và luôn có ở tab Việc.

### Lỗi dạy học tìm thấy khi làm
Đề "24 cái kẹo chia đều cho 4 bạn, hỏi mỗi bạn được mấy" trước đây được giảng ngược thành "mỗi nhóm có 4, hỏi có mấy nhóm". Đã sửa trong `web/lib/math-eval.ts`, có kiểm thử. Lỗi này có từ trước vòng này.

### Kiểm thử
Chạy trên bản dựng cuối, ngày 25/12/2026:

- `tsc` sạch, `npm test` 567/567.
- `web/e2e/don_gian.e2e.py` (mới, kiểm mục 7): 77/77.
- Toàn bộ 36 bộ trình duyệt: 34 bộ đạt, 2.242 kiểm tra xanh, 2 đỏ.
- Hai kiểm tra đỏ (`hanh_trinh`, `progress_ux`) là một lỗi: trang Tiến bộ của **ba mẹ** có 94 chữ, trần 90. Lỗi theo ngày: cùng một bản dựng, giả ngày 24 thì 90 chữ, từ ngày 25 thì 94, vì dữ liệu mẫu hiện thêm "Tháng trước con muốn thử…". Vòng này không sửa trang đó, và không nới trần.
- Phần nghe bằng micro trong `bang_trang` không chạy ở lượt cuối, vì cần bản dựng bật micro. Agent đã chạy phần này với micro giả khi làm đợt 2B.
- Soạn cặp lúc đã đủ đồ có 42 chữ với dữ liệu mẫu. Trạng thái này chưa có trần, bộ kiểm chỉ in số.
- Khi mai là Chủ nhật, vài kiểm tra về món trong cặp tự bỏ qua.

### Chưa kiểm
- **Chưa có trẻ nào dùng thử.** Mọi con số ở trên đo màn hình, không đo việc bé có hiểu hay không. Mục 8 vẫn phải làm.
- Chưa thử trên điện thoại thật, chưa nghe giọng Việt thật (máy đo không có giọng), chưa thử đọc ảnh thật.
- Chưa chụp ảnh các trạng thái ít gặp của màn việc: ba mẹ đã xác nhận, việc bị hủy, việc được mở lại.

## 11. Chưa làm trong vòng này

- **Đăng nhập của bé** (`/vao`) vẫn phải gõ tên dạng `be-4821` và PIN. Nên cho máy nhớ tên để bé chỉ gõ PIN, nhưng cần quyết về máy dùng chung.
- **Chụp ảnh bài** đang tắt vì chưa chọn nhà cung cấp đọc ảnh. Đây có lẽ là thứ giúp bé nhiều nhất, vì gõ một đề có lời văn rất mệt.
- **Nói thay vì gõ** chờ duyệt quyền và nhà cung cấp ([23](23-chia-task.md) V01, V02).
- **Giọng đọc** là giọng của máy, chưa thử với trẻ và tùy máy mới có.
- Khu ba mẹ chưa đụng tới.
