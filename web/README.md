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
