# Kết quả thiết kế lại Bé – Hỏi bài (ít chữ, trực quan)

Phạm vi: `web/app/(child)/hoi-bai/` (page.tsx, parts.tsx mới, hoi.module.css mới, flow.ts), một test nguồn và các e2e liên quan. Theo `ux-it-chu-dac-ta.md` mục B7, C, F3, G; BE05, BE08–BE13. Chỉ phần HIỂN THỊ. Chưa thử với trẻ thật; kích thước chỉ mô phỏng bằng viewport (có cảm ứng ở ≤768 px).

## Đã làm
- **Chọn cách hỏi**: Lạc 144 px + "Đề đâu nào?", thẻ camera xanh cao ≥160 px, hai ô Chọn ảnh / Gõ đề cao ≥104 px, "Đề mẫu". Tắt ảnh: Gõ đề thành thẻ chính. Không có nút Dừng khi chưa có phiên (Dừng chỉ hiện khi đã có đề đang làm).
- **Chụp/chọn ảnh**: khung giấy có góc ngắm, một nút chính. Lưu ý quyền riêng tư và 24 giờ chuyển vào nút ⓘ. Reader ảnh chưa nối: Lạc nói một câu "Mình chưa đọc được ảnh. Con gõ đề nhé.", không giả vờ đã đọc.
- **Xác nhận đề**: đề to (≥22 px), hai nút "Đúng" / "Sửa"; Sửa mở ô chữ tại chỗ. "Ba mẹ thấy gì?" nằm ở ⓘ.
- **Học**: StepDots 3 chấm; dữ kiện là số + chấm tròn (gọn thành số khi sang bước tính); chọn phép tính bằng 3 nút lớn có ký hiệu; bước tính có ô số lớn + bàn phím số trên màn hình (cảm ứng/màn hẹp; máy có bàn phím thì gõ trực tiếp); nút ✓ là phím trong bàn phím.
- **Gợi ý**: bóng đèn + 3 chấm nấc + MỘT câu của nấc hiện tại, nằm ngay dưới lời Lạc, phía trên lựa chọn. Sai: Lạc "Chưa đúng. Thử lại nhé." (không đỏ), tự mở gợi ý nấc 1, ô nhập được xóa để thử lại.
- **Đúng**: Lạc vui + một câu quan sát đúng sự thật ("Con tính đúng sau khi xem gợi ý."), sao + "13 + 4 = 17", nút "Xong rồi" / "Thử một câu nhỏ". Câu nhỏ: "Bỏ qua" / "Trả lời" / "Kết thúc"; giải thích gấp sau "Vì sao?".
- **Kết thúc / dừng / gọi người lớn**: một câu của Lạc + 1 nút chính. Giải thích Lạc không tự nhắn ai nằm ở ⓘ.
- Giữ nguyên: chấm do máy chủ, đếm lần dò, idempotency, stale guard, hàng đợi lưu tuần tự, dừng chủ động (M-09), không điểm tổng/xếp hạng. `useLesson.ts` không đổi.

## Quyết định thiết kế cần biết
- **Bỏ màn "Con đang vướng ở đâu?"** (4 lựa chọn chữ). Sau "Đúng" vào thẳng bước chọn phép tính; nhu cầu "đang vướng" do ba nấc gợi ý và "Gọi người lớn" đảm nhiệm. `stuckChoices` trong flow.ts đã xóa (chỉ page.tsx dùng).
- Sau "Xem cách làm" (nấc 4) ẩn ô nhập/lựa chọn, chỉ còn "Đi tiếp" (câu trả lời sau lời giải không còn là bằng chứng). Trước đây ô vẫn hiện.
- Nhãn nút ngắn lại (≤3 từ): "Đúng đề rồi, bắt đầu" → "Đúng"; "Con cần người lớn" → "Gọi người lớn"; "Dùng ảnh này để đọc đề" → "Dùng ảnh này"; "Gõ đề thay vì chụp" → "Gõ đề"; "Bỏ qua và kết thúc" → "Bỏ qua"; "Xem việc hôm nay" → "Xem việc". Nút "Thử lại" riêng ở bước tính không thêm: ô nhập tự xóa và nút ✓/"Thử kết quả" giữ tên cũ.
- Trên cảm ứng ô số dùng `inputmode="none"` (bàn phím số của trang thay bàn phím máy để không che màn hình); máy có bàn phím thật giữ `numeric`.
- Bảo mật bất biến: không import `lib/math.ts` hay `server/learning/*` vào client; `parts.tsx` chỉ nhận dữ kiện/gợi ý do máy chủ trả. Khung dữ kiện không có `aria-label` nhắc lại nội dung.

## Kiểm (chạy thật, tuần tự, sau `npm run build`)
- `npm test`: 367/367 (gồm kiểm bundle `.next/static` không chứa đáp án). `npm run typecheck`: sạch. `npm run build`: thành công.
- e2e mới `e2e/ux_it_chu_hoi_bai.e2e.py`: **249/249** (4 kích thước × từng bước).
- e2e hiện có: child_ux 60/60, wiring 21/21, round16 21/21, round2 41/41, review_fe 66/66, a11y_keyboard 18/18, child_words 52/52 (có lỗi in tiếng Việt cp1252 của chính script khi đọc stdout seed, không ảnh hưởng kết quả).

Số đo ở 390×844 (từ nhìn thấy, gồm thanh điều hướng, trừ đề toán/bàn phím số): chọn cách hỏi 19; chụp ảnh 21; ảnh chưa đọc được 23; gõ đề 22; xác nhận 13; chọn phép 29; sai phép + gợi ý 43; tính 28; sai kết quả 40; đúng 25; câu nhỏ 17; xong 20. Chiều cao nội dung 775–866 px (≤1,5 viewport = 1266 px); màn chọn cách hỏi cao 775 px, không cuộn, bốn lối nằm trên thanh dưới.

Ngân sách tự đặt (F3 chỉ cho 24 từ ở bước chọn nguồn): 24 cho bước chọn/gõ/xác nhận/ảnh; 32 cho chọn phép và tính; 46 khi có gợi ý (câu gợi ý do máy chủ trả dài 10–13 từ); 26 cho màn đúng.

## Thay đổi test/e2e (không hạ kiểm tra)
- `tests/fe-round16.test.ts`: kiểm "Facts không có aria-label" đổi nguồn sang `parts.tsx` (khối Facts đã tách file), thêm assert tìm thấy khối.
- Selector theo thiết kế mới: `.facts/.eq/input.num-input/.bubble/.hint-card` → `data-testid` (facts, eq, num-input, lac-say, hint); tên nút như trên; câu Lạc "Con đã thử một cách" → "Chưa đúng"; "đã kết thúc bài này" → "Xong bài rồi"; "không đoán đề" → "chưa đọc được". Bỏ bước bấm "Con thử làm luôn" (màn đã bỏ).
- child_ux Ca 04: gợi ý nay nằm trên các lựa chọn (BE08), vẫn kiểm đề + 3 lựa chọn nằm trên thanh dưới. Ca 09 "ô nhập là numeric": chấp nhận `numeric` hoặc (`none` kèm bàn phím số hiện).
- round2 N-11: câu chào có tên không còn ở Hỏi bài, nên kiểm biệt danh từ máy chủ ở trang Nhà ("Ann"), chặt hơn trước (bỏ nhánh "con").

## Hạn chế
- Chưa thử máy thật, chưa quan sát trẻ. Bàn phím số chỉ kiểm bằng Chrome mô phỏng cảm ứng.
- Ở 360×780 màn tính khi đang hiện gợi ý phải cuộn thêm để thấy hết bàn phím (chiều cao vẫn trong 1,5 viewport theo e2e); đề và ô nhập vẫn thấy khi ở đầu trang.
- Bước nhiều câu (`multi`, `photoPick`) và đề mẫu hiện câu đề dài nguyên văn (là nội dung người dùng), nên vượt ngân sách chữ; không đo ngân sách ở các bước này.
- Reader ảnh chưa nối; luồng `photoCheck` (sửa số trong ảnh) đã đổi giao diện nhưng chưa có e2e vì chưa có Reader thật.
- Ảnh chụp: `docs/reports/ux-it-chu-sau/hoi-bai-*.png` (13 bước × 4 kích thước).
