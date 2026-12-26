# Lạc — giao diện web (bản thử)

Next.js + TypeScript, có máy chủ (`node:sqlite`) và bản demo chỉ chạy trong tab. Bản thử, chỉ dùng dữ liệu giả. Thiết kế hiện tại: [docs/38](../docs/38-lac-va-xuong-tro-choi.md).

```
cd web
npm install
npm run dev          # http://localhost:3000
npm test             # luật quyền, đồng ý, việc, xóa dữ liệu, an toàn, máy giải, xưởng trò chơi
npm run typecheck
npm run build
```

| Khu trẻ | Khu ba mẹ |
|---|---|
| `/` một màn Lạc (trò chuyện, giảng bài, xưởng trò chơi, việc ba mẹ giao) | `/phu-huynh/dang-nhap` đăng ký, hoặc chỉ nhập PIN khi trả máy |
| `/vao` con đăng nhập trên máy riêng | `/phu-huynh/bat-dau` tên gọi, tuổi, hai công tắc |
| `/gioi-thieu/nguoi-lon` tìm người lớn | `/phu-huynh` trang chính: việc chờ đồng ý, giao việc, trò con làm, bài con đã mở, đưa máy |
| | `/phu-huynh/cai-dat` công tắc, số phút mỗi lần, thêm con, máy riêng, xóa dữ liệu |

Đường dẫn của các màn đã xóa được chuyển hướng (`next.config.mjs`). Mã cũ lấy lại được từ git `e08127e`; bảng dữ liệu cũ giữ nguyên.

## Đồng ý của ba mẹ

Mặc định tắt. "Cho con nói chuyện với AI" bật `companion_ai`, `tutor_ai`, `photo` và `guidance` (cần cho bài giảng và "Bài con đã mở"). "Lưu trò con làm" là `companion`; tắt là xóa trò. Đồng ý cho AI ghi kèm nhà cung cấp (`p0.1@deepseek`): máy chủ đổi `LAC_AI_PROVIDER` thì đồng ý cũ không còn hiệu lực và ba mẹ được hỏi lại. Đồng ý ghi trước thay đổi này, không kèm tên, cũng phải hỏi lại.

## Trình duyệt

```
LAC_DIST_DIR=.next-man python e2e/lac_mot_man.e2e.py   # màn của con, cổng 3851
LAC_DIST_DIR=.next-don python e2e/ba_me.e2e.py         # đường của ba mẹ và số lần chạm, cổng 3423
```

Chưa làm: thử với trẻ và ba mẹ thật; trình đọc màn hình; "Bài con đã mở" chỉ hiện tên dạng bài và phép tính dựng từ số của đề, không trả đề con gõ; mới ghi bài Toán, chưa ghi bài môn khác do AI giảng.

## Nhà cung cấp AI (mặc định tắt)

Không có AI thì màn Lạc dùng câu soạn sẵn và ba trò mẫu. Muốn bật cần đủ biến môi trường máy chủ **và** ba mẹ đồng ý mục đích `companion_ai`. Hai nhà cung cấp: Anthropic (chưa thử với mô hình thật) và DeepSeek `deepseek-flash` (đã thử thật ngày 2026-12-25, mẫu nhỏ: số liệu ở mục dưới).

| Biến | Ý nghĩa |
|---|---|
| `LAC_AI_MODE=live` | cờ bật |
| `LAC_AI_PROVIDER` | `anthropic` hoặc `deepseek` |
| `LAC_AI_KEY` | khóa nhà cung cấp; không đưa vào repo |
| `LAC_AI_MODEL` | tùy chọn, mặc định `claude-opus-5-6` hoặc `deepseek-flash` |
| `LAC_AI_BASE_URL` | chỉ nhận khi `NODE_ENV` khác `production`, để thử bằng máy chủ giả |

**DeepSeek chỉ để người lớn thử bằng dữ liệu giả**: điều khoản của họ cấm chatbot nhắm tới người dưới 18 tuổi (xem docs/38).

DeepSeek: schema đủ điều kiện được ép bằng strict tool (beta, `/beta/chat/completions`); schema truyện dùng JSON mode kèm schema trong lời dặn; tắt suy nghĩ trừ khi yêu cầu có `effort`. Cả hai nhà cung cấp có thêm `stream()` (chữ thuần trả dần, nhiều lượt), chưa có route hay màn hình; chữ ra chưa qua cổng kiểm. `next dev`/`next build`/`next start` tự nạp `.env.local`, nên e2e đặt sẵn biến AI giả hoặc `mock`.

## AI của "Lạc giảng bài" và đọc ảnh đề (mặc định tắt)

Anthropic: **chưa thử lần nào với API thật**. DeepSeek (ngày 2026-12-25, qua `scripts/try-tutor-ai.ts`): giảng bài còn **hay bị cổng kiểm loại**, nhất là bài có hình (phân số, câu, sơ đồ); lần chạy đầu 3/8 câu ra bài, các câu trượt vẫn chưa ổn định sau khi chỉnh. Mỗi câu 4 đến 15 giây, khoảng 0,001 đến 0,003 USD (giá ngoài giờ cao điểm). Đọc ảnh đề: mới thử một ảnh chữ in giả, đọc đúng.

Bật cần đủ biến `LAC_AI_*` như trên **và** ba mẹ đồng ý mục đích riêng `tutor_ai` (đồng ý `companion_ai` không bao phủ). Ảnh cần thêm quyền `photo`; màn hình hiện nút chụp khi build với `NEXT_PUBLIC_LAC_READER=1` hoặc khi dùng `GET /api/tutor/ready` → `{ai, photo}`.

| Việc | Mã | Luật |
|---|---|---|
| Bài giảng khi bộ giải và bài soạn sẵn không làm được | `server/tutor/ai/pipeline.ts` | `checkLesson` + luật thêm (`gate.ts`); Toán phải trùng đáp số với một lượt giải độc lập; môn khác qua lượt soát; thử lại một lần; tối đa 42 giây |
| Câu hỏi thêm về một bước | `ai/aside.ts` | tối đa 3 dòng, không chứa số đang giấu (kể cả viết bằng chữ); 12 giây |
| Đọc ảnh đề | `server/media/reader-live.ts` | gỡ EXIF trước khi gửi; số không chắc để `___` cho bé nhập; có người hay không phải bài thì chỉ trả mã lỗi |

Trần 30 lượt mỗi bé mỗi ngày (tính riêng với trò chuyện), một lượt cùng lúc. Gửi đi đã che biệt danh, email, liên kết, số điện thoại. Không log nội dung.

Người lớn thử chất lượng trước khi cho bé dùng (tốn tiền):

```
node scripts/try-tutor-ai.ts "Vì sao lá cây màu xanh?"
node scripts/try-tutor-ai.ts --all --yes   # 60 câu giả trong scripts/tutor-questions.json
```

Kiểm thử: `tests/tutor-ai.test.ts`, `tests/tutor-reader.test.ts`.

Giới hạn: lượt giải độc lập và lượt soát không thay được giáo viên; bài Toán có đáp án không phải là số (so sánh, chọn) bị bỏ; hạn mức lượt gọi nằm trong bộ nhớ một tiến trình.
