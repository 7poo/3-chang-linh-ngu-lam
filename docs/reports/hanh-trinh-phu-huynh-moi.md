# Hành trình phụ huynh mới (5 phút đầu): PH06–PH20

Ngày 23/12. Dữ liệu giả. Ghi trung thực: kiểm tự động xác nhận hành vi được kiểm, chưa chứng minh phụ huynh thật thấy dễ dùng.

## Nguồn

Một bản review hành trình “phụ huynh hoàn toàn mới” (người mẹ có con 9 tuổi mở ứng dụng lần đầu), do người đánh giá bên ngoài viết, đã build bản source và chạy trên Chromium. Các vấn đề chính: trang đầu dành cho con đăng nhập, “Tạo tài khoản” mở nhầm tab, tải lại giữa thiết lập mất bước, thiết lập lẫn thanh điều hướng, bước thiết bị quá dài, màn thành công và Hôm nay trống không dẫn đi tiếp. Giữ nguyên: bảng màu xanh ngọc, thanh 4 mục, bố cục Giao việc, hình minh họa thiết bị, thẻ trạng thái màu, công tắc quyền, xác thực lại PIN, phân biệt “con tự báo” và “ba mẹ xác nhận”. Không làm P2 (PH21–PH26).

## Từng mục

| Mã | Đã làm gì | Chưa làm / lưu ý |
|---|---|---|
| PH06 | `ChildGate` mở `/phu-huynh/dang-nhap?mode=register` (form tạo mới). “Ba mẹ đăng nhập” mở đăng nhập. Con đăng nhập vẫn là form của con. Trang đăng nhập đọc `mode`. | Không có |
| PH07 | `bat-dau` khôi phục bước từ máy chủ: chưa có hồ sơ -> hồ sơ; có hồ sơ chưa bật quyền -> quyền; có quyền -> thiết bị. `?con=<id>` giữ đúng hồ sơ đang thiết lập; không tạo trùng (chặn gửi lặp, kiểm số hồ sơ sau tải lại). `lib/onboarding.ts`. | Máy chủ không biết “đã trả lời bước quyền mà để tắt hết” và “chọn dùng chung”: hai điều đó nhớ trong `localStorage` của máy. Nếu xóa dữ liệu trình duyệt thì quay lại bước quyền. |
| PH09 | Layout riêng cho `/phu-huynh/bat-dau`: không thanh điều hướng, không menu, không tên con ở đầu trang. Có nút quay lại, 4 chấm, nút “Thoát”. Tiêu đề bước hồ sơ “Bé tên gì?” (không có chữ “con”). | Quay lại ở bước quyền không có (hồ sơ đã tạo); bước thiết bị quay lại được bước quyền. |
| PH10 | Tiêu đề “Ba mẹ muốn Lạc hỗ trợ [tên] điều gì?”. Ba thẻ riêng (Hướng dẫn học từng bước, Hỏi bài bằng ảnh, Ghi lại tiến bộ), mỗi thẻ một dòng và “Tìm hiểu thêm”. Mặc định tắt, chỉ bật khi ba mẹ chạm. Khối “Với lựa chọn hiện tại, [tên] có thể:” cập nhật theo công tắc. “Lưu lựa chọn”, “Để tất cả tắt”. Lưu lỗi một phần: hỏi lại máy chủ rồi nêu “Đã lưu: … Chưa lưu: …”. | Không có |
| PH08 | Bước 4 một câu “[tên] sẽ dùng Lạc ở đâu?”, hai thẻ dùng lại `DeviceWayCards` (tách từ Giao máy). “Thiết lập sau”. Dùng chung: không form tài khoản, nói PIN ba mẹ, cho giao việc trước. Máy riêng: `ChildAccountPanel` + hướng dẫn. | “Giao máy ngay” không đặt trong bước này (có ở Giao máy). |
| PH11 | Màn thành công theo ngữ cảnh (`useDeviceWay`: tài khoản bé tồn tại = máy riêng; lựa chọn dùng chung nhớ trên máy). Dùng chung: “Giao máy cho [tên]” + “Xem việc”. Máy riêng: “Xem cách [tên] đăng nhập”. Chưa thiết lập: hỏi “Dùng chung máy / Máy riêng / Để sau”. Nhãn ngày “Khi nào [tên] thực hiện?”. Chip người nhận ở đầu trang chỉ còn hình (tên bé không lặp quá 2 lần). | Nhãn ngày áp cho cả hai loại việc, không riêng mẫu soạn cặp. |
| PH12 | Bước đầu chưa xong là “Bước tiếp theo” (chỉ khi việc đã giao/đang làm). Bỏ biểu tượng “cần giúp” gắn vào bước (sự kiện xin giúp không ghi bước nào). | Không có |
| PH13 | Trang chào ở `/` cho thiết bị chưa có phiên và chưa bấm qua: 3 giá trị, “Bắt đầu cho gia đình”, “Đã có tài khoản? Đăng nhập”, “Con vào Lạc”. Thiết bị đã có phiên ba mẹ/con hoặc đã bấm qua thì bỏ qua (cờ `localStorage`). | “Đã thiết lập cho trẻ” nhận biết bằng phiên hoặc cờ trên máy, không có tín hiệu từ máy chủ cho máy chưa đăng nhập. |
| PH14 | Hôm nay chưa có việc: ba lựa chọn + “Tôi muốn khám phá sau”. “Thử hỏi bài”: quyền hướng dẫn bật -> Giao máy; chưa bật -> giải thích ngắn và mở `ho-so#quyen-rieng-tu`, không tự bật. | Không có |
| PH15 | `/phu-huynh/xem-truoc`: 5 cảnh × 5 giây = khoảng 25 giây, tạm dừng/cảnh sau/xem lại. “Bản minh họa, không ghi dữ liệu.” Văn bản cố định trong mã, không gọi API. | Không có ảnh động thật, chỉ ảnh Lạc và biểu tượng. |
| PH16 | Nhãn ba mẹ: Cần ba mẹ, Chờ xác nhận, Đã xác nhận, Chưa xong (ô số, chip, thẻ ưu tiên, tiêu đề lọc). “0/N bước” thay vòng tròn trống. “Ba mẹ giao lúc HH:MM”. “Chưa có lượt luyện tập” khi 0. “Nhờ [tên] làm lại”. Nhãn của con giữ nguyên (`STATUS_META` không đổi; ba mẹ dùng `PARENT_LABEL`). Ô số cho tối đa 3 từ (trước 2). | Không có |
| PH17 | Có “[tên] đang cần ba mẹ giúp” (chỉ khi việc đang cần giúp), “Bước tiếp theo: …”, “Nên hỏi con” (3 câu gợi ý, gấp), “Sẽ gửi: …” + “Gửi cho [tên]” chỉ sau khi chọn và bấm; “Xem các bước còn lại”. Việc không tự đổi trạng thái. | Gợi ý là câu cố định, không do AI sinh. |
| PH18 | “Hủy việc” chuyển vào “Quản lý việc” cuối trang (vẫn hỏi xác nhận). Nút chính “Xác nhận đã xong”, nút phụ “Nhờ [tên] làm lại” mở “Nhờ [tên] xem lại một bước”. Lời động viên mẫu là khối riêng. | Không có |
| PH19 | Tiến bộ khi tắt lưu: nêu 3 thứ sẽ xem được, “Ba mẹ có thể tắt lại bất cứ lúc nào”, “Xem và quản lý quyền”, “Để sau”, hình cột mẫu ghi “Hình ví dụ, dữ liệu mẫu” (ẩn với trình đọc màn hình). | Không có |
| PH20 | `DeviceGuide`: địa chỉ đầy đủ (origin + `/vao`) trong ô chọn được, nút “Sao chép địa chỉ”, 3 bước. Dùng trong `ChildAccountPanel` (bước thiết bị và Giao máy). Bỏ “/vao” trần ở màn ba mẹ và ở màn “Đang ở tài khoản ba mẹ”. | Địa chỉ là origin hiện tại của trình duyệt ba mẹ; nếu chạy sau proxy khác tên miền thì cần cấu hình riêng. |

## Số đo (Chromium, dữ liệu giả)

Chiều dài trang / chiều cao khung nhìn, đo bằng `phu_huynh_moi.e2e.py`:

| Màn | 360×780 | 390×844 |
|---|---:|---:|
| Hồ sơ bé | 1,00 | 1,00 |
| Quyền (nút “Lưu lựa chọn” nằm trong khung nhìn; đáy 674 px ở 390×844) | 1,00 | 1,00 |
| Thiết bị, dùng chung | 1,00 | 1,00 |
| Thiết bị, máy riêng (trước: trang khoảng 1.400 px) | 1,44 (1.126 px) | 1,33 (1.126 px) |

Chữ 200%: chỉ kiểm bước thiết bị (máy riêng): không tràn ngang, lối ra còn thấy. Các bước hồ sơ, quyền, trang chào, xem trước, màn thành công chưa kiểm ở 200% (các màn ba mẹ cũ vẫn trong `text200.e2e.py`).

Ngân sách chữ cũ vẫn đạt: Hôm nay 47 từ/895 px (ngân sách 65/1.000), Gia đình 35, Giao máy 23, Chi tiết (cần giúp) ≤ 60 từ.

## Kết quả kiểm (bản build cuối, `LAC_DIST_DIR=.next-v`)

- `npm run typecheck`: sạch.
- `npm run build`: thành công.
- `npm test`: 372/372 đạt (thêm `tests/onboarding.test.ts`, 2 ca).
- E2E Python chạy tuần tự trên cùng bản build, không bỏ ca: a11y_keyboard 18, child-account 28, child_ux 62, child_words 52, help_sync 9, hoi_bai_focus 9, parent_ux 152, **phu_huynh_moi 110 (mới)**, progress_ux 36, review_fe 66, round10 6, round16 21, round2 41, round3 9, round4 7, round5 16, round6 10, round7 13, round8 19, round9 14, text200 211, ux_it_chu_a 37, ux_it_chu_giao_viec 55, ux_it_chu_hoi_bai 270, wiring 21. Tất cả 0 ca hỏng.
- Lưu ý: `ux_it_chu_a` và `wiring` được chạy lại sau khi sửa selector test (không đổi source) trên cùng bản build; các bộ còn lại chạy một lượt sau bản build cuối.

## Thay đổi ở test cũ (do đổi yêu cầu, không hạ tiêu chí)

- `parent_ux`, `ux_it_chu_a`: tên ô số theo nhãn mới; “Còn lại” -> “Chưa xong”; “Luyện tập 0” -> “Chưa có lượt luyện tập”; bước cần giúp tìm trong hộp “đang cần ba mẹ giúp”; địa chỉ máy riêng đọc từ ô địa chỉ; chấm bước trong danh sách: vẫn kiểm cỡ ≥ 16 px khi có chấm, thêm kiểm nhãn “n/m bước” (việc chưa xong bước nào không còn chấm).
- `ux_it_chu_giao_viec`: chip “Chờ ba mẹ” -> “Chờ xác nhận”; tên bé ≤ 2 lần giữ nguyên ngưỡng (tên chuyển từ chip người nhận sang nhãn ngày); “Xem lại”/“Gửi con” -> “Nhờ [tên] làm lại”/“Gửi cho [tên]”.
- `round16`: cùng đổi tên nút. `child-account`: máy của bé qua trang chào (cờ `localStorage`) trước khi vào `/`; ca trang chào có ở `phu_huynh_moi`.
- Giữ nguyên: ngân sách chữ và chiều cao các màn, kiểm tương phản, vùng chạm, kiểm đồng ý.

## Chưa làm / hạn chế

- Chưa thử với phụ huynh thật (tiêu chí “hiểu trong 10 giây”, “thiết lập dưới 2 phút” chưa đo).
- Trang chào và cờ “đã bấm qua” là trạng thái cục bộ của máy.
- PH21–PH26 không làm (đề xuất, ngoài phạm vi).
- Chữ 200% chưa kiểm hết các bước mới (xem trên). Xem trước không có hình động.

---

## Đánh giá cuối của người duyệt (Claude, 2026-12-23)

Phạm vi: người duyệt tự chạy lại `npm run typecheck` và `npm test`, rồi xem trực tiếp 5 ảnh `docs/reports/ux-ba-me/moi-01, 03, 04, 06, 09`. KHÔNG chạy lại 25 bộ e2e và không chạy lại bản build; số e2e là do agent báo. Chưa phải đánh giá của Astra, chưa thử với phụ huynh thật.

| Mục | Kết quả tự kiểm |
|---|---|
| Typecheck | Sạch |
| `npm test` | 371 đạt, 1 bỏ qua (bài kiểm bundle cần bản build), 0 lỗi |
| PH06 đăng ký mở đúng form | Có e2e (agent báo); chưa tự bấm lại |
| PH07 tải lại giữ bước | Có e2e và `tests/onboarding.test.ts` (đạt) |
| PH08/PH09 thiết bị một câu, bỏ thanh điều hướng | Đạt theo ảnh: 4 chấm, Quay lại, Thoát, hai thẻ minh họa, "Thiết lập sau" |
| PH10 quyền | Đạt theo ảnh: tiêu đề "Ba mẹ muốn Lạc hỗ trợ An điều gì?", khối "Với lựa chọn hiện tại, An có thể", hai nút lưu, mặc định tắt |
| PH13 trang chào | Đạt theo ảnh: 3 giá trị, 1 CTA chính, "Đã có tài khoản?", "Con vào Lạc" |
| PH14 Hôm nay trống | Đạt theo ảnh: 3 lựa chọn, "Giao việc đầu tiên" nổi bật |
| PH17/PH18 màn Giúp con | Đạt theo ảnh: "Bước tiếp theo", "Nên hỏi con", "Quản lý việc" ở cuối |
| PH11, PH15, PH16, PH19, PH20 | Chỉ dựa vào báo cáo và e2e của agent, chưa tự xem ảnh |

Lỗi nhỏ còn thấy trong ảnh (chưa sửa):
- Màn quyền: liên kết "Tìm hiểu thêm" dính liền câu mô tả, thiếu khoảng cách.
- Màn Giúp con: nhãn "Đã gửi" đứng một mình, không rõ gửi gì.
- Hộp "Cần ba mẹ" vẫn dùng chữ "An  đang" có hai dấu cách (tên bé bọc riêng).
- Ảnh chụp cả trang cho thấy thanh điều hướng đè lên nội dung; đây có thể là hiện tượng của ảnh toàn trang, chưa kiểm khi cuộn thật.

Giới hạn: trạng thái "đã trả lời bước quyền" và "chọn dùng chung" nằm trong `localStorage` của máy, xóa dữ liệu trình duyệt thì quay lại bước quyền. Nhãn mới chỉ áp cho phía ba mẹ. Chữ 200% mới kiểm ở bước thiết bị máy riêng. Chưa đo "hiểu trong 10 giây" và "thiết lập dưới 2 phút" với phụ huynh thật. PH21–PH26 không làm.

Kết luận người duyệt: PH06–PH20 đã triển khai đúng hướng bản review và các màn quan sát được đạt yêu cầu ít chữ, một CTA chính; đủ để đưa vào buổi thử có người quan sát. Chưa đủ để kết luận phụ huynh mới tự thiết lập được (cần B01e).

## Vòng 26 — sửa theo review của Astra (`danh-gia-codex-hanh-trinh-ph-vong26.md`, mục 2 và 5)

Phạm vi: dữ liệu giả, một agent sửa, chưa có phụ huynh thật thử, chưa thử bằng hai thiết bị thật. Không đổi bảng màu, điều hướng, bố cục Giao việc.

| Lỗi | Đã sửa thế nào | Kiểm |
|---|---|---|
| P0: “Lưu lựa chọn” / “Để tất cả tắt” chỉ gửi quyền bật, tắt lại không thu hồi trên máy chủ | `bat-dau/page.tsx` so lựa chọn với trạng thái máy chủ (`consentPatch` trong `lib/onboarding.ts`) và gửi CẢ bật lẫn tắt qua `store.setConsent` -> `PATCH /api/consent/:childId` (đường có sổ cái, audit, tăng epoch, hủy việc nền; không thêm cơ chế mới). “Để tất cả tắt” dùng cùng đường, chỉ sang bước thiết bị khi máy chủ ghi xong | Test máy chủ (`server-child-account.test.ts`): tắt một quyền, rồi tắt hết, GET gia đình thấy tắt. E2E: quay lại, tắt hết, tải lại, API gia đình và sổ đồng ý đều thấy 3 quyền tắt; tắt riêng “ảnh” rồi Lưu chỉ thu hồi ảnh (360 và 390) |
| P1a: tải lại sau lưu một phần nhảy sang thiết bị; storage mất/chặn | `stepFor` chỉ trả bước 4 khi cờ “đã trả lời” có, mà cờ chỉ đặt sau khi máy chủ ghi đủ. Không có cờ (gián đoạn, storage mất/bị chặn) thì về bước quyền và hiện đúng trạng thái máy chủ để ba mẹ xác nhận | `onboarding.test.ts` (partial, storage ném lỗi, cờ theo hồ sơ); E2E lưu một phần rồi tải lại, và ca `localStorage` bị chặn |
| P1b: hồ sơ trùng khi mất mạng sau POST | `store.createChild` nhớ hồ sơ vừa tạo (id, biệt danh, tuổi, phiên); thử lại cùng nội dung dùng lại id đó, không POST lần hai | E2E chặn `GET /api/family` sau POST, báo lỗi, bỏ chặn, thử lại: vẫn 1 hồ sơ |
| P1c: khẳng định “Chưa lưu quyền nào” khi không hỏi lại được | Hỏi lại gia đình lỗi thì nói “Chưa xác định được quyền nào đã lưu. Bấm lại để thử lại.” | E2E chặn PATCH và GET gia đình |
| P1d: máy riêng chưa có tài khoản vẫn hiện hướng dẫn đăng nhập | `useDeviceWay` trả thêm `account`; `DeviceGuide` chỉ hiện khi tài khoản tồn tại; màn giao việc xong hiện “Tạo tài khoản cho [tên]” nếu chưa có | E2E hai kích thước |
| P1e: địa chỉ localhost | `DeviceGuide` cảnh báo ngắn khi origin là localhost/127.x/::1: “Máy khác không mở được địa chỉ này. Mở bằng địa chỉ mạng của máy này.” | E2E (chạy trên localhost) |
| P2 | Khoảng cách “Tìm hiểu thêm”; nút Quay lại ở bước quyền; focus về tiêu đề khi đổi bước; Giúp con: một vùng gửi dùng chung `message`, phản hồi “Đã gửi lời nhắn cho [tên]”; thiết bị riêng chưa tài khoản chỉ một nút chính, tiêu đề “Thời gian dùng mỗi lần”; “Xem trước” ở Hôm nay trống hạ thành nút phụ; placeholder PIN không giãn chữ; bỏ dấu cách thừa “An  đang” | E2E |

Kết quả chạy trên bản build cuối (`LAC_DIST_DIR=.next-v`): `npm run typecheck` sạch; `npm test` 377 đạt, 0 lỗi; 26/26 file e2e Python trong `web/e2e` đạt (`phu_huynh_moi` 168/168, `parent_ux` 152/152, `text200` 211/211, `ux_it_chu_hoi_bai` 270/270, v.v.). `phu_huynh_moi` có thêm ca hồi quy: đổi ý tắt quyền, mất mạng sau POST, chặn storage, lưu một phần, máy riêng chưa tài khoản, chữ 200% cho các bước hồ sơ, quyền, thiết bị (360 và 390).

Giới hạn còn lại:
- Chống trùng hồ sơ chỉ ở client (mất khi tải lại trang giữa lúc lỗi; khi đó danh sách máy chủ có hồ sơ và luồng khôi phục dùng lại nó). Chưa có khóa idempotency phía máy chủ.
- Cờ “đã trả lời quyền” và “chọn dùng chung” vẫn ở `localStorage`; “Để tất cả tắt” khi chưa cấp quyền nào không để lại dấu vết trên máy chủ, nên máy khác hoặc storage bị xóa sẽ hỏi lại bước quyền (không tạo dữ liệu sai).
- Bước quyền có nút Quay lại về hồ sơ của bé (danh sách hồ sơ), không sửa lại biệt danh tại chỗ.
- Số đo độ dài bước thiết bị máy riêng đã tài khoản trừ chiều cao cảnh báo localhost (chỉ xuất hiện khi thử trên máy này).
- Chưa kiểm thanh điều hướng che “Sửa việc” khi cuộn thật, chưa đo lại “Giúp con” sau khi gửi, chưa thử với phụ huynh thật.

---

## Kiểm lại của người duyệt sau Vòng 26 (Claude, 2026-12-23)

Nguồn lỗi: Astra vòng 26 (`danh-gia-codex-hanh-trinh-ph-vong26.md`, 7,5/10) phát hiện lỗi P0 mà bản đánh giá cuối ở trên đã bỏ sót: "Để tất cả tắt" không thu hồi quyền trên máy chủ.

Đã tự kiểm: `npm run typecheck` sạch; `npm test` 376 đạt, 1 bỏ qua (bài kiểm bundle cần bản build), 0 lỗi (trước vòng này: 371). Đã đọc mã sửa P0: `savePerms` trong `bat-dau/page.tsx` dùng `consentPatch(want, have)` nên gửi cả quyền bật lẫn tắt qua `setConsent`, chỉ đánh dấu đã trả lời và sang bước thiết bị sau khi máy chủ xác nhận; lỗi lưu một phần hỏi lại máy chủ để nói đúng quyền nào đã lưu, và nói "chưa xác định được" nếu không hỏi được. Có test máy chủ mới `server-child-account.test.ts` (thu hồi quyền).

Chưa tự kiểm lại: 26 bộ e2e (agent báo đạt hết trên cùng một bản build, `phu_huynh_moi` 168 ca); chưa chạy Astra lại sau vòng 26.

Giới hạn còn lại: chống hồ sơ trùng chỉ ở phía trình duyệt (chưa có khóa idempotency ở máy chủ); cờ "đã trả lời quyền" và "dùng chung" vẫn ở `localStorage`; nút Quay lại ở bước quyền về danh sách hồ sơ; chưa kiểm khi cuộn thật thanh điều hướng có che "Sửa việc"; chưa thử hai thiết bị thật; chưa thử phụ huynh thật.

---

## Vòng 27 — sửa theo review của Astra (`danh-gia-codex-hanh-trinh-ph-vong27.md`, mục 2 và 5)

Phạm vi: dữ liệu giả, một agent sửa, chưa có phụ huynh thật thử, chưa thử bằng hai thiết bị thật. Reader ảnh là việc B/C; chỉ dùng điểm nối `readerReady` (`lib/reader.ts`). Quyền và đồng ý vẫn là bất biến phía máy chủ.

| Lỗi | Đã sửa thế nào | Kiểm |
|---|---|---|
| P0: tắt hết khi trạng thái quyền cục bộ cũ bỏ qua PATCH | `savePerms` (`bat-dau/page.tsx`) bỏ cờ “đã trả lời”, đọc trạng thái thật từ máy chủ; đọc lỗi (không chắc) thì `consentPatch(want, null)` gửi tường minh cả ba giá trị (idempotent). `store.setConsent`: mọi PATCH 2xx là xác nhận khớp; lần đọc lại lỗi sau đó không còn báo lỗi giả, áp giá trị vừa xác nhận vào hồ sơ cục bộ | Test đơn vị `consentPatch(…, null)`; e2e (f): PATCH một phần thành công + mọi GET gia đình lỗi, rồi “Để tất cả tắt” -> máy chủ tắt cả ba, chỉ sang bước thiết bị sau đó |
| P1a: cờ “đã trả lời” không xóa khi sửa lại | `clearPermsAnswered` (`lib/onboarding.ts`) gọi khi bắt đầu lưu và khi Quay lại bước quyền | Test đơn vị (kể cả storage bị chặn); e2e (g): lưu xong -> quay lại -> lưu lỗi một phần -> tải lại vẫn ở bước quyền |
| P1b: hồ sơ trùng khi mất phản hồi POST | Máy chủ: cột `children.create_key` + chỉ mục duy nhất (gia đình, khóa), migration `910_child_create_key.sql` (đã `npm run db:gen`); `POST /api/family/children` nhận header `Idempotency-Key`: cùng nhà + khóa + nội dung -> 200 hồ sơ cũ, khác nội dung -> 409 `idempotency_conflict`. Client giữ một khóa cho mỗi cặp (biệt danh, tuổi) tới khi thành công | `tests/server-create-child-key.test.ts` (4 ca, gồm gọi route); e2e (e2): chặn/làm rơi phản hồi của CHÍNH POST (`route.fetch()` rồi `abort()`), hai lần gửi cùng một khóa, vẫn đúng 1 hồ sơ; OpenAPI đã cập nhật |
| P1c: tóm tắt quyền hứa sai | `abilityLines(consent, readerOk)` (bảng 8 tổ hợp quyền x Reader). Thiếu Hướng dẫn: “Chưa hỏi bài được”, không nói “nhập chữ”; ảnh chỉ “Chụp ảnh đề bài” khi Hướng dẫn + Ảnh + Reader sẵn sàng, Reader chưa có thì “Chụp ảnh đề sắp có, hiện con nhập đề bằng chữ”. Trang chào, xem trước, thẻ “Hỏi bài bằng ảnh” dùng câu trung tính hoặc “Sắp có” khi `readerReady` tắt, như cũ khi bật. Hôm nay trống vốn không nhắc chụp | Test đơn vị duyệt đủ 16 tổ hợp; e2e kiểm bản build mặc định (Reader tắt). Nhánh Reader bật chỉ có test đơn vị (cần build `NEXT_PUBLIC_LAC_READER=1`, chưa chạy) |
| P1d: lỗi tải tài khoản bị hiểu là chưa có; localhost | `useDeviceWay` trả thêm `error` và `retry`; màn giao việc xong báo “Chưa tải được thông tin tài khoản…” kèm “Thử tải lại”, không hiện “Tạo tài khoản”. `DeviceGuide` ở localhost không hiện nút sao chép, chỉ giải thích cách mở bằng địa chỉ mạng dạng `192.168.x.x` cùng Wi-Fi | e2e: chặn GET tài khoản của bé đã có tài khoản -> thông báo lỗi + thử lại -> “Xem cách … đăng nhập”; localhost không có “Sao chép địa chỉ” |
| P2 | “Tìm hiểu thêm” cao >= 44px (thu gọn đệm thẻ quyền để “Lưu lựa chọn” vẫn trong màn 360x780); xem trước thêm “Cảnh trước”; tuổi không chọn sẵn, “Tạo hồ sơ” khóa kèm nhãn “Chọn tuổi của bé để tiếp tục”; Quay lại ở bước quyền mở màn xem hồ sơ vừa tạo (Tiếp tục / Mở mục Hồ sơ), không ra danh sách | e2e tương ứng |

Kết quả trên bản build cuối (`LAC_DIST_DIR=.next-v`): `npm run typecheck` sạch; `npm test` 384 đạt, 0 lỗi; 25/25 file `web/e2e/*.e2e.py` chạy tuần tự đều thoát 0, 0 FAIL (`phu_huynh_moi` 209/209, `ux_it_chu_hoi_bai` 270, `text200` 211, `parent_ux` 152, tổng khoảng 1.391 kiểm). Không sửa gì sau lần build này. Đã `git checkout` `tsconfig.json`, `next-env.d.ts`, xóa `.next-v`.

Giới hạn còn lại:
- Sửa biệt danh/tuổi tại chỗ vẫn chưa có (chưa có API sửa tuổi cho client); màn “Hồ sơ của …” chỉ xem và dẫn tới mục Hồ sơ.
- Cờ “đã trả lời quyền” và “chọn dùng chung” vẫn ở `localStorage`.
- Chưa đo lại “Giúp con” sau khi gửi, chưa kiểm cuộn thật với thanh điều hướng, chưa thử với phụ huynh thật hay hai thiết bị thật; localhost vẫn chỉ cảnh báo, chưa có cách ghép máy tự động (QR: PH25 đề xuất).
- Khi Reader bật (`NEXT_PUBLIC_LAC_READER=1`) chưa chạy e2e cho các câu hứa chụp ảnh.

---

## Kiểm lại của người duyệt sau Vòng 27 và điểm Astra vòng 28 (Claude, 2026-12-23)

Tự kiểm: `npm run typecheck` sạch; `npm test` 383 đạt, 1 bỏ qua (bài kiểm bundle cần bản build), 0 lỗi (agent báo 384/384 trên bản build); đã đọc `consentPatch(want, null)`, `clearPermsAnswered`. Chưa tự chạy lại 25 bộ e2e (agent báo đạt hết trên cùng một bản build).

Astra vòng 28 (`danh-gia-codex-hanh-trinh-ph-vong28.md`): **8,2/10** — PH06–PH20 có 11 đạt, 4 một phần, 0 chưa đạt; đủ để thử có quan sát với dữ liệu giả; chưa cho gia đình tự dùng không giám sát. Lịch sử điểm hành trình phụ huynh: 7,5 (vòng 26) → 8,0 (vòng 27) → 8,2 (vòng 28).

Còn lại theo Astra (chưa sửa, đề xuất "Vòng 29"):
- P0 (suy ra từ mã, chưa tái hiện): `savePerms` chưa khóa ngay từ lần đọc đầu; bấm "Lưu" rồi "Để tất cả tắt" liên tiếp lúc mạng chậm có thể để máy chủ giữ quyền bật.
- P1: khóa tạo hồ sơ giữ bằng `useRef` nên mất khi reload (POST mất phản hồi + reload `?them=1` + nhập lại có thể tạo trùng); `DeviceWay` có thể ghi đè lựa chọn "dùng chung" bằng "máy riêng"; localhost vẫn hiện ô URL không dùng được; câu "dùng được sau khi bật Hướng dẫn" khi quyền ảnh bật mà Hướng dẫn tắt và Reader chưa sẵn sàng.
- P2: đo chữ/chiều cao sau gửi; chữ 200% toàn hành trình (e2e hiện chỉ kiểm tràn ngang và sự tồn tại nút); sửa tuổi tại chỗ.

Quyết định đề xuất: dừng vòng sửa UX diện rộng; xử lý P0 ở Vòng 29 rồi chuyển sang thử có quan sát với khoảng 5 phụ huynh mới (dữ liệu giả, đồng ý phù hợp) — khoảng trống mà 384 test tự động không trả lời được.

---

## Vòng 29 (Claude, 2026-12-23) — sửa theo Astra vòng 28

| Mục | Thay đổi | Kiểm chứng |
|---|---|---|
| P0 lưu quyền chồng nhau | `savePerms` (`bat-dau/page.tsx`) khóa đồng bộ bằng `useRef` ngay khi bắt đầu, kể cả lúc chờ `api.family()`. Lần bấm thứ hai trong lúc chờ không chạy chồng mà được xếp hàng (chỉ giữ lựa chọn cuối) và chạy sau khi lần trước xong; công tắc bị khóa khi đang lưu | e2e `perms_overlap` (360 và 390): giữ GET/PATCH lại như mạng chậm, bấm “Lưu lựa chọn” rồi “Để tất cả tắt” và ngược lại; thứ tự yêu cầu không chồng, máy chủ và công tắc = lựa chọn cuối |
| P1a khóa tạo hồ sơ | `createChild` (`store.tsx`) lưu khóa chưa hoàn tất trong `sessionStorage` theo gia đình + biệt danh + tuổi, bỏ khi thành công hoặc đăng xuất; khóa cũ giữ qua tải lại nên máy chủ trả hồ sơ đã có (đối soát ở máy chủ bằng chính khóa) | e2e `create_reload`: POST mất phản hồi, tải lại `?them=1`, nhập lại cùng thông tin: đúng 1 hồ sơ, hai lần gửi cùng khóa; đổi thông tin thì tạo được hồ sơ thứ hai |
| P1b thiết bị | `useDeviceWay`: `savedWay` (lựa chọn mới nhất) đứng trước “bé đã có tài khoản”. `DeviceGuide` trên localhost chỉ còn cảnh báo và cách mở bằng địa chỉ mạng; ô địa chỉ và ba bước đăng nhập ẩn | e2e: bé có tài khoản + chọn dùng chung -> “Giao máy cho”; localhost không có ô địa chỉ/`ol`; địa chỉ `lac.localhost` (không phải localhost) có địa chỉ, ba bước, nút sao chép |
| P1c câu hứa về ảnh | `abilityLines`: Reader chưa sẵn sàng thì ảnh không bao giờ “dùng được sau khi bật Hướng dẫn”; thêm `photoCardLine`: Hướng dẫn tắt thì thẻ ảnh nói “Sắp có. Chưa dùng được.”, không nói “bé gõ đề bằng chữ” | Test đơn vị đủ 16 tổ hợp (3 quyền x Reader); e2e cập nhật câu chữ |
| P2a chữ 200% | `big()` (`phu_huynh_moi.e2e.py`): nút nhìn thấy đủ, `elementFromPoint` không bị che (giữa khung và khi cuộn tới đáy), click thử của Playwright; chạy trên chào, hồ sơ, quyền, thiết bị, thành công, xem trước ở 360 và 390 | Đạt, không phải sửa giao diện |
| P2b Giúp con sau gửi | Đo thật: 59 từ giao diện (+7 nội dung), cao 1.073 px (ngân sách 60 từ, 1.266 px). Bản đầu đo 63 từ: rút “Đã gửi lời nhắn cho An” thành “Đã gửi cho An”, “Xem các bước còn lại” thành “Xem các bước”, danh sách lời nhắn đã gửi còn 1 dòng. Sau gửi focus trở lại ô nhắn (trước đó rơi về `<body>` vì nút bị khóa lúc gửi). Phần tử tương tác cuối không bị thanh điều hướng che khi cuộn thật | e2e (phu_huynh_moi) |
| P2c máy riêng | Chưa có tài khoản: “Tạo tài khoản” là CTA chính duy nhất; “Giao việc đầu tiên” và “Vào Hôm nay” là ghost | e2e |

Cần sửa vì test mới lộ ra: `parent_ux.e2e.py` ca 6 kiểm địa chỉ máy riêng; trên localhost nay kiểm cảnh báo thay vì ô địa chỉ.

Kết quả trên bản build cuối (`LAC_DIST_DIR=.next-v`): `npm run typecheck` sạch; `npm test` 385 đạt, 0 lỗi; `phu_huynh_moi` 335/335 và các file e2e Python khác chạy tuần tự trên cùng bản build (25/25 file thoát 0, 0 FAIL).

Chưa làm: sửa tuổi/biệt danh tại chỗ; cờ quyền và lựa chọn thiết bị vẫn ở `localStorage`; chưa thử với phụ huynh thật; Reader bật chưa có e2e; ghép máy tự động (QR) chưa có.


---

## Kiểm lại của người duyệt sau Vòng 29 và điểm Astra vòng 29 (Claude, 2026-12-23)

Tự kiểm: `npm run typecheck` sạch; `npm test` 384 đạt, 1 bỏ qua (bài kiểm bundle cần bản build), 0 lỗi (agent báo 385/385 trên bản build). Chưa tự chạy lại 25 bộ e2e (agent báo đạt hết, `phu_huynh_moi` 335 ca).

Astra vòng 29 (`danh-gia-codex-hanh-trinh-ph-vong29.md`): **8,5/10** — 12 đạt, 3 một phần, 0 chưa đạt; đồng ý đưa đi thử với 5 phụ huynh mới có quan sát, dữ liệu giả; chưa cho tự dùng không giám sát; "chưa cần thêm tính năng hay thiết kế lại toàn bộ giao diện". Lịch sử điểm: 7,5 → 8,0 → 8,2 → 8,5.

Còn lại theo Astra (đề xuất cho vòng sau hoặc trước buổi thử tự do):
- P1.1: khi "Để tất cả tắt" lỗi PATCH giữa chừng, giao diện chưa chuyển lựa chọn hiển thị sang toàn tắt nên bấm "Lưu lựa chọn" thử lại có thể cấp lại quyền vừa thu hồi; `saveOnce` đọc theo `childId` nhưng `setConsent` ghi theo `activeChildId` (nguy cơ ghi nhầm bé khi hồ sơ đang hoạt động đổi giữa chừng; cần test tái hiện).
- P1.2: khóa chống trùng ở `sessionStorage`; chặn storage + mất phản hồi + reload vẫn có nguy cơ trùng ở luồng thêm bé.
- P1.3: `isLocalHost` chưa nhận `*.localhost`.
- P2: sửa hồ sơ tại chỗ; giảm trọng lượng các lối phụ ở Hôm nay trống và màn giao xong; chữ 200% còn dùng `click(trial=True)`.


---

## Vòng 30 (Claude, 2026-12-23) — sửa theo Astra vòng 29

| Mục | Thay đổi | Kiểm chứng |
|---|---|---|
| P1.1a thử lại sau thu hồi dở | `savePerms` (`bat-dau/page.tsx`): lưu lỗi thì công tắc hiển thị đúng lựa chọn người dùng vừa muốn (vd. “Để tất cả tắt” = toàn tắt), nên “Lưu lựa chọn” thử lại gửi lại “tắt”, không cấp lại quyền vừa thu hồi | e2e `retry_after_partial_revoke`: PATCH thứ hai lỗi, máy chủ còn một quyền bật, công tắc hiện toàn tắt, thử lại thì máy chủ tắt cả ba (360 và 390) |
| P1.1b ghi quyền theo id tường minh | `setConsent(patch, childId?)` (`store.tsx`) ưu tiên id truyền vào; `saveOnce` truyền `childId` của bé đang thiết lập, không đọc `activeChildId` đang có thể đổi | Test wiring (đọc mã nguồn) + e2e: bé khác nguyên ba quyền bật. Chưa có test tái hiện đổi hồ sơ hoạt động giữa chừng ở mức trình duyệt (cần React harness; ghi rõ chưa làm) |
| P1.2 mất khóa chống trùng | `findUnfinishedTwin` (`onboarding.ts`) + `hasCreateKey` (store): khi không còn khóa của lần tạo trước, trước khi tạo đối chiếu `GET /api/family`; có hồ sơ y hệt (biệt danh, tuổi) chưa trả lời quyền và chưa quyền nào bật thì hỏi “Dùng hồ sơ [tên] đã có?” (dùng lại / “Không, tạo hồ sơ mới”). Còn khóa thì vẫn dùng đường idempotency cũ, không hỏi | 3 test đơn vị + e2e `lost_key_reconcile` (chặn riêng khóa `lac-ck-*`, mất phản hồi POST, tải lại, nhập lại: hỏi, vẫn 1 hồ sơ; chọn dùng lại sang bước quyền; chọn tạo mới thì có hồ sơ thứ hai) |
| P1.3 localhost | `isLocalHost` (nay ở `lib/onboarding.ts`) nhận `*.localhost`, `127.x`, `::1`, `0.0.0.0` | Test đơn vị. E2e không dùng `lac.localhost` nữa: dùng tên máy giả `may-lac.lan.test` ánh xạ về 127.0.0.1 bằng `--host-resolver-rules` |
| P2 lối phụ | Hôm nay trống: chỉ “Giao việc đầu tiên” là nút chính, “thử hỏi bài” và “xem trước” là ghost. Màn giao xong: “Xem việc” (khi đã chọn thiết bị) và “Về Hôm nay” là ghost | e2e hiện có |
| P2 chữ 200% | Bỏ `click(trial=True)`. CTA an toàn được bấm thật và kiểm màn đích/trạng thái đổi (thiết bị: “Vào Hôm nay”, “Giao việc đầu tiên”; xem trước: “Cảnh sau”, “Quay lại”; màn giao xong: “Giao máy cho An”). Nút khóa không tính là đạt (chỉ ghi chú). Nút ghi dữ liệu (Lưu lựa chọn, Để tất cả tắt, Tạo tài khoản, Tạo hồ sơ) và trang chào chưa bấm thật ở 200% vì rời màn không quay lại được | e2e |

Phát hiện khi viết e2e: server production đặt cookie `Secure`, nên mở bằng http ở địa chỉ không phải localhost (IP Wi-Fi thật) thì Chrome không giữ phiên và không đăng nhập được. E2e phải thêm `--unsafely-treat-insecure-origin-as-secure` cho tên máy giả. Việc đưa máy của bé vào qua http trong mạng nội bộ cần HTTPS hoặc chỉnh cookie khi triển khai; chưa xử lý, cần quyết định.

Chưa làm: sửa biệt danh/tuổi tại chỗ ở màn “Hồ sơ của …”. `PATCH /api/family/children/:id` đã có nhưng chỉ nhận `nickname` và `ageBand` (8–9 hoặc 10–12), không nhận tuổi chính xác; sửa tuổi sẽ đổi sai tuổi, và client chưa có hàm gọi. Chưa thử hai máy thật cùng Wi-Fi; chưa thử với phụ huynh thật.

Kết quả trên bản build cuối (`LAC_DIST_DIR=.next-v`, tự chạy): `npm run typecheck` sạch; `npm test` 388 đạt, 0 lỗi; 25 bộ e2e Python chạy tuần tự đều đạt (`phu_huynh_moi` 331/331, `text200` 211/211, `ux_it_chu_hoi_bai` 270/270, `parent_ux` 152/152 và các bộ còn lại). Số này xác nhận hành vi đã kiểm thử, chưa chứng minh phụ huynh thật thấy dễ dùng.


---

## Kiểm lại của người duyệt sau Vòng 30 và điểm Astra vòng 30 (Claude, 2026-12-23)

Tự kiểm: `npm run typecheck` sạch; `npm test` 387 đạt, 1 bỏ qua (bài kiểm bundle cần bản build), 0 lỗi (agent báo 388/388 trên bản build). Đã xác nhận `server/auth/crypto.ts:59`: cookie phiên chỉ có `Secure` khi `NODE_ENV=production`. Chưa tự chạy lại 25 bộ e2e.

Astra vòng 30 (`danh-gia-codex-hanh-trinh-ph-vong30.md`): **8,3/10** (vòng 29: 8,5) — 12 đạt, 3 một phần, 0 chưa đạt. Điểm giảm nhẹ vì Astra đọc thêm các nhánh lỗi mới của mã vòng 30, không phải vì hồi quy đã biết. Lịch sử: 7,5 → 8,0 → 8,2 → 8,5 → 8,3.

Cho phép: thử có quan sát với 5 phụ huynh mới, dữ liệu giả, kịch bản DÙNG CHUNG một điện thoại. Chưa cho: nhánh máy riêng qua HTTP; thử không giám sát.

Còn lại (đọc mã, chưa tái hiện bằng trình duyệt):
- P1 triển khai: hướng dẫn mở `http://192.168.x.x` nhưng production đặt cookie `Secure` nên phiên không giữ được trên http địa chỉ mạng — cần HTTPS hoặc quyết định cấu hình triển khai (quyết định của chủ dự án, chưa xử lý).
- P1: `api.family()` lỗi bị bắt thành `null` rồi vẫn tạo hồ sơ (có thể trùng); dùng lại hồ sơ tìm được nhưng chưa cập nhật danh sách trong store; sau PATCH lỗi vẫn báo lỗi dù đọc lại thấy quyền đã khớp.
- P2: cờ trả lời quyền/thiết bị ở `localStorage`; nút "Tạo hồ sơ" cũ vẫn hiện cạnh câu hỏi dùng lại; sửa hồ sơ tại chỗ (API chỉ nhận ageBand, không nhận tuổi chính xác); điều hướng không khóa khi đang ghi quyền; 200% chưa bấm thật các thao tác ghi.

Nhận định người duyệt: các vòng sửa tiếp theo chỉ tìm thêm nhánh lỗi hiếm (mất mạng + mất khóa + reload đồng thời) và không còn tăng điểm đáng kể; khoảng trống chính là quan sát người dùng thật (B01e) và hai thiết bị thật.


---

## Vòng 31 (Claude, 2026-12-23) — sửa theo Astra vòng 30

| Mục | Thay đổi | Kiểm chứng |
|---|---|---|
| P1.2a không tạo trùng khi không đối chiếu được | `makeProfile` (`bat-dau/page.tsx`): mất khóa chống trùng mà `GET /api/family` lỗi thì DỪNG, hiện “Chưa kiểm tra được hồ sơ đã có. Thử lại.”, không gửi POST; bấm lại khi hết lỗi thì tạo đúng một hồ sơ | e2e `round31` (0 POST, 0 hồ sơ khi GET lỗi; thử lại -> 1 hồ sơ). Test cũ “mất mạng sau POST” sửa lại: GET đối chiếu chạy được, chỉ GET SAU POST bị chặn (kịch bản cũ chính là điều đã bị thay đổi có chủ đích) |
| P1.2b dùng lại không reload | `useTwin` gọi `refreshFamily()` (nay trả danh sách con hoặc null) trước khi sang bước quyền; không tải được thì báo “Chưa mở được hồ sơ đã có. Thử lại.”, hồ sơ không còn thì báo | e2e: hồ sơ tạo bằng API sau khi trang đã mở, chọn dùng lại không tải lại -> đủ tiêu đề, 3 công tắc, nút Lưu |
| P1.2c | Khi hỏi dùng lại, nút “Tạo hồ sơ” cũ ẩn (còn “Dùng hồ sơ [tên] đã có” và “Không, tạo hồ sơ mới”); đổi biệt danh hoặc tuổi xóa gợi ý | e2e |
| P1.3 | Sau PATCH lỗi/mất phản hồi, đọc lại; mọi quyền đã khớp (`unsavedKeys` rỗng) thì coi là đã lưu: sang bước thiết bị, không báo lỗi, không còn câu “Chưa lưu: .” rỗng. Nút Quay lại và Thoát khóa khi đang ghi quyền | Test đơn vị `unsavedKeys`; e2e: PATCH tới máy chủ nhưng mất phản hồi -> không lỗi giả, đúng 1 PATCH (không cấp lại); khóa nút khi PATCH chậm |
| P1.1 cookie Secure | KHÔNG đổi mặc định (production vẫn `Secure`). Thêm `LAC_INSECURE_COOKIES=1` (mặc định tắt) bỏ `Secure`; bật thì `instrumentation.ts` in cảnh báo lớn một lần khi khởi động và `/api/health` trả `insecureCookies: true` | `tests/server-insecure-cookies.test.ts` (mặc định Secure; bật cờ thì không; giá trị khác “1” vẫn Secure; health; cảnh báo) |
| `DeviceWay` | Máy riêng ở địa chỉ http không phải localhost: bước 1 thành “Mở địa chỉ trên máy của … (cần HTTPS).” (câu dài hơn làm màn máy riêng vượt 1,5 màn ở 360 px; chế độ thử mạng nhà chỉ ghi ở tài liệu) | e2e độ dài màn máy riêng vẫn ≤ 1,5 màn |
| P2 sửa biệt danh | Màn “Hồ sơ của …”: “Sửa biệt danh” -> “Lưu biệt danh”, dùng `PATCH /api/family/children/:id` có sẵn (thêm hàm client `api.renameChild`, không thêm API). **Chỉ biệt danh**: tuổi chính xác không sửa được vì máy chủ chỉ nhận nhóm tuổi | e2e: máy chủ và tiêu đề đổi, tuổi giữ nguyên |

### Hai thiết bị thật: cách chạy

- Khuyến nghị khi triển khai thật: HTTPS (cookie `Secure` giữ nguyên). Không bật công tắc dưới đây.
- Chỉ để thử trong mạng nhà, dữ liệu giả, hai máy cùng Wi-Fi: `cd web && npm run build && LAC_INSECURE_COOKIES=1 npm start -- -H 0.0.0.0`, rồi mở `http://IP-LAN:3000` trên cả hai máy. Máy chủ in cảnh báo lớn; `GET /api/health` trả `insecureCookies:true`. Cookie không Secure có thể bị nghe lén trên mạng không tin cậy: không dùng ngoài mạng nhà, không nhập dữ liệu thật.

Chưa làm: lưu cờ “đã trả lời quyền” và lựa chọn thiết bị ở máy chủ (P2 Astra, vẫn `localStorage`); chữ 200% với bàn phím ảo và thiết bị thật; thử hai máy thật (chưa có bằng chứng, chỉ có cách chạy).

Kết quả trên bản build cuối (`LAC_DIST_DIR=.next-v`): `npm run typecheck` sạch; `npm test` 394 đạt, 0 lỗi; 25/25 bộ e2e Python chạy tuần tự đều thoát 0, `phu_huynh_moi` 344/344 (có 12 ca mới của vòng 31). Quá trình: bản đầu thêm dòng ghi chú HTTPS riêng làm màn máy riêng vượt 1,5 màn ở 360 px (1,55) nên rút thành “(cần HTTPS)” nối vào bước 1, không nới ngân sách. Bài “mất mạng sau POST” cũ được sửa cho khớp hành vi mới (GET đối chiếu phải chạy được trước khi tạo). Chưa thử trên hai máy thật, chưa có phụ huynh thật.

### Kiểm lại của người duyệt (Claude) sau vòng 31

- Tôi tự chạy lại: `npm run typecheck` sạch; `npm test` 394 test, 393 đạt, 0 lỗi, 1 bỏ qua (bài bundle cần build). Chưa tự chạy lại e2e; số 25/25 bộ là của agent.
- Astra vòng 31 (`danh-gia-codex-hanh-trinh-ph-vong31.md`): **8,6/10**, 12 đạt, 3 một phần, 0 chưa đạt. Phán quyết: cho thử có quan sát 5 phụ huynh mới, dữ liệu giả, một điện thoại dùng chung; chưa duyệt thử không giám sát hay triển khai thật.
- Còn mở: P1.1 bấm lặp "Tắt hết" khi GET/PATCH chậm (cần khóa nút/ghi rõ), `DeviceWay` chưa khớp cấu hình HTTPS thật (cần hai điện thoại thật), tiến độ thiết lập còn ở `localStorage`, sửa tuổi, e2e thao tác ghi ở chữ 200%.
- Khoảng trống lớn nhất vẫn là B01e (người thật) và hai thiết bị thật; không thể đóng bằng mã.

---

## Vòng 32 (Claude, 2026-12-23) — P1.1 bấm lặp bước quyền, P2.2 sửa tuổi

| Mục | Thay đổi | Kiểm chứng |
|---|---|---|
| P1.1 | Chọn KHÓA thay vì xếp hàng ngầm (thay thiết kế vòng 29). `savePerms` bỏ qua lần bấm khi đang lưu (khóa đồng bộ bằng ref, xóa `queued`). Đang lưu thì ba công tắc, “Lưu lựa chọn” và “Để tất cả tắt” đều khóa; nút vừa bấm đổi nhãn “Đang lưu…”; công tắc hiện ngay lựa chọn đang lưu (“Để tất cả tắt” tắt công tắc tức thì). Muốn đổi ý thì bấm lại SAU khi lưu xong. Quyền vẫn mặc định tắt và nằm ở máy chủ | Test wiring `onboarding.test.ts`. e2e `perms_overlap` viết lại: GET/PATCH bị giữ, kiểm cả hai nút và ba công tắc bị khóa, ép `click()` bằng JS và Enter không sinh yêu cầu thứ hai, đúng 1 GET trước khi ghi, số PATCH = số quyền đổi, máy chủ = lựa chọn của lần bấm đầu, bấm lại sau khi xong thì đổi đúng; thêm ca “Để tất cả tắt” khi mạng chậm + bấm lặp rồi tải lại vẫn tắt hết |
| P2.2 sửa tuổi | KHÔNG làm. `PATCH /api/family/children/:id` chỉ nhận `ageBand` là “8–9” hoặc “10–12” và đặt tuổi đại diện (9 hoặc 10) khi đổi nhóm; không nhận tuổi chính xác. Cho sửa qua nút sẽ âm thầm đổi tuổi 12 thành 10 hoặc 11 thành 10, lệch nội dung theo tuổi, nên không thêm `api.renameChild`-kiểu hàm cho tuổi. Không thêm API server (đúng giới hạn). Nhập sai tuổi hiện vẫn sửa bằng xóa hồ sơ ở mục Hồ sơ rồi tạo lại | Test `onboarding.test.ts` khẳng định trang và `api.ts` không dùng `ageBand` |

Thay đổi hành vi có chủ đích: bài e2e vòng 28 “bấm lần hai khi lần đầu chưa xong, trạng thái cuối = lựa chọn cuối” không còn đúng (nút bị khóa, không bấm được lần hai); thay bằng các ca khóa ở trên, không bỏ ca nào mà không thay.

Kết quả: xem mục “Kết quả vòng 32” ở cuối (typecheck, `npm test` 413 đạt/0 lỗi/0 bỏ qua; `phu_huynh_moi` 362/362). Cùng lượt có sửa “Hành trình của con” (xem `hanh-trinh-cua-con.md`, mục Vòng 32).

### Kết quả vòng 32 (chạy thật, bản build `LAC_DIST_DIR=.next-v`)

`npm run typecheck` sạch; `npm test` 413 đạt, 0 lỗi, 0 bỏ qua. e2e chạy lần lượt, cổng 3499: `phu_huynh_moi` 362/362, `text200` 211/211, `parent_ux` 152/152, `progress_ux` 36/36, `hanh_trinh` 34/34. Lần chạy `phu_huynh_moi` đầu có 4 ca lỗi do cách đếm yêu cầu của chính ca mới (có GET làm mới sau PATCH và 3 PATCH khi thu hồi ba quyền) và một lỗi script sau khi tải lại (trang về bước thiết bị); đã sửa ca kiểm cho đúng hành vi, không đổi mã sản phẩm. Chưa chạy: `scripts/harness.py`, các e2e khác, thiết bị thật.
