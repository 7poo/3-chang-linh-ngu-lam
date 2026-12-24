WARNING: This thread is configured to ask a human for approval. `codex exec` runs non-interactively and immediately rejects approval requests it receives.
- To review requests yourself, run this turn from the TUI.
- To change the thread's saved reviewer, pass `--config 'approvals_reviewer="auto_review"'` to `codex exec resume`.
- To disable approval prompts for this and future turns, pass `--config 'approval_policy="never"'` to `codex exec resume`.
OpenAI Codex v0.179.0
--------
workdir: C:\Users\Admin\Downloads\3 chang linh ngu lam
model: gpt-6.3-astra
provider: openai
approval: on-request
sandbox: read-only
reasoning effort: medium
reasoning summaries: none
session id: 01a29c4b-9d9a-7ca1-9351-dc65d6e62fca
--------
user
Đánh giá chỉ đọc vòng 11 cho phần việc Người A (FE/BE/luồng). Đọc docs/reports/danh-gia-codex-nguoi-a-vong10.md (phần R10-01..R10-04, cuối file) và docs/reports/b13-1-bang-chung-vong10.md; kiểm tra các lỗi đã sửa đúng chưa (web/server/db/migrations/880_evidence_scope.sql, web/server/learning/verify.ts, web/lib/tab-identity.ts, web/tests/server-round10.test.ts). Tìm lỗi mới. Trả lời tiếng Việt, NGẮN GỌN: bảng tổng phiếu đạt/một phần/chưa (dòng 'Tổng vòng 11'), trạng thái B13a, phát hiện mới theo mức độ, mức sẵn sàng demo. Không sửa file.

codex
Mình sẽ dùng kỹ năng `companion-review` để đối chiếu bốn lỗi vòng 10 với mã và kiểm thử, rồi rà các tình huống còn sót. Mình chỉ đọc, không sửa file hay đổi trạng thái công việc.
exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command 'python scripts/harness.py context; python scripts/harness.py status; Get-Content .agents/skills/companion-review/SKILL.md -Encoding UTF8' in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 337ms:
{
  "project": "AI Companion; children 8–12; mobile-first web; Vietnamese",
  "read_first": "AGENTS.md",
  "active_task": null,
  "ready_tasks": [
    "B01"
  ],
  "rules": [
    "Use synthetic data",
    "One active task per checkout",
    "Verify before complete",
    "Harness checks do not validate application behavior"
  ]
}
{
  "active_task": null,
  "tasks": [
    {
      "id": "H00",
      "status": "done",
      "ready": false,
      "unmet_dependencies": [],
      "title": "Harness dùng chung cho Codex và Claude Code"
    },
    {
      "id": "H01",
      "status": "done",
      "ready": false,
      "unmet_dependencies": [],
      "title": "Tích hợp Codex native: config, hooks, skills và verification"
    },
    {
      "id": "B01",
      "status": "paused",
      "ready": true,
      "unmet_dependencies": [],
      "title": "Phỏng vấn, prototype learning/việc mẫu, nhân vật"
    },
    {
      "id": "B02",
      "status": "pending",
      "ready": false,
      "unmet_dependencies": [
        "B01"
      ],
      "title": "Benchmark provider text/vision/OCR/reasoning"
    },
    {
      "id": "B03",
      "status": "pending",
      "ready": false,
      "unmet_dependencies": [
        "B02"
      ],
      "title": "Chốt ADR phạm vi, stack, auth, storage và provider"
    },
    {
      "id": "B04",
      "status": "pending",
      "ready": false,
      "unmet_dependencies": [
        "B03"
      ],
      "title": "Khung app, CI, migration và staging"
    },
    {
      "id": "B05",
      "status": "pending",
      "ready": false,
      "unmet_dependencies": [
        "B04"
      ],
      "title": "Auth phụ huynh, hồ sơ và phiên trẻ"
    },
    {
      "id": "B06",
      "status": "pending",
      "ready": false,
      "unmet_dependencies": [
        "B05"
      ],
      "title": "Task service và máy trạng thái"
    },
    {
      "id": "B07",
      "status": "pending",
      "ready": false,
      "unmet_dependencies": [
        "B06",
        "B01"
      ],
      "title": "Vòng lặp gia đình không AI"
    },
    {
      "id": "B08",
      "status": "pending",
      "ready": false,
      "unmet_dependencies": [
        "B02",
        "B05"
      ],
      "title": "LLM gateway, orchestrator và safety"
    },
    {
      "id": "B09",
      "status": "pending",
      "ready": false,
      "unmet_dependencies": [
        "B07",
        "B08"
      ],
      "title": "Checklist sinh hoạt mẫu"
    },
    {
      "id": "B10",
      "status": "pending",
      "ready": false,
      "unmet_dependencies": [
        "B08",
        "B05",
        "B01"
      ],
      "title": "Hỏi bài text/ảnh, xác nhận đề và hướng dẫn"
    },
    {
      "id": "B11",
      "status": "pending",
      "ready": false,
      "unmet_dependencies": [
        "B06",
        "B10"
      ],
      "title": "Summary phụ huynh có nguồn"
    },
    {
      "id": "B12",
      "status": "pending",
      "ready": false,
      "unmet_dependencies": [
        "B05",
        "B08",
        "B10"
      ],
      "title": "Context/profile khai báo, quản lý và lọc"
    },
    {
      "id": "B13",
      "status": "pending",
      "ready": false,
      "unmet_dependencies": [
        "B05",
        "B06",
        "B08",
        "B10",
        "B12"
      ],
      "title": "Đồng ý, audit, xóa hồ sơ và retention"
    },
    {
      "id": "B14",
      "status": "pending",
      "ready": false,
      "unmet_dependencies": [
        "B06",
        "B08",
        "B10",
        "B11"
      ],
      "title": "Analytics, quan sát và quota"
    },
    {
      "id": "B15",
      "status": "pending",
      "ready": false,
      "unmet_dependencies": [
        "B07",
        "B09",
        "B10",
        "B11",
        "B12",
        "B13",
        "B14",
        "B17"
      ],
      "title": "Cổng chất lượng trước thí điểm"
    },
    {
      "id": "B16",
      "status": "pending",
      "ready": false,
      "unmet_dependencies": [
        "B15"
      ],
      "title": "Demo và thí điểm kín"
    },
    {
      "id": "B17",
      "status": "pending",
      "ready": false,
      "unmet_dependencies": [
        "B01",
        "B02",
        "B05",
        "B10",
        "B12",
        "B13"
      ],
      "title": "Hồ sơ năng lực Toán và lịch sử tiến bộ"
    }
  ]
}
---
name: companion-review
description: Review an AI Companion task against its product criteria and risk boundaries, with reproducible findings and no implementation edits unless fixes are requested.
---

Read task criteria via `python scripts/harness.py context --task TASK_ID`, then inspect its changes and evidence. Use `.harness/prompts/review.md` for reporting. Review is independent of claiming or completing implementation work.

Prioritize cross-family access, child/parent privilege separation, task completion provenance, revoked/deleted memory and unvalidated model outputs when relevant. Cite the trigger, affected file and user-visible consequence for each finding. Distinguish actual test results from untested reasoning.

For an enforced read-only native pass, use `python scripts/harness.py run --provider codex --task TASK_ID --mode review`; it emits a report and does not mark the task complete. A conversation review does not automatically imply a sandbox change, so avoid modifying files in that mode.

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command 'python scripts/harness.py context --task B13; Get-Content .harness/prompts/review.md -Encoding UTF8; rg -n "Tổng|B13a|R10-|demo" docs/reports/danh-gia-codex-nguoi-a-vong10.md; Get-Content docs/reports/b13-1-bang-chung-vong10.md -Encoding utf8' in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 206ms:
{
  "project": "AI Companion; children 8–12; mobile-first web; Vietnamese",
  "read_first": "AGENTS.md",
  "active_task": null,
  "ready_tasks": [
    "B01"
  ],
  "rules": [
    "Use synthetic data",
    "One active task per checkout",
    "Verify before complete",
    "Harness checks do not validate application behavior"
  ],
  "feature": {
    "id": "B13",
    "title": "Đồng ý, audit, xóa hồ sơ và retention",
    "depends_on": [
      "B05",
      "B06",
      "B08",
      "B10",
      "B12"
    ],
    "docs": [
      "docs/05-data-and-memory.md",
      "docs/06-safety-and-privacy.md",
      "docs/07-delivery-plan.md",
      "docs/18-learning-data.md"
    ],
    "checks": [
      "repository"
    ],
    "requires_application_check": true,
    "criteria": [
      {
        "id": "B13-1",
        "text": "Thu hồi chặn xử lý mới; xóa lan truyền DB/media/cache/summary/provider và dữ liệu dẫn xuất; kiểm tra retry, backup restore không hồi sinh dữ liệu đã xóa."
      }
    ]
  },
  "progress": {
    "status": "pending"
  }
}
# Review an increment

Read the task criteria, implementation diff, evidence and verification report. Review authorization boundaries, task state transitions, privacy, unsafe AI outputs, failure paths and regressions. Treat passing tests as evidence with limited coverage.

Return findings ordered by impact, with exact files, reproducible triggers and user-visible consequences. Identify missing tests only when they protect meaningful behavior. If nothing is found, say so and state what was and was not checked. Do not edit code unless the user asks for fixes.
17:Đánh giá chỉ đọc vòng 10 cho phần việc Người A (FE/BE/luồng). Đọc docs/reports/danh-gia-codex-nguoi-a-vong9.md và kiểm tra R9-01..R9-05 đã sửa đúng chưa (web/server/db/migrations/880_evidence_scope.sql, web/server/learning/{verify,purge,detail-codes}.ts, web/lib/tab-identity.ts, web/tests/server-round9.test.ts). Tìm lỗi mới. Trả lời tiếng Việt: bảng tổng hợp phiếu đạt/một phần/chưa, trạng thái B13a theo B13-1, phát hiện mới theo mức độ, kết luận mức sẵn sàng demo. Không sửa file.
365:Đánh giá chỉ đọc vòng 9 cho phần việc Người A (FE/BE/luồng) của repo này. Đọc docs/reports/danh-gia-codex-nguoi-a-vong8.md và kiểm tra các phát hiện R8-01..R8-06 đã được sửa đúng chưa (web/server/db/migrations/880_evidence_scope.sql, web/server/learning/*, web/lib/tab-identity.ts, tests/server-round8.test.ts). Tìm lỗi mới. Trả lời tiếng Việt: bảng phiếu đạt/một phần/chưa, trạng thái B13a, danh sách phát hiện mới theo mức độ, kết luận về mức sẵn sàng demo. Không sửa file.
684:"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "Get-Content docs/reports/danh-gia-codex-nguoi-a-vong8.md -Encoding utf8; rg -n 'B13a|B13A' .harness/features.json docs/24*; rg --files web/server/learning; Get-Content .agents/skills/companion-review/SKILL.md" in C:\Users\Admin\Downloads\3 chang linh ngu lam
882:| **B13a — Thu hồi, xóa lan truyền** | **❌ Chưa** | **R8-01, R8-02** |
886:| B16c — Seed/reset demo | ✅ Đạt | Kế thừa vòng trước |
895:| **Tổng vòng 8** | **13** | **11** | **1** |
900:### Riêng B13a theo B13-1
915:**B13a chưa đạt nghiệm thu B13-1.**
1248:    "seed:demo": "node scripts/seed-demo.ts"
2122:"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "Set-Location web; rg -n 'pinLogin|Verified|PinEpoch|adoptCookie|sameSubject' lib/store.tsx; Get-Content server/learning/verify.ts -Encoding utf8 | Select-Object -Skip 70 -First 11; Get-Content tests/server-round8.test.ts -Encoding utf8 | Select-Object -Skip 139 -First 16; Get-Content app/api/learning/events/route.ts -Encoding utf8; rg -n 'B13a|880' ../docs/24-ke-hoach-nguoi-a.md; node --test tests/tab-identity.test.ts | Select-Object -Last 9" in C:\Users\Admin\Downloads\3 chang linh ngu lam
2193:23:| Ảnh, ngữ cảnh, xóa | B10i, B12a, B13a | `server/media`, `server/context`, `server/consent`, `app/api/media`, `app/api/consent` |
2426:"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "rg -n '"'^#|B13a'"' docs/reports/danh-gia-codex-nguoi-a-vong9.md; rg -n 'B13a|B13-1' docs/07*; rg -n 'adoptCookie|"'!stored'"' web/lib/tab-identity.ts" in C:\Users\Admin\Downloads\3 chang linh ngu lam
2428:17:Đánh giá chỉ đọc vòng 9 cho phần việc Người A (FE/BE/luồng) của repo này. Đọc docs/reports/danh-gia-codex-nguoi-a-vong8.md và kiểm tra các phát hiện R8-01..R8-06 đã được sửa đúng chưa (web/server/db/migrations/880_evidence_scope.sql, web/server/learning/*, web/lib/tab-identity.ts, tests/server-round8.test.ts). Tìm lỗi mới. Trả lời tiếng Việt: bảng phiếu đạt/một phần/chưa, trạng thái B13a, danh sách phát hiện mới theo mức độ, kết luận về mức sẵn sàng demo. Không sửa file.
2429:336:"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "Get-Content docs/reports/danh-gia-codex-nguoi-a-vong8.md -Encoding utf8; rg -n 'B13a|B13A' .harness/features.json docs/24*; rg --files web/server/learning; Get-Content .agents/skills/companion-review/SKILL.md" in C:\Users\Admin\Downloads\3 chang linh ngu lam
2443:534:| **B13a — Thu hồi, xóa lan truyền** | **❌ Chưa** | **R8-01, R8-02** |
2444:552:### Riêng B13a theo B13-1
2445:567:**B13a chưa đạt nghiệm thu B13-1.**
2453:1774:"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "Set-Location web; rg -n 'pinLogin|Verified|PinEpoch|adoptCookie|sameSubject' lib/store.tsx; Get-Content server/learning/verify.ts -Encoding utf8 | Select-Object -Skip 70 -First 11; Get-Content tests/server-round8.test.ts -Encoding utf8 | Select-Object -Skip 139 -First 16; Get-Content app/api/learning/events/route.ts -Encoding utf8; rg -n 'B13a|880' ../docs/24-ke-hoach-nguoi-a.md; node --test tests/tab-identity.test.ts | Select-Object -Last 9" in C:\Users\Admin\Downloads\3 chang linh ngu lam
2454:1845:23:| Ảnh, ngữ cảnh, xóa | B10i, B12a, B13a | `server/media`, `server/context`, `server/consent`, `app/api/media`, `app/api/consent` |
2455:2078:"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "rg -n '"'^#|B13a'"' docs/reports/danh-gia-codex-nguoi-a-vong9.md; rg -n 'B13a|B13-1' docs/07*; rg -n 'adoptCookie|"'!stored'"' web/lib/tab-identity.ts" in C:\Users\Admin\Downloads\3 chang linh ngu lam
2593:**🟠 Đã cải thiện đáng kể, nhưng chưa đủ điều kiện mở demo đầy đủ nhiều gia đình.**
2626:**Tổng cộng 2 đạt, 4 một phần, 0 chưa xử lý.**
2803:| **B13a — Thu hồi, xóa lan truyền** | **❌ Chưa** | **R9-01, R9-03** |
2807:| B16c — Seed/reset demo | ✅ Đạt | Kế thừa |
2812:### Tổng hợp
2818:| **Tổng vòng 9** | **13** | **11** | **1** |
2825:## 5. Trạng thái riêng B13a
2843:**B13a vẫn chưa đạt nghiệm thu B13-1.** Chưa nên đóng phiếu.
2845:## 6. Mức sẵn sàng demo
2847:| Phạm vi demo | Quyết định |
2874:**🟠 Đã cải thiện đáng kể, nhưng chưa đủ điều kiện mở demo đầy đủ nhiều gia đình.**
2907:**Tổng cộng 2 đạt, 4 một phần, 0 chưa xử lý.**
3084:| **B13a — Thu hồi, xóa lan truyền** | **❌ Chưa** | **R9-01, R9-03** |
3088:| B16c — Seed/reset demo | ✅ Đạt | Kế thừa |
3093:### Tổng hợp
3099:| **Tổng vòng 9** | **13** | **11** | **1** |
3106:## 5. Trạng thái riêng B13a
3124:**B13a vẫn chưa đạt nghiệm thu B13-1.** Chưa nên đóng phiếu.
3126:## 6. Mức sẵn sàng demo
3128:| Phạm vi demo | Quyết định |
3436:    "seed:demo": "node scripts/seed-demo.ts"
4057:155:  const setAuth = useCallback((a: Auth) => { if (!demo) setExpectedIdentity(a, famId.current); setAuthRaw(a); }, [demo]);
4069:327:  useEffect(() => { setExpectedIdentity(demo ? null : auth, famId.current); }, [demo, auth]);
4270:155:  const setAuth = useCallback((a: Auth) => { if (!demo) setExpectedIdentity(a, famId.current); setAuthRaw(a); }, [demo]);
4282:327:  useEffect(() => { setExpectedIdentity(demo ? null : auth, famId.current); }, [demo, auth]);
4406:155:  const setAuth = useCallback((a: Auth) => { if (!demo) setExpectedIdentity(a, famId.current); setAuthRaw(a); }, [demo]);
4418:327:  useEffect(() => { setExpectedIdentity(demo ? null : auth, famId.current); }, [demo, auth]);
4521:    if (demo || live.current.auth.status === "changed") return; // đã khóa: chỉ đăng nhập lại bằng PIN mới thoát (R4-01)
4903:"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command 'Set-Location web; $PSDefaultParameterValues['"'Get-Content:Encoding']='utf8'; rg -n 'provider|summary|cache|media|learning' server/consent/purge.ts; rg -n 'const m =|const version|NOT LIKE|asSupport' server/learning/verify.ts; rg -n 'mkdtemp|writeFile|mkdir|saveUpload|uploadPhoto|putUpload|rmSync' tests -g 'server-round[678].test.ts'; rg -n 'tests|test\\(' tests/tab-identity.test.ts | Select-Object -Last 2; Get-Content lib/store.tsx | Select-Object -Skip 355 -First 17; rg -n 'B13a' ../docs/24-ke-hoach-nguoi-a.md" in C:\Users\Admin\Downloads\3 chang linh ngu lam
4923:    if (demo) return;
4935:  }, [api, demo, fetchWindow, kick]);
4937:    if (demo || (auth.status !== "parent" && auth.status !== "child")) return;
4940:23:| Ảnh, ngữ cảnh, xóa | B10i, B12a, B13a | `server/media`, `server/context`, `server/consent`, `app/api/media`, `app/api/consent` |
5159:**Kết luận:** Các bản sửa vòng 9 có hiệu quả, đặc biệt là việc làm sạch dữ liệu khi xóa hồ sơ. Tuy nhiên, tôi phát hiện thêm **4 vấn đề**, trong đó 3 vấn đề đã tái hiện bằng dữ liệu giả. B13a vẫn chưa đủ điều kiện nghiệm thu.
5161:Có thể tiếp tục demo kỹ thuật có kiểm soát trên DB mới. Chưa nên mở thử nghiệm đầy đủ nhiều gia đình.
5168:| R9-02 | P1 | ✅ Đạt | Đã tách khóa `#support:`. Cả bốn trường hợp hồi quy đều qua. Phát sinh vấn đề khi sửa đề, xem R10-02. |
5173:**Tổng cộng 3 đạt hoặc đạt có điều kiện, 2 một phần, 0 chưa sửa.**
5185:| **Tổng** | **55/55** |
5193:### 🟠 P1 — R10-01. Quan sát có kết quả thiếu nguồn hoặc trái nguồn vẫn được tính hợp lệ
5223:### 🟠 P1 — R10-02. Sửa đề không vô hiệu hóa hết bằng chứng của phiên bản cũ
5252:### 🟠 P1 — R10-03. Tab đang mở có thể nhận phiên phụ huynh mới khi mất cờ PIN
5286:### 🟡 P2 — R10-04. Một sự kiện có thể được ghi nhiều lần khi hai phiên học dùng chung đề
5324:| B04a — Dự án, DB | 🟡 Một phần | R10-01, chưa kiểm migration trên ổ đĩa |
5325:| B05a — Danh tính, phiên | 🟡 Một phần | R10-03 |
5331:| B10i — Kho ảnh, phiên bản đề | 🟡 Một phần | R10-02, vô hiệu hóa bằng chứng chưa đầy đủ |
5332:| B10c — Nối hỏi bài | 🟡 Một phần | R10-02, R10-04, thiếu Reader |
5335:| **B13a — Thu hồi, xóa lan truyền** | **❌ Chưa** | **Chưa đủ B13-1** |
5336:| B17b — Bằng chứng từng bước | 🟡 Một phần | R10-01, R10-02, R10-04 |
5337:| B17d — Hồ sơ từ lịch sử | 🟡 Một phần | R10-01, R10-02 |
5339:| B16c — Seed/reset demo | ✅ Đạt | Kế thừa |
5344:### Tổng hợp
5350:| **Tổng vòng 10** | **12** | **12** | **1** |
5353:B10i được hạ từ đạt xuống một phần vì R10-02 đã chứng minh luồng sửa đề chưa vô hiệu hóa đầy đủ dữ liệu dẫn xuất.
5357:## 4. Trạng thái riêng B13a theo B13-1
5368:| Đảm bảo kết quả quan sát có nguồn nhất quán | ❌ R10-01 |
5380:**Phán quyết B13a: ❌ Chưa đạt B13-1.**
5386:## 5. Mức sẵn sàng demo
5388:| Phạm vi demo | Quyết định |
5402:1. **R10-02 — P1.** Chuẩn hóa phiên bản đề và vô hiệu hóa toàn bộ bằng chứng liên quan khi sửa đề.
5403:2. **R10-01 — P1.** Kiểm tra tính nhất quán giữa kết quả quan sát và lần thử nguồn.
5404:3. **R10-03 — P1.** Thống nhất kiểm tra PIN giữa tải trang và đồng bộ tab đang mở.
5405:4. **R10-04 — P2.** Chống ghi trùng sự kiện giữa nhiều phiên học cùng đề.
5411:**Phán quyết cuối cùng vòng 10:** Người A đã đủ khả năng demo kỹ thuật có kiểm soát bằng dữ liệu giả. Chưa đủ điều kiện nghiệm thu toàn bộ FE/BE/luồng. Hai khu vực cần ưu tiên trước khi mở rộng demo là tính toàn vẹn của hồ sơ học tập và cách ly phiên phụ huynh trên thiết bị dùng chung.
5418:**Kết luận:** Các bản sửa vòng 9 có hiệu quả, đặc biệt là việc làm sạch dữ liệu khi xóa hồ sơ. Tuy nhiên, tôi phát hiện thêm **4 vấn đề**, trong đó 3 vấn đề đã tái hiện bằng dữ liệu giả. B13a vẫn chưa đủ điều kiện nghiệm thu.
5420:Có thể tiếp tục demo kỹ thuật có kiểm soát trên DB mới. Chưa nên mở thử nghiệm đầy đủ nhiều gia đình.
5427:| R9-02 | P1 | ✅ Đạt | Đã tách khóa `#support:`. Cả bốn trường hợp hồi quy đều qua. Phát sinh vấn đề khi sửa đề, xem R10-02. |
5432:**Tổng cộng 3 đạt hoặc đạt có điều kiện, 2 một phần, 0 chưa sửa.**
5444:| **Tổng** | **55/55** |
5452:### 🟠 P1 — R10-01. Quan sát có kết quả thiếu nguồn hoặc trái nguồn vẫn được tính hợp lệ
5482:### 🟠 P1 — R10-02. Sửa đề không vô hiệu hóa hết bằng chứng của phiên bản cũ
5511:### 🟠 P1 — R10-03. Tab đang mở có thể nhận phiên phụ huynh mới khi mất cờ PIN
5545:### 🟡 P2 — R10-04. Một sự kiện có thể được ghi nhiều lần khi hai phiên học dùng chung đề
5583:| B04a — Dự án, DB | 🟡 Một phần | R10-01, chưa kiểm migration trên ổ đĩa |
5584:| B05a — Danh tính, phiên | 🟡 Một phần | R10-03 |
5590:| B10i — Kho ảnh, phiên bản đề | 🟡 Một phần | R10-02, vô hiệu hóa bằng chứng chưa đầy đủ |
5591:| B10c — Nối hỏi bài | 🟡 Một phần | R10-02, R10-04, thiếu Reader |
5594:| **B13a — Thu hồi, xóa lan truyền** | **❌ Chưa** | **Chưa đủ B13-1** |
5595:| B17b — Bằng chứng từng bước | 🟡 Một phần | R10-01, R10-02, R10-04 |
5596:| B17d — Hồ sơ từ lịch sử | 🟡 Một phần | R10-01, R10-02 |
5598:| B16c — Seed/reset demo | ✅ Đạt | Kế thừa |
5603:### Tổng hợp
5609:| **Tổng vòng 10** | **12** | **12** | **1** |
5612:B10i được hạ từ đạt xuống một phần vì R10-02 đã chứng minh luồng sửa đề chưa vô hiệu hóa đầy đủ dữ liệu dẫn xuất.
5616:## 4. Trạng thái riêng B13a theo B13-1
5627:| Đảm bảo kết quả quan sát có nguồn nhất quán | ❌ R10-01 |
5639:**Phán quyết B13a: ❌ Chưa đạt B13-1.**
5645:## 5. Mức sẵn sàng demo
5647:| Phạm vi demo | Quyết định |
5661:1. **R10-02 — P1.** Chuẩn hóa phiên bản đề và vô hiệu hóa toàn bộ bằng chứng liên quan khi sửa đề.
5662:2. **R10-01 — P1.** Kiểm tra tính nhất quán giữa kết quả quan sát và lần thử nguồn.
5663:3. **R10-03 — P1.** Thống nhất kiểm tra PIN giữa tải trang và đồng bộ tab đang mở.
5664:4. **R10-04 — P2.** Chống ghi trùng sự kiện giữa nhiều phiên học cùng đề.
5670:**Phán quyết cuối cùng vòng 10:** Người A đã đủ khả năng demo kỹ thuật có kiểm soát bằng dữ liệu giả. Chưa đủ điều kiện nghiệm thu toàn bộ FE/BE/luồng. Hai khu vực cần ưu tiên trước khi mở rộng demo là tính toàn vẹn của hồ sơ học tập và cách ly phiên phụ huynh trên thiết bị dùng chung.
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

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command 'Get-Content docs/reports/danh-gia-codex-nguoi-a-vong10.md -Encoding utf8 | Select-Object -Skip 5451 -First 125; Get-Content web/server/learning/verify.ts,web/lib/tab-identity.ts -Encoding utf8' in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 111ms:
### 🟠 P1 — R10-01. Quan sát có kết quả thiếu nguồn hoặc trái nguồn vẫn được tính hợp lệ

**Đã tái hiện trên SQLite 870 → 880.**

Vị trí liên quan:

- `web/server/db/migrations/880_evidence_scope.sql:75–81`
- `web/server/learning/profile.ts:99–103,144–148`
- `web/tests/server-round9.test.ts:45–80`

Migration hiện kiểm tra lần thử được tham chiếu có thuộc đúng phạm vi hay không. Tuy nhiên, nó chưa kiểm tra kết quả lưu trên quan sát có nhất quán với lần thử nguồn hay không.

Tôi sử dụng chính fixture `mixedAttemptDb()` của vòng 9 để kiểm tra thêm.

| `initial_attempt_id` | `initial_outcome` | Kết quả nguồn | Sau migration |
|---|---|---|---|
| `at1` thuộc G1 đã thu hồi | incorrect | incorrect | ✅ Bị loại |
| `NULL` | incorrect | Không có | ❌ Vẫn được nhận |
| `at2` thuộc G2 | incorrect | correct | ❌ Vẫn được nhận |

Đáng chú ý, trường hợp cuối đã tồn tại ngay trong fixture của test vòng 9. Test đang xác nhận quan sát được giữ lại nhưng chưa kiểm tra tính nhất quán của kết quả.

`profile.ts` sử dụng trực tiếp `initial_outcome` để tính số lần đúng, sai và lịch ôn. Trẻ có thể bị ghi nhận trả lời sai dù lần thử nguồn là đúng.

Chưa có bằng chứng luồng ghi mới tự tạo được trạng thái này. Rủi ro đã được xác nhận trên dữ liệu lịch sử không nhất quán.

**Đề nghị sửa:** Kiểm tra quan hệ giữa `initial_attempt_id`/`post_attempt_id` và kết quả tương ứng. Khi không chứng minh được nguồn, loại quan sát khỏi phạm vi hoặc dựng lại từ lần thử hợp lệ.

---

### 🟠 P1 — R10-02. Sửa đề không vô hiệu hóa hết bằng chứng của phiên bản cũ

**Đã tái hiện qua API học tập và dịch vụ sửa đề thực tế.**

Vị trí liên quan:

- `web/server/learning/verify.ts:36,68–70,102–111`
- `web/server/media/service.ts:225–229`
- `web/server/learning/service.ts:325–337`

Có hai nguyên nhân.

1. `verify.ts` chấp nhận số phiên bản có số 0 đứng trước. `:v01` được đọc thành phiên bản số 1 nhưng vẫn được lưu bằng chuỗi `:v01`.
2. Bằng chứng hỗ trợ sau R9-02 sử dụng hậu tố `#support:`, trong khi `excludeProblemVersion()` chỉ tìm khóa chính xác của phiên bản chuẩn.

Tôi tạo đề phiên bản 1, ghi kết quả, sau đó sửa thành phiên bản 2 và dựng lại hồ sơ.

| Dữ liệu gửi | HTTP ghi | Trạng thái sau sửa đề | Số mẫu chuẩn `n` |
|---|---:|---|---:|
| `:v1` | 201 | ✅ excluded | 0 |
| `:v01` | 201 | ❌ valid | 1 |
| `:v1#support:...` do server tạo | 201 | ❌ valid | 0 |

Trường hợp `:v01` nghiêm trọng hơn vì bằng chứng của đề đã sửa vẫn đóng góp vào hồ sơ chuẩn. Trường hợp hỗ trợ vẫn xuất hiện dưới dạng lịch sử hợp lệ.

**Đề nghị sửa:** Chuẩn hóa định danh phiên bản tại máy chủ, liên kết bằng chứng hỗ trợ với phiên bản nguồn và vô hiệu hóa toàn bộ bằng chứng liên quan trong cùng giao dịch sửa đề.

---

### 🟠 P1 — R10-03. Tab đang mở có thể nhận phiên phụ huynh mới khi mất cờ PIN

**Xác nhận bằng phân tích luồng mã. Chưa chạy trình duyệt.**

Vị trí liên quan:

- `web/lib/tab-identity.ts` — `adoptCookie()`
- `web/lib/store.tsx:249–260,289–302,331,356–375`
- `web/e2e/round9.e2e.py:132–165`

Bản sửa R9-04 xử lý đúng đường tải lại thông qua `adoptCookie()`. Tuy nhiên, `resync()` có nhánh riêng dùng `sameSubject()` và cập nhật trực tiếp hạn phiên.

Kịch bản cần kiểm tra:

1. Tab A đã đăng nhập phụ huynh.
2. Cờ `lac-tab-pin` của tab A bị mất.
3. Tab B đăng nhập lại cùng gia đình, làm cookie thay đổi.
4. Quay lại tab A, giữ nguyên trang.
5. Sự kiện focus hoặc kiểm tra định kỳ gọi `resync()`.

| Đường xử lý | Hành vi theo mã |
|---|---|
| F5, gọi `adoptCookie()` | ✅ Khóa |
| Focus, gọi `resync()` | ❌ Cập nhật phiên qua `sameSubject()` |
| Kiểm tra định kỳ 30 giây | ❌ Cùng đường `resync()` |

Test E2E vòng 9 đã có kịch bản mất cờ nhưng gọi `reload()`, nên chưa bao phủ đầy đủ tình huống này.

Đây là rủi ro cách ly giao diện trên thiết bị dùng chung. Chưa có bằng chứng vượt quyền xác thực máy chủ hoặc truy cập chéo gia đình.

**Đề nghị sửa:** Dùng chung quy tắc quyết định nhận cookie cho cả khởi động và đồng bộ. Bổ sung E2E đổi cookie khi tab vẫn đang mở, không reload.

---

### 🟡 P2 — R10-04. Một sự kiện có thể được ghi nhiều lần khi hai phiên học dùng chung đề

**Đã tái hiện qua API.**

Vị trí liên quan:

- `web/server/learning/verify.ts:82–86,117–120`
- `web/server/learning/service.ts:154–169`
- `web/server/media/service.ts:311–323`

Bản ghi `lrn_problem_versions` được tìm theo phiên bản đề và trẻ, nhưng phép kiểm tra sự kiện đã chấm lại dựa vào `session_id` lưu trên bản ghi này.

Tôi mở hai phiên học cho cùng một phiên bản đề.

| Thao tác | Kết quả thực tế |
|---|---:|
| Phiên A, lần thử số 2, trả lời sai | 201 |
| Phiên B, lần thử số 2, trả lời đúng | 201 |
| Gửi lại chính sự kiện phiên B với `clientActionId` mới | ❌ 201 |

SQLite lưu ba lần thử trong cùng một cơ hội, cả ba đều có `event_seq = 2`.

Điều này làm sai lịch sử truy vết và phá vỡ nguyên tắc mỗi sự kiện chỉ được chấm một lần cho mỗi bước. Tôi chưa xác nhận trường hợp này làm tăng số mẫu độc lập trong hồ sơ.

**Đề nghị sửa:** Lưu định danh phiên nguồn trực tiếp trên từng lần thử, kiểm tra tính duy nhất theo phiên, sự kiện, bước và phạm vi quyền tương ứng.

## 3. Bảng nghiệm thu từng phiếu Người A

Các phiếu ngoài phạm vi thay đổi được kế thừa từ đánh giá vòng 9. Tôi không coi chúng là các chức năng đã được kiểm thử lại toàn bộ trong vòng này.

| Phiếu | Trạng thái | Nhận xét |
|---|---|---|
// H-01: biên tin cậy của /api/learning/events. Trình duyệt chỉ nêu "sự kiện nào"; nguồn chuẩn (bank), kết quả đúng/sai,
// mức hỗ trợ và chỉ báo/track do MÁY CHỦ xác minh hoặc tự suy ra từ dữ liệu đã có (phiên hỏi bài, sự kiện, đề, kho bài).
// Không xác minh được thì chỉ ghi dưới dạng hỗ trợ ("supporting"): không bao giờ vào mẫu chuẩn.
import { get, all, type Db } from "../db/index.ts";
import { errors } from "../http.ts";
import type { Principal } from "../auth/principal.ts";
import { bank, type Item } from "../../lib/math.ts";
import { answerHash, gradeAnswer, isGradeStep, norm } from "./grade.ts";
import { currentGeneration, openGrant } from "./generation.ts";
import { parseInput, supportRank, SUPPORT_LEVELS, type ObservationInput, type SupportLevel } from "./service.ts";

const OP_CODE = { "+": "ADD", "−": "SUB", "×": "MUL" } as const;

/** `prior`: các lần thử đã chấm ở máy chủ nhưng chưa vào hồ sơ (mất mạng/gửi sai thứ tự); phải ghi trước lần này để "lần đầu" do máy chủ quyết định (R4-03). */
export type Verified = { input: ObservationInput; verifiedBank: boolean; prior?: ObservationInput[]; /** grant mà bằng chứng đã được xác minh khớp (null khi chỉ ghi dạng hỗ trợ) */ grantId?: string };

/** Bậc hỗ trợ suy từ sự kiện của phiên đứng trước lần thử (l1..l4, solution_viewed, after_solution). */
function supportFromEvents(events: { seq: number; type: string; detail: string | null }[]): { level: number; seq?: number } {
  let level = 0, seq: number | undefined;
  for (const e of events) {
    let l = 0;
    if (e.type === "solution_viewed") l = 4;
    else if (e.type === "hint") l = Math.max(1, Math.min(4, Number(/^l([1-4])$/.exec(e.detail ?? "")?.[1] ?? 1)));
    else if (e.type === "attempt" && e.detail === "after_solution") l = 4;
    if (l > level) { level = l; seq = e.seq; }
  }
  return { level, seq };
}

/**
 * R9-02: bằng chứng chỉ ở dạng hỗ trợ (không xác minh được) dùng khóa phiên bản đề RIÊNG (`<id>#support:<itemKey>`), không bao giờ dùng chung
 * `problemVersionId` với bài chuẩn. Nhờ đó yêu cầu thiếu dữ liệu (thiếu eventSeq, phiên lạ, thiếu answer, itemKey lệch) không chiếm bản ghi phiên bản đề
 * (source/item_key) làm lần gửi hợp lệ sau đó bị 409 problem_mismatch.
 */
export const SUPPORT_PV_MARK = "#support:";
const asSupport = (i: ObservationInput): ObservationInput => ({ ...i, problemVersionId: `${i.problemVersionId}${SUPPORT_PV_MARK}${i.itemKey}` });

export function verifyClientObservation(db: Db, p: Principal, body: Record<string, unknown>): Verified {
  const input = parseInput(body);
  const answer = typeof body.answer === "string" && body.answer.length <= 40 ? body.answer.trim() : undefined;
  const childId = p.childId;
  const unverified = (extra: Partial<ObservationInput> = {}): Verified => {
    const src: "photo" | "text" = extra.source === "photo" ? "photo" : "text";
    return { verifiedBank: false, input: asSupport({ ...input, source: src, itemKey: extra.itemKey ?? `${src}-unverified-${input.sessionId}`, variantGroup: undefined, ...extra, closes: input.closes }) };
  };
  // R5-01/R5-04: thế hệ bằng chứng (số nguyên đơn điệu theo trẻ) được kiểm TRƯỚC mọi nhánh hạ cấp, không dựa đồng hồ.
  const gen = currentGeneration(db, childId ?? "");
  const revoked = () => errors.conflict("evidence_revoked", "Bằng chứng này có trước lúc dữ liệu học tập bị xóa nên không được ghi lại");
  const grant = openGrant(db, childId ?? "");
  const ss = get<{ id: string; problem_key: string; generation: number; profile_eligible: number; grant_id: string | null }>(db, "SELECT id, problem_key, generation, profile_eligible, grant_id FROM study_sessions WHERE id = ? AND family_id = ? AND child_id = ?", input.sessionId, p.familyId, childId ?? "");
  if (!ss) {
    if (gen > 0) throw revoked(); // mất phiên nguồn sau một lần thu hồi/xóa: không chứng minh được bằng chứng thuộc thế hệ hiện hành
    return unverified();
  }
  const ev = input.eventSeq === undefined ? undefined : get<{ generation: number; profile_eligible: number; grant_id: string | null }>(db, "SELECT generation, profile_eligible, grant_id FROM study_events WHERE session_id = ? AND seq = ?", ss.id, input.eventSeq);
  // R8-04: eventSeq nêu ra mà không tồn tại trong phiên: từ chối NGAY, trước mọi nhánh có thể tạo bản ghi phiên bản đề/hồ sơ.
  if (input.eventSeq !== undefined && !ev) throw errors.notFound("Không tìm thấy sự kiện của lần thử");
  if ((ev?.generation ?? ss.generation) !== gen) throw revoked();
  // R5-02: bằng chứng tạo lúc learning_profile tắt chỉ phục vụ hướng dẫn, kể cả sau khi cấp lại quyền.
  if ((ev?.profile_eligible ?? ss.profile_eligible) !== 1) throw errors.conflict("evidence_ineligible", "Lần thử này tạo ra lúc chưa đồng ý lưu hồ sơ học tập nên không được đưa vào hồ sơ");
  // R6-01: bằng chứng phải thuộc ĐÚNG lần cấp quyền hiện hành. Thu hồi rồi cấp lại sinh grant khác: bằng chứng của grant cũ bị từ chối.
  const evGrant = ev ? ev.grant_id : ss.grant_id;
  if (!grant) throw revoked();
  // R6-03/R7-02: dữ liệu lịch sử (trước grant_id) không chứng minh được quyền lúc tạo: bị từ chối rõ ràng, không ghi gì (kể cả dạng hỗ trợ),
  // nên không tạo bản ghi phiên bản đề/hồ sơ làm lệch lần gửi hợp lệ sau đó.
  if (evGrant === null) throw errors.conflict("evidence_legacy", "Lần thử này có trước khi hệ thống ghi nhận lần cấp quyền nên không được đưa vào hồ sơ");
  if (evGrant !== grant.id) throw revoked();
  const m = /^(.+):v(\d+)$/.exec(input.problemVersionId);
  if (!m || m[1] !== ss.problem_key) return unverified();
  const version = Number(m[2]);
  const pv = get<{ source: string; status: string; content_json: string; expires_at: number; bank_item_id: string | null }>(db, "SELECT source, status, content_json, expires_at, bank_item_id FROM problem_versions WHERE problem_key = ? AND version = ? AND child_id = ? AND family_id = ?", ss.problem_key, version, childId ?? "", p.familyId);
  if (!pv) return unverified();
  // R10-02: đề đã bị sửa/thay (không còn hiện hành) thì bằng chứng đến muộn cũng bị từ chối, kể cả dạng hỗ trợ: không tạo bản ghi hợp lệ cho phiên bản đã vô hiệu.
  if (pv.status !== "current") throw errors.conflict("stale_problem_version", "Đề đã được sửa nên bằng chứng của phiên bản cũ không được ghi");
  const src: "photo" | "text" = pv.source === "photo" ? "photo" : "text";
  const base: Partial<ObservationInput> = { source: src, itemKey: `${src}-${ss.problem_key}`, problemExpiresAt: pv.expires_at };

  // Mức hỗ trợ: suy từ sự kiện thật; client chỉ có thể khai cao hơn, không thể khai thấp hơn.
  const att = input.eventSeq === undefined ? undefined : get<{ seq: number; type: string; problem_version: number; graded_step: string | null; graded_outcome: string | null; graded_hash: string | null }>(db, "SELECT seq, type, problem_version, graded_step, graded_outcome, graded_hash FROM study_events WHERE session_id = ? AND seq = ?", ss.id, input.eventSeq);
  // R8-04: sự kiện có thật nhưng không phải lần thử của đúng phiên bản đề: 409, không tạo bản ghi.
  if (att && (att.type !== "attempt" || att.problem_version !== version)) throw errors.conflict("event_mismatch", "Sự kiện không phải lần thử của phiên bản đề này");
  if (!att) return unverified(base);
  // N-05: một lần thử chỉ được chấm một lần cho mỗi bước (trừ gửi lại đúng clientActionId): không gắn đáp án mới vào lần thử đã có quan sát.
  // scope-exempt: chỉ kiểm sự tồn tại của khóa idempotency (recordObservation từ chối nếu thuộc grant khác).
  const replay = get(db, "SELECT 1 AS x FROM lrn_attempts WHERE family_id = ? AND child_id = ? AND client_action_id = ?", p.familyId, childId ?? "", input.clientActionId);
  if (!replay && get(db, `SELECT 1 AS x FROM evidence_in_scope_attempts a JOIN evidence_in_scope_opportunities o ON o.id = a.opportunity_id JOIN evidence_in_scope_problem_versions lpv ON lpv.id = o.pv_id
    WHERE a.family_id = ? AND a.child_id = ? AND a.session_id = ? AND a.event_seq = ? AND o.step_key = ? AND lpv.problem_version_id NOT LIKE '%${SUPPORT_PV_MARK}%'`, p.familyId, childId ?? "", ss.id, att.seq, input.stepKey)) {
    throw errors.conflict("attempt_already_scored", "Lần thử này đã được ghi nhận");
  }
  // Mọi gợi ý/lời giải đã ghi cho đề này tới lúc gửi đều tính (kể cả sau sự kiện thử): đáp án gửi sau khi xem lời giải không phải lần đầu độc lập.
  const before = all<{ seq: number; type: string; detail: string | null }>(db, "SELECT seq, type, detail FROM study_events WHERE session_id = ? AND problem_version = ? AND grant_id IS ? AND generation = ? ORDER BY seq", ss.id, version, evGrant, gen); // R6-04: chỉ tính hỗ trợ của chính grant/thế hệ này
  const sup = supportFromEvents(before);
  const support = SUPPORT_LEVELS[Math.max(sup.level, supportRank(input.supportBefore))] as SupportLevel;
  const verifiedBase: Partial<ObservationInput> = { ...base, supportBefore: support, supportEventSeq: sup.seq };

  // Nguồn chuẩn: itemKey phải là bài trong kho máy chủ, đề đang giữ phải đúng là câu hỏi của bài đó, và máy chủ tự chấm.
  // Nguồn chuẩn do server cấp: mã bài trong kho đã gắn vào phiên bản đề lúc tạo (bank_item_id), không suy từ nội dung trùng.
  const id = /^bank-(.+)$/.exec(input.itemKey)?.[1];
  const item: Item | undefined = id && pv.bank_item_id === id ? bank.find((b) => b.id === id) : undefined;
  const skill = input.stepKey === "plan" ? 0 : input.stepKey === "calc" ? 1 : undefined;
  let text = "";
  try { text = pv.status === "current" ? (JSON.parse(pv.content_json) as { text?: string }).text ?? "" : ""; } catch { /* rỗng */ }
  if (!item || skill === undefined || answer === undefined || answer === "" || norm(text) !== norm(item.question)) {
    return { verifiedBank: false, input: asSupport({ ...input, ...verifiedBase, source: src, itemKey: base.itemKey!, variantGroup: undefined, closes: input.closes } as ObservationInput) };
  }
  const regroup = item.level === 1 && item.op !== "×";
  const indicator = skill === 0 ? `PLAN.${OP_CODE[item.op]}` : `CALC.${OP_CODE[item.op]}${regroup ? "_REGROUP" : ""}`;
  const stepD = `D${item.level + 1}`;
  const step = skill === 0 ? "plan" : "calc";
  const correct = gradeAnswer(item, step, answer) === "correct";
  // R3-04: kết quả chấm gắn bất biến vào sự kiện attempt lúc tạo. Quan sát phải khớp đúng đáp án đó; sự kiện không có bản chấm thì không vào mẫu chuẩn.
  if (att.graded_hash === null || att.graded_step === null || att.graded_outcome === null) {
    return { verifiedBank: false, input: asSupport({ ...input, ...verifiedBase, source: src, itemKey: base.itemKey!, variantGroup: undefined, closes: input.closes } as ObservationInput) };
  }
  if (!isGradeStep(att.graded_step) || att.graded_step !== step || att.graded_hash !== answerHash(`${ss.id}#${att.seq}`, step, answer) || att.graded_outcome !== (correct ? "correct" : "incorrect")) {
    throw errors.conflict("attempt_answer_mismatch", "Đáp án không khớp lần thử đã ghi");
  }
  // R4-03: các lần thử đã chấm trước lần này (cùng phiên, đề, bước) mà hồ sơ chưa có. Ghi theo seq của máy chủ, không theo thứ tự client gửi.
  const missing = all<{ seq: number; graded_outcome: string }>(db, `SELECT e.seq, e.graded_outcome FROM study_events e
    WHERE e.session_id = ? AND e.type = 'attempt' AND e.problem_version = ? AND e.graded_step = ? AND e.graded_outcome IS NOT NULL AND e.seq < ? AND e.generation = ? AND e.profile_eligible = 1 AND e.grant_id = ?
      AND NOT EXISTS (SELECT 1 FROM evidence_in_scope_attempts a JOIN evidence_in_scope_opportunities o ON o.id = a.opportunity_id JOIN evidence_in_scope_problem_versions lpv ON lpv.id = o.pv_id
        WHERE a.family_id = ? AND a.child_id = ? AND a.session_id = ? AND a.event_seq = e.seq AND o.step_key = ? AND lpv.problem_version_id NOT LIKE '%${SUPPORT_PV_MARK}%')
    ORDER BY e.seq`, ss.id, version, step, att.seq, gen, grant.id, p.familyId, childId ?? "", ss.id, input.stepKey);
  const prior: ObservationInput[] = missing.map((m) => {
    const s0 = supportFromEvents(before.filter((e) => e.seq < m.seq));
    const ok = m.graded_outcome === "correct";
    return { ...input, clientActionId: `srv:${ss.id}:${m.seq}:${step}`, eventSeq: m.seq, outcome: ok ? "correct" : "incorrect", closes: ok, supportBefore: SUPPORT_LEVELS[Math.max(s0.level, 0)] as SupportLevel, supportEventSeq: s0.seq,
      source: "bank", itemKey: `bank-${item.id}`, variantGroup: undefined, indicator, trackId: `${indicator}.${stepD}`, stepD, problemExpiresAt: pv.expires_at, exclusionReason: undefined } as ObservationInput;
  });
  return {
    verifiedBank: true,
    grantId: grant.id,
    prior,
    input: { ...input, ...verifiedBase, source: "bank", itemKey: `bank-${item.id}`, variantGroup: undefined, indicator, trackId: `${indicator}.${stepD}`, stepD, outcome: correct ? "correct" : "incorrect", closes: correct, problemExpiresAt: pv.expires_at } as ObservationInput,
  };
}
// R5-03: danh tính của TAB (sessionStorage, không phải localStorage) để trạng thái "Phiên đã thay đổi" sống sót qua F5 / mở URL trực tiếp.
// Cookie là chung cho mọi tab; tab chỉ được nhận danh tính do chính nó đã xác thực. Cookie khác danh tính đã lưu => khóa và đòi nhập lại PIN.
export const TAB_KEY = "lac-tab-identity";

export type TabIdentity = { role: "parent" | "child"; familyId: string; childId: string; epoch: number };
type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">;
const store = (s?: StorageLike): StorageLike | null => { if (s) return s; try { return typeof window === "undefined" ? null : window.sessionStorage; } catch { return null; } };

export function readTabIdentity(s?: StorageLike): TabIdentity | null {
  try {
    const raw = store(s)?.getItem(TAB_KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as Partial<TabIdentity>;
    if ((v.role !== "parent" && v.role !== "child") || typeof v.familyId !== "string" || !v.familyId || typeof v.epoch !== "number") return null;
    if (v.role === "child" && (typeof v.childId !== "string" || !v.childId)) return null;
    return { role: v.role, familyId: v.familyId, childId: v.role === "child" ? (v.childId as string) : "", epoch: v.epoch };
  } catch { return null; }
}
export function writeTabIdentity(id: TabIdentity, s?: StorageLike): void { try { store(s)?.setItem(TAB_KEY, JSON.stringify(id)); } catch { /* không có storage */ } }
export function clearTabIdentity(s?: StorageLike): void { try { store(s)?.removeItem(TAB_KEY); } catch { /* không có storage */ } }

/**
 * Cookie hiện tại (từ /api/auth/me) có còn là danh tính tab đã xác thực?
 * Khác vai trò, gia đình hoặc trẻ => không khớp. Chỉ `epoch` (hạn phiên) khác trong cùng vai trò, gia đình, trẻ là cùng một người đăng nhập lại
 * nên được nhận (không nâng quyền); epoch mới được ghi lại.
 */
export function tabMatches(stored: TabIdentity | null, me: { role: string; familyId: string; childId?: string | null }): boolean {
  if (!stored) return true; // tab chưa từng có danh tính: được nhận danh tính từ cookie
  if (stored.role !== me.role || stored.familyId !== me.familyId) return false;
  return stored.role === "parent" || stored.childId === (me.childId ?? "");
}

/** Đường dẫn thuộc khu ba mẹ (cổng PIN/đăng nhập nằm trong đây). */
export const isParentPath = (path: string): boolean => path === "/phu-huynh" || path.startsWith("/phu-huynh/");

// R7-05/R8-05: cờ "tab này đã nhập PIN" (sessionStorage của TAB, không phải localStorage). Chỉ đặt sau khi đăng nhập/đăng ký PIN thành công trong chính tab này.
// R8-05: cờ GẮN VỚI DANH TÍNH: { familyId, epoch = hạn phiên ba mẹ lúc xác thực }. Giá trị "1" trần (cũ), gia đình khác hoặc cookie khác (hạn phiên khác) đều không khớp => lock.
export const PIN_KEY = "lac-tab-pin";
export type PinFlag = { familyId: string; epoch: number };
const readPinFlag = (s?: StorageLike): PinFlag | null => {
  try {
    const raw = store(s)?.getItem(PIN_KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as Partial<PinFlag>;
    return typeof v.familyId === "string" && v.familyId && typeof v.epoch === "number" ? { familyId: v.familyId, epoch: v.epoch } : null;
  } catch { return null; }
};
/** Trả false khi không ghi được (storage bị chặn/đầy): bên gọi phải báo rõ cho người dùng thay vì để tab bị khóa lại một cách khó hiểu. */
export function markPinVerified(id: PinFlag, s?: StorageLike): boolean {
  try { store(s)?.setItem(PIN_KEY, JSON.stringify(id)); } catch { return false; }
  return hasPinVerified({ familyId: id.familyId, expiresAt: id.epoch }, s);
}
/** Cờ có tồn tại VÀ khớp đúng danh tính cookie hiện tại (gia đình và hạn phiên). */
export function hasPinVerified(me: { familyId: string; expiresAt: number }, s?: StorageLike): boolean {
  const f = readPinFlag(s);
  return !!f && f.familyId === me.familyId && f.epoch === me.expiresAt;
}
/** Tab này đã nhập PIN cho GIA ĐÌNH này (bất kể hạn phiên): dùng cho tab còn danh tính ba mẹ khi cùng ba mẹ đăng nhập lại ở nơi khác (R9-04). */
export function hasPinForFamily(familyId: string, s?: StorageLike): boolean { const f = readPinFlag(s); return !!f && f.familyId === familyId; }
/** Cùng ba mẹ gia hạn/đăng nhập lại ngay trong tab này: cờ đã có cho gia đình đó thì cập nhật hạn phiên. */
export function refreshPinEpoch(familyId: string, epoch: number, s?: StorageLike): void {
  const f = readPinFlag(s);
  if (f && f.familyId === familyId && f.epoch !== epoch) markPinVerified({ familyId, epoch }, s);
}
export function clearPinVerified(s?: StorageLike): void { try { store(s)?.removeItem(PIN_KEY); } catch { /* không có storage */ } }
/** sessionStorage dùng được (không bị chặn)? Dùng để chọn thông báo đúng khi tab bị khóa lại sau F5. */
export function storageUsable(s?: StorageLike): boolean {
  try { const st = store(s); if (!st) return false; st.setItem("lac-probe", "1"); const ok = st.getItem("lac-probe") === "1"; st.removeItem("lac-probe"); return ok; } catch { return false; }
}

/**
 * R6-06/R7-05: tab được nhận cookie hiện tại hay phải khóa (đòi nhập lại PIN)?
 * - Tab đã có danh tính: chỉ nhận cùng vai trò/gia đình/trẻ (epoch/hạn phiên khác trong cùng chủ thể = cùng người đăng nhập lại, không khóa).
 *   Ngoại lệ nhất quán với resync: trẻ -> trẻ khác CÙNG gia đình (ba mẹ giao máy cho con khác) được nhận, cả khi F5 lẫn khi đổi giữa chừng.
 * - Tab mới hoặc danh tính lưu bị mất: KHÔNG tự nhận cookie ba mẹ ở BẤT KỲ đường dẫn nào (kể cả mở thẳng /phu-huynh/...) nếu tab chưa từng nhập PIN
 *   trong phiên tab này (`pinVerified`). Cookie là chung cho mọi tab nên không chứng minh được người đang cầm tab là ba mẹ.
 */
export function adoptCookie(stored: TabIdentity | null, me: { role: string; familyId: string; childId?: string | null; expiresAt?: number }, path: string, pinVerified = false, pinForFamily = false): "adopt" | "lock" {
  if (stored && stored.role === "child" && me.role === "child" && stored.familyId === me.familyId) return "adopt";
  if (!tabMatches(stored, me)) return "lock";
  if (!stored && me.role === "parent" && (!pinVerified || !isParentPath(path))) return "lock"; // R6-06: ở khu của con, cờ PIN không đủ để mất danh tính rồi tự thành ba mẹ
  // R9-04: tab ĐÃ có danh tính ba mẹ nhưng cookie hiện tại là cookie KHÁC (hạn phiên khác: đăng nhập lại ở nơi khác rồi tab này tải lại). Tab chỉ được nhận khi
  // chính tab này đã nhập PIN cho GIA ĐÌNH đó (cờ PIN còn, đúng gia đình; hạn phiên có thể cũ vì cùng ba mẹ đăng nhập lại). Thiếu cờ (bị xóa/mất storage/giao máy)
  // hoặc cờ của gia đình khác => khóa và đòi PIN. Cùng cookie đã xác thực (F5 thường) thì nhận.
  if (stored && stored.role === "parent" && me.role === "parent" && me.expiresAt !== undefined && stored.epoch !== me.expiresAt && !pinVerified && !pinForFamily) return "lock";
  return "adopt";
}

/** Cùng một chủ thể (vai trò, gia đình, trẻ), có thể khác hạn phiên: đăng nhập lại cùng người, không phải đổi người. */
export function sameSubject(a: { role: string; familyId: string; childId?: string | null }, me: { role: string; familyId: string; childId?: string | null }): boolean {
  if (a.role !== me.role || a.familyId !== me.familyId) return false;
  return a.role === "parent" || (a.childId ?? "") === (me.childId ?? "");
}

/**
 * R10-03: quyết định cho đường ĐỒNG BỘ tab đang mở (focus/định kỳ -> resync). Cùng chủ thể nhưng cookie khác (hạn phiên đổi) chỉ được "refresh"
 * khi qua đúng quy tắc của `adoptCookie` (cờ PIN của chính gia đình...). Nếu không, tab phải khóa và đòi nhập lại PIN như khi tải lại trang.
 * Khác chủ thể thì không thuộc hàm này (bên gọi xử lý đổi trẻ/khóa riêng).
 */
export function refreshDecision(cur: TabIdentity, me: { role: string; familyId: string; childId?: string | null; expiresAt?: number }, path: string, pinVerified = false, pinForFamily = false): "refresh" | "lock" {
  if (!sameSubject(cur, me)) return "lock";
  return adoptCookie(cur, me, path, pinVerified, pinForFamily) === "adopt" ? "refresh" : "lock";
}

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "Get-Content web/server/learning/verify.ts -Encoding utf8 | Select-Object -Skip 32; rg -n 'attempt|outcome|support|version|unique' web/server/db/migrations/880_evidence_scope.sql; rg -n 'refreshDecision|sameSubject|resync' web/lib/store.tsx; rg -n 'test\\(|import ' web/tests/server-round10.test.ts; rg -n 'support:|source_session|excludeProblem|event_seq' web/server/learning/service.ts" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 138ms:
 * (source/item_key) làm lần gửi hợp lệ sau đó bị 409 problem_mismatch.
 */
export const SUPPORT_PV_MARK = "#support:";
const asSupport = (i: ObservationInput): ObservationInput => ({ ...i, problemVersionId: `${i.problemVersionId}${SUPPORT_PV_MARK}${i.itemKey}` });

export function verifyClientObservation(db: Db, p: Principal, body: Record<string, unknown>): Verified {
  const input = parseInput(body);
  const answer = typeof body.answer === "string" && body.answer.length <= 40 ? body.answer.trim() : undefined;
  const childId = p.childId;
  const unverified = (extra: Partial<ObservationInput> = {}): Verified => {
    const src: "photo" | "text" = extra.source === "photo" ? "photo" : "text";
    return { verifiedBank: false, input: asSupport({ ...input, source: src, itemKey: extra.itemKey ?? `${src}-unverified-${input.sessionId}`, variantGroup: undefined, ...extra, closes: input.closes }) };
  };
  // R5-01/R5-04: thế hệ bằng chứng (số nguyên đơn điệu theo trẻ) được kiểm TRƯỚC mọi nhánh hạ cấp, không dựa đồng hồ.
  const gen = currentGeneration(db, childId ?? "");
  const revoked = () => errors.conflict("evidence_revoked", "Bằng chứng này có trước lúc dữ liệu học tập bị xóa nên không được ghi lại");
  const grant = openGrant(db, childId ?? "");
  const ss = get<{ id: string; problem_key: string; generation: number; profile_eligible: number; grant_id: string | null }>(db, "SELECT id, problem_key, generation, profile_eligible, grant_id FROM study_sessions WHERE id = ? AND family_id = ? AND child_id = ?", input.sessionId, p.familyId, childId ?? "");
  if (!ss) {
    if (gen > 0) throw revoked(); // mất phiên nguồn sau một lần thu hồi/xóa: không chứng minh được bằng chứng thuộc thế hệ hiện hành
    return unverified();
  }
  const ev = input.eventSeq === undefined ? undefined : get<{ generation: number; profile_eligible: number; grant_id: string | null }>(db, "SELECT generation, profile_eligible, grant_id FROM study_events WHERE session_id = ? AND seq = ?", ss.id, input.eventSeq);
  // R8-04: eventSeq nêu ra mà không tồn tại trong phiên: từ chối NGAY, trước mọi nhánh có thể tạo bản ghi phiên bản đề/hồ sơ.
  if (input.eventSeq !== undefined && !ev) throw errors.notFound("Không tìm thấy sự kiện của lần thử");
  if ((ev?.generation ?? ss.generation) !== gen) throw revoked();
  // R5-02: bằng chứng tạo lúc learning_profile tắt chỉ phục vụ hướng dẫn, kể cả sau khi cấp lại quyền.
  if ((ev?.profile_eligible ?? ss.profile_eligible) !== 1) throw errors.conflict("evidence_ineligible", "Lần thử này tạo ra lúc chưa đồng ý lưu hồ sơ học tập nên không được đưa vào hồ sơ");
  // R6-01: bằng chứng phải thuộc ĐÚNG lần cấp quyền hiện hành. Thu hồi rồi cấp lại sinh grant khác: bằng chứng của grant cũ bị từ chối.
  const evGrant = ev ? ev.grant_id : ss.grant_id;
  if (!grant) throw revoked();
  // R6-03/R7-02: dữ liệu lịch sử (trước grant_id) không chứng minh được quyền lúc tạo: bị từ chối rõ ràng, không ghi gì (kể cả dạng hỗ trợ),
  // nên không tạo bản ghi phiên bản đề/hồ sơ làm lệch lần gửi hợp lệ sau đó.
  if (evGrant === null) throw errors.conflict("evidence_legacy", "Lần thử này có trước khi hệ thống ghi nhận lần cấp quyền nên không được đưa vào hồ sơ");
  if (evGrant !== grant.id) throw revoked();
  const m = /^(.+):v(\d+)$/.exec(input.problemVersionId);
  if (!m || m[1] !== ss.problem_key) return unverified();
  const version = Number(m[2]);
  const pv = get<{ source: string; status: string; content_json: string; expires_at: number; bank_item_id: string | null }>(db, "SELECT source, status, content_json, expires_at, bank_item_id FROM problem_versions WHERE problem_key = ? AND version = ? AND child_id = ? AND family_id = ?", ss.problem_key, version, childId ?? "", p.familyId);
  if (!pv) return unverified();
  // R10-02: đề đã bị sửa/thay (không còn hiện hành) thì bằng chứng đến muộn cũng bị từ chối, kể cả dạng hỗ trợ: không tạo bản ghi hợp lệ cho phiên bản đã vô hiệu.
  if (pv.status !== "current") throw errors.conflict("stale_problem_version", "Đề đã được sửa nên bằng chứng của phiên bản cũ không được ghi");
  const src: "photo" | "text" = pv.source === "photo" ? "photo" : "text";
  const base: Partial<ObservationInput> = { source: src, itemKey: `${src}-${ss.problem_key}`, problemExpiresAt: pv.expires_at };

  // Mức hỗ trợ: suy từ sự kiện thật; client chỉ có thể khai cao hơn, không thể khai thấp hơn.
  const att = input.eventSeq === undefined ? undefined : get<{ seq: number; type: string; problem_version: number; graded_step: string | null; graded_outcome: string | null; graded_hash: string | null }>(db, "SELECT seq, type, problem_version, graded_step, graded_outcome, graded_hash FROM study_events WHERE session_id = ? AND seq = ?", ss.id, input.eventSeq);
  // R8-04: sự kiện có thật nhưng không phải lần thử của đúng phiên bản đề: 409, không tạo bản ghi.
  if (att && (att.type !== "attempt" || att.problem_version !== version)) throw errors.conflict("event_mismatch", "Sự kiện không phải lần thử của phiên bản đề này");
  if (!att) return unverified(base);
  // N-05: một lần thử chỉ được chấm một lần cho mỗi bước (trừ gửi lại đúng clientActionId): không gắn đáp án mới vào lần thử đã có quan sát.
  // scope-exempt: chỉ kiểm sự tồn tại của khóa idempotency (recordObservation từ chối nếu thuộc grant khác).
  const replay = get(db, "SELECT 1 AS x FROM lrn_attempts WHERE family_id = ? AND child_id = ? AND client_action_id = ?", p.familyId, childId ?? "", input.clientActionId);
  if (!replay && get(db, `SELECT 1 AS x FROM evidence_in_scope_attempts a JOIN evidence_in_scope_opportunities o ON o.id = a.opportunity_id JOIN evidence_in_scope_problem_versions lpv ON lpv.id = o.pv_id
    WHERE a.family_id = ? AND a.child_id = ? AND a.session_id = ? AND a.event_seq = ? AND o.step_key = ? AND lpv.problem_version_id NOT LIKE '%${SUPPORT_PV_MARK}%'`, p.familyId, childId ?? "", ss.id, att.seq, input.stepKey)) {
    throw errors.conflict("attempt_already_scored", "Lần thử này đã được ghi nhận");
  }
  // Mọi gợi ý/lời giải đã ghi cho đề này tới lúc gửi đều tính (kể cả sau sự kiện thử): đáp án gửi sau khi xem lời giải không phải lần đầu độc lập.
  const before = all<{ seq: number; type: string; detail: string | null }>(db, "SELECT seq, type, detail FROM study_events WHERE session_id = ? AND problem_version = ? AND grant_id IS ? AND generation = ? ORDER BY seq", ss.id, version, evGrant, gen); // R6-04: chỉ tính hỗ trợ của chính grant/thế hệ này
  const sup = supportFromEvents(before);
  const support = SUPPORT_LEVELS[Math.max(sup.level, supportRank(input.supportBefore))] as SupportLevel;
  const verifiedBase: Partial<ObservationInput> = { ...base, supportBefore: support, supportEventSeq: sup.seq };

  // Nguồn chuẩn: itemKey phải là bài trong kho máy chủ, đề đang giữ phải đúng là câu hỏi của bài đó, và máy chủ tự chấm.
  // Nguồn chuẩn do server cấp: mã bài trong kho đã gắn vào phiên bản đề lúc tạo (bank_item_id), không suy từ nội dung trùng.
  const id = /^bank-(.+)$/.exec(input.itemKey)?.[1];
  const item: Item | undefined = id && pv.bank_item_id === id ? bank.find((b) => b.id === id) : undefined;
  const skill = input.stepKey === "plan" ? 0 : input.stepKey === "calc" ? 1 : undefined;
  let text = "";
  try { text = pv.status === "current" ? (JSON.parse(pv.content_json) as { text?: string }).text ?? "" : ""; } catch { /* rỗng */ }
  if (!item || skill === undefined || answer === undefined || answer === "" || norm(text) !== norm(item.question)) {
    return { verifiedBank: false, input: asSupport({ ...input, ...verifiedBase, source: src, itemKey: base.itemKey!, variantGroup: undefined, closes: input.closes } as ObservationInput) };
  }
  const regroup = item.level === 1 && item.op !== "×";
  const indicator = skill === 0 ? `PLAN.${OP_CODE[item.op]}` : `CALC.${OP_CODE[item.op]}${regroup ? "_REGROUP" : ""}`;
  const stepD = `D${item.level + 1}`;
  const step = skill === 0 ? "plan" : "calc";
  const correct = gradeAnswer(item, step, answer) === "correct";
  // R3-04: kết quả chấm gắn bất biến vào sự kiện attempt lúc tạo. Quan sát phải khớp đúng đáp án đó; sự kiện không có bản chấm thì không vào mẫu chuẩn.
  if (att.graded_hash === null || att.graded_step === null || att.graded_outcome === null) {
    return { verifiedBank: false, input: asSupport({ ...input, ...verifiedBase, source: src, itemKey: base.itemKey!, variantGroup: undefined, closes: input.closes } as ObservationInput) };
  }
  if (!isGradeStep(att.graded_step) || att.graded_step !== step || att.graded_hash !== answerHash(`${ss.id}#${att.seq}`, step, answer) || att.graded_outcome !== (correct ? "correct" : "incorrect")) {
    throw errors.conflict("attempt_answer_mismatch", "Đáp án không khớp lần thử đã ghi");
  }
  // R4-03: các lần thử đã chấm trước lần này (cùng phiên, đề, bước) mà hồ sơ chưa có. Ghi theo seq của máy chủ, không theo thứ tự client gửi.
  const missing = all<{ seq: number; graded_outcome: string }>(db, `SELECT e.seq, e.graded_outcome FROM study_events e
    WHERE e.session_id = ? AND e.type = 'attempt' AND e.problem_version = ? AND e.graded_step = ? AND e.graded_outcome IS NOT NULL AND e.seq < ? AND e.generation = ? AND e.profile_eligible = 1 AND e.grant_id = ?
      AND NOT EXISTS (SELECT 1 FROM evidence_in_scope_attempts a JOIN evidence_in_scope_opportunities o ON o.id = a.opportunity_id JOIN evidence_in_scope_problem_versions lpv ON lpv.id = o.pv_id
        WHERE a.family_id = ? AND a.child_id = ? AND a.session_id = ? AND a.event_seq = e.seq AND o.step_key = ? AND lpv.problem_version_id NOT LIKE '%${SUPPORT_PV_MARK}%')
    ORDER BY e.seq`, ss.id, version, step, att.seq, gen, grant.id, p.familyId, childId ?? "", ss.id, input.stepKey);
  const prior: ObservationInput[] = missing.map((m) => {
    const s0 = supportFromEvents(before.filter((e) => e.seq < m.seq));
    const ok = m.graded_outcome === "correct";
    return { ...input, clientActionId: `srv:${ss.id}:${m.seq}:${step}`, eventSeq: m.seq, outcome: ok ? "correct" : "incorrect", closes: ok, supportBefore: SUPPORT_LEVELS[Math.max(s0.level, 0)] as SupportLevel, supportEventSeq: s0.seq,
      source: "bank", itemKey: `bank-${item.id}`, variantGroup: undefined, indicator, trackId: `${indicator}.${stepD}`, stepD, problemExpiresAt: pv.expires_at, exclusionReason: undefined } as ObservationInput;
  });
  return {
    verifiedBank: true,
    grantId: grant.id,
    prior,
    input: { ...input, ...verifiedBase, source: "bank", itemKey: `bank-${item.id}`, variantGroup: undefined, indicator, trackId: `${indicator}.${stepD}`, stepD, outcome: correct ? "correct" : "incorrect", closes: correct, problemExpiresAt: pv.expires_at } as ObservationInput,
  };
}
5:CREATE INDEX IF NOT EXISTS lrn_obs_initial_att ON lrn_observations(family_id, child_id, initial_attempt_id);
6:CREATE INDEX IF NOT EXISTS lrn_obs_post_att ON lrn_observations(family_id, child_id, post_attempt_id);
9:ALTER TABLE lrn_problem_versions ADD COLUMN grant_id TEXT;
11:-- R10-04: phiên học NGUỒN ghi trực tiếp trên từng lần thử (trước đây suy từ lrn_problem_versions.session_id, sai khi hai phiên dùng chung đề).
12:ALTER TABLE lrn_attempts ADD COLUMN session_id TEXT;
13:UPDATE lrn_attempts SET session_id = (SELECT pv.session_id FROM lrn_opportunities o JOIN lrn_problem_versions pv ON pv.id = o.pv_id WHERE o.id = lrn_attempts.opportunity_id)
16:UPDATE lrn_attempts SET session_id = NULL WHERE session_id IS NOT NULL AND rowid NOT IN (
17:  SELECT MIN(rowid) FROM lrn_attempts WHERE session_id IS NOT NULL AND event_seq IS NOT NULL GROUP BY opportunity_id, session_id, event_seq);
18:CREATE UNIQUE INDEX lrn_attempts_event_once ON lrn_attempts(opportunity_id, session_id, event_seq) WHERE session_id IS NOT NULL AND event_seq IS NOT NULL;
26:    SELECT opportunity_id, grant_id, ROW_NUMBER() OVER (PARTITION BY opportunity_id ORDER BY attempt_no) AS rn FROM lrn_attempts WHERE grant_id IS NOT NULL
33:-- Dòng gốc giữ cho grant đang mở (nếu có, nếu không thì grant nhỏ nhất); các grant còn lại nhận bản sao đã "nghỉ hưu" (problem_version_id gắn #retired:<id>,
43:INSERT INTO lrn_problem_versions (id, family_id, child_id, problem_version_id, session_id, source, item_key, variant_group, status, reason_code, created_at, expires_at, grant_id)
44:  SELECT x.new_id, pv.family_id, pv.child_id, pv.problem_version_id || '#retired:' || x.new_id, pv.session_id, pv.source, pv.item_key, pv.variant_group, pv.status, pv.reason_code, pv.created_at, pv.expires_at, x.grant_id
45:  FROM _pvg x JOIN lrn_problem_versions pv ON pv.id = x.pv_id WHERE x.keep = 0;
47:UPDATE lrn_problem_versions SET grant_id = _pvg.grant_id FROM _pvg WHERE _pvg.keep = 1 AND _pvg.pv_id = lrn_problem_versions.id;
53:INSERT INTO _orphan_opp (id) SELECT op.id FROM lrn_opportunities op JOIN lrn_problem_versions pv ON pv.id = op.pv_id
61:DELETE FROM lrn_attempts WHERE opportunity_id IN (SELECT id FROM _orphan_opp);
63:DELETE FROM lrn_problem_versions WHERE NOT EXISTS (SELECT 1 FROM study_sessions ss WHERE ss.id = lrn_problem_versions.session_id)
64:  AND NOT EXISTS (SELECT 1 FROM learning_grants g WHERE g.id = lrn_problem_versions.grant_id AND g.closed_at IS NULL);
75:CREATE VIEW evidence_in_scope_problem_versions AS
76:  SELECT pv.* FROM lrn_problem_versions pv JOIN evidence_in_scope_grants g ON g.grant_id = pv.grant_id AND g.child_id = pv.child_id;
79:  JOIN evidence_in_scope_problem_versions pv ON pv.id = op.pv_id AND pv.child_id = op.child_id AND pv.grant_id = op.grant_id; -- R8-01: phiên bản đề cha phải cùng grant
80:CREATE VIEW evidence_in_scope_attempts AS
81:  SELECT a.* FROM lrn_attempts a JOIN evidence_in_scope_opportunities op ON op.id = a.opportunity_id AND op.grant_id = a.grant_id
84:-- Quan sát của G2 mà initial_attempt_id trỏ lần thử của G1 (đã thu hồi) bị loại, nên kết quả của quyền cũ không đóng góp vào hồ sơ hiện hành.
85:-- R10-01: kết quả lưu trên quan sát phải KHỚP lần thử nguồn: không có nguồn thì kết quả phải là 'unobserved'; có nguồn thì bằng đúng outcome của lần thử đó.
89:  WHERE ((ob.initial_attempt_id IS NULL AND ob.initial_outcome = 'unobserved') OR EXISTS (SELECT 1 FROM evidence_in_scope_attempts a WHERE a.id = ob.initial_attempt_id AND a.opportunity_id = ob.opportunity_id AND a.grant_id = ob.grant_id AND a.outcome = ob.initial_outcome))
90:    AND ((ob.post_attempt_id IS NULL AND ob.post_outcome = 'unobserved') OR EXISTS (SELECT 1 FROM evidence_in_scope_attempts a WHERE a.id = ob.post_attempt_id AND a.opportunity_id = ob.opportunity_id AND a.grant_id = ob.grant_id AND a.outcome = ob.post_outcome));
6:import { adoptCookie, refreshDecision, clearPinVerified, clearTabIdentity, hasPinForFamily, hasPinVerified, markPinVerified, readTabIdentity, refreshPinEpoch, sameSubject, storageUsable, writeTabIdentity } from "./tab-identity.ts";
189:  const resyncRef = useRef<() => Promise<void>>(async () => {});
192:    if (isSessionChanged(e)) { void resyncRef.current(); return true; }
231:      if (mine.foreign > 0) { void resyncRef.current(); return; }
289:  const resync = useCallback(async () => {
300:      if ((cur.status === "parent" || cur.status === "child") && sameSubject({ role: cur.status, familyId: cur.status === "child" ? cur.familyId : famId.current, childId: cur.status === "child" ? cur.childId : "" }, me)
301:        && refreshDecision({ role: cur.status, familyId: cur.status === "child" ? cur.familyId : famId.current, childId: cur.status === "child" ? cur.childId : "", epoch: cur.expiresAt }, me, typeof window === "undefined" ? "" : window.location.pathname, hasPinVerified({ familyId: me.familyId, expiresAt: me.expiresAt }), hasPinForFamily(me.familyId)) === "refresh") {
327:  resyncRef.current = resync;
366:        if (!sameIdentity(a, me, famId.current)) { await resyncRef.current(); return; }
405:      if (onlyChildTasks([raw], who).foreign > 0) { void resyncRef.current(); return; }
2:import test from "node:test";
3:import assert from "node:assert/strict";
4:import { getDb, mkReq, fullSetup, requirePrincipal } from "./helpers-a.ts";
62:test("R10-01: quan sát có initial_outcome nhưng KHÔNG có initial_attempt_id bị loại khỏi phạm vi", () => {
68:test("R10-01: initial_outcome trái kết quả của lần thử nguồn (at2 đúng nhưng ghi sai) bị loại; khớp thì giữ", () => {
78:test("R10-01: post_outcome khác 'unobserved' mà thiếu hoặc trái post_attempt_id cũng bị loại", () => {
88:test("R10-01: ghi mới qua API luôn nhất quán với lần thử nguồn (view giữ lại quan sát)", async () => {
99:test("R10-02: `:v01` được chuẩn hóa thành `:v1` và bị vô hiệu hóa khi sửa đề", async () => {
109:test("R10-02: bằng chứng hỗ trợ (#support:) của phiên bản cũ cũng bị vô hiệu hóa khi sửa đề", async () => {
119:test("R10-02: bằng chứng đến MUỘN cho phiên bản đã bị thay bị 409, không tạo bản ghi hợp lệ", async () => {
131:test("R10-03: refreshDecision dùng cùng quy tắc với adoptCookie: ba mẹ, cookie mới, mất cờ PIN => lock", () => {
144:test("R10-04: hai phiên học cùng đề: gửi lại sự kiện đã chấm của phiên B bằng clientActionId mới => 409", async () => {
158:test("R10-04: CSDL chặn trùng (cơ hội, phiên, event_seq) kể cả khi bỏ qua kiểm tra ứng dụng", async () => {
171:test("B13-1: xóa learning_profile xóa luôn ảnh chụp hồ sơ (cache dẫn xuất) và hồ sơ dựng lại không hồi sinh dữ liệu đã xóa", async () => {
187:test("B13-1: tóm tắt phụ huynh (dựng từ task_events, không lưu cache) rỗng sau khi xóa child_all", async () => {
194:      run(db, "INSERT INTO lrn_attempts (id, family_id, child_id, opportunity_id, attempt_no, client_action_id, payload_hash, event_seq, support_event_seq, outcome, support_before, scored_at, grant_id, generation, session_id) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
341:export function excludeProblemVersion(db: Db, o: { familyId: string; childId: string; problemVersionId: string; reason: string; status?: "excluded" | "superseded" }): { excluded: number } {
345:    // R10-02: định danh chuẩn hóa; loại cả bản ghi gốc, bản hỗ trợ (`#support:`) và bản "nghỉ hưu" (`#retired:`) của CÙNG phiên bản đề, trong một giao dịch.
348:    const pvs = all<{ id: string }>(db, "SELECT id FROM lrn_problem_versions /* scope-exempt */ WHERE family_id = ? AND child_id = ? AND (problem_version_id = ? OR problem_version_id LIKE ? ESCAPE '\\' OR problem_version_id LIKE ? ESCAPE '\\')", o.familyId, o.childId, base, like("#support:"), like("#retired:"));
383:  attempts: { id: string; attempt_no: number; outcome: string; support_before: string; event_seq: number | null; support_event_seq: number | null; role: "initial" | "post" | "other" }[];
394:  const attempts = all<Omit<Trace["attempts"][number], "role"> & { id: string }>(db, "SELECT id, attempt_no, outcome, support_before, event_seq, support_event_seq FROM evidence_in_scope_attempts WHERE opportunity_id = ? ORDER BY attempt_no", ob.opportunity_id)

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "Get-Content web/server/db/migrations/880_evidence_scope.sql -Encoding utf8 -First 24; Get-Content web/server/learning/verify.ts -Encoding utf8 -Tail 36; Get-Content web/lib/store.tsx -Encoding utf8 | Select-Object -Skip 351 -First 30; Get-Content web/tests/server-round10.test.ts -Encoding utf8 -First 44; rg -n 'canonical|normalize|problemVersionId' web/server/learning/service.ts; rg -n 'migrat' web/server/db/index.ts; node -v" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 125ms:
-- R7-01..R7-03: mọi ĐƯỜNG ĐỌC bằng chứng đi qua một phạm vi duy nhất (view evidence_in_scope*): grant đang mở của trẻ VÀ thế hệ hiện hành.
-- Phiên bản đề và cơ hội học gắn grant lúc tạo: thu hồi rồi cấp lại sinh cơ hội mới, không dùng lại id cũ.
-- R8-06: khóa ngoại con thiếu chỉ mục khiến mỗi lần xóa một lần thử/quan sát quét toàn bảng con (đo được: gần bậc hai, 20 000 quan sát mất ~50 giây).
-- Chỉ mục này cũng là bắt buộc cho xóa dữ liệu (purge) lúc chạy thật.
CREATE INDEX IF NOT EXISTS lrn_obs_initial_att ON lrn_observations(family_id, child_id, initial_attempt_id);
CREATE INDEX IF NOT EXISTS lrn_obs_post_att ON lrn_observations(family_id, child_id, post_attempt_id);
CREATE INDEX IF NOT EXISTS lrn_disputes_obs ON lrn_disputes(family_id, child_id, observation_id);
CREATE INDEX IF NOT EXISTS lrn_sources_obs ON lrn_snapshot_sources(family_id, child_id, observation_id);
ALTER TABLE lrn_problem_versions ADD COLUMN grant_id TEXT;
ALTER TABLE lrn_opportunities ADD COLUMN grant_id TEXT;
-- R10-04: phiên học NGUỒN ghi trực tiếp trên từng lần thử (trước đây suy từ lrn_problem_versions.session_id, sai khi hai phiên dùng chung đề).
ALTER TABLE lrn_attempts ADD COLUMN session_id TEXT;
UPDATE lrn_attempts SET session_id = (SELECT pv.session_id FROM lrn_opportunities o JOIN lrn_problem_versions pv ON pv.id = o.pv_id WHERE o.id = lrn_attempts.opportunity_id)
  WHERE event_seq IS NOT NULL;
-- Dữ liệu lịch sử đã trùng (cùng cơ hội, phiên, sự kiện): giữ dòng đầu, các dòng sau bỏ nhãn phiên (không còn bị coi là cùng sự kiện) để chỉ mục duy nhất tạo được.
UPDATE lrn_attempts SET session_id = NULL WHERE session_id IS NOT NULL AND rowid NOT IN (
  SELECT MIN(rowid) FROM lrn_attempts WHERE session_id IS NOT NULL AND event_seq IS NOT NULL GROUP BY opportunity_id, session_id, event_seq);
CREATE UNIQUE INDEX lrn_attempts_event_once ON lrn_attempts(opportunity_id, session_id, event_seq) WHERE session_id IS NOT NULL AND event_seq IS NOT NULL;

-- Điền grant cho cơ hội: từ quan sát hiện hành (nếu có), nếu không thì từ lần thử đầu có grant. Không có bằng chứng grant thì giữ NULL (ngoài phạm vi).
-- R8-06: dựng bảng tạm có khóa chính một lần quét rồi UPDATE ... FROM (tra khóa chính), thay cho truy vấn con tương quan quét lại bảng cho từng dòng.
CREATE TEMP TABLE _og (oid TEXT PRIMARY KEY, gid TEXT NOT NULL) WITHOUT ROWID;
INSERT INTO _og (oid, gid) SELECT opportunity_id, grant_id FROM lrn_observations WHERE is_current = 1 AND grant_id IS NOT NULL
  ON CONFLICT(oid) DO NOTHING;
  let text = "";
  try { text = pv.status === "current" ? (JSON.parse(pv.content_json) as { text?: string }).text ?? "" : ""; } catch { /* rỗng */ }
  if (!item || skill === undefined || answer === undefined || answer === "" || norm(text) !== norm(item.question)) {
    return { verifiedBank: false, input: asSupport({ ...input, ...verifiedBase, source: src, itemKey: base.itemKey!, variantGroup: undefined, closes: input.closes } as ObservationInput) };
  }
  const regroup = item.level === 1 && item.op !== "×";
  const indicator = skill === 0 ? `PLAN.${OP_CODE[item.op]}` : `CALC.${OP_CODE[item.op]}${regroup ? "_REGROUP" : ""}`;
  const stepD = `D${item.level + 1}`;
  const step = skill === 0 ? "plan" : "calc";
  const correct = gradeAnswer(item, step, answer) === "correct";
  // R3-04: kết quả chấm gắn bất biến vào sự kiện attempt lúc tạo. Quan sát phải khớp đúng đáp án đó; sự kiện không có bản chấm thì không vào mẫu chuẩn.
  if (att.graded_hash === null || att.graded_step === null || att.graded_outcome === null) {
    return { verifiedBank: false, input: asSupport({ ...input, ...verifiedBase, source: src, itemKey: base.itemKey!, variantGroup: undefined, closes: input.closes } as ObservationInput) };
  }
  if (!isGradeStep(att.graded_step) || att.graded_step !== step || att.graded_hash !== answerHash(`${ss.id}#${att.seq}`, step, answer) || att.graded_outcome !== (correct ? "correct" : "incorrect")) {
    throw errors.conflict("attempt_answer_mismatch", "Đáp án không khớp lần thử đã ghi");
  }
  // R4-03: các lần thử đã chấm trước lần này (cùng phiên, đề, bước) mà hồ sơ chưa có. Ghi theo seq của máy chủ, không theo thứ tự client gửi.
  const missing = all<{ seq: number; graded_outcome: string }>(db, `SELECT e.seq, e.graded_outcome FROM study_events e
    WHERE e.session_id = ? AND e.type = 'attempt' AND e.problem_version = ? AND e.graded_step = ? AND e.graded_outcome IS NOT NULL AND e.seq < ? AND e.generation = ? AND e.profile_eligible = 1 AND e.grant_id = ?
      AND NOT EXISTS (SELECT 1 FROM evidence_in_scope_attempts a JOIN evidence_in_scope_opportunities o ON o.id = a.opportunity_id JOIN evidence_in_scope_problem_versions lpv ON lpv.id = o.pv_id
        WHERE a.family_id = ? AND a.child_id = ? AND a.session_id = ? AND a.event_seq = e.seq AND o.step_key = ? AND lpv.problem_version_id NOT LIKE '%${SUPPORT_PV_MARK}%')
    ORDER BY e.seq`, ss.id, version, step, att.seq, gen, grant.id, p.familyId, childId ?? "", ss.id, input.stepKey);
  const prior: ObservationInput[] = missing.map((m) => {
    const s0 = supportFromEvents(before.filter((e) => e.seq < m.seq));
    const ok = m.graded_outcome === "correct";
    return { ...input, clientActionId: `srv:${ss.id}:${m.seq}:${step}`, eventSeq: m.seq, outcome: ok ? "correct" : "incorrect", closes: ok, supportBefore: SUPPORT_LEVELS[Math.max(s0.level, 0)] as SupportLevel, supportEventSeq: s0.seq,
      source: "bank", itemKey: `bank-${item.id}`, variantGroup: undefined, indicator, trackId: `${indicator}.${stepD}`, stepD, problemExpiresAt: pv.expires_at, exclusionReason: undefined } as ObservationInput;
  });
  return {
    verifiedBank: true,
    grantId: grant.id,
    prior,
    input: { ...input, ...verifiedBase, source: "bank", itemKey: `bank-${item.id}`, variantGroup: undefined, indicator, trackId: `${indicator}.${stepD}`, stepD, outcome: correct ? "correct" : "incorrect", closes: correct, problemExpiresAt: pv.expires_at } as ObservationInput,
  };
}
    if (!localReady) return;
    client.saveState(state).catch(() => setStorageError("Mình chưa lưu được thay đổi. Đóng tab thì phần mới làm có thể mất."));
  }, [state, localReady, client]);

  // Hai vai trò thấy tiến độ mới: tải lại khi quay lại tab và mỗi 30 giây khi đang mở.
  const refreshTasks = useCallback(async () => {
    if (demo) return;
    try {
      // R3-01: khi quay lại tab / định kỳ, xác minh cookie hiện tại còn là danh tính của tab này trước khi tải hay hiển thị gì.
      const a = live.current.auth;
      if (a.status === "parent" || a.status === "child") {
        const tok = acct.current.token;
        const me = await api.me();
        if (!acct.current.isCurrent(tok)) return;
        if (!sameIdentity(a, me, famId.current)) { await resyncRef.current(); return; }
      }
      await fetchWindow(live.current.auth, live.current.activeChildId);
    } catch (e) { if (!kick(e)) { /* lần sau thử lại */ } }
  }, [api, demo, fetchWindow, kick]);
  useEffect(() => {
    if (demo || (auth.status !== "parent" && auth.status !== "child")) return;
    const tick = () => { if (document.visibilityState === "visible") void refreshTasks(); };
    const t = setInterval(tick, 30000);
    document.addEventListener("visibilitychange", tick);
    window.addEventListener("focus", tick);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", tick); window.removeEventListener("focus", tick); };
  }, [demo, auth.status, refreshTasks]);

  const track = useCallback(async <T,>(fn: () => Promise<T>): Promise<T> => {
    setPending((n) => n + 1);
// Vòng 10 (máy chủ + logic tab): R10-01..R10-04. Dữ liệu giả.
import test from "node:test";
import assert from "node:assert/strict";
import { getDb, mkReq, fullSetup, requirePrincipal } from "./helpers-a.ts";

const { get, all, run, openDb, migrate, loadMigrations } = await import("../server/db/index.ts");
const { setClock } = await import("../server/clock.ts");
const media = await import("../server/media/service.ts");
const { buildProfile } = await import("../server/learning/profile.ts");
const { bank } = await import("../lib/math.ts");
const eventsRoute = await import("../app/api/learning/events/route.ts");
const { adoptCookie, refreshDecision } = await import("../lib/tab-identity.ts");
const db = getDb();
const item = bank.find((b) => b.id === "1")!;

let tick = Date.now();
const advance = (ms = 5000) => { tick += ms; };
setClock(() => tick);

async function lessonSetup() {
  advance();
  const s = await fullSetup();
  const p = s.principal();
  const prob = media.confirmTextProblem(db, p, { text: item.question, quantities: [{ role: "a", value: 13, unit: "" }, { role: "b", value: 4, unit: "" }], bankItemId: item.id });
  const ss = media.startStudySession(db, p, prob.problem_key);
  let n = 0;
  const post = async (over: Record<string, unknown> = {}, o: { ss?: { id: string }; ver?: string } = {}) =>
    eventsRoute.POST(mkReq("POST", {
      clientActionId: `act_r10_${Math.random().toString(36).slice(2)}_${++n}`, sessionId: (o.ss ?? ss).id, problemVersionId: `${prob.problem_key}:${o.ver ?? "v1"}`, source: "bank", itemKey: `bank-${item.id}`,
      stepKey: "calc", indicator: "CALC.ADD", trackId: "CALC.ADD.D1", stepD: "D1", outcome: "correct", supportBefore: "none", ...over,
    }, s.child), undefined);
  const parent = async () => requirePrincipal(mkReq("GET", undefined, await s.parentCookie()), { role: "parent" });
  return { s, p, prob, ss, post, parent };
}
const att = (p: ReturnType<typeof requirePrincipal>, ss: { id: string }, answer: string, version = 1) => media.appendEvent(db, p, ss.id, { type: "attempt", problemVersion: version, detail: answer === "17" ? "ok" : "wrong", answer, stepKey: "calc" });
const cnt = (sql: string, ...a: (string | number)[]) => get<{ n: number }>(db, sql, ...a)!.n;
const ids = (d: ReturnType<typeof openDb>, sql: string) => all<{ id: string }>(d, sql).map((r) => r.id);
const edit = (L: Awaited<ReturnType<typeof lessonSetup>>, expected = 1) => media.confirmTextProblem(db, L.p, { text: item.question, quantities: [{ role: "a", value: 14, unit: "" }, { role: "b", value: 4, unit: "" }], problemKey: L.prob.problem_key, expectedVersion: expected, bankItemId: item.id });
const nOf = async (L: Awaited<ReturnType<typeof lessonSetup>>) => buildProfile(db, await L.parent(), L.s.childId, { persist: false }).tracks.find((x) => x.track_id === "CALC.ADD.D1")?.counts.n ?? 0;

// ---------------------------------------------------------------- R10-01
/** Như vòng 9: DB 870, cơ hội op1, at1 (G1 đã thu hồi, sai) và at2 (G2, đúng); quan sát G2 với kết quả/nguồn do `o` quyết định. */
function obsDb(o: { initial: string | null; post?: string | null; initialOutcome: string; postOutcome?: string }) {
  const old = openDb(":memory:");
29:  problemVersionId: string;
73:export function canonicalProblemVersionId(id: string): string {
87:    problemVersionId: canonicalProblemVersionId(idField(b.problemVersionId, "problemVersionId")),
160:    let pv = get<PvRow>(db, "SELECT id, source, item_key, variant_group, status, expires_at, grant_id FROM lrn_problem_versions WHERE family_id = ? AND child_id = ? AND problem_version_id = ?", familyId, childId, input.problemVersionId);
171:        id, familyId, childId, input.problemVersionId, input.sessionId, input.source, input.itemKey, input.variantGroup ?? input.itemKey, t, expires, grant.id);
341:export function excludeProblemVersion(db: Db, o: { familyId: string; childId: string; problemVersionId: string; reason: string; status?: "excluded" | "superseded" }): { excluded: number } {
346:    const base = canonicalProblemVersionId(o.problemVersionId);
5:import { MIGRATIONS, type MigrationFile } from "./migrations.generated.ts";
28:/** Kết nối dùng chung của tiến trình; tự migrate lần đầu. */
33:  migrate(db);
45:/** Migration đã gom tĩnh (migrations.generated.ts); kiểm trùng số. */
49:    if (out[i].version === out[i - 1].version) throw new Error(`Trùng số migration ${out[i].version}`);
54:/** Áp dụng migration chưa chạy theo thứ tự số. Migration đã áp dụng không được đổi nội dung. */
55:export function migrate(db: Db, migrations: MigrationFile[] = loadMigrations()): string[] {
56:  db.exec("CREATE TABLE IF NOT EXISTS schema_migrations (version INTEGER PRIMARY KEY, name TEXT NOT NULL, checksum TEXT NOT NULL, applied_at INTEGER NOT NULL)");
60:    const done = new Map(all<{ version: number; checksum: string }>(db, "SELECT version, checksum FROM schema_migrations").map((r) => [r.version, r.checksum]));
61:    for (const m of migrations) {
68:      run(db, "INSERT INTO schema_migrations (version, name, checksum, applied_at) VALUES (?, ?, ?, ?)", m.version, m.name, m.checksum, now());
v24.16.0

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command 'Get-Content web/lib/store.tsx -Encoding utf8 | Select-Object -Skip 355 -First 25; Get-Content web/server/learning/verify.ts -Encoding utf8 -Tail 18; Get-Content web/tests/helpers-a.ts -Encoding utf8 -First 25; Get-Content web/server/db/index.ts -Encoding utf8 | Select-Object -Skip 60 -First 8; git status --short | Select-Object -First 25; Get-Content web/server/learning/service.ts -Encoding utf8 | Select-Object -Skip 71 -First 6' in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 97ms:
  // Hai vai trò thấy tiến độ mới: tải lại khi quay lại tab và mỗi 30 giây khi đang mở.
  const refreshTasks = useCallback(async () => {
    if (demo) return;
    try {
      // R3-01: khi quay lại tab / định kỳ, xác minh cookie hiện tại còn là danh tính của tab này trước khi tải hay hiển thị gì.
      const a = live.current.auth;
      if (a.status === "parent" || a.status === "child") {
        const tok = acct.current.token;
        const me = await api.me();
        if (!acct.current.isCurrent(tok)) return;
        if (!sameIdentity(a, me, famId.current)) { await resyncRef.current(); return; }
      }
      await fetchWindow(live.current.auth, live.current.activeChildId);
    } catch (e) { if (!kick(e)) { /* lần sau thử lại */ } }
  }, [api, demo, fetchWindow, kick]);
  useEffect(() => {
    if (demo || (auth.status !== "parent" && auth.status !== "child")) return;
    const tick = () => { if (document.visibilityState === "visible") void refreshTasks(); };
    const t = setInterval(tick, 30000);
    document.addEventListener("visibilitychange", tick);
    window.addEventListener("focus", tick);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", tick); window.removeEventListener("focus", tick); };
  }, [demo, auth.status, refreshTasks]);

  const track = useCallback(async <T,>(fn: () => Promise<T>): Promise<T> => {
  const missing = all<{ seq: number; graded_outcome: string }>(db, `SELECT e.seq, e.graded_outcome FROM study_events e
    WHERE e.session_id = ? AND e.type = 'attempt' AND e.problem_version = ? AND e.graded_step = ? AND e.graded_outcome IS NOT NULL AND e.seq < ? AND e.generation = ? AND e.profile_eligible = 1 AND e.grant_id = ?
      AND NOT EXISTS (SELECT 1 FROM evidence_in_scope_attempts a JOIN evidence_in_scope_opportunities o ON o.id = a.opportunity_id JOIN evidence_in_scope_problem_versions lpv ON lpv.id = o.pv_id
        WHERE a.family_id = ? AND a.child_id = ? AND a.session_id = ? AND a.event_seq = e.seq AND o.step_key = ? AND lpv.problem_version_id NOT LIKE '%${SUPPORT_PV_MARK}%')
    ORDER BY e.seq`, ss.id, version, step, att.seq, gen, grant.id, p.familyId, childId ?? "", ss.id, input.stepKey);
  const prior: ObservationInput[] = missing.map((m) => {
    const s0 = supportFromEvents(before.filter((e) => e.seq < m.seq));
    const ok = m.graded_outcome === "correct";
    return { ...input, clientActionId: `srv:${ss.id}:${m.seq}:${step}`, eventSeq: m.seq, outcome: ok ? "correct" : "incorrect", closes: ok, supportBefore: SUPPORT_LEVELS[Math.max(s0.level, 0)] as SupportLevel, supportEventSeq: s0.seq,
      source: "bank", itemKey: `bank-${item.id}`, variantGroup: undefined, indicator, trackId: `${indicator}.${stepD}`, stepD, problemExpiresAt: pv.expires_at, exclusionReason: undefined } as ObservationInput;
  });
  return {
    verifiedBank: true,
    grantId: grant.id,
    prior,
    input: { ...input, ...verifiedBase, source: "bank", itemKey: `bank-${item.id}`, variantGroup: undefined, indicator, trackId: `${indicator}.${stepD}`, stepD, outcome: correct ? "correct" : "incorrect", closes: correct, problemExpiresAt: pv.expires_at } as ObservationInput,
  };
}
// Helper dùng chung cho media/context/consent test. Phải import trước mọi module server.
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

process.env.LAC_DB = ":memory:";
process.env.LAC_SESSION_SECRET = "test-secret-test-secret-test-secret-123";
process.env.LAC_MEDIA_DIR = mkdtempSync(join(tmpdir(), "lac-media-"));
delete process.env.LAC_ENV;

export const { getDb } = await import("../server/db/index.ts");
const reg = await import("../app/api/auth/register/route.ts");
const children = await import("../app/api/family/children/route.ts");
const consents = await import("../app/api/family/children/[childId]/consents/route.ts");
const session = await import("../app/api/family/children/[childId]/session/route.ts");
export const { requirePrincipal } = await import("../server/auth/principal.ts");

let n = 0;
export const mkReq = (method: string, body?: unknown, cookie?: string, raw?: Uint8Array, url = "http://x.test/api") =>
  new Request(url, {
    method,
    headers: { ...(body ? { "content-type": "application/json" } : raw ? { "content-type": "application/octet-stream" } : {}), ...(cookie ? { cookie } : {}) },
    body: raw ? (raw as unknown as BodyInit) : body ? JSON.stringify(body) : undefined,
  });
export const cookieOf = (r: Response) => (r.headers.get("set-cookie") ?? "").split(";")[0];
    for (const m of migrations) {
      const prev = done.get(m.version);
      if (prev !== undefined) {
        if (prev !== m.checksum) throw new Error(`Migration ${m.name} đã áp dụng nhưng nội dung bị đổi`);
        continue;
      }
      db.exec(m.sql);
      run(db, "INSERT INTO schema_migrations (version, name, checksum, applied_at) VALUES (?, ?, ?, ?)", m.version, m.name, m.checksum, now());
warning: unable to access 'C:\Users\Admin/.config/git/ignore': Permission denied
warning: unable to access 'C:\Users\Admin/.config/git/ignore': Permission denied
 M .gitignore
 M web/app/(child)/chuan-bi-cap/page.tsx
 M web/app/(child)/hoi-bai/flow.ts
 M web/app/(child)/hoi-bai/page.tsx
 M web/app/(child)/layout.tsx
 M web/app/(child)/page.tsx
 M web/app/(child)/tien-bo/page.tsx
 M web/app/(child)/viec-hom-nay/StepGuide.tsx
 M web/app/(child)/viec-hom-nay/[id]/page.tsx
 M web/app/(child)/viec-hom-nay/page.tsx
 M web/app/globals.css
 M web/app/layout.tsx
 M web/app/phu-huynh/_components/ConfirmButton.tsx
 M web/app/phu-huynh/dang-nhap/page.tsx
 M web/app/phu-huynh/giao-viec/page.tsx
 M web/app/phu-huynh/ho-so/page.tsx
 M web/app/phu-huynh/layout.tsx
 M web/app/phu-huynh/page.tsx
 M web/app/phu-huynh/parent.module.css
 M web/app/phu-huynh/tien-bo/page.tsx
 M web/app/phu-huynh/viec/[id]/page.tsx
 M web/components/ChildShell.tsx
 M web/components/ui.tsx
 M web/lib/math.ts
 M web/lib/store.tsx
/** R10-02: định danh phiên bản đề chuẩn là `<khóa>:v<số nguyên dương không có số 0 đứng trước>`; `:v01` được chuẩn hóa thành `:v1` tại máy chủ để khớp mọi đường vô hiệu hóa. */
export function canonicalProblemVersionId(id: string): string {
  const m = /^(.+):v0*(\d+)$/.exec(id);
  return m ? `${m[1]}:v${m[2]}` : id;
}


exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "Set-Location web; Get-Content tests/server-round10.test.ts -Encoding utf8 | Select-Object -Skip 98 -First 72; Get-Content server/learning/service.ts -Encoding utf8 | Select-Object -Skip 170 -First 34; rg -n '880|version: 89' server/db/migrations.generated.ts --max-columns 100; Get-Content ../docs/reports/danh-gia-codex-nguoi-a-vong10.md -Encoding utf8 | Select-Object -Skip 5576 -First 26" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 110ms:
test("R10-02: `:v01` được chuẩn hóa thành `:v1` và bị vô hiệu hóa khi sửa đề", async () => {
  const L = await lessonSetup();
  const a = att(L.p, L.ss, "17");
  assert.equal((await L.post({ eventSeq: a.seq, answer: "17" }, { ver: "v01" })).status, 201);
  assert.equal(await nOf(L), 1);
  assert.equal(cnt("SELECT COUNT(*) AS n FROM lrn_problem_versions WHERE problem_version_id LIKE '%:v01%'"), 0, "không lưu dạng có số 0 đứng trước");
  edit(L);
  assert.equal(await nOf(L), 0, "bằng chứng của đề cũ không còn trong mẫu chuẩn");
  assert.equal(cnt("SELECT COUNT(*) AS n FROM evidence_in_scope ob JOIN lrn_opportunities op ON op.id = ob.opportunity_id JOIN lrn_problem_versions pv ON pv.id = op.pv_id WHERE ob.child_id = ? AND ob.validity_status = 'valid' AND ob.is_current = 1", L.s.childId), 0);
});
test("R10-02: bằng chứng hỗ trợ (#support:) của phiên bản cũ cũng bị vô hiệu hóa khi sửa đề", async () => {
  const L = await lessonSetup();
  assert.equal((await L.post({ answer: "17" })).status, 201); // thiếu eventSeq -> dạng hỗ trợ
  assert.equal(cnt("SELECT COUNT(*) AS n FROM lrn_problem_versions WHERE problem_version_id LIKE '%#support:%' AND status = 'active'"), 1);
  edit(L);
  assert.equal(cnt("SELECT COUNT(*) AS n FROM lrn_problem_versions pv JOIN lrn_observations ob ON ob.child_id = pv.child_id WHERE pv.problem_version_id LIKE ? AND pv.status = 'active'", `${L.prob.problem_key}:v1#support:%`), 0, "hỗ trợ cũ không còn active");
  assert.equal(cnt("SELECT COUNT(*) AS n FROM lrn_problem_versions WHERE problem_version_id LIKE ? AND status = 'active'", `${L.prob.problem_key}:v1%`), 0);
  const valid = cnt("SELECT COUNT(*) AS n FROM lrn_observations ob JOIN lrn_opportunities op ON op.id = ob.opportunity_id JOIN lrn_problem_versions pv ON pv.id = op.pv_id WHERE pv.problem_version_id LIKE ? AND ob.is_current = 1 AND ob.validity_status = 'valid'", `${L.prob.problem_key}:v1%`);
  assert.equal(valid, 0, "không còn quan sát hợp lệ gắn đề cũ");
});
test("R10-02: bằng chứng đến MUỘN cho phiên bản đã bị thay bị 409, không tạo bản ghi hợp lệ", async () => {
  const L = await lessonSetup();
  const a = att(L.p, L.ss, "17");
  edit(L);
  const r = await L.post({ eventSeq: a.seq, answer: "17" });
  assert.equal(r.status, 409);
  assert.equal(cnt("SELECT COUNT(*) AS n FROM lrn_problem_versions WHERE problem_version_id LIKE ? AND status = 'active'", `${L.prob.problem_key}:v1%`), 0);
  const r2 = await L.post({ answer: "17" }); // nhánh hỗ trợ
  assert.equal(r2.status, 409);
});

// ---------------------------------------------------------------- R10-03
test("R10-03: refreshDecision dùng cùng quy tắc với adoptCookie: ba mẹ, cookie mới, mất cờ PIN => lock", () => {
  const cur = { role: "parent" as const, familyId: "f1", childId: "", epoch: 100 };
  const me = (expiresAt: number) => ({ role: "parent", familyId: "f1", expiresAt });
  assert.equal(refreshDecision(cur, me(200), "/phu-huynh", false, false), "lock");
  assert.equal(refreshDecision(cur, me(200), "/phu-huynh", false, true), "refresh", "cờ PIN của chính gia đình");
  assert.equal(refreshDecision(cur, me(200), "/phu-huynh", true, true), "refresh");
  assert.equal(refreshDecision(cur, me(100), "/phu-huynh", false, false), "refresh", "cùng cookie");
  assert.equal(refreshDecision(cur, { role: "parent", familyId: "f2", expiresAt: 200 }, "/phu-huynh", true, true), "lock", "gia đình khác");
  assert.equal(refreshDecision({ role: "child", familyId: "f1", childId: "c1", epoch: 1 }, { role: "child", familyId: "f1", childId: "c1", expiresAt: 5 }, "/viec-hom-nay", false, false), "refresh", "trẻ đăng nhập lại");
  assert.equal(adoptCookie(cur, me(200), "/phu-huynh", false, false), "lock");
});

// ---------------------------------------------------------------- R10-04
test("R10-04: hai phiên học cùng đề: gửi lại sự kiện đã chấm của phiên B bằng clientActionId mới => 409", async () => {
  const L = await lessonSetup();
  const ssB = media.startStudySession(db, L.p, L.prob.problem_key);
  const a1 = att(L.p, L.ss, "99");
  assert.equal((await L.post({ eventSeq: a1.seq, answer: "99" })).status, 201);
  const b1 = att(L.p, ssB, "17");
  assert.equal((await L.post({ eventSeq: b1.seq, answer: "17" }, { ss: ssB })).status, 201);
  const dup = await L.post({ eventSeq: b1.seq, answer: "17" }, { ss: ssB });
  assert.equal(dup.status, 409, "mỗi sự kiện chỉ được chấm một lần cho mỗi bước");
  const dupA = await L.post({ eventSeq: a1.seq, answer: "99" });
  assert.equal(dupA.status, 409);
  const n = cnt("SELECT COUNT(*) AS n FROM lrn_attempts a WHERE a.child_id = ? AND a.event_seq = ?", L.s.childId, b1.seq);
  assert.equal(n, 2, "mỗi phiên đúng một lần thử cho seq này");
});
test("R10-04: CSDL chặn trùng (cơ hội, phiên, event_seq) kể cả khi bỏ qua kiểm tra ứng dụng", async () => {
  const L = await lessonSetup();
  const a = att(L.p, L.ss, "17");
  assert.equal((await L.post({ eventSeq: a.seq, answer: "17" })).status, 201);
  const row = get<{ id: string; opportunity_id: string; family_id: string; child_id: string }>(db, "SELECT * FROM lrn_attempts WHERE child_id = ? AND event_seq = ?", L.s.childId, a.seq)!;
  assert.throws(() => run(db, "INSERT INTO lrn_attempts (id, family_id, child_id, opportunity_id, attempt_no, client_action_id, payload_hash, event_seq, session_id, outcome, support_before, scored_at, grant_id, generation) SELECT 'dupx', family_id, child_id, opportunity_id, 99, 'dup_cid', 'h', event_seq, session_id, outcome, support_before, scored_at, grant_id, generation FROM lrn_attempts WHERE id = ?", row.id), /UNIQUE/);
});

// ---------------------------------------------------------------- B13-1 (phần kiểm được trong máy chủ: summary/cache dẫn xuất sau xóa)
const c = await import("../server/consent/service.ts");
const tasksSvc = await import("../server/tasks/service.ts");
const summary = await import("../server/summary/service.ts");

        id, familyId, childId, input.problemVersionId, input.sessionId, input.source, input.itemKey, input.variantGroup ?? input.itemKey, t, expires, grant.id);
      pv = { id, source: input.source, item_key: input.itemKey, variant_group: input.variantGroup ?? input.itemKey, status: "active", expires_at: expires, grant_id: grant.id };
    }
    if (pv.status !== "active") throw errors.conflict("stale_problem_version", "Đề đã đổi hoặc bị loại");
    if (pv.expires_at <= t) throw errors.conflict("problem_expired", "Đề đã hết hạn");
    if (pv.source !== input.source || pv.item_key !== input.itemKey) throw errors.conflict("problem_mismatch", "Nguồn hoặc mã bài không khớp phiên bản đề đã ghi");

    let opp = get<OppRow>(db, "SELECT id, indicator, track_id, status FROM evidence_in_scope_opportunities WHERE family_id = ? AND child_id = ? AND pv_id = ? AND step_key = ?", familyId, childId, pv.id, input.stepKey);
    if (!opp) {
      const id = randomUUID();
      run(db, "INSERT INTO lrn_opportunities (id, family_id, child_id, pv_id, step_key, indicator, track_id, step_d, presented_at, grant_id) VALUES (?,?,?,?,?,?,?,?,?,?)",
        id, familyId, childId, pv.id, input.stepKey, input.indicator, input.trackId, input.stepD ?? null, t, grant.id);
      opp = { id, indicator: input.indicator, track_id: input.trackId, status: "open" };
    }
    // R5-05: lần thử đã được máy chủ chấm nhưng đến sau khi cơ hội đã đóng bởi lần đúng đứng trước (gửi bù) được ghi như lần ôn: không đổi quan sát đã có, không gây 409.
    if (opp.status === "closed" && !(opts.allowAfterClose && get(db, "SELECT 1 AS x FROM evidence_in_scope WHERE opportunity_id = ? AND is_current = 1 AND validity_status = 'valid'", opp.id))) throw errors.conflict("opportunity_closed", "Cơ hội này đã đóng");

    const prev = all<AttRow>(db, "SELECT id, attempt_no, outcome, support_before, client_action_id, payload_hash FROM evidence_in_scope_attempts WHERE family_id = ? AND child_id = ? AND opportunity_id = ? ORDER BY attempt_no", familyId, childId, opp.id);
    // Mức hỗ trợ không bao giờ giảm trong một cơ hội.
    const floor = prev.reduce((m, a) => Math.max(m, supportRank(a.support_before)), 0);
    const support = SUPPORT_LEVELS[Math.max(floor, supportRank(input.supportBefore))];
    const attemptId = randomUUID();
    try {
      run(db, "INSERT INTO lrn_attempts (id, family_id, child_id, opportunity_id, attempt_no, client_action_id, payload_hash, event_seq, support_event_seq, outcome, support_before, scored_at, grant_id, generation, session_id) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
        attemptId, familyId, childId, opp.id, prev.length + 1, input.clientActionId, hash, input.eventSeq ?? null, input.supportEventSeq ?? null, input.outcome, support, t, grant.id, grant.generation, input.sessionId);
    } catch (e) {
      if (e instanceof Error && /UNIQUE/i.test(e.message)) throw errors.conflict("duplicate_event", "Sự kiện bị trùng");
      throw e;
    }
    const attempts: AttRow[] = [...prev, { id: attemptId, attempt_no: prev.length + 1, outcome: input.outcome, support_before: support, client_action_id: input.clientActionId, payload_hash: hash }];
    // R6-05: cơ hội đã đóng (gửi bù/lần ôn) chỉ ghi lần thử như sự kiện ôn: initial_outcome/post_outcome của quan sát đã đóng bất biến.
    const reviewOnly = opp.status === "closed";
    const obsId = reviewOnly
      ? get<{ id: string }>(db, "SELECT id FROM evidence_in_scope WHERE family_id = ? AND child_id = ? AND opportunity_id = ? AND is_current = 1", familyId, childId, opp.id)?.id ?? null
107:    "version": 880,
108:    "name": "880_evidence_scope.sql",
| B01f — Kiểm kê web | ✅ Đạt | Kế thừa |
| B01i — Vòng gia đình | ✅ Đạt | Kế thừa |
| B01j — Checklist, trạng thái Lạc | 🟡 Một phần | Thiếu thiết bị thật, Reader |
| B03b — Kiến trúc, dữ liệu | ✅ Đạt | Có bổ sung ADR-006 |
| B03d — OpenAPI | 🟡 Một phần | Chưa xác nhận toàn bộ hợp đồng |
| B03g — Mock chung | ✅ Đạt | Kế thừa |
| B04a — Dự án, DB | 🟡 Một phần | R10-01, chưa kiểm migration trên ổ đĩa |
| B05a — Danh tính, phiên | 🟡 Một phần | R10-03 |
| B05b — Màn hình vào ứng dụng | 🟡 Một phần | Thiếu xác nhận E2E |
| B06a — Dịch vụ task | ✅ Đạt | Kế thừa |
| B07a — Vòng gia đình nối API | 🟡 Một phần | Đồng bộ nhiều tab |
| B08d — Kiểm quyền tại biên | ✅ Đạt | Kế thừa phạm vi kiểm quyền máy chủ |
| B09b — Checklist hỗ trợ | ✅ Đạt | Kế thừa |
| B10i — Kho ảnh, phiên bản đề | 🟡 Một phần | R10-02, vô hiệu hóa bằng chứng chưa đầy đủ |
| B10c — Nối hỏi bài | 🟡 Một phần | R10-02, R10-04, thiếu Reader |
| B11a — Tóm tắt sự kiện | ✅ Đạt | Kế thừa |
| B12a — Lọc ngữ cảnh | ✅ Đạt | Kế thừa |
| **B13a — Thu hồi, xóa lan truyền** | **❌ Chưa** | **Chưa đủ B13-1** |
| B17b — Bằng chứng từng bước | 🟡 Một phần | R10-01, R10-02, R10-04 |
| B17d — Hồ sơ từ lịch sử | 🟡 Một phần | R10-01, R10-02 |
| B17f — Hiển thị tiến bộ | 🟡 Một phần | Độ tin cậy của dữ liệu nguồn |
| B16c — Seed/reset demo | ✅ Đạt | Kế thừa |
| T05 — SB và X3 | ✅ Đạt | Kế thừa |
| T07 — Dấu chân | ✅ Đạt | Kế thừa |
| T11 — Kiểm nhánh thử nghiệm | 🟡 Một phần | Thiếu thiết bị thật |


exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "Set-Location web; Get-Content tests/server-round10.test.ts -First 22; Get-Content server/learning/service.ts -Encoding utf8 | Select-Object -Skip 173 -First 12; rg -n 'sameIdentity|refreshDecision' lib/store.tsx; rg -n 'focus|pin' e2e/round10.e2e.py; rg -n 'mkdir|writeFile' server/consent" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 exited 1 in 116ms:
// VÃ²ng 10 (mÃ¡y chá»§ + logic tab): R10-01..R10-04. Dá»¯ liá»‡u giáº£.
import test from "node:test";
import assert from "node:assert/strict";
import { getDb, mkReq, fullSetup, requirePrincipal } from "./helpers-a.ts";

const { get, all, run, openDb, migrate, loadMigrations } = await import("../server/db/index.ts");
const { setClock } = await import("../server/clock.ts");
const media = await import("../server/media/service.ts");
const { buildProfile } = await import("../server/learning/profile.ts");
const { bank } = await import("../lib/math.ts");
const eventsRoute = await import("../app/api/learning/events/route.ts");
const { adoptCookie, refreshDecision } = await import("../lib/tab-identity.ts");
const db = getDb();
const item = bank.find((b) => b.id === "1")!;

let tick = Date.now();
const advance = (ms = 5000) => { tick += ms; };
setClock(() => tick);

async function lessonSetup() {
  advance();
  const s = await fullSetup();
    if (pv.status !== "active") throw errors.conflict("stale_problem_version", "Đề đã đổi hoặc bị loại");
    if (pv.expires_at <= t) throw errors.conflict("problem_expired", "Đề đã hết hạn");
    if (pv.source !== input.source || pv.item_key !== input.itemKey) throw errors.conflict("problem_mismatch", "Nguồn hoặc mã bài không khớp phiên bản đề đã ghi");

    let opp = get<OppRow>(db, "SELECT id, indicator, track_id, status FROM evidence_in_scope_opportunities WHERE family_id = ? AND child_id = ? AND pv_id = ? AND step_key = ?", familyId, childId, pv.id, input.stepKey);
    if (!opp) {
      const id = randomUUID();
      run(db, "INSERT INTO lrn_opportunities (id, family_id, child_id, pv_id, step_key, indicator, track_id, step_d, presented_at, grant_id) VALUES (?,?,?,?,?,?,?,?,?,?)",
        id, familyId, childId, pv.id, input.stepKey, input.indicator, input.trackId, input.stepD ?? null, t, grant.id);
      opp = { id, indicator: input.indicator, track_id: input.trackId, status: "open" };
    }
    // R5-05: lần thử đã được máy chủ chấm nhưng đến sau khi cơ hội đã đóng bởi lần đúng đứng trước (gửi bù) được ghi như lần ôn: không đổi quan sát đã có, không gây 409.
6:import { adoptCookie, refreshDecision, clearPinVerified, clearTabIdentity, hasPinForFamily, hasPinVerified, markPinVerified, readTabIdentity, refreshPinEpoch, sameSubject, storageUsable, writeTabIdentity } from "./tab-identity.ts";
9:import { ApiError, createApi, endSession, friendly, isConflict, isSessionChanged, isSessionError, newKey, onlyChildTasks, sameIdentity, setExpectedIdentity, taskRange, toTask, type Api, type ApiChild, type ApiTask, type Purpose } from "./api.ts";
296:      if (sameIdentity(live.current.auth, me, famId.current)) return;
301:        && refreshDecision({ role: cur.status, familyId: cur.status === "child" ? cur.familyId : famId.current, childId: cur.status === "child" ? cur.childId : "", epoch: cur.expiresAt }, me, typeof window === "undefined" ? "" : window.location.pathname, hasPinVerified({ familyId: me.familyId, expiresAt: me.expiresAt }), hasPinForFamily(me.familyId)) === "refresh") {
366:        if (!sameIdentity(a, me, famId.current)) { await resyncRef.current(); return; }
3:sự kiện focus/visibility kích hoạt đồng bộ (resync) phải khóa như khi tải lại trang; còn cờ PIN của gia đình thì không khóa nhầm.
55:    st, _ = api(ctx, "POST", "/api/auth/register", {"login": login, "pin": "123456", "familyName": "Nhà R4"})
67:    api(ctx, "POST", "/api/auth/login", {"login": login, "pin": "123456"})
77:def pin_login(page, login):
82:def pin_gate(t):
88:PIN_KEY = "lac-tab-pin"
91:def pin_flag(page):
105:    pin_login(tab, login)
113:    """Giả lập quay lại tab: focus + visibilitychange (cùng sự kiện store.tsx lắng nghe), KHÔNG tải lại trang."""
114:    t.evaluate("window.dispatchEvent(new Event('focus')); document.dispatchEvent(new Event('visibilitychange'))")
132:            api(ctx, "POST", "/api/auth/login", {"login": login, "pin": "123456"})
134:            check("R10-03: còn cờ PIN của gia đình + cookie đổi + focus (không reload) => vẫn ở khu ba mẹ", parent_in(t1))
136:            # mất cờ PIN rồi cookie đổi; không reload, chỉ focus/visibility
139:            api(ctx, "POST", "/api/auth/login", {"login": login, "pin": "123456"})
140:            check("tab 1 còn danh tính ba mẹ, không có cờ PIN", t1.evaluate("sessionStorage.getItem('lac-tab-identity')") is not None and pin_flag(t1) is None)
142:            check("R10-03: mất cờ PIN + cookie đổi + focus (không reload) => khóa, không tự nhận phiên mới", pin_gate(t1) and not parent_in(t1), t1.inner_text("body")[:90].replace("\n", " "))
149:            api(ctx, "POST", "/api/auth/login", {"login": login, "pin": "123456"})
151:            check("R10-03: visibilitychange (đường định kỳ/hiển thị) cũng khóa khi mất cờ PIN", pin_gate(t1) and not parent_in(t1))

exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "Set-Location web; @'
import fs from 'node:fs';
import {syncBuiltinESMExports,registerHooks} from 'node:module';
fs.mkdtempSync=()=> 'X:/nonexistent-review';
syncBuiltinESMExports();
registerHooks({load(url,c,next){if("'!url.endsWith('"'/server-round10.test.ts'))return next(url,c);
return {format:'module-typescript',shortCircuit:true,source:fs.readFileSync(new URL(url),'utf8')+"'`
test("probe",async()=>{
const L=await lessonSetup(), a=att(L.p,L.ss,"17");
console.log("legacy", (await L.post({eventSeq:a.seq,answer:"17"})).status);
run(db,"UPDATE lrn_problem_versions SET problem_version_id = ? WHERE child_id = ?",L.prob.problem_key+":v01",L.s.childId);
edit(L); console.log("legacy n",await nOf(L));
const M=await lessonSetup(), b=att(M.p,M.ss,"17");
for(const ver of ["v99","v98","v1"]) console.log(ver,(await M.post({eventSeq:b.seq,answer:"17"},{ver})).status);
console.log("attempts",cnt("SELECT COUNT(*) AS n FROM lrn_attempts WHERE session_id = ?",M.ss.id));
});
`}}});
await import('"'./tests/server-round10.test.ts');
'@ | node --input-type=module" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 1051ms:
✔ R10-01: quan sát có initial_outcome nhưng KHÔNG có initial_attempt_id bị loại khỏi phạm vi (19.2111ms)
✔ R10-01: initial_outcome trái kết quả của lần thử nguồn (at2 đúng nhưng ghi sai) bị loại; khớp thì giữ (28.8353ms)
✔ R10-01: post_outcome khác 'unobserved' mà thiếu hoặc trái post_attempt_id cũng bị loại (27.581ms)
✔ R10-01: ghi mới qua API luôn nhất quán với lần thử nguồn (view giữ lại quan sát) (81.0405ms)
✔ R10-02: `:v01` được chuẩn hóa thành `:v1` và bị vô hiệu hóa khi sửa đề (103.7006ms)
✔ R10-02: bằng chứng hỗ trợ (#support:) của phiên bản cũ cũng bị vô hiệu hóa khi sửa đề (37.2054ms)
✔ R10-02: bằng chứng đến MUỘN cho phiên bản đã bị thay bị 409, không tạo bản ghi hợp lệ (35.4652ms)
✔ R10-03: refreshDecision dùng cùng quy tắc với adoptCookie: ba mẹ, cookie mới, mất cờ PIN => lock (0.3439ms)
✔ R10-04: hai phiên học cùng đề: gửi lại sự kiện đã chấm của phiên B bằng clientActionId mới => 409 (41.9523ms)
✔ R10-04: CSDL chặn trùng (cơ hội, phiên, event_seq) kể cả khi bỏ qua kiểm tra ứng dụng (37.8936ms)
✔ B13-1: xóa learning_profile xóa luôn ảnh chụp hồ sơ (cache dẫn xuất) và hồ sơ dựng lại không hồi sinh dữ liệu đã xóa (139.0209ms)
✔ B13-1: tóm tắt phụ huynh (dựng từ task_events, không lưu cache) rỗng sau khi xóa child_all (161.9169ms)
legacy 201
legacy n 1
v99 201
v98 201
v1 201
attempts 3
✔ probe (108.2121ms)
ℹ tests 13
ℹ suites 0
ℹ pass 13
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 826.913

codex
Cả 12 kiểm thử vòng 10 đều qua trên SQLite trong bộ nhớ. Mình đã tái hiện thêm hai trường hợp còn lỗi với dữ liệu giả và đang kiểm tra đường nâng cấp DB đã chạy migration 880.
exec
"C:\\Users\\Admin\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe" -Command "Get-Content web/lib/store.tsx -Encoding utf8 | Select-Object -Skip 298 -First 27; git ls-files web/server/db/migrations/880_evidence_scope.sql; rg -n \"migration|880\" docs/reports/danh-gia-codex-nguoi-a-vong10.md | Select-Object -Last 6; rg -n 'function sameIdentity' web/lib -A5; rg -n 'if \\("'!pv'"\\)|if \\("'!m '"' web/server/learning/verify.ts" in C:\Users\Admin\Downloads\3 chang linh ngu lam
 succeeded in 137ms:
      // R10-03: cùng quy tắc với lúc tải trang (adoptCookie): ba mẹ mà cookie đổi và tab này không còn cờ PIN của gia đình thì KHÓA, không tự nhận phiên mới.
      if ((cur.status === "parent" || cur.status === "child") && sameSubject({ role: cur.status, familyId: cur.status === "child" ? cur.familyId : famId.current, childId: cur.status === "child" ? cur.childId : "" }, me)
        && refreshDecision({ role: cur.status, familyId: cur.status === "child" ? cur.familyId : famId.current, childId: cur.status === "child" ? cur.childId : "", epoch: cur.expiresAt }, me, typeof window === "undefined" ? "" : window.location.pathname, hasPinVerified({ familyId: me.familyId, expiresAt: me.expiresAt }), hasPinForFamily(me.familyId)) === "refresh") {
        setAuth(cur.status === "parent" ? { status: "parent", expiresAt: me.expiresAt } : { ...cur, purposes: me.purposes as Purpose[], expiresAt: me.expiresAt });
        return;
      }
      // Chỉ trẻ → trẻ khác cùng gia đình (ba mẹ giao máy cho con khác) được nạp lại thẳng; mọi đổi vai trò/gia đình đều khóa.
      lock = !(live.current.auth.status === "child" && me.role === "child" && me.familyId === live.current.auth.familyId);
    } catch (e) {
      if (!acct.current.isCurrent(tok)) return;
      if (e instanceof ApiError && e.status === 401) { dropSession(null); return; }
      return; // lỗi mạng: lần kiểm kế tiếp thử lại; dữ liệu không được hiển thị thêm vì mọi lần gọi đều mang danh tính kỳ vọng
    }
    const was = live.current.auth.status;
    changeAccount();
    client.purge();
    setState(blank()); setKids([]); setActive(null); setChildName("con"); setTasksLoaded(false);
    if (lock && (was === "child" || was === "parent")) {
      // R4-01: người đang dùng tab này đã được xác thực với vai trò cũ. Không tự nhận danh tính mới (tab trẻ không được tự thành ba mẹ): khóa và đòi nhập lại PIN.
      setAuthNotice(null);
      clearPinVerified();
      setAuth({ status: "changed", was, storage: !storageUsable() });
      return;
    }
    clearTabIdentity(); // trẻ → trẻ khác cùng gia đình: được nạp thẳng, danh tính tab đổi theo
    setAuth({ status: "loading" });
    await loadAll();
5454:**Đã tái hiện trên SQLite 870 → 880.**
5458:- `web/server/db/migrations/880_evidence_scope.sql:75–81`
5466:| `initial_attempt_id` | `initial_outcome` | Kết quả nguồn | Sau migration |
5583:| B04a — Dự án, DB | 🟡 Một phần | R10-01, chưa kiểm migration trên ổ đĩa |
5656:| Nâng cấp DB 880 cũ cần giữ dữ liệu | 🔴 Chưa |
5666:6. Chạy toàn bộ test, typecheck, browser E2E nhiều tab và migration trên DB lưu ở ổ đĩa.
web/lib\api.ts:120:export function sameIdentity(a: ExpectedIdentity, me: ApiMe, familyId = ""): boolean {
web/lib\api.ts-121-  if (a.status === "child") return me.role === "child" && me.familyId === a.familyId && me.childId === a.childId && me.expiresAt === a.expiresAt;
web/lib\api.ts-122-  if (a.status === "parent") return me.role === "parent" && me.expiresAt === a.expiresAt && (!familyId || me.familyId === familyId);
web/lib\api.ts-123-  return false;
web/lib\api.ts-124-}
web/lib\api.ts-125-export const isSessionChanged = (e: unknown) => e instanceof ApiError && e.status === 409 && e.code === "session_changed";
69:  if (!m || m[1] !== ss.problem_key) return unverified();
72:  if (!pv) return unverified();

codex
## Đánh giá vòng 11 — Người A

| Tổng hợp 25 phiếu | Đạt | Một phần | Chưa |
|---|---:|---:|---:|
| Vòng 10 | 12 | 12 | 1 |
| **Tổng vòng 11** | **13** | **11** | **1** |

B05a nâng lên đạt theo phạm vi kiểm tra mã và logic phiên. Các phiếu ngoài phạm vi kế thừa vòng trước.

### Kiểm tra bản sửa vòng 10

| Lỗi | Kết quả |
|---|---|
| R10-01 | ✅ Đã sửa |
| R10-02 | 🟡 Một phần, còn dữ liệu lịch sử |
| R10-03 | ✅ Đã sửa logic, chưa chạy lại E2E |
| R10-04 | 🟡 Một phần, còn đường ghi trùng |

### Phát hiện mới

- **P1 — R11-01.** `learning/service.ts:348` bỏ sót dữ liệu lịch sử `:v01` khi sửa đề. Đã tái hiện, hồ sơ vẫn còn `n=1`.
- **P2 — R11-02.** `learning/verify.ts:69–72` cho phép ghi cùng sự kiện với phiên bản không tồn tại. Đã tái hiện `v99`, `v98`, `v1` đều trả 201, tạo ba lần thử. Chưa chứng minh làm tăng mẫu chuẩn.
- **P2 — R11-03.** `880_evidence_scope.sql:13–18` suy phiên nguồn từ phiên bản đề và đặt `NULL` cho bản ghi trùng. Dữ liệu lịch sử nhiều phiên có thể mất khả năng truy vết. Phát hiện qua đọc mã.

### B13a — ❌ Chưa đạt B13-1

Đã bổ sung bằng chứng xóa snapshot và tóm tắt. Vẫn thiếu xác nhận xóa phía provider, kiểm tra cache HTTP, backup/restore và migration DB trên ổ đĩa.

### Sẵn sàng demo

🟢 **Đủ demo kỹ thuật có kiểm soát trên DB mới, dữ liệu giả.**  
🔴 Chưa đủ nghiệm thu toàn bộ hoặc thí điểm nhiều gia đình.

**Kiểm chứng:** 12/12 test vòng 10 qua và hai tình huống bổ sung tái hiện lỗi trên SQLite trong bộ nhớ. Đã mô phỏng việc tạo thư mục tạm để giữ chế độ chỉ đọc. Chưa chạy trình duyệt, toàn bộ test suite hoặc DB trên ổ đĩa. Không sửa file.
tokens used
31,937
## Đánh giá vòng 11 — Người A

| Tổng hợp 25 phiếu | Đạt | Một phần | Chưa |
|---|---:|---:|---:|
| Vòng 10 | 12 | 12 | 1 |
| **Tổng vòng 11** | **13** | **11** | **1** |

B05a nâng lên đạt theo phạm vi kiểm tra mã và logic phiên. Các phiếu ngoài phạm vi kế thừa vòng trước.

### Kiểm tra bản sửa vòng 10

| Lỗi | Kết quả |
|---|---|
| R10-01 | ✅ Đã sửa |
| R10-02 | 🟡 Một phần, còn dữ liệu lịch sử |
| R10-03 | ✅ Đã sửa logic, chưa chạy lại E2E |
| R10-04 | 🟡 Một phần, còn đường ghi trùng |

### Phát hiện mới

- **P1 — R11-01.** `learning/service.ts:348` bỏ sót dữ liệu lịch sử `:v01` khi sửa đề. Đã tái hiện, hồ sơ vẫn còn `n=1`.
- **P2 — R11-02.** `learning/verify.ts:69–72` cho phép ghi cùng sự kiện với phiên bản không tồn tại. Đã tái hiện `v99`, `v98`, `v1` đều trả 201, tạo ba lần thử. Chưa chứng minh làm tăng mẫu chuẩn.
- **P2 — R11-03.** `880_evidence_scope.sql:13–18` suy phiên nguồn từ phiên bản đề và đặt `NULL` cho bản ghi trùng. Dữ liệu lịch sử nhiều phiên có thể mất khả năng truy vết. Phát hiện qua đọc mã.

### B13a — ❌ Chưa đạt B13-1

Đã bổ sung bằng chứng xóa snapshot và tóm tắt. Vẫn thiếu xác nhận xóa phía provider, kiểm tra cache HTTP, backup/restore và migration DB trên ổ đĩa.

### Sẵn sàng demo

🟢 **Đủ demo kỹ thuật có kiểm soát trên DB mới, dữ liệu giả.**  
🔴 Chưa đủ nghiệm thu toàn bộ hoặc thí điểm nhiều gia đình.

**Kiểm chứng:** 12/12 test vòng 10 qua và hai tình huống bổ sung tái hiện lỗi trên SQLite trong bộ nhớ. Đã mô phỏng việc tạo thư mục tạm để giữ chế độ chỉ đọc. Chưa chạy trình duyệt, toàn bộ test suite hoặc DB trên ổ đĩa. Không sửa file.
