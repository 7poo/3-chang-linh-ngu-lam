# 11 — Cơ sở nghiên cứu cho coding-agent harness

> **Ghi chú phiên bản 0.3 (18/12/2026):** Nội dung harness này được giữ từ bộ tài liệu ban đầu; ZIP chỉ chứa tài liệu nên không tự chứng minh có mã hay kết quả chạy. Workspace hiện có coding-agent harness riêng trong các thư mục scripts, .harness và .codex; features.json đã đồng bộ B01–B17 với backlog 0.3. Đọc trạng thái harness hiện tại trước khi nhận việc. Harness phục vụ engineering và không kiểm chứng hành vi AI Companion; hiện có check math-prototype giới hạn cho B01. Kế hoạch kiểm thử runtime ở [20](20-learning-harness.md).

## Kết luận thiết kế

Chọn một lớp harness nhỏ quanh CLI gốc của Codex và Claude Code: chỉ dẫn chung, task nhỏ có phụ thuộc, checkpoint có thể bàn giao, kiểm tra thực thi và bằng chứng nghiệm thu. Đây là quyết định thiết kế cho repo hiện còn chủ yếu là tài liệu, không phải kết luận rằng một framework thắng mọi benchmark.

Nguồn OpenAI/Anthropic quan trọng dưới đây là **bài engineering và mã tham khảo**, không tự coi là paper bình duyệt. Các paper bên ngoài giúp đối chiếu giả thuyết và giới hạn; chưa chạy lại benchmark của tác giả trong phiên này.

## Phạm vi và cách tìm

Ngày đối chiếu trong phiên: 17/12/2026. Phạm vi: coding agents dùng terminal/repo, tác vụ nhiều phiên, khả năng đổi GPT/Claude, đánh giá và an toàn công cụ. Tìm cả nghiên cứu nền 2024–2025 và cập nhật 2026; không tuyên bố bao quát toàn bộ tài liệu mới nhất.

Nguồn tìm: web search → trang chính thức OpenAI/Anthropic → GitHub/raw source → bản ghi và HTML arXiv. Nhóm truy vấn đã dùng:

- `site.openai.com index harness engineering agents codex`
- `site.anthropic.com engineering effective harnesses long-running agents`
- `site.github.com openai codex anthropics claude quickstarts harness`
- `agent harness paper SWE-agent Agentless arxiv`

Từ kết quả, mở trực tiếp các công bố harness effects/AHE/Freehand và kiểm tra metadata. Dùng `git ls-remote <repo> HEAD` để ghi commit tham chiếu, không clone hoặc đưa source bên ngoài làm dependency.

Chọn nguồn có liên hệ trực tiếp với context, workflow, verification hoặc portability. Loại tutorial tổng hợp/Reddit khỏi bằng chứng cuối; không xếp hạng bằng stars. Loại runtime AI phục vụ người dùng cuối khỏi phạm vi triển khai vì người khởi tạo đã chọn agents lập trình.

## Công bố chính thức nên đọc trước

| Nguồn và trạng thái | Điều rút ra | Áp dụng ở đây | Giới hạn |
| --- | --- | --- | --- |
| Ryan Lopopolo, OpenAI — [Harness engineering: leveraging Codex in an agent-first world](https://openai.com/index/harness-engineering/), 11/02/2026; engineering article | Chỉ dẫn nên là bản đồ; kiến thức dự án có thể truy xuất trong repo và kiểm tra được | AGENTS.md gọn, docs phân mục, check liên kết và schema | Kinh nghiệm đội nội bộ, chưa chứng minh hiệu quả cho nhóm/sản phẩm này |
| Anthropic Engineering — [Effective harnesses for long-running agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents), 26/11/2025; engineering article | Nhiều phiên cần bàn giao rõ; tránh ôm toàn bộ app và tự tuyên bố xong quá sớm | Feature criteria, checkpoint, context và complete gate | Mẫu giải pháp thực nghiệm, không phải bảo đảm mọi agent hoàn tất dự án |
| Prithvi Rajasekaran, Anthropic — [Harness design for long-running application development](https://www.anthropic.com/research/harness-design-long-running-apps), 24/03/2026; engineering article | Biến chất lượng thành tiêu chí đánh giá, tách xây dựng và đánh giá | Evidence từng tiêu chí, prompt review riêng | Bản hiện tại chỉ cung cấp workflow review; không tự chạy reviewer độc lập |

Các cơ chế fingerprint, lock và kiểm schema trong repo này là lựa chọn triển khai của chúng ta; không gán chúng thành thuật toán đã được các bài trên xác nhận.

## Repo đáng tham khảo theo nhu cầu

| Repo và revision đã đối chiếu | Đã xem | Giá trị cho dự án | Vì sao không lấy nguyên bộ |
| --- | --- | --- | --- |
| [openai/codex](https://github.com/openai/codex/tree/c467837c262786cc769dc0152470a75457978d87), `c467837c262786cc769dc0152470a75457978d87` | README ở commit này, tài liệu AGENTS.md, CLI local help | Dùng native Codex thay vì viết lại vòng tool/model | Không cần fork toàn bộ coding agent; adapter chỉ thêm quản lý việc và bằng chứng |
| [anthropics/claude-quickstarts — autonomous-coding](https://github.com/anthropics/claude-quickstarts/tree/e8af19b80b483eb805b54e1559a3498a32006535/autonomous-coding), `e8af19b80b483eb805b54e1559a3498a32006535` | README demo và `agent.py` ở commit này | Tham khảo initializer, feature list, phiên tiếp tục và dấu vết tiến độ | Demo dùng SDK/flow riêng; không cần auto-loop để đáp ứng repo hai provider |
| [SWE-agent/mini-swe-agent](https://github.com/SWE-agent/mini-swe-agent/tree/04d809ceab9df28f9adaed044884180159172930), `04d809ceab9df28f9adaed044884180159172930` | README và `src/minisweagent/agents/default.py` ở commit này | Vòng thực thi dễ đọc; giới hạn chi phí/bước/thời gian là cấu hình rõ | Mượn nguyên tắc tối giản; giữ CLI gốc để tránh duy trì một agent loop mới |

Đây là shortlist theo độ phù hợp, khả năng đọc mã và nguồn rõ ràng; không khẳng định chúng là ba repo tốt nhất thế giới. Chưa audit toàn bộ mã hoặc chạy demo upstream. Mã harness được viết mới, không vendoring thư viện hoặc sao chép source các repo vào dự án.

## Paper đối chiếu

| Paper / tác giả | Ngày và bản đã đối chiếu | Phương pháp/kết luận liên quan | Hạn chế và cách dùng |
| --- | --- | --- | --- |
| [SWE-agent: Agent-Computer Interfaces Enable Automated Software Engineering](https://arxiv.org/abs/2405.15793v3), John Yang, Carlos E. Jimenez, Alexander Wettig và cộng sự; DOI `10.48550/arXiv.2405.15793` | v1 06/05/2024; v3 11/11/2024. Đọc metadata và các phần ACI/ablation của HTML v3. Trạng thái ở đây: bản arXiv; chưa đối chiếu venue riêng | Nghiên cứu thiết kế giao diện công cụ trên SWE-bench/HumanEvalFix; giao diện có thể ảnh hưởng hành vi và kết quả | Kết quả của hệ/model/thời điểm đó. Suy luận áp dụng: CLI harness nên rõ input/output và lỗi dễ xử lý; không suy ra mức tăng hiệu năng cho GPT/Claude hiện tại |
| [Agentless: Demystifying LLM-based Software Engineering Agents](https://arxiv.org/abs/2407.01489v2), Chunqiu Steven Xia, Yinlin Deng, Soren Dunn, Lingming Zhang; DOI `10.48550/arXiv.2407.01489` | v1 01/07/2024; v2 29/10/2024. Đối chiếu bản ghi/abstract v2; chưa đọc toàn văn trong phiên. Trạng thái: bản arXiv, chưa xác minh venue | Đề xuất pipeline định vị–sửa–kiểm tra đơn giản cho sửa lỗi phần mềm | Chỉ dùng làm tham chiếu kiến trúc; chưa dùng số benchmark để quyết định framework |
| [Beyond the Model: Demystifying Harness Effects in Software Engineering Agents](https://arxiv.org/abs/2609.32459v1), Haichuan Hu, Quanjun Zhang, Shengcheng Yu và cộng sự; DOI `10.48550/arXiv.2609.32459` | v1 26/09/2026; bản ghi chưa liệt kê revision mới. Đọc metadata, HTML phương pháp/kết quả/giới hạn. Trạng thái: preprint theo bản ghi đã mở | So sánh harness và thành phần với Qwen/DeepSeek trên ba benchmark; hiệu quả tùy model và loại task, có thành phần làm giảm kết quả | Không trực tiếp kiểm GPT/Claude của dự án. Tránh mặc định nhiều tầng hoặc nhiều agent luôn tốt hơn |
| [Agentic Harness Engineering: Observability-Driven Automatic Evolution of Coding-Agent Harnesses](https://arxiv.org/abs/2604.25850v5), Jiahang Lin, Shichun Liu, Chengjun Pan và cộng sự; DOI `10.48550/arXiv.2604.25850` | v1 28/04/2026; v5 22/11/2026. Đối chiếu metadata/abstract, chưa đọc toàn văn. Trạng thái: preprint theo bản ghi đã mở | Đề xuất quan sát thành phần, trải nghiệm và quyết định để kiểm chứng sửa đổi harness | Dùng như hướng nghiên cứu cho báo cáo kiểm tra và thay đổi có giả thuyết. Chưa xây cơ chế tự tiến hóa hoặc lấy số liệu tác giả làm kết quả dự án |
| [Freehand: The Bitter Lesson Comes to Agent Harnesses](https://arxiv.org/abs/2612.02442v2), Zezi Zeng, Yuke Zhao, Muzhao Tian và cộng sự; DOI `10.48550/arXiv.2612.02442` | v1 01/12/2026; v2 09/12/2026. Đối chiếu metadata/abstract, chưa đọc toàn văn. Trạng thái: preprint theo bản ghi đã mở | Tác giả báo cáo harness ít áp đặt có lợi với frontier models trong bối cảnh đánh giá của họ | Kết quả chưa tái lập tại đây; không suy ra bỏ kiểm quyền/an toàn. Giữ ít luật chiến thuật và đo tác động trước khi thêm tầng |

Không phát hiện thông báo thu hồi trên các bản ghi đã mở; đây không phải kiểm tra toàn diện mọi correction hoặc trạng thái venue. Không gọi tài liệu nào là “mới nhất” chỉ vì ngày gần nhất trong shortlist.

## Tổng hợp bằng chứng và quyết định

Nguồn engineering ủng hộ môi trường dễ hiểu, kiểm tra được và bàn giao nhiều phiên. Paper về harness effects và Freehand nhắc rằng áp đặt thêm cấu trúc có thể gây tác dụng ngược, phụ thuộc model/task. Vì vậy, baseline chỉ thêm điều cần cho tính liên tục và bằng chứng, giữ model tự chọn cách triển khai trong phạm vi được phép.

| Quyết định triển khai | Nguồn cảm hứng | Bằng chứng tại repo |
| --- | --- | --- |
| Bản đồ chỉ dẫn ngắn, không tải hết docs | OpenAI harness engineering | AGENTS.md, context chỉ chứa task liên quan |
| Tiêu chí nhiệm vụ và checkpoint | Anthropic long-running agents | Features, state, start/checkpoint/status |
| Cổng complete có kiểm tra thực thi | Anthropic engineering + lựa chọn thiết kế riêng | Verify, fingerprint, report hash, evidence theo tiêu chí |
| Không ôm framework nhiều tầng | mini-swe-agent + cảnh báo từ nghiên cứu effects | Một CLI stdlib, adapter CLI gốc, không tự spawn agents |
| So sánh kết quả thay vì tin prompt | SWE-agent và nghiên cứu effects | Test hành vi harness; kế hoạch A/B chưa chạy |

Không coi check schema hoặc test harness đạt là bằng chứng MVP trẻ em đạt. Task ứng dụng cần application checks thật, review và cổng an toàn đã nêu trong [kế hoạch triển khai](07-delivery-plan.md).

## Tài liệu tích hợp và điều đã kiểm tra

- [Codex AGENTS.md](https://developers.openai.com/codex/guides/agents-md): cơ chế chỉ dẫn dự án. Kiểm tra local `codex-cli 0.177.4` và `codex exec --help`; xác nhận các cờ adapter dùng có trong CLI máy này.
- [Claude memory](https://code.claude.com/docs/en/memory): hỗ trợ import `@AGENTS.md`; chọn cách này để rõ nguồn chỉ dẫn chung và tránh phụ thuộc lựa chọn tải file của từng phiên bản.
- [Claude hooks](https://code.claude.com/docs/en/hooks): event, exec-form và chống lặp Stop. Chỉ kiểm bằng payload giả vì máy chưa có Claude CLI lúc khởi tạo.
- [Claude CLI reference](https://code.claude.com/docs/en/cli-reference): print mode, max turns và budget estimate. Chưa gọi provider thật, chưa chứng minh billing cap hoặc native hooks hoạt động end-to-end.

## Hướng đánh giá tiếp theo

Bổ sung ngày 18/12/2026: đã xây [lớp Codex native](12-codex-harness.md), đối chiếu [Codex Hooks](https://learn.chatgpt.com/docs/hooks) và manual chính thức cập nhật trong phiên. Smoke cục bộ dùng instruction renderer và app-server read-only RPC để kiểm tra discovery/trust; không gọi model, không tự cấp trust. Các giới hạn ở phần tích hợp ban đầu phía trên được thay thế theo phạm vi kiểm chứng H01 trong tài liệu 12.

Chuẩn bị một tập task đại diện gồm auth chéo gia đình, task state, upload lỗi và memory deletion. So cùng commit xuất phát, model/version, quyền, giới hạn và test ẩn; đối chiếu baseline CLI với CLI + harness. Lưu tỷ lệ đạt qua review, chi phí, thời gian, lỗi hồi quy và khả năng phiên sau tiếp tục đúng. Chỉ thêm bước hoặc thay prompt khi giả thuyết có thể kiểm tra và lợi ích vượt chi phí thực tế.
