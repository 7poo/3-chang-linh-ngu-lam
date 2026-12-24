# Astra — Chấm UX vòng 31

**8,6/10 · 12 đạt · 3 một phần · 0 chưa đạt.**

Đủ để thử có quan sát với phụ huynh mới trên **một điện thoại dùng chung**. Chưa đủ bằng chứng để duyệt luồng hai thiết bị thật.

Tôi đã đọc mã hiện tại, gồm cả thay đổi Vòng 31 mới hơn mô tả trong yêu cầu, và xem đủ 10 ảnh trong repo. Đây là review chỉ đọc, không sửa file, không chạy lại test. Báo cáo Vòng 31 ghi nhận **394 unit test, 25/25 bộ e2e, riêng hành trình này 344/344**.

## 1. Chấm PH06–PH20

Đường dẫn rút gọn tính từ `web/app/phu-huynh/`, trừ khi ghi rõ.

| Mục | Kết quả | Lý do và bằng chứng |
|---|---|---|
| PH06 | ✅ Đạt | Tạo mới và đăng nhập dẫn đúng chế độ. `web/components/ChildGate.tsx:60–61,84–85` |
| PH07 | 🟡 Một phần | Khôi phục bước, chống trùng, dừng khi GET lỗi, hỏi dùng lại hồ sơ. Vẫn phụ thuộc storage cục bộ. `bat-dau/page.tsx:56–66,85–134` |
| PH08 | ✅ Đạt | Một câu hỏi, hai thẻ minh họa dễ phân biệt, có thiết lập sau. Ảnh 04. |
| PH09 | ✅ Đạt | Luồng riêng, bốn chấm, quay lại, thoát, chuyển focus và khóa điều hướng lúc lưu. `layout.tsx:82`, `bat-dau/page.tsx:69–75,203–214` |
| PH10 | 🟡 Một phần | Ba quyền tách biệt, mặc định tắt, PATCH cả thu hồi, xử lý mất phản hồi tốt. Còn tình huống bấm chồng dễ cấp lại quyền ngoài ý muốn. `bat-dau/page.tsx:143–186,278–291` |
| PH11 | ✅ Đạt | Sau giao việc phân biệt máy chung, máy riêng, thiếu tài khoản và lỗi tải. `giao-viec/page.tsx:161,239–271`, ảnh 07. |
| PH12 | ✅ Đạt | Bước chưa làm được gọi đúng là “Bước tiếp theo”, cần giúp dựa trên trạng thái riêng. `viec/[id]/page.tsx:90–96,135` |
| PH13 | ✅ Đạt | Ba giá trị dễ hiểu, ba đường vào, nút chính rõ. Ảnh 01. |
| PH14 | ✅ Đạt | Ba lựa chọn và khám phá sau. Hỏi bài khi tắt quyền dẫn đến quản lý quyền. `page.tsx:189–199`, ảnh 06. |
| PH15 | ✅ Đạt | Năm cảnh, mỗi cảnh cách nhau 5 giây, có dừng, chuyển cảnh, xem lại và ghi rõ minh họa. `xem-truoc/page.tsx:11–52` |
| PH16 | ✅ Đạt | Nhãn trạng thái, số bước, thời điểm giao, luyện tập và làm lại rõ nghĩa. Ảnh 08–09, `page.tsx:48–53,204–227` |
| PH17 | ✅ Đạt | Hộp giúp đúng ngữ cảnh, gợi ý hỏi, một vùng gửi, phản hồi và trả focus. `viec/[id]/page.tsx:108–123,166–182`, ảnh 09. |
| PH18 | ✅ Đạt | Xác nhận nổi bật, xem lại là hành động phụ, hủy việc nằm cuối trong quản lý. `viec/[id]/page.tsx:193–203,259–261` |
| PH19 | ✅ Đạt | Giải thích lợi ích trước khi bật lưu, hình mẫu có nhãn, có đường lui. Ảnh 10, `_components/ProgressSummary.tsx:55–58` |
| PH20 | 🟡 Một phần | URL đầy đủ, sao chép, ba bước, nhận diện localhost và cảnh báo HTTPS. Chưa xác minh đăng nhập hai máy thật. `_components/DeviceWay.tsx:54–82` |

## 2. Lỗi còn lại

### P1 — Cần xử lý trước khi mở rộng thử nghiệm

**1. Nút “Đang lưu…” vẫn có thể thay đổi quyết định về quyền.**

`bat-dau/page.tsx:143–154,278–291`

Khi cả ba quyền đang bật, phụ huynh bấm “Để tất cả tắt”. Trong lúc chờ GET, nút chính đổi thành “Đang lưu…” nhưng vẫn nhận click do chỉ kiểm tra `busy`. Bấm vào nút này có thể xếp hàng ghi lại cả ba quyền đang bật.

Đặc biệt, `web/e2e/phu_huynh_moi.e2e.py:625–660` đang **chủ động kỳ vọng kết quả bật lại cả ba** trong tình huống này.

Đây là vấn đề UX đồng ý đáng lưu ý nhất vòng này. Một nút mang nhãn trạng thái chờ không nên được hiểu là hành động cấp quyền.

**2. Máy riêng vẫn có hướng dẫn mâu thuẫn.**

`_components/DeviceWay.tsx:60–80`, `web/server/auth/crypto.ts:62–65`

- Localhost hướng dẫn mở địa chỉ `http://192.168.x.x`.
- Khi mở HTTP mạng nội bộ, ứng dụng vẫn cho sao chép URL HTTP, đồng thời ghi “cần HTTPS”.
- Vòng 31 đã thêm cấu hình thử nghiệm cookie, mặc định production vẫn giữ `Secure`.

Đã cải thiện khả năng triển khai thử. Trải nghiệm phụ huynh vẫn chưa khép kín. Cấu hình thử nghiệm cũng chưa được phản ánh chính xác trên giao diện.

### P2 — Cần hoàn thiện

| Vấn đề | Hệ quả |
|---|---|
| `web/lib/onboarding.ts:9–30` | Mất `localStorage` khiến bước quyền phải xác nhận lại, lựa chọn máy chung có thể mất. Đây là phương án dự phòng an toàn nhưng chưa liền mạch. |
| `web/lib/onboarding.ts:90–92` | Chỉ nhận diện hồ sơ trùng cùng biệt danh, tuổi và chưa có quyền bật. Hai tab tạo đồng thời với hai khóa khác nhau vẫn có khả năng tạo trùng. |
| `bat-dau/page.tsx:216–234` | Sửa được biệt danh, chưa sửa được tuổi nhập nhầm. Khi đang sửa vẫn còn nút “Tiếp tục”, có thể bỏ qua thay đổi chưa lưu. |
| `bat-dau/page.tsx:278–279` | Quyền ảnh vẫn bật được dù thẻ ghi “Sắp có. Chưa dùng được”. Phụ huynh có thể đồng ý trước khi hiểu tính năng thực tế. |
| `web/e2e/phu_huynh_moi.e2e.py:158–164` | Chữ 200% đã kiểm tra nhiều thao tác thật, nhưng còn bỏ qua CTA ghi dữ liệu và chưa kiểm bàn phím ảo trên điện thoại thật. |

**Những lỗi vòng trước đã được sửa đúng hướng:** GET đối chiếu lỗi thì dừng tạo, dùng lại hồ sơ có đồng bộ store, ẩn nút tạo cũ khi hỏi dùng lại, PATCH mất phản hồi được đối chiếu lại, khóa quay lại/thoát khi ghi quyền.

## 3. Ngân sách chữ và chiều dài

| Màn | Số đo từ ảnh hoặc báo cáo | Đánh giá |
|---|---:|---|
| Chào | 1 màn | ✅ Gọn |
| Hồ sơ | 1 màn | ✅ Dễ nhập |
| Quyền | Khoảng 813 px/780 px theo ảnh 03 | ✅ Trong 1,5 màn, hơi dày chữ |
| Thiết bị | 1 màn | ✅ Tốt |
| Máy riêng chưa tạo tài khoản | 952 px/780 px theo ảnh 05 | ✅ 1,22 màn |
| Máy riêng có hướng dẫn | Báo cáo V31 kiểm ≤ 1,5 màn | ✅ Sát giới hạn |
| Hôm nay | 47/65 từ, 895/1.000 px theo báo cáo | ✅ |
| Giúp con sau gửi | 59/60 từ UI, 1.073/1.266 px | ✅ Sát ngân sách chữ |
| Tiến bộ tắt lưu | 1 màn theo ảnh 10 | ✅ Dễ hiểu |

Không nên bổ sung thêm đoạn giải thích thường trực vào màn quyền và Giúp con. Ưu tiên nội dung mở rộng khi chạm.

Về thị giác, **ảnh 04, 07 và 08 tốt nhất**. Ảnh 03 vẫn có tải nhận thức cao nhất. Ảnh 06 có khoảng trắng lớn nhưng chấp nhận được cho trạng thái chưa có dữ liệu.

## 4. Kiểm tra bất biến nghiệp vụ

| Bất biến | Kết luận |
|---|---|
| Quyền mặc định tắt | ✅ `bat-dau/page.tsx:39`, ảnh 03. |
| Không tự bật quyền khi hỏi bài hoặc xem tiến bộ | ✅ `page.tsx:193–195`, `tien-bo/page.tsx:15–17`. Còn ngoại lệ tương tác bấm chồng đã nêu ở P1. |
| Thu hồi thật, thử lại không tự cấp lại quyền vừa thu hồi | ✅ Luồng thông thường có PATCH tường minh và giữ lựa chọn sau lỗi. `bat-dau/page.tsx:153–182`, `web/lib/store.tsx:661–685`. |
| Bé tự báo ≠ ba mẹ xác nhận | ✅ Hai trạng thái và hành động xác nhận riêng. Ảnh 08, `viec/[id]/page.tsx:193–203`. |
| Không hiện “Đã nhận” khi chưa có sự kiện | ✅ Không thấy nhãn nhận giả trong các màn đã rà. Ảnh 07 ghi “Đã giao”, ảnh 09 ghi “Đã gửi”. Nên bổ sung assertion âm trực tiếp. |
| Xem trước không ghi dữ liệu, không tạo phiên bé | ✅ Mã dùng state và timer cục bộ. E2E dòng 388–403 kiểm không có request ghi và phiên vẫn là `parent`. |

## 5. SỬA TIẾP

| Ưu tiên | File và thay đổi | Nghiệm thu |
|---|---|---|
| **P1.1** | `bat-dau/page.tsx` và e2e. Khóa nút “Đang lưu…” hoặc hiển thị rõ hành động thay thế có chủ đích. | Chọn tắt hết, bấm lặp trong GET/PATCH chậm, tải lại vẫn tắt hết. |
| **P1.2** | `DeviceWay.tsx`. Đồng bộ hướng dẫn với cấu hình HTTPS thực tế, không cung cấp URL không giữ được phiên. | Hai điện thoại thật, đăng nhập, reload, nhận việc, báo xong, ba mẹ xác nhận thành công. |
| **P2.1** | `onboarding.ts`, API hồ sơ. Lưu tiến độ thiết lập và lựa chọn thiết bị theo hồ sơ trên máy chủ. | Xóa storage, đổi máy, đăng nhập lại vẫn khôi phục đúng bước và ngữ cảnh. |
| **P2.2** | `bat-dau/page.tsx`. Xử lý sửa tuổi, thay đổi chưa lưu và quyền ảnh chưa khả dụng. | Nhập sai tuổi sửa được mà không tạo bé khác. Không thể vô tình bỏ qua chỉnh sửa. |
| **P2.3** | `phu_huynh_moi.e2e.py`. Bổ sung thao tác ghi ở 200%, hai tab và kiểm không hiện “Đã nhận”. | Bấm thật, kiểm trạng thái máy chủ sau từng thao tác. |

## Phán quyết

**Cho phép thử có quan sát với 5 phụ huynh mới, dùng dữ liệu giả, một điện thoại dùng chung.** Nên xử lý P1.1 trước buổi thử đầu tiên.

Đo bốn việc trong 5 phút đầu:

- Tự tạo được hồ sơ.
- Hiểu quyền nào đang bật và tắt.
- Giao được việc đầu tiên và biết cách đưa máy cho con.
- Giải thích được sự khác nhau giữa con báo xong và ba mẹ xác nhận.

**Chưa duyệt thử không giám sát hoặc triển khai thực tế.** Giá trị lớn nhất của vòng tiếp theo sẽ đến từ quan sát phụ huynh thật và kiểm chứng hai thiết bị thật.
