# 36. Lạc giảng bài: hỏi như ChatGPT, học trên một cuốn vở biết nói

**Trạng thái: chủ sản phẩm yêu cầu ngày 25/12/2026.** Dựng bằng dữ liệu giả. AI thật vẫn tắt cho đến khi có khóa và xong các điều kiện ở mục 9. Thay phần "bảng" của [35](35-hoi-bai-moi-mon.md).

## 1. Vấn đề

| Chủ sản phẩm thấy | Nguyên nhân |
|---|---|
| "AI giải bài đi đâu rồi?" | Chưa từng có. Hỏi bài chạy bằng mẫu câu, chỉ hiểu đề lớp 2–3 đơn giản |
| "Ảnh gen ra bao giờ cho đủ?" | Mỗi tình huống một ảnh thì không bao giờ đủ |
| "Làm bài chưa hợp lí" | Bé bấm qua nhiều màn chọn, không được nghe giảng |
| Không nghe thấy giọng | Máy không có giọng tiếng Việt thì app im lặng |

## 2. Research nói gì

| Phát hiện | Nguồn | Quyết định |
|---|---|---|
| Vẽ ảnh Toán bằng AI: mô hình tốt nhất đúng 53,7% | [MathGen](https://arxiv.org/html/2603.27959) | Không tạo ảnh. AI mô tả, code vẽ |
| Tranh phép tính: AI tốt nhất đúng 21,3%, máy vẽ theo mô tả đúng đạt 98,3% (máy vẽ được cho sẵn mô tả) | [E2V-Bench](https://arxiv.org/pdf/2605.31212) | 13 loại hình, số nào cũng vẽ được |
| Học sinh dùng GPT thường: điểm luyện tăng 48%, thi không có máy giảm 17%. Bản có rào thì ngang nhóm không dùng | [Bastani, PNAS 2025](https://papers.ssrn.com/abstract=4895486) | Giải từng bước, nhưng con số quan trọng để bé điền |
| Chat ngồi chờ bé hỏi: chỉ khoảng 15% học sinh có quyền dùng Khanmigo thật sự dùng | [Chalkbeat](https://chalkbeat.org/2026/08/25/ai-tutoring-students-khanmigo-khan-academy-engagement-study/) | Lạc nói trước, dẫn trước |
| Nói dài kém hơn đọc chữ; nói ngắn kèm hình thì tốt hơn (mới đọc tóm tắt) | [Leahy & Sweller 2016](https://doi.org/10.1007/s11251-015-9362-9) | Mỗi bước tối đa 2 câu |
| Giọng nói được thích hơn, nhưng không học tốt hơn chữ (người lớn) | [arXiv 2609.23958](https://arxiv.org/abs/2609.23958) | Giọng là người dẫn, tắt tiếng vẫn học đủ |
| Chưa thấy số đo máy nghe tiếng Việt của trẻ | đã tìm, không có | Nghe xong luôn hiện chữ; nghe nhầm không tính là sai |

**Chưa ai chứng minh** kiểu "giọng nói + bảng vẽ + AI" giúp trẻ 8–12 học tốt hơn. Đây là giả thuyết cần thử với bé thật.

## 3. Ý tưởng: cuốn vở biết nói

Vào là một ô hỏi như ChatGPT. Hỏi xong, Lạc **vừa nói vừa viết** từng bước vào vở, hình tự vẽ thêm theo lời. Đến con số quan trọng thì Lạc dừng, đưa bút cho bé. Không hiểu bước nào thì chạm bước đó.

Khác ChatGPT ở bốn chỗ:

1. Mỗi bước là một **khối chạm được**, không phải đoạn chữ trôi mất.
2. **Hình vẽ dính ở trên**, đổi theo bước đang nghe. Chạm bước cũ thì hình quay về lúc đó.
3. **Số do code tính**, không tin AI. AI nói sai số thì bài bị bỏ.
4. Xong bài có **một bài cùng dạng, số khác** để bé tự làm.

```
┌────────────────────────────────┐
│ ‹   Chu vi mảnh vườn      🔊 ＋ │
├────────────────────────────────┤
│        8 m                     │
│   ┌──────────┐                 │  hình dính trên,
│   │          │ 5 m             │  vẽ dần theo lời
│   └──────────┘                 │
├────────────────────────────────┤
│ 1 ✓ Chu vi là gì?              │
│     Đi một vòng quanh hình.    │  vở cuộn được,
│ 2 ● Tìm nửa chu vi             │  chạm bước nào
│     8 + 5 = [ __ ]             │  cũng được
│                                │
│  [Chưa hiểu]          [Chỉ mình]│
├────────────────────────────────┤
│ ( Hỏi Lạc điều gì cũng được 🎤 )│
└────────────────────────────────┘
```

Màn rộng: hình bên trái, vở bên phải.

## 4. Màn hình

### 4.1 Lúc vào
- Lạc, câu "Hôm nay con hỏi gì?", ô hỏi to có bút, máy ảnh (khi đọc ảnh đã bật) và mic (khi máy nghe được).
- Bốn gợi ý bấm được, mỗi gợi ý một hình nhỏ do máy vẽ, đủ môn: một đề Toán lời văn, một bài hình, một câu "vì sao", một câu tiếng Việt. Đổi mỗi lần vào.
- Một lối nhỏ "Luyện Toán" sang phần cũ ở `/hoi-bai/luyen` (có diễn bằng hạt, dựng đề bằng hình).

### 4.2 Trong bài
- Khối đầu: **"Đề cho" và "Đề hỏi"**, hai nút *Đúng rồi* và *Sửa đề*. Đây là chốt chặn lỗi nguy hiểm nhất: hiểu sai đề nhưng tính vẫn khớp.
- Mỗi bước: tên bước, lời Lạc đang nói, dòng viết vào vở. Hình vẽ thêm đúng phần đang nói.
- Bước không có câu hỏi tự sang bước sau khi nói xong. Không bao giờ quá hai bước như vậy liền nhau. Có nút dừng. Tắt tiếng thì chờ theo thời gian đọc.
- Bước có câu hỏi thì **dừng hẳn**, không đếm giờ. Bé gõ số (bàn phím số), chọn, chạm vào hình, hoặc nói.
- Lời nói luôn có chữ. Loa bật/tắt được, nhớ lựa chọn.

### 4.3 Sai thì sao
| Lần | Lạc làm |
|---|---|
| 1 | Chỉ đúng chỗ, hỏi lại. Trúng lỗi hay gặp thì nói đúng lỗi đó |
| 2 | Gợi ý gần hơn, chiếu sáng phần hình liên quan |
| 3 | Chỉ **bước này**, nói vì sao, rồi đi tiếp |

*Chỉ mình* làm ngay việc của lần 3. Không đọc được câu trả lời thì không tính là sai.

### 4.4 "Chưa hiểu"
Chạm một bước bất kỳ thì bước đó phóng to, có tối đa bốn nút: **Nói lại · Chia nhỏ · Ví dụ khác · Vẽ ra**, và ô hỏi tự do về đúng bước đó. Trả lời hiện ngay dưới bước, rồi có nút *Học tiếp* về đúng chỗ đang dở.

### 4.5 Xong
Câu tóm lại cách làm, "Con tự làm 2 trên 3 chỗ", và nút **Bài giống thế, số khác**. Không điểm, không sao, không chuỗi ngày.

## 5. Hình: 13 loại, không ảnh soạn sẵn

Sơ đồ đoạn thẳng, đặt tính, phân số, tia số, bảng hàng và đơn vị, hình phẳng, hình khối, biểu đồ, đồng hồ, đồ vật, câu có tô màu, sơ đồ ý, bảng so sánh. Hợp đồng đầy đủ: [contract.ts](../web/lib/tutor/contract.ts).

Bài mới **không cần hình mới**. Hình nào không vẽ được thì bài vẫn chạy bằng chữ và giọng. Ngoại lệ thật sự cần ảnh có người duyệt: bản đồ, giải phẫu, cây con thật; chưa làm.

## 6. Ai soạn bài

| Nguồn | Trả lời được | Số đúng nhờ |
|---|---|---|
| **Bộ giải** (chạy ngay, không cần AI) | Đề Toán theo dạng, số bất kỳ: bốn phép tính, lời văn 1–2 bước, tổng–hiệu, tổng–tỉ, hiệu–tỉ, trung bình, phân số, phần trăm, chuyển động, đơn vị đo, chu vi, diện tích, thể tích | Code tính |
| **Bài soạn sẵn** | Một số câu hay hỏi của Khoa học, Tiếng Việt, Sử – Địa, Tiếng Anh | Người viết; chờ giáo viên duyệt |
| **AI** (khi có khóa) | Phần còn lại, mọi môn | Code tính lại mọi phép tính; sai là bỏ. Phần không kiểm được thì Lạc nói "Mình chưa chắc" |

Thử theo thứ tự trên. Không nguồn nào trả lời được thì nói thật, và đề Toán chuyển sang **Tính cùng Lạc** (dưới đây).

**Vì sao dừng viết thêm luật đọc đề (25/12/2026).** Bộ đề lạ 60 câu không cho người viết luật xem: vòng 2 nhận 37, vòng 3 thêm rất nhiều luật vẫn nhận 37, dù trên đề tự viết là 60/60. Luật đọc tiếng Việt là lối "bao giờ cho đủ", giống ảnh soạn sẵn. Vậy chia lại việc: *đọc đề* là của AI hoặc của bé, *tính và kiểm* là của code.

**Tính cùng Lạc** (khi chưa có AI): bé chạm số trong đề, chọn phép tính, gõ kết quả; code kiểm từng phép tính, kết quả thành số mới để dùng tiếp. Lạc chỉ nói "phép tính đúng", không bao giờ nói "đáp số đúng", vì chưa biết cách giải có đúng không.

**Bộ giải không được đoán.** Mọi số trong đề phải được dùng hoặc giải thích được; không chắc thì hỏi lại hoặc nhường nguồn sau.

## 7. Luật ở code, không ở lời dặn AI

- Đáp số không gửi về trình duyệt trước khi bé trả lời đúng hoặc được chỉ (kể cả trong hình và lời nói).
- Lời của AI có số không truy được nguồn thì bỏ cả bài. Thử lại đúng một lần.
- Chữ nguy hiểm được bắt trước mọi thứ, không gửi đi đâu, mở "Tìm người lớn".
- Bài giảng (có đáp án) giữ trong bộ nhớ máy chủ tối đa 3 giờ, không ghi xuống đĩa. Câu hỏi tự do không lưu. Riêng đề Toán và số lần làm, gợi ý được ghi qua dịch vụ Hỏi bài sẵn có để ba mẹ xem; giữ 30 ngày như trước.
- Bài văn: gợi ý và sửa, không viết hộ cả bài.

## 8. Giọng nói

| | Cách làm |
|---|---|
| **Lạc nói** | Máy chủ giọng nói tự chạy (`voice/`), mô hình mở, không gửi chữ cho bên thứ ba. Không có thì dùng giọng trong máy, không có nữa thì chỉ chữ |
| **Bé nói** | Nghe ngay trong máy (Chrome, Edge trên máy tính). Điện thoại chưa có; có thể nghe bằng máy chủ của mình, **tắt sẵn**, cần ba mẹ đồng ý và duyệt pháp lý trước khi mở |
| **Ngắt lời** | Chạm bất kỳ đâu hoặc bấm mic: Lạc im ngay. Xong thì nói lại bước đang dở từ đầu |

Vì sao chưa dùng giọng nói trực tiếp hai chiều kiểu gọi điện: tiếng phát ra trước khi kịp kiểm số; điều khoản Gemini API cấm app cho trẻ, OpenAI đòi không lưu dữ liệu. Cách này nghe gần giống, mà số luôn được kiểm trước khi nói.

## 9. Trước khi cho bé thật dùng AI
- Xác minh tuổi, đồng ý riêng cho mục đích `tutor_ai`, công bố là AI, theo dõi: theo [hướng dẫn của Anthropic](https://support.claude.com/en/articles/9307344-responsible-use-of-anthropic-s-models-guidelines-for-organizations-serving-minors). Opus 5.6 giữ dữ liệu 30 ngày; cần không lưu thì phải chọn mô hình khác.
- Bộ câu hỏi thử tối thiểu 200 câu có giáo viên chấm.
- Luật sư xem chuyển dữ liệu của trẻ ra nước ngoài.

## 10. Chia việc

| Phần | Thư mục |
|---|---|
| A. Máy chạy bài, kiểm bài, máy chủ | `lib/tutor/{check,engine,view,client}.ts`, `server/tutor/`, `app/api/tutor/` |
| B. Bộ giải số và lời văn | `lib/tutor/solvers/{calc,words,...}.ts` |
| C. Bộ giải hình và đo lường | `lib/tutor/solvers/{geometry,measure,...}.ts` |
| D. Bài soạn sẵn các môn | `lib/tutor/packs/` |
| E. Máy vẽ 13 loại hình | `components/board/` |
| F. Màn hình | `app/(child)/hoi-bai/` |
| G. Giọng nói | `voice/`, `server/voice/`, `lib/tutor/speech.ts`, `lib/tutor/useSpeech.ts` |
| H. AI thật và đọc ảnh | `server/tutor/ai/` |

## 11. Kết quả vòng xây (25/12/2026)

**Chạy được:** hỏi bằng một ô chat, Lạc nói và viết từng bước, bé trả lời chỗ quan trọng, chạm bước để giảng lại, hỏi tự do về bước, bài giống thế số khác; giọng tiếng Việt chạy trên máy mình; "Tính cùng Lạc" khi máy không đọc được đề.

| Đo gì | Kết quả |
|---|---|
| Đề có lời văn lạ (60 câu người viết luật không thấy) | nhận 37, sai 0 |
| Đề bẫy lạ (113 câu, 3 bộ) | đúng hoặc từ chối 113, sai 0; trước khi sửa có 1 câu sai |
| Đề đối kháng do agent tự viết (262 câu, nằm trong test) | sai 0; trước khi sửa có 20 câu sai |
| Giọng | khoảng 0,1 giây một câu; máy nghe chép lại sai 5,6% số từ. Chưa có người nghe chấm |

"Sai 0" chỉ đúng với các bộ đề này. Cách nói mới vẫn có thể lọt; khung *Đề cho / Đề hỏi* ở đầu bài là để bé phát hiện khi máy hiểu nhầm.

**Lỗi chỉ lộ khi chơi thử** (test lúc đó vẫn xanh): hình phân số hiện 11/12 trước khi bé trả lời; khung sáng vuông quanh hình tròn; bài chia chiếu sáng nhầm số. Đã sửa, hai lỗi đầu và cuối có test.

**Chưa có:**
- Chưa trẻ nào dùng thử. Chưa giáo viên nào duyệt 37 bài soạn sẵn và lời giảng của bộ giải.
- AI chưa chạy với khóa thật lần nào; mới thử bằng nhà cung cấp giả. Đọc ảnh đề phụ thuộc AI nên cũng vậy.
- Bé nói vào mic: chưa đo với giọng trẻ em Việt Nam; điện thoại chưa có cách nghe ngay trên máy.
- Gõ không dấu thì đề có lời văn thường không được nhận, sẽ vào "Tính cùng Lạc".
- Thứ tự thừa số (5 × 3 hay 3 × 5): bài mới viết *số mỗi nhóm × số nhóm*, Luyện Toán cũ viết ngược lại. Cần giáo viên chốt.

**Kiểm chạy ngày 25/12/2026:** `npm test` 856/856, `tsc` sạch, `next build` được. Trình duyệt: 46 bộ e2e, 44 xanh. Hai bộ còn đỏ là `hanh_trinh` và `progress_ux`, vì trang Tiến bộ của phụ huynh có 94 từ, quá mức 90; lỗi này có từ trước vòng này.
