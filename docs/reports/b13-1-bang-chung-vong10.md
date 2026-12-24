# B13-1: bằng chứng hiện có và còn thiếu (Người A, sau vòng 10)

Tiêu chí B13-1: thu hồi chặn xử lý mới; xóa lan truyền DB/media/cache/summary/provider và dữ liệu dẫn xuất; kiểm retry; backup restore không hồi sinh dữ liệu đã xóa.
Trạng thái: CHƯA ĐẠT B13-1. Dưới đây chỉ liệt kê cái đã có test và cái chưa có bằng chứng, không tuyên bố đạt.

| Hạng mục | Bằng chứng | Trạng thái |
|---|---|---|
| Thu hồi chặn xử lý mới | `server-round6/7/8.test.ts` (evidence_revoked sau thu hồi/xóa) | Có test máy chủ |
| Xóa DB: lrn_*, sự kiện, detail | `server-round9.test.ts` (R9-03), `consent.test.ts` | Có test |
| Xóa media (DB + tệp) | `media.test.ts`, `consent.test.ts` | Có test (không chạy lại ở vòng 10) |
| Dữ liệu dẫn xuất: ảnh chụp hồ sơ (`lrn_snapshots`, `lrn_snapshot_sources`) | `server-round10.test.ts` "B13-1: xóa learning_profile xóa luôn ảnh chụp hồ sơ..." (có ảnh chụp trước, 0 sau, hồ sơ dựng lại n=0) | Có test mới |
| Summary phụ huynh | Không có bảng cache: `buildSummary` dựng theo yêu cầu từ `task_events`. `server-round10.test.ts` "tóm tắt ... sau khi xóa child_all": `task_events` = 0 và dựng tóm tắt trả 404 | Có test mới |
| Cache trình duyệt/FE | `lib/api-client.ts` purge khi đổi danh tính (`fe-*.test.ts`, e2e round2..5, round10) | Có test/e2e FE; không phải cache máy chủ |
| Cache HTTP máy chủ/CDN | Chưa có lớp cache máy chủ trong repo; chưa kiểm tiêu đề `Cache-Control` của ảnh/API sau xóa | Thiếu |
| Retry xóa | `consent.test.ts`, `server-round9.test.ts` (partial/failed rồi chạy lại) | Có test |
| Provider | `server/consent/purge.ts`: provider trả `unconfirmed` (MVP dùng mock, không gửi định danh). Job nội bộ `done` KHÔNG chứng minh nhà cung cấp đã xóa | Thiếu; cần quyết định nhà cung cấp thật và xác nhận xóa |
| Backup restore | Chưa có quy trình sao lưu/khôi phục, chưa có test khôi phục bản sao có dữ liệu đã xóa (cần danh sách xóa/tombstone áp lại sau restore) | Thiếu |
| Migration trên DB lưu ổ đĩa | Chỉ kiểm trên SQLite trong bộ nhớ | Thiếu |

Việc cần làm tiếp để đóng B13-1: (1) tombstone xóa theo trẻ và quy trình áp lại sau restore kèm test; (2) kiểm `Cache-Control: no-store` cho đường trả dữ liệu trẻ; (3) quyết định provider thật và cơ chế xác nhận xóa; (4) migration trên DB tệp.
