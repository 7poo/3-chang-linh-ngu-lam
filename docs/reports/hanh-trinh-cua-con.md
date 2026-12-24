# Hành trình của con, giai đoạn 1 (TB01–TB08), báo cáo dựng thử

Ngày 23/12/2026. Nguồn: [docs/25](../25-hanh-trinh-cua-con.md). P14 vẫn là ĐỀ XUẤT, chưa duyệt. `PROFILE_RULE.enabled=false` giữ nguyên, hồ sơ Toán vẫn không kết luận năng lực. Dữ liệu giả (seed demo và API giả trong e2e); không dùng dữ liệu trẻ thật. Đây là bằng chứng chạy máy, chưa có quan sát phụ huynh thật.

## Đã làm

- `web/lib/journey.ts` (hàm thuần): kết quả từng bước, đếm bước/bài/bước làm lại, trước-sau gợi ý, dòng thời gian thử lại, đếm sự kiện việc, câu mẫu và nguồn.
- `web/app/phu-huynh/_components/JourneyPanel.tsx`, `journey.module.css`: phần chi tiết và tờ nguồn.
- `ProgressSummary.tsx`: tiêu đề "Hành trình của [tên]", thẻ "Điều đáng ghi nhận" (câu đầu) có "Xem nguồn"; nút "Xem lịch sử" mở thêm các khối chi tiết rồi mới tới lịch sử cũ. `tien-bo/page.tsx` truyền tên bé. Tab điều hướng vẫn là "Tiến bộ".
- Test: `web/tests/journey.test.ts`, `web/e2e/hanh_trinh.e2e.py`. (Số ca đúng sau vòng 32 ở cuối báo cáo.)

## Kiểm dữ liệu thứ tự lần thử (TB05)

Máy chủ (`server/learning/profile.ts`) trả cho phụ huynh `item_key` và giữ thứ tự theo thời điểm ghi nhận trong từng bước, nhưng KHÔNG trả `attempt_no`, `observed_at` hay phiên nguồn. Bé không nhận `item_key`. Hệ quả: chỉ dựng được chuỗi "Ghi nhận 1, Ghi nhận 2" (một ghi nhận có thể gộp nhiều lần thử, nên không gọi là “lần thử”) cho cùng bài và cùng bước (PLAN hoặc CALC), không xếp được chéo hai bước. Không có `item_key` thì hiện "Chưa đủ thông tin"; có mã nhưng chưa bài nào lặp thì "Chưa có bài làm lại". Dữ liệu demo hiện không có bài lặp, nên màn thật chỉ hiện dòng thời gian khi có dữ liệu lặp (e2e kiểm bằng API giả).

## Số đo (390 × 844, Chrome, bản build `.next-v`, hồ sơ demo)

| Chỉ số | Mục tiêu | Đo |
|---|---|---|
| Từ giao diện (bộ đếm chuẩn `_wordcount.py`, gồm thanh điều hướng, không gồm tên bé) | ≤55 | 55 |
| Chiều cao nội dung | ≤950 px | 939 px |
| Tiêu đề | ≤6 từ | "Hành trình của [tên]" (4 từ khi tên 1 từ) |
| Nút | ≤3 từ, 1 CTA chính | "Xem lịch sử" (3), "Xem nguồn" (2); nút chính duy nhất: "Xem lịch sử" |

Để vừa ngân sách đã: bỏ ô "Ngày học" (không test nào dùng), hạ chiều cao vùng biểu đồ cột 216 → 196 px, hạ tiêu đề còn 1,25 rem và `minHeight` đầu trang 44 px. Chiều cao ở 360 và 1280 chỉ kiểm "không tràn ngang", chưa ghi số. Ca 200% chữ: `text200` 211/211 sau khi cho dòng thẻ ghi nhận xuống hàng (lần đầu 209/211 vì nút "Xem nguồn" không xuống hàng).

## Kết quả kiểm

- Số liệu của lần dựng đầu (trước vòng 32, chỉ để tham khảo): `npm test` 406; `hanh_trinh` 25, `progress_ux` 36, `parent_ux` 152, `phu_huynh_moi` 344, `text200` 211. Số sau vòng 32 xem mục cuối.
- Không chạy: `scripts/harness.py` (theo yêu cầu), các e2e khác (child_ux, a11y_keyboard, wiring...). Không kiểm bằng trình đọc màn hình, không kiểm trên máy thật.

## Chưa làm hoặc lệch so với đề xuất

- TB04: ba loại kết quả là thanh ngang trong phần chi tiết (cao ≥44 px), không phải cột đứng và không nằm ở màn đầu; biểu đồ theo ngày ở màn đầu vẫn chỉ có "Tự làm / Có gợi ý" (hoa văn + chữ), chưa có "Chưa đúng".
- TB02: "lượt" (phiên hỏi bài) chỉ có số của hôm nay từ `summary.practice.sessions`; không có tổng theo 7/30 ngày vì máy chủ chưa trả. Số "bài khác nhau" là null khi dữ liệu không có `item_key` (demo).
- TB06: chỉ đếm sự kiện việc (giao, con báo xong, ba mẹ xác nhận, con xin giúp); không có dữ liệu nhắc nên không hiện "tự làm không cần nhắc". Phần Sinh hoạt hiện chỉ khi quyền lưu tiến bộ bật (cả màn tắt khi tắt quyền); chưa tách quyền riêng cho dữ liệu việc.
- TB07: câu mẫu tiếng Việt cố định, chưa có người kiểm ngôn ngữ; từ cấm chỉ kiểm bằng biểu thức chính quy trong test.
- Kết luận “hoàn thành” ở bản đầu quá mức: Astra chấm 6,5/10 (chưa duyệt thử). Độ chính xác nguồn mới được kiểm bằng SỐ bản ghi, chưa bằng từng ID; ngân sách 55 từ/939 px đo trên hồ sơ mẫu, vòng 32 mới thêm ca “một bài, hai bước”.
- Nhận xét "làm lại, lần sau đúng" tính theo lượt trong khung ngày đang chọn; bài lặp qua ngoài khung (7 ngày) sẽ không sinh câu, dù dòng thời gian vẫn hiện.
- Chưa thử với phụ huynh thật; chưa đo "ba mẹ hiểu số liệu" (điều kiện P14).
- Các e2e `parent_ux`, `phu_huynh_moi`, `progress_ux` ghi ảnh vào `docs/reports/ux-ba-me` và `docs/reports/ux-it-chu-sau`.

## Vòng 32 (23/12) — sửa P1 của Astra (`danh-gia-codex-hanh-trinh-cua-con-vong1.md`)

| Mục | Sửa | Kiểm |
|---|---|---|
| Đếm sai bài | Câu “Con làm lại N bài” đếm `itemKey` khác nhau: làm lại thành công ở cả PLAN và CALC là MỘT bài | `journey.test.ts`, e2e PLAN+CALC |
| Bịa số khi thiếu mã bài | Thiếu mã ở bất kỳ bước nào thì “bài khác nhau” và “bước làm lại” là null; không có bài lặp mà còn bước thiếu mã thì “Chưa đủ thông tin”, không “Chưa có bài làm lại” (có bài lặp thật vẫn hiện) | test + e2e |
| TB05 | Nhãn “Ghi nhận n”, tiêu đề “Bài làm lại”, ghi “Toàn bộ lịch sử, không theo 7/30 ngày… một ghi nhận có thể gộp nhiều lần thử” | test + e2e |
| API tóm tắt | `buildSummary` đọc quyền `learning_profile` từ DB: tắt thì `practice: null` (không đếm phiên); bật lại thì đếm lại; trẻ A/B tách biệt, nhà khác bị từ chối | `overview-counts.test.ts` (ca mới), e2e summary bật/tắt |
| Ví dụ/lời giải | Hai câu riêng “Con đã xem ví dụ ở N bước”, “Con đã xem lời giải ở N bước”; đơn vị bước, không nói số lần xem | test + e2e |
| P2 | (SỬA ở vòng 33: ghi “không bị màn trống che” ở vòng 32 là SAI. `ProfileView` vẫn chặn trước khi `ProgressView` được vẽ; vòng 32 chỉ sửa ProgressView, và ca e2e chỉ kiểm tiêu đề và tràn ngang.) Nhãn phạm vi cho dòng thời gian; e2e ca câu dài nhất, dữ liệu hỗn hợp, thiếu mã bài; TB02/TB05/TB07/TB08 hạ trong docs/23 | |

Chưa làm: đối chiếu từng ID nguồn với bản ghi gốc (chỉ đếm số bản ghi); bộ lọc 7/30 ngày cho dòng thời gian (chỉ gắn nhãn); lượt hỏi bài theo khung ngày; chưa có phụ huynh thật.

## Vòng 33 (23/12) — sửa theo Astra vòng 2 (7,5/10, chưa duyệt)

| Mục | Sửa | Kiểm |
|---|---|---|
| P1.a TB05 mâu thuẫn | Lịch sử nói “Chưa có ghi nhận lặp cùng bước” (không còn “Chưa có bài làm lại”). Thẻ “sau hỗ trợ” đổi thành “Sau hỗ trợ, N bước ghi nhận đúng.” (không dùng “làm lại”); “Con làm lại một bài” chỉ sinh từ nhóm có từ hai ghi nhận trở lên, cùng nguồn với dòng thời gian | `journey.test.ts` (một ghi nhận lẻ: không câu “làm lại”, lịch sử “none”) |
| P1.b màn trống | `ProfileView` thêm `childDecidesEmpty`; trang Tiến bộ phụ huynh bật nó, nên hồ sơ không có bước Toán vẫn vào `ProgressView`, nơi kiểm cả sự kiện việc | e2e: hồ sơ Toán rỗng + việc seed: có “Xem lịch sử”, mục Sinh hoạt hiện “Việc đã giao…” |
| P1.c phạm vi | Máy chủ chỉ giữ 28 ngày (`PROFILE_RULE.windowDays`); KHÔNG đổi quy tắc hồ sơ. Giữ nút 7/30 ngày của biểu đồ nhưng dòng thời gian ghi “Dữ liệu 28 ngày gần nhất (máy chủ chỉ giữ bấy nhiêu), không đổi theo nút 7/30 ngày. Hiện 5 trong N nhóm gần nhất.” | e2e demo: “Hiện 5 trong 8”, số dòng khớp |
| P1.d bằng chứng | Bỏ “ngay sau gợi ý”, “đã xem”, “chưa thử lại”: “Trước và sau hỗ trợ”, “Sau hỗ trợ, đúng/chưa đúng”, “Chưa ghi kết quả sau hỗ trợ”, “Có hỗ trợ, chưa ghi lần đầu”; “N bước có ví dụ”, “N bước có lời giải” | test chặn các cụm đó; e2e |
| P2 | e2e đo câu dài nhất THẬT ở 390 và 360: lần đo đầu cho 57 từ, 965 px (vượt ngân sách; vòng 32 chưa đo đúng câu này), nên bỏ cụm “ở bước tính kết quả” khỏi thẻ (câu còn “Con làm lại một bài, lần sau đúng.”; tên bước vẫn có ở dòng thời gian) -> 52 từ, 939 px (390), 945 px (360, trần 1.170), tổng nút lớn đúng 1. Nguồn kiểm theo ID (`data-obs`): p1, p2, c1, c2. Ca demo TB05 kiểm một trạng thái duy nhất (demo có mã bài và bài lặp). Ca chỉ-sinh-hoạt kiểm nội dung. `overview-counts.test.ts`: phiên trẻ A bị từ chối khi xin tóm tắt/hồ sơ của B (kể cả tóm tắt của chính mình vì chỉ phụ huynh) | |

Chưa làm: không đổi cửa sổ máy chủ 28 ngày hay bộ lọc 7/30 của dòng thời gian (chỉ ghi đúng phạm vi); lượt hỏi bài theo khung ngày; trạng thái “chỉ có việc giao/xác nhận” chưa sinh câu nhận xét (chỉ hiện ở Sinh hoạt); chưa người thật.

Kết quả vòng 33 (chạy thật, build `LAC_DIST_DIR=.next-v`, e2e tuần tự cổng 3499): `npm run typecheck` sạch; `npm test` 417 đạt, 0 lỗi; `hanh_trinh` 36/36, `progress_ux` 36/36, `parent_ux` 152/152, `text200` 211/211. Một lần chạy giữa chừng làm `progress_ux` và `parent_ux` lỗi mỗi bên một ca (“Chưa có hoạt động”) vì tôi ẩn màn trống khi còn sự kiện việc; đã sửa: vẫn hiện “Chưa có hoạt động” cho phần Toán, đồng thời hiện thẻ ghi nhận và nút “Xem lịch sử” cho sinh hoạt. Không chạy `phu_huynh_moi` lại ở vòng 33, harness, hay thiết bị thật.

## Vòng 34 (23/12) — sửa theo Astra vòng 3 (8/10, chưa duyệt)

| Mục | Sửa | Kiểm |
|---|---|---|
| P1.1 7/30 vs 28 | Lựa chọn khoảng ngày đổi thành 7/28 ngày (biểu đồ, kiểu `7 \| 28`, nhãn, e2e); không cấp 30 ngày vì cửa sổ hồ sơ Toán là 28 ngày và đổi nó là đổi quy tắc hồ sơ | `activity-series.test`, `progress-view.test`, e2e `progress_ux`, `parent_ux` (28 cột) |
| P1.2 Sinh hoạt thiếu | `ProgressView` tải việc riêng bằng đường sẵn có `GET /api/tasks?from&to` (lùi 28, tiến 33 ngày) thay vì kho chung (chỉ lùi 14). (Vòng 35 đính chính: câu “không dùng kho chung” ở vòng 34 chưa đúng, vì khi tải lỗi mã vẫn rơi về kho chung và việc giao hôm nay hạn sau 40 ngày bị bỏ sót; đã sửa ở vòng 35.) Giới hạn còn lại: việc có hạn quá 33 ngày tới mà có sự kiện trong khung 28 ngày vẫn có thể thiếu; chế độ demo vẫn dùng kho cục bộ; chưa ghi giới hạn này lên màn | `journey.test` mốc 8/20/29 ngày; e2e API giả: việc cách 8, 20, 29 ngày -> chọn 28 ngày đếm đúng 2 |
| P1.3 Trống sai ngữ cảnh | Tiêu đề trống đổi thành “Chưa có bài Toán”; bộ chọn 7/28 ngày được giữ khi còn việc trong 28 ngày (không chỉ trong khung đang chọn) | e2e: chỉ có việc cách 8 ngày -> còn 2 nút ngày và “Chưa có bài Toán”; `progress_ux`/`parent_ux` đổi chữ theo |
| P1.4 TB07 | “Một bài có bước làm lại đúng.” / “N bài có bước làm lại đúng.”, không ngụ ý trình tự hay cả bài đúng | `journey.test` chuỗi chưa đúng, chưa đúng, đúng |
| P2 | “Hồ sơ hiển thị dữ liệu 28 ngày gần nhất” (bỏ “máy chủ chỉ giữ bấy nhiêu”); thêm dòng “Lần đầu chưa đúng, chưa ghi hỗ trợ” tách khỏi “Chưa ghi kết quả sau hỗ trợ”; các dòng TB trong `docs/23` viết lại cho khớp | test |

Kết quả (build `LAC_DIST_DIR=.next-v`, e2e tuần tự cổng 3499): `npm run typecheck` sạch; `npm test` 421 đạt, 0 lỗi; `hanh_trinh` 38/38, `progress_ux` 36/36, `parent_ux` 152/152, `text200` 211/211. `parent_ux` lần đầu lỗi một ca vì chuỗi “30 ngày” trong kiểm tra cũ; đã sửa kiểm tra theo nhãn mới rồi chạy lại đạt. Nhãn trục biểu đồ và `perDay` đổi theo 28. Chưa chạy `phu_huynh_moi` lại, harness hay thiết bị thật.

Không làm được hoặc còn mở: lượt hỏi bài theo khung ngày (chỉ hôm nay); đồng bộ ID nguồn cho mọi loại câu; giới hạn tải việc nêu trên; chưa có phụ huynh thật; Astra chưa chấm lại sau vòng này.

## Vòng 35 (23/12) — sửa theo Astra vòng 4 (8,5/10, còn 2 P1)

| Mục | Sửa | Kiểm |
|---|---|---|
| P1.1 TB06 đếm thiếu | Tải việc bằng HAI lần gọi đường sẵn có `GET /api/tasks?from&to`: hạn từ 50 ngày trước đến 11 ngày tới, rồi 12 đến 45 ngày tới (trần giao việc của giao diện là 45 ngày; mỗi lần ≤62 ngày). Chế độ máy chủ không còn dùng kho chung: tải lỗi thì mục Sinh hoạt ghi “Chưa tải được.” và thẻ nhận xét bỏ phần việc, không hiện số sai. Màn ghi rõ giới hạn: “Chỉ tính việc hạn từ 50 ngày trước đến 45 ngày tới.” Còn thiếu: việc có hạn trước 50 ngày trước mà có sự kiện trong 28 ngày qua (không có API đếm theo ngày sự kiện, không thêm API). Chế độ demo vẫn dùng kho cục bộ | `overview-counts.test.ts`: gọi thẳng hàm `listTasks`/`createTask` của máy chủ (KHÔNG qua HTTP; vòng 35 ghi “API thật” là nói quá), việc hạn −20 và +40 (khoảng cũ −28..+33 bỏ sót +40, hai khoảng mới thấy cả hai, không lẫn trẻ khác); e2e: một trong hai lần tải lỗi -> “Chưa tải được”, không “Việc đã giao”; tải được -> có dòng giới hạn |
| P1.2 TB08 nguồn kể thêm | `footprint` (nguồn và Dấu chân) khi `first_try=unobserved`: “Bước ‘X’ có hỗ trợ, chưa ghi lần làm đầu.” và “Kết quả sau hỗ trợ (ví dụ/cách làm/gợi ý) ghi nhận đúng/chưa đúng”; không còn “xem gợi ý trước khi làm” hay “làm lại”. Có lần đầu thì giữ câu cũ. Nhãn `firstTryLabel` cũng đổi thành “Có hỗ trợ, chưa ghi lần đầu” | `journey.test.ts` hồi quy tổ hợp unobserved + đúng + ví dụ/cách làm; e2e: tờ nguồn không chứa “xem gợi ý trước”, “làm lại” |
| P2 | Lịch sử ghi “Số liệu theo 7 (hoặc 28) ngày đang chọn; bài làm lại và lịch sử cũ theo 28 ngày” (ghi rõ thay vì lọc đồng bộ); e2e đo mẫu “Sau hỗ trợ, 12 bước ghi nhận đúng.”: 53 từ, 939 px, một nút lớn. Không có test cho lần gọi API lỗi ở tầng máy chủ (lỗi do mạng, kiểm bằng e2e chặn yêu cầu) | |

Kết quả (build `LAC_DIST_DIR=.next-v`, e2e tuần tự cổng 3499): `npm run typecheck` sạch; `npm test` 424 đạt, 0 lỗi, 0 bỏ qua; `hanh_trinh` 43/43; `progress_ux` 36/36, `parent_ux` 152/152, `text200` 211/211. Chưa chạy `phu_huynh_moi`, harness, thiết bị thật. Astra chưa chấm lại. Theo yêu cầu, dừng ở đây, không thêm tính năng.

## Vòng 36 (23/12) — sửa theo Astra vòng 5 (8,8/10, 2 P1 nhỏ), dừng sau vòng này

| Mục | Sửa | Kiểm |
|---|---|---|
| P1.1 lời nguồn TB08 | `footprint` viết lại cho MỌI tổ hợp: chỉ nêu “lần đầu: đúng ngay / chưa đúng / chưa ghi”, “Mức hỗ trợ cao nhất ghi nhận: gợi ý định hướng / gợi ý cụ thể / ví dụ / cách làm” (không có khi không hỗ trợ) và “Kết quả sau hỗ trợ: đúng / chưa đúng” (không có khi chưa ghi). Bỏ hẳn “làm lại”, “xem trước”, “cần luyện thêm”, “một gợi ý”. Câu “Bước này con chưa làm xong…” cho bước dở (M-09) giữ nguyên vì đã có cờ riêng | `journey.test.ts`: bảng ĐỦ 3 × 3 × 5 = 45 tổ hợp, mỗi câu kiểm có/không từng trường và cấm các cụm trên; thay ca đang khóa câu sai (“làm lại đúng sau một gợi ý”); `lesson.test.ts` đổi theo câu mới; e2e nguồn thật |
| P1.2 tải lỗi + Toán trống | Khi tải việc lỗi mà hồ sơ Toán trống và không có việc, màn hiện “Chưa có bài Toán” KÈM “Chưa tải được việc của bé.” (trước đó chỉ màn trống) | e2e: chặn lần tải thứ hai, hồ sơ Toán rỗng |
| P2 | “Bước đã xem gợi ý” (màn tắt lưu) -> “Bước có hỗ trợ” (cùng e2e PH19); e2e đo TỪNG mẫu câu số hai chữ số ở 390 × 844: “12 bài có bước làm lại đúng.” 52 từ 939 px; “Sau hỗ trợ, 12 bước ghi nhận đúng.” 53 từ 939 px; “12 bước có ví dụ.” / “…có lời giải.” 50 từ 930 px; “Con tự làm đúng 12 bước.” 51 từ 939 px; đều một nút lớn | e2e `hanh_trinh` |

Kết quả (build `LAC_DIST_DIR=.next-v`, e2e tuần tự cổng 3499): `npm run typecheck` sạch; `npm test` 424 đạt, 0 lỗi, 0 bỏ qua; `hanh_trinh` 49/49; `progress_ux` 36/36, `parent_ux` 152/152, `text200` 211/211. Chưa chạy `phu_huynh_moi` (có đổi chữ PH19 “bước có hỗ trợ” chưa chạy lại), harness, thiết bị thật; Astra chưa chấm lại.

## Kiểm lại của người duyệt (Claude) — Astra vòng 6: 9,0/10

- Điểm Astra theo vòng: 6,5 → 7,5 → 8,0 → 8,5 → 8,8 → **9,0**. Phán quyết vòng 6 vẫn là "chưa duyệt mời 5 phụ huynh", còn đúng một P1: lời nguồn bước dở nói "con rời bài ở đây" mà dữ liệu không chứng minh.
- Tôi tự sửa P1 đó: `web/lib/lesson.ts` nay chỉ nói "Bước này chưa làm xong." (còn nhánh `stopped_by_child` có cờ thật thì giữ câu "chủ động dừng"); đổi `tests/wiring.test.ts`, `e2e/wiring.e2e.py` (cấm cụm "rời bài"). `npm run typecheck` sạch, `npm test` 424 test, 423 đạt, 0 lỗi, 1 bỏ qua. **Chưa chạy lại e2e `wiring` và Astra chưa chấm lại bản sửa này.**
- Còn mở: việc hạn quá 50 ngày trước có thể thiếu ở mục Sinh hoạt; lượt hỏi bài chỉ có hôm nay; đối chiếu ID nguồn chưa phủ mọi câu; chưa thử với phụ huynh thật. Quyền riêng cho dữ liệu việc chưa tách.
- `phu_huynh_moi` chưa chạy lại sau vòng 31 đến 36 trong vòng của agent (lần cuối 362/362 ở vòng 32); chữ PH19 đã đổi.

## Kết luận cuối (Astra vòng 7: 9,3/10)

- Tôi chạy lại trên bản build riêng: `wiring` e2e 21/21, `phu_huynh_moi` 362/362, `hanh_trinh` 49/49, `npm test` 424/424 (0 bỏ qua). Đã dọn `.next-v`, `tsconfig.json`, `next-env.d.ts`.
- Astra: **DUYỆT thử có quan sát với 5 phụ huynh, dữ liệu giả, một điện thoại dùng chung**; P0 0, P1 0, P2 3 (nhãn ba phạm vi thời gian, việc hạn quá 50 ngày trước, "từng mẫu" mới phủ 5 mẫu Toán). **Chưa duyệt triển khai với dữ liệu trẻ thật.**
- TB01–TB08 giữ "nghiệm thu từng phần" tới khi có quan sát thật (B01e). Hồ sơ phụ huynh mới: Astra vòng 31 cũng cho thử có quan sát (8,6).

## Vòng 37 (23/12) — R15-01 và đồng bộ checklist theo Astra (phần A 8,1/10)

| Mục | Làm | Kiểm |
|---|---|---|
| R15-01 (mã) | `web/server/learning/service.ts`: thứ tự lần thử nay là thứ tự TOÀN PHẦN tất định `compareAttempts` (thời điểm sự kiện `study_events.created_at` do máy chủ gán, rồi `event_seq`, rồi mức hỗ trợ ít trước, sai trước đúng, rồi mã phiên, cuối cùng `attempt_no`), không dùng thứ tự gửi giữa các phiên. Nguyên nhân gốc: `event_seq` là bộ đếm riêng từng phiên nên hòa giữa hai phiên rơi về `attempt_no` (thứ tự đến); và cơ hội đã đóng bởi phiên gửi trước khiến lần gửi của phiên kia bị coi là "ôn", nên quan sát đóng băng theo thứ tự đến. Sửa: `eligibleAttempts` tính mỗi phiên đến hết lần ĐÚNG đầu tiên của phiên đó (sau đó là lần ôn, giữ R6-05), rồi quan sát luôn suy lại từ tập đó. Không thêm migration; `PROFILE_RULE.enabled=false` giữ nguyên. | Test mới `web/tests/server-round37.test.ts` (hai phiên A/B cùng đề và bước; ba thứ tự gửi B-A1-A2, A1-A2-B, A1-B-A2; có và không có khoảng thời gian giữa sự kiện): trước sửa đỏ (kết quả đổi theo thứ tự: correct/unobserved, unobserved/correct, correct/incorrect), sau sửa cả ba thứ tự cho cùng `correct / correct / concrete_hint`. Test cũ R5-05, R6-05, R14-01, learning không đổi. |
| Checklist `docs/23-chia-task.md` | B03b bỏ dấu tích, ghi "Xong một phần: chờ người duyệt" (ADR-003..005 vẫn ĐỀ XUẤT, không tự đổi thành ĐÃ DUYỆT). B16c giữ tích nhưng ghi đúng: seed nay chỉ xóa tài khoản bé thuộc gia đình `is_demo = 1`, có test hồi quy. PH20 "Xong một phần" (chưa thử hai máy thật). TB07–TB08 giữ "Xong một phần". Chiều ngược lại, tự kiểm rồi tích B05a (auth.test, consent.test), B10i (media.test), B17b (learning.test, round14, round37), mỗi phiếu có dòng Minh chứng ghi rõ là tự kiểm, chưa có người kiểm độc lập. | `npm run typecheck` sạch; `npm test` 426 đạt, 0 lỗi, 1 bỏ qua (kiểm bundle sau build, cần `npm run build`). |

Không làm / còn mở: B05b, B07a, B10c là phiếu giao diện, tích cần e2e trên bản build và người kiểm B; vòng này không chạm client nên không chạy e2e, để nguyên chưa tích. Giáo trình Toán 3 thiếu tập hai: cần nội dung được duyệt, không tự bịa. Bước provider của purge vẫn `unconfirmed` (cần B/C/hạ tầng). Thứ tự giữa các quan sát khác nhau trong hồ sơ vẫn theo `observed_at` (lúc ghi quan sát đầu), chưa đổi sang thời điểm sự kiện. Bản ghi cũ đã được tính theo thứ tự đến không được tính lại hàng loạt; chúng được suy lại ở lần ghi kế tiếp của cùng cơ hội. Luật hồ sơ vẫn chưa được chuyên gia duyệt.
