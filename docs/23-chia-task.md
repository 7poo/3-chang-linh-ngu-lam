# 23 — Phân công cho nhóm ba người

**Đánh dấu tiến độ chung tại đây.** Mỗi phiếu có một người làm và một người kiểm. Khi đạt, thêm dòng `  - Minh chứng — đường dẫn hoặc mã commit, người kiểm, ngày` rồi đổi `[ ]` thành `[x]`. Nếu vướng, giữ ô trống, ghi lý do và người cần bàn giao. Không đưa dữ liệu riêng của trẻ, ảnh, hội thoại hay thông tin xác thực vào repo.

[Excel 88 phiếu theo từng người](23-phan-cong.xlsx) · [Người A](#nguoi-a) · [Người B](#nguoi-b) · [Người C](#nguoi-c) · [Lọc và xuất CSV trong sổ tay](lac.html#viec)

## Bắt đầu ở B01

| Người | Mảng chịu trách nhiệm | Làm ngay | Bàn giao đầu tiên |
|---|---|---|---|
| A | Kiến trúc ứng dụng, backend, DB, quyền và tích hợp | B01f | Danh sách phần web đã chạy và lỗi cần sửa cho B |
| B | PO, UX, OCR, giao diện tương tác, vận hành và demo | B01a, B01c, B01e | Phạm vi, luồng hai vai và phiếu quan sát cho A/C |
| C | AI trong ứng dụng, Toán, quy tắc học và đánh giá | B01b, B01d, B01g | Mẫu đề, quy trình đồng ý và dữ liệu giả cho A/B |

## Tải dự kiến

| Người | Nhánh B · phiếu / giờ | Kiểm phiếu B | Thử X1–X4 · giờ | B + thử X1–X4 | X5–X6 thêm | Voice thêm | Kiểm mọi nhánh |
|---|---:|---:|---:|---:|---:|---:|---:|
| A | 22 / 194 | 20 | 15 | 209 | 0 | 0 | 29 |
| B | 26 / 173 | 24 | 24 | 197 | 6 | 38 | 27 |
| C | 22 / 184 | 26 | 12 | 196 | 4 | 10 | 32 |

**70 phiếu B · 551 giờ.** Giữ 60 mã cũ, thêm 5 phiếu hợp đồng B03d–h và 5 phiếu tách trách nhiệm B08d, B10i/j/k, B16c. Giờ là ước lượng công thực hiện, chưa tính kiểm chéo, họp, vòng sửa hoặc thời gian chờ duyệt. Đo lại sau B01. Phạm vi sản phẩm và điều kiện B17 vẫn theo [09](09-decisions-and-open-questions.md) và harness.

**14 phiếu T · 61 giờ.** T01 chọn cảnh thử. T01–T07 và T10–T14 tạo bản thử X1–X4 với dữ liệu giả (51 giờ). T14 tách phần giao diện phụ huynh khỏi T07, làm trước T10. T08 và T09 thử riêng X5–X6 (+10 giờ). Các phiếu T không chặn B01 hoặc cấp phép thử với trẻ. Xem [22](22-hanh-trinh-kham-pha.md).

**4 phiếu V · 48 giờ.** B10e/f/g/h cũ lần lượt đổi thành V01/02/03/04. Voice thuộc P1 đề xuất, không chặn B10. B và C chỉ lên lịch sau khi chốt nhu cầu, nguồn lực và điều kiện dữ liệu. Nếu làm cả ba nhánh, B cần 241 giờ, nên xếp Voice sau bản thử và ước lượng lại. Tổng mọi nhánh là 660 giờ.

## Quy tắc bàn giao

1. **Chờ nhóm** ghi trên tiêu đề từng nhóm B, áp dụng cho mọi phiếu trong nhóm. **Chờ phiếu** là đầu vào cụ thể cần có thêm. Xem [07](07-delivery-plan.md) và `python scripts/harness.py status` trước khi bắt đầu. Chỉ dùng mã nhóm B01–B17 với harness. Dấu tích không tự nghiệm thu nhóm.
2. **A** quản lý phiên ứng dụng, quyền và giao dịch. **B** nhận ảnh đã được phép xử lý, trả dữ kiện và vùng chưa chắc chắn. **C** điều phối các bước AI, kiểm tra phép tính và trả phản hồi đã kiểm. B/C không tự ghi DB hoặc xác nhận nhiệm vụ. Xem [04](04-architecture.md), [05](05-data-and-memory.md), [13](13-ai-pipeline-design.md), [18](18-learning-data.md).
3. **Làm song song khi nhóm đã mở.** Ở B03, A/B/C làm B03d/e/f sau B03a rồi ghép B03g/h. Ở B10, A làm B10i, B làm B10b/j, C làm B10a rồi B10k với mock. A tích hợp B10c trước khi C chạy B10d. C viết ca kiểm riêng cho parser, A đối chiếu kết quả, B tái hiện ca ảnh lỗi. B17b và B17c có thể bắt đầu cùng lúc sau B17a.
4. **Kiểm chuyên môn.** Người kiểm trong bảng rà đầu ra kỹ thuật. B01b/h cần giáo viên. B01m/n cần người có thẩm quyền duyệt quy trình và đồng ý phù hợp trước từng buổi. B17a cần chuyên gia Toán và chuyên gia đo lường duyệt độc lập. Thiếu bằng chứng thì để mở. A và C xác nhận phần mình phụ trách trước quyết định B15c của người có thẩm quyền.
5. **Theo dõi một nơi.** Excel 23 và sổ tay là bản xuất từ đây. Excel và CSV cũ là tài liệu tham khảo của 64 phiếu ban đầu. Sổ tay lấy phiếu từ file này khi dựng lại, dấu tích trên trình duyệt là ghi chú cá nhân. Bản giao việc này thay phân công và giờ cũ, không thay tiêu chí sản phẩm.

<a id="nguoi-a"></a>

## Người A — Ứng dụng, backend và dữ liệu

### B01 · Khám phá và bản mẫu — Chờ nhóm H00

- [ ] **B01f · Kiểm kê web B01 và bản Toán cũ** (4h)
  - FE · Kiểm B · Chờ phiếu —
  - Bàn giao — Chạy npm test và npm run build trong web/. Từ gốc repo chạy node --test tests/math.test.js. So ảnh B/E trong prototype/ với /hoi-bai, /viec-hom-nay và /phu-huynh trên web ở 360 px.
  - Đạt khi — Có biên bản tái hiện được, ghi chiều rộng, lỗi và phần đang giả lập. Không xây lại phần đã chạy.
- [ ] **B01i · Hoàn thiện vòng gia đình trên web** (5h)
  - FE · Kiểm B · Chờ phiếu B01c (B), B01f (A)
  - Bàn giao — Đối chiếu web/ với B01c. Giữ phần đã chạy, sửa chỗ thiếu ở giao việc, Việc hôm nay, báo xong và phản hồi. Chuyển vai chỉ mô phỏng.
  - Đạt khi — Có thể đi hết vòng giao → nhận → tự báo → xác nhận hoặc mở lại, trạng thái đúng ở cả hai màn hình.
- [ ] **B01j · Kiểm checklist và trạng thái Lạc** (5h)
  - FE · Kiểm B · Chờ phiếu B01c (B), B01f (A)
  - Bàn giao — Dùng trạng thái do B bàn giao ở B01c. Rà 3–7 bước, tạm dừng, nhờ người lớn, tiếp tục, bàn phím và trình đọc màn hình trên web. Sửa phần thiếu.
  - Đạt khi — Mỗi bước có một hành động rõ. Dừng và xin giúp hoạt động, nhân vật không che đề hoặc tự hoàn thành việc.

### B03 · Chốt phạm vi và kiến trúc — Chờ nhóm B02

- [ ] **B03b · Chốt kiến trúc và dữ liệu** (8h)
  - BE · Kiểm C · Chờ phiếu B03a (B)
  - Bàn giao — Lập ADR-003 đến 005 về stack, triển khai, phiên, cấp quyền, lưu trữ, xóa và khôi phục.
  - Đạt khi — Có phương án dự phòng, sơ đồ ranh giới dữ liệu, chủ sở hữu và cách đổi quyết định.
- [ ] **B03d · Chốt OpenAPI cho phiên và thao tác** (4h)
  - BE · Kiểm B · Chờ phiếu B03a (B)
  - Bàn giao — Gửi B và C schema request, response, lỗi, version, mã gửi lại và quyền từng route theo 04/18.
  - Đạt khi — Có ca hợp lệ, sai vai trò và version cũ. Không nhận scope tự khai từ client.
- [ ] **B03g · Bàn giao mock dùng chung** (4h)
  - BE · Kiểm C · Chờ phiếu B03d (A), B03e (B), B03f (C)
  - Bàn giao — Ghép ví dụ B03d/e/f thành bộ phản hồi giả cho FE và AI.
  - Đạt khi — B và C dùng được fixture đúng, thiếu số và bị thu hồi mà không cần DB hoặc provider.

### B04 · Khung app, CI, staging — Chờ nhóm B03

- [ ] **B04a · Dựng dự án và cơ sở dữ liệu** (12h)
  - BE · Kiểm B · Chờ phiếu —
  - Bàn giao — Theo ADR, tái sử dụng web/ nếu được chọn. Dựng API, migration, seed giả, hướng dẫn từ checkout sạch và quy ước sở hữu module.
  - Đạt khi — Hai người tái lập được ứng dụng, tạo DB mới, chạy kiểm tra kết nối và nạp dữ liệu giả.

### B05 · Đăng nhập, hồ sơ, phiên trẻ — Chờ nhóm B04

- [ ] **B05a · Tạo danh tính và phiên trẻ** (14h)
  - BE · Kiểm C · Chờ phiếu —
  - Bàn giao — Tạo gia đình, hồ sơ, phiên giới hạn và kiểm quyền theo mục đích ở server. Xử lý hết hạn và thu hồi.
  - Đạt khi — Chuyển về phụ huynh cần xác thực lại, quyền ảnh và AI kiểm trước thao tác.
- [ ] **B05b · Làm màn hình vào ứng dụng** (8h)
  - FE · Kiểm B · Chờ phiếu B05a (A)
  - Bàn giao — Kết nối đăng nhập phụ huynh, tạo hồ sơ, chọn quyền và vào phiên trẻ.
  - Đạt khi — Thử phiên hết hạn, từ chối quyền, quay lại tài khoản phụ huynh và đổi trẻ.

### B06 · Dịch vụ giao việc — Chờ nhóm B05

- [ ] **B06a · Viết dịch vụ giao việc** (14h)
  - BE · Kiểm B · Chờ phiếu —
  - Bàn giao — Lập bảng chuyển trạng thái, quyền actor, bước, pause, help, edit, reopen, cancel. Ghi sự kiện cùng giao dịch.
  - Đạt khi — Test chuyển đúng và sai, hai yêu cầu đồng thời, retry và version cũ. Không có đường AI đánh dấu hoàn thành.

### B07 · Vòng lặp gia đình — Chờ nhóm B06, B01

- [ ] **B07a · Nối luồng gia đình với API** (12h)
  - FE · Kiểm B · Chờ phiếu —
  - Bàn giao — Thay dữ liệu giả của B01i bằng dịch vụ task. Xử lý tải chậm, xung đột và thử lại.
  - Đạt khi — Hai vai trò thấy đúng tiến độ sau tải lại, phân biệt rõ luyện tập và nhiệm vụ.

### B08 · Gateway, agent, an toàn — Chờ nhóm B02, B05

- [ ] **B08d · Kiểm quyền phiên tại biên API** (5h)
  - BE · Kiểm B · Chờ phiếu —
  - Bàn giao — Cấp cho C hàm kiểm principal, consent, phiên bản đề và access_epoch trước gọi, trước ghi và trước trả.
  - Đạt khi — Thu hồi giữa lượt chặn ghi và hiển thị. Không giữ khóa DB trong lúc gọi model.

### B09 · Checklist sinh hoạt — Chờ nhóm B07, B08

- [ ] **B09b · Tích hợp checklist có hỗ trợ** (10h)
  - FE · Kiểm B · Chờ phiếu B09a (B)
  - Bàn giao — Nối template với phiên độc lập và phiên từ nhiệm vụ. Thử mất AI, quay lại và kết thúc.
  - Đạt khi — Cả hai lối chạy được khi AI lỗi. Bước cập nhật đúng và không tự xác nhận task.

### B10 · Hỏi bài qua chữ và ảnh — Chờ nhóm B08, B05, B01

- [ ] **B10i · Kho ảnh và phiên bản đề** (7h)
  - BE · Kiểm C · Chờ phiếu —
  - Bàn giao — A kiểm quyền, MIME, kích thước, TTL, lưu đề đã xác nhận và vô hiệu kết quả cũ. Cấp API cho B.
  - Đạt khi — Có test ảnh sai trẻ, sửa đề, hết hạn và callback trễ. Không giữ tệp sau hạn.
- [ ] **B10c · Nối trải nghiệm hỏi bài** (9h)
  - FE · Kiểm B · Chờ phiếu B10b (B), B10i (A), B10j (B), B10k (C)
  - Bàn giao — Ghép khối nhập liệu của B, API phiên và Tutor của C. Cho thử, xin gợi ý, xem cách làm và dừng. Ghi thứ tự sự kiện ở server.
  - Đạt khi — Bản mobile xử lý được lỗi mạng, thiếu số, nhiều đề. Không lộ đáp án ở bước đang hỏi.

### B11 · Tóm tắt cho phụ huynh — Chờ nhóm B06, B10

- [ ] **B11a · Dựng tóm tắt từ sự kiện** (8h)
  - BE · Kiểm C · Chờ phiếu —
  - Bàn giao — Nối task và phiên đúng quyền, lấy các trường cho phép, tách tự báo và xác nhận.
  - Đạt khi — Mọi dòng truy ngược được về sự kiện, không lộ ảnh, chat hoặc suy diễn tính cách.

### B12 · Ngữ cảnh và hồ sơ khai báo — Chờ nhóm B05, B08, B10

- [ ] **B12a · Lọc ngữ cảnh trước khi gọi AI** (8h)
  - BE · Kiểm C · Chờ phiếu —
  - Bàn giao — Chỉ nạp khai báo đúng scope và mục đích cùng dữ liệu phiên tối thiểu.
  - Đạt khi — Test không đưa snapshot, suy diễn hoặc dữ liệu ngoài quyền vào prompt. Sửa hoặc xóa có hiệu lực lượt kế.

### B13 · Đồng ý, xóa, lưu giữ — Chờ nhóm B05, B06, B08, B10, B12

- [ ] **B13a · Triển khai thu hồi và xóa lan truyền** (14h)
  - BE · Kiểm C · Chờ phiếu —
  - Bàn giao — Chặn ngay theo mục đích, hủy job, dọn DB, object, cache, tóm tắt và dữ liệu phía provider theo khả năng xác nhận.
  - Đạt khi — Có trạng thái xử lý, retry không trùng, không báo xóa xong khi còn lỗi. Ghi audit tối thiểu.

### B17 · Hồ sơ năng lực Toán — Chờ nhóm B01, B02, B05, B10, B12, B13

- [ ] **B17b · Lưu bằng chứng theo từng bước** (16h)
  - BE · Kiểm C · Chờ phiếu B17a (C)
  - Bàn giao — Tạo bảng phiên bản bài, cơ hội, lần thử, observation và nguồn snapshot. Kiểm khóa ghép và ghi lặp.
  - Đạt khi — Ca ảnh B tạo hai quan sát hỗ trợ, không tăng mẫu chuẩn. Tách lần đầu, sau gợi ý và bài bị loại.
- [ ] **B17d · Dựng hồ sơ từ lịch sử đủ quyền** (12h)
  - BE · Kiểm C · Chờ phiếu B17b (A), B17c (C)
  - Bàn giao — Tính N, C, R, A, chống lặp biến thể, lịch sử và nguồn. Tính lại khi tranh chấp, hết hạn hoặc xóa.
  - Đạt khi — Ví dụ K1–K4 đúng từng ngày. Loại K2 còn N=3, C=2. Không có điểm tổng và không kết luận nếu chưa duyệt.
- [ ] **B17f · Hiển thị tiến bộ cho trẻ và phụ huynh** (12h)
  - FE · Kiểm B · Chờ phiếu B17d (A)
  - Bàn giao — Lọc bước làm, kiến thức, chủ đề. Hiện nguồn, trợ giúp, báo sai, lịch sử và ôn tùy chọn sau cờ.
  - Đạt khi — Hai vai trò xem đúng quyền. Một quan sát không bị đếm ba lần. Không hiện nhãn khi chưa đủ bằng chứng.

### B16 · Demo và thí điểm kín — Chờ nhóm B15

- [ ] **B16c · Seed và reset demo** (3h)
  - BE · Kiểm C · Chờ phiếu —
  - Bàn giao — Bàn giao cho B bộ dữ liệu giả có nhãn và lệnh reset ở môi trường demo riêng.
  - Đạt khi — Chạy hai lần có cùng trạng thái. Chặn dùng với môi trường thật.

### T · Thử nghiệm theo 22, chỉ dùng dữ liệu giả

- [ ] **T05 · Lập ví dụ sự kiện phiên SB và quy tắc X3** (4h)
  - BE · Kiểm C · Chờ phiếu T04 (C)
  - Bàn giao — Lập bộ sự kiện giả SB, OP, OC và hai kết quả chiếu cho X3. Kiểm cả trường hợp thiếu quyền.
  - Đạt khi — Truy ra A1–A3, thiếu quyền không có bản ghi hồ sơ.
- [ ] **T07 · X3 · Dựng Dấu chân từ sự kiện giả** (6h)
  - FE · Kiểm B · Chờ phiếu T05 (A), T06 (B)
  - Bàn giao — A ghép lịch sử lần đầu và sau hỗ trợ, ghi rõ trường hợp bỏ dở. B nhận dữ kiện tối thiểu để dựng X4.
  - Đạt khi — Hiện đúng hỗ trợ và nguồn, không tự chuyển việc, không lộ chat.
- [ ] **T11 · Chạy hai nhánh lỗi, thiếu số, xem đáp án và dừng** (5h)
  - QA · Kiểm C · Chờ phiếu T07 (A), T10 (C)
  - Bàn giao — Kiểm cả hai phiên trên mobile, đề thiếu số, xem đáp án trước, tải lại, dừng và đổi vai.
  - Đạt khi — Ghi kết quả từng nhánh, thiết bị, lỗi còn lại và bước tái hiện.

<a id="nguoi-b"></a>

## Người B — Trải nghiệm, OCR, sản phẩm và vận hành

### B01 · Khám phá và bản mẫu — Chờ nhóm H00

- [ ] **B01a · Chốt phạm vi thử đầu tiên** (4h)
  - PO · Kiểm C · Chờ phiếu —
  - Bàn giao — Ghi một trang gồm nhóm tuổi, lớp, thiết bị, 2 lối vào và mục tiêu quan sát. Đề xuất lớp 3, thử bài một bước trước.
  - Đạt khi — PO và giáo viên ghi rõ dạng nhận, dạng từ chối, phần chỉ mô phỏng và câu hỏi còn mở.
- [ ] **B01c · Vẽ hai hành trình trên điện thoại** (6h)
  - UX · Kiểm A · Chờ phiếu —
  - Bàn giao — Dùng bản thử hiện có để vẽ luồng trẻ hỏi bài và phụ huynh giao việc. Thêm trạng thái nhân vật khi chờ, cần giúp, thử lại và dừng.
  - Đạt khi — Có sơ đồ màn hình, nút chính và đường thoát. Phân biệt trẻ tự báo với người lớn xác nhận.
- [ ] **B01e · Chuẩn bị kịch bản và phiếu quan sát** (4h)
  - QA · Kiểm A · Chờ phiếu —
  - Bàn giao — Soạn các ca ảnh rõ, thiếu dữ kiện, sai rồi sửa, dừng, xin giúp, giao việc và phản hồi. Tạo cột mức trợ giúp, điểm vướng, kết quả.
  - Đạt khi — Mỗi ca có thao tác, kỳ vọng, điều cấm và cách ghi ẩn danh. Tách ca giả khỏi quan sát thật.
- [ ] **B01l · Chạy thử nội bộ trước quan sát** (5h)
  - QA · Kiểm C · Chờ phiếu B01e (B), B01h (C), B01i (A), B01j (A)
  - Bàn giao — Dùng dữ liệu giả đi hai hành trình, thử bàn phím, vùng chạm và dừng. Ghi lại lỗi, sửa và chạy lại ca lỗi.
  - Đạt khi — Có bản thử ổn định, danh sách lỗi kèm kết quả kiểm lại, không còn lỗi ngăn hoàn thành kịch bản.
- [ ] **B01m · Duyệt điều kiện tổ chức buổi thử** (3h)
  - PO · Kiểm C · Chờ phiếu B01a (B), B01d (C), B01e (B)
  - Bàn giao — Trình kịch bản, phạm vi và quy trình cho người có thẩm quyền. Chuẩn bị lịch và cách xác nhận đồng ý của từng người ngoài repo.
  - Đạt khi — Có xác nhận quy trình được duyệt. Nếu còn thiếu, ghi vướng mắc và chưa tổ chức thử.
- [ ] **B01n · Quan sát người dùng thật** (6h)
  - UX · Kiểm C · Chờ phiếu B01l (B), B01m (B)
  - Bàn giao — Chỉ thực hiện sau khi kiểm đồng ý phù hợp cho từng buổi. Cho thử bằng đề giả, ghi chỗ vướng và mức cần giúp, cho dừng bất cứ lúc nào. B ghi quan sát. A trực sửa lỗi. C kiểm quy trình và điều kiện dừng.
  - Đạt khi — Có tổng hợp thực tế đã loại thông tin cá nhân, số buổi và giới hạn. Chưa quan sát thì để mở, không dùng kết quả nội bộ thay thế.
- [ ] **B01o · Quyết định chuyển sang B02** (3h)
  - PO · Kiểm C · Chờ phiếu B01k (C), B01n (B)
  - Bàn giao — Tổng hợp phạm vi, kết quả quan sát, thay đổi cần thiết và vị trí bộ giả. Đối chiếu hai tiêu chí B01.
  - Đạt khi — Có bằng chứng cho cả hai tiêu chí, ghi phần chưa đạt và người xử lý. Chỉ chuyển sau khi harness xác nhận hoàn tất.

### B02 · So sánh nhà cung cấp AI — Chờ nhóm B01

- [ ] **B02b · Xây công cụ so hai đường đọc đề** (16h)
  - AI · Kiểm C · Chờ phiếu —
  - Bàn giao — Dựng adapter vision trực tiếp và OCR kèm chuẩn hóa. Dùng chung cấu trúc đầu ra và đồng hồ đo.
  - Đạt khi — Chạy thử bằng dữ liệu giả, xuất kết quả từng bước, số lần gọi, thời gian, chi phí và lỗi.

### B03 · Chốt phạm vi và kiến trúc — Chờ nhóm B02

- [ ] **B03a · Chốt phạm vi sản phẩm và F15** (4h)
  - PO · Kiểm C · Chờ phiếu —
  - Bàn giao — Viết ADR-001 từ B01–B02. Chọn lớp, dạng toán, vai trò của lịch sử, kết luận năng lực và phần để sau.
  - Đạt khi — Có người quyết định, căn cứ, phạm vi loại trừ và điều kiện xem lại. Ghi rõ nhánh nào chưa được bật.
- [ ] **B03e · Chốt dữ liệu Reader** (3h)
  - AI · Kiểm C · Chờ phiếu B03a (B)
  - Bàn giao — Bàn giao kiểu dữ liệu câu, số, đơn vị, vị trí, vùng mờ và mã lỗi cho A/C.
  - Đạt khi — Ảnh B, nhiều câu và thiếu số đều qua schema. Không tự điền số.
- [ ] **B03h · Kiểm tương thích hợp đồng** (3h)
  - QA · Kiểm A · Chờ phiếu B03g (A)
  - Bàn giao — Chạy mẫu Reader → Planner → phản hồi giao diện, ghi phiên bản và lỗi.
  - Đạt khi — Cả ba người tái hiện được cùng ca 42 − 16 và nhánh hỏi lại.

### B04 · Khung app, CI, staging — Chờ nhóm B03

- [ ] **B04b · Thiết lập CI và staging** (10h)
  - Ops · Kiểm A · Chờ phiếu B04a (A)
  - Bàn giao — Tách cấu hình môi trường, thêm build, test ứng dụng và quy trình staging có kiểm soát.
  - Đạt khi — Build tái lập, có bằng chứng chạy staging dữ liệu giả, không lộ khóa ở client. Đăng ký check ứng dụng thật.

### B05 · Đăng nhập, hồ sơ, phiên trẻ — Chờ nhóm B04

- [ ] **B05c · Kiểm tra cách ly gia đình** (6h)
  - QA · Kiểm C · Chờ phiếu B05a (A), B05b (A)
  - Bàn giao — Tạo hai gia đình và hai trẻ cùng nhà. Thử truy cập sai vai trò, sai trẻ và sau thu hồi.
  - Đạt khi — Có test backend chặn đọc lẫn sửa, không lộ dữ liệu chéo và không xử lý tiếp khi mất quyền.

### B08 · Gateway, agent, an toàn — Chờ nhóm B02, B05

- [ ] **B08c · Kiểm đầu vào và đầu ra AI** (8h)
  - QA · Kiểm A · Chờ phiếu B08a (C), B08b (C)
  - Bàn giao — Chạy ca chèn chỉ dẫn, sai đề, hết hạn, lộ đáp án và vượt ngân sách.
  - Đạt khi — Có test M04, M05, M16, không hiển thị nội dung chưa kiểm, log không chứa đề thật.

### B09 · Checklist sinh hoạt — Chờ nhóm B07, B08

- [ ] **B09a · Duyệt nội dung chuẩn bị cặp** (4h)
  - UX · Kiểm C · Chờ phiếu —
  - Bàn giao — Chốt mẫu 3–7 bước, lời nhờ người lớn, tạm dừng, gợi ý hợp lệ và trạng thái nhân vật.
  - Đạt khi — Có mẫu versioned, người duyệt và phương án không AI, không mở sang việc ngoài danh mục.

### B10 · Hỏi bài qua chữ và ảnh — Chờ nhóm B08, B05, B01

- [ ] **B10b · Reader và OCR** (10h)
  - AI · Kiểm C · Chờ phiếu —
  - Bàn giao — B nhận ảnh đã qua kiểm tra, trả danh sách câu và vùng chưa chắc theo B03e. Làm trước bằng mock, ghép B10i tại B10c. Không ghi DB trực tiếp.
  - Đạt khi — Ảnh mờ được hỏi lại. Nhiều câu cho chọn. Không gọi giải trước xác nhận.
- [ ] **B10j · Camera và xác nhận đề** (6h)
  - FE · Kiểm A · Chờ phiếu —
  - Bàn giao — Dùng mock B03g dựng khối nhập chữ/ảnh, cắt, chọn câu, sửa và xác nhận cho A ghép.
  - Đạt khi — Có đường gõ chữ khi từ chối camera. Đổi đề yêu cầu xác nhận lại.

### B11 · Tóm tắt cho phụ huynh — Chờ nhóm B06, B10

- [ ] **B11b · Hiển thị tiến độ phụ huynh** (6h)
  - FE · Kiểm C · Chờ phiếu B11a (A)
  - Bàn giao — Làm bộ lọc ngày, trạng thái chưa có hoạt động, mở lại và phản hồi.
  - Đạt khi — Kiểm trên di động với hai trẻ, không hiện dữ liệu của trẻ còn lại.

### B12 · Ngữ cảnh và hồ sơ khai báo — Chờ nhóm B05, B08, B10

- [ ] **B12b · Cho quản lý dữ liệu khai báo** (6h)
  - FE · Kiểm C · Chờ phiếu B12a (A)
  - Bàn giao — Hiện nguồn thông tin, chỉnh sửa và xóa tùy chọn. Kiểm tra phiên đang mở.
  - Đạt khi — Người dùng thấy kết quả sau tải lại, quyền trẻ và phụ huynh đúng theo ADR.

### B13 · Đồng ý, xóa, lưu giữ — Chờ nhóm B05, B06, B08, B10, B12

- [ ] **B13b · Diễn tập khôi phục sau xóa** (8h)
  - Ops · Kiểm C · Chờ phiếu B13a (A)
  - Bàn giao — Mô phỏng lỗi job và khôi phục bản sao bằng dữ liệu giả, áp danh sách đã xóa trước khi phục vụ.
  - Đạt khi — Bằng chứng sau khôi phục không có dữ liệu đã xóa, ca thu hồi giữa phiên đạt. Lặp lại với bảng F15 tại B17.

### B14 · Số liệu và giám sát — Chờ nhóm B06, B08, B10, B11

- [ ] **B14a · Lập dashboard vận hành** (10h)
  - Ops · Kiểm A · Chờ phiếu —
  - Bàn giao — Thu sự kiện tối thiểu theo stage, định nghĩa tử và mẫu số, hiển thị chi phí, p95, lỗi, quota.
  - Đạt khi — Số liệu khớp lượt giả đã biết, không có đề, chat hoặc khóa trong log.

### B17 · Hồ sơ năng lực Toán — Chờ nhóm B01, B02, B05, B10, B12, B13

- [ ] **B17g · Kiểm hồ sơ, xóa và khả năng hiểu** (12h)
  - QA · Kiểm C · Chờ phiếu B17e (C), B17f (A)
  - Bàn giao — Chạy M06–M15, kiểm lại xóa nguồn và quyền với bảng mới. Đối chiếu kết quả hai người chấm và bằng chứng UX hợp lệ. C kiểm chéo việc tính lại và xóa do A triển khai. Người có chuyên môn xác nhận kết quả đánh giá.
  - Đạt khi — Báo sai lệch theo nhóm, kết quả kiểm hiểu thực tế và cờ phải tắt. Thiếu bằng chứng thì giữ tiêu chí mở.

### B15 · Kiểm tổng trước thí điểm — Chờ nhóm B07, B09, B10, B11, B12, B13, B14, B17

- [ ] **B15a · Tổng kiểm trước thí điểm** (16h)
  - QA · Kiểm C · Chờ phiếu —
  - Bàn giao — Chạy kiểm ứng dụng, mobile, khả năng tiếp cận, quyền, đánh giá AI và hồ sơ. Gắn kết quả với từng tiêu chí.
  - Đạt khi — Có báo cáo theo phiên bản, không còn lỗi nghiêm trọng trong bộ ca chốt. Lỗi quan trọng chặn quyết định mở.
- [ ] **B15c · Ghi quyết định mở hoặc hoãn** (3h)
  - PO · Kiểm A · Chờ phiếu B15a (B), B15b (C)
  - Bàn giao — B tổng hợp B15a/b. A xác nhận phần ứng dụng và dữ liệu, C xác nhận AI và an toàn. Ghi người có thẩm quyền quyết định, từng cờ được bật và điều kiện xem lại.
  - Đạt khi — Biên bản có bằng chứng cho từng cổng. Thiếu điều kiện thì không thử với trẻ thật.

### B16 · Demo và thí điểm kín — Chờ nhóm B15

- [ ] **B16a · Chuẩn bị demo có thể chạy lại** (5h)
  - PO · Kiểm A · Chờ phiếu B16c (A)
  - Bàn giao — Dùng bộ B16c diễn tập trẻ tự hỏi, phụ huynh giao, lỗi ảnh và hồ sơ thiếu bằng chứng. Gắn nhãn mô phỏng và bản dự phòng theo 08.
  - Đạt khi — Reset tái lập, có kịch bản dự phòng và mô tả trung thực phần mô phỏng. Không dùng dữ liệu thật.
- [ ] **B16b · Điều phối thử kín nếu được phép** (6h)
  - PO · Kiểm A · Chờ phiếu B16a (B)
  - Bàn giao — Kiểm quyết định cho phép, đồng ý và khả năng dừng trước từng đợt. Phân công theo dõi, tổng hợp và xử lý sự cố.
  - Đạt khi — Chỉ chạy khi mọi điều kiện đạt. Ghi kết quả, tử và mẫu số cùng giới hạn, hoặc lý do hoãn. Không tự mở thí điểm.

### T · Thử nghiệm theo 22, chỉ dùng dữ liệu giả

- [ ] **T01 · Chọn phạm vi X1–X4 và nhãn demo** (2h)
  - PO · Kiểm C · Chờ phiếu B01a (B)
  - Bàn giao — Chọn cảnh sẽ thử với dữ liệu giả, ghi phần nào chạy, phần nào chỉ có bản vẽ. Tách X5/X6 khỏi lịch diễn tập.
  - Đạt khi — Ghi rõ nhánh nào chạy, nhánh nào chỉ có bản vẽ.
- [ ] **T03 · Vẽ X1–X4 từ làm thử đến thẻ gia đình** (4h)
  - UX · Kiểm A · Chờ phiếu T02 (C)
  - Bàn giao — Bàn giao sơ đồ màn hình cho A và bộ trạng thái đúng, sai, thử lại, nghỉ cho C.
  - Đạt khi — Có chọn thay kéo, xem lời giải, dừng và thiếu dữ liệu.
- [ ] **T06 · Dựng X1 và X2 trên điện thoại bằng mẫu giả** (10h)
  - FE · Kiểm C · Chờ phiếu T03 (B), T04 (C)
  - Bàn giao — B dùng mẫu T04 để dựng thao tác chuyển nhãn, tách số, tìm lỗi và xếp nhóm. Có nút thay kéo thả, dừng và hiện lời giải đúng.
  - Đạt khi — Tổng hai vùng luôn 42, tìm lỗi xong thấy lời giải đúng, nghỉ được.
- [ ] **T09 · Thử X6 trong tab** (6h)
  - FE · Kiểm A · Chờ phiếu T07 (A)
  - Bàn giao — Hiện một hoa sau chặng đủ điều kiện, mở lại dấu chân từ hoa trong tab.
  - Đạt khi — Một chặng đủ điều kiện chỉ có một hoa kể cả bấm lại.
- [ ] **T14 · X4 · Một phút cùng con** (4h)
  - FE · Kiểm A · Chờ phiếu T07 (A)
  - Bàn giao — Ghép thẻ gợi ý cho phụ huynh từ nguồn giả T07. C cung cấp mẫu đã rà ở T02.
  - Đạt khi — Không lộ chat, không tự tạo việc, có cách bỏ qua.
- [ ] **T12 · Chuẩn bị bản dự phòng khi mất mạng** (2h)
  - Ops · Kiểm A · Chờ phiếu T11 (A)
  - Bàn giao — Ghi lại đường đi đã kiểm, thử mở ngoại tuyến. Đặt nhãn đoạn ghi sẵn và xóa thông tin không cần thiết.
  - Đạt khi — Mở được bản ghi có nhãn và dữ liệu giả, không chứa khóa.
- [ ] **T13 · Diễn tập theo kịch bản 5 phút** (2h)
  - PO · Kiểm C · Chờ phiếu T12 (B)
  - Bàn giao — Đo thời gian, phân vai thuyết trình, chạy dự phòng và chốt các cảnh đủ bằng chứng theo 08.
  - Đạt khi — Có thời lượng, phần chưa làm và quyết định giữ hoặc bỏ từng cảnh.

### V · Voice tùy chọn sau quyết định phạm vi và quyền

- [ ] **V01 · So sánh STT/TTS tiếng Việt** (10h)
  - AI · Kiểm C · Chờ phiếu B03a (B), B03c (C)
  - Bàn giao — Bảng so độ đúng, độ trễ, chi phí và điều kiện lưu âm thanh, chạy trên giọng giả hoặc người lớn.
  - Đạt khi — Có số đo riêng cho đọc và nhận giọng, điều kiện lưu/xóa và quyết định có tiếp tục hay không. Chỉ dùng dữ liệu tổng hợp hoặc người lớn có đồng ý.
- [ ] **V02 · Dựng dịch vụ voice vào ra** (16h)
  - AI · Kiểm A · Chờ phiếu V01 (B), B08b (C)
  - Bàn giao — Tích hợp TTS trước. Chỉ mở STT khi đã duyệt quyền micro, mục đích và điều kiện nhà cung cấp. Qua gateway, không ghi âm vào log.
  - Đạt khi — Có timeout, giới hạn chi phí, đường lùi sang gõ chữ; âm thanh không lưu lại.
- [ ] **V03 · Làm nút nói và phát giọng đọc** (12h)
  - FE · Kiểm A · Chờ phiếu V02 (B), B10c (A)
  - Bàn giao — Thu âm bấm để nói, sửa câu nhận sai, phát lại và dừng trên điện thoại.
  - Đạt khi — Trẻ xác nhận chữ trước khi gửi; từ chối micro vẫn dùng được.

<a id="nguoi-c"></a>

## Người C — AI, Toán và đánh giá

### B01 · Khám phá và bản mẫu — Chờ nhóm H00

- [ ] **B01b · Rà 44 mẫu, chọn bộ ví dụ đầu** (8h)
  - Toán · Kiểm B · Chờ phiếu —
  - Bàn giao — Lọc CSV ở 21, đánh dấu giữ, sửa, loại theo 17. Đề xuất dùng ảnh B, bài gộp, chia đều và một đề ngoài phạm vi.
  - Đạt khi — Mỗi ví dụ chọn có đáp án, phép tính hợp lệ, bước cần đo, lý do độ khó và nguồn. Không tự duyệt cả 44 dòng. Có giáo viên tiểu học duyệt danh sách.
- [ ] **B01d · Soạn quy trình quan sát có đồng ý** (4h)
  - An toàn · Kiểm A · Chờ phiếu —
  - Bàn giao — Viết lời mời, cách giải thích cho trẻ, quyền dừng, ai được xem, dữ liệu tối thiểu và cách xóa. Xác định người có thẩm quyền duyệt.
  - Đạt khi — Có mẫu trống và danh sách điều kiện phải được duyệt trước buổi thử. Không đưa dữ liệu trẻ vào repo.
- [ ] **B01g · Thiết kế bản ghi ca thử giả** (4h)
  - AI · Kiểm B · Chờ phiếu —
  - Bàn giao — Soạn cấu trúc dữ kiện, vị trí ẩn, bước, kết quả và hành vi cấm. Điền một ca 42 trừ 16 và một ca thiếu số.
  - Đạt khi — Cả hai ca đọc được bằng JSON, có phiên bản và kỳ vọng từng bước. Không gọi dịch vụ AI ở việc này.
- [ ] **B01h · Chốt cách chấm bộ mẫu** (5h)
  - Toán · Kiểm B · Chờ phiếu B01a (B), B01b (C), B01g (C)
  - Bàn giao — Ánh xạ ví dụ đã chọn vào PLAN và CALC. Thêm ca cho gợi ý trước khi làm và ca đúng sau gợi ý.
  - Đạt khi — 42 − 16 chọn đúng, tính 36 rồi sửa 26 được ghi thành hai bước khác nhau. Đề mờ không bị tính sai. Giáo viên duyệt đáp án, phân biệt chọn dấu với chọn đủ biểu thức.
- [ ] **B01k · Đóng gói bộ mẫu nhỏ cho B02** (8h)
  - AI · Kiểm A · Chờ phiếu B01h (C)
  - Bàn giao — Tạo đề chữ, ảnh tự dựng rõ, mờ và nhiều câu, kèm đáp án và ca phải hỏi lại. Lập danh sách phần cần bổ sung ở B02.
  - Đạt khi — Mở được bộ giả có mã ca, phiên bản, nguồn, đáp án và kỳ vọng. Không tính đây là benchmark đầy đủ.

### B02 · So sánh nhà cung cấp AI — Chờ nhóm B01

- [ ] **B02a · Hoàn thiện bộ đánh giá và tập giữ lại** (16h)
  - QA · Kiểm A · Chờ phiếu —
  - Bàn giao — Từ bộ giả B01, lập ma trận 120 ca đề xuất ở 08. Tách họ biến thể và khóa tập kiểm cuối trước khi đo.
  - Đạt khi — Có phân bố ca, đáp án đã rà, phiên bản, tiêu chí đạt và cách quản lý ca tranh chấp.
- [ ] **B02c · Lập bảng điều kiện nhà cung cấp** (6h)
  - An toàn · Kiểm B · Chờ phiếu —
  - Bàn giao — Ghi phiên bản model, chính sách lưu, xóa, vị trí xử lý, chuyển dữ liệu và căn cứ từ tài liệu nhà cung cấp.
  - Đạt khi — Mỗi lựa chọn có nguồn, ngày kiểm và điểm chưa rõ. Không gửi dữ liệu trẻ thật.
- [ ] **B02d · Đo và đề xuất phương án AI** (10h)
  - AI · Kiểm A · Chờ phiếu B02a (C), B02b (B), B02c (C)
  - Bàn giao — Chạy cùng bộ giả đã khóa trong hạn mức được phép. Tách kết quả mô phỏng khỏi gọi thật. A giữ tập kiểm cuối đã khóa, đối chiếu kết quả chạy với cấu hình. B không chỉnh adapter theo tập này.
  - Đạt khi — Báo độ đúng, độ phủ, từ chối, lỗi nghiêm trọng, p95 và chi phí theo từng đường. Đề xuất chọn hoặc thu hẹp.

### B03 · Chốt phạm vi và kiến trúc — Chờ nhóm B02

- [ ] **B03c · Chốt đường AI và ngân sách** (5h)
  - AI · Kiểm B · Chờ phiếu B03a (B)
  - Bàn giao — Lập ADR-002 và 006, chọn cấu hình, ngưỡng đo, quota và hành vi khi vượt chi phí.
  - Đạt khi — Mỗi quyết định có số liệu B02, người duyệt, rủi ro và điều kiện đánh giá lại.
- [ ] **B03f · Chốt dữ liệu Planner, Tutor và Scorer** (4h)
  - AI · Kiểm A · Chờ phiếu B03a (B)
  - Bàn giao — Viết schema đóng và ví dụ đầu vào, kết quả, mức hỗ trợ và lỗi theo 13/20.
  - Đạt khi — Từ chối dữ kiện lạ, không gửi đáp án ẩn ra giao diện.

### B06 · Dịch vụ giao việc — Chờ nhóm B05

- [ ] **B06b · Kiểm lịch sử và phản hồi** (6h)
  - QA · Kiểm A · Chờ phiếu B06a (A)
  - Bàn giao — Tái hiện trẻ tự báo, phụ huynh xác nhận rồi mở lại. Kiểm sự kiện và phản hồi hai phía.
  - Đạt khi — Trạng thái tách bạch, lịch sử không bị ghi đè, gửi lại cùng lệnh không phát sinh sự kiện trùng.

### B07 · Vòng lặp gia đình — Chờ nhóm B06, B01

- [ ] **B07b · Chạy E2E gia đình trên mobile** (6h)
  - QA · Kiểm A · Chờ phiếu B07a (A)
  - Bàn giao — Kiểm giao → làm → tự báo → phản hồi → mở lại với DB thật và AI tắt.
  - Đạt khi — Có báo cáo chạy trên màn hình nhỏ và kiểm nguyên trạng khi phiên hướng dẫn kết thúc.

### B08 · Gateway, agent, an toàn — Chờ nhóm B02, B05

- [ ] **B08a · Dựng gateway và máy trạng thái AI** (14h)
  - AI · Kiểm A · Chờ phiếu —
  - Bàn giao — C sở hữu gateway, trình tự các bước AI, schema, thời gian chờ, ngân sách, số lần thử và hủy lượt. Dùng hàm kiểm quyền do A cung cấp ở B08d, dùng mock trước khi ghép.
  - Đạt khi — Provider giả tái hiện schema sai, timeout, hủy, hết quota. Kết quả cũ không được hiển thị.
- [ ] **B08b · Nối quyền và điều khiển dừng AI** (6h)
  - AI · Kiểm B · Chờ phiếu B08a (C), B08d (A)
  - Bàn giao — Gắn B08d vào gateway, thử callback cũ. Thêm trace tối thiểu, mẫu dự phòng và cờ tắt từng luồng.
  - Đạt khi — Mất quyền giữa chừng chặn hiển thị và ghi. Tắt AI vẫn có hướng dẫn tĩnh an toàn.

### B10 · Hỏi bài qua chữ và ảnh — Chờ nhóm B08, B05, B01

- [ ] **B10a · Giải đề chữ và kiểm lời giải** (20h)
  - AI · Kiểm B · Chờ phiếu —
  - Bàn giao — Xây parser, đối chiếu vai trò dữ kiện, mẫu được phép, độ khó và evaluator số học. Thử đề thiếu dữ kiện. Bàn giao validator, bộ chấm PLAN/CALC và test đáp án tương đương.
  - Đạt khi — Đúng số nhưng sai quan hệ vẫn bị từ chối. Có test biên, không tự điền dữ kiện hoặc gán nhãn trẻ.
- [ ] **B10d · Kiểm luồng học đầu cuối** (8h)
  - QA · Kiểm A · Chờ phiếu B10c (A)
  - Bàn giao — Chạy ca M01–M09 và M16 trong phạm vi phiên, ghi rõ phần hồ sơ còn chờ B17.
  - Đạt khi — Có bằng chứng chữ và ảnh qua validator, từ chối đúng, sự kiện đúng thứ tự, file hết hạn được xóa.
- [ ] **B10k · Hướng dẫn từng bước** (6h)
  - AI · Kiểm B · Chờ phiếu B10a (C)
  - Bàn giao — Kết nối Tutor với lời giải đã kiểm, mức trợ giúp, câu hỏi kiểm hiểu và lối dừng.
  - Đạt khi — Gợi ý đúng bước, không lộ đáp án sớm. Mất model dùng được mẫu đã duyệt.

### B14 · Số liệu và giám sát — Chờ nhóm B06, B08, B10, B11

- [ ] **B14b · Thử cảnh báo và dừng từng luồng** (4h)
  - QA · Kiểm A · Chờ phiếu B14a (B)
  - Bàn giao — Mô phỏng vượt hạn mức, provider lỗi và tắt một tính năng.
  - Đạt khi — Đúng cảnh báo, đúng nhánh dừng, luồng độc lập khác vẫn dùng được. Có hướng dẫn phục hồi.

### B17 · Hồ sơ năng lực Toán — Chờ nhóm B01, B02, B05, B10, B12, B13

- [ ] **B17a · Chuẩn bị danh mục và xin duyệt rubric** (16h)
  - Toán · Kiểm B · Chờ phiếu —
  - Bàn giao — Chọn tập hẹp từ 44 mẫu, đối chiếu chương trình, nguồn, đáp án tương đương, độ khó và nhóm bài so sánh.
  - Đạt khi — Có manifest đúng phiên bản và hai phê duyệt độc lập từ chuyên gia Toán và đo lường. C soạn, B kiểm hồ sơ bàn giao. Chưa đủ thì không phát hành.
- [ ] **B17c · Đặt điều kiện bật kết luận và ôn tập** (10h)
  - Đo lường · Kiểm B · Chờ phiếu B17a (C)
  - Bàn giao — Soạn ADR-007/008 với chuyên gia Toán. Định nghĩa cách chấm đôi, bất đồng, sai lệch OCR và kiểm hiểu nhãn. Gửi A bộ ví dụ K1–K4 và quy tắc tính, điều kiện loại, ngưỡng chưa đủ bằng chứng.
  - Đạt khi — Có quyết định về từng cờ, tiêu chí và kế hoạch đo. Khi chưa kiểm định giữ chưa đủ dữ liệu, tắt xu hướng.
- [ ] **B17e · Thử thuật toán chọn bài bằng dữ liệu giả** (10h)
  - AI · Kiểm B · Chờ phiếu B17d (A)
  - Bàn giao — Cài luật xếp bài độc lập model, lọc scope, ưu tiên, lịch ôn, lý do và trường hợp hết bài. Chạy ngoại tuyến theo ADR-008.
  - Đạt khi — M11–M15 ổn định, không trùng, không có quyền thì không đọc hồ sơ. Tắt nhánh thật nếu chưa duyệt.

### B15 · Kiểm tổng trước thí điểm — Chờ nhóm B07, B09, B10, B11, B12, B13, B14, B17

- [ ] **B15b · Rà điều kiện vận hành và xử lý sự cố** (8h)
  - An toàn · Kiểm B · Chờ phiếu —
  - Bàn giao — Kiểm lại điều kiện nhà cung cấp, rà soát pháp lý phù hợp, đầu mối sự cố, dừng khẩn và khôi phục.
  - Đạt khi — Có người trực, cách liên hệ, điều kiện dừng, bằng chứng diễn tập và đầu việc ngoài kỹ thuật còn thiếu.

### T · Thử nghiệm theo 22, chỉ dùng dữ liệu giả

- [ ] **T02 · Soạn hai lỗi 42 − 16 và thẻ 3 nhóm 4 bút** (4h)
  - Toán · Kiểm A · Chờ phiếu T01 (B)
  - Bàn giao — Soạn hai lỗi 42 − 16, thẻ 3 nhóm 4 bút và câu đồng hành cho X4. Nhờ giáo viên rà nội dung trước khi cho trẻ thử.
  - Đạt khi — Có lời giải đúng, phản ví dụ và cách giải thích cho từng nhánh.
- [ ] **T04 · Đặc tả ánh xạ hai ca giả sang mẫu hỗ trợ** (5h)
  - AI · Kiểm B · Chờ phiếu T02 (C)
  - Bàn giao — Viết logic chọn mẫu X1 và đáp án thẻ Dạy Lạc X2 đã rà, giao B bộ dữ kiện, phương án sai, phản hồi đúng và thao tác kết thúc. Không chấm trò chơi vào hồ sơ.
  - Đạt khi — Chọn cộng và tính 36 dẫn tới hai mẫu khác nhau, ca thiếu số hỏi lại.
- [ ] **T08 · Soạn hai lịch sử giả kiểm X5** (4h)
  - Đo lường · Kiểm A · Chờ phiếu T05 (A)
  - Bàn giao — C chuẩn bị hai lịch sử và quy tắc mời tự thử cho A kiểm tra. Chưa bật cá nhân hóa thật.
  - Đạt khi — Chỉ so bài tương đương, luôn xin trợ giúp được, có ca thiếu quyền.
- [ ] **T10 · Kiểm chia sẻ, quyền dừng và dữ liệu demo** (3h)
  - An toàn · Kiểm B · Chờ phiếu T14 (B)
  - Bàn giao — Đối chiếu hai vai, thử rời phiên, kiểm tra nội dung xuất hiện trong thẻ và bản ghi.
  - Đạt khi — Đổi vai không lộ dữ liệu, mô phỏng được ghi rõ, không có dữ liệu trẻ thật.

### V · Voice tùy chọn sau quyết định phạm vi và quyền

- [ ] **V04 · Kiểm thử voice và dữ liệu âm thanh** (10h)
  - QA · Kiểm A · Chờ phiếu V03 (B)
  - Bàn giao — Ca ồn, nói ngọng, im lặng, mất mạng, từ chối micro, thu hồi đồng ý.
  - Đạt khi — Có kết quả bộ giả, thử thu hồi giữa lượt và bằng chứng xóa ở mọi nơi xử lý. Chưa xác minh được thì tắt nhánh.
