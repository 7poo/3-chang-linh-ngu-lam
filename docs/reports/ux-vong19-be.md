# Vòng 19 — phía bé (sửa theo đánh giá Astra vòng 18)

Phạm vi: `web/app/(child)/**`, `web/components/ChildShell.tsx` (không đổi), `web/components/visual/StepDots.tsx`, `GrowthPath.tsx`. Dữ liệu giả (bộ demo, bé `demo-be`). Ảnh mới: `docs/reports/ux-it-chu-sau2/` (390×844).

## P0.1 — Chạy demo ở API mode (đáp án ở máy chủ)

- Không có file `.env*`. `web/next.config.mjs` đặt `NEXT_PUBLIC_LAC_MODE ?? "api"`, `lib/api-client.ts` (`appMode`) và `useLesson.ts` chỉ vào chế độ demo cục bộ khi cờ `=== "demo"` được đặt rõ.
- Kiểm bản dev đang chạy ở cổng 3000: `appMode` được biên dịch thành hằng `"api"` (nhánh demo bị loại), và không có chunk nào chứa `demoEngine` hay `lesson-demo`. Bản build `.next/static` cũng không chứa chúng. Không thêm đường lộ đáp án mới.
- **Cách chạy demo ở API mode:** `cd web && npm run seed:demo` (CSDL giả, bé `demo-be`/`1357`, ba mẹ `demo-phuhuynh`/`246810`), rồi `npm run dev` hoặc `npm run build && npm start`, **không** đặt `NEXT_PUBLIC_LAC_MODE`. Chỉ đặt `NEXT_PUBLIC_LAC_MODE=demo` khi cố ý chạy bản offline không máy chủ (khi đó việc chấm chạy ở trình duyệt, không dùng để chứng minh đáp án được bảo vệ).
- Chưa làm: không quét bundle bằng công cụ riêng ngoài việc đọc chunk dev và `grep` thư mục build.

## Đã sửa

| Mục | Thay đổi | File |
|---|---|---|
| P1.2 Nhà | Lời chào một dòng, tên dài cắt “…”. MỘT CTA chính theo trạng thái: có việc hôm nay thì thẻ việc (“Làm tiếp” khi đang làm, “Bắt đầu” khi chưa), không có thì “Chụp bài” nền đặc. Công cụ phụ nền nhẹ, hình 52 px trong ô dọc, gộp một lưới (3 + 2). “Cần giúp” thành “Tìm người lớn” (nhãn đọc = nhãn thấy), dẫn tới mục chỉ dẫn `#can-giup` (đổi tiêu đề thành “Tìm người lớn”), tách khỏi nút “Cần giúp” gửi yêu cầu thật trong từng việc | `(child)/page.tsx`, `nha.module.css`, `gioi-thieu/page.tsx` |
| P1.3 Việc | Đầu màn: chip khiên “Đã xác nhận” + `1/5 việc` (số việc). Bỏ dãy chấm tổng việc. Tiến độ bước là StepDots lớn kèm `2/3` (kiểu khác). Nhóm “Con đã báo” dùng đồng hồ, “Ba mẹ duyệt” dùng khiên (cùng bộ với phía ba mẹ) qua `TaskGroup` riêng, giữ cấu trúc DOM của ListGroup. `StepDots` thêm tham số `count` | `viec-hom-nay/page.tsx`, `TaskGroup.tsx` (mới), `viec.module.css`, `StepDots.tsx` |
| P1.6 Hỏi bài | Đổi bước thì focus chuyển tới tiêu đề (H1), bỏ `tabIndex` trên vùng bao cả màn; ô nhập đang giữ focus thì giữ nguyên. Khung focus chỉ hiện với bàn phím (`:focus-visible`). Bỏ câu “Đề đâu nào?” khi có quyền chụp ảnh (còn “Con gõ đề nhé.” khi không có) | `hoi-bai/page.tsx`, `hoi.module.css` |
| P1.7 Của tớ | Đường mầm một hàng 7 ô, trái sang phải (cũ → “Nay”), mỗi ô có thứ và số ngày; bố cục riêng `growth.module.css`. Lạc 96 px, giảm khoảng dọc (`cua-to.module.css`). Ô phép tính đếm trong đúng bảy ngày đang hiện, cùng quy tắc `ProgressSummary` phía ba mẹ (trước đây phía bé đếm mọi thời gian nên hiện thêm “Nhân”). Liên kết cuối “Tìm người lớn” | `tien-bo/page.tsx`, `GrowthPath.tsx`, `growth.module.css` (mới), `cua-to.module.css` (mới) |
| P2.2 Soạn cặp | Nhãn “Chỉ tập thử” (chip trung tính, không vàng); bỏ chip lặp ở màn đầu. Lạc và cặp trong MỘT khung nền, cặp chồng lên tay Lạc. Nút trợ giúp trong tập thử: “Tìm người lớn” | `chuan-bi-cap/page.tsx`, `cap.module.css` |
| Tài liệu | `docs/23-chia-task.md`: sơ đồ và bảng BE02, BE06, Soạn cặp, BE14 theo giao diện mới | `docs/23-chia-task.md` |

Bất biến giữ nguyên: đáp án ở máy chủ, “con báo” ≠ “ba mẹ xác nhận” (hai nhóm, đồng hồ và khiên), ChildGate/tab-identity, stale guard, không điểm tổng/xếp hạng/chuỗi ngày.

## e2e đã chỉnh (giữ ý nghĩa, không hạ ngưỡng)

- `child_ux`: nhãn tập thử `Không báo ba mẹ` thành `Chỉ tập thử` (cùng ý: lượt tập không báo ba mẹ).
- `child_words`: chip tập thử đổi tên tương ứng. Ngưỡng Nhà (Lạc 128–144, ≤40 từ, một nút nền đặc) giữ nguyên; tôi đặt lại Lạc 128 px để đạt.
- `progress_ux`: liên kết `Cần giúp` thành `Tìm người lớn` ở màn Của tớ; thêm kiểm: 7 ô nằm một hàng, x tăng dần; hai liên kết cuối không bị thanh dưới che; thêm biến `LAC_E2E_OUT` cho thư mục ảnh (mặc định như cũ).
- `ux_it_chu_hoi_bai`: thêm kiểm: đổi bước bằng chạm thì focus ở H1 và không có khung focus.

## Kết quả kiểm (chạy thật, tuần tự, sau khi các tiến trình e2e khác dừng)

| Kiểm | Kết quả |
|---|---|
| `npm test` | 367/367 đạt |
| `npm run typecheck` | không lỗi |
| `npm run build` | thành công |
| e2e `ux_it_chu_hoi_bai` | 251/251 |
| e2e `child_words` | 52/52 (Nhà 30 từ giao diện, 775 px; Việc 32 từ, 782 px; Soạn cặp 20 từ, 775 px) |
| e2e `child_ux` | 60/60 |
| e2e `a11y_keyboard` | 18/18 |
| e2e `progress_ux` | 36/36 |
| e2e `wiring` | 21/21 |
| e2e `review_fe` | 66/66 |
| e2e `round2` | 41/41 |

Không chạy: `child-account`, `round3`–`round16`, `ux_it_chu_a`, `ux_it_chu_giao_viec` (thuộc hoặc đang do phía khác chạy), và chưa thử trên máy thật hay với trẻ.

## Hạn chế còn lại

- “Tìm người lớn” vẫn dẫn tới trang chỉ dẫn `/gioi-thieu#can-giup`; chưa có màn riêng. Lạc không tự gọi ai (nói rõ ở trang đó).
- Trong hàng việc, tiến độ bước vẫn là số `2/3` (không có chấm) để giữ đủ chỗ cho tên việc; chỉ thẻ ưu tiên dùng StepDots.
- “Soạn cặp tập thử” vẫn hiện cả 5 ô cùng lúc (đặc tả gốc chỉ hiện bước hiện tại); chưa đổi vì e2e và thao tác chạm dựa vào lưới.
- Đường mầm chạm 44 px (không phải 48 px theo bản đặc tả cũ); nhãn ngày 14 px.
- Ảnh full-page không phản ánh vùng cuộn trong `main`; hai liên kết cuối của Của tớ nằm cách thanh dưới 200 px (đã kiểm bằng tọa độ).
