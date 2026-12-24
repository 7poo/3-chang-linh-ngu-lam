# Demo có lịch sử phong phú (một tài khoản demo duy nhất)

Toàn bộ là dữ liệu GIẢ có nhãn [DEMO]. Không dùng dữ liệu trẻ thật.

## Lệnh
- `cd web && npm run seed:demo` đặt lại gia đình demo rồi nạp lịch sử (chạy lại luôn ra cùng cấu trúc).
- `npm run seed:demo -- --basic` chỉ tạo gia đình trống như trước.
- Đăng nhập: phụ huynh `demo-phuhuynh` / `246810`; bé `demo-be` / `1357` (ở /vao). Trẻ "[DEMO] Bé Mít", 9 tuổi.
- Từ chối khi NODE_ENV=production hoặc LAC_ENV=real. Chỉ xóa và dựng lại `demo-family` (có `is_demo = 1`).
- Mã: `web/scripts/seed-history.ts` (mới), `web/scripts/seed-demo.ts` (main gọi thêm lịch sử), `web/tests/seed-history.test.ts`.

## Đã seed (chạy ngày 22/12/2026)
Mọi ghi đi qua hàm dịch vụ thật (tasks, consent, media, learning) với Principal thật và đồng hồ giả lập, không INSERT thẳng vào bảng bằng chứng.
- 36 việc: 23 ba mẹ đã xác nhận, 5 đã giao, 3 đang làm, 2 con báo xong chờ ba mẹ, 2 bản nháp, 1 đã hủy. Gồm "Chuẩn bị cặp" và "Học bài" trải 14 ngày.
- 11 lời nhắn, có ca bé xin giúp rồi được giúp, ca ba mẹ mở lại sau xác nhận kèm lý do, ca bé tự mở lại, ca tạm dừng, ca hỏi gợi ý.
- Hôm nay: một yêu cầu giúp còn mở, một việc chờ xác nhận, một việc vừa mở lại có lý do, một việc đã xác nhận, một việc chưa bắt đầu. Hôm qua và hôm kia còn việc dở (để thẻ "Cần ba mẹ" có mục từ ngày khác).
- Bật learning_profile qua đường đồng ý thật (mở grant). 13 phiên Hỏi bài với bài trong kho (Toán cộng/trừ/nhân một bước), có gợi ý, xem cách làm (solution_viewed), lần sai rồi đúng sau gợi ý, bỏ dở. Kết quả: 25 quan sát hợp lệ ở 10 bước, trải 9 ngày khác nhau; có ca ít quan sát (nhân) và ca chỉ có làm với hỗ trợ.

## Kiểm
- API thật (cổng 3000): `/api/tasks` trả 36 việc đúng phân bố trên; `/api/summary/demo-child` hôm nay 30 mục, hôm qua 21 mục; `/api/learning/demo-child/profile` trả 10 bước cho cả phụ huynh và bé, không lỗi.
- `npm test` 332 pass, `npm run typecheck` sạch. 6 test mới: lặp lại, chỉ gia đình demo, từ chối production, trạng thái việc, hồ sơ và bất biến grant, thu hồi quyền đưa bằng chứng ra khỏi phạm vi. e2e round* dùng CSDL riêng nên không bị ảnh hưởng.
- Ảnh chụp: `docs/reports/demo-lich-su/` (phụ huynh: hom-nay, tien-bo, giao-viec; bé: nha, cua-to, viec-hom-nay; 390x844 và 1280x800). Không có lỗi console, không tràn ngang.

## Giới hạn của dữ liệu (không phải lỗi seed)
- Nhãn "đủ bằng chứng" không thể xuất hiện: luật hồ sơ `PROFILE_RULE.enabled = false` (chưa duyệt chuyên môn), nên mọi bước là "Chưa đủ dữ liệu". Hơn nữa luật cần ít nhất 4 bài khác nhau trong một bước, mà kho chỉ có 2 bài (3 với phép nhân) cho mỗi bước và bài lặp bị loại (`repeat_item`), nên kể cả bật luật cũng chưa đạt. Cần quyết định sản phẩm hoặc mở rộng kho bài.
- Mức hỗ trợ tính theo cả phiên: gợi ý ở bước "chọn phép tính" làm bước "tính" cùng phiên bị coi là có hỗ trợ (đúng luật hiện hành).
- Mốc của "hôm nay" bị kẹp trước giờ chạy; nếu chạy sớm sáng thì nhiều sự kiện hôm nay trùng một thời điểm.

## Lỗi/chưa ổn quan sát được trên giao diện (chưa sửa, để người khác xử lý)
1. Tiến bộ (phụ huynh và bé) không có biểu đồ 7/30 ngày: chỉ có danh sách thẻ theo bước. Bước tiến theo thời gian không nhìn thấy.
2. Tiến bộ phụ huynh: tóm tắt "Mới có ít quan sát" nói 17 lần (chỉ tính lượt được tính), trong khi các thẻ bên dưới tổng cộng nhiều hơn (có lần lặp bị loại); dễ gây lệch số. 10 thẻ bước đều giống nhau (cùng chip "Chưa đủ dữ liệu"), khó quét; trang dài (~5500px ở 390px).
3. Màn "Hôm nay" phụ huynh: ô "Luyện tập của con, Hôm nay (0)" luôn 0 vì chỉ đọc bộ nhớ trên thiết bị, không đọc phiên Hỏi bài từ máy chủ; gây hiểu nhầm khi bé đã hỏi bài.
4. "Hôm nay": ba ô đếm (Cần giúp / Chờ ba mẹ / Đã xác nhận = 1/1/1) nhưng ngày có 5 việc; việc "Đã giao" và việc mở lại không thuộc ô nào, không giải thích.
5. Bé, "Việc hôm nay" (/viec-hom-nay): danh sách "Ba mẹ đã xác nhận" liệt kê toàn bộ 23 việc, nhiều dòng trùng tên "Chuẩn bị cặp cho ngày mai" không có ngày, không gấp bớt hay phân trang; trang dài hơn 5000px. Nhóm "Con đã báo xong" cũng không có ngày ở việc cũ.
6. Bé, trang Nhà: "Việc hôm nay 5" chỉ hiện một thẻ là việc dở của hôm qua (Viết nhật ký ngắn, tạm nghỉ), không ưu tiên việc của hôm nay.
7. Bé, Của tớ: toàn "Chưa đủ dữ liệu" kèm đoạn văn lặp lại ở mọi thẻ, nên khối trông đơn điệu; nút "Xem lịch sử" nằm cuối trang rất dài.
