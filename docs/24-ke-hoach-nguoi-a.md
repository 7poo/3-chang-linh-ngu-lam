# 24 — Kế hoạch dựng ứng dụng đầy đủ (Người A, MVP)

Mục tiêu: một ứng dụng chạy được từ checkout sạch (`web/`, Next.js + `node:sqlite`, không thêm gói npm), có máy chủ thật cho phiên, giao việc, ảnh đề, ngữ cảnh, đồng ý/xóa, hồ sơ năng lực và tóm tắt. Người A lo FE, BE và luồng hoạt động. Agent Lạc, voice và harness là việc của B/C, không làm ở đây; chỉ chừa điểm nối (hàm kiểm quyền, mock) để họ gắn vào. Chỉ dùng dữ liệu giả. Không gọi nhà cung cấp AI thật trong test. Đây là kế hoạch làm trước, không chờ B/C; khi B/C bàn giao thì đối chiếu lại.

## Hợp đồng chung (mọi agent tuân theo)

- Máy chủ ở `web/server/<module>/`, route ở `web/app/api/<module>/**/route.ts`. Mỗi agent **chỉ sửa thư mục được giao**. Sửa file ngoài phạm vi thì ghi đề xuất trong báo cáo.
- Import trong `web/server/**` và `web/lib/**` dùng đường dẫn tương đối kèm đuôi `.ts` (giống `web/tests/logic.test.ts`) để `node --test` chạy được, không dùng alias `@/`. Route handler (`app/api`) cũng dùng đường dẫn tương đối.
- DB: `web/server/db/index.ts` xuất `getDb()` (đường dẫn từ `LAC_DB`, mặc định `web/.data/lac.sqlite`, `:memory:` cho test) và `migrate(db)`. Migration là file SQL đánh số trong `web/server/db/migrations/`. Dải số: nền 000–099, auth 100–199, task 200–299, media 300–399, learning 400–499, consent 500–599, agent 600–699. Không đổi migration đã có, chỉ thêm.
- Quyền: server tự suy ra `Principal {familyId, role, childId?, sessionId, purposes[], accessEpoch}` từ cookie phiên. Không tin scope do client gửi. Hàm `requirePrincipal(req, {role, purpose})` ở `web/server/auth/principal.ts`.
- Task, quyền và đồng ý nằm trong mã tất định. LLM/agent không bao giờ xác nhận hoàn thành, không cấp quyền.
- Lỗi trả JSON `{error:{code,message}}` với mã HTTP đúng. Ghi sự kiện cùng giao dịch với đổi trạng thái.
- Test: `web/tests/<module>.test.ts`, chạy bằng `npm test` (glob `tests/**/*.test.ts`).
- Không commit, không chạy harness `start/complete`, không dùng khóa API hay dữ liệu thật.

## Các làn việc

| Làn | Phiếu A | Thư mục |
|---|---|---|
| Nền | B04a, B16c | `server/db`, `server/http.ts`, `scripts/` trong web, `app/api/health` |
| Danh tính | B05a, B08d | `server/auth`, `app/api/auth`, `app/api/family` |
| Task + tóm tắt | B06a, B11a | `server/tasks`, `server/summary`, `app/api/tasks`, `app/api/summary` |
| Ảnh, ngữ cảnh, xóa | B10i, B12a, B13a | `server/media`, `server/context`, `server/consent`, `app/api/media`, `app/api/consent` |
| Hồ sơ Toán | B17b, B17d, T05 | `server/learning`, `app/api/learning` |
| Tài liệu | B03b, B03d, B03g | `docs/adr`, `docs/openapi`, `web/server/fixtures` |
| FE nối API | B05b, B07a, B09b, B10c, B17f, T07, T11, UX/UI | `web/app/**`, `web/components/**` (sau khi API xong) |

## Làn chỉnh sửa tiếp theo sau rà soát tổng thể (23/12/2026)

Toàn bộ danh mục đóng băng/cắt giảm và các phiếu sửa bắt buộc cho cả Backend/AI (`FIX-BE-01` → `FIX-BE-06`) lẫn Frontend/UX (`FIX-FE-01` → `FIX-FE-07`) đã được chốt chi tiết tại **[26 — Rà soát tổng thể & Đặc tả chỉnh sửa FE/BE bắt buộc](26-de-nghi-chinh-sua-fe-be.md)**. Mọi coding agent (Claude Code, Codex/GPT) đọc tài liệu 26 trước khi nhận việc mới.
