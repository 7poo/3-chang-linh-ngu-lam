# 25 · Hành trình của con (đề xuất nâng cấp màn Tiến bộ)

Trạng thái: **ĐỀ XUẤT, chưa là quyết định sản phẩm** (xem P14 trong [09](09-decisions-and-open-questions.md)). Nguồn: bản review hành trình phụ huynh, mục 2–13, ngày 2026-12-23. Tài liệu này đối chiếu đề xuất với [15](15-learning-profile.md), [17](17-math-assessment.md), [18](18-learning-data.md), [06](06-safety-and-privacy.md) và mã hiện có, rồi chia việc.

<a id="sach-lon-len"></a>
## Sau docs/27: cuốn sổ lớn lên (docs/28, docs/29)

Trạng thái: dựng bằng dữ liệu giả, chưa có quan sát ba mẹ thật. Màn Tiến bộ của ba mẹ nay là cuốn sổ theo Ngày, Tháng, Năm và sáu mảng; xem [28](28-hanh-trinh-lon-len.md) (nội dung) và [29](29-giao-dien-hanh-trinh.md) (hình thức). Mô tả docs/27 bên dưới còn đúng cho phần biểu đồ, với ba thay đổi:

- Đường dấu chân và sơ đồ nhánh nằm trong **Học tập → Làm bài trong app**; lịch việc và bảng hình đếm nằm trong **Kĩ năng → Việc nhà theo ngày**. Mỗi lần xem một góc nhìn. Lịch sử, nguồn và Báo sai vẫn ở đó.
- Màn đầu không còn câu Lạc kể, bốn ô thu nhỏ và thẻ "Tối nay". Hàm `lacStory` còn trong `web/lib/insights.ts` nhưng giao diện không gọi.
- Ngân sách chữ theo docs/29 mục 9: Tháng tối đa 90 từ, màn khác tối đa 80.

<a id="tb27"></a>
## Vòng docs/27 · Bốn góc nhìn (thay bố cục vòng 37)

Trạng thái: ĐỀ XUẤT, dựng bằng dữ liệu giả; chưa có quan sát ba mẹ thật. Các mô tả thao tác và ảnh của vòng 37 bên dưới là lịch sử.

- **Tổng quan**: một câu Lạc kể (con tự làm được gì và còn cần giúp gì; ít dữ liệu thì nói nhẹ; chạm để mở nguồn), bốn ô có hình thu nhỏ (Kiến thức, Khi gặp khó, Nếp tự lập, Cân bằng), một việc "Tối nay" gọi tên việc hoặc dạng bài, liên kết "Xem lịch sử". Khoảng 7/28 ngày giữ nguyên. Tối đa 70 từ giao diện trong phần nội dung (không tính thanh điều hướng, tên con, tên việc).
- **Bốn dạng hình**: đường dấu chân theo dạng bài (đặc = tự làm, sọc = có gợi ý, rỗng = chưa đúng; chưa rõ để riêng, không đếm); sơ đồ nhánh; lịch ô tuần bắt đầu thứ Hai; bảng hình đếm theo loại việc.
- **Khi gặp khó**: tối đa 6 lần thì mỗi lần là một đường đi (chưa đúng, rồi gợi ý hoặc thử lại, rồi đúng hoặc còn vướng), chạm mở nguồn; nhiều hơn thì gộp thành các dải nhánh và vẽ cả nhánh 0 bằng nét đứt. Dữ liệu chỉ phân biệt ba nhánh: gợi ý rồi đúng; lần làm sau của cùng bài, cùng phần đúng không cần gợi ý (cần mã bài); vẫn chưa đúng. Máy chủ không lưu "tự thử lại ngay" trong cùng một lần làm.
- **Tối nay** chọn đúng một việc theo thứ tự: con đang xin giúp; việc chờ xác nhận; dạng bài còn cần giúp trong ba lần gần nhất; một loại việc chưa thấy (gợi ý tự chọn); hỏi chuyện con. Nút sang Giao việc chỉ mang câu mô tả việc (`?viec=`), không mang tên con hay kết quả. Luật ở `web/lib/insights.ts`, không dùng LLM.
- **Lịch sử** giữ dữ liệu gốc trong các nhóm gập: điều Lạc thấy, từng bài (báo sai, đủ cả phép chia), số lần và số bài, kết quả theo dạng, trước và sau hỗ trợ, bài làm lại, việc của con, "Hỏi chuyện con".
- **Điều ứng dụng không thấy** (cảm xúc, bạn bè, sức khỏe) nói ở cuối Lịch sử và trong nút ⓘ.

<a id="tb37"></a>
## Vòng 37 · Hướng dẫn kiểm trên điện thoại

Đi từ **Tiến bộ → Hành trình của con**. Các ảnh dưới đây dùng dữ liệu giả, không phải kết quả của trẻ thật. Bản này đưa các lối khám phá lên trước biểu đồ vì trước đây người dùng phải mở lịch sử và cuộn gần 2.840 px mới thấy sinh hoạt trên hồ sơ thử.

| Thao tác | Kết quả và giới hạn |
|---|---|
| Chọn 7 hoặc 28 ngày | Toàn bộ thẻ dùng khoảng đã chọn. Xem nguồn mở đúng các sự kiện tạo câu “Lạc kể”. Một bài có hai bước làm lại vẫn là một bài khi đếm theo mã bài |
| Mở [Học tập](reports/hanh-trinh-37/map.png) | Tổng cột là số bước trong kỳ. Tự làm trên biểu đồ ngày mô tả mức hỗ trợ, không đồng nghĩa với làm đúng. Bản đồ phía dưới tách kết quả theo nhóm bước, chỉ hiển thị kỹ năng đã có dữ liệu. Mở rộng để xem các nhóm khác |
| Mở [Nỗ lực](reports/hanh-trinh-37/rail.png) | Số lượt làm lại là số bản ghi bổ sung cùng mã bài và cùng bước. Một bản ghi có thể gồm nhiều lần thử. Không suy thứ tự giữa bước chọn phép tính và bước tính. Thiếu mã thì không đoán số bài hay số lượt lặp |
| Mở [Sinh hoạt](reports/hanh-trinh-37/life.png) | Đếm mã việc riêng theo mỗi loại sự kiện, riêng xin giúp đếm số lần. Không cộng các nhóm thành tổng hoàn thành. Lịch từng ngày có giờ, tên việc, nút mở thêm và nguồn. Chỉ lấy việc hạn từ 50 ngày trước tới 45 ngày sau. Nếu tải lỗi, cho thử lại |
| Chạm Hỏi chuyện con | Hiện câu hỏi để nói chuyện ngoài đời theo hoạt động. Không thu thập cảm nhận, hồ sơ tính cách hay dữ liệu mới |
| Mở Xem lịch sử | Xem các con số chi tiết, nguồn và báo sai. Lượt hỏi bài chỉ phản ánh hôm nay. Bài làm lại trong kho lịch sử xem theo 28 ngày, tách với khung đang chọn ở Nỗ lực |
| Tắt lưu hoặc chuyển trẻ | Không giữ biểu đồ, nhận xét, thẻ nguồn hoặc gợi ý của hồ sơ trước. Khi tắt lưu, xem việc gia đình trong Hôm nay |

**Kiểm hồi quy** — Từ `web/`, build rồi chạy `python e2e/hanh_trinh.e2e.py`, `python e2e/progress_ux.e2e.py` và `python e2e/parent_ux.e2e.py` bằng CSDL tạm. Đo bộ đếm chữ trên tổng quan. Kiểm biểu đồ trong Học tập và kiểm tra lọc, nguồn, kích thước vùng chạm như trước. Khi quan sát phụ huynh lần đầu, hỏi họ phân biệt số bài với số bước, tìm lần con làm lại và mở việc đã xác nhận. Ghi thời gian, nhầm lẫn và số lần cần nhắc. Chưa có kết quả người dùng thật.

## 1. Kết luận rà soát

| Ý của đề xuất | Kết luận | Lý do |
|---|---|---|
| Giữ tên tab "Tiến bộ", trong trang là "Hành trình của [tên]" | **Nhận** | Không đổi điều hướng, chỉ đổi tiêu đề. |
| Tổng quan 15 giây, mở sâu từng nhóm | **Nhận** | Khớp ngân sách chữ ([23](23-chia-task.md), F3): tổng quan ≤55 từ, phần sâu ở màn con. |
| Ghi nhận nỗ lực bằng sự kiện cụ thể (thử lại, gợi ý, tiếp tục bài dở) | **Nhận có điều kiện** | Chỉ hiện SỰ KIỆN quan sát được; cấm điểm/nhãn chăm chỉ, kiên trì, lười ([15] §3 "chưa đo"). |
| Biểu đồ tự làm / có hỗ trợ / chưa đúng | **Nhận** | Dữ liệu mức hỗ trợ đã có (`deriveOutcome`); chỉ đếm lượt ghi nhận, không gọi là "bài đã học". |
| Hoạt động sinh hoạt (việc, xác nhận, xin giúp) | **Nhận** | Dữ liệu việc đã có; không suy "tự làm không cần nhắc" nếu chưa có dữ liệu nhắc. |
| Thẻ "Lạc kể ba mẹ nghe" | **Nhận có điều kiện** | Câu mẫu sinh từ sự kiện đã kiểm, kèm nút xem nguồn; AI chỉ diễn đạt lại, không thêm nhận định. Đổi "làm sai" thành "chưa đúng". |
| Bản đồ kiến thức nhiều nhánh | **Hoãn (P1)** | Cần ánh xạ chương trình và bộ bài đã duyệt ([17], B17 còn pending). Mới có phép cộng/trừ/nhân. |
| Trạng thái "Đã tự làm được ở những lần gần đây" | **Hoãn** | Cần tiêu chí đã duyệt; `PROFILE_RULE.enabled=false`, hiện chỉ "Chưa đủ dữ liệu". |
| Chia bước giải (hiểu đề, chọn phép, tính, kiểm tra, giải thích) | **Hoãn (P1)** | Chỉ hiện bước có hoạt động đo trực tiếp bước đó. Đúng đáp án cuối không chứng minh đủ bước. |
| So sánh tuần này/tuần trước | **Hoãn (P1)** | Cần bài tương đương cùng độ khó và cùng mức hỗ trợ (TB11); nếu không sẽ so táo với cam. |
| Chọn 7 ngày / 30 ngày / Tháng | **Hoãn** | Cửa sổ luật hiện 28 ngày, giao diện 7 ngày; mở rộng cần quyết định. |
| "Hiểu con hơn" gồm cảm nhận trẻ tự chia sẻ, ghi nhận của ba mẹ | **Hoãn (P2, cần quyết định P14)** | Thêm loại dữ liệu mới (trẻ tự khai, phụ huynh nhập): cần mục đích, đồng ý, lưu/sửa/xóa, lời giải thích cho trẻ ở đúng tuổi ([06]). |
| Gắn nhãn tính cách, kiểu học cố định | **Từ chối** | Trái [15] §3. Bảng "dễ suy diễn sai" của review đúng; không thêm suy luận. |
| Thông báo mỗi lần sai/dừng bài/không mở app | **Từ chối** | Chỉ xin giúp, báo xong, báo cáo tuần (nếu ba mẹ đăng ký). |
| Camera, micro, vị trí, ghi toàn bộ hội thoại | **Từ chối** | Ngoài phạm vi và nguyên tắc tối thiểu dữ liệu. |

Các câu trong wireframe cần sửa khi làm: "Con đã tìm thêm cách hiểu bài", "Con đã nhận biết lúc cần hỗ trợ" là SUY DIỄN → chỉ ghi sự kiện ("Con đã xem ví dụ", "Con đã nhờ người lớn"). Tất cả số liệu trong wireframe là minh họa; bản thật dùng số từ sự kiện nguồn.

## 2. Nguyên tắc bắt buộc

1. Mã tất định tính số, ngưỡng, quyền; AI chỉ diễn đạt lại câu đã có sự kiện nguồn; mọi nhận xét có nút "Xem nguồn".
2. Đơn vị đếm tách rõ: lượt ghi nhận ≠ bước ≠ bài ≠ bài khác nhau. Một bài làm lại nhiều lần không phải nhiều bài mới. Giao diện hiện đếm lượt, không gọi là "bài đã học".
3. Không điểm tổng, xếp hạng, phần trăm chăm chỉ, nhãn tính cách; không nhận định khi thiếu dữ liệu ("Chưa đủ thông tin", khác "chưa học").
4. Quyền ghi tiến bộ tắt thì không hiện dữ liệu học; phần Sinh hoạt phụ thuộc quyền riêng.
5. Ngân sách chữ: tổng quan ≤55 từ UI, ≤1 CTA chính, mỗi màn con theo bảng F3; chữ dài chuyển vào màn con hoặc ⓘ.

## 3. Chia việc (mã đề xuất TB, chưa phải phiếu chính thức)

### Giai đoạn 1 — dữ liệu hiện có (làm được ngay, không cần quyết định mới)

| Mã | Việc | Dữ liệu | Ghi chú nghiệm thu |
|---|---|---|---|
| TB01 | Hành trình của [tên] → Lạc kể → Học tập, Nỗ lực, Sinh hoạt → Hỏi chuyện con và Xem lịch sử. Biểu đồ nằm trong Học tập | Có | ≤55 từ, một hành động chính, ≤950 px ở 390 |
| TB02 | Tách số lượt/bước/bài trong selector | `summary.practice.sessions` + sự kiện | Test: làm lại một bài không tăng "bài" |
| TB03 | Kết quả trước và sau gợi ý | Có (mức hỗ trợ) | Không suy "hiểu" từ gợi ý |
| TB04 | Biểu đồ tự làm / có hỗ trợ / chưa đúng | Có | Cột ≥44 px, nhãn, không %, chú thích rõ đơn vị |
| TB05 | Dòng thời gian "lần thử lại" có nguồn | Cần kiểm thứ tự lần thử (docs/18) | Nếu thiếu dữ liệu thứ tự: hiện "Chưa đủ thông tin", không dựng chuyện |
| TB06 | Sinh hoạt: việc được giao, báo xong, xác nhận, xin giúp | Có | Không hiện "tự làm không cần nhắc" |
| TB07 | Thẻ "Điều đáng ghi nhận" từ câu mẫu | Có | Câu sinh bằng mã từ sự kiện; "chưa đúng" thay "sai" |
| TB08 | Nút xem nguồn cho mỗi nhận xét | Có | Mở đúng sự kiện nguồn |

### Giai đoạn 2 — cần bộ bài/duyệt (P1, chặn bởi B17)

TB09 bản đồ kiến thức Toán · TB10 phân tích từng bước · TB11 chuẩn hóa độ khó/bài tương đương · TB12 vận dụng bài mới · TB13 so sánh tuần · TB14 nội dung cần ôn theo luật đã duyệt · TB15 gợi ý hoạt động gia đình.

### Giai đoạn 3 — "Hiểu con hơn" (P2, cần quyết định P14 trước khi mã hóa)

TB16 trẻ tự chia sẻ cảm nhận · TB17 chọn cách hỗ trợ yêu thích · TB18 ghi nhận của ba mẹ · TB19 báo cáo tuần · TB20 hành trình dài hạn · TB21 câu hỏi trò chuyện · TB22 môn khác. Mỗi việc cần: mục đích xử lý, đồng ý, lưu/sửa/xóa, giải thích cho trẻ.

## 4. Việc mở

- Quyết định P14 (mở rộng phạm vi sang trẻ tự khai và ghi nhận phụ huynh).
- Duyệt tiêu chí cho trạng thái "tự làm được" (B17).
- Kiểm dữ liệu thứ tự lần thử cho TB05.
