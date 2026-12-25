# Lạc — giao diện web (bản thử)

Next.js + TypeScript, chạy hoàn toàn bằng dữ liệu giả trong tab (sessionStorage). Chưa có backend, AI, OCR hay xác thực thật.

```
cd web
npm install
npm run dev          # http://localhost:3000
npm test             # luật task và gợi ý ôn
npm run build
```

| Khu trẻ | Khu phụ huynh (mã thử 1234) |
|---|---|
| `/` trang chính | `/phu-huynh/dang-nhap` |
| `/hoi-bai` | `/phu-huynh` tổng quan |
| `/viec-hom-nay`, `/viec-hom-nay/[id]` | `/phu-huynh/giao-viec` |
| `/chuan-bi-cap` | `/phu-huynh/viec/[id]` |
| `/tien-bo` | `/phu-huynh/tien-bo` |
| `/gioi-thieu` | `/phu-huynh/ho-so` |

Màu nằm ở biến CSS đầu `app/globals.css`, linh vật ở `public/lac/`. Luật trạng thái task ở `lib/tasks.ts`; khi có backend, server phải kiểm lại toàn bộ, giao diện không phải lớp phân quyền.

## Chưa làm

- Ảnh nhiều đề; đọc ảnh thật (hiện chọn đề mẫu sau khi chụp).
- Lọc hồ sơ theo Bước làm / Kiến thức / Chủ đề, lịch sử nhóm theo ngày.
- "Báo chưa đúng" đang loại hẳn bằng chứng, chưa hoàn tác được.
- Kiểm thử trình đọc màn hình, bàn phím và thử với trẻ/phụ huynh thật.

## AI của "Chơi với Lạc" (mặc định tắt)

Tắt thì mọi hoạt động dùng câu soạn sẵn. Muốn bật cần đủ biến môi trường máy chủ **và** ba mẹ đồng ý mục đích `companion_ai`. Chưa thử với mô hình thật.

| Biến | Ý nghĩa |
|---|---|
| `LAC_AI_MODE=live` | cờ bật |
| `LAC_AI_PROVIDER=anthropic` | hiện chỉ có giá trị này |
| `LAC_AI_KEY` | khóa nhà cung cấp; không đưa vào repo |
| `LAC_AI_MODEL` | tùy chọn, mặc định `claude-opus-5-6` |
| `LAC_AI_BASE_URL` | chỉ nhận khi `NODE_ENV` khác `production`, để thử bằng máy chủ giả |

Trần 40 yêu cầu AI mỗi bé mỗi ngày, đếm trong bộ nhớ tiến trình (khởi động lại là về 0).

## AI của "Lạc giảng bài" và đọc ảnh đề (mặc định tắt)

Máy này chưa có khóa: **chưa thử lần nào với API thật**, chỉ với nhà cung cấp giả.

Bật cần đủ biến `LAC_AI_*` như trên **và** ba mẹ đồng ý mục đích riêng `tutor_ai` (đồng ý `companion_ai` không bao phủ). Ảnh cần thêm quyền `photo`; màn hình hiện nút chụp khi build với `NEXT_PUBLIC_LAC_READER=1` hoặc khi dùng `GET /api/tutor/ready` → `{ai, photo}`.

| Việc | Mã | Luật |
|---|---|---|
| Bài giảng khi bộ giải và bài soạn sẵn không làm được | `server/tutor/ai/pipeline.ts` | `checkLesson` + luật thêm (`gate.ts`); Toán phải trùng đáp số với một lượt giải độc lập; môn khác qua lượt soát; thử lại một lần; tối đa 42 giây |
| Câu hỏi thêm về một bước | `ai/aside.ts` | tối đa 3 dòng, không chứa số đang giấu (kể cả viết bằng chữ); 12 giây |
| Đọc ảnh đề | `server/media/reader-live.ts` | gỡ EXIF trước khi gửi; số không chắc để `___` cho bé nhập; có người hay không phải bài thì chỉ trả mã lỗi |

Trần 30 lượt mỗi bé mỗi ngày (tính riêng với khu Chơi), một lượt cùng lúc. Gửi đi đã che biệt danh, email, liên kết, số điện thoại. Không log nội dung.

Người lớn thử chất lượng trước khi cho bé dùng (tốn tiền):

```
node scripts/try-tutor-ai.ts "Vì sao lá cây màu xanh?"
node scripts/try-tutor-ai.ts --all --yes   # 60 câu giả trong scripts/tutor-questions.json
```

Kiểm thử: `tests/tutor-ai.test.ts`, `tests/tutor-reader.test.ts`; trình duyệt: `LAC_DIST_DIR=.next-ai python e2e/lac_ai.e2e.py` (cổng 3841).

Giới hạn: lượt giải độc lập và lượt soát không thay được giáo viên; bài Toán có đáp án không phải là số (so sánh, chọn) bị bỏ; hạn mức lượt gọi nằm trong bộ nhớ một tiến trình.
