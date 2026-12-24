# 26 — Rà soát tổng thể & Đặc tả chỉnh sửa FE/BE bắt buộc (Chốt cuối Hội đồng 3 Model)

**Ngày chốt:** 23/12/2026 · **Hội đồng rà soát:** Gemini (Trưởng nhóm chốt cuối) + Anthropic Claude Code ([báo cáo Claude](reports/danh-gia-claude-vong-chot-26.md)) + OpenAI GPT/Codex ([báo cáo GPT](reports/danh-gia-gpt-codex-vong-chot-26.md)).  
**Trạng thái:** **ĐẶC TẢ KỸ THUẬT ĐÃ KHÓA HỢP ĐỒNG LIÊN LÀN** để giao cho **Claude Code** và **Codex (GPT)** triển khai theo từng vòng kiểm chứng. Tài liệu này không tự ý phê duyệt các ADR sản phẩm đang mở ở [09](09-decisions-and-open-questions.md) và không thay thế quan sát người dùng thật `B01-2`.

---

## 1. Chẩn đoán tiến độ thực tế: “Pháo đài bảo vệ căn phòng trống”

| Phân hệ | Trạng thái trong `.harness/state.json` | Thực tế trong mã nguồn `web/` | Khoảng trống sống còn cần lấp ngay |
|---|---|---|---|
| **Nền tảng Auth, Quyền, Consent, Xóa** (`B04, B05, B12, B13`) | `pending` | **Rất sâu (8/10):** 20 SQL migrations (`000` → `910`), cookie phiên `HttpOnly`, `Principal` suy ra ở server, `access_epoch`, `learning_grants`, `evidence_generations`, 6 views `evidence_in_scope*`, 53 tệp unit test (`428/428` pass), 26 tệp Playwright E2E | `authenticateParent` chưa giữ chỗ chống dò PIN song song; thiếu HTTP route cho `declared_context`; `web/README.md` và `/gioi-thieu` vẫn ghi nhầm là *"chưa có backend, chỉ chạy dữ liệu giả"* |
| **Cổng kiểm thử Harness & CI** (`B04`) | `H00, H01 = done` | `.harness/config.json` đã có `web-build`, `web-logic` (8 tests), `math-prototype`, nhưng **bỏ sót 52/53 tệp test còn lại (~420 tests) và `typecheck`**; `.github/workflows/harness.yml` chưa cài Node.js | Mở full test suite + `typecheck` + kiểm bundle sau `build` trên cả Harness và GitHub Actions |
| **Hỏi bài Toán lớp 3** (`B01, B10a/k`) | `B01 = paused` | Đã viết `web/lib/math-eval.ts` (384 dòng) và `web/lib/curriculum.ts` (1.532 dòng, 44 bài Toán 3 tập 1) **nhưng bỏ hoang 100% ngoài runtime**. `lesson-core.ts` và `hoi-bai/flow.ts` chỉ khớp chuỗi tuyệt đối **15 câu cứng** (11 `bank` + 4 `photos`, thiếu cả phép `: Chia`) | **Điểm nghẽn số 1 (4/10):** Học sinh gõ đề thật trong vở chỉ khác 1 từ hoặc 1 con số là bị chặn ở màn `unsure` / `422 not_gradable` |
| **Đọc ảnh đề & AI Gateway** (`B02, B08, B10b`) | `pending` | Đã có upload riêng tư, kiểm magic-byte MIME, `extraction_version`, TTL 24h và `runGuarded`, nhưng **chưa có Reader/Gateway adapter** nên ảnh tải lên kẹt ở `awaiting_extraction` | Dựng `web/server/ai/{config,gateway,reader}.ts` với `MockReader` theo hash fixture an toàn (và cổng chờ benchmark `B02` trước khi bật `live`) |
| **Vòng lặp Gia đình** (`B06, B07, B09, B11`) | `pending` | Máy trạng thái việc, phản hồi, mở lại và tóm tắt có nguồn đã chạy thật với SQLite | Đứt liên kết `task_id` giữa việc học và phiên Hỏi bài; `store.tsx` nuốt `ask_hint`; ẩn nút trẻ tự `reopen` ở `mode="api"`; bẫy nút `"Trả máy"` trên máy riêng của bé; mẫu `"Chuẩn bị cặp cho ngày mai"` dễ chọn nhầm ngày; `listTasks` bị `3N + 1` câu SQL |

---

## 2. Quyết định Phạm vi: Làm ngay vs Đóng băng vs Cắt giảm

### 2.1. Làm ngay để sản phẩm dùng được thật (Ưu tiên P0 → P1)
1. **Giải Toán lớp 3 tự nhập 1 bước đủ 4 phép tính (`+`, `−`, `×`, `:` chia hết):** Hợp nhất bộ phân tích đề tất định vào server, chấm thống nhất ở cả 3 điểm (`check`, `appendEvent`, `verify`), trả gợi ý 4 mức `≤ 8 từ/câu` không lộ đáp án.
2. **Khép kín luồng Gia đình ↔ Việc học ↔ Hỏi bài:** Gắn `task_id` tùy chọn vào `study_sessions`, có nút `"Về việc đang làm"`, mở lại `ask_hint` và quyền trẻ tự `reopen` việc vừa báo xong, đổi mẫu `"Soạn cặp sách buổi tối"` + mẫu chọn nhanh việc học Toán.
3. **Gỡ rào cản thiết bị riêng của bé (`/vao` & `Trả máy`):** Ẩn `"Trả máy"` ở trang Nhà khi bé đăng nhập tài khoản riêng (`viaAccount = true`), thoát đúng về `/vao`, hỗ trợ link/QR `/vao?u=<login>` không chứa bí mật và nút hiện số PIN.
4. **Mở cổng kiểm thử thật 100% (`typecheck` → `build` → `428+ unit tests` → `E2E`).**

### 2.2. Đóng băng chủ động (Dừng refactor hạ tầng chưa có lỗi thực tế)
- **Không chủ động mở vòng refactor mới** trên 20 migrations `000`–`910` (`access_epoch`, `learning_grants`, `evidence_generations`, 6 views `evidence_in_scope*`, `deletion_requests`, `tab-identity`), **trừ khi** phát hiện lỗi làm lộ dữ liệu chéo gia đình hoặc ghi nhận lại bằng chứng đã thu hồi.
- **Giữ `node:sqlite` + lưu ảnh đĩa cục bộ** cho dev/demo/thử nghiệm có kiểm soát 1 tiến trình theo [ADR-003](adr/ADR-003-005-kien-truc.md).
- **Giữ trạng thái `ĐỀ XUẤT`** cho định hướng learning-led và Hành trình của con theo đúng [09](09-decisions-and-open-questions.md) và [25](25-hanh-trinh-cua-con.md).

### 2.3. Cắt bỏ / Hoãn khỏi đợt chỉnh sửa này (De-scope)
- **Cắt khỏi giao diện:** Nút `"Lưu nháp"` mồ côi trên màn Giao việc; nút `"Lịch sử"` trùng lặp (`ChildHistory.tsx`) góc trên phải màn `Của tớ` của bé; khối dead-code `helpSessions` trên trang Hôm nay của phụ huynh; câu cứng *"bản thử dữ liệu giả"* ở `/gioi-thieu` khi chạy `mode === "api"`.
- **Hoãn sang Chặng sau `B01-2` / `B02`:**
  - Bài Toán lời văn 2 bước và phép chia có dư (`DIV_REM`) trên giao diện chấm từng bước (ở Chặng 1 nhận diện đúng và trả thông báo hướng dẫn nhờ người lớn, không đoán bừa, tránh xung đột `409 opportunity_closed`).
  - Bật `LAC_AI_MODE=live` / `LAC_READER_MODE=live` với dữ liệu thật trước khi hoàn tất benchmark `B02` và duyệt điều khoản provider.
  - 12 bảng SQL danh mục F15, Practice Ranking Engine phức tạp, Khu vườn `X6`, Trò chơi `X2`, Voice `V01`–`V04`, Bộ nhớ suy diễn dài hạn `F12`.

---

## 3. Quy tắc Quản trị Harness, Thứ tự Kiểm tra và Hợp đồng Liên làn (`FIX-00`)

### 3.1. Tuân thủ quy trình Harness (`AGENTS.md`)
1. **Không vi phạm quy tắc một task active:** Các phiếu `FIX-*` dưới đây là các bước kỹ thuật chuẩn bị cho `B01` và hoàn thiện khung `web/` hiện hữu. Coding agent **không tự ý `harness.py start` hay `complete` các nhóm `B04`–`B17`** khi `B01-2` (quan sát người dùng thật) vẫn chưa hoàn tất.
2. **Thứ tự lệnh kiểm tra bắt buộc cuối mỗi vòng** (đặc biệt: **`build` phải chạy TRƯỚC `test`** vì `web/tests/server-ui-round16-lesson.test.ts:187` quét thư mục `.next/static` để chống lộ đáp án trong bundle client!):
   ```powershell
   python scripts/harness.py check
   npm.cmd --prefix web run db:gen      # bắt buộc chạy ngay khi thêm file SQL migration mới
   npm.cmd --prefix web run typecheck
   npm.cmd --prefix web run build       # chạy TRƯỚC npm test để kiểm tra bundle mới nhất
   npm.cmd --prefix web test
   ```
   Sau khi 5 lệnh trên đạt, với các vòng có sửa UI thì chạy thêm các bài Playwright trong `web/e2e/` và đo chữ/chiều cao qua công cụ `web/e2e/_wordcount.py`.

### 3.2. `FIX-00` (Bắt buộc làm đầu tiên) — Khóa Hợp đồng DTO & Bảo toàn Ràng buộc Bảo mật

Mọi phiếu `FIX-BE` và `FIX-FE` phải tuân thủ chính xác 6 hợp đồng dữ liệu dưới đây:

1. **Hợp đồng xác nhận đề (`POST /api/media/problems` và `POST /api/media/uploads/[uploadId]/problem-confirmation`):**
   - Server phân tích đề ngay lúc xác nhận và trả thêm trường `grading` (tuyệt đối **không chứa `op` đúng, biểu thức đúng hay `result`**):
     ```ts
     export type AskAgainReason =
       | "missing_number" | "out_of_range" | "needs_figure" | "unit_unsupported"
       | "not_recognized" | "ambiguous" | "not_exact" | "invalid" | "two_step_pending";

     export type ProblemStepSpec = { key: "plan" | "calc"; label: string; input: "op" | "integer" };

     export type ProblemGradingView =
       | { gradable: true; scope: "bank" | "parsed"; level: 0 | 1; topic: string; knowledge: string; steps: ProblemStepSpec[] }
       | { gradable: false; reason: AskAgainReason; message: string };
     ```
   - FE dùng `ProblemGradingView` (`ApiProblem & { grading: ProblemGradingView }`) để điều khiển màn giải, **bỏ sự phụ thuộc vào đối tượng `PublicItem` lấy từ `matchItem()` ở client**.
2. **Bảo toàn 100% quy tắc chống lộ đáp án & đồ thị import (`server-ui-round16-lesson.test.ts`):**
   - **CẤM** thêm trường `op`, `result`, `hint`, `a`, `b` vào `PublicItem` trong `web/lib/bank-public.ts` (`:31-34`). Trường `op: "+" | "−" | "×" | ":"` chỉ nằm ở `web/lib/math.ts` (server/demo) và trường tùy chọn `ItemLike["op"]` trong `web/lib/lesson.ts:8`.
   - **CẤM** mọi tệp client (`web/app/**` trừ `app/api/**`, `web/components/**`, và các tệp `web/lib/**` dùng ở client) import trực tiếp hoặc động `lib/math.ts`, `lib/math-eval.ts`, `server/**` (ngoại lệ duy nhất đã khóa: `lib/lesson-demo.ts` nạp động sau cờ `NEXT_PUBLIC_LAC_MODE === "demo"` trong `useLesson.ts`).
3. **Tương thích ngược mã lỗi `422 not_gradable` (`server-ui-round16-lesson.test.ts:111-122`):**
   - Khi gọi `POST /api/media/study-sessions/[sessionId]/lesson` trên đề không chấm được, máy chủ **bắt buộc giữ `status = 422` và `error.code = "not_gradable"`**, đồng thời đặt mã nguyên nhân chi tiết vào `error.reason` (`AskAgainReason`) kèm `error.message` thân thiện và `error.request_id`.
4. **Chấm thống nhất ở Server cho cả `valid_bank` lẫn `supporting` (chặn lỗ hổng client khai khống `correct`):**
   - Hàm `resolveProblemSpec(text, bankItemId)` ở `web/server/learning/lesson-core.ts` được dùng chung tại **cả 3 nơi**: `lessonAction` (`server/learning/lesson.ts`), `appendEvent` (`server/media/service.ts:365-384`), và `verifyClientObservation` (`server/learning/verify.ts:88-145`).
   - Khi `learning_profile` đang có `grant` mở: `appendEvent` tự chấm và lưu `graded_step`, `graded_outcome`, `graded_hash` cho **cả đề tự nhập/ảnh giải được** (không chỉ đề `bank`). `verifyClientObservation` bắt buộc đối chiếu `graded_outcome` do server đã chấm:
     - Chỉ đề có `pv.bank_item_id` khớp nguyên văn kho `bank` mới nhận `verifiedBank = true` (`counts_toward_standard = true`).
     - Đề tự gõ (`source = "text"`, kể cả gõ trùng chữ câu trong `bank` nhưng không có `bank_item_id`) và đề ảnh (`source = "photo"`) luôn đi vào nhánh `#support:` (`verifiedBank = false`, `counts_toward_standard = false`), nhưng `outcome` và `closes` **phải lấy từ kết quả server chấm**, tuyệt đối không tin `outcome` do client gửi lên!
   - Mọi truy vấn đọc `lrn_*` mới trong `web/server/learning/**` bắt buộc đi qua các SQL view `evidence_in_scope*` (`server-round7.test.ts:102-108`); cấm gắn bừa `// scope-exempt`.
5. **Hợp đồng `ApiMe`, `StudySession`, `TaskEvents` và `Health`:**
   - `GET /api/auth/me`: khi `role === "child"`, trả thêm `viaAccount: boolean` và `childLogin: string | null` (lấy từ `child_sessions` join `child_accounts` nếu `via_account = 1`).
   - `POST /api/media/study-sessions`: nhận `{ problem_key: string, task_id?: string }`. Nếu có `task_id`, kiểm tra task thuộc `(p.familyId, p.childId)`, `kind === "hoc"`, `status IN ('assigned', 'in_progress')` và trẻ chưa đang xóa (`deleting_at IS NULL`); không thỏa trả `404`. Kết thúc phiên học không bao giờ tự đổi trạng thái task.
   - `GET /api/tasks/events?child_id=...&from=YYYY-MM-DD&to=YYYY-MM-DD`: dùng đúng tên sự kiện domain đang ghi trong bảng `task_events`: `create`, `assign`, `start`, `pause`, `resume`, `mark_step_done`, `undo_step`, `ask_hint`, `ask_help` *(lưu ý: HTTP action là `request_help` nhưng `task_events.type` là `ask_help`)*, `resolve_help`, `child_report_done`, `confirm`, `reopen`, `reopen_confirmed`, `cancel`, `edit`.
   - `GET /api/health`: trả thêm `{ readerReady: boolean, readerMode: "off" | "mock" | "live", aiMode: "off" | "mock" | "live" }` (không lộ khóa bí mật).
6. **Phân quyền sở hữu tệp đầy đủ (không bỏ sót tệp dùng chung):**
   - **Phạm vi Làn BE:** `.harness/**`, `.github/workflows/harness.yml`, `docs/openapi/lac.yaml`, `web/scripts/**`, `web/lib/{math.ts,math-eval.ts,bank-public.ts,lesson.ts}`, `web/server/**`, `web/app/api/**`, `web/tests/**`.
   - **Phạm vi Làn FE:** `web/README.md`, `web/lib/{api.ts,store.tsx,reader.ts,overview.ts,onboarding.ts,journey.ts,tasks.ts,child-home.ts,lesson-demo.ts}`, `web/components/**`, `web/app/(child)/**`, `web/app/phu-huynh/**`, `web/app/vao/**`, `web/e2e/**`, cùng quyền cập nhật **đúng các dòng assertion đọc mã nguồn tĩnh (`readFileSync`)** trong `web/tests/{journey,onboarding,fe-round16}.test.ts` khi đổi nhãn/câu gọi API theo đặc tả (phải giữ nguyên ý nghĩa kiểm thử bảo mật/nghiệp vụ).
   - **Khuyến nghị điều phối:** Triển khai theo **7 vòng lát cắt dọc (Mục 6)** trên một checkout để kiểm chứng ngay từng bước, không chạy hai agent sửa đè cùng lúc trên một cây thư mục.

---

## 4. Đặc tả chi tiết các phiếu Backend & AI (`FIX-BE`)

### `FIX-BE-01` (P0) — Mở đủ 428+ Unit Tests, Typecheck và Kiểm Bundle trên Harness & CI
- **Tệp sửa / tạo:** `.harness/config.json`, `.harness/features.json`, `.github/workflows/harness.yml`, `web/scripts/run-tests.mjs` (mới), `web/package.json`.
- **Chi tiết thực hiện:**
  1. Viết `web/scripts/run-tests.mjs` dùng `node:fs` thu thập đệ quy toàn bộ `web/tests/**/*.test.ts` (sắp xếp theo tên tệp tất định) và chạy `node --test` để tránh lỗi glob khác nhau giữa PowerShell 5.1 và Linux bash; trỏ `npm test` trong `web/package.json` sang `node scripts/run-tests.mjs` để hai đường chạy đồng nhất 100%.
  2. Trong `.harness/config.json`, giữ nguyên `web-build`, `math-prototype`, `repository`, `codex-integration`, `harness-tests`, và bổ sung/nâng cấp:
     - `web-typecheck` (`scope: "application"`, `timeout_seconds: 90`): `["node", "web/node_modules/typescript/bin/tsc", "-p", "web/tsconfig.json", "--noEmit"]`.
     - `web-tests` (`scope: "application"`, `timeout_seconds: 180`): `["node", "web/scripts/run-tests.mjs"]` (đặt **sau** `web-build` trong danh sách `checks` để bài kiểm bundle `.next/static` trong `server-ui-round16-lesson.test.ts:187` luôn chạy thật, không bị `skip`!).
  3. Trong `.harness/features.json`: gắn `"web-typecheck"`, `"web-build"`, `"web-tests"` vào các nhóm `B04`..`B17` có `"requires_application_check": true` (riêng `B02` gắn `"web-typecheck"`, `"web-tests"`).
  4. Trong `.github/workflows/harness.yml`: thêm `actions/setup-node@v4` (Node `24`), `npm ci --prefix web`, chạy `npm --prefix web run typecheck`, `npm --prefix web run build`, `npm --prefix web test`.

### `FIX-BE-02` (P0) — Mở rộng Toán lớp 3 một bước (`+ − × :`) & Nối `math-eval.ts` vào Runtime
- **Tệp sửa:** `web/lib/math.ts`, `web/lib/bank-public.ts`, `web/lib/lesson.ts`, `web/lib/math-eval.ts`, `web/server/learning/lesson-core.ts`, `web/server/learning/lesson-content.ts`, `web/server/learning/lesson.ts`, `web/server/learning/grade.ts`, `web/server/learning/verify.ts`, `web/server/media/service.ts`, `web/tests/{math-eval,lesson,server-ui-round16-lesson,server-ui-round19}.test.ts`.
- **Chi tiết thực hiện:**
  1. **Thêm phép Chia (`:`) xuyên suốt mà không lộ `op` ra kho public:**
     - Trong `web/lib/math.ts`: mở rộng `Item["op"]` thành `"+" | "−" | "×" | ":"`, thêm chủ đề chia đều, cập nhật hàm tạo bài (`a / b` nguyên dương) và thêm bài mới ID `"E"` vào `photos`, ID `"12".."14"` vào `bank` (giữ nguyên `"A".."D"` và `"1".."11"`). Trong `web/lib/bank-public.ts`, chỉ thêm bản chiếu public `{ id, topic, knowledge, question, level }` của `"E"` và `"12".."14"` (**không có `op` hay `result`**).
     - Cập nhật `OP_ALIAS` trong `lesson-core.ts:8` và `grade.ts` nhận `":"`, `"÷"`, `"/"` → `":"`.
     - Cập nhật `OP_CODE` trong `server/learning/verify.ts:13` và `lib/lesson.ts:36` thêm `":": "DIV"` (lưu ý `regroup` chỉ áp cho `+` và `−`, không áp cho `×` và `:`).
     - Cập nhật `ops`, `working`, `hints`, `understandingCheck` trong `lesson-content.ts` cho phép `":"`, đảm bảo **mọi câu gợi ý mức 1–3 đều `≤ 8 từ`, mức 4 tối đa 2 câu mỗi câu `≤ 8 từ` (`server-ui-round19.test.ts`), không lộ thương số ở mức 1–3**, và bổ sung kiểm biểu thức chia vào test quét bundle client (`server-ui-round16-lesson.test.ts:192`).
  2. **Mở rộng `parseMathProblem` (`web/lib/math-eval.ts`) cho đề Toán lớp 3 một bước:**
     - Bổ sung các dạng 1 bước phổ biến: biểu thức trực tiếp (`a + b`, `a - b`, `a × b`, `a : b`), cộng/gộp (`GIVE_END`, `PART_WHOLE`), trừ/bớt (`TAKE_END`), so sánh hơn/kém 1 bước (`COMPARE_MORE`, `COMPARE_LESS`), tìm thành phần chưa biết 1 bước (`ADD_UNKNOWN`, `SUB_UNKNOWN`), cùng các dạng 1 bước đã có (`MUL`, `DIV`, `DIV_GROUP`, `SCALE_UP`, `SCALE_DOWN`, `SCALE_TIMES`).
     - **Nguyên tắc an toàn sư phạm:** Không đoán bừa! Đề có từ khóa gây nhiễu mâu thuẫn, số thừa, chia không hết ở dạng chia đều (`not_exact`), thiếu số (`missing_number`), cần xem hình (`needs_figure`), đổi đơn vị (`unit_unsupported`), vượt phạm vi 1.000 (`out_of_range`), hoặc bài 2 bước / chia có dư (`two_step_pending`) phải trả `{ status: "ask_again", reason, message }` rõ ràng.
  3. **Nối vào xác nhận đề, chấm bài và ghi bằng chứng (`FIX-00` mục 1–4):**
     - `confirmTextProblem` và `confirmPhotoProblem` (`server/media/service.ts`) đính kèm `grading: ProblemGradingView` vào kết quả trả về.
     - `lessonAction`, `appendEvent` và `verifyClientObservation` dùng chung `resolveProblemSpec` để chấm, sinh gợi ý 4 mức `≤ 8 từ` và xác thực bằng chứng `supporting` phía máy chủ.

### `FIX-BE-03` (P0) — Chuyển trạng thái chống dò xuống SQLite, Nối `task_id` & Mở rộng `ApiMe`
- **Tệp tạo / sửa:** `web/server/db/migrations/920_session_task_and_guards.sql` (mới), `web/server/db/migrations.generated.ts`, `web/server/learning/lesson.ts`, `web/server/media/service.ts`, `web/app/api/media/study-sessions/route.ts`, `web/server/auth/service.ts`, `web/app/api/auth/me/route.ts`.
- **Chi tiết thực hiện:**
  1. Tạo migration `920_session_task_and_guards.sql` (rồi chạy `npm.cmd --prefix web run db:gen`):
     - `ALTER TABLE study_sessions ADD COLUMN task_id TEXT;` + index `idx_study_sessions_task(family_id, child_id, task_id)`.
     - Bảng giới hạn tốc độ **theo toàn phiên** (bảo toàn đúng cửa sổ 30 lần/60 giây của `lesson.ts`, không để đổi bước/sửa đề làm reset giới hạn!):
       `lesson_session_windows (session_id TEXT PRIMARY KEY REFERENCES study_sessions(id) ON DELETE CASCADE, times_json TEXT NOT NULL DEFAULT '[]', updated_at INTEGER NOT NULL)`.
     - Bảng trạng thái bước theo phiên & phiên bản đề:
       `lesson_step_guards (session_id TEXT NOT NULL REFERENCES study_sessions(id) ON DELETE CASCADE, problem_version INTEGER NOT NULL, step_key TEXT NOT NULL, wrong_count INTEGER NOT NULL DEFAULT 0, solved INTEGER NOT NULL DEFAULT 0, quiz_tries INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (session_id, problem_version, step_key))`.
  2. Thay hoàn toàn Map `buckets` trên RAM trong `web/server/learning/lesson.ts` bằng giao dịch đọc/ghi 2 bảng trên. Mở khóa `quiz` khi **một trong hai điều kiện đúng**: `solved = 1` ở bước `calc` trong `lesson_step_guards` **hoặc** đã có sự kiện `solution_viewed` / `graded_outcome = 'correct'` trong `study_events` (nhờ đó trẻ tắt `learning_profile` giải đúng `calc` rồi máy chủ restart vẫn mở được `quiz`!).
  3. Cập nhật `startStudySession` kiểm tra và lưu `task_id` theo đúng hợp đồng `FIX-00` mục 5; cập nhật `GET /api/auth/me` trả thêm `viaAccount` và `childLogin`.

### `FIX-BE-04` (P1 — Sau khi xong Chặng 1) — Khung AI Gateway & `MockReader` an toàn theo Hash
- **Tệp tạo / sửa:** `web/server/ai/{config,gateway,reader}.ts`, `web/app/api/media/uploads/[uploadId]/complete/route.ts`, `web/app/api/health/route.ts`, `web/tests/ai-gateway.test.ts`.
- **Chi tiết thực hiện:**
  1. `config.ts`: Mặc định `LAC_AI_MODE=off`, `LAC_READER_MODE=off` ở môi trường thật; cho phép đặt `mock` ở dev/test/demo (chỉ mở `live` sau khi hoàn thành benchmark `B02` và chốt điều khoản dữ liệu provider ở [09](09-decisions-and-open-questions.md)). Công bố trạng thái qua `GET /api/health`.
  2. `gateway.ts`: Bọc lời gọi qua đúng chữ ký `runGuarded(db, principal, { purpose }, { call: async () => ..., write: (res) => ... })` (`web/server/auth/guard.ts:44`), kiểm quyền ở cả 3 mốc, không giữ transaction DB khi chờ I/O, không gửi `familyId`/`childId`/PII, áp timeout `AbortController`.
  3. `reader.ts`:
     - **`MockReader` an toàn:** Chỉ trả đề trích xuất giả lập khi `sha256` của ảnh khớp danh sách fixture thử nghiệm đã đăng ký (gồm fixture 1 câu rõ, 2 câu, thiếu số `value: null`, ảnh mờ); **mọi ảnh lạ khác phải trả `{ status: "failed", error_code: "mock_unrecognized_image", questions: [] }`** kèm thông báo rõ đang ở chế độ mô phỏng — tuyệt đối không gán bừa một đề mẫu cho ảnh chụp vở thật của trẻ!
     - **Chống gọi trùng khi retry `completeUpload`:** Khóa nguyên tử trên hàng `uploads` theo `(id, extraction_version)` khi `extraction_json IS NULL` trước khi gọi Reader, và kiểm tra kết quả `accepted` của `acceptExtraction()`.

### `FIX-BE-05` (P1) — Khử N+1 SQL trong `listTasks`, API Sự kiện `task_events.at` & Giao việc lặp
- **Tệp sửa / tạo:** `web/server/tasks/service.ts`, `web/app/api/tasks/route.ts`, `web/app/api/tasks/events/route.ts` (mới), `web/tests/tasks.test.ts`.
- **Chi tiết thực hiện:**
  1. Trong `listTasks` (`web/server/tasks/service.ts`): Gom truy vấn `task_steps` và `task_events` (gồm cả `type = 'feedback'` lẫn các sự kiện khác) bằng `WHERE task_id IN (...)` theo đúng thứ tự `ORDER BY at, rowid`, giữ nguyên hàm lọc quyền theo vai trò (`role === "child"` chỉ thấy `detail` mở lại tối đa 140 ký tự) và cách ly `(family_id, child_id)` — giảm từ `3N + 1` câu SQL xuống cố định **3 câu SQL**.
  2. Tạo `GET /api/tasks/events?child_id=...&from=YYYY-MM-DD&to=YYYY-MM-DD` (chỉ `role === "parent"`, khoảng tối đa 62 ngày): truy vấn trực tiếp trên index `idx_task_events_child_at(family_id, child_id, at)` trả danh sách sự kiện diễn ra trong khoảng ngày đó (không bị bỏ sót việc có `due_date` quá 50 ngày trước) kèm tổng đếm theo đúng tên domain (`assign`, `child_report_done`, `confirm`, `ask_help`).
  3. Mở rộng `POST /api/tasks` hỗ trợ trường tùy chọn `repeat_dates?: string[]` (mảng tối đa 5 ngày hợp lệ `YYYY-MM-DD`, không trùng, mỗi ngày ≥ `today` và ≤ `lastAssignableDay`): tạo nguyên tử toàn bộ các task trong cùng một transaction gắn với `Idempotency-Key`, trả `{ task: firstTask, tasks: allCreatedTasks }` để tương thích ngược với caller cũ đọc `res.task`.

### `FIX-BE-06` (P1) — Hardening Auth Rate-Limit, `X-Request-Id`, Quota Log có Purge & Route `declared-context`
- **Tệp tạo / sửa:** `web/server/db/migrations/930_auth_rate_and_ai_logs.sql` (mới), `web/server/http.ts`, `web/server/auth/service.ts`, `web/app/api/auth/register/route.ts`, `web/app/api/auth/child-login/route.ts`, `web/server/consent/purge.ts`, `web/app/api/family/children/[childId]/declared-context/route.ts` (mới), `web/app/api/family/children/[childId]/declared-context/[contextId]/route.ts` (mới).
- **Chi tiết thực hiện:**
  1. `web/server/http.ts`: Mọi response JSON và `errorResponse` đều gắn header `x-request-id` và trường `error.request_id` (giữ nguyên `error.code`, `error.message`, và `error.reason` nếu có).
  2. `authenticateParent` (`web/server/auth/service.ts`): Tách 2 giao dịch ngắn giống `authenticateChild` — giao dịch 1 (`BEGIN IMMEDIATE`) kiểm khóa và giữ chỗ `failed_attempts + 1` rồi đóng giao dịch; chạy `await verifyPin(...)` ngoài giao dịch; giao dịch 2 kết toán mở phiên hoặc khóa tài khoản (tuyệt đối không giữ khóa SQLite trong lúc băm `scrypt`). Thêm giới hạn tốc độ cho `POST /api/auth/register`.
  3. `clientIp` (`child-login/route.ts`): Chỉ đọc `x-forwarded-for` khi `process.env.LAC_TRUST_PROXY === "1"`; khi không có IP tin cậy thì không gom toàn bộ người dùng vào chung một khóa `"unknown"`.
  4. Migration `930`: Tạo bảng `ai_stage_calls` (không PII/raw text, giữ chỗ quota nguyên tử trước khi gọi provider) và **đăng ký hàm xóa theo `family_id` / `child_id` vào `web/server/consent/purge.ts`** để xóa hồ sơ không để sót dữ liệu telemetry.
  5. Mở route `GET`, `POST` tại `.../declared-context` và `PATCH`, `DELETE` tại `.../declared-context/[contextId]` nối vào `web/server/context/declared.ts`.

---

## 5. Đặc tả chi tiết các phiếu Frontend & UX (`FIX-FE`)

> **Ràng buộc ngân sách chữ bắt buộc (`web/e2e/_wordcount.py`):**  
> PH Hôm nay `≤ 65`, PH Tiến bộ `≤ 55`, PH Giao việc `≤ 45`, PH Gia đình `≤ 45`, PH Giao máy `≤ 32`, Bé Nhà `≤ 40`, Bé Hỏi bài (bước chọn) `≤ 24`, Bé Việc `≤ 50`, Bé Của tớ `≤ 32`, Bé Soạn cặp `≤ 35`, Vào Lạc `≤ 30`. Mọi chiều cao nội dung `≤ 1,5` màn hình ở `360×780` và `390×844`.

### `FIX-FE-01` (P0) — Nối `/hoi-bai` với `ProblemGradingView`: Giải đề tự nhập 1 bước & thêm phép Chia
- **Tệp sửa:** `web/app/(child)/hoi-bai/flow.ts`, `web/app/(child)/hoi-bai/page.tsx`, `web/app/(child)/hoi-bai/useLesson.ts`, `web/lib/api.ts`, `web/lib/reader.ts`, `web/app/(child)/page.tsx`, `web/app/phu-huynh/bat-dau/page.tsx`, `web/app/phu-huynh/xem-truoc/page.tsx`.
- **Chi tiết thực hiện:**
  1. Thêm `[":", "Chia"]` vào `ops` trong `web/app/(child)/hoi-bai/flow.ts`.
  2. Trong `useLesson.ts` và `hoi-bai/page.tsx`:
     - Ở `mode === "api"`, nhận `grading: ProblemGradingView` từ `confirmTextProblem` / `confirmPhotoProblem` thay vì chặn bằng `matchItem(text)` ở trình duyệt (`mode === "demo"` vẫn dùng `lesson-demo.ts` như cũ).
     - Nếu `grading.gradable === false`: hiển thị đúng lời giải thích `grading.message` của máy chủ và chuyển sang màn hướng dẫn thoát có **1 CTA chính duy nhất là `"Xem đề mẫu"`** cùng nút phụ `"Gọi người lớn"` và `"Sửa đề"` (nếu bé bấm `"Sửa đề"` mà lần xác nhận thứ hai vẫn `gradable === false`, đưa thẳng `"Xem đề mẫu"` lên đầu, không lặp lại câu *"Mình chưa chắc đề này. Con sửa nhé"* vô tận).
     - Không nuốt lỗi `422` khi gọi `lesson.facts()`: phân biệt rõ kết quả hợp lệ `{ facts: null }` (không vẽ chấm tròn cho nhân/chia/số lớn) với lỗi `422 not_gradable`.
     - Với đề tự gõ/ảnh (`grading.scope === "parsed"`), thông báo minh bạch trong nút `ⓘ Ba mẹ thấy gì?` rằng lượt hỏi bài tự nhập chỉ ghi nhận hoạt động hỗ trợ, không tính vào mẫu đánh giá chuẩn.
  3. Đồng bộ `readerReady` (`web/lib/reader.ts`) qua trạng thái runtime từ `/api/health` ở **cả 4 màn hình** (`(child)/page.tsx`, `hoi-bai/page.tsx`, `phu-huynh/bat-dau/page.tsx`, `phu-huynh/xem-truoc/page.tsx`), đồng thời giữ hàm thuần `readerReady(mode)` tương thích ngược với `web/tests/logic.test.ts:126-136`.

### `FIX-FE-02` (P0/P1) — Sửa bẫy `"Trả máy"` trên máy riêng của bé & Đăng nhập nhanh `/vao`
- **Tệp sửa:** `web/components/HandBack.tsx`, `web/app/(child)/page.tsx`, `web/app/(child)/tien-bo/page.tsx`, `web/components/ChildLoginForm.tsx`, `web/app/vao/page.tsx`, `web/app/phu-huynh/_components/DeviceWay.tsx`, `web/app/phu-huynh/_components/ChildAccountPanel.tsx`, `web/lib/store.tsx`.
- **Chi tiết thực hiện:**
  1. Lưu `viaAccount` và `childLogin` từ `/api/auth/me` trong `store.tsx`:
     - Máy dùng chung (`!viaAccount`): giữ nguyên nút `🔒 Trả máy` ở đầu trang Nhà → `switchToParent()` → `/phu-huynh/dang-nhap`.
     - Máy riêng của bé (`viaAccount === true`): **ẩn nút `"Trả máy"` trên đầu trang Nhà**; thêm nút gọn **`"Đăng xuất"`** (2 từ, giữ màn `Của tớ` đúng `30/32` từ sau khi bỏ `"Lịch sử"`) ở cuối trang `/tien-bo`, khi bấm gọi `logout()` và điều hướng về **`/vao`** (kèm `?u=<childLogin>` nếu có), tuyệt đối không đưa sang `/phu-huynh/dang-nhap`.
  2. Trên trang `/vao` (`ChildLoginForm.tsx` & `vao/page.tsx`, giữ tổng chữ `≤ 30` từ):
     - Đọc tham số `?u=<login>` để điền sẵn ô `Tên của con`, sau khi đọc xong dùng `history.replaceState` xóa `?u=` khỏi thanh địa chỉ; chỉ nhớ login vào `localStorage` khi có hộp kiểm tùy chọn `"Nhớ tên trên máy này"` (có nút `"Đổi tên"` để xóa ngay).
     - Thêm nút biểu tượng mắt `aria-label="Hiện mã PIN"` (không tăng `ui_words`) cho ô PIN; thu nhỏ `"Ba mẹ đăng nhập"` thành liên kết phụ cuối màn.
  3. Trên màn máy riêng của ba mẹ (`DeviceWay.tsx` & `ChildAccountPanel.tsx`):
     - Khi địa chỉ không phải `localhost` (`!isLocalHost`), hiển thị mã QR SVG nội bộ mã hóa duy nhất `${origin}/vao?u=${encodeURIComponent(login)}` (**tuyệt đối không nhúng PIN, token hay session vào QR/URL**), đặt kích thước gọn (128×128 px) hoặc mở trong `InfoSheet` để không vượt chiều cao màn hình `844 px`. Khi là `localhost`, giữ nguyên cảnh báo mở bằng địa chỉ mạng LAN như hiện hành.

### `FIX-FE-03` (P0) — Khôi phục `ask_hint`, quyền trẻ tự `reopen` & Xóa nút `"Lưu nháp"` mồ côi
- **Tệp sửa:** `web/lib/store.tsx`, `web/app/(child)/viec-hom-nay/[id]/page.tsx`, `web/app/(child)/viec-hom-nay/page.tsx`, `web/app/phu-huynh/giao-viec/page.tsx`, `web/app/phu-huynh/page.tsx`.
- **Chi tiết thực hiện:**
  1. Trong `web/lib/store.tsx:418-435`: Xóa dòng `if (action.type === "ask_hint") return null;` và **thêm `case "ask_hint":` vào cùng nhánh với `case "mark_step_done": case "undo_step":`** gọi `api.stepAction(task.id, action.stepId, { action: "ask_hint", expected_version: v, client_action_id: key })`, nhận lại task có `version` mới cập nhật vào store (chỉ gửi khi `task.status === "in_progress"` và `!task.paused`).
  2. Trong `web/app/(child)/viec-hom-nay/[id]/page.tsx`:
     - Mở nút `"Mở lại việc"` và `"Làm lại bước này"` khi `task.status === "child_reported_done"` cho **cả `mode === "api"` lẫn `"demo"`**.
     - Khi `task.status === "assigned"`, cho phép nút `"Báo ba mẹ"` thực hiện tuần tự: gọi `start` trước → lấy **chính đối tượng task và `version` mới trả về từ máy chủ** → gọi tiếp `ask_help` (nếu bước 2 lỗi mạng thì việc đã ở `in_progress`, hiện nút `"Thử lại"` cho riêng `ask_help`, không bị `409 version_conflict`).
  3. Trong `web/app/(child)/viec-hom-nay/page.tsx`: Khi có việc hôm nay ở trạng thái `child_reported_done`, hiển thị chip trạng thái đồng hồ tím `◷ Chờ duyệt N` (2 từ + số, nằm gọn trong ngân sách `50` từ của Bé Việc) cạnh chip khiên xanh `🛡 Đã xác nhận`.
  4. Xóa nút `"Lưu nháp"` ở `web/app/phu-huynh/giao-viec/page.tsx:226` và xóa khối dead-code `helpSessions` ở `web/app/phu-huynh/page.tsx:127,164-169`.

### `FIX-FE-04` (P1) — Khép vòng `Giao việc học` ↔ `Hỏi bài` & Mẫu việc buổi tối trong ngân sách 45 từ
- **Tệp sửa:** `web/app/phu-huynh/giao-viec/page.tsx`, `web/app/(child)/viec-hom-nay/[id]/page.tsx`, `web/app/(child)/hoi-bai/page.tsx`, `web/app/(child)/hoi-bai/useLesson.ts`.
- **Chi tiết thực hiện:**
  1. Ở `/phu-huynh/giao-viec/page.tsx` (ngân sách tối đa `45 từ`, hiện `31 từ`, bỏ `"Lưu nháp"` còn `29 từ`):
     - Đổi tiêu đề mẫu mặc định từ `"Chuẩn bị cặp cho ngày mai"` thành **`"Soạn cặp sách buổi tối"`** (gắn `data-user-text` cho giá trị trong ô input).
     - Chỉ khi ba mẹ chuyển sang tab **`"Học bài"`** (`kind === "hoc"`), hiển thị hàng 4 chip mẫu 2 từ: `Ôn cộng`, `Ôn trừ`, `Ôn nhân`, `Ôn chia` (`+8 từ` → `37/45 từ`, đạt chuẩn!). Chạm vào chip tự điền tên việc và 2 bước luyện cụ thể.
     - Nếu đã có `FIX-BE-05` (`repeat_dates`), thêm lựa chọn `"5 tối"` gọn ở hàng chọn ngày (`+2 từ` → tối đa `39/45 từ`).
  2. Ở `/viec-hom-nay/[id]/page.tsx`: Nút `"Hỏi bài"` trên việc `kind === "hoc"` truyền `?viec=${encodeURIComponent(task.id)}` sang `/hoi-bai`.
  3. Ở `/hoi-bai/page.tsx` & `useLesson.ts`: Đọc `?viec=`, truyền `task_id` vào `startStudySession(problemKey, taskId)` (nếu task không còn hợp lệ trả `404` thì tự mở phiên độc lập không chặn bé học); ở cả màn hoàn thành (`done`) lẫn màn dừng (`stopped`), hiển thị nút rõ ràng **`"Về việc"`** dẫn ngược lại `/viec-hom-nay/${viec}`.

### `FIX-FE-05` (P1) — Làm rõ bước Quyền riêng tư trong Onboarding (`/phu-huynh/bat-dau`)
- **Tệp sửa:** `web/app/phu-huynh/bat-dau/page.tsx`, `web/lib/onboarding.ts`, `web/tests/onboarding.test.ts`.
- **Chi tiết thực hiện:**
  1. Tôn trọng tuyệt đối nguyên tắc đồng ý tách biệt theo từng mục đích (không ép bật `Ghi lại tiến bộ` mới được hỏi bài, giữ nguyên cơ chế khóa đồng bộ `saving.current` của Vòng 32 đang được kiểm bởi `onboarding.test.ts:158-166`).
  2. Làm rõ tóm tắt hệ quả ngay trên hộp trạng thái trước khi bấm Lưu: nếu `guidance === false` thì tô nổi cảnh báo rõ *"Đang tắt Hướng dẫn: bé chỉ xem được Việc hôm nay, chưa hỏi bài được"*; nếu máy chủ báo `!readerReady` thì khóa công tắc `"Hỏi bài bằng ảnh"` kèm dòng *"Máy chủ đang tắt đọc ảnh"*, không cho gạt bật ảo.

### `FIX-FE-06` (P1/P2) — Tách quyền hiển thị `Sinh hoạt` trên màn Tiến bộ & Gọn màn `Của tớ`
- **Tệp sửa:** `web/app/phu-huynh/tien-bo/page.tsx`, `web/app/phu-huynh/_components/ProgressSummary.tsx`, `web/app/(child)/tien-bo/page.tsx`, `web/components/ProfileView.tsx`, `web/lib/lesson.ts`, `web/tests/journey.test.ts`.
- **Chi tiết thực hiện:**
  1. Ở `/phu-huynh/tien-bo/page.tsx`: Khi `!consent.learningProfile`, **không chặn toàn trang bằng `<ProgressOff />`**. Thay vào đó, ẩn/khóa phần **Học tập & Nỗ lực Toán** (hiện thẻ nhỏ *"Đang tắt lưu tiến bộ Toán · Mở quyền"*) nhưng **vẫn hiển thị đầy đủ thẻ `Sinh hoạt`** (dữ liệu giao việc gia đình) theo đúng nguyên tắc 4 của [25](25-hanh-trinh-cua-con.md).
  2. Khi nối `GET /api/tasks/events` của `FIX-BE-05` vào `ProgressSummary.tsx` thay cho 2 lượt gọi `listTasksRange` 96 ngày: cập nhật đồng bộ bài kiểm wiring tại `web/tests/journey.test.ts:225,277` sang kiểm `api.taskEvents` (giữ nguyên toàn bộ các bài kiểm đơn vị đếm, 45 tổ hợp `footprint()` cho tờ nguồn của phụ huynh và quy tắc không suy diễn tính cách ở `journey.test.ts`!).
  3. Ở `/tien-bo/page.tsx` (màn `Của tớ` của bé): Xóa `<ChildHistory />` ở góc trên phải; tạo hàm riêng `childFootprint()` hiển thị lời ngắn dễ hiểu cho trẻ 8–12 tuổi (*"Tự làm đúng"*, *"Đúng sau gợi ý"*, *"Đã xem cách làm"*, *"Chưa làm xong"*) trong nhánh `role === "child"` của `ProfileView.tsx`, giữ nguyên hàm `footprint()` cho nhánh `role === "parent"`.

### `FIX-FE-07` (P0/P1) — Đồng bộ `web/README.md`, Copy trung thực & Cập nhật bộ E2E
- **Tệp sửa:** `web/README.md`, `web/lib/store.tsx`, `web/app/(child)/gioi-thieu/page.tsx`, `web/e2e/{parent_ux,ux_it_chu_giao_viec,round16,child_ux,progress_ux,hanh_trinh,_wordcount}.py`.
- **Chi tiết thực hiện:**
  1. Cập nhật `web/README.md` và comment đầu `web/lib/store.tsx` đúng kiến trúc 2 chế độ (`api` SQLite mặc định / `demo` sessionStorage).
  2. Ở `/gioi-thieu/page.tsx` (chuyển sang client component hoặc đọc cờ mode): chỉ hiển thị câu *"Đây là bản thử với dữ liệu giả..."* khi `mode === "demo"`; ở `mode === "api"` hiển thị đúng khả năng hiện hành (*"Lạc hướng dẫn từng bước các dạng Toán lớp 3 trong phạm vi hỗ trợ"*).
  3. Cập nhật các bài kiểm E2E đang gắn với nút cũ (`parent_ux.e2e.py:251,255`, `ux_it_chu_giao_viec.e2e.py:191`, `round16.e2e.py:109` cho tên mẫu mới và việc bỏ `"Lưu nháp"`; `child_ux.e2e.py:203,286,330` và `progress_ux.e2e.py:186,200,227` cho việc bỏ `"Lịch sử"` trùng lặp và luồng thoát `unsure` mới) bằng các assertion hành vi và bàn phím/focus tương đương; bổ sung `/vao` và `/phu-huynh/bat-dau` vào danh sách đo của `_wordcount.py`.

---

## 6. Thứ tự 7 Vòng Triển khai (Vertical Increments) & Bộ 20 Ca Hồi quy Bắt buộc

Không gom toàn bộ 13 phiếu vào một lần sửa mù. Coding agents (**Codex / GPT** và **Claude Code**) triển khai lần lượt theo **7 vòng lát cắt dọc** dưới đây, mỗi vòng đều phải pass chuỗi 5 lệnh ở Mục 3.1:

| Vòng | Nội dung thực hiện | Model đề xuất | Kết quả kiểm chứng thấy ngay |
|---:|---|---|---|
| **Vòng 1** | `FIX-BE-01` + `FIX-00` (types/DTO khung) | **Codex (GPT)** | Harness và CI chạy đủ `typecheck` → `build` → `428+ tests` |
| **Vòng 2** | `FIX-BE-02` + phần `lesson_step_guards` của `FIX-BE-03` + `FIX-FE-01` | **Codex** (BE) → **Claude** (FE) | **Cột mốc quan trọng nhất:** Học sinh lớp 3 tự gõ đề Toán 1 bước bất kỳ (`+ − × :`) trong vở và được Lạc hướng dẫn giải trọn vẹn |
| **Vòng 3** | Phần `task_id` & `viaAccount` của `FIX-BE-03` + `FIX-FE-03` + `FIX-FE-04` (phần mẫu 1 ngày & nối việc học) | **Codex** (BE) → **Claude** (FE) | Khép kín vòng gia đình: Giao việc học → Con mở việc → Hỏi bài → Quay về việc → Báo xong / Tự mở lại → Ba mẹ thấy bước con xin gợi ý |
| **Vòng 4** | `FIX-FE-05` + `FIX-FE-07` + sửa `HandBack` máy riêng của `FIX-FE-02` | **Claude Code** | Onboarding phụ huynh rõ ràng, máy riêng của bé không còn bẫy `"Trả máy"`, toàn bộ E2E & `_wordcount.py` xanh |
| **Vòng 5** | **Cổng quan sát người dùng thật (`B01-2`)** | **Con người (PO/UX/Giáo viên)** | Thử nghiệm thực tế có đồng ý với 5 phụ huynh & học sinh lớp 3 bằng dữ liệu giả để nghiệm thu `B01` |
| **Vòng 6** | `FIX-BE-04` + `FIX-BE-06` | **Codex (GPT)** | `MockReader` theo hash an toàn, Auth rate-limit đồng thời, `X-Request-Id`, `ai_stage_calls` + purge, chuẩn bị benchmark `B02` |
| **Vòng 7** | `FIX-BE-05` + phần QR/`repeat_dates` của `FIX-FE-02`/`04` + `FIX-FE-06` | **Codex** (BE) → **Claude** (FE) | Khử N+1 SQL, sự kiện Sinh hoạt chuẩn theo `event.at`, giao việc lặp 5 tối, QR đăng nhập `/vao` |

### Bộ 20 Ca Kiểm thử Hồi quy Bắt buộc (`R01`–`R20`)

| Mã | Tình huống kiểm thử | Kết quả bắt buộc |
|---|---|---|
| `R01` | Trẻ gõ đề Toán 1 bước ngoài `bank`, giải đúng | Ghi `supporting` (`counts_toward_standard = false`), không vào mẫu chuẩn |
| `R02` | Trẻ gõ chữ trùng nguyên văn câu trong `bank` (`source="text"`) | Không tự nâng thành `valid_bank` |
| `R03` | Client gửi payload khai `outcome="correct"` nhưng đáp án sai | Server đối chiếu `graded_outcome`, chặn hoặc ghi `incorrect`, không lọt kết quả đúng giả |
| `R04` | Đề từ ảnh (`source="photo"`) ngoài `bank` | Ghi đúng nguồn `photo`, hậu tố `#support:` |
| `R05` | Đề 2 bước hoặc chia có dư ở Chặng 1 | Trả `gradable: false` kèm lý do rõ, không gây `409 opportunity_closed` |
| `R06` | Phép chia hết lớp 3 (`24 : 4`), mức gợi ý 1–3 | Mỗi câu gợi ý `≤ 8 từ`, không chứa số `6` ở mức 1–3 |
| `R07` | Sửa đề sang phiên bản mới rồi gửi lại attempt của version cũ | Từ chối `409 stale_problem_version` / `version_conflict` |
| `R08` | Thu hồi rồi cấp lại quyền `learning_profile` | Không phục hồi bằng chứng của `grant` cũ |
| `R09` | Tắt `learning_profile`, giải đúng `calc`, xóa RAM / khởi động lại | Câu kiểm tra hiểu (`quiz`) vẫn mở bình thường |
| `R10` | `completeUpload` bị gọi lặp / retry mạng | Không gọi Reader hai lần trên cùng `(upload_id, extraction_version)` |
| `R11` | Thu hồi quyền `photo` hoặc `guidance` giữa lúc Gateway đang chạy | `runGuarded` chặn cả ghi DB lẫn trả kết quả |
| `R12` | Nâng cấp DB có dữ liệu từ `910` lên `920`/`930` | Không mất dữ liệu, `migrations.generated.ts` khớp checksum |
| `R13` | Tạo `study_session` gắn `task_id` của trẻ khác hoặc việc đã hủy | Trả `404`, không lộ sự tồn tại của task |
| `R14` | Việc `assigned` → trẻ bấm `"Báo ba mẹ"` (`start` → `ask_help`) | Dùng `version` mới sau `start`, không bị `409 version_conflict` |
| `R15` | Giao việc lặp `repeat_dates` gửi lại cùng `Idempotency-Key` | Không nhân đôi danh sách việc |
| `R16` | Việc có `due_date` 60 ngày trước được xác nhận hôm nay | `GET /api/tasks/events` hiện đúng sự kiện trong khung 7/28 ngày |
| `R17` | Tắt `learningProfile` trên màn Tiến bộ phụ huynh | Ẩn Học tập/Nỗ lực Toán nhưng **thẻ Sinh hoạt vẫn hiển thị đúng** |
| `R18` | Máy riêng (`viaAccount=true`) bấm `"Đăng xuất"` vs Máy chung bấm `"Trả máy"` | Máy riêng về `/vao`; máy chung về `/phu-huynh/dang-nhap` |
| `R19` | Quét `.next/static` sau `npm run build` ở chế độ `api` | Không chứa đáp án kho bài, không chứa `math-eval.ts` ở bundle client |
| `R20` | Đo `_wordcount.py` và `text200.e2e.py` ở `360×780`, `390×844`, `1280×800` | Đạt 100% ngân sách `ui_words`, chiều cao `≤ 1,5` màn, không tràn chữ 200% |

---

## 7. Đường dẫn CLI thực tế trên máy & Lệnh kích hoạt cho Codex / Claude

Trên máy Windows hiện tại, hai binary native nằm tại thư mục tiện ích mở rộng VS Code (đã đăng nhập sẵn):
- **OpenAI Codex (GPT):** `$env:USERPROFILE\.vscode\extensions\openai.chatgpt-*\bin\windows-x86_64\codex.exe`
- **Anthropic Claude Code:** `$env:USERPROFILE\.vscode\extensions\anthropic.claude-code-*\resources\native-binary\claude.exe`

Để `python scripts/harness.py doctor` nhận diện cả hai, thêm hai thư mục chứa `.exe` trên vào `PATH` của phiên PowerShell trước khi gọi:

```powershell
$codexDir = Split-Path (Get-ChildItem "$env:USERPROFILE\.vscode\extensions\openai.chatgpt-*\bin\windows-x86_64\codex.exe" | Sort-Object LastWriteTime -Descending | Select-Object -First 1 -ExpandProperty FullName)
$claudeDir = Split-Path (Get-ChildItem "$env:USERPROFILE\.vscode\extensions\anthropic.claude-code-*\resources\native-binary\claude.exe" | Sort-Object LastWriteTime -Descending | Select-Object -First 1 -ExpandProperty FullName)
$env:PATH = "$codexDir;$claudeDir;$env:PATH"
python scripts/harness.py doctor
```

### Prompt giao việc chuẩn theo từng Vòng (dùng cho Codex hoặc Claude Code)

```text
Đọc AGENTS.md, docs/24-ke-hoach-nguoi-a.md và docs/26-de-nghi-chinh-sua-fe-be.md.
Hãy triển khai chính xác [Vòng N — nêu tên Vòng ở Mục 6 docs/26] theo đúng hợp đồng FIX-00 ở Mục 3.2 và đặc tả chi tiết ở Mục 4–5 docs/26.
Ràng buộc bắt buộc:
1. Chỉ sửa các tệp thuộc phạm vi của Vòng đang làm; không sửa nội dung các migration 000..910; không tự claim/complete B04..B17 trong .harness/state.json.
2. Bảo toàn toàn bộ quy tắc chống lộ đáp án (không thêm op/result vào bank-public.ts, không import math.ts/math-eval.ts/server/* từ mã client), giữ error.code="not_gradable" kèm error.reason cho lỗi 422, và giữ ngân sách chữ ui_words.
3. Viết các bài kiểm thử hồi quy R01..R20 tương ứng với Vòng này và chạy theo ĐÚNG thứ tự:
   - python scripts/harness.py check
   - npm.cmd --prefix web run db:gen (nếu có migration mới)
   - npm.cmd --prefix web run typecheck
   - npm.cmd --prefix web run build
   - npm.cmd --prefix web test
   - các bài E2E liên quan trong web/e2e/ (nếu sửa giao diện)
Báo cáo rõ tệp đã sửa, kết quả chạy thật từng lệnh và các ca R01..R20 đã xác nhận.
```
