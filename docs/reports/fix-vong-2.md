# Vòng 2 (docs/26): FIX-BE-02 + `lesson_step_guards` của FIX-BE-03 + FIX-FE-01

Ngày 2026-12-23. Chưa commit, chưa `harness start/complete`, không đụng `.harness/state.json`, không sửa migration 000..910, không spawn agent. Dữ liệu giả.

## Đã làm
**Backend**
- `web/lib/math.ts`: `Item.op` thêm `":"`; chủ đề "Chia đều"; bài mới `E` (photos) và `12`,`13`,`14` (bank); hàm `parsedItem()` dựng bài từ đề tự nhập (chỉ máy chủ).
- `web/lib/bank-public.ts`: chỉ thêm bản chiếu `{ id, topic, knowledge, question, level }` của `E`,`12`..`14`. Không op/result/hint/a/b.
- `web/lib/math-eval.ts`: thêm dạng một bước `ADD, SUB, GIVE_END, PART_WHOLE, TAKE_END, COMPARE_MORE, COMPARE_LESS, ADD_UNKNOWN, SUB_UNKNOWN`; biểu thức trực tiếp `a + b`, `a - b`; nhân theo nhóm bằng lời; chia đều bằng lời (`chia đều vào N`, `chia A cho N`); chia nhóm không động từ. Mọi tín hiệu mâu thuẫn, thừa/thiếu số, chia không hết, âm → `ask_again`. `oneStepOf()` rút phép tính duy nhất; hai bước và `DIV_REM` không có (→ `two_step_pending`). `AskAgainReason` nay lấy từ `lib/grading-view.ts`. Các nhánh cũ giữ nguyên thứ tự (428 test cũ vẫn xanh).
- `web/server/learning/lesson-core.ts`: `resolveProblemSpec(text, bankItemId)` (một nơi duy nhất), `gradingView()` (không op/biểu thức/result; đề tự nhập dùng nhãn chung "Đề tự nhập / Toán lớp 3" để nhãn không lộ phép tính), bảng thông điệp `ASK_AGAIN_MESSAGE` (mỗi câu ≤ 8 từ), `OP_ALIAS` nhận `:`/`÷`/`/`, facts = null cho `:`.
- `web/server/learning/lesson-content.ts`: `ops` thêm Chia; gợi ý/ví dụ/câu nhỏ cho `:`; ví dụ chia chọn động, tránh mọi số của đề và kết quả, nên mức 1–3 không lộ thương.
- `web/server/learning/lesson.ts`: dùng `resolveProblemSpec`; 422 giữ `error.code="not_gradable"`, thêm `error.reason`; bỏ Map RAM `buckets`, chuyển sang SQLite (`lesson_session_windows` 30 lần/60 giây theo TOÀN phiên; `lesson_step_guards` số lần sai, `solved`, số lần thử quiz). Quiz mở khi `solved=1` hoặc có `solution_viewed` / `graded_outcome='correct'`. `resetLessonLimits` giữ lại thành hàm rỗng cho tương thích.
- `web/server/media/service.ts`: `confirmTextProblem`/`confirmProblem` (ảnh) trả thêm `grading`; `appendEvent` chấm và lưu `graded_*` cho cả đề tự gõ/ảnh giải được.
- `web/server/learning/verify.ts`: dùng `resolveProblemSpec`; chỉ `pv.bank_item_id` khớp mới `verifiedBank`; đề tự gõ/ảnh luôn `#support:`, nhưng `outcome`/`closes` lấy từ kết quả máy chủ chấm (và 409 `attempt_answer_mismatch` nếu đáp án không khớp bản chấm). `OP_CODE` thêm `DIV`, `regroup` không áp cho `×` và `:`.
- `web/server/http.ts`: `HttpError.reason` tùy chọn, `errorResponse` trả `error.reason`.
- `web/server/db/migrations/920_session_task_and_guards.sql` (mới) + `migrations.generated.ts` (đã `db:gen`): cột `study_sessions.task_id` + index (để sẵn cho Vòng 3, chưa nối UI), `lesson_session_windows`, `lesson_step_guards`, đều `ON DELETE CASCADE` theo phiên.
- `web/scripts/seed-history.ts`: `OP_CODE`/`regroup` cho `:` (để typecheck).

**Frontend (/hoi-bai và thư viện được phép)**
- `web/lib/api.ts`: `ApiError.reason`, `ApiProblemGraded`, `confirmTextProblem`/`confirmPhotoProblem` trả `grading`; re-export `ProblemGradingView`.
- `web/lib/lesson.ts`: `ItemLike.op`/`OP_CODE` có `:`; nhãn `.DIV` ("Phép chia" / "Chia đều").
- `web/app/(child)/hoi-bai/useLesson.ts`: giữ `grading` từ máy chủ; đề chưa chấm được thì không mở phiên.
- `web/app/(child)/hoi-bai/page.tsx`: chế độ máy chủ không còn `matchItem()` (chỉ nhánh demo `live ? undefined : matchItem(text)`); `begin()` dựng phần hiển thị từ `grading`; màn `unsure` hiện đúng `grading.message`, MỘT CTA chính "Xem đề mẫu" + nút phụ "Gọi người lớn", "Sửa đề"; không nuốt 422 của `facts` (phân biệt `{ facts: null }`); ⓘ "Ba mẹ thấy gì?" nói đề tự nhập chỉ ghi hoạt động hỗ trợ.
- `web/app/(child)/hoi-bai/flow.ts`: thêm `[":", "Chia"]`.

**Kiểm thử mới/sửa**
- `web/tests/server-vong2-grading.test.ts` (mới, 16 ca): R01–R09, R12, kho công khai, FE nối `grading`, không lộ khóa trong `grading`.
- `web/tests/server-ui-round16-lesson.test.ts`: thêm kiểm `error.reason`, biểu thức chia (`24 : 4 = 6`, `÷`) và dấu hiệu nội dung chia trong bundle client; regex đáp án kho nhận `: ÷ /`.
- `web/e2e/toan_1_buoc.e2e.py` (mới, cổng 3499): trừ, chia, nhân tự gõ giải trọn vẹn; đề 2 bước và chia có dư; màn thoát ở 390×844 và 360×780 (≤ 24 từ, ≤ 1,5 màn, 1 CTA chính, không tràn).

## Kết quả chạy thật (đúng thứ tự)
- `python scripts/harness.py check`: ok (19 features).
- `npm.cmd --prefix web run db:gen`: ghi 21 migration.
- `npm.cmd --prefix web run typecheck`: sạch.
- `npm.cmd --prefix web run build`: thành công (chạy lại sau khi đổi lời nhắn máy chủ; sau build `git checkout -- web/tsconfig.json web/next-env.d.ts`).
- `npm.cmd --prefix web test`: 444/444 (428 cũ + 16 mới), 0 bỏ qua (bài quét bundle `.next/static` chạy thật).
- E2E (Chrome, tuần tự): `toan_1_buoc` 30/30, `hoi_bai_focus` 9/9, `ux_it_chu_hoi_bai` 270/270, `text200` 211/211, `wiring` 21/21, `child_ux` 62/62, `review_fe` 66/66, `round16` 21/21.
- Không đổi `.harness` nên không chạy `unittest` Python.

## Ca R đã xác nhận
R01, R02, R03, R04, R05, R06, R07, R08, R09, R12 (trong `server-vong2-grading.test.ts`; R05/R06 còn có e2e). R19 một phần: bài quét `.next/static` đã bổ sung biểu thức chia. R20 một phần: đo chữ/chiều cao màn thoát mới và các e2e `text200`, `ux_it_chu_hoi_bai` (đạt).

## Chưa làm / hạn chế
- R10, R11 (Gateway/Reader, `runGuarded`) thuộc Vòng 6, hiện chưa có mã để kiểm.
- FIX-FE-01 mục 3 (đồng bộ `readerReady` từ `/api/health` ở 4 màn) chưa làm: cần `/api/health` trả `readerReady` (FIX-BE-04, Vòng 6) và đụng `(child)/page.tsx`, `phu-huynh/bat-dau`, `xem-truoc` ngoài phạm vi Vòng 2.
- `task_id` mới chỉ có cột/index; `startStudySession` chưa nhận/kiểm `task_id` và `ApiMe.viaAccount` chưa có (Vòng 3).
- Quan sát supporting mà sự kiện attempt không có bản chấm của máy chủ (không gửi `answer`, hoặc không chấm được) vẫn giữ `outcome` client khai; chỉ ở dạng `#support:` và không bao giờ vào mẫu chuẩn.
- Thống kê tiến bộ (`activity-series` `opOf`, `ProfileView`) vẫn chỉ biết cộng/trừ/nhân; track `.DIV` hiển thị ở nhóm "Khác" cho tới khi FE tiến bộ xử lý (Vòng 7).
- Dạng chưa bao quát: so sánh "hơn/kém bao nhiêu" không có số sau "hơn", bài có đơn vị đo, lời văn dài nhiều số; các trường hợp đó trả `ask_again` (không đoán).
- Chưa chạy `python scripts/harness.py verify`; chưa có lần chạy CI thật.
