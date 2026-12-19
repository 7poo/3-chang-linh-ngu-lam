# 12 — Tích hợp Codex native

> **Ghi chú phiên bản 0.3 (18/12/2026):** Nội dung harness này được giữ từ bộ tài liệu ban đầu; ZIP chỉ chứa tài liệu nên không tự chứng minh có mã hay kết quả chạy. Workspace hiện có coding-agent harness riêng trong các thư mục scripts, .harness và .codex; features.json đã đồng bộ B01–B17 với backlog 0.3. Đọc trạng thái harness hiện tại trước khi nhận việc. Harness phục vụ engineering và không kiểm chứng hành vi AI Companion; hiện có check math-prototype giới hạn cho B01. Kế hoạch kiểm thử runtime ở [20](20-learning-harness.md).

Lớp này bổ sung các khả năng riêng cho Codex/GPT, bên trên [harness dùng chung](10-agent-harness.md). Cập nhật ngày 18/12/2026. Đã kiểm với Codex CLI 0.177.4 trên Windows; chưa gọi model thật trong đợt xây harness.

## Thành phần có thể dùng

| Thành phần | Hành vi |
| --- | --- |
| [Project config](../.codex/config.toml) | Workspace-write, approval on-request, bật hooks; giữ lựa chọn model/reasoning của người dùng |
| [Project hooks](../.codex/hooks.json) | SessionStart, PreCompact, Stop, Interrupt; một dispatcher dùng được từ thư mục con có dấu cách |
| [Codex hook handler](../scripts/codex_hook.py) | Khôi phục context, snapshot kỹ thuật, nhắc checkpoint có giới hạn; không đọc transcript |
| [Skills cục bộ](../.agents/skills/companion-implement/SKILL.md) | Triển khai, [review](../.agents/skills/companion-review/SKILL.md), [tiếp tục công việc](../.agents/skills/companion-resume/SKILL.md) |
| [Adapter chung](../scripts/harness.py) | Run, review chỉ đọc, resume theo UUID, final output có schema và kiểm tra task/mode |
| [Output schema](../.harness/schemas/codex-result.schema.json) | Báo cáo có cấu trúc; không có trạng thái `done` để tự bỏ qua nghiệm thu |
| [Chẩn đoán native](../scripts/codex_integration.py) | Check tĩnh và smoke bằng CLI thật, không gọi model hoặc sửa trust |
| [Bộ test Codex](../tests/test_codex_integration.py) | Hook lifecycle, dữ liệu giả, review, resume và output contract |

## Kích hoạt trong Codex

Mở terminal tại repo, chạy:

```powershell
python scripts/codex_integration.py check
python scripts/codex_integration.py smoke
codex -C .
```

Codex chỉ nạp project config và hooks từ project được tin cậy. Với hooks không do quản trị áp đặt, Codex còn yêu cầu xem xét và tin cậy định nghĩa hook cụ thể; thay đổi hash có thể cần xem xét lại. Đây là yêu cầu của [Codex Hooks](https://learn.chatgpt.com/docs/hooks), không phải một bước phê duyệt do harness tự thêm.

Đánh dấu project tin cậy qua luồng thiết lập của Codex, rồi dùng `/hooks` trong CLI để xem và tin cậy các hooks của repo. Nếu project vẫn bị bỏ qua, hướng dẫn chính thức là thêm đường dẫn repo vào bảng `projects` trong cấu hình người dùng với `trust_level = "trusted"`; không đặt project trust bên trong chính `.codex/config.toml` của repo để tự cấp quyền. Xem [cấu hình nhiều lớp](https://learn.chatgpt.com/docs/config-file/config-basic).

Harness không tự sửa file cấu hình người dùng, không tự cấp hook trust và không dùng `--dangerously-bypass-hook-trust`. Sau khi kích hoạt, chạy lại smoke và kiểm tra `native_configuration.project_layer_active`, danh sách event và `hook_trust_states`; kiểm tra `/hooks` khi kết quả chưa như mong đợi. Mở phiên mới để kiểm chứng hành vi lifecycle thật.

## Ba skills theo công việc

- `$companion-implement`: triển khai một task theo PRD và bằng chứng kiểm tra.
- `$companion-review`: tìm lỗi theo tiêu chí và ranh giới sản phẩm; không tự sửa hoặc hoàn thành task.
- `$companion-resume`: đọc checkpoint và tiếp tục sau gián đoạn/chuyển provider, không bịa lại lịch sử từ tên file.

Skills nằm trong `.agents/skills`, phạm vi repo, không cài đè skill cá nhân. Nếu phiên hiện tại chưa thấy chúng, mở lại Codex tại repo và kiểm tra danh sách skills. Quy tắc công việc dùng chung vẫn nằm ở [AGENTS.md](../AGENTS.md), tránh duy trì hai bản chỉ dẫn khác nhau.

## Triển khai một task

Ví dụ chọn B02 sau khi dependencies đã đạt:

```powershell
python scripts/harness.py start B02 --owner codex
python scripts/harness.py run --provider codex --task B02 --dry-run
python scripts/harness.py run --provider codex --task B02
```

Lệnh cuối gọi model thật, cần CLI đã đăng nhập và có thể tính phí. Wrapper PowerShell tương đương: `./scripts/codex.ps1 --task B02 --dry-run`.

Adapter gửi ngữ cảnh task qua stdin. Đầu ra cuối phải khớp schema và đúng task/mode; file kết quả duy nhất cho từng run nằm dưới `.harness/local/codex/results/`. Native exit code 0 mà thiếu/sai báo cáo vẫn là lỗi. Báo cáo hợp lệ cũng không tự thay đổi task thành done: cần evidence, verify và complete như harness chung.

Không hardcode model hoặc reasoning level; `--model` chỉ áp dụng khi người gọi chủ động cung cấp. Config project không cấp thêm quyền ra ngoài workspace.

## Review chỉ đọc

```powershell
python scripts/harness.py run --provider codex --task B02 --mode review --dry-run
python scripts/harness.py run --provider codex --task B02 --mode review
```

Review mở phiên mới với `--sandbox read-only`, đọc tiêu chí và dùng prompt review. Không cần claim task và không chuyển trạng thái implementation. Kết quả review có thể được CLI ghi vào file local; đây là artifact của launcher, không phải quyền cho model sửa source.

Launcher đặt biến riêng `COMPANION_HARNESS_MODE=review` cho tiến trình con để Stop không ép checkpoint và lifecycle hook không ghi snapshot của việc triển khai. Không dùng biến này làm ranh giới bảo mật; native sandbox mới giới hạn công cụ. Độ đúng của kết luận review vẫn cần người xem đánh giá.

## Tiếp tục một native session

Nếu biết UUID của session Codex, task đang active dưới owner codex:

```powershell
python scripts/harness.py run --provider codex --task B02 --resume-session 9f6dd494-f819-4385-a7c4-6168282183e1 --dry-run
```

UUID trên chỉ là minh họa; thay bằng ID session thật trước khi chạy. Harness không tự lấy `--last`, không tìm lịch sử toàn máy và không tự suy ra ID từ lời model. Kiểm tra session thuộc đúng repo/công việc trước khi resume. Review không resume phiên cũ để tránh mang theo quyền thực thi đã lưu.

Nếu không có session cũ, mở phiên mới và dùng `$companion-resume`; shared checkpoint vẫn là cơ chế bàn giao chính giữa GPT và Claude. Native resume không thay thế checkpoint.

## Lifecycle và giới hạn

| Event | Xử lý | Điều không được suy diễn |
| --- | --- | --- |
| SessionStart: startup/resume/clear/compact/fork | Nạp task, tiêu chí, checkpoint liên quan | Không tự claim task hoặc đọc toàn bộ docs/transcript |
| PreCompact | Ghi snapshot kỹ thuật của task Codex active | Không coi snapshot là lời bàn giao có tác giả hoặc bằng chứng hoàn thành |
| Stop | Nhắc một lần khi source hiện tại chưa có checkpoint | Không ép hoàn thành; `stop_hook_active=true` cho qua để tránh vòng lặp |
| Interrupt | Ghi metadata nhỏ, không quét toàn bộ source | Không ngăn người dùng dừng, không tự tiếp tục hoặc tự complete |

Tên snapshot dùng hash session ID; event không quyết định đường dẫn output. Không đọc prompt, `last_assistant_message`, transcript hoặc tool arguments. Snapshot có thể chứa checkpoint do agent viết, nên chỉ dùng dữ liệu giả như quy ước repo.

Hooks là lớp trợ giúp khi được bật, không phải cơ chế chống một agent có quyền sửa source. Nếu trạng thái lỗi, hook cảnh báo rồi cho phép dừng, tránh kẹt phiên. Cổng verify/complete vẫn là kiểm tra có thể chạy thủ công cho cả hai provider.

## Kiểm chứng đã thực hiện

Native smoke thực hiện các thao tác cục bộ, không tạo thread hoặc gọi model:

1. Kiểm tra version và cờ CLI cần dùng.
2. `codex debug prompt-input` để xác nhận chỉ dẫn shared và ba entry skills đã nạp; kiểm entry catalog, không chỉ dò tên được nhắc trong AGENTS.md. Không lưu hoặc in prompt thô.
3. Stdio app-server: initialize, `config/read`, `hooks/list` để đọc trạng thái layer và metadata trust. Không gửi lệnh ghi cấu hình hoặc cập nhật trust.
4. Chạy đúng dispatcher đã đăng ký từ thư mục `docs`, dùng event giả.

CLI máy này từ chối `--strict-config` cho `debug`; smoke dùng cờ đó ở app-server và adapter exec, không áp lên debug. Phát hiện này đến từ lệnh chạy thực tế, không chỉ help.

Kết quả ở thời điểm xây H01: CLI 0.177.4, shared guidance và ba skills được nạp, dispatcher chạy từ thư mục con; project layer được nhận diện nhưng **chưa active vì repo chưa trusted**, nên hooks native chưa được nạp/chưa cấp trust. Test fixture kiểm tra logic hook không đồng nghĩa đã kiểm lifecycle trong phiên model thật.

CI chạy check tĩnh và unittest trên Windows/Linux; native smoke tùy chọn vì runner không bắt buộc có Codex hoặc tài khoản. Chưa tuyên bố GitHub CI hoặc một lượt model end-to-end đã chạy. Chưa đo mức cải thiện hiệu năng agent bằng A/B; không có budget USD cứng cho Codex trong harness này.
