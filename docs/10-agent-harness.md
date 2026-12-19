# 10 — Harness cho Codex/GPT và Claude Code

> **Ghi chú phiên bản 0.3 (18/12/2026):** Nội dung harness này được giữ từ bộ tài liệu ban đầu; ZIP chỉ chứa tài liệu nên không tự chứng minh có mã hay kết quả chạy. Workspace hiện có coding-agent harness riêng trong các thư mục scripts, .harness và .codex; features.json đã đồng bộ B01–B17 với backlog 0.3. Đọc trạng thái harness hiện tại trước khi nhận việc. Harness phục vụ engineering và không kiểm chứng hành vi AI Companion; hiện có check math-prototype giới hạn cho B01. Kế hoạch kiểm thử runtime ở [20](20-learning-harness.md).

## Mục đích và kiến trúc

Harness này giúp **agents lập trình** phát triển sản phẩm trong repo. Nó dùng CLI gốc của Codex và Claude Code để giữ khả năng sử dụng công cụ, xác thực và quản lý ngữ cảnh của từng bên; lớp dùng chung quản lý nhiệm vụ, checkpoint và bằng chứng kiểm tra. Đây chưa phải runtime AI Companion bên trong sản phẩm.

```mermaid
flowchart TD
  U[Người giao mục tiêu] --> E[AGENTS.md và CLAUDE.md import]
  E --> H[Harness Python dùng chung]
  H --> B[Features: phụ thuộc và tiêu chí nghiệm thu]
  H --> C[Context và checkpoint trong repo]
  H --> N[Native CLI adapter]
  N --> G[Codex / GPT]
  N --> A[Claude Code]
  G --> W[Đọc, sửa source và dùng công cụ theo quyền gốc]
  A --> W
  W --> V[Executable checks và source fingerprint]
  V --> Q{Đủ evidence và checks còn hiệu lực?}
  Q -->|Có| D[Complete: ghi bằng chứng kiểm tra cục bộ]
  Q -->|Chưa| R[Sửa hoặc checkpoint để tiếp tục]
  R --> C
```

## Các thành phần

| File/thư mục | Vai trò |
| --- | --- |
| [AGENTS.md](../AGENTS.md) | Chỉ dẫn chung và bản đồ đọc tài liệu, giữ ngắn để tiết kiệm ngữ cảnh |
| [CLAUDE.md](../CLAUDE.md) | Import chỉ dẫn chung; thêm điểm tích hợp Claude |
| [features.json](../.harness/features.json) | H00/H01 và B01–B17, gồm phụ thuộc và tiêu chí hiện hành của backlog 0.3 |
| [state.json](../.harness/state.json) | Trạng thái, owner, checkpoint cuối và tham chiếu verification; cần đưa vào commit khi bàn giao |
| [config.json](../.harness/config.json) | Danh sách check argv và cấu hình adapter; không chứa API key |
| [harness.py](../scripts/harness.py) | CLI Python, không cần thư viện ngoài |
| [claude_hook.py](../scripts/claude_hook.py) | Context khi bắt đầu, nhắc checkpoint khi dừng |
| [Claude settings](../.claude/settings.json) | Cấu hình project hooks; không mở rộng quyền công cụ |
| [Codex config](../.codex/config.toml), [hooks](../.codex/hooks.json) | Cấu hình và vòng đời riêng của Codex; cần project trust và hook trust |
| [Evidence template](../.harness/evidence/TEMPLATE.json) | Bằng chứng cho từng tiêu chí; mô tả đúng điều đã quan sát |
| [Prompts](../.harness/prompts/implement.md) | Workflow triển khai, [review](../.harness/prompts/review.md), [sửa lỗi](../.harness/prompts/repair.md) |
| `.harness/reports/` | Log cục bộ và báo cáo verification, bị gitignore |
| [Tests](../tests/test_harness.py) | Kiểm thử hành vi harness bằng repo giả, không gọi model trả phí |

## Bắt đầu trên máy này

Yêu cầu Python 3.12 trở lên. Mở terminal tại thư mục dự án:

```powershell
python scripts/harness.py doctor
python scripts/harness.py status
python scripts/harness.py context
python scripts/harness.py check
python -m unittest discover -s tests -p "test_*.py" -v
```

`doctor` kiểm tra cấu hình và binary/version nếu có; không đăng nhập thay người dùng, không gọi LLM. Codex/Claude cần được cài và đăng nhập riêng để chạy thật. Không có API key vẫn dùng được task, context, checkpoint, check, verify và dry-run.

Có thể dùng wrapper PowerShell: `./scripts/harness.ps1 status`. Không bắt buộc sửa execution policy để dùng Python trực tiếp.

## Một phiên làm việc

Ví dụ sau H00 hoàn thành, B01 và B02 có thể bắt đầu theo dependency graph:

```powershell
python scripts/harness.py start B02 --owner codex
python scripts/harness.py context
python scripts/harness.py run --provider codex --task B02 --dry-run
```

Lệnh `run` không có `--dry-run` sẽ gọi model thật qua CLI đã đăng nhập và có thể phát sinh chi phí. `--model` là tùy chọn; nếu bỏ qua sẽ dùng lựa chọn của CLI. Harness không hardcode tên model.

```powershell
python scripts/harness.py run --provider codex --task B02
```

Bạn cũng có thể mở Codex/Claude tương tác bình thường tại repo rồi yêu cầu: “Đọc AGENTS.md, tiếp tục task đang active theo harness”. Không bắt buộc chạy qua adapter, nhưng chỉ dẫn là hướng dẫn hành vi; cổng `complete` chỉ thực thi khi agent dùng CLI harness.

### Chuyển từ GPT sang Claude

Dừng phiên ghi source trước khi chuyển. Ví dụ checkpoint này minh họa cách gọi, không phải tuyên bố benchmark đã được xây:

```powershell
python scripts/harness.py checkpoint --summary "Đã tạo runner, chưa có kết quả provider thật" --next "Chạy bộ mẫu giả sau khi cấu hình thông tin xác thực" --pause
python scripts/harness.py start B02 --owner claude
python scripts/harness.py run --provider claude --task B02 --dry-run
```

Sau khi kiểm tra kế hoạch và cấu hình, có thể bỏ `--dry-run`. Claude đọc lại cùng tiêu chí, checkpoint, nguồn tài liệu và trạng thái. Không cần chuyển nguyên transcript giữa hai provider.

Nếu bị chặn bởi điều kiện bên ngoài:

```powershell
python scripts/harness.py checkpoint --summary "Chưa chạy benchmark trực tiếp" --next "Bổ sung provider credentials rồi chạy lại" --blocked "Thiếu thông tin xác thực"
```

`blocked` là trạng thái được ghi nhận, không phải hoàn thành. Chỉ resume khi đã có cách xử lý blocker.

## Nghiệm thu và verification

1. Viết `.harness/evidence/B02.json` theo template, đúng `feature_id`, đủ từng criterion ID và file bằng chứng. Dữ liệu này phải là giả hoặc đã được phép đưa vào repo.
2. Đăng ký check ứng dụng thật trong config, ví dụ test runner của benchmark. Thêm ID check đó vào `checks` của feature. Không đổi nhãn một bài test harness thành application để lách cổng.
3. Chạy `python scripts/harness.py verify`.
4. Đọc báo cáo và log trong `.harness/reports/<run-id>/`. Nếu sửa source/evidence/config sau lần kiểm tra, chạy lại.
5. Chạy `python scripts/harness.py complete B02 --evidence .harness/evidence/B02.json`.

Ví dụ cấu hình **minh họa cho khi đã có app**:

```json
{
  "id": "app-tests",
  "scope": "application",
  "argv": ["node", "scripts/run-app-tests.mjs"],
  "timeout_seconds": 120
}
```

File runner minh họa này hiện chưa tồn tại; không thêm vào config thật trước khi có test có ý nghĩa. Check dùng argv array, chạy không qua shell; với `npm.cmd` trên Windows nên dùng node chạy entry point phù hợp hoặc wrapper Python thực sự có kiểm tra. Không ghép shell command bằng dữ liệu từ prompt.

`verify` chạy toàn bộ check đã đăng ký, có timeout và lưu exit code, thời gian, log, source digest. Source thay đổi trong lúc check cũng làm verification thất bại. `complete` kiểm tra:

- Task đang active, dependencies được chặn ở bước start.
- Evidence phủ đủ tiêu chí, tham chiếu file hợp lệ trong repo.
- Task triển khai/benchmark yêu cầu ít nhất một application check được gắn trực tiếp vào task.
- Lần verify gần nhất đạt, source chưa đổi, report tồn tại và không thay nội dung.

Kết quả là `local_checks_and_author_evidence`. Harness không tự chứng minh lời giải thích nghiệm thu là đúng hoặc thay thế review độc lập. Một agent có quyền sửa repo vẫn có thể sửa harness/state; đây không phải ranh giới chống agent độc hại. CI/review được bảo vệ ở hệ thống bên ngoài mới là ranh giới mạnh hơn.

## Ngữ cảnh và lưu trạng thái

`context` chỉ đưa metadata, tiêu chí task hiện tại và checkpoint cuối; không nhồi toàn bộ docs/hội thoại. Agent đọc tài liệu liên quan theo nhu cầu.

Fingerprint bao gồm source, cấu hình, tài liệu và evidence. Loại trừ output tạo tự động, secrets theo tên thường dùng, reports/local và file state thay đổi trong vận hành. Đây không phải secret scanner: cần bảo đảm không ghi dữ liệu nhạy cảm dưới tên file khác.

State và evidence có thể commit để bàn giao qua checkout. Log báo cáo không commit mặc định; một checkout mới phải chạy lại verify trước complete. Lịch sử “done” là bằng chứng tại thời điểm hoàn thành, không có nghĩa mọi lần sửa source sau đó đều đã được kiểm tra. Nếu scope hoặc tiêu chí thay đổi sau complete, tạo task mới hoặc cập nhật quy trình revalidation trước khi dựa vào kết quả cũ; CLI hiện chưa có reopen/cascade revalidation.

## Claude hooks

SessionStart thêm context hiện tại. Stop chỉ nhắc khi có task owner `claude` mà chưa checkpoint cho source hiện tại; agent có thể checkpoint để tiếp tục hoặc pause, không cần ép hoàn thành. Khi `stop_hook_active=true`, hook không chặn tiếp, tránh lặp vô hạn.

Hooks dùng exec-form `command` + `args` với `${CLAUDE_PROJECT_DIR}` để hỗ trợ đường dẫn có dấu cách trên Windows theo [tài liệu hooks](https://code.claude.com/docs/en/hooks). Mã hook đã được kiểm thử bằng payload giả; cần smoke test trong Claude Code thật sau khi cài/đăng nhập và tin cậy project. Nếu phiên bản CLI không hỗ trợ cấu hình này, nâng cấp hoặc dùng CLI harness thủ công; không mặc định hook đã hoạt động chỉ vì file tồn tại.

Codex dùng `AGENTS.md` theo [cơ chế chỉ dẫn chính thức](https://developers.openai.com/codex/guides/agents-md), cùng hooks riêng trong `.codex/hooks.json`. Xem [tích hợp Codex native](12-codex-harness.md) cho config, skills, review chỉ đọc, resume, output schema và chẩn đoán trust. Claude và Codex dùng transport hooks riêng; cổng verify/complete dùng chung cho cả hai.

## Quyền, ngân sách và vận hành

- Adapter Codex chọn `workspace-write`; không thêm cờ bỏ sandbox/approval. Khả năng sandbox thực tế phụ thuộc CLI, hệ điều hành và chính sách môi trường; harness không triển khai sandbox riêng.
- Claude giữ permission mode mặc định, giới hạn 30 turns và budget estimate 3 USD mỗi lần `run` theo config. [CLI docs](https://code.claude.com/docs/en/cli-reference) nêu budget có thể vượt do ước tính; đây không phải trần hóa đơn cứng.
- Codex adapter chưa có trần USD hoặc tổng thời gian riêng. Dùng giới hạn tài khoản/provider và giám sát phiên; không có vòng tự khởi chạy lại. Không tuyên bố hai bên có cùng cơ chế budget.
- Native run xuất trực tiếp ra terminal; harness không thu toàn bộ transcript. CLI gốc có thể lưu lịch sử theo thiết lập của nó.
- Check cấu hình chạy mã cục bộ có quyền của người dùng. Review thay đổi config/script trước khi chạy repo không đáng tin. Không dùng dữ liệu trẻ thật.
- File lock tuần tự hóa thao tác harness; nó không khóa editor hoặc native tools. Một agent ghi source mỗi checkout; tách checkout/worktree nếu sau này được yêu cầu chạy song song.
- Sau crash, kiểm PID trong `.harness/write.lock`; chỉ xóa file lock cụ thể khi chắc tiến trình cũ đã dừng. Không tự giải phóng lock dựa vào tuổi file.
- Check bị timeout sẽ cố kết thúc cả cây tiến trình, ghi lỗi và nhả lock. Không tự retry vô hạn hoặc tự chuyển task thành done khi native CLI trả exit code 0.

## CI và giới hạn kiểm chứng

[Workflow CI](../.github/workflows/harness.yml) chạy kiểm tra repo và unittest trên Windows/Linux, không gọi provider. Workflow chưa được chạy trên GitHub trong phiên xây dựng này. Khi có app cần thêm check ứng dụng thật và cổng release riêng.

Harness giúp chuẩn hóa vòng lặp làm việc; chưa có thử nghiệm A/B chứng minh GPT hoặc Claude làm sản phẩm tốt hơn nhờ bộ này. Có thể so sánh cùng task/commit/model với và không có harness, đo tỷ lệ đạt tiêu chí qua review, thời gian, chi phí, lỗi hồi quy và độ đầy đủ bàn giao. Không dùng tự đánh giá của agent làm kết quả duy nhất.
