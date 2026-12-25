# 30 · Luồng của bé: đánh giá và sắp xếp lại

> Căn phòng, Kệ và Thư đổi theo [34](34-lam-cung-lac.md) mục 5: bé tự bày phòng, chuyện đã kể nằm ở Thư, giấy "Muốn thử" chỉ còn trong Nhìn lại.

Trạng thái: chủ sản phẩm yêu cầu ngày 24/12/2026. Dựng bằng **dữ liệu giả**. Ràng buộc và phần chờ chuyên gia duyệt giống [28](28-hanh-trinh-lon-len.md) mục 4b, 5, 7. Đánh giá dưới đây dựa trên rà soát app đang chạy và mã nguồn, **chưa quan sát trẻ thật**.

> Bố cục, số bước và nhãn nút ở khu của bé nay theo [32](32-don-gian-hoa-cho-be.md). Luật quyền, an toàn và hợp đồng mã ở đây vẫn đúng.
> Từ 25/12/2026 khu của bé có tab thứ năm là **Chơi**, xem [33](33-ban-dong-hanh.md). Câu "không thêm chat tự do" ở mục 1 vẫn giữ: hoạt động mới chạy theo kịch bản.

## 1. Đánh giá

| # | Điều thấy | Vì sao là vấn đề | Mức |
|---|---|---|---|
| 1 | Bé kể xong chỉ thấy "Đã gửi cho ba mẹ." Ba mẹ không có cách đáp lại | Kể mà không ai đáp thì bé thôi kể. Đây là nguồn chính của mảng Tâm tư | Cao |
| 2 | Bé chỉ nhận việc, không tự chọn việc nào | Sổ của ba mẹ có mảng Tự lập và Sở thích, mà bé không có chỗ thể hiện | Cao |
| 3 | Việc có dao, bếp, nước nóng chỉ nhắc ba mẹ. Màn của bé không báo gì | Bé là người làm việc đó | Cao, an toàn |
| 4 | "Lạc là ai? → Ba mẹ thấy gì?" chưa nói tới điều bé kể, tim và nhìn lại | Bé phải biết đúng ai đọc được gì | Cao, minh bạch |
| 5 | Bé chỉ kể được bằng tâm trạng. Không kể được chuyện bạn bè, trường lớp, món đang thích | Sáu mảng của ba mẹ gần như chỉ có góc nhìn của ba mẹ | Cao |
| 6 | "Của tớ" xếp chồng 6 thứ trên một trang: tâm trạng, điều đã kể, thư, nhìn lại, vườn, xem lại | Bé phải cuộn, không biết chỗ nào để làm gì. Biểu tượng tab là biểu đồ cột | Vừa |
| 7 | Thư ba mẹ nằm sâu trong "Của tớ", ở Nhà không thấy | Bé không biết có thư | Vừa |
| 8 | Nhà gần như chỉ có học: Gõ đề, Đề mẫu, Soạn cặp | Lệch với 9 loại việc và sáu mảng mới | Vừa |
| 9 | Điều bé bấm "thích" và điều "tháng tới muốn thử" không hiện lại cho bé | Bé cho đi mà không nhận lại gì | Vừa |
| 10 | Bé chọn Buồn, Lo, Mệt thì không có gì tiếp theo | Nên có một việc nhỏ, tự chọn, để dịu lại | Vừa |
| 11 | "Con", "cậu", "tớ" dùng lẫn lộn | Bé khó biết ai đang nói | Thấp |

**Giữ nguyên**: bốn tab, luồng làm từng bước, Hỏi bài, khu vườn không chuỗi ngày, giữ lại lời có từ nguy hiểm trước khi gửi.

**Không thêm**: điểm, xu, huy hiệu, cấp độ, chuỗi ngày, nhắc bé vào app, xếp hạng, nuôi thú ảo, chat tự do. Không khoe số thư chưa đọc.

## 2. Sắp xếp lại

| Tab | Trả lời câu hỏi | Có gì |
|---|---|---|
| **Nhà** | "Giờ mình làm gì?" | Lạc chào, việc tiếp theo, thư mới (nếu có), bốn lối: Hỏi bài, Kể chuyện, Tự chọn việc, Soạn cặp |
| **Hỏi bài** | "Bài này làm sao?" | Không đổi |
| **Việc** | "Việc của tớ" | Việc hôm nay, Tự chọn việc, các nhóm còn lại gọn hơn |
| **Của tớ** | "Chuyện của tớ" | Căn phòng của tớ, mỗi đồ vật mở một trang |

Chưa bật Sổ lớn lên (`growth_journal`): ẩn Kể chuyện, Thư, Nhìn lại, Điều tớ thích. Phần còn lại vẫn đầy đủ, không để ô trống.

Xưng hô: Lạc gọi bé là **"con"**, xưng "mình". Nhãn do bé nói dùng **"tớ"**. Bỏ "cậu".

## 3. Tính năng

### 3.1 Kể chuyện (`/tien-bo/ke`)
- Hai bước trên một trang: chọn **một trong sáu hình** (Trường lớp, Bạn bè và nhà mình, Món tớ thích, Tớ làm được, Trong lòng tớ, Cơ thể tớ), rồi viết một câu (tối đa 280 ký tự), có thể thêm một khuôn mặt cảm xúc.
- Lối nhanh: chỉ chọn khuôn mặt rồi Gửi, không cần viết.
- "Ba mẹ sẽ đọc được" luôn ở cạnh nút Gửi. Giữ cơ chế dừng trước khi gửi nếu có từ nguy hiểm.
- Chọn Mệt, Buồn, Lo rồi gửi: mời **"Thở cùng Lạc"** và "Tìm người lớn", hai lựa chọn ngang nhau, bỏ qua được. Không khuyên, không hỏi vì sao.
- Bên dưới là **"Chuyện tớ đã kể"**, nhóm theo tháng, có lời đáp của ba mẹ, xóa được.

### 3.2 Thở cùng Lạc
Vòng tròn nở 4 giây, thu 4 giây, 5 nhịp, khoảng 40 giây. Dừng lúc nào cũng được. Không âm thanh, không ghi lại, không báo ba mẹ. Khi máy bật giảm chuyển động thì chỉ đổi chữ "Hít vào", "Thở ra".

### 3.3 Ba mẹ đáp lại
- Ở mỗi điều **con kể**, ba mẹ chọn một trong bốn lời: `thuong` "Ba mẹ thương con", `cam_on` "Cảm ơn con đã kể", `tu_hao` "Ba mẹ vui cùng con", `noi_chuyen` "Tối nay mình nói chuyện nhé". Đổi hoặc bỏ được.
- Chỉ lời có sẵn, để đáp nhanh. Muốn viết dài thì ghi khoảnh khắc "Con cùng xem".

### 3.4 Thư (`/tien-bo/thu`)
- Gồm ghi chú "Con cùng xem" và lời đáp của ba mẹ, mới nhất ở trên.
- Có thư chưa mở: Nhà hiện phong bì **"Có thư mới"**, không có số. Mở trang Thư là hết mới. Không cho ba mẹ biết bé đã đọc hay chưa.

### 3.5 Tự chọn việc (`/viec-hom-nay/tu-chon`)
- Bé chọn từ thẻ việc soạn sẵn theo loại. **Chỉ gồm việc không cần người lớn.** Bé không gõ tên việc.
- Chạm thẻ thì xem tên và các bước, rồi "Tớ làm việc này". Việc vào Hôm nay với nhãn "Tớ tự chọn", ba mẹ thấy "Con tự chọn".
- Tối đa **3** việc tự chọn đang mở. Bé bỏ việc tự chọn được, không bỏ được việc ba mẹ giao. Xong thì báo như thường, vẫn do ba mẹ xác nhận.
- Mặc định đưa ra 4 thẻ thuộc các loại khác nhau, có "Đổi thẻ khác". Lọc theo loại được.

### 3.6 Làm cùng người lớn
Việc có rủi ro hiện hình hai bàn tay và chữ **"Làm cùng người lớn nhé"** ở đầu trang việc và cạnh nút Bắt đầu. Máy chủ tính bằng luật từ khóa có sẵn, trên tên việc và mọi bước, nên việc cũ cũng có.

### 3.7 Điều tớ thích và Muốn thử
- **Điều tớ thích** (`/tien-bo/thich`): kệ gồm việc bé bấm tim và chuyện "Món tớ thích". Không đếm số.
- **Muốn thử**: câu "Tháng tới con muốn thử gì?" gần nhất hiện như mẩu giấy ghim trong căn phòng. Không có hạn, không có dấu đạt hay chưa đạt.

### 3.8 Ba mẹ thấy gì
Trang "Lạc là ai?" ghi rõ. Ba mẹ thấy: điều con kể và gửi, tim, nhìn lại, việc con tự chọn. Ba mẹ không thấy: câu con chọn "Không gửi", việc con đã mở thư chưa, lúc con thở cùng Lạc.

## 4. Hình

- **Căn phòng của tớ** là một bức vẽ SVG liền chiếm gần hết màn đầu: cửa sổ nhìn ra **khu vườn**, **cuốn sổ** trên bàn (Kể chuyện), **hộp thư** cạnh cửa (Thư), **kệ đồ** (Điều tớ thích), **đèn lồng** treo (Nhìn lại), mẩu giấy ghim (Muốn thử), Lạc ngồi trên thảm. Mỗi đồ vật là một nút thật có nhãn chữ, tối thiểu 48 px. Có thư mới thì phong bì ló ra khỏi hộp. Trời ngoài cửa sổ sáng ban ngày và có trăng buổi tối. Cỡ chữ 200% thì đổi thành danh sách dọc có hình.
- Mỗi trang con mang chất liệu riêng: **Kể chuyện** là trang vở có giấy dán, **Thư** là các phong bì và bưu thiếp, **Khu vườn** giữ cây đang có, **Điều tớ thích** là kệ gỗ, **Nhìn lại** là trời đêm có ba đèn lồng, **Tự chọn việc** là các lá bài xòe ra. Hai trang nhìn giống nhau thì làm lại.
- Biểu tượng tab "Của tớ" đổi từ biểu đồ cột sang căn nhà nhỏ có trái tim hoặc cuốn sổ. Không trùng với tab Nhà.
- Dùng Lạc và bảng màu đang có. Không gradient tím, không thẻ trắng xếp chồng.

## 5. Ngân sách và kiểm

| Màn | Từ giao diện tối đa | Cao tối đa ở 390 px |
|---|---:|---:|
| Nhà | 40 | 844 |
| Việc | 50 | 1.050 |
| Của tớ (căn phòng) | 32 | 844 |
| Kể chuyện | 60 | 1.100 |
| Tự chọn việc | 45 | 1.000 |
| Thư, Điều tớ thích, Nhìn lại | 40 | 1.100 |

1. Bé kể → ba mẹ đáp → bé thấy "Có thư mới" ở Nhà → mở → hết mới, chạy thật qua máy chủ.
2. Bé tự chọn → làm → báo xong → ba mẹ xác nhận. Việc thứ tư bị từ chối. Bé không hủy được việc ba mẹ giao.
3. Không thẻ tự chọn nào có `needsAdult`. Máy chủ chỉ nhận mã mẫu trong danh sách an toàn.
4. Gia đình khác, bé khác, chưa đồng ý, thu hồi đồng ý: đều bị chặn hoặc ẩn đúng.
5. Bàn phím, 360 px, chữ 200%, giảm chuyển động, lỗi mạng, hồ sơ trống.

## 6. Cần người quyết trước khi dùng với trẻ thật

- Bé có được giữ riêng một chuyện không cho ba mẹ đọc không, từ tuổi nào? Hiện **chưa làm**: chuyện chưa gửi thì không lưu.
- Chuyên gia trẻ em duyệt bài thở, bốn lời đáp, danh sách việc tự chọn.
- Bé 8 tuổi gõ chữ có thể khó. Kể bằng giọng nói chờ phần voice.

## Hợp đồng mã

Chi tiết HTTP ở [openapi/lac.yaml](openapi/lac.yaml) 0.5.0. Migration `950_child_flow.sql`.

| Việc | API | Store / lib |
|---|---|---|
| Con kể chuyện | `POST /api/journal/mine` `{kind:"moment", aspect, text, mood?}` | `journal.share` |
| Của con | `GET /api/journal/mine` → `{entries: (EntryInput & {unread})[], hasNewMail}` | `childJournal {entries, hasNewMail, failed, loaded, reload()}` |
| Đã mở thư | `POST /api/journal/mine/seen` | `journal.markSeen()` |
| Ba mẹ đáp | `PUT /api/journal/entries/{id}/reply` `{reply}` | `journal.reply(id, reply)`; `PARENT_REPLIES`, `REPLY_LABEL` |
| Thẻ tự chọn | không có API (danh sách nằm trong `lib/self-pick.ts`) | `selfPick.cards()`, `pickFour(seed, category?)` |
| Tự chọn việc | `POST /api/tasks/self` `{template_id}` + `Idempotency-Key` | `pickSelf(templateId)` → `{id}` hoặc `{error}` |
| Bỏ việc tự chọn | `POST /api/tasks/{id}/actions` `{action:"cancel"}` | `act(id, "child", {type:"cancel"})` |
| Làm cùng người lớn | `Task.needs_adult`, `Task.origin` | `task.needsAdult`, `task.origin` |

- Việc tự chọn quá ngày chưa làm bị ẩn ở màn của con (`lapsedSelfPick`), không xóa; việc đã được mở lại vẫn hiện.
- `eventLabel(event)` trong `lib/tasks.ts` đọc đúng sự kiện do con làm ("Con tự chọn", "Con bỏ việc").

## Kết quả kiểm ngày 24/12/2026

Trên cùng một bản build: `tsc` sạch, `npm test` 538/538, 31 bộ e2e với 1.929 điểm kiểm, không lỗi. Chế độ demo và cờ Ôn Toán đã mở thử bằng trình duyệt, không lỗi trang.

**Chưa kiểm:** trẻ và ba mẹ thật, điện thoại thật, trình đọc màn hình thật, chuyên gia trẻ em. Trần 20 việc tự chọn mỗi ngày; đánh dấu thư đã mở chưa có giới hạn tần suất.
