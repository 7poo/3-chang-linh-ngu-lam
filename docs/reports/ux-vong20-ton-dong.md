# Vòng 20: xử lý tồn đọng sau vòng 19

Dữ liệu giả. Không đổi trạng thái phiếu.

## 1. BE11, gợi ý ≤ 8 từ mỗi lượt
- `web/server/learning/lesson-content.ts`: viết lại bốn mức gợi ý và lời giải của câu kiểm tra hiểu nhẹ. Mức 1–3 mỗi mức ≤ 8 từ; mức 4 tối đa 2 câu ngắn (phần tính, rồi “Vậy kết quả là …”). Đếm từ: cụm có chữ hoặc số, ký hiệu phép tính không tính.
- `web/lib/math.ts`: gợi ý chủ đề phép trừ rút từ 9 xuống 6 từ.
- Giữ nguyên: mức 1–3 không chứa kết quả (test M-10), đáp án và nội dung dạy chỉ ở máy chủ, máy chủ chấm, giới hạn dò.
- Thay đổi sư phạm nhỏ: ví dụ tương tự bỏ cụm “không phải đáp án của con” (quá dài), chỉ còn “Ví dụ: …”; mức 3 của bước “Tách b thành …” bỏ vế “Tính với … trước”.
- Test mới: `web/tests/server-ui-round19.test.ts` (mọi đề trong kho, cả hai kỹ năng, và câu kiểm tra hiểu nhẹ).
- Bộ chặn bundle (`server-ui-round16-lesson.test.ts`, `round16.e2e.py`, `ux_it_chu_hoi_bai.e2e.py`): giữ mọi chuỗi cũ, thêm các chuỗi mới (“Tính từng bước nhỏ”, “Gộp 3 và 2”, “Bớt 3 khỏi 7”, “Ví dụ: 2 bóng thêm 1”, “Dùng phép cộng”, “Đề cho số nào”). Không hạ kiểm tra.

## 2. data-user-text ở màn ba mẹ
Gắn cho tên bé, tên việc, tên đăng nhập ở `phu-huynh/page.tsx`, `giao-viec`, `viec/[id]`, `giao-may`, `layout.tsx` (ô chọn bé), `ChildAccountPanel`, `DeletionPanel`. Bộ đếm `web/e2e/_wordcount.py` sửa thêm: mục `<option>` đang chọn có thuộc tính này cũng được tính là chữ người dùng.
Chưa gắn: dòng nhật ký có tên việc ghép trong cùng một chuỗi (`phu-huynh/page.tsx` mục hoạt động, `viec/[id]` dòng sự kiện) vì lẫn với chữ giao diện trong một phần tử.

Bảng đếm chuẩn (giao diện + người dùng, độ cao px ở 360 / 390 / 1280):

| Màn | Từ | Cao |
|---|---|---|
| PH Hôm nay | 41 + 23 | 1085 / 1045 / 1000 |
| PH Tiến bộ | 35 + 0 | 857 / 857 / 812 |
| PH Giao việc | 37 + 6 | 783 / 844 / 800 |
| PH Gia đình | 41 + 0 | 836 / 844 / 800 |
| PH Giao máy | 26 + 0 | 780 / 844 / 800 |
| Bé Nhà | 30 + 8 | 780 / 844 / 800 |
| Bé Hỏi bài | 16 + 0 | 780 / 844 / 800 |
| Bé Việc | 32 + 17 | 782 / 844 / 806 |
| Bé Của tớ | 27 + 0 | 780 / 844 / 800 |
| Bé Soạn cặp | 20 + 0 | 780 / 844 / 800 |

PH Hôm nay vẫn cao 1.045 px ở 390 (mức bảng 1.000 px): chưa xử lý trong vòng này.

## 3. Tìm người lớn
Màn mới `web/app/(child)/gioi-thieu/nguoi-lon/page.tsx` (+ `nguoi-lon.module.css`): một hình bàn tay giơ, một dòng “Gọi ba mẹ hoặc thầy cô”, nút “Quay lại”. Không gửi yêu cầu. Hai lối “Tìm người lớn” ở Nhà và Của tớ trỏ tới đây. “Cần giúp” trong từng việc không đổi. Mục `#can-giup` ở `/gioi-thieu` còn nguyên.

## 4. Soạn cặp tập thử
Giữ lưới 5 ô hiện cùng lúc, không đổi code. Lý do: bé thấy đủ 5 món và tiến độ 0/5 ngay, ít bước hơn, khớp khung việc thật. Đặc tả BE07 ghi lại quyết định.

## Kiểm
- `npm test`: 368 đạt, 1 bỏ qua (bundle không có `.next/static`), 0 lỗi. `npm run typecheck` sạch.
- Build riêng ở thư mục `.next-r20` (thêm `distDir: process.env.LAC_DIST_DIR || ".next"` vào `web/next.config.mjs`, mặc định không đổi). KHÔNG đụng `.next`.
- e2e chạy tuần tự trên bản build riêng: `ux_it_chu_hoi_bai` 251/251, `round16` 21/21, đếm chữ chuẩn (bảng trên). Các e2e khác xem báo cáo của lượt giao việc.
