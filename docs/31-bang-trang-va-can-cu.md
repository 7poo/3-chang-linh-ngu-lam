# 31 · Hỏi bài bằng bảng trắng, và góc nhìn cho từng màn của bé

Trạng thái: chủ sản phẩm yêu cầu ngày 24/12/2026. **Phần A đã dựng** (dữ liệu giả). **Phần C là đề xuất**, chưa làm. Chưa có trẻ thật nào thử.

> Bố cục, số bước và nhãn nút ở khu của bé nay theo [32](32-don-gian-hoa-cho-be.md). Luật quyền, an toàn và hợp đồng mã ở đây vẫn đúng.

## A. Hỏi bài: đã dựng

Một màn gồm hai phần. **Bảng trắng** giữ mọi thứ của bài: đề, dấu con đánh, hình vẽ, phép tính, chỗ nháp. **Lạc đứng dưới bảng**, mỗi lúc nói một câu ngắn. Con trả lời bằng cách chạm, gõ hoặc nói.

| Bước | Con làm gì | Lạc làm gì |
|---|---|---|
| 1. Hiểu đề | Chạm vào câu hỏi của đề, rồi chạm từng số | Gạch chân câu hỏi, khoanh số. Chạm nhầm thì nói "Câu này kể chuyện. Câu nào đang hỏi con?" |
| 2. Chọn phép tính | Chọn hoặc nói "phép cộng" | "Con chưa hiểu" thì kể lại đề bằng câu ngắn và **vẽ hình** lên bảng |
| 3. Tính | Bấm số, hoặc nói "mười bảy". Có chỗ nháp | Gợi ý theo nấc |
| 4. Xem lại | Thấy phép tính đủ trên bảng, cạnh câu hỏi đã gạch chân | Nói đúng điều đã xảy ra: tự làm hay có xem gợi ý |

- **Đọc hiểu bỏ qua được** bằng "Con hiểu rồi". Phép tính trơn như `36 : 6` thì vào thẳng bước 2.
- **Hình đúng loại đề**: gộp, bớt, nhiều hơn, ít hơn, nhóm bằng nhau, chia đều, chia nhóm. Chỗ cần tìm luôn là dấu hỏi.
- **Nhắn Lạc** hiểu các ý: chưa hiểu, vẽ, vì sao, từ này là gì, xin đáp án, mệt, bạn là ai, từ nguy hiểm. Ngoài các ý đó thì nói thật là chỉ giúp được bài này.
- **Không nói như AI**: không mở bài, không khen chung chung, không giảng một đoạn dài, không liệt kê.
- **Nháp** chỉ nằm trên màn đang mở, không gửi và không lưu.

### Trò chuyện bằng tiếng
- Lạc đọc to đúng những chữ đang hiện, xong thì tới lượt con. Con im lặng thì micro nghỉ, không tự nghe tiếp.
- Nghe được **số hoặc phép tính** thì hỏi lại "Con nói 17?" trước khi chấm, vì máy hay nghe nhầm trẻ em. Nghe được **câu hỏi** thì đáp ngay.
- **Micro mặc định TẮT.** Trình duyệt có thể gửi giọng nói sang hãng làm ra nó, nên trẻ chưa được dùng cho tới khi duyệt quyền và nhà cung cấp ([23](23-chia-task.md) V01, V02). Bản thử cho người lớn: build với `NEXT_PUBLIC_LAC_MIC=1`.
- Khi micro tắt, nút là "Nghe Lạc": chỉ dùng giọng tiếng Việt cài sẵn trong máy. Máy không có giọng thì báo và dùng chữ.

### Giới hạn cần biết
- **Đây chưa phải AI trả lời tự do.** Lời của Lạc soạn sẵn theo luật, vì chưa chọn nhà cung cấp AI. Đổi lại không bịa và không lộ đáp án.
- Chỉ hướng dẫn được **Toán lớp 3 một bước** (+ − × :). Bài hai bước, hình học, đổi đơn vị, Tiếng Việt thì chưa.
- Câu con nhắn không lưu, không ghi log. Lần nào Lạc giúp thì hồ sơ ghi "có gợi ý", không ghi là tự làm.

## B. Căn cứ

Cột "Tin tới đâu" là đánh giá của người viết. Phần lớn đọc từ tóm tắt hoặc trang giới thiệu, chưa đọc toàn văn.

| Điều nghiên cứu cho thấy | Tin tới đâu | Dùng vào đâu |
|---|---|---|
| Gần 1.000 học sinh cấp ba ở Thổ Nhĩ Kỳ: AI trả lời tự do giúp làm bài luyện tốt hơn 48%, nhưng khi thi không có AI thì **kém 17%**. Bản chỉ đưa gợi ý do giáo viên soạn thì không bị kém, cũng không hơn ([Wharton](https://knowledge.wharton.upenn.edu/article/without-guardrails-generative-ai-can-harm-education), [PNAS](https://econpapers.repec.org/RePEc:nas:journl:v:122:y:2025:p:e2422633122)) | Khá. Một trường, học sinh lớn hơn | Không đưa đáp án khi con xin |
| Dạy nhận dạng loại đề bằng sơ đồ giúp trẻ tiểu học giải toán có lời văn: 21 nghiên cứu, 3.408 em, g = 1,57 với bài cùng loại ([phân tích gộp 2017](https://eld.bl.uk/catalog/100072653733_0x000001)) | Hướng thì chắc, con số có thể bị thổi cao | Hình trên bảng |
| Phần mềm gia sư thông minh, đa số dẫn từng bước (d khoảng 0,76), hơn chỉ báo đúng sai ở đáp số (khoảng 0,31) ([VanLehn 2011](https://eric.ed.gov/?id=EJ946764), số thứ hai lấy từ nguồn tóm tắt) | Khá | Bốn bước |
| Bắt giải thích lý do khi đang xem bài mẫu **có thể làm giảm** hiệu quả ([phân tích gộp 2023](https://link.springer.com/content/pdf/10.1007/s10648-023-09745-1.pdf)) | Khá | Không bắt con gõ "vì sao" |
| Máy nghe nhầm khoảng 18% số từ ở trẻ 6–10 tuổi, 11% ở 11–12 tuổi, người lớn khoảng 5% ([Learning Agency](https://the-learning-agency.com/guides-resources/closing-the-child-speech-recognition-gap-evidence-limitations-and-paths-forward/)) | Khá. Tiếng Anh, tiếng Việt chưa đo | Hỏi lại trước khi chấm |
| UNICEF (6/2026): ngay từ đầu cho trẻ biết đây là máy, không mồi quay lại, không tạo cảm giác lệ thuộc, có đường chuyển sang người lớn ([khuyến nghị](https://www.unicef.org/media/181136/file/UNICEF-When-AI-becomes-friend-Business-recommendations-2026.pdf)) | Cao, là khuyến nghị chính thức | Lời giới thiệu, từ nguy hiểm, không chuỗi ngày |
| Lập kế hoạch **"Khi… thì…"** giúp trẻ đạt mục tiêu hơn: 42 nghiên cứu, 12.957 em, tuổi trung bình 10,67, g = 0,31, trẻ nhỏ hơn được lợi nhiều hơn ([tổng quan 2026](https://ifp.nyu.edu/2026/meta-analyses-systematic-reviews/bjop-70065-2/)) | **Cao nhất trong bảng**, đúng lứa tuổi | Màn Việc |
| Được chọn làm tăng hứng thú, ở trẻ mạnh hơn người lớn, rõ nhất khi có 2–4 lần chọn ([Patall 2008](https://pubmed.ncbi.nlm.nih.gov/18298272/)) | Khá | Tự chọn việc |
| Phần thưởng vật chất hứa trước làm giảm hứng thú tự thân, trẻ em bị nặng hơn sinh viên ([128 nghiên cứu](https://pubmed.ncbi.nlm.nih.gov/10589297/)) | Khá, còn tranh luận | Không điểm, không xu |
| Trẻ làm việc nhà nhiều hơn lúc mẫu giáo thì tới lớp 3 tự đánh giá mình cao hơn ([9.971 em](https://spacecoastdaily.com/2019/05/health-spotlight-chores-prove-to-enhance-later-self-competency-in-young-children/)) | Vừa. Chỉ là đi cùng nhau, không chứng minh nguyên nhân | Việc nhà |
| Viết ra cảm xúc giúp trẻ 10–18 tuổi rất ít (g = 0,127). Tiểu học chưa rõ, nên viết **có dẫn dắt** ([tổng hợp](https://ojp.gov/ncjrs/virtual-library/abstracts/how-effective-are-expressive-writing-interventions-adolescents-meta), [Southampton](https://eprints.soton.ac.uk/389518)) | Khá | Kể chuyện |
| Ba mẹ đón nhận và gọi tên cảm xúc thì con điều hòa cảm xúc tốt hơn ([tổng quan](https://www.cambridge.org/core/product/05FABC9099C3149B0A579588A2F309A6/core-reader)) | Vừa | Thư, lời đáp |
| Thở chậm 1 phút làm trẻ khoảng 7 tuổi dịu lại ([Stanford](https://ed.stanford.edu/node/16428)). Trẻ 9–13 tuổi thì **không thấy tác dụng ngay**, trừ lúc lo hơn thường ngày ([thử nghiệm 2023](https://pubmed.ncbi.nlm.nih.gov/35704507/)) | Lẫn lộn | Thở cùng Lạc |
| Khen nỗ lực thay vì khen giỏi: kết quả đầu rất đẹp, lần làm lại gần đây gần như không thấy gì ([bản thảo](https://www.researchsquare.com/article/rs-11795652/v1)) | Yếu | Nói đúng việc đã làm |
| Việt Nam, 10–17 tuổi (5.996 em, 2021): **3,3%** có rối loạn tâm thần trong 12 tháng, lo âu 2,3% ([V-NAMHS](https://blogs.rch.org.au/cah/files/2024/02/Adolescent-mental-health-in-Indonesia-and-Vietnam-slides.pdf)). UNICEF Việt Nam nêu khoảng 1/5 em có **vấn đề** tâm lý và chỉ 5% phụ huynh nhận ra con cần giúp ([trang UNICEF](https://www.unicef.org/vietnam/vi/suc-khoe-tam-than)) | Hai con số đo hai thứ khác nhau, không cộng hay so được | App không chẩn đoán, nhưng phải giúp ba mẹ **để ý sớm** |

**Tìm mà không có:** nghiên cứu về trẻ tự soạn cặp, tỉ lệ trẻ Việt Nam tiểu học được kèm bài ở nhà, cỡ nút và tốc độ gõ riêng cho 8–12 tuổi. Những chỗ này phải hỏi trẻ và ba mẹ thật.

## C. Từng màn còn lại: nhìn gì, nên đổi gì

**Hướng chung:** mỗi màn trả lời đúng một câu hỏi của bé, mỗi lúc một việc, và kết thúc ở đời thật chứ không ở trong app.

| Màn | Nhu cầu của bé | Đang vướng | Nên đổi |
|---|---|---|---|
| **Nhà** | "Giờ mình làm gì?" | Việc cần làm và bốn lối vào tranh nhau, giờ nào cũng như nhau | Một việc nổi bật theo buổi: chiều là học, tối là soạn cặp rồi kể chuyện. Các lối khác nhỏ lại |
| **Việc** | "Mình tự làm được" | Có việc nhưng không có **lúc nào làm**. "1/7 việc" đọc như điểm số | Thêm **"Khi… thì…"**: bé chọn "Khi ăn tối xong" rồi "thì ôn bảng nhân". Bỏ "1/7" |
| **Tự chọn việc** | "Mình được quyết" | Ổn. Bốn thẻ là vừa | Giữ. Đưa món bé đã bấm thích lên trước |
| **Soạn cặp** | "Mình không quên đồ" | Danh sách giống nhau mọi ngày. "Mở việc" không nói lên điều gì | Theo **thời khóa biểu ngày mai**, kéo từng món vào cặp. Nút là "Soạn cặp" |
| **Kể chuyện** | "Có người nghe mình" | Sáu chủ đề, ô viết, sáu khuôn mặt cùng lúc | Từng bước: khuôn mặt, chủ đề, rồi **câu mở sẵn** như "Hôm nay ở lớp, tớ…". Viết ít cũng gửi được |
| **Thở cùng Lạc** | "Mình muốn dịu lại" | Chỉ có một cách | Giữ là lựa chọn, không hứa hết buồn. Thêm: uống nước, đi lại, ôm ai đó |
| **Thư** | "Ba mẹ có đọc" | Ổn, là vòng quan trọng nhất | Nhắc **ba mẹ** khi con kể mà chưa ai đáp. Không nhắc bé |
| **Nhìn lại** | "Mình muốn gì tiếp" | "Muốn thử" viết xong nằm im | Biến "Muốn thử" thành một việc "Khi… thì…" |
| **Khu vườn** | "Mình lớn lên" | "Con làm được nhiều thứ ghê!" là khen chung chung, biểu tượng khó đoán | Nói đúng một điều: "Tuần này con tự soạn cặp ba lần" |
| **Điều tớ thích** | "Mình là ai" | Kệ để ngắm, không dẫn tới đâu | Chạm một món thì hiện việc cùng loại để thử |

### Thứ tự nên làm
1. **"Khi… thì…" trong Việc.** Căn cứ mạnh nhất, đúng tuổi, và nối được với Nhìn lại.
2. **Kể chuyện từng bước với câu mở sẵn**, kèm nhắc ba mẹ đáp.
3. **Soạn cặp theo thời khóa biểu.**
4. Nhà theo buổi, rồi Khu vườn và Điều tớ thích.

### Đã dựng (vòng 31C, 24/12/2026)
Bảng trên là đề xuất ban đầu. Bản đã dựng khác ở vài chỗ:

- **Việc:** sáu thời điểm cố định, bỏ qua, đổi hay bỏ đều được. Không thông báo, không đếm đạt hay trượt; ba mẹ chỉ thấy câu kế hoạch hiện tại. Việc tự chọn hẹn cuối tuần còn mở tới hết Chủ nhật.
- **Nhà:** việc đang làm dở luôn đứng trước. Từ 18 giờ là soạn cặp, rồi kể chuyện (khi Sổ lớn lên bật). Còn lại là việc học, không có thì Hỏi bài.
- **Soạn cặp:** chạm để cho vào hoặc lấy ra, không phải kéo. Thời khóa biểu T2 đến T7, chọn bằng chạm.
- **Kể chuyện:** ba bước. Chỉ chạm câu mở mà chưa viết thêm thì không gửi như một chuyện.
- **Sau Mệt, Buồn, Lo:** "Tìm người lớn" đứng trước, dưới là Thở, Uống ngụm nước, Đi lại một chút. Chưa làm "ôm ai đó". Không lưu bé chọn cách nào.
- **Khu vườn:** nêu một việc có thật, **không đếm** ("Hôm qua con đã soạn cặp"), để không thành thành tích.
- **Thư:** ba mẹ thấy một dòng khi con kể trong 7 ngày mà chưa có lời đáp. Bé không thấy dòng này.
- **Nhìn lại:** "Muốn thử" dẫn tới Tự chọn việc; app không tự đoán loại việc từ câu bé viết.
- **Điều tớ thích:** chạm một món là mở việc cùng loại. Bỏ tim làm ở trang của việc.

### Thử với trẻ trước khi tin
Năm đến sáu em, có ba mẹ đồng ý, 20 phút mỗi em. Xem ba điều: em có chạm đúng câu hỏi mà không cần ai nhắc không; em bấm "Con chưa hiểu" hay bỏ ngang; hôm sau gặp đề cùng loại **trên giấy**, em có tự làm được không. Điều thứ ba quan trọng nhất.

## D. Hợp đồng mã

- `POST /api/media/study-sessions/{id}/lesson` thêm `action: "ask"` với `step`, `text` (tối đa 200 ký tự). Trả `{kind, say, help?, picture?, seq?}`. Có `help` thì ghi sự kiện `hint` trước khi trả. `action: "hint"` ở bước `plan`, mức 2 trở lên kèm `picture`.
- `server/learning/tutor.ts` (lời đáp và hình), `lib/read-problem.ts` (tách đề), `lib/talk.ts` (hiểu số chữ và phép tính), `lib/useVoice.ts` (tiếng), `hoi-bai/luyen/Board.tsx`, `hoi-bai/luyen/Talk.tsx`.
- Kiểm: `tests/tutor.test.ts`, `e2e/bang_trang.e2e.py`.

## E. Kết quả kiểm

Ngày 24/12/2026, trên bản gộp, chỉ dùng dữ liệu giả:

- Kiểm thử logic: 564/564 đạt.
- Kiểm thử trên trình duyệt: 35 bộ đều đạt. Lượt đầu có một lỗi: dòng nhắc ba mẹ làm trang Kiến thức cao 1358 px, trần là 1300 px. Đã ẩn dòng đó ở trang xem riêng từng mảng, rồi chạy lại ba bộ liên quan, đều đạt. Các bộ còn lại không chạy lại sau sửa đổi này.
- Bộ mới: `bang_trang`, `ke_hoach`, `ke_tung_buoc`, `nha_soan_cap`.

Chưa kiểm: trẻ thật, điện thoại thật, giọng nói thật, trình đọc màn hình thật.
