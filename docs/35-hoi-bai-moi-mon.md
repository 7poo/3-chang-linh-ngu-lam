# 35. Hỏi bài: nói chuyện với Lạc, bài hiện trên bảng

**Trạng thái: đề xuất ngày 25/12/2026, chờ chủ sản phẩm duyệt.** Chưa có dòng code nào của tài liệu này. AI đang tắt. Phần bảng đã được thay bằng [36](36-lac-giang-bai.md); tài liệu này còn giá trị ở mục 7 (điều kiện nhà cung cấp). Phạm vi ở đây rộng hơn [02](02-prd-mvp.md), nên phải duyệt trước khi làm.

## 1. Ý chính

Bé nói, gõ hoặc chụp bài. Lạc trả lời bằng giọng nói và viết từng bước lên bảng. Không hiểu bước nào thì chạm vào bước đó, Lạc phóng to và giảng lại theo cách khác.

Điểm khác với chatbot thường: **phần chính của màn hình là cái bảng, không phải dòng tin nhắn.** Trong chatbot, bước 2 trôi mất khi đang hỏi bước 4. Trên bảng thì mọi bước còn đó, chỉ vào được, phóng to được.

```
┌───────────────────────────────┐
│ Đề: Mảnh vườn hình chữ nhật…  │  ← luôn thấy, chạm để xem hết
├───────────────────────────────┤
│   [ hình vẽ: 8 m × 5 m ]      │
│   Bước 1  Chu vi là gì?    ✓  │
│   Bước 2  Cộng dài và rộng ◀  │  ← đang làm, sáng lên
│   Bước 3  …                   │  ← chưa mở
├───────────────────────────────┤
│ Lạc: "Dài cộng rộng được mấy?"│  ← câu đang nói, có chữ
│ [ ô trả lời ]                 │
│   ⌨ Gõ     🎤 Giữ để nói   📷 │
└───────────────────────────────┘
```

Máy tính: bảng bên trái, câu của Lạc và ô trả lời bên phải. Bản ghi cả cuộc nói chuyện nằm sau nút *Xem lại lời nói*.

## 2. Chạm vào một bước

| Nút | Lạc làm gì |
|---|---|
| **Giảng lại** | Nói cách khác, câu ngắn hơn |
| **Chia nhỏ** | Tách bước đó thành hai, ba bước con ngay tại chỗ |
| **Ví dụ khác** | Làm mẫu cùng kiểu với số khác, không dùng số của đề |
| **Vẽ ra** | Hình hợp với bước: hạt, thanh, trục số, phần bánh, hình học |

Giảng lại hai lần mà bé vẫn chưa hiểu thì Lạc hỏi "Chỗ nào làm cậu rối?" với ba lựa chọn. Lần thứ ba thì mời gửi bài cho ba mẹ hoặc thầy cô.

Hạt ở [34](34-lam-cung-lac.md) là một trong các hình của nút **Vẽ ra**, không còn là bước bắt buộc.

## 3. Bài hình: AI mô tả, máy vẽ

AI tự viết mã vẽ hình thì hay sai: có bài đo ghi 79% mã chạy được nhưng chỉ 57% đúng hình. Cách ít sai hơn là để AI gọi công cụ vẽ có luật ([Draw2Think](https://arxiv.org/pdf/2605.20743)). Nên chia việc như sau:

1. AI chỉ gửi mô tả: "hình chữ nhật ABCD, AB = 8, BC = 5, đơn vị m".
2. Code của mình kiểm: số có trong đề không, hình có tồn tại không (ví dụ ba cạnh tam giác 1, 2, 9 là không được).
3. Code tính tọa độ và vẽ, ghi đúng số đo. Số chưa biết ghi dấu "?".
4. Mỗi bước tô sáng đúng phần đang nói tới: cạnh, góc, chiều cao.

| Đợt | Hình |
|---|---|
| 1 | Hình vuông, chữ nhật, tam giác; chu vi, diện tích trên lưới ô vuông; đoạn thẳng, trung điểm; góc vuông, nhọn, tù |
| 2 | Hình ghép, bình hành, thoi, thang, tròn; đường cao |
| 3 | Hộp chữ nhật, lập phương xoay được; bé tự kéo điểm, đo thử |

Đề có hình in sẵn thì AI đọc ảnh, máy vẽ lại, rồi **bé xác nhận "Đúng hình này không?"** trước khi làm.

## 4. Giọng nói

| | Giữ nút để nói | Nói chuyện liên tục |
|---|---|---|
| Cảm giác | Như bộ đàm, chờ một nhịp | Như gọi điện, ngắt lời được |
| Kiểm nội dung | Máy chủ kiểm **trước** khi Lạc nói | Lạc có thể đã nói rồi mới kiểm được |
| Nghe nhầm | Hiện chữ cho bé sửa | Khó sửa giữa chừng |
| Chi phí | Thấp hơn | Cao hơn |

**Đề xuất: làm "giữ nút để nói" trước, nói liên tục sau khi đo đủ an toàn.** Lý do chính là cột kiểm nội dung.

- Tìm một lượt chưa thấy số đo máy nghe tiếng Việt của trẻ 8–12. Máy nghe trẻ em thường kém hơn người lớn, nên số trong đề luôn phải hiện lên để bé xác nhận.
- Lạc nói câu ngắn, luôn có chữ kèm, có nút tắt tiếng. Không lưu âm thanh.
- Mic chỉ mở khi bé giữ nút, có đèn báo.

**Ước tính chi phí nói liên tục:** với giá công bố của [OpenAI](https://developers.openai.com/api/docs/pricing), một buổi 10 phút (bé nói 4, Lạc nói 3) khoảng 0,1 USD với bản mini và 0,3 USD với bản thường. Đây là phép tính thô dựa trên số token mỗi phút do [bên thứ ba ước lượng](https://www.cekura.ai/blogs/openai-realtime-api-pricing), chưa tính phần nghe lại lịch sử, nên thực tế sẽ cao hơn. Phải đo lại.

## 5. Đúng hay sai: ai chịu trách nhiệm

| Loại | Ví dụ | Bé thấy |
|---|---|---|
| Máy kiểm được | Phép tính, phân số, chu vi, diện tích, đổi đơn vị | Lạc nói chắc chắn |
| AI trả lời, máy không kiểm được | Nghĩa của từ, vì sao trời mưa | "Tớ nghĩ là… cậu kiểm lại trong sách nhé" |
| Không chắc hoặc ngoài phạm vi | Đề mờ, thiếu dữ kiện | Hỏi lại, hoặc mời hỏi người lớn |

- AI đề xuất phép tính; code tính lại. Lệch nhau thì không hiện.
- Không đưa ngay đáp số. Bé xin xem cách làm thì được, và buổi đó không tính là tự làm.
- Bài văn: hỏi gợi ý, sửa lỗi, giúp lập ý. **Không viết hộ cả bài.**
- AI không được đánh dấu việc nào là xong, không mở quyền nào.

## 6. Mở dần

| Chặng | Có gì | Xong khi |
|---|---|---|
| **A. Bảng** | Bảng, chạm phóng to, hình đợt 1; nội dung soạn sẵn cho khoảng 12 bài mẫu, chưa có AI | Chủ sản phẩm chơi thử thấy đúng ý |
| **B. AI chữ, Toán 2–5** | AI chia bước và giảng lại; code kiểm phép tính | Bộ câu hỏi thử có người chấm, tối thiểu 200 đề; ngưỡng chốt trước khi chạy |
| **C. Giữ nút để nói** | Nghe, nói tiếng Việt | Đo tỉ lệ nghe sai số trên giọng người lớn, rồi giọng trẻ khi đã được phép |
| **D. Tiếng Việt, Khoa học, Tiếng Anh…** | Từng môn một | Mỗi môn có bộ thử riêng và người chấm |
| **E. Nói liên tục** | Ngắt lời, nghe trả lời ngay | Đã đo phần kiểm nội dung khi nói |

Bộ đọc đề đang có đúng 7/23 đề tự soạn từ lớp 2 đến lớp 5. Từ chặng B nó không còn đọc đề một mình; phần tính và chấm được giữ lại để kiểm AI.

## 7. Điều kiện của nhà cung cấp

Đọc trang gốc ngày 25/12/2026. Không phải ý kiến pháp lý.

| Dịch vụ | Trẻ dưới 13 tuổi |
|---|---|
| [Gemini API](https://aistudio.google.com/docs/terms) (hiệu lực 23/3/2026) | **Không dùng được:** cấm ứng dụng hướng tới hoặc dễ có người dưới 18 tuổi dùng |
| [OpenAI API](https://developers.openai.com/api/docs/guides/safety-checks/under-18-api-guidance) | Dữ liệu cá nhân của trẻ dưới 13 chỉ được xử lý sau khi có chế độ không lưu dữ liệu. Điều khoản doanh nghiệp cần luật sư đọc thêm |
| [Claude API](https://support.claude.com/en/articles/9307344-responsible-use-of-anthropic-s-models-guidelines-for-organizations-serving-minors) (16/3/2026) | Được, kèm điều kiện: xác minh tuổi, lọc và theo dõi nội dung, nói rõ là AI, tuân thủ luật về trẻ em. Phần nghe và nói cần dịch vụ khác |

Còn phải rà [Luật 91/2025/QH15 và Nghị định 356/2025](06-safety-and-privacy.md) về chuyển dữ liệu của trẻ ra nước ngoài. Đến khi xong, chặng B và C chỉ chạy với dữ liệu giả và người lớn thử.

## 8. Cần chủ sản phẩm quyết

1. Bảng là chính, lời nói đi kèm: đúng ý chưa?
2. "Giữ nút để nói" trước, nói liên tục sau: chấp nhận không?
3. Lớp nào trước? Đề xuất Toán lớp 3–5.
4. Ai chấm bộ câu hỏi thử của từng môn?
5. Ngân sách mỗi bé mỗi tháng, và dịch vụ nào được đem so ở B02?
