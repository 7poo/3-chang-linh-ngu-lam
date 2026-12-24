# 23 — Phân công cho nhóm ba người

**Đánh dấu tiến độ chung tại đây.** Mỗi phiếu có một người làm và một người kiểm. Khi đạt, thêm dòng `  - Minh chứng — đường dẫn hoặc mã commit, người kiểm, ngày` rồi đổi `[ ]` thành `[x]`. Nếu vướng, giữ ô trống, ghi lý do và người cần bàn giao. Không đưa dữ liệu riêng của trẻ, ảnh, hội thoại hay thông tin xác thực vào repo.

[Excel 88 phiếu theo từng người](23-phan-cong.xlsx) · [Người A](#nguoi-a) · [Người B](#nguoi-b) · [Người C](#nguoi-c) · [Lọc và xuất CSV trong sổ tay](lac.html#viec)

**Đang sửa khu ba mẹ?** Mở [yêu cầu theo màn hình và ca nghiệm thu](#ux-ba-me). Bắt đầu từ B01c để thống nhất bản mẫu trước khi chia phần tích hợp.

**Đang sửa khu của bé?** Mở [thứ tự code BE01–BE18](#ux-be) hoặc [bảng kiểm từng luồng](#be-kiem).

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

**67 phiếu B · 519 giờ.** MVP: bỏ B02a, B02c, B02d, chọn nhà cung cấp mặc định ở B03c; B02b giữ lại để dựng adapter. Giữ 60 mã cũ, thêm 5 phiếu hợp đồng B03d–h và 5 phiếu tách trách nhiệm B08d, B10i/j/k, B16c. Giờ là ước lượng công thực hiện, chưa tính kiểm chéo, họp, vòng sửa hoặc thời gian chờ duyệt. Đo lại sau B01. Phạm vi sản phẩm và điều kiện B17 vẫn theo [09](09-decisions-and-open-questions.md) và harness.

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

- [x] **B01f · Kiểm kê web B01 và bản Toán cũ** (4h)
  - FE · Kiểm B · Chờ phiếu —
  - Bàn giao — Chạy npm test và npm run build trong web/. Từ gốc repo chạy node --test tests/math.test.js. So ảnh B/E trong prototype/ với /hoi-bai, /viec-hom-nay và /phu-huynh trên web ở 360 px.
  - Đạt khi — Có biên bản tái hiện được, ghi chiều rộng, lỗi và phần đang giả lập. Không xây lại phần đã chạy.
  - Minh chứng — docs/reports/danh-gia-codex-nguoi-a-vong11.md (Codex CLI rà chỉ đọc, chưa phải người kiểm B) · test web 276/276 · 2026-12-22
- [x] **B01i · Hoàn thiện vòng gia đình trên web** (5h)
  - FE · Kiểm B · Chờ phiếu B01c (B), B01f (A)
  - Bàn giao — Đối chiếu web/ với B01c. Giữ phần đã chạy, sửa chỗ thiếu ở giao việc, Việc hôm nay, báo xong và phản hồi. Chuyển vai chỉ mô phỏng.
  - Đạt khi — Có thể đi hết vòng giao → nhận → tự báo → xác nhận hoặc mở lại, trạng thái đúng ở cả hai màn hình.
  - Minh chứng — docs/reports/danh-gia-codex-nguoi-a-vong11.md (Codex CLI rà chỉ đọc, chưa phải người kiểm B) · test web 276/276 · 2026-12-22
- [ ] **B01j · Kiểm checklist và trạng thái Lạc** (5h)
  - FE · Kiểm B · Chờ phiếu B01c (B), B01f (A)
  - Bàn giao — Dùng trạng thái do B bàn giao ở B01c. Rà 3–7 bước, tạm dừng, nhờ người lớn, tiếp tục, bàn phím và trình đọc màn hình trên web. Sửa phần thiếu.
  - Đạt khi — Mỗi bước có một hành động rõ. Dừng và xin giúp hoạt động, nhân vật không che đề hoặc tự hoàn thành việc.

### B03 · Chốt phạm vi và kiến trúc — Chờ nhóm B02

- [ ] **B03b · Chốt kiến trúc và dữ liệu** (8h)  — Xong một phần: chờ người duyệt
  - BE · Kiểm C · Chờ phiếu B03a (B)
  - Bàn giao — Lập ADR-003 đến 005 về stack, triển khai, phiên, cấp quyền, lưu trữ, xóa và khôi phục.
  - Đạt khi — Có phương án dự phòng, sơ đồ ranh giới dữ liệu, chủ sở hữu và cách đổi quyết định.
  - Minh chứng — docs/reports/danh-gia-codex-nguoi-a-vong11.md (Codex CLI rà chỉ đọc, chưa phải người kiểm B) · test web 276/276 · 2026-12-22
  - Trạng thái 23/12 — Xong một phần: chờ người duyệt. ADR-003..005 (docs/adr/ADR-003-005-kien-truc.md) vẫn ghi ĐỀ XUẤT; chưa có người kiểm C ký, người phụ trách quyền riêng tư/pháp lý chưa duyệt ADR-004/005. Chỉ đổi thành ĐÃ DUYỆT khi người có thẩm quyền duyệt.
- [ ] **B03d · Chốt OpenAPI cho phiên và thao tác** (4h)
  - BE · Kiểm B · Chờ phiếu B03a (B)
  - Bàn giao — Gửi B và C schema request, response, lỗi, version, mã gửi lại và quyền từng route theo 04/18.
  - Đạt khi — Có ca hợp lệ, sai vai trò và version cũ. Không nhận scope tự khai từ client.
- [x] **B03g · Bàn giao mock dùng chung** (4h)
  - BE · Kiểm C · Chờ phiếu B03d (A), B03e (B), B03f (C)
  - Bàn giao — Ghép ví dụ B03d/e/f thành bộ phản hồi giả cho FE và AI.
  - Đạt khi — B và C dùng được fixture đúng, thiếu số và bị thu hồi mà không cần DB hoặc provider.
  - Minh chứng — docs/reports/danh-gia-codex-nguoi-a-vong11.md (Codex CLI rà chỉ đọc, chưa phải người kiểm B) · test web 276/276 · 2026-12-22

### B04 · Khung app, CI, staging — Chờ nhóm B03

- [ ] **B04a · Dựng dự án và cơ sở dữ liệu** (12h)
  - BE · Kiểm B · Chờ phiếu —
  - Bàn giao — Theo ADR, tái sử dụng web/ nếu được chọn. Dựng API, migration, seed giả, hướng dẫn từ checkout sạch và quy ước sở hữu module.
  - Đạt khi — Hai người tái lập được ứng dụng, tạo DB mới, chạy kiểm tra kết nối và nạp dữ liệu giả.

### B05 · Đăng nhập, hồ sơ, phiên trẻ — Chờ nhóm B04

- [x] **B05a · Tạo danh tính và phiên trẻ** (14h)
  - BE · Kiểm C · Chờ phiếu —
  - Bàn giao — Tạo gia đình, hồ sơ, phiên giới hạn và kiểm quyền theo mục đích ở server. Xử lý hết hạn và thu hồi.
  - Đạt khi — Chuyển về phụ huynh cần xác thực lại, quyền ảnh và AI kiểm trước thao tác.
  - Minh chứng — web/tests/auth.test.ts (phiên trẻ hết hạn; thu hồi giữa lượt; quyền ảnh/AI thiếu đồng ý bị chặn; trẻ không tự nâng quyền; chuyển về phụ huynh phải xác thực lại; cách ly gia đình), web/tests/consent.test.ts · web `npm test` 426 đạt, 0 lỗi, 1 bỏ qua (kiểm bundle cần build) · 2026-12-23 · tự kiểm của Người A, chưa có người kiểm độc lập
- [ ] **B05b · Làm màn hình vào ứng dụng** (8h)
  - FE · Kiểm B · Chờ phiếu B05a (A)
  - Bàn giao — Kết nối đăng nhập phụ huynh, tạo hồ sơ, chọn quyền và vào phiên trẻ.
  - Khu trẻ — Giữ đúng phiên khi [trả máy từ Nhà](#be-nha).
  - Giao diện — Theo [PH1](#ph1) và [PH5](#ph5), cho chọn thiết bị trước khi nhập tài khoản, tách quản lý quyền khỏi thao tác giao máy.
  - Đạt khi — Thử phiên hết hạn, từ chối quyền, quay lại tài khoản phụ huynh và đổi trẻ.

### B06 · Dịch vụ giao việc — Chờ nhóm B05

- [x] **B06a · Viết dịch vụ giao việc** (14h)
  - BE · Kiểm B · Chờ phiếu —
  - Bàn giao — Lập bảng chuyển trạng thái, quyền actor, bước, pause, help, edit, reopen, cancel. Ghi sự kiện cùng giao dịch.
  - Đạt khi — Test chuyển đúng và sai, hai yêu cầu đồng thời, retry và version cũ. Không có đường AI đánh dấu hoàn thành.
  - Minh chứng — docs/reports/danh-gia-codex-nguoi-a-vong11.md (Codex CLI rà chỉ đọc, chưa phải người kiểm B) · test web 276/276 · 2026-12-22

### B07 · Vòng lặp gia đình — Chờ nhóm B06, B01

- [ ] **B07a · Nối luồng gia đình với API** (12h)
  - FE · Kiểm B · Chờ phiếu —
  - Bàn giao — Thay dữ liệu giả của B01i bằng dịch vụ task. Xử lý tải chậm, xung đột và thử lại.
  - Giao diện trẻ — Nối [BE06–07](#be-viec) và [BE15–16](#be-gia-dinh) với cùng trạng thái việc của ba mẹ.
  - Giao diện — Theo [PH3](#ph3), nối mẫu việc, xem trước, phản hồi và xác nhận với trạng thái thật. Cung cấp đường dẫn từ thẻ cần giúp đến đúng việc cho B11b.
  - Đạt khi — Hai vai trò thấy đúng tiến độ sau tải lại, phân biệt rõ luyện tập và nhiệm vụ.

### B08 · Gateway, agent, an toàn — Chờ nhóm B02, B05

- [x] **B08d · Kiểm quyền phiên tại biên API** (5h)
  - BE · Kiểm B · Chờ phiếu —
  - Bàn giao — Cấp cho C hàm kiểm principal, consent, phiên bản đề và access_epoch trước gọi, trước ghi và trước trả.
  - Đạt khi — Thu hồi giữa lượt chặn ghi và hiển thị. Không giữ khóa DB trong lúc gọi model.
  - Minh chứng — docs/reports/danh-gia-codex-nguoi-a-vong11.md (Codex CLI rà chỉ đọc, chưa phải người kiểm B) · test web 276/276 · 2026-12-22

### B09 · Checklist sinh hoạt — Chờ nhóm B07, B08

- [x] **B09b · Tích hợp checklist có hỗ trợ** (10h)
  - FE · Kiểm B · Chờ phiếu B09a (B)
  - Bàn giao — Nối template với phiên độc lập và phiên từ nhiệm vụ. Thử mất AI, quay lại và kết thúc.
  - Đạt khi — Cả hai lối chạy được khi AI lỗi. Bước cập nhật đúng và không tự xác nhận task.
  - Minh chứng — docs/reports/danh-gia-codex-nguoi-a-vong11.md (Codex CLI rà chỉ đọc, chưa phải người kiểm B) · test web 276/276 · 2026-12-22

### B10 · Hỏi bài qua chữ và ảnh — Chờ nhóm B08, B05, B01

- [x] **B10i · Kho ảnh và phiên bản đề** (7h)
  - BE · Kiểm C · Chờ phiếu —
  - Bàn giao — A kiểm quyền, MIME, kích thước, TTL, lưu đề đã xác nhận và vô hiệu kết quả cũ. Cấp API cho B.
  - Đạt khi — Có test ảnh sai trẻ, sửa đề, hết hạn và callback trễ. Không giữ tệp sau hạn.
  - Minh chứng — web/tests/media.test.ts (ảnh sai trẻ 404, MIME/kích thước sai, sửa đề vô hiệu kết quả cũ, callback trễ bị bỏ, hết hạn 410 và xóa tệp, tệp mồ côi bị dọn, thu hồi giữa lượt) · web `npm test` 426 đạt, 0 lỗi, 1 bỏ qua (kiểm bundle cần build) · 2026-12-23 · tự kiểm của Người A, chưa có người kiểm độc lập
- [ ] **B10c · Nối trải nghiệm hỏi bài** (9h)
  - FE · Kiểm B · Chờ phiếu B10b (B), B10i (A), B10j (B), B10k (C)
  - Bàn giao — Ghép khối nhập liệu của B, API phiên và Tutor của C. Cho thử, xin gợi ý, xem cách làm và dừng. Ghi thứ tự sự kiện ở server.
  - Giao diện — Ghép [BE05](#be-de) với [BE08–12](#be-toan), bảo toàn phiên bản đề và mức hỗ trợ.
  - Đạt khi — Bản mobile xử lý được lỗi mạng, thiếu số, nhiều đề. Không lộ đáp án ở bước đang hỏi.

### B11 · Tóm tắt cho phụ huynh — Chờ nhóm B06, B10

- [x] **B11a · Dựng tóm tắt từ sự kiện** (8h)
  - BE · Kiểm C · Chờ phiếu —
  - Bàn giao — Nối task và phiên đúng quyền, lấy các trường cho phép, tách tự báo và xác nhận.
  - Đạt khi — Mọi dòng truy ngược được về sự kiện, không lộ ảnh, chat hoặc suy diễn tính cách.
  - Minh chứng — docs/reports/danh-gia-codex-nguoi-a-vong11.md (Codex CLI rà chỉ đọc, chưa phải người kiểm B) · test web 276/276 · 2026-12-22

### B12 · Ngữ cảnh và hồ sơ khai báo — Chờ nhóm B05, B08, B10

- [x] **B12a · Lọc ngữ cảnh trước khi gọi AI** (8h)
  - BE · Kiểm C · Chờ phiếu —
  - Bàn giao — Chỉ nạp khai báo đúng scope và mục đích cùng dữ liệu phiên tối thiểu.
  - Đạt khi — Test không đưa snapshot, suy diễn hoặc dữ liệu ngoài quyền vào prompt. Sửa hoặc xóa có hiệu lực lượt kế.
  - Minh chứng — docs/reports/danh-gia-codex-nguoi-a-vong11.md (Codex CLI rà chỉ đọc, chưa phải người kiểm B) · test web 276/276 · 2026-12-22

### B13 · Đồng ý, xóa, lưu giữ — Chờ nhóm B05, B06, B08, B10, B12

- [ ] **B13a · Triển khai thu hồi và xóa lan truyền** (14h)
  - BE · Kiểm C · Chờ phiếu —
  - Bàn giao — Chặn ngay theo mục đích, hủy job, dọn DB, object, cache, tóm tắt và dữ liệu phía provider theo khả năng xác nhận.
  - Đạt khi — Có trạng thái xử lý, retry không trùng, không báo xóa xong khi còn lỗi. Ghi audit tối thiểu.

### B17 · Hồ sơ năng lực Toán — Chờ nhóm B01, B02, B05, B10, B12, B13

- [x] **B17b · Lưu bằng chứng theo từng bước** (16h)
  - BE · Kiểm C · Chờ phiếu B17a (C)
  - Bàn giao — Tạo bảng phiên bản bài, cơ hội, lần thử, observation và nguồn snapshot. Kiểm khóa ghép và ghi lặp.
  - Đạt khi — Ca ảnh B tạo hai quan sát hỗ trợ, không tăng mẫu chuẩn. Tách lần đầu, sau gợi ý và bài bị loại.
  - Minh chứng — web/tests/learning.test.ts (ca ảnh B hai quan sát hỗ trợ, N chuẩn 0; K1–K4; bài bị loại; khóa ghép; ghi lặp), web/tests/server-round14.test.ts, web/tests/server-round37.test.ts (R15-01: kết quả tổng hợp giống nhau với mọi thứ tự gửi giữa hai phiên) · web `npm test` 426 đạt, 0 lỗi, 1 bỏ qua (kiểm bundle cần build) · 2026-12-23 · tự kiểm của Người A, chưa có người kiểm độc lập. Mô-đun vẫn ĐỀ XUẤT chờ chuyên gia Toán/đo lường duyệt luật; PROFILE_RULE.enabled=false.
- [ ] **B17d · Dựng hồ sơ từ lịch sử đủ quyền** (12h)
  - BE · Kiểm C · Chờ phiếu B17b (A), B17c (C)
  - Bàn giao — Tính N, C, R, A, chống lặp biến thể, lịch sử và nguồn. Tính lại khi tranh chấp, hết hạn hoặc xóa.
  - Đạt khi — Ví dụ K1–K4 đúng từng ngày. Loại K2 còn N=3, C=2. Không có điểm tổng và không kết luận nếu chưa duyệt.
- [ ] **B17f · Hiển thị tiến bộ cho trẻ và phụ huynh** (12h)
  - FE · Kiểm B · Chờ phiếu B17d (A)
  - Bàn giao — Lọc bước làm, kiến thức, chủ đề. Hiện nguồn, trợ giúp, báo sai, lịch sử và ôn tùy chọn sau cờ.
  - Giao diện trẻ — Theo [BE14](#be-gia-dinh), tách trạng thái chưa có lần thử và chưa đủ bằng chứng kết luận.
  - Giao diện phụ huynh — Theo [PH4](#ph4), thử cả khi tắt quyền, thiếu quan sát và có đủ bằng chứng. Giữ điều kiện mở B17 theo [09](09-decisions-and-open-questions.md).
  - Đạt khi — Hai vai trò xem đúng quyền. Một quan sát không bị đếm ba lần. Không hiện nhãn khi chưa đủ bằng chứng.

### B16 · Demo và thí điểm kín — Chờ nhóm B15

- [x] **B16c · Seed và reset demo** (3h)
  - BE · Kiểm C · Chờ phiếu —
  - Bàn giao — Bàn giao cho B bộ dữ liệu giả có nhãn và lệnh reset ở môi trường demo riêng.
  - Đạt khi — Chạy hai lần có cùng trạng thái. Chặn dùng với môi trường thật.
  - Minh chứng — docs/reports/danh-gia-codex-nguoi-a-vong11.md (Codex CLI rà chỉ đọc, chưa phải người kiểm B) · test web 276/276 · 2026-12-22

### T · Thử nghiệm theo 22, chỉ dùng dữ liệu giả
  - Cập nhật 23/12 — Sau Astra: `web/scripts/seed-demo.ts` chỉ xóa tài khoản bé trùng tên đăng nhập khi nó thuộc gia đình `is_demo = 1`; thuộc gia đình thật thì từ chối ("không phải demo"), có test hồi quy web/tests/server-child-account.test.ts. Minh chứng cũ (276/276, 22/12) chưa phủ lỗi phạm vi này; ghi nhận đúng ở dòng này.
- [x] **T05 · Lập ví dụ sự kiện phiên SB và quy tắc X3** (4h)
  - BE · Kiểm C · Chờ phiếu T04 (C)
  - Bàn giao — Lập bộ sự kiện giả SB, OP, OC và hai kết quả chiếu cho X3. Kiểm cả trường hợp thiếu quyền.
  - Đạt khi — Truy ra A1–A3, thiếu quyền không có bản ghi hồ sơ.
  - Minh chứng — docs/reports/danh-gia-codex-nguoi-a-vong11.md (Codex CLI rà chỉ đọc, chưa phải người kiểm B) · test web 276/276 · 2026-12-22
- [x] **T07 · X3 · Dựng Dấu chân từ sự kiện giả** (6h)
  - FE · Kiểm B · Chờ phiếu T05 (A), T06 (B)
  - Bàn giao — A ghép lịch sử lần đầu và sau hỗ trợ, ghi rõ trường hợp bỏ dở. B nhận dữ kiện tối thiểu để dựng X4.
  - Đạt khi — Hiện đúng hỗ trợ và nguồn, không tự chuyển việc, không lộ chat.
  - Minh chứng — docs/reports/danh-gia-codex-nguoi-a-vong11.md (Codex CLI rà chỉ đọc, chưa phải người kiểm B) · test web 276/276 · 2026-12-22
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
  - Bản mẫu trẻ — Dựng [Nhà và bốn mục điều hướng](#be-nha), sau đó thử các điểm vào Hỏi bài và Việc.
  - Bản mẫu ba mẹ — Dựng [PH1–PH5](#ux-ba-me) bằng dữ liệu giả. Ưu tiên ba cảnh Hôm nay, gồm lần đầu mở, con cần giúp và con tự báo xong. Ghi rõ phần nào đang mô phỏng.
  - Đạt khi — Có sơ đồ màn hình, nút chính và đường thoát. Phân biệt trẻ tự báo với người lớn xác nhận.
- [ ] **B01e · Chuẩn bị kịch bản và phiếu quan sát** (4h)
  - QA · Kiểm A · Chờ phiếu —
  - Bàn giao — Soạn các ca ảnh rõ, thiếu dữ kiện, sai rồi sửa, dừng, xin giúp, giao việc và phản hồi. Tạo cột mức trợ giúp, điểm vướng, kết quả.
  - Quan sát trẻ — Dùng [BE18](#be-kiem) cho hai nhóm tuổi, ghi riêng phần cần người lớn nhắc.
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
  - Nội dung — Đối chiếu [năm hình và câu theo bước](#be-viec) với mẫu được duyệt.
  - Đạt khi — Có mẫu versioned, người duyệt và phương án không AI, không mở sang việc ngoài danh mục.

### B10 · Hỏi bài qua chữ và ảnh — Chờ nhóm B08, B05, B01

- [ ] **B10b · Reader và OCR** (10h)
  - AI · Kiểm C · Chờ phiếu —
  - Bàn giao — B nhận ảnh đã qua kiểm tra, trả danh sách câu và vùng chưa chắc theo B03e. Làm trước bằng mock, ghép B10i tại B10c. Không ghi DB trực tiếp.
  - Đạt khi — Ảnh mờ được hỏi lại. Nhiều câu cho chọn. Không gọi giải trước xác nhận.
- [ ] **B10j · Camera và xác nhận đề** (6h)
  - FE · Kiểm A · Chờ phiếu —
  - Bàn giao — Dùng mock B03g dựng khối nhập chữ/ảnh, cắt, chọn câu, sửa và xác nhận cho A ghép.
  - Giao diện — Dựng [BE05](#be-de) gồm các nhánh mất quyền, sửa đề và ảnh nhiều câu.
  - Đạt khi — Có đường gõ chữ khi từ chối camera. Đổi đề yêu cầu xác nhận lại.

### B11 · Tóm tắt cho phụ huynh — Chờ nhóm B06, B10

- [ ] **B11b · Hiển thị tiến độ phụ huynh** (6h)
  - FE · Kiểm C · Chờ phiếu B11a (A)
  - Bàn giao — Làm bộ lọc ngày, trạng thái chưa có hoạt động, mở lại và phản hồi.
  - Giao diện — Triển khai [PH2](#ph2) từ sự kiện B11a. Đối chiếu số đếm với danh sách đã lọc. Giữ lối xem nguồn ngay cả khi thu gọn lịch sử.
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
  - Bản thử — Xem [BE13](#be-toan) để tách trò chơi khỏi luồng học thật.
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
  - Kiểm khu trẻ — Chạy [BE18](#be-kiem), tập trung ca 05–08 với AI tắt.
  - Kiểm trên điện thoại — Chạy các ca gia đình trong [bảng kiểm](#kiem-ba-me). B11b và B17f tự kiểm các phần mở sau B07.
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

<a id="ux-ba-me"></a>
## Cải thiện trải nghiệm phụ huynh trên điện thoại

**Mục tiêu** — Ba mẹ nhìn 5 giây là biết: con nào, có cần giúp không, bấm đâu. Hiểu bằng hình, số và màu kèm biểu tượng, không bằng đoạn chữ. Chi tiết vẫn tra được sau một chạm.

**Điểm xuất phát** — 390 × 844 px, một trẻ, ba việc giả. Bản cũ: Hôm nay 1.656 px, Tiến bộ 5.505 px, Gia đình 2.113 px. Dùng lại tình huống này để so trước và sau.

PH1–PH5 gắn với phiếu hiện có. Giữ người làm, người kiểm, phụ thuộc, trạng thái phiếu. Giờ ở bảng đầu tài liệu chưa tính lại. Phạm vi sản phẩm theo [09](09-decisions-and-open-questions.md). Đặc tả gốc: `docs/reports/ux-it-chu-dac-ta.md`. Số đo thật: `docs/reports/ux-it-chu-ket-qua-dev-a.md`, `-b.md`, `-c.md`.

### Quy tắc ít chữ (áp dụng cho mọi màn)

| Quy tắc | Mức |
|---|---|
| Tiêu đề | ≤ 6 từ |
| Nút | ≤ 3 từ |
| Mô tả | ≤ 1 dòng, ≤ 10 từ. Không đoạn hướng dẫn quá 12 từ |
| Nút chính | Đúng 1 mỗi trạng thái |
| Chiều cao mặc định | ≤ 1,5 màn hình (≈ 1.266 px ở 844). Chi tiết gấp, mở theo chạm |
| Giải thích dài | Nằm sau `ⓘ` ([InfoSheet](#thanh-phan-chung)), không dưới nút |
| Trạng thái | Biểu tượng + màu + nhãn ≤ 3 từ, không dùng màu đơn lẻ |
| Trạng thái trống | Hình Lạc + 1 nút. Không đoạn văn, không số 0 giả |
| Đề toán, đồng ý, xác nhận xóa | Giữ đủ nghĩa. Ngân sách chữ chỉ áp cho giao diện mặc định |

**Ngân sách chữ và chiều cao (390 × 844, dữ liệu demo, tính cả thanh điều hướng)**

| Màn | Từ tối đa | Cao tối đa | Đã đo |
|---|---:|---:|---|
| PH Hôm nay | 65 | 1.000 px | 41+23 (vòng 20) → 42 từ (+26 tên việc, tên bé) · 876 px ở 390, 916 px ở 360 (vòng 25; vòng 21 đã gọn khoảng cách; bộ đếm mới tính cả chữ aria-hidden nhìn thấy) |
| PH Tiến bộ | 55 | 950 px | [Vòng 37](#ph4) · 52 từ giao diện, 844 px ở 390 × 844 với hồ sơ mẫu. Ba thẻ mở trực tiếp. |
| PH Giao việc | 45 | 900 px | 31 từ (+18 tên việc, tên bé) · 704 px (vòng 25, 390) |
| PH Gia đình | 45 | 900 px | 35 từ (+6 tên bé) · 739 px (vòng 25, 390) |
| PH Giao máy | 32 | 844 px | 23 từ (+3) · 522 px (vòng 25) |

Số đo chuẩn do bộ đếm `web/e2e/_wordcount.py`, cùng seed `npm run seed:demo` 36 việc, số từ giống nhau ở 360 / 390 / 1280. Tên bé trên màn ba mẹ chưa gắn `data-user-text` nên nằm trong số từ giao diện. Bảng đầy đủ: `docs/reports/ux-vong19-dem-chu.md`.

<a id="ph1"></a>
### PH1 · Khung chung và nhận diện — B01c, B05b

| Phần | Quy cách |
|---|---|
| Đầu trang | 1 hàng 56 px: avatar có khiên, biệt danh (chọn con tại tên), Giao máy, menu `⋯` (Đăng xuất) |
| Thanh dưới | 4 mục biểu tượng + chữ: Hôm nay · Tiến bộ · Giao việc · Gia đình |
| Cỡ | Số lớn 34 px, tiêu đề 22–24, nội dung 16, lề 16, bo 16, nút chính cao 52, vùng chạm ≥ 44 |
| Màu | Chính xanh ngọc `#0F766E`. Đỏ chỉ cho lỗi/xóa. Tương phản chữ ≥ 4,5:1 |
| Hình | Lạc ở trạng thái trống, biểu tượng đồ vật cho loại việc. Giảm chuyển động khi hệ thống bật |

Bảng màu trạng thái dùng chung ba mẹ và bé:

| Trạng thái | Biểu tượng | Nền / chữ |
|---|---|---|
| Cần giúp | Bàn tay | `#FFF0D9` / `#92400E` |
| Đang làm | Vòng tiến độ | `#E0EEFF` / `#174985` |
| Tạm nghỉ | Pause | `#F1F0ED` / `#475569` |
| Con báo xong | Đồng hồ | `#EEE8FF` / `#6240A5` |
| Ba mẹ xác nhận | Khiên ✓ | `#DCF5E8` / `#12613F` |
| Chưa bắt đầu | Vòng rỗng | `#F1F5F9` / `#475569` |
| Xóa dữ liệu | Thùng rác | `#FEECEC` / `#A61B1B` |

Mở chi tiết rồi quay lại thì về đúng ngày và bộ lọc đã xem.

<a id="ph2"></a>
### PH2 · Hôm nay — B01c, B11b

Màn `/phu-huynh`. Bỏ thẻ lớn “Lạc kể ba mẹ nghe” và mọi câu giải thích quy tắc.

```text
‹ Hôm nay, 22/12 ›
[ ✋ 1 Cần giúp ][ ◷ 1 Con báo ][ 🛡 1 Xác nhận ]
              Còn lại 2
┌ ✋ Ôn bảng nhân    ● ● ○  2/3 ┐
│         [ Giúp con ]          │
└───────────────────────────────┘
Việc hôm nay                    5
 🎒 Chuẩn bị cặp            ○  ›
 📘 Ôn bảng nhân            ✋  ›
 📗 Học tiếng Anh           ◷  ›
              +2
🐲 Hoạt động gần đây            ›
```

| Phần | Quy cách | Chạm |
|---|---|---|
| 3 ô số | Cao ≥ 80 px (đo 80), số lớn, hình + nhãn ≤ 2 từ | Lọc danh sách. Số khớp danh sách |
| “Còn lại N” | Việc không thuộc ba nhóm. `1+1+1+2 = 5` | Lọc phần còn lại |
| Thẻ ưu tiên | Cao ≤ 152 px, 1 nút: “Giúp con” hoặc “Xem việc” | Mở đúng việc |
| Danh sách | 3 hàng + “+N”, chỉ biểu tượng trạng thái + StepDots | Mở việc |
| Ngày khác | Nhóm riêng, ghi ngày. Không cộng vào số hôm nay | Mở việc |
| Hoạt động | Lạc 40 px + 1 dòng gần nhất | Mở tờ nhật ký có nguồn |
| Luyện tập | Số từ máy chủ. Thiếu nguồn thì ẩn | Mở nhóm |

- Mỗi việc đếm đúng một nhóm theo ngày dự kiến và trạng thái hiện tại. Nháp, hủy, luyện tập không tính vào “xác nhận”. Việc mở lại rời nhóm xác nhận.
- Con tự báo (đồng hồ tím) khác ba mẹ xác nhận (khiên xanh) ở hình, màu, nhãn.
- **Trống** — Lạc + “Giao việc”. **Đang tải** — khung chờ, không hiện 0. **Lỗi** — “Thử lại”.
- Không suy diễn cảm xúc, năng lực, không hiện hội thoại hay ảnh đề.

**Nghiệm thu** — ≤ 65 từ, ≤ 1.000 px. Ba ô số và nút ưu tiên nằm trong 480 px đầu. Tổng ba nhóm + còn lại = tổng việc ngày. Chạm ô lọc ra đúng số việc.

<a id="ph3"></a>
### PH3 · Giao việc và phản hồi — B07a, B07b

Đã làm lại giao diện (vòng 21): nút chính `Giao việc`, tên bé đầy đủ ở vùng nhận diện cạnh tiêu đề (không cắt). Mục dưới giữ làm chỉ tiêu.

```text
‹ Giao việc                  ⋯
[avatar] Bé Mít ▾
[ 🎒✓ Chuẩn bị cặp ][ 📚 Học bài ]
Gần đây  [Ôn Toán] [Soạn cặp] →
Tên việc  [ Chuẩn bị cặp cho ngày mai ]
[ Hôm nay ✓ ] [ Mai ] [ 📅 ]
☑ 5 bước                     Sửa ›
👁 Xem trước                     ›
[          Giao việc          ]
            Lưu nháp
```

| Phần | Quy cách |
|---|---|
| Mẫu | 2 thẻ hình cao 112 px. Chọn là điền sẵn 5 bước |
| Gần đây | Hàng cuộn ngang, ≤ 5 mẫu của đúng trẻ. Chép tiêu đề + bước, bỏ lịch sử |
| Ngày | 3 nút; chỉ hiện chọn ngày khi bấm 📅 |
| Bước, xem trước | Mở bằng bảng trượt, lấy từ dữ liệu form |
| Nút | 1 chính “Giao việc”, 1 phụ “Lưu nháp”. Khóa khi đang gửi. Lỗi giữ nội dung. Chỉ báo đã giao khi máy chủ nhận |

**Chi tiết việc** `/phu-huynh/viec/[id]` — Trạng thái (chip), người báo, giờ, bước cần giúp ở trên; lịch sử gấp bên dưới. Con tự báo thì có 2 nút: “Xác nhận”, “Xem lại”. Lời động viên mẫu là chip chạm để điền, rồi “Gửi”. Gửi lời nhắn, xem hướng dẫn, kết thúc phiên không tự xác nhận việc.

**Nghiệm thu** — ≤ 45 từ, ≤ 900 px. Giao mẫu có sẵn trong ≤ 2 chạm. Nút giao nằm trên thanh dưới ở 390 × 844. Bàn phím mở không che ô nhập.

<a id="ph4"></a>
### PH4 · Tiến bộ — B01c, B17f khi được duyệt

**Vòng 37.** Màn đầu trả lời ba câu hỏi “Con đã thử bao nhiêu bài?”, “Con có quay lại làm cùng bước không?” và “Ba mẹ đã xác nhận bao nhiêu việc?”. Chạm từng thẻ để xem chi tiết. Đánh giá năng lực vẫn chịu điều kiện B17.

```text
Hành trình của An                      ⓘ
[ 7 ngày ]                  [ 28 ngày ]
Lạc kể · Nhận xét có nguồn   [Xem nguồn]
Học tập    ›                  7 bài Toán
Nỗ lực     ›               2 lượt làm lại
Sinh hoạt  ›          13 việc đã xác nhận
[ Hỏi chuyện con ]       [ Xem lịch sử ]
```

| Phần | Quy cách |
|---|---|
| Học tập | Một chạm mở biểu đồ 7/28 ngày. Vùng vẽ 146 px, cột chạm ≥44 px, cuộn ngang trong khung nếu cần. Xanh đặc cho tự làm, tím sọc cho có gợi ý, xám chấm khi chưa rõ. Có bảng thay thế. Bản đồ nhóm theo bước thực tế, cho mở thêm sau hai nhóm đầu và kiểm từng nguồn |
| Nỗ lực | Xem kết quả sau hỗ trợ và dòng thời gian cùng bài, cùng bước trong khoảng đã chọn. Nếu thiếu mã bài, dùng dấu gạch thay số lượt làm lại, xem giải thích trong chi tiết. Không quy số lần thử thành điểm chăm chỉ |
| Sinh hoạt | Phân biệt giao, con báo xong, ba mẹ xác nhận và xin giúp. Mở thêm theo từng ngày. Nếu chỉ có sinh hoạt, hiển thị ngay số liệu việc, không để thông báo thiếu bài Toán lấn át |
| Hỏi chuyện con | Một câu gợi chuyện phù hợp với thẻ Lạc kể. Không tự gửi, không ghi âm, không ghi câu trả lời |
| Chạm cột | Mở lượt của ngày, kèm “Báo sai” |
| Ô phép tính | Cao ≥ 72 px (đo 95), ký hiệu 32 px, chỉ phép có lượt. Lưới tự chia theo số ô hiện: 2 ô phủ đều, 3 ô ba cột. Chạm để lọc |
| Lịch sử | Một nút, gập theo phép tính. Không dựng thẻ bước lặp ở màn chính |
| Giải thích | Nằm sau `ⓘ` |

| Trạng thái | Hiển thị |
|---|---|
| Tắt lưu | Lạc + ổ khóa, “Đang tắt lưu”, nút tới quyền. Không tự bật |
| Chưa có dữ liệu | Khi cả Toán và việc đều trống, hiện hạt mầm, giải thích và lối Giao việc. Không dựng cột 0 |
| Ít dữ liệu | Cột thật, không kết luận xu hướng |
| Lỗi mạng | Biểu tượng đám mây + “Thử lại” |
| Thu hồi quyền, đổi trẻ | Bỏ ngay số liệu cũ, bỏ phản hồi muộn |

Tổng cột và số bước dùng cùng khoảng ngày và phép tính. Thẻ Nỗ lực theo 7/28 ngày. Riêng trong Xem lịch sử, bài làm lại và lịch sử cũ có nhãn phạm vi 28 ngày. Lượt hỏi bài chỉ có hôm nay. Không cộng `counts.n` với `counts.r`.

**Nghiệm thu** — Tổng quan ≤55 từ, ≤950 px ở 390 px. Kiểm ba thẻ và Xem lịch sử nằm trên thanh dưới. Mở mỗi thẻ bằng một chạm, giữ khoảng ngày, đưa tiêu điểm vào tên mục, quay về đúng thẻ. Mở Học tập kiểm biểu đồ và lọc. Không xếp hạng, so sánh trẻ. [Ảnh tổng quan 360 px](reports/hanh-trinh-37/sm.png) · [Ảnh 390 px](reports/hanh-trinh-37/new.png) · [Chỉ sinh hoạt](reports/hanh-trinh-37/living2.png).

<a id="ph5"></a>
### PH5 · Gia đình, tài khoản và giao máy — B05b, B05c

**Hai tài khoản, hai thiết bị** ([ADR-009](adr/ADR-003-005-kien-truc.md)). Ba mẹ và bé đăng nhập riêng: bé có tên đăng nhập và PIN 4–6 số do ba mẹ tạo, vào ở `/vao` với phiên riêng. Dùng chung một máy chỉ là dự phòng. Quyền vẫn do máy chủ suy ra.

**Gia đình** `/phu-huynh/ho-so`

```text
[🐲] Bé Mít · 9 tuổi        ▾
     + Thêm bé
Thiết bị
 📱 Giao máy                 ›
 🔑 Tài khoản con            ›
Quyền riêng tư
 💬 Hướng dẫn      ⓘ   [●]
 📷 Đọc ảnh        ⓘ   [●]
 🌱 Lưu tiến bộ    ⓘ   [●]
 🗂 Dữ liệu                  ›
 ↪ Đăng xuất                 ›
```

- Mỗi hàng cao 60–64 px (đo 60–62). Công tắc 52 × 32 px, có nhãn trạng thái đọc được. Mặc định tắt khi chưa đồng ý.
- Nghĩa đồng ý và hệ quả khi tắt nằm sau `ⓘ`, không dưới công tắc. Tắt quyền xong, dữ liệu tương ứng biến khỏi giao diện ngay.
- Xóa dữ liệu ở màn riêng `/phu-huynh/ho-so/du-lieu`. Nút đỏ chỉ có trong khung xác nhận nêu đúng tên bé và phạm vi. Xóa toàn bộ phải gõ biệt danh. Không xóa bằng một chạm.

**Giao máy** `/phu-huynh/giao-may`

```text
‹ Giao máy        [🐲 Bé Mít]
┌ 👨‍👧 📱  Dùng chung          ○ ┐
└ 📱 📱  Máy riêng           ○ ┘
[          Tiếp tục          ]
           Thêm bé
```

| Phần | Quy cách |
|---|---|
| Hai thẻ | Hình thiết bị 64 px, chọn bằng radio, không tự đổi vai |
| Nút | “Tiếp tục” khóa tới khi chọn, rồi thành “Giao máy” hoặc “Tài khoản” |
| Dùng chung | Quyền dạng nhãn, 4 mức thời gian, 1 nút. Không bắt tạo tài khoản bé |
| Máy riêng | Địa chỉ `/vao` (sau `ⓘ`), chip trạng thái, 4 thao tác biểu tượng: Đặt lại PIN, Khóa/Mở khóa, Đăng xuất máy, Xóa. Mỗi thao tác xác nhận có tên bé. PIN hiện một lần |

Đổi vai chỉ sau khi máy chủ xác nhận. Lỗi giữ vai hợp lệ. Quay lại trình duyệt, tải lại, mở thẳng đường dẫn đều phải xác thực lại.

**Nghiệm thu** — Gia đình ≤ 45 từ, ≤ 900 px, ba quyền thấy ngay màn đầu. Giao máy ≤ 32 từ, ≤ 844 px, hai thẻ + nút trước khi cuộn, đổi lựa chọn được trước khi xác nhận.

<a id="ph06-ph20"></a>
### PH06–PH20 · Hành trình phụ huynh mới (5 phút đầu) — bổ sung sau review 23/12

Nguồn: review hành trình phụ huynh hoàn toàn mới (người mẹ có con 9 tuổi, mở lần đầu). Giữ nguyên bảng màu, thanh điều hướng 4 mục, bố cục Giao việc, hình minh họa thiết bị, thẻ trạng thái màu, công tắc quyền, xác thực lại PIN, phân biệt báo/xác nhận. Chi tiết, số đo và phần chưa làm: `docs/reports/hanh-trinh-phu-huynh-moi.md`. Kiểm tự động: `web/e2e/phu_huynh_moi.e2e.py` và `web/tests/onboarding.test.ts`. Chưa có phụ huynh thật thử; đây là kiểm hành vi, không chứng minh dễ dùng.

| Mã | Việc | Trạng thái |
|---|---|---|
| PH06 | “Tạo tài khoản cho gia đình” mở form tạo mới (`?mode=register`); “Ba mẹ đăng nhập” mở đăng nhập | Đã làm, có e2e |
| PH07 | Tải lại giữa thiết lập không mất bước; không tạo hồ sơ trùng | Đã làm, có e2e + test đơn vị. Vòng 26: chỉ sang bước thiết bị khi cờ “đã trả lời quyền” (đặt SAU khi máy chủ ghi đủ) có trên máy này; lưu một phần dở hoặc storage mất/bị chặn thì về bước quyền với trạng thái máy chủ. Tạo hồ sơ thử lại sau mất mạng không tạo bản trùng. Vòng 27: chống trùng thật ở máy chủ bằng `Idempotency-Key` (cột `children.create_key`, migration 910); cờ “đã trả lời quyền” bị xóa khi sửa lại quyền. Vòng 29: khóa tạo hồ sơ giữ qua tải lại (sessionStorage), nhập lại cùng thông tin sau reload vẫn đúng 1 hồ sơ. Vòng 30: khi mất khóa chống trùng thì đối chiếu hồ sơ máy chủ và hỏi “Dùng hồ sơ [tên] đã có?” trước khi tạo lại Vòng 31: GET đối chiếu lỗi thì dừng, không tạo (“Chưa kiểm tra được hồ sơ đã có. Thử lại.”); dùng lại đồng bộ store không cần tải lại; ẩn nút “Tạo hồ sơ” khi hỏi dùng lại; sửa biệt danh tại chỗ (chỉ biệt danh) |
| PH08 | Bước thiết bị một câu, hai thẻ, “Thiết lập sau” | Đã làm, có e2e |
| PH09 | Luồng thiết lập riêng: ẩn thanh điều hướng/menu, quay lại, 4 chấm, lối thoát | Đã làm, có e2e |
| PH10 | Bước quyền ba thẻ tách riêng, mặc định tắt, tóm tắt “có thể”, lỗi lưu một phần nói rõ quyền nào đã lưu | Đã làm, có e2e. Vòng 26 (P0): “Lưu lựa chọn” và “Để tất cả tắt” ghi cả bật lẫn TẮT (thu hồi qua `PATCH /api/consent`), có test máy chủ + e2e; thêm Quay lại, focus về tiêu đề bước mới; không khẳng định “Chưa lưu quyền nào” khi không hỏi lại được máy chủ. Vòng 27: không tin trạng thái cục bộ cũ, không chắc thì PATCH tường minh cả ba; tóm tắt quyền theo bảng tổ hợp (thiếu Hướng dẫn thì bé không hỏi bài được; ảnh chỉ khi Reader sẵn sàng, chưa thì “sắp có”); tuổi không chọn sẵn; Quay lại xem hồ sơ vừa tạo. Vòng 29: `savePerms` khóa đồng bộ (vòng 32 đổi thành KHÓA nút và công tắc khi đang lưu, nhãn “Đang lưu…”, không xếp hàng; chưa sửa tuổi vì máy chủ chỉ nhận nhóm tuổi); Reader chưa sẵn sàng thì ảnh không “dùng được sau khi bật Hướng dẫn”, thẻ ảnh không nói “bé gõ chữ” khi Hướng dẫn tắt; test 16 tổ hợp. Vòng 30: công tắc hiển thị đúng lựa chọn muốn khi lưu lỗi (thử lại không cấp lại quyền đã thu hồi); `setConsent` nhận `childId` tường minh Vòng 31: PATCH lỗi/mất phản hồi nhưng máy chủ đã khớp thì coi là đã lưu (không lỗi giả); khóa Quay lại/Thoát khi đang ghi |
| PH11 | Màn giao việc xong theo ngữ cảnh thiết bị; nhãn ngày “Khi nào [tên] thực hiện?” | Đã làm, có e2e. Vòng 26: chọn máy riêng mà chưa có tài khoản thì nhắc “Tạo tài khoản cho [tên]”, chỉ hướng dẫn đăng nhập khi tài khoản tồn tại |
| PH12 | Bước đầu chưa xong gọi là “Bước tiếp theo”, bỏ biểu tượng “cần giúp” không có sự kiện nguồn | Đã làm, có e2e |
| PH13 | Trang chào cho thiết bị mới (3 giá trị, 3 nút) | Đã làm, có e2e |
| PH14 | Hôm nay trống: ba lựa chọn + “Tôi muốn khám phá sau” | Đã làm, có e2e |
| PH15 | Xem trước trải nghiệm của con (5 cảnh, khoảng 25 giây, dữ liệu giả, không ghi) | Đã làm, có e2e |
| PH16 | Nhãn mới (Cần ba mẹ, Chờ xác nhận, Đã xác nhận, Chưa xong), “0/5 bước”, “Ba mẹ giao lúc”, “Chưa có lượt luyện tập”, “Nhờ [tên] làm lại” | Đã làm, e2e cũ đã cập nhật selector |
| PH17 | Màn “Giúp con”: hộp cần giúp, bước tiếp theo, gợi ý hỏi, gửi chỉ sau khi chọn và bấm gửi | Đã làm, có e2e. Vòng 26: một vùng gửi duy nhất, phản hồi “Đã gửi lời nhắn cho [tên]”, bỏ dấu cách thừa “An  đang” |
| PH18 | “Hủy việc” xuống “Quản lý việc” ở cuối trang; “Xác nhận đã xong”; “Nhờ [tên] xem lại một bước” | Đã làm, có e2e. Lời động viên mẫu giữ khối riêng |
| PH19 | Tiến bộ khi chưa bật lưu: nêu sẽ xem được gì, hình ví dụ ghi “dữ liệu mẫu”, “Xem và quản lý quyền”, “Để sau” | Đã làm, có e2e |
| PH20 | Địa chỉ đầy đủ dễ sao chép + 3 bước thay cho “/vao” trần | Xong một phần: giao diện và mô phỏng trình duyệt có e2e; chưa thử bằng hai thiết bị thật. Vòng 26: cảnh báo khi địa chỉ là localhost/127.0.0.1 (“mở bằng địa chỉ mạng của máy này”); một nút chính, nhãn “Thời gian dùng mỗi lần”. Vòng 27: lỗi tải tài khoản khác “chưa có tài khoản” (thông báo + thử lại), localhost không còn nút sao chép mà hướng dẫn mở bằng địa chỉ mạng. Chưa thử bằng hai thiết bị thật. Vòng 29: localhost ẩn ô địa chỉ và ba bước đăng nhập (chỉ cảnh báo + cách mở địa chỉ mạng); lựa chọn “dùng chung” mới nhất không bị tài khoản bé ép thành “máy riêng”; máy riêng chưa có tài khoản: “Tạo tài khoản” là CTA chính duy nhất; chữ 200% kiểm nút thấy đủ, không bị che, bấm được; Giúp con sau gửi đo 59 từ, 1.073 px Vòng 30: `isLocalHost` nhận cả `*.localhost`, `127.x`, `::1`, `0.0.0.0` (test đơn vị); e2e dùng tên máy giả không phải localhost. Chưa thử hai máy thật; http ở địa chỉ mạng cần HTTPS vì cookie `Secure` Vòng 31: công tắc `LAC_INSECURE_COOKIES=1` chỉ cho thử mạng nhà (mặc định vẫn Secure; cảnh báo khởi động; `/api/health` báo cờ; `DeviceWay` nhắc HTTPS khi http không phải localhost), cách chạy ở `docs/reports/hanh-trinh-phu-huynh-moi.md`. Vẫn chưa thử hai máy thật |

Phạm vi không làm: PH21–PH26 (Lạc kể ba mẹ nghe, gợi ý đồng hành, bản tin tuần, hộp thư động viên, ghép QR, mẫu yêu thích). Các mã đó chỉ là đề xuất, chưa đổi phiếu chính thức.

<a id="kiem-ba-me"></a>
### Bảng kiểm trước khi bàn giao

Chạy 360 × 780, 390 × 844, 1280 × 800 với dữ liệu giả. Ghi kích thước, thao tác, kết quả, tên bài kiểm vào minh chứng phiếu.

| Chỉ tiêu | Cần thấy | Cách đo |
|---|---|---|
| Ngân sách chữ | Từ hiển thị ≤ bảng trên. Nút ≤ 3 từ, tiêu đề ≤ 6 từ, mô tả ≤ 10 từ | Chỉ dùng bộ đếm chuẩn (bên dưới): `ux_it_chu_a`, `ux_it_chu_giao_viec`, `progress_ux`, `_wordcount.py` |
| Chiều cao | ≤ 1,5 màn hình và ≤ mức ở bảng | `scrollHeight` vùng cuộn thật |
| Một CTA | Đúng 1 nút chính mỗi trạng thái | `ux_it_chu_a`, `parent_ux` |
| Trống bằng hình | Lạc/biểu tượng + 1 nút, không đoạn văn, không số 0 giả | `parent_ux`, `progress_ux` |
| Số đếm | Ba ô + còn lại = tổng việc. Chạm ô ra đúng danh sách. Tổng cột = số bản ghi | `parent_ux`, `progress_ux`, `overview-counts.test.ts` |
| Vị trí CTA | Ba ô số và nút ưu tiên trong 480 px đầu. Nút giao trước thanh dưới | `ux_it_chu_a`, `parent_ux` |
| Tự báo ≠ xác nhận | Hai trạng thái khác hình, màu, nhãn, kể cả bỏ màu | `parent_ux`, `ux_it_chu_a` |
| Lời nhắn → xác nhận → mở lại → tải lại | Lời nhắn không tăng số xác nhận. Số khớp máy chủ, nhật ký giữ nguồn | `parent_ux` |
| Đổi trẻ, ngày, thu hồi quyền khi mạng chậm | Không chớp số cũ. Lỗi có “Thử lại” | `parent_ux`, `progress_ux` |
| Dùng chung và máy riêng | Hai lựa chọn trước khi cuộn. Trở lại vùng ba mẹ phải xác thực | `parent_ux`, `child-account` |
| Tên dài, chữ 200%, bàn phím | Không tràn ngang, không mất nút, thanh dưới không che | `ux_it_chu_a`, `a11y_keyboard` |

Chỉ tiêu chưa đo phải ghi rõ “chưa đo” trong minh chứng.

**Cách đếm chữ chuẩn (một hàm cho cả hai phía: `web/e2e/_wordcount.py`).** Đếm theo văn bản người dùng nhìn thấy, gồm thanh điều hướng.
- Bỏ: `display:none`, `visibility:hidden`, `hidden`, `opacity:0`, nội dung `<details>` đang gấp, `.sr-only`, phần tử bị cắt ≤ 1 px, `<svg>`, thông báo định tuyến. `aria-label`, `title`, `placeholder` không tính. `<option>` chỉ tính mục đang chọn.
- Tách theo khoảng trắng. Mọi ranh giới phần tử không phải inline (khối, flex/grid, nút) là chỗ ngắt, nên hai ô cạnh nhau không dính chữ. Một từ phải có chữ cái hoặc chữ số. Số trong ô đếm là một từ.
- Trả `ui_words` (chữ giao diện), `user_content_words` (biệt danh, tên việc, đề bài, bàn phím số) và `total`. Ngân sách so với `ui_words`. Báo cả hai số. `aria-hidden` KHÔNG bị loại (chữ nhìn thấy vẫn đếm, ví dụ bộ đếm 12/300).
- Chiều cao là chiều cao NỘI DUNG THẬT (`HEIGHT_JS` trong `_wordcount.py`): đáy lớn nhất của các phần tử lá nhìn thấy, không tính thanh dưới/phần tử cố định, cộng đệm đáy của khung nội dung. Không dùng `scrollHeight` thô vì ở khung cao (768 × 1024) nó chỉ trả đúng chiều cao khung. Mốc đo mặc định 360 × 780, 390 × 844, 1280 × 800; thêm 768 × 1024 bằng `LAC_WC_768=1` (số đo vẫn là nội dung thật).
- Đo đủ 10 màn tại 360, 390, 1280 với cùng seed demo 36 việc: `python e2e/_wordcount.py`. Không dùng `textContent` của bản sao DOM.

**Quan sát B01e** — Cho ba mẹ xem Hôm nay 5 giây, hỏi “Con nào cần giúp, việc gì?”. Đo giao một mẫu quen thuộc (mục tiêu < 10 giây) và gửi lời động viên trong 2 chạm. Ghi số người, số tự làm được, thời gian, chỗ cần nhắc. Chưa thử thì ghi “chưa đo”.

**Để xem xét sau** — Bản tin tuần, AI tự đề xuất bước, giao việc lặp, hỏi đáp tự do về hoạt động của trẻ. Cần chốt riêng, không chặn việc sửa giao diện.

<a id="thanh-phan-chung"></a>
## Thành phần dùng chung

Bộ thành phần hình, dùng cho cả hai vai. Dùng lại trước khi viết thành phần mới.

| Thành phần | Dùng để | Đường dẫn |
|---|---|---|
| StatusChip | Trạng thái 1 biểu tượng + ≤ 3 từ | `web/components/visual/StatusChip.tsx` |
| BigNumberTile | Ô số lớn, chạm để lọc | `web/components/visual/BigNumberTile.tsx` |
| IconToggle | Công tắc + nút ⓘ | `web/components/visual/IconToggle.tsx` |
| InfoSheet | Tờ trượt chứa giải thích, đóng bằng Escape, trả tiêu điểm | `web/components/visual/InfoSheet.tsx` |
| StepDots | 3–7 chấm tiến độ | `web/components/visual/StepDots.tsx` |
| ProgressBar | Thanh tiến độ thật | `web/components/visual/ProgressBar.tsx` |
| MascotSpeech | Lạc + 1 câu ≤ 8 từ | `web/components/visual/MascotSpeech.tsx` |
| IllustratedAction | Nút một hình lớn + một nhãn | `web/components/visual/IllustratedAction.tsx` |
| TaskVisualRow | Hàng việc: hình, tên, trạng thái, tiến độ | `web/components/visual/TaskVisualRow.tsx` |
| ListGroup | Nhóm gấp, mở thêm 5 hàng | `web/components/visual/ListGroup.tsx` |
| EmptyState | Trạng thái trống: hình + 1 nút | `web/components/visual/EmptyState.tsx` |
| ActivityChart | Cột chồng 7/30 ngày, có bảng thay thế | `web/components/visual/ActivityChart.tsx` |
| GrowthPath | Đường mầm cây 7 ngày của bé | `web/components/visual/GrowthPath.tsx` |
| OpTiles | Ô phép tính Cộng/Trừ/Nhân | `web/components/visual/OpTiles.tsx` |
| Hình minh họa | SVG đồ vật, thiết bị, Lạc | `web/public/illustrations/` |

Màu và cỡ chung ở `web/components/visual/visual.module.css`. Lạc ở `web/components/Lac.tsx`, biểu tượng ở `web/components/Icon.tsx`.

<a id="ux-be"></a>
## Giao diện của bé 8–12 tuổi · Hướng dẫn triển khai từng màn

**Bắt đầu từ điện thoại 360 × 780 px.** Bé nhìn là biết: chụp bài hỏi Lạc, mở việc ba mẹ giao, việc nào đã báo và việc nào ba mẹ đã xác nhận. Một màn, một câu hỏi, một nút chính. Hiểu bằng hình đồ vật, chấm tiến độ, biểu tượng. Chữ chỉ là nhãn.

### Thứ tự code và phạm vi bàn giao

BE01–BE18 là các bước trong tài liệu này, không phải mã chạy harness. Giữ người kiểm, trạng thái và phụ thuộc của phiếu gốc. Không tính phần thiết kế lại là đã xong theo dấu tích cũ. Ước lượng lại công sau bản mẫu B01c.

| Lượt | Phần | Phiếu | Kết quả chạy thử |
|---|---|---|---|
| 1 | [BE01–04 · Khung và Nhà](#be-nha) | B01c, B05b | Mở Nhà, chuyển bốn mục, mở Hỏi bài ở hai nhóm tuổi |
| 2 | [BE05 · Hỏi bài](#be-de) | B10j, B10b, B10c | Gõ, chụp hoặc chọn ảnh, sửa đề, xác nhận |
| 3 | [BE06–07 · Việc và cặp](#be-viec) | B07a, B07b, B09a/b | Làm việc, xin giúp, báo xong |
| 4 | [BE08–13 · Học từng bước](#be-toan) | B10c, B10d, T02–T06 | Đúng, sai, gợi ý, kết thúc. X1/X2 ở bản thử riêng |
| 5 | [BE14–17 · Của tớ và gia đình](#be-gia-dinh) | B07a, B11b, B17f, T07, T14 | Xem điều đã làm, đọc lời nhắn, đối chiếu hai vai |
| 6 | [BE18 · Kiểm tra](#be-kiem) | B01e, B07b, B15 | Chạy ca kiểm, lưu kết quả |

**Ranh giới.** Dữ liệu giả ở B01. Khi tích hợp giữ hợp đồng API, quyền, máy trạng thái. Hồ sơ Toán 0.3 còn là đề xuất ([09](09-decisions-and-open-questions.md)). X1–X4 ([22](22-hanh-trinh-kham-pha.md)) có nhãn mô phỏng, tách khỏi dữ liệu thật. Giữ lối giúp đỡ và thoát theo [03](03-user-experience.md), [06](06-safety-and-privacy.md), [14](14-companion-design.md).

**Ngân sách chữ và chiều cao (390 × 844, dữ liệu demo 36 việc, tính cả thanh dưới)**

| Màn | Từ tối đa | Cao tối đa | Đã đo |
|---|---:|---:|---|
| Bé Nhà | 40 | 844 px | 27 từ (+9 nội dung người dùng; Reader tắt, không còn Chụp bài/Chọn ảnh) · 706 px (vòng 25) |
| Bé Hỏi bài | 24 | 844 px | 17 từ (bước chọn cách hỏi, Reader tắt) · 522 px (vòng 25). Các bước sau 13–43 từ (`ux_it_chu_hoi_bai`) |
| Bé Việc | 50 | 1.050 px | 41 từ (+17 nội dung người dùng; gồm nhãn "Tất cả các ngày" ×2) · 772 px (vòng 25) |
| Bé Của tớ | 32 | 844 px | 30 từ (bỏ số ngày khỏi nhãn mầm, tiêu đề "Những ngày tớ học" chỉ cho trình đọc màn hình; đếm cả chữ aria-hidden) · 543 px (vòng 25) |
| Bé Soạn cặp | 35 | 844 px | 20 từ (29 khi tập thử) · 591 px (vòng 25) |

Tên việc, biệt danh (`data-user-text`), đề bài và bàn phím số là nội dung người dùng, đếm riêng (`user_content_words`). Cách đếm chuẩn xem bảng kiểm ba mẹ.

<a id="be-nha"></a>
### BE01–04 · Khung chung, trang Nhà và Lạc

**BE01 · Bộ kiểu riêng cho bé.** `web/app/(child)/layout.tsx`, `web/components/ChildShell.tsx`, `web/app/globals.css`. Đặt biến dưới phần tử bao khu bé. Không đổi lớp dùng chung (`.btn`, `.card`, `.rail`) làm trang ba mẹ đổi theo.

| Thành phần | Quy cách |
|---|---|
| Khung | 1 cột, lề 16, cách khối 16–20 |
| Màn rộng | Từ 768 px: vùng đọc ≤ 680 px, căn giữa |
| Chữ | Tiêu đề 24–28, nội dung 18, nhãn phụ 16, nhãn dưới 14. Hỗ trợ dấu tiếng Việt, xuống dòng khi phóng to |
| Nút | Chính cao 60–64, bo 20–24, có động từ. Vùng chạm ≥ 48, cách ≥ 8. Đang lưu: giữ chiều cao, chặn gửi lặp |
| Biểu tượng | 36–48 px |
| Màu | Nền kem `#FFFBF3`, chữ `#253653`, nút chính `#1D4E89`. Nhấn cam `#FF8748` cho Lạc. Mọi trạng thái có biểu tượng + nhãn |
| Tiếp cận | Viền focus rõ, Tab theo thứ tự nhìn, chừa đáy bằng thanh dưới + vùng an toàn |

**BE02 · Thanh dưới và Nhà** (`web/app/(child)/page.tsx`).

1. Thanh dưới 4 mục biểu tượng + chữ: Nhà `/` · Hỏi bài `/hoi-bai` · Việc `/viec-hom-nay` · Của tớ `/tien-bo`. Mục đang chọn tô nền, `aria-current="page"`.
2. “Trả máy” (biểu tượng khóa) ở đầu Nhà. Dùng lại thao tác chuyển phiên. Lỗi thì giữ vai hiện tại. Khu ba mẹ yêu cầu xác thực lại.
3. Nhà theo sơ đồ:

```text
Chào Mít!               🔒 Trả máy   (một dòng, tên dài cắt “…”)
     [ Lạc vẫy tay 120 px ]
┌ 🎒 Chuẩn bị cặp   [Làm tiếp] ┐   ← CTA chính khi có việc hôm nay
│   ● ● ● ○ ○                   │
└───────────────────────────────┘
Việc hôm nay                 3 ›
[📷 Chụp bài][🖼 Chọn ảnh][✎ Gõ đề]   ← công cụ phụ, nền nhẹ, hình 52 px
[ 🧮 Đề mẫu ]    [ 🎒 Soạn cặp ]
ⓘ Lạc là AI        ✋ Tìm người lớn
 Nhà   Hỏi bài   Việc   Của tớ
```

| Phần | Quy cách |
|---|---|
| Lạc | Tư thế `welcome` 128–144 px, không thẻ nền bao. Thoại ≤ 1 câu, bỏ khi không có gì để nói |
| CTA chính | MỘT nút nổi bật theo trạng thái: có việc hôm nay thì thẻ việc (“Làm tiếp” nếu đang làm, “Bắt đầu” nếu chưa); không có thì “Chụp bài” (nền đặc, cao 72). Mọi công cụ khác dùng nền nhẹ, hình 52 px |
| Thẻ việc | Cao 96–112, hình đồ vật 56, StepDots, 1 nút. Chạm chỉ mở việc, không tự bắt đầu |
| Hai ô cuối | “Đề mẫu” (hoặc “Ôn Toán” khi cờ ôn bật), “Soạn cặp”. Không tạo việc khi chạm |
| Chân trang | “Lạc là AI” → `/gioi-thieu`, “Tìm người lớn” → `/gioi-thieu#can-giup` (chỉ chỉ dẫn tìm người lớn ở gần, KHÔNG gửi yêu cầu; yêu cầu thật là nút “Báo ba mẹ” trong từng việc). Nhãn đọc = nhãn nhìn thấy. Giữ cả khi tắt hồ sơ tiến bộ |

4. Chọn việc cho thẻ ưu tiên: **việc hôm nay trước**, rồi mới xét trạng thái.

| Thứ tự | Việc |
|---|---|
| 1 | Đang làm hôm nay |
| 2 | Tạm nghỉ hôm nay |
| 3 | Đã giao hôm nay |
| 4 | Việc cũ còn mở, ghi ngày thật |
| 5 | Không có việc: trạng thái trống, “Chụp bài” thành nút chính |

Việc tự báo chuyển sang nhóm chờ ba mẹ. Không đưa việc tương lai lên thẻ. Số “Việc hôm nay” chỉ đếm việc mở đúng hôm nay.

5. Tắt ảnh: ẩn Chụp/Chọn ảnh, “Gõ đề” thành nút chính. Tắt hướng dẫn: ưu tiên việc được giao. Không nhập đề qua URL hay nhật ký. Giữ lối `?anh=chup`, `?anh=chon`.
6. Lỗi tải việc: “Chưa xem được việc · Thử lại”.

**BE03 · Lạc đúng lúc.** `web/components/Lac.tsx`, `web/public/lac`. Nhà dùng `welcome` 128–144 px. Trong danh sách ≤ 64 px. Trong bài `hint` 64–80 px cạnh dữ kiện. `success` chỉ khi có kết quả tương ứng. Khi chờ: hình tĩnh + “Lạc đang đọc…”. Thiếu ảnh thì chữ và nút vẫn chạy. Chuyển cảnh 150–250 ms, tắt khi giảm chuyển động.

**BE04 · Thoại ngắn theo tuổi.** Mỗi lượt ≤ 8 từ, một ý. 8–9 tuổi: ưu tiên chạm. 10–12 tuổi: thêm “Vì sao?” sau chạm. Thiếu tuổi thì dùng câu ngắn. Không lặp câu ở tiêu đề, lời Lạc và ghi chú. Không có câu chỉ dẫn lặp tên nút. Ví dụ: “Cam nhiều lên hay ít đi?”. Thông tin ai xem dữ liệu đặt đúng bước liên quan.

**Kiểm xong lượt 1** — 360 px: thấy Lạc, nút hỏi bài và việc ưu tiên trước khi cuộn. Thử tắt ảnh, tắt ôn, tên dài, chữ 200%. Không có lối dẫn đến vùng trống.

<a id="be-de"></a>
### BE05 · Hỏi bài, camera và xác nhận đề

`web/app/(child)/hoi-bai/page.tsx`, `flow.ts`, `useLesson.ts`. Một luồng cho điểm vào từ Nhà và Hỏi bài. Màn Hỏi bài chưa đo số từ.

```text
‹ Hỏi bài
      [Lạc 144 px]
       Đề đâu nào?
┌────────────────────────────┐
│       📷 64 px             │
│       Chụp bài             │
└────────────────────────────┘
┌────────────┐ ┌─────────────┐
│ 🖼 Chọn ảnh │ │ ✏️ Gõ đề    │
└────────────┘ └─────────────┘
          🧮 Đề mẫu
```

| Bước | Hình và hành động | Điều kiện |
|---|---|---|
| 1. Chọn | Thẻ camera cao 160 (nền chính), hai ô phụ cao 104, “Đề mẫu”. Không nút Dừng khi chưa có hoạt động | Tắt hướng dẫn: về Việc. Tắt ảnh: ẩn hai lối ảnh, Gõ đề lên đầu. Không mở camera khi chưa có quyền |
| 2A. Gõ | “Bài toán của con”, ô 3–5 dòng, đếm ký tự, “Xem lại đề” | Bỏ khoảng trắng đầu cuối. Trống thì chưa đi tiếp. Bàn phím không che ô và nút |
| 2B. Chụp/chọn | Hình tờ giấy trong khung, xem trước, “Chụp lại”, “Dùng ảnh” | Xử lý từ chối, hủy, sai loại, quá dung lượng. Luôn có “Gõ đề”. Chỉ tải lên sau khi bé chọn |
| 3. Đọc đề | Chờ + Dừng. Ảnh mờ: Lạc nghiêng đầu, “Chụp lại”, phụ “Gõ đề” | Không đoán số thiếu. Nhiều câu: chọn một. Đổi ảnh hoặc dừng thì bỏ kết quả muộn |
| 4. Xác nhận | Đề có thể sửa, chỗ chưa rõ được tô. 1 nút “Đúng rồi”, phụ “Sửa” | Chỉ giải khi phiên bản hiện tại đã xác nhận. Sửa hoặc đổi ảnh thì mất xác nhận cũ |
| 5. Học | Câu hỏi đầu trong vùng nhìn. Từ việc: giữ “Về việc” | Không tự đánh dấu việc ngoài đời. Thử lại không tạo hai lượt |

**Nghiệm thu** — ≤ 24 từ ở bước chọn, ≤ 844 px, không cuộn để chọn nguồn. Không tự giải sau OCR. Không hiện đáp án trong hình, gợi ý đầu hay xem trước. Thử: camera cấp, từ chối, ảnh mờ, ảnh hai câu, sửa sau xác nhận, thu hồi quyền giữa lúc đọc. Không lưu ảnh hay đề vào báo cáo.

<a id="be-viec"></a>
### BE06–07 · Việc hôm nay, soạn cặp và xin giúp

**BE06 · Danh sách → chi tiết → bước → báo xong.** `web/app/(child)/viec-hom-nay/page.tsx`, `groups.ts`, `[id]/page.tsx`, `StepGuide.tsx`, `chuan-bi-cap/page.tsx`. Đối chiếu với `web/lib/tasks.ts` và máy chủ.

```text
‹ Việc hôm nay
🐲  ● ● ○ ○ ○   🛡 2/5
┌ 📘 Ôn bảng nhân       ✋ ┐
│  ━━━━━━━░░░░       2/3  │
│       [ Làm tiếp ]      │
└─────────────────────────┘
 🎒 Chuẩn bị cặp        ○ ›
 📗 Viết chính tả     2/3 ›
 ─────────────────────────
 🕘 Việc trước           2 ›
 ◷  Con đã báo           1 ›
 🛡 Ba mẹ duyệt         23 ›
 📅 Sắp tới              3 ›
```

| Phần | Quy cách |
|---|---|
| Đầu màn | Lạc + chip khiên “Đã xác nhận” + `1/5 việc` (chỉ ba mẹ xác nhận mới tính). KHÔNG có dãy chấm tổng việc |
| Thẻ ưu tiên | 1 thẻ cao ≈ 136 + StepDots lớn kèm `2/3` (tiến độ BƯỚC, khác kiểu với số việc) + 1 nút. Tạm nghỉ: biểu tượng pause. Cần giúp: bàn tay cam |
| Việc hôm nay | Tối đa 3 hàng cao 72–84, thêm “+N” |
| 4 nhóm gấp | Việc trước · Con đã báo (đồng hồ) · Ba mẹ duyệt (khiên, cùng bộ biểu tượng với phía ba mẹ) · Sắp tới. Mỗi việc đúng 1 nhóm. Mở hiện 5 hàng + “+N”, mới nhất trước |
| Việc cũ | Luôn ghi `dd/MM`. Cùng tên cùng ngày thêm giờ tạo hoặc `#n` |
| Số `n/N` đầu màn | Chỉ tính việc ba mẹ đã xác nhận trong ngày (biểu tượng khiên) |
| Chi tiết | Tên → chip trạng thái → phong bì lời nhắn (nếu có) → bước hiện tại → 1 nút. Việc mới: “Bắt đầu”, chỉ đổi trạng thái khi máy chủ nhận. Việc không chia bước có ô “Con đã làm việc này” |
| Bước | StepDots + hình đồ vật 96–120 + 1 câu ngắn + “Xong bước”. Dưới: Gợi ý (bóng đèn), Tạm nghỉ, Giúp |
| Báo xong | “Đã báo · Chờ ba mẹ” chỉ sau khi lưu thành công. Còn bước chưa xong hoặc đang tạm dừng thì không báo được |
| Sau phản hồi | Ba mẹ xác nhận: tem “Ba mẹ đã xác nhận”. Yêu cầu xem lại: lời nhắn và bước liên quan lên đầu. Việc bị hủy/đổi phiên bản thì dừng gửi, tải lại, không gửi lại thao tác cũ |

**Soạn cặp.**

```text
‹ Soạn cặp
   [Lạc + cặp: một khung nền nhạt, cặp chồng lên tay Lạc]
┌ 🎒 Cặp hôm nay             ┐
│  ○ ○ ○ ○ ○            0/5  │
│       [ Mở việc ]          │
└────────────────────────────┘
📅 Việc khác                2 ›
[ ⭐ Chỉ tập thử ]
```

- Mặc định chọn việc cặp đúng hôm nay. Việc cũ/tương lai nằm trong “Việc khác”, luôn ghi ngày. Không có việc thật thì “Tập thử” thành nút chính.
- Tập thử: lưới 5 ô đồ vật (danh sách, sách vở, hộp bút, xếp cặp, kiểm tra) hiện cùng lúc, chạm để đánh dấu hoặc bỏ. Giữ thiết kế này (chốt vòng 20): bé thấy ngay cả 5 món và còn bao nhiêu, ít bước hơn so với từng ô một, và khớp khung 0/5 của việc thật. Đủ 5 ô mới có “Xong lượt tập”. Chip trung tính (không vàng cảnh báo) “Chỉ tập thử” hiện suốt trong lượt tập. Không tạo việc, không báo ba mẹ. Mẫu và gợi ý cục bộ vẫn dùng khi mất mạng hoặc AI lỗi.
- Hình chọn theo ID bước mẫu. Danh sách riêng của ba mẹ: giữ tên và thứ tự đã nhập, dùng hình chung nếu chưa có. Không suy ra thời khóa biểu.

**Nghiệm thu** — Việc ≤ 50 từ khi gấp, ≤ 1.050 px kể cả 36 việc demo. Soạn cặp ≤ 35 từ, ≤ 844 px. Việc 22/12 đứng trước 20/12 và 23/12 khi hôm nay là 22/12. Không render 23 hàng lịch sử mặc định. Việc tự báo không dùng khiên xanh. Hoàn tất checklist không tự tạo xác nhận. Vào tập thử không đổi việc thật.

**BE07 · Tìm người lớn ở gần ≠ gửi yêu cầu.** Tác dụng nằm ngay trên nút bằng biểu tượng và nhãn.

| Hoàn cảnh | Nút | Kết quả |
|---|---|---|
| Chưa bắt đầu, tập thử, hướng dẫn tại máy | 🧑 “Tìm người lớn” | Mở màn nhỏ `/gioi-thieu/nguoi-lon`: một hình bàn tay giơ, một dòng “Gọi ba mẹ hoặc thầy cô”, nút “Quay lại” (về đúng màn trước, giữ nguyên lượt tập). Cùng nhãn thì cùng hành vi ở Nhà, Việc (chưa bắt đầu), Soạn cặp tập thử. Không gửi gì, không báo ba mẹ |
| Việc đang làm | ✋ “Báo ba mẹ” | Đang gửi → chỉ khi máy chủ nhận mới hiện “Đã báo”. Kèm lối tìm người lớn |
| Đã ghi nhận | Chip “Đang cần giúp” + nút “Hết cần giúp” (gỡ báo) | Sau khi báo luôn hiện “Đang cần giúp”, không hiện “Đã được giúp” vì chưa có phản hồi ba mẹ trong dữ liệu. Chỉ gỡ cờ khi lưu thành công. Không tự báo xong |
| Lỗi, mất mạng | “Chưa báo được” + “Thử lại” | Giữ lối tìm người lớn. Không dấu tích thành công |
| Kết thúc, mất phiên | – | Không chuyển yêu cầu sang hồ sơ khác. Xóa nội dung riêng khỏi màn |

**Kiểm xong lượt 3** — Mở một việc trước/sau “Bắt đầu”, kiểm yêu cầu bên ba mẹ. Chạy đủ 5 bước mẫu, việc được giao giữ nguyên. Chạy việc thật: báo, xác nhận, mở lại, tải lại ở cả hai vai.

<a id="be-toan"></a>
### BE08–13 · Giải Toán từng bước và phản hồi của Lạc

**BE08 · Khung học.** `hoi-bai/page.tsx`, `flow.ts`, `useLesson.ts`. Một câu hỏi, một nhóm tương tác, một nút chính. Chấm bài dùng phần kiểm hiện có, không tạo cách chấm thứ hai trong giao diện.

```text
← Bài của Mít            Dừng
Đề đã xác nhận           Sửa
[ Dữ kiện / hình đúng bước ]
 🐲 một gợi ý (nếu bé xin)
Câu hỏi hiện tại
[ Lựa chọn lớn / ô nhập số ]
[ Thử ]
💡 Gợi ý   👁 Cách làm   ✋ Giúp
```

- Thông báo lưu: 1 lần ngắn trước lượt đầu, nếu quyền cho lưu; “Ba mẹ thấy gì?” ở sau `ⓘ`. Tắt thì không hứa lưu.
- Sai: thay lời Lạc tại chỗ, không nối đoạn dài. Ở 390 × 844 vẫn thấy câu hỏi và lựa chọn, không bị thanh dưới che. Đề dài: thu gọn, luôn có “Xem đề”.
- “Cách làm”, “Dừng”, tìm người lớn có từ bước đầu. Không khóa lời giải theo số lần sai, không bắt chơi mới được thoát.

**BE09 · Hình minh họa.** Chỉ dựng khi kiểm được dữ kiện: mẫu đã duyệt, đúng phép toán, đơn vị, phiên bản đề. Thiếu dữ kiện, số quá lớn, đổi phiên bản hay hình không tải thì về đề chữ. Có mô tả chữ tương đương. Không để đáp án trong nhãn ẩn hay hình trước khi bé xem.

**BE10 · Ca 13 + 4** (ví dụ bổ sung, không thay ca bắt buộc T02–T06).

| Lượt | Bé làm | Giao diện |
|---|---|---|
| Đọc đề | Xem đề | Hai vùng “Đang có” và “Được thêm”, 13 quả xếp 5+5+3 và 4 quả riêng. Chưa hiện phép tính |
| Chọn phép | Chạm `+` Cộng, `−` Trừ, `×` Nhân | Nút ký hiệu lớn, giữ kích thước khi phản hồi |
| Tính | Nhập “13 + 4 = …” bằng bàn phím số, bấm “Thử” | Trống thì chưa gửi. Ô nhập thấy được khi bàn phím mở. Chặn gửi lặp |
| Kiểm tra | Đúng hoặc xem cách làm | Phân biệt tự làm, sau gợi ý, đã xem cách làm. Hình đã lộ đáp án thì không ghi là tự tìm ra |

**BE11 · Phản hồi theo bước.** Một câu ≤ 8 từ mỗi lượt (vòng 20: gợi ý máy chủ đã rút gọn, `tests/server-ui-round19.test.ts` kiểm cả kho; mức 4 tối đa 2 câu, mỗi câu ≤ 8 từ; ký hiệu phép tính không tính là từ). Chọn trừ: “Cam tăng hay giảm?”, nổi nhóm được thêm. Chọn cộng nhưng tính sai: giữ phép cộng, gợi “Đếm thêm 4 từ 13.” Không đoán nguyên nhân từ một đáp số. Cho thử lại, ví dụ, cách làm hoặc nghỉ. Đổi đề thì xóa lựa chọn, hình, gợi ý, kết quả cũ.

**BE12 · Hoàn thành.** Lạc ăn mừng ngắn, phép tính, một điều quan sát được (“Đúng sau một gợi ý”). Chỉ ghi “tự làm” khi sự kiện xác nhận. 1 nút “Tiếp tục”; câu nhỏ tùy chọn có “Bỏ qua”. Từ việc: quay lại việc, không tự báo xong. Dừng ngang thì ghi đúng là đã dừng.

**BE13 · Thử X1, X2** ([22](22-hanh-trinh-kham-pha.md)). Cờ thử nghiệm, dữ liệu giả, có nhãn. Không thêm vào luồng mặc định.

- X1 ở bước vướng 42 − 16: chuyển 16 nhãn hoặc bớt 10 rồi 6, tổng hai vùng luôn 42. Có nút chạm và bàn phím thay kéo, “Làm lại”. Đã lộ 26 thì ghi đã xem kết quả.
- X2 chỉ mời sau khi kết thúc, nhãn “Trò chơi tìm lỗi”, có “Bỏ qua”. Đóng thẻ thì bỏ lời giải sai khỏi màn chính. Không chấm thành kết quả học.
- Bé chọn nghỉ thì kết thúc ngay. Không trừ thưởng, chuỗi ngày, Lạc buồn.

**Kiểm xong lượt 4** — Đúng từ đầu, sai phép, sai kết quả, mở lời giải ngay, gợi ý rồi đúng, đổi đề lúc chờ, dừng giữa chừng. Đối chiếu bước, mức hỗ trợ, số sự kiện. X1/X2 không ghi vào hồ sơ thật.

<a id="be-gia-dinh"></a>
### BE14–17 · Của tớ, lời nhắn và kết nối với ba mẹ

**BE14 · Của tớ.** `web/app/(child)/tien-bo/page.tsx`, nhánh bé của `web/components/ProfileView.tsx`. Giao diện ba mẹ theo [PH4](#ph4). Bé không đi qua bộ lọc để biết mình vừa làm gì.

```text
‹ Của tớ              🕘 Lịch sử
     [Lạc chăm mầm cây]
     Những ngày tớ học
  🌱 ─ 🌿 ─ ○ ─ 🌱 ─ 🌿 ─ ○ ─ 🌱
     Tớ đã thử
    [ + ]  [ − ]  [ × ]
    Cộng   Trừ    Nhân
      [ Xem lại ]
```

| Phần | Quy cách |
|---|---|
| Đường mầm | `GrowthPath` 7 điểm 48 px, MỘT hàng đọc từ trái sang phải (cũ → “Nay”), mỗi điểm có thứ + số ngày. Có hoạt động = lá xanh, chưa có = vòng nét đứt, hôm nay có viền xanh dương. Mỗi ngày một mầm, không tăng theo số câu đúng |
| Chạm mầm | Mở ≤ 3 lượt gần nhất của ngày |
| Phép tính | Biểu tượng 36, chạm mở lịch sử phép đó. Chỉ hiện phép có lượt trong ĐÚNG bảy ngày đang hiện, cùng quy tắc `ProgressSummary` phía ba mẹ (khoảng 7 ngày) |
| Lịch sử | Tờ nhỏ (InfoSheet), một chạm từ đầu màn |
| Ôn | Chỉ hiện khi đúng quyền và cờ `NEXT_PUBLIC_LAC_REVIEW` |
| Cấm | Điểm tổng, xếp hạng, chuỗi ngày, nhãn năng lực, cây héo, so với bạn |

| Dữ liệu | Hiển thị |
|---|---|
| Tắt lưu | Lạc + khóa + “Ba mẹ đang tắt”. Không tự bật, không hiện số cũ |
| Chưa có lần thử | Hạt mầm + nút “Hỏi bài” nếu được phép. Không điểm 0, không biểu đồ giả |
| Mới có một lần | Nêu sự kiện có căn cứ, không kết luận thành thạo |
| Đang tải, lỗi, mất quyền | Khung chờ khác với lỗi “Thử lại”. Đổi trẻ hoặc thu hồi thì bỏ ngay nội dung cũ |

**Nghiệm thu** — ≤ 32 từ, ≤ 844 px kể cả vùng cuộn. Lịch sử một chạm. Tắt quyền hồ sơ thì không hiện mầm từ dữ liệu cũ. Tôn trọng giảm chuyển động.

**BE15 · Thư từ ba mẹ.** `task.feedback` ở `viec-hom-nay/[id]/page.tsx`. Có thư thì phong bì ✉ ngay sau tên việc. Nút “Đọc” mở lời nhắn mới nhất (cũ hơn theo thời gian). Hiện nguyên văn dạng chữ, không đọc to mặc định. “Đóng” về đúng bước. Chưa có dữ liệu đã đọc thì dùng “Có lời nhắn”, không đếm thư chưa đọc. Mở thư không đổi trạng thái việc. Lối tắt ở Nhà chỉ mở đúng việc có thư của hồ sơ hiện tại.

**BE16 · Đối chiếu hai vai.** Gia đình giả có hai trẻ, so với [PH2](#ph2) và [PH3](#ph3). Kiểm sau tải lại bằng đúng phiên mỗi vai. Dùng cùng biểu tượng, màu, nhãn ở hai phía: “Đã xác nhận” luôn là khiên xanh ngọc, “Con báo” luôn là đồng hồ.

| Bé làm | Bé thấy | Ba mẹ thấy |
|---|---|---|
| Tập soạn cặp | “Xong lượt tập” | Việc giao giữ nguyên |
| Xin giúp (đã lưu) | ✋ “Đang cần giúp” | Đúng việc, đúng trẻ ở nhóm Cần giúp. Không hứa thông báo tức thời |
| Báo xong | ◷ “Chờ ba mẹ” | Nhóm “Con báo”, chưa cộng vào xác nhận |
| Đọc lời nhắn | Nội dung từ đúng việc | Việc giữ nguyên trạng thái |
| Ba mẹ xác nhận rồi mở lại | Nhãn mới + bước cần xem lại | Số xác nhận giảm theo trạng thái, còn lịch sử |
| Kết thúc bài học | Kết quả từng bước được phép xem | Chỉ dữ liệu được phép. Không ảnh, hội thoại, nhận xét tính cách |

**BE17 · Đọc hướng dẫn là nhánh tùy chọn.** Chưa bật giọng nói ở bản cơ bản. Khi nhánh V được duyệt: nút 🔊 cạnh câu hiện tại, bấm mới phát, có dừng, đổi bước thì ngắt. Chữ và chạm vẫn dùng được khi âm thanh lỗi. Không xin micro chỉ để phát hướng dẫn. Sticker, hộp thư độc lập, trạng thái đã đọc, trang trí phòng riêng cần chốt phạm vi trước.

<a id="be-kiem"></a>
### BE18 · Bảng kiểm để bàn giao từng lượt

**Chuẩn bị.** Dữ liệu tổng hợp: bé 9 tuổi, bé 11 tuổi, một gia đình khác để kiểm cách ly; một việc không bước, một việc có bước, một lời nhắn giả; demo 36 việc. Chạy 360 × 780, 390 × 844, 768 × 1024, 1280 × 800. Nếu chỉ giả lập kích thước trong trình duyệt, ghi “chưa thử máy thật”.

| Ca | Thao tác | Đạt khi |
|---|---|---|
| 01 · Nhà | Vào lần đầu, thêm việc, tạm nghỉ, về Nhà | Thấy Lạc, Chụp bài, việc ưu tiên không cần cuộn. “Làm tiếp” về đúng việc. Thanh dưới 4 mục. Không tràn ngang |
| 02 · Quyền | Tắt lần lượt ảnh, hướng dẫn, tiến bộ, ôn | Không ngõ cụt, không gọi dịch vụ đã tắt, phần còn quyền vẫn dùng |
| 03 · Đề | Từ chối camera → gõ đề. Ảnh hai câu → chọn → sửa → xác nhận | Đề mới phải xác nhận lại, chỉ phiên bản đã chọn được giải |
| 04 · Sai rồi đúng | 13 + 4: chọn trừ, chọn cộng, nhập 17 | Câu hỏi và nút không bị che. Ghi đúng trợ giúp từng bước. Không tự mở bài mới |
| 05 · Hỗ trợ | Xin giúp trước/sau khi bắt đầu, mất mạng, sau khi được giúp | Nhãn đúng tác dụng, hai vai khớp. Lỗi không báo thành công |
| 06 · Cặp | Tập thử, nghỉ, kết thúc. Việc thật thiếu bước | Hai tiến độ độc lập. Chỉ việc đủ điều kiện mới báo xong |
| 07 · Gia đình | Lời nhắn, đọc, tự báo, xác nhận, mở lại | Khớp bảng BE16, không ghi trùng khi chạm nhanh |
| 08 · Riêng tư | Đổi hồ sơ khi tải, nút Back, hết phiên, gia đình khác | Không lóe tên, thư, kết quả của trẻ trước. Về khu ba mẹ phải xác thực |
| 09 · Tiếp cận | Chỉ phím, bàn phím số, chữ 200%, giảm chuyển động, tắt ảnh | Không mất chức năng, không kẹt focus, có cách thay kéo thả, nút không bị che |
| 10 · Thử nghiệm | Tắt tính năng thử, chạy X1 và X2 bằng mẫu giả | Luồng cơ bản vẫn chạy. Kết quả trò chơi tách khỏi dữ liệu học |

**Chỉ tiêu ít chữ, trực quan (mọi ca)**

| Chỉ tiêu | Cần thấy | Cách đo |
|---|---|---|
| Ngân sách chữ | Từ ≤ bảng ngân sách phía trên. Nút ≤ 3 từ, tiêu đề ≤ 6 từ, mô tả ≤ 10 từ | `child_words`, `child_ux`, `progress_ux`. Đếm từ nhìn thấy, gồm thanh dưới, bỏ aria-label và nội dung gấp |
| Chiều cao | ≤ 1,5 màn hình và ≤ mức theo màn | Chiều cao nội dung thật (`HEIGHT_JS` của `_wordcount.py`, xem quy tắc đếm chữ), ở 360 × 780, 390 × 844, 1280 × 800. Số cũ đo bằng `scrollHeight` cao hơn khoảng 60–90 px do đệm đáy |
| Một CTA | Đúng 1 nút chính mỗi trạng thái | `child_words`, `child_ux` |
| Trống bằng hình | Lạc/biểu tượng + 1 nút, không đoạn văn, không số 0 giả | `child_ux`, `progress_ux` |
| Mỗi việc một nhóm | Không việc nào ở hai nhóm. Không 23 hàng lịch sử mặc định | `child_words`, `child-task-groups.test.ts` |
| Tự báo ≠ xác nhận | Đồng hồ tím khác khiên xanh | `child_words`, `child_ux` |
| Hiểu không cần đọc | Trong quan sát B01e, bé tìm đường hỏi bài ≤ 5 giây | Quan sát người thật, nếu chưa thử ghi “chưa đo” |

**Việc còn lại sau đo chuẩn (23/12, chưa đổi trạng thái phiếu).**
- PH Hôm nay: đã gọn còn 951 px (390) và 991 px (360), đạt mức 1.000 px (vòng 21).
- Đã xử lý vòng 20: `data-user-text` cho tên bé, tên việc, tên đăng nhập ở màn ba mẹ (PH Hôm nay: 41 từ giao diện + 23 từ người dùng; trước đó bị tính gộp). BE11 gợi ý ≤ 8 từ/lượt. “Tìm người lớn” có màn riêng. Ngân sách 46 từ ở bước gợi ý của `ux_it_chu_hoi_bai` có thể hạ ở vòng sau. Chi tiết: `docs/reports/ux-vong20-ton-dong.md`.
- Nhà: ảnh Lạc nay đặt 128 px (đã khớp `child_words`).
- `parent_ux` chưa có ca đếm chữ riêng, dùng `ux_it_chu_a`.

**Vòng 22 (23/12).** Tìm người lớn thống nhất (Soạn cặp tập thử nay mở `/gioi-thieu/nguoi-lon`, không còn ghi chú tại chỗ); tên truy cập “Tập thử” khớp nhãn; lời chào Nhà xuống dòng thay vì cắt; màn Việc ghi “2/3 bước”; thêm e2e `text200` (chữ gốc 200% ở 360 và 390: giữ nguyên chữ, không tràn ngang/cắt ngang, điều khiển thấy được, bấm được, không chồng nhau). Chưa làm: B01e quan sát người dùng thật, tên truy cập chuan-bi-cap/hoi-bai ngoài mục đã nêu, nhãn “Đã được giúp” chỉ nên dùng khi có phản hồi ba mẹ.

**Kiểm tự động.** Từ `web/`: `npm run typecheck`, `npm test`, `npm run build`. Sau build chạy các e2e Python trong `web/e2e/`: `phu_huynh_moi` (hành trình phụ huynh mới, PH06–PH20), `child_ux`, `child_words`, `progress_ux`, `ux_it_chu_a`, `parent_ux`, `wiring`, `a11y_keyboard` với trình duyệt thử và cơ sở dữ liệu tạm. Khi đổi nhãn, cập nhật bộ chọn theo vai trò và tên mới, giữ kiểm tra nghiệp vụ. Lưu ảnh trước và sau cùng kích thước, dữ liệu giả.

**Quan sát B01e.** Sau khi có đồng ý phù hợp, thử riêng hai nhóm tuổi. Hỏi lần lượt: “Con muốn hỏi Lạc bài này”, “Con tìm việc ba mẹ giao”, “Bấm đây thì ba mẹ đã biết chưa?”, “Con muốn nghỉ thì làm sao?”. Ghi thời gian tìm đường hỏi bài (mục tiêu ≤ 5 giây), số lần bấm nhầm, lần cần nhắc, câu trả lời về việc đã báo hay chưa. Tách khỏi kiểm phần mềm. Chưa thử thì ghi “chưa đo”.

**Mẫu bàn giao mỗi lượt** — Mã BE và phiếu gốc · tệp đã sửa · trạng thái đầu vào · kích thước, thiết bị · thao tác · mong đợi · thực tế · kiểm thử đã chạy · minh chứng giả lập · phần chưa kiểm · người kiểm. Chỉ đánh dấu phiếu gốc khi đạt đủ tiêu chí của phiếu.

**Vòng 23 (23/12).** Nhật ký “Con không còn cần giúp” thay cho “Đã được giúp” (lib/tasks.ts, server/summary, phu-huynh/page); thẻ Việc chính hiện chữ “2/3 bước” (StepDots, Bé Việc 44 chữ UI, vẫn trong ngân sách); text200 mở rộng sang 5 màn ba mẹ ở 360 và 390 (gồm CTA chính, cuộn tới phần tử cuối), sửa chữ bị cắt ở chip gần đây Giao việc và tên bé ở Gia đình; selector hoạt động cuối của ux_it_chu_a dùng `data-testid` (`ph-activity`); e2e mới `hoi_bai_focus` (chạm không khung, bàn phím có khung). Bảng đo 10 màn ở 360/390/768: `docs/reports/do-10-man-vong23.md`. Phạm vi chữ 200% đã kiểm: 6 màn bé + 5 màn ba mẹ ở màn chính; chưa kiểm các bước sâu (nhập đề, làm bài, nhập PIN). Chưa làm: B01e quan sát người dùng thật.

**Vòng 24 (23/12).** Hỏi bài: chưa có Reader thật nên nút chính của màn chọn là **Gõ đề**; **Chụp bài**/**Chọn ảnh** thành hàng phụ kèm dòng "Đọc ảnh chưa sẵn sàng." (Hỏi bài 21 chữ UI, ngân sách 24). Điểm nối cho Reader của người B/C: `web/lib/reader.ts` (`readerReady(mode)`); khi Reader gọi `acceptExtraction()` thật thì build với `NEXT_PUBLIC_LAC_READER=1` để trả Chụp bài làm nút chính (bản demo luôn coi là sẵn sàng vì có luồng đọc giả lập). Luồng sau ảnh (`photoFail`, `photoPick`, `photoCheck`) giữ nguyên để B/C nối. Yêu cầu giúp ở Hỏi bài chỉ lưu cục bộ nên đã bỏ lời hứa "ba mẹ thấy khi mở app", bỏ cờ `askedAdult`, thay bằng "Con nói với người lớn ở gần nhé."; chỉ việc được giao mới có "Báo ba mẹ" qua máy chủ. e2e mới `help_sync` (9 ca): hai ngữ cảnh trình duyệt độc lập, bé báo giúp thì ba mẹ thấy ở Hôm nay và nhật ký việc, bé hết cần giúp thì ba mẹ thấy "Con không còn cần giúp". `hoi_bai_focus` thêm kiểm khung focus ngay lần đầu vào Hỏi bài (chạm, chuột, vào thẳng). `text200` thêm các bước sâu ở 360/390: PIN bé, PIN ba mẹ (trống và sau khi sai), Hỏi bài (chọn cách hỏi, Gõ đề, Xem lại đề, chọn phép, tính kết quả), việc theo bước, ba mẹ xác nhận việc (211 ca); bộ lọc điều khiển bỏ nội dung `<details>` đang gấp. `_wordcount.py` đo lại mốc 1280 cùng 360/390 và đo chiều cao nội dung thật. Vẫn chưa thử trên điện thoại thật với bàn phím ảo, chưa B01e.

## Hành trình của con, giai đoạn 1 (TB01–TB08, 23/12)

**Cập nhật vòng 37** — Dùng [PH4](#ph4) và [hướng dẫn kiểm](25-hanh-trinh-cua-con.md#tb37) cho bản hiện tại. Đã tách ba mục trực tiếp, gợi chuyện tại chỗ và truy nguồn theo nhóm bước hoặc ngày. Bảng dưới lưu kết quả vòng 33–36 để đối chiếu. Chưa duyệt B17/P14 và chưa có kết quả quan sát phụ huynh thật.

Vòng 33 (Astra vòng 2 chấm 7,5/10, chưa duyệt): TB03/TB05/TB07 đã sửa lời cho đúng bằng chứng (“sau hỗ trợ”, “ghi nhận lặp cùng bước”, “N bước có ví dụ/lời giải”); màn trống không còn che sinh hoạt; dòng thời gian ghi đúng 28 ngày và số nhóm hiện; thẻ bỏ tên bước để vừa ngân sách (đo thật 52 từ, 939 px). Vòng 34 (Astra vòng 3 chấm 8/10, vẫn chưa duyệt): chọn 7/28 ngày, việc tải theo khung 28 ngày, giữ bộ chọn khi chỉ có việc, nhãn “Chưa có bài Toán”, TB07 không ngụ ý trình tự; các dòng TB phía trên đã viết lại cho khớp. TB02, TB03, TB07, TB08 giữ “Xong một phần”. Vòng 35 (Astra vòng 4, 8,5/10): sửa TB06 (hai lần tải, giới hạn nêu trên màn, báo lỗi) và TB08 (lời nguồn đúng dữ liệu); dừng sửa màn này theo yêu cầu. Vòng 36 (Astra vòng 5, 8,8/10): sửa lời nguồn đủ 45 tổ hợp, hiện “Chưa tải được” cả khi Toán trống, đổi “Bước đã xem gợi ý” thành “Bước có hỗ trợ”. Chi tiết: `docs/reports/hanh-trinh-cua-con.md`.

Nguồn: [25](25-hanh-trinh-cua-con.md) §3. Đề xuất P14 chưa duyệt, đây là bản dựng thử chỉ trên dữ liệu hiện có. Báo cáo đo: [docs/reports/hanh-trinh-cua-con.md](reports/hanh-trinh-cua-con.md). Mã: `web/lib/journey.ts`, `web/app/phu-huynh/_components/JourneyPanel.tsx`, `ProgressSummary.tsx`. Test: `web/tests/journey.test.ts`, `web/e2e/hanh_trinh.e2e.py`.

| Mã | Trạng thái | Ghi chú thật |
|---|---|---|
| TB01 | Xong một phần | Tiêu đề “Hành trình của [tên]”, bộ chọn 7/28 ngày, thẻ ghi nhận → biểu đồ ngày → chi tiết. Đo thật từng mẫu câu (vòng 36, số hai chữ số: “12 bài có bước làm lại đúng.”, “Sau hỗ trợ, 12 bước ghi nhận đúng.”, “12 bước có ví dụ/lời giải.”, “Con tự làm đúng 12 bước.”): 390 × 844 trong 50–53 từ, ≤939 px; 360 × 780 trong 1,5 màn (đo ở vòng 33); đúng một nút lớn “Xem lịch sử”. Để vừa ngân sách đã bỏ ô “Ngày học”, thu biểu đồ 216 → 196 px, bỏ tên bước khỏi thẻ. Biểu đồ ba loại kết quả nằm ở phần chi tiết, chưa ở màn đầu. |
| TB02 | Xong một phần | `unitCounts`: bước đã ghi nhận, bài khác nhau, bước làm lại; thiếu mã bài ở bất kỳ bước nào thì “bài” là chưa đủ thông tin (không tự điền). “Lượt hỏi bài” chỉ có MỘT ngày (hôm nay). |
| TB03 | Xong một phần | `hintEffect`, gọi là “Trước và sau hỗ trợ” (máy chủ chỉ lưu mức hỗ trợ cao nhất và kết quả cuối): lần đầu chưa đúng, sau hỗ trợ đúng/chưa đúng, chưa ghi kết quả sau hỗ trợ, chưa ghi hỗ trợ (vòng 34 tách riêng). Không nói “ngay sau gợi ý”, “đã xem”, “chưa thử lại”; có dòng nói chưa suy ra “đã hiểu”. |
| TB04 | Xong một phần | Ba hàng ngang cao ≥44 px, có nhãn và số, không %. Là thanh ngang chứ không phải cột đứng. Chưa gộp vào biểu đồ theo ngày. |
| TB05 | Xong có điều kiện | Máy chủ không trả `attempt_no`/`observed_at`; chỉ có `item_key` và thứ tự trong từng bước. Dòng thời gian “Bài làm lại” dùng nhãn “Ghi nhận n” (một ghi nhận có thể gộp nhiều lần thử), chỉ cùng bài + cùng bước, hiện tối đa 5 nhóm và ghi “Hiện 5 trong N”, phạm vi “Hồ sơ hiển thị dữ liệu 28 ngày gần nhất”. Thiếu mã bài ở một phần mà không có bài lặp thì “Chưa đủ thông tin”; đủ mã mà không lặp thì “Chưa có ghi nhận lặp cùng bước”. Chưa xếp được thứ tự chéo hai bước. |
| TB06 | Xong một phần | Đếm sự kiện việc theo khung 7/28 ngày (vòng 35: tải riêng bằng hai lần `GET /api/tasks?from&to`, hạn từ 50 ngày trước đến 45 ngày tới; màn ghi giới hạn đó; tải lỗi thì “Chưa tải được”, không dùng kho chung; việc hạn trước 50 ngày trước vẫn có thể thiếu). Giữ bộ chọn ngày khi chỉ có việc; không có “tự làm không cần nhắc”. Chưa tách quyền riêng cho dữ liệu việc (cả màn tắt khi tắt quyền tiến bộ). |
| TB07 | Xong một phần | Câu mẫu cố định (`notables`), không LLM, chặn từ cấm. Vòng 34: “Một bài có bước làm lại đúng.” / “N bài có bước làm lại đúng.” (không ngụ ý trình tự hay cả bài đúng); “Sau hỗ trợ, N bước ghi nhận đúng.”; “N bước có ví dụ/lời giải”. Màn đầu chỉ hiện câu đầu. Chưa có người kiểm ngôn ngữ. |
| TB08 | Xong một phần | “Xem nguồn” mở tờ nguồn với đúng lượt (có Báo sai) hoặc sự kiện việc đã sinh câu; e2e đối chiếu ID (`data-obs`) cho trường hợp bài làm lại hai bước. Vòng 36: lời nguồn chỉ nêu trường đã ghi (lần đầu, mức hỗ trợ cao nhất, kết quả sau hỗ trợ) cho cả 45 tổ hợp, không “làm lại”, “xem trước”, “cần luyện thêm”. Chưa đối chiếu ID cho mọi loại câu. |
