# 37. Mỗi ngày một khác: nâng cấp nội dung và trải nghiệm

**Trạng thái: đề xuất, 25/12/2026, chưa duyệt, chưa sửa mã.** Bảy agent nghiên cứu, một người đối chiếu và chọn. Báo cáo gốc: [reports/nghien-cuu-37](reports/nghien-cuu-37). Chưa trẻ thật nào thử.

## 1. Kết luận

Chủ sản phẩm nói đúng: nội dung quá mỏng. Nhưng chỉ đổ thêm bài thì vẫn chán, vì có ba nguyên nhân chồng lên nhau:

| | Nguyên nhân | Số đo |
|---|---|---|
| 1 | **Có mà bé không gặp được** | Bé không bấm lời rủ thì cả 365 ngày Lạc chỉ rủ 11 trong 37 đích. Hỏi "vì sao mèo kêu rừ rừ" thì Lạc bảo chưa làm được, dù app có bài đó |
| 2 | **Hôm nay giống hôm qua** | 0 nội dung theo ngày, mùa, lễ. Cả 16 bài "Vì sao?" đi cùng một khuôn. Chơi xong phòng của bé vẫn y nguyên |
| 3 | **Kho thật sự mỏng** | Bé 8 tuổi chơi 10 phút mỗi ngày: truyện hết sau 17 ngày. Từ ngày 31 đến 60, chỉ 34% món là mới, riêng trang truyện 8% |

Số đo ở dòng 3 từ mô phỏng bằng mã thật với bé tưởng tượng; thời lượng và xác suất do agent đặt ([R7](reports/nghien-cuu-37/R7.md)). Dòng "11 trong 37" đã được kiểm lại độc lập.

**Hướng chọn:** không chạy đua số lượng. Cho app bốn nguồn mới tự chảy vào mỗi ngày, rồi mới nhân kho.

```text
Ngày thật (trăng, Tết, mùa)  ─┐
Kho dữ kiện + trò tự sinh    ─┤
Sách tranh giấy phép mở      ─┼─▶  Đạo diễn  ─▶  "Hôm nay": 2 món, bé chọn 1  ─▶  để lại dấu trong phòng
Bé và gia đình tự làm        ─┘        ▲                                                  │
                                       └────────────── hôm sau nhắc lại ──────────────────┘
```

## 2. Nghiên cứu nói gì

| Điều tìm được | Tin tới đâu | Ta làm gì |
|---|---|---|
| Trò Toán có 45 câu giữ chơi lâu hơn 6 câu; nhưng cấu hình chơi lâu nhất lại học chậm nhất ([Lomas 2013](https://dx.doi.org/10.1145/2470654.2470668)) | Khá, đo trong một phiên | Cần thêm kho, nhưng **không lấy thời gian chơi làm mục tiêu** |
| Robot nhớ và nối chuyện giữ hứng hơn, 46 trẻ 8–10 tuổi ([Ligthart 2022](https://repository.tudelft.nl/file/File_b5a68672-4d06-4580-960e-2a3e1f20208f)) | Vừa: so hai nhóm p = 0,07, chưa đạt | Hôm sau nhắc lại việc hôm trước |
| 321 trẻ có robot ở nhà 8 tuần: đa số giảm dùng sau vài tuần, gần 30% dùng đều ([UvA](https://www.uva.nl/en/shared-content/faculteiten/en/faculteit-der-maatschappij-en-gedragswetenschappen/news/2022/07/social-robots-and-children.html)) | Vừa, đọc tin tóm tắt | Phải thử đủ 4 tuần, không tin lời khen ngày đầu |
| Được chọn làm tăng hứng, mạnh hơn ở trẻ; thưởng hứa trước làm giảm ([Patall 2008](https://doi.org/10.1037/0033-2909.134.2.270), [Deci 1999](https://doi.org/10.1037/0033-2909.125.6.627)) | Khá, phân tích gộp | Hai món chọn một. Vẫn không xu, không chuỗi ngày |
| Truyện do AI viết giống nhau hơn truyện người viết ([arXiv 2606.17350](https://arxiv.org/abs/2606.17350)) | Vừa, đọc tóm tắt | Mã giao khuôn và chủ đề, AI chỉ viết lời |
| Tỉ lệ câu hỏi AI viết dùng được rất chênh: 49% đến 86% | Yếu cho ta: tiếng Anh, người lớn | Người duyệt mọi câu nói về sự thật; tự đo trên lô đầu |

**Không tìm được:** số liệu trẻ Việt Nam 8–12 chán app vì sao; thử nghiệm so "thêm nội dung" với "thêm tính năng" qua nhiều tuần. Hướng này là giả thuyết, phải thử với trẻ.

## 3. Bốn nguồn mới

### A. Ngày thật
Mã tự tính ngày âm, tiết khí, pha trăng; bảng khoảng 40 mốc mỗi năm có nguồn. Tuần 30/1/2027 Lạc kể chuyện ông Công ông Táo; 5/2 hỏi "Sao năm nay không có 30 Tết?"; đêm rằm rủ ra nhìn trăng.
- Lịch âm có sẵn trong JavaScript tính Tết 2027 thành 7/2, đúng phải là **6/2** (trăng non lúc 22:56 giờ Việt Nam, đã tính kiểm). App phải có mã riêng và test đối chiếu.
- Lỡ ngày không mất gì, xem lại được. Không nói "hôm nay trời mưa" vì app không biết thời tiết.
- Lịch 8 tuần đầu: [R5](reports/nghien-cuu-37/R5.md).

### B. Kho dữ kiện và trò tự sinh
Nay có 81 vật, mỗi vật 33 đặc điểm. Duyệt sạch rồi mở lên khoảng 250 vật thì mã tự ra đề, tự kiểm chỉ có một đáp án:
- **Thám tử:** sáu nghi phạm, lật từng manh mối. Bản thử ra khoảng 1.000 vụ từ 81 vật.
- **Kẻ lạc loài:** vật nào khác các vật kia, vì sao.
- **Ngân hàng Toán:** 14 câu lên vài trăm, dùng bộ giải đã có.

Dữ liệu hiện chưa đủ sạch để chấm đúng sai (ví dụ ếch bị ghi là không ai nuôi). Phải duyệt trước.

### C. Sách tranh giấy phép mở
[Global Digital Library](https://digitallibrary.io/vi/) có 190 sách tiếng Việt, **118 cuốn CC BY 4.0** (được dùng cả thương mại, phải ghi nguồn), có tranh vẽ. Đã gọi API và đọc thử để kiểm. Khoảng 33 cuốn đúng sức 8–12; còn lại hợp đọc cho em nghe.
- Lạc đọc to, dừng một hai chỗ hỏi "con nghĩ sao?". Sách nằm trên kệ ở "Của tớ", không thêm tab mới.
- Chép về thành tệp tĩnh, mỗi cuốn phải có nguồn, giấy phép và người duyệt. Mã chặn sách phi thương mại.
- Kho khác: tục ngữ và *Luân lý giáo khoa thư* trên Wikisource. **Không** lấy truyện cổ tích ở đó vì không rõ bản in gốc.

### D. Bé và gia đình tự làm
**Tớ đố cả nhà:** bé chọn con vật, chọn ba manh mối hoặc hai con số, mã kiểm đề giải được, rồi đưa máy đố ba mẹ, ông bà. Người lớn giải xong đố lại. Không có ai ở nhà thì Lạc giải thử.
**Một thứ, năm lần ngắm:** hạt đậu, mặt trăng, bóng nắng. Mỗi lần vẽ một nét, đoán lần sau. Năm *lần*, không phải năm ngày liền.
- Ba agent độc lập cùng đề xuất hướng cho bé tự làm. Bằng chứng cho đúng lứa tuổi này mới là gián tiếp.
- Chỉ trong nhà, không đăng công khai, cần quyền riêng mặc định tắt.

## 4. Bốn đợt

| Đợt | Làm gì | Bé thấy khác gì |
|---|---|---|
| **1. Nối lại** (chưa cần nội dung mới) | Đạo diễn rủ đủ mọi bài và đưa ra 2 món để chọn; Hỏi bài tìm sang "Vì sao?"; kệ nhận cả trang "Vì sao?" và "Dạy Lạc"; hôm sau nhắc đúng điều bé đã đặt; giữ lời "Lần sau…"; đáp án nhiễu cùng nhóm; hình cho 55 vật còn thiếu; sửa "ông gác cổng" đang vẽ thành con cua | Ngày 2 Lạc nhớ chuyện hôm qua, phòng có thêm đồ |
| **2. Hôm nay** | Lịch âm, trăng, mốc năm; 8 tuần nội dung từ nay qua Tết; khoảng 30 sách tranh | Mở app ngày nào thấy đúng ngày đó |
| **3. Tự sinh và tự làm** | Duyệt kho dữ kiện; Thám tử, Kẻ lạc loài; Tớ đố cả nhà; Một thứ năm lần ngắm | Có vụ án mới mỗi ngày, có đề của chính mình |
| **4. Nhân kho** | Thêm 4–6 khuôn kịch bản trước, rồi 36 lên 80 kịch bản, "Hai thật một bịa" 41 lên 150, câu đố 64 lên 200; ngân hàng Toán theo lớp | Tới ngày 60 vẫn còn mới |

Đợt 1 làm trước vì rẻ nhất và làm cho mọi nội dung sau này có giá trị: thêm bài vào một đạo diễn chỉ rủ 11 đích thì bé cũng không gặp.

**Không cần khóa AI.** Agent viết nháp lúc xây, mã kiểm, người duyệt, rồi mới vào app. AI không viết thẳng cho trẻ xem.

## 5. Đo bằng gì

| Đo (chạy lại mô phỏng [R7](reports/nghien-cuu-37/R7.md)) | Nay | Sau đợt 1 | Sau đợt 4 |
|---|---|---|---|
| Đích Lạc rủ được trong 60 ngày, bé không bấm | 11/37 | 37/37 | mọi bài |
| Món mới ngày 31–60, bé 10 phút mỗi ngày | 34% | không kỳ vọng tăng nhiều | ≥ 70% |
| Trang truyện mới ngày 31–60 | 8% | như trên | ≥ 50% |
| Số bài tối đa chung một khuôn | 16/16 | 16/16 | ≤ 1/4 số bài |
| Buổi chơi để lại dấu bé thấy được | gần như không | mọi hoạt động trừ tâm sự | giữ |

Mô phỏng chỉ đo độ lặp, không đo vui. Sau đợt 2 cần 5–8 bé dùng thử 4 tuần, ba mẹ đồng ý. Câu hỏi chính: **tuần thứ tư bé có tự mở app khi không ai nhắc không?**

## 6. Không làm
- Xu, điểm, chuỗi ngày, quà ngẫu nhiên, bộ sưu tập thiếu ô, thông báo nhớ nhung.
- Hàng trăm bài cùng khuôn. Để AI viết sự thật rồi AI khác gật là xong.
- Chép sách giáo khoa, truyện cổ tích không rõ bản in, bộ đề cào từ trang giải bài.
- Kho cộng đồng công khai cho trẻ.
- Lấy nhật ký hay tâm trạng để chọn nội dung.
- Hứa "đề theo sở thích thì học giỏi hơn": hiệu ứng nhỏ, có nghiên cứu không thấy.

## 7. Cần chủ sản phẩm quyết
1. **Ai duyệt nội dung?** Đây là nút cổ chai, không phải tiền AI. Ước chừng 8–12 giờ cho kho dữ kiện, thêm 5–10 phút mỗi kịch bản có sự thật (suy đoán, chưa đo).
2. **App hỏi thêm lớp học?** Nay chỉ biết nhóm tuổi. Không có lớp thì không gợi ý được theo bài trên trường. Phần Toán lại mới có Toán 3 tập 1, từ tháng 1 nhiều khả năng không còn khớp.
3. **Gia đình nào thử?** Cần 5–8 bé sau đợt 2.
