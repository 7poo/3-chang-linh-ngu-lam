# Vòng 1 (docs/26): FIX-BE-01 + khung DTO FIX-00

Ngày 2026-12-23. Chưa commit, chưa `harness start/complete`, không đụng `.harness/state.json` bằng lệnh.

## Đã làm
- `web/scripts/run-tests.mjs` (mới): gom đệ quy `web/tests/**/*.test.ts` theo tên, chạy `node --test`; `web/package.json` → `"test": "node scripts/run-tests.mjs"`.
- `.harness/config.json`: thêm `web-typecheck` (90 s) và `web-tests` (180 s), đặt SAU `web-build` để bài quét bundle `.next/static` chạy thật.
- `.harness/features.json`: B02 thêm `web-typecheck`, `web-tests`; B04–B17 thêm `web-typecheck`, `web-build`, `web-tests`.
- `.github/workflows/harness.yml`: `actions/setup-node@v4` (Node 24), `npm ci`, typecheck, build, test trước `harness.py check`. Dùng thẻ `@v4` (như docs/26), không ghim SHA vì không xác minh được mã băm; các action khác trong tệp vẫn ghim SHA.
- `web/lib/grading-view.ts` (mới, chỉ kiểu): `AskAgainReason` (thêm `two_step_pending`), `ProblemStepSpec`, `ProblemGradingView`. Chưa có nơi nào điền `grading` (việc của Vòng 2).
- `tests/test_harness.py`: fixture thêm ba check ứng dụng giả cho `web-typecheck/web-build/web-tests`, vì `features.json` thật nay tham chiếu chúng (không nới tiêu chí, không đổi ca kiểm).

## Kết quả chạy thật
- `python scripts/harness.py check`: ok (19 features).
- `npm --prefix web run typecheck`: sạch.
- `npm --prefix web run build`: thành công.
- `npm --prefix web test`: 428/428, 0 bỏ qua (bài bundle chạy vì có `.next` mới).
- `python -m unittest discover -s tests`: 55/55 sau khi sửa fixture (trước đó 31 lỗi do `Unknown or missing checks in B02`).
- Không có migration mới nên không chạy `db:gen`. Không sửa giao diện nên không chạy e2e.

## R01–R20
Vòng 1 không có ca R nào (các ca đó thuộc Vòng 2 trở đi).

## Chưa chạy
- Workflow GitHub Actions thật (chưa có lần chạy CI), `python scripts/harness.py verify` (chạy cả build, chậm; chưa được yêu cầu).
