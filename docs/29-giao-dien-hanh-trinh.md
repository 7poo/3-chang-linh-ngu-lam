# 29 · Mô tả giao diện Hành trình lớn lên

Đi cùng [28](28-hanh-trinh-lon-len.md) (nội dung và luật). Tài liệu này tả **hình thức**. Khổ chuẩn 390 px, chạy tốt từ 360 px và khi chữ phóng 200%. Dữ liệu trong ảnh là giả.

## 1. Ý tưởng chung: một cuốn sổ lớn lên

Mỗi màn là **một vật khác nhau** trong cuốn sổ, không phải cùng một kiểu thẻ trắng xếp dọc. Ba mẹ nhìn hình là biết đang ở đâu.

| Màn | Vật | Cảm giác |
|---|---|---|
| Năm | Bản đồ con đường qua bốn mùa | "Con đi được xa thật" |
| Tháng | Tờ lịch treo tường có hình dán | "Tháng này có gì" |
| Ngày | Trang nhật ký giấy kẻ | "Hôm đó con kể gì" |
| Học tập | Kệ sách | "Con học những môn nào" |
| Tâm tư | Bầu trời với những đám mây lời nói | "Con nghĩ gì" |
| Kĩ năng | Cái cây có cành và lá | "Con tự làm được gì" |
| Sở thích | Tủ sưu tầm | "Con mê gì" |
| Bạn bè và gia đình | Dây cờ và chuyện kể | "Con chơi với ai" |
| Sức khỏe | Vòng cung từ mặt trời tới mặt trăng | "Một ngày của con" |

**Màu và dấu của mảng** (dấu luôn đi cùng màu, không dùng màu một mình): Học tập xanh dương, quyển sách · Tâm tư tím, đám mây · Kĩ năng xanh lá, chiếc lá · Sở thích hồng, trái tim · Bạn bè và gia đình cam, hai người · Sức khỏe vàng nghệ, mặt trời. Nền nhạt cùng tông cho từng trang. Chữ luôn là màu mực.

**Nét vẽ**: theo bộ hình đang có (viền mực 2,5, mảng màu phẳng nhạt). Có Lạc trong cảnh, mỗi màn một dáng nếu có.

## 2. Phần đầu dùng chung

Một dòng: tên trang "Hành trình của Mít" và nút ⓘ. Dưới là công tắc **Ngày · Tháng · Năm**, rồi dòng thời gian `‹ Tháng 12, 2026 ›`. Nút tròn nổi **"＋ Ghi khoảnh khắc"** ở góc dưới phải, trên thanh điều hướng, không che nội dung.

Đổi mức có chuyển động ngắn khoảng 250 ms theo hướng phóng gần, phóng xa. Tắt khi máy chọn giảm chuyển động.

## 3. Năm: bản đồ con đường

- Bức vẽ liền, cao khoảng 900 px, đường uốn chữ S **từ dưới lên**: tháng 1 ở dưới, tháng hiện tại gần trên. Mở ra thì tự cuộn tới chỗ Lạc đứng.
- Nền đổi theo mùa bằng dải màu mềm và vài chi tiết: xuân có hoa đào, hè có biển và nắng, thu có lá vàng và đèn ông sao, đông có mây và khăn len.
- Mỗi tháng là một **phiến đá** ghi số tháng. Cạnh phiến đá là tối đa ba hình dán nhỏ của mảng có chuyện trong tháng.
- **Cột mốc** là lá cờ cắm bên đường kèm bảng gỗ một dòng chữ, lần lượt trái rồi phải. Mỗi tháng hiện một cột mốc, còn lại ghi "+2".
- Tháng chưa tới: đường nét đứt, phiến đá mờ. Tháng không có gì: phiến đá trơn, không ghi chú.
- Dưới bản đồ là **"Hồi đó ↔ Bây giờ"**: hai tấm ảnh kiểu lấy ngay đặt lệch nhau, nối bằng nét đứt, mỗi tấm có ngày, hình của mảng và một câu. Vuốt ngang hoặc bấm nút để xem cặp tiếp theo.

## 4. Tháng: tờ lịch có hình dán

- Tờ lịch có gáy lò xo ở trên và một dải tranh nhỏ theo mùa. Ô ngày tối thiểu 44 px, có tối đa ba dấu mảng. Ngày con chia sẻ tâm trạng thì **khuôn mặt** nằm giữa ô. Cột mốc có cờ nhỏ ở góc. Hôm nay khoanh như vẽ tay.
- Chip lọc sáu mảng cuộn ngang ngay trên lịch. Chọn một mảng thì dấu mảng khác mờ đi.
- **"Chuyện của tháng"**: một khoảnh khắc lớn nhất đặt trong khung trích dẫn to, ghi rõ ai kể.
- Các mảng có chuyện xếp thành **cụm ô so le** với kích cỡ khác nhau, mỗi ô có hình riêng và một câu. Mảng yên ắng gom vào một dòng: "Chưa có ai kể về Sức khỏe, Bạn bè".
- Cuối trang là mẩu giấy nhớ **"Hỏi con nhé"** với một câu hỏi mở.

## 5. Ngày: trang nhật ký

- Nền giấy kẻ, lề đỏ bên trái, ngày viết lớn kiểu tiêu đề sổ: "Thứ Tư, 23 tháng 12". Nếu con chia sẻ tâm trạng thì khuôn mặt lớn bên cạnh.
- Ba kiểu mục, nhìn là biết ai kể:
  - **Con kể**: bong bóng thoại lệch trái, có khuôn mặt tâm trạng, chữ lớn nhất trang.
  - **Ba mẹ thấy**: mẩu giấy nhớ hơi nghiêng, lệch phải, có băng dính. "Chỉ ba mẹ" có hình khóa.
  - **App ghi**: dòng nhỏ có dấu tích và giờ. Nhiều hơn ba dòng thì gập lại: "Và 4 việc nữa".
- Ngày trống: trang giấy trắng, Lạc cầm bút, "Hôm nay có gì đáng nhớ?" và nút ghi.

## 6. Sáu trang mảng

- **Học tập, kệ sách**: mỗi môn là một gáy sách đứng, màu và họa tiết riêng, tên môn đọc được, **cùng độ dày** để không ngầm xếp hạng. Chạm thì sách mở ra với các khoảnh khắc của môn. Sách Toán có thêm "Xem cách con làm bài" dẫn tới biểu đồ của [27](27-tien-bo-va-giao-viec.md).
- **Tâm tư, bầu trời**: nền chuyển từ sáng xuống chiều, mỗi điều con kể là một đám mây to nhỏ theo độ dài câu, có khuôn mặt và ngày, xếp so le. Không có đường nối hay đồ thị cảm xúc. Lời "Nhìn lại cùng con" là ba chiếc đèn lồng.
- **Kĩ năng, cái cây**: thân cây với năm cành (tự lập, giao tiếp, hợp tác, giải quyết vấn đề, vận động). Mỗi khoảnh khắc là một lá, cột mốc là bông hoa, "còn đang khó" là **nụ**. Chạm cành để đọc. Cành chưa có lá vẫn vẽ bình thường.
- **Sở thích, tủ sưu tầm**: ngăn trên "Đang thích" là đồ vật lớn, ngăn dưới "Từng thích" là đồ vật nhỏ xếp trong hộp, không xám xịt. Mỗi món có "từ tháng 3" và các lần quay lại.
- **Bạn bè và gia đình, dây cờ**: dây cờ tam giác chạy ngang trên cùng, bên dưới các mẩu chuyện như hội thoại hai bên, có cả chuyện giận và làm lành.
- **Sức khỏe, vòng cung một ngày**: mặt trời mọc bên trái, lên đỉnh, xuống mặt trăng bên phải. Các hoạt động đặt trên vòng cung theo buổi. Ngủ ở phía mặt trăng, vận động ban ngày.

## 7. Ghi khoảnh khắc

Tấm trượt từ dưới lên, một màn không cuộn ở 390 × 844:

1. Ô chữ lớn có gợi ý đổi theo mảng: "Con đã làm gì?".
2. Sáu hình mảng, chạm chọn một. App có thể chọn sẵn theo mảng đang mở.
3. Ba lựa chọn: **Bình thường · Cột mốc · Còn đang khó**.
4. Ngày (mặc định hôm nay) và công tắc "Con cùng xem".
5. Nút **Lưu**. Lưu xong, hình dán rơi nhẹ vào đúng ô ngày.

## 8. Phía của con, màn "Của tớ"

- Trên cùng là thẻ mềm "Hôm nay cậu thấy thế nào?" với sáu **khuôn mặt Lạc** lớn, chạm là chọn. Sau đó hiện một dòng để viết thêm nếu muốn, chữ "Ba mẹ sẽ đọc được" luôn nằm cạnh nút Gửi. Có nút "Thôi" ngang hàng.
- Khu vườn đang có giữ nguyên. Việc xong có hình trái tim để bấm "thích".
- "Ba mẹ gửi cho con" là phong bì mở ra những điều ba mẹ cho con cùng xem.
- Cuối tháng có "Nhìn lại cùng nhau" với ba câu, bỏ qua câu nào cũng được.

## 9. Kiểm trước khi coi là xong

1. Đặt chín màn cạnh nhau ở cỡ nhỏ. Nếu hai màn trông giống nhau thì làm lại.
2. Che hết chữ, vẫn đoán được đang ở Năm, Tháng hay Ngày.
3. Năm có đủ và năm chỉ có 3 khoảnh khắc đều đẹp.
4. Không quá 90 từ giao diện ở Tháng, 80 ở màn khác, không tính lời người dùng viết.
5. Vùng chạm từ 44 px, tương phản chữ từ 4,5:1, dùng được bằng bàn phím, trình đọc màn hình đọc được cảnh vẽ theo thứ tự thời gian.
6. Không lỗi trang, không tràn ngang ở 360 px và chữ 200%. Ở 200% cảnh vẽ được phép đổi thành danh sách dọc.
