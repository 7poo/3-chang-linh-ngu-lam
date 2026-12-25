# 04 — Pipeline agent "phòng giáo viên"

## Nguyên tắc

- Mỗi agent **một nhiệm vụ hẹp**, nhận JSON vào, trả JSON ra theo schema ở 03.
- **Tính cách chỉ ảnh hưởng cách nói** (giọng văn lời thoại), không ảnh hưởng tính đúng.
- **Code quyết định luồng**, không để LLM tự quyết khi nào dừng hay gọi agent nào. Orchestrator là code TypeScript có trạng thái; LLM chỉ được dùng trong từng bước.
- Mọi bước được ghi log (input hash, model, prompt version, token, chi phí, thời gian).

## Các agent

| Role (`AgentRole`) | Tên hiển thị | Tính cách / giọng | Nhiệm vụ | Đầu vào | Đầu ra |
|---|---|---|---|---|---|
| `curriculum` | Cô Chương trình | Chặt chẽ, ngắn gọn | Xác định mục tiêu, kiến thức trọng tâm, kiến thức nền, thứ tự phần theo SGK, giới hạn phạm vi | `CurriculumRef` thô + ghi chú giáo viên | `CurriculumRef` đầy đủ + dàn ý (`Outline`) |
| `lecturer` | Cô Giảng (giọng chính) | Ấm áp, kể chuyện, kiên nhẫn, khen cụ thể | Viết lời thoại từng slide, chèn marker cue | `Outline` + persona | `Slide[].lines` |
| `slide_designer` | Thầy Slide | Trực quan, gọn | Chọn template, viết `content` (tiêu đề, bullet, phần tử hình, elementId) khớp marker | `Outline` + lines | `Slide[].template/content` |
| `director` | Đạo diễn | Tiết kiệm | Chọn **0–2** chỗ cần đoạn động, viết `ClipRequest` (có `purpose`) | Slides hoàn chỉnh | `ClipRequest[]` |
| `quiz` | Cô Luyện tập | Vui, động viên | Câu hỏi nhanh + đáp án; số liệu được code kiểm | Outline | slide `quick_quiz` |
| `qa_author` | Cô Giải đáp | Kiên nhẫn | Đoán câu bé hay hỏi theo từng slide, viết câu trả lời 2–4 mức (làm nút gợi ý, ví dụ cho LLM, dự phòng) | Slides | `QaItem[]` |
| `reviewer_age` | Hội đồng — Lứa tuổi & an toàn | Khắt khe | Chấm rubric phần lứa tuổi/an toàn | Lesson draft | `RubricScore[]` + feedback |
| `reviewer_pedagogy` | Hội đồng — Sư phạm & SGK | Phản biện | Chấm độ bám SGK, dễ hiểu, ví dụ gây nhầm | Lesson draft + CurriculumRef | `RubricScore[]` + feedback |

Persona cô giáo (`teacherPersonaId`) gồm: tên, xưng hô ("cô" – "con"), giọng TTS, sprite, 3–5 câu mẫu phong cách. Lưu trong `assets/teacher/personas.json`.

## Thứ tự chạy (Orchestrator)

```
1. curriculum        → Outline
2. lecturer          → lines              (chạy trước 3 vì slide_designer cần marker cue)
3. slide_designer    → content            (phải chứa mọi elementId mà marker tham chiếu)
4. quiz              → slide quick_quiz   (có thể chạy song song với 2–3)
5. director          → ClipRequest[0..2]
6. qa_author         → QaItem[]
7. REVIEW LOOP (05)  → pass | revise | escalate
8. → awaiting_teacher
```

## Review loop

```ts
for (round = 1; round <= config.review.maxRounds /* mặc định 2, tối đa 3 */; round++) {
  const hard = runHardChecks(lesson);          // không LLM
  if (hard.blocking.length) { lesson = await routeFixes(hard.feedback); continue; }
  const scores = await Promise.all([reviewer_age(lesson), reviewer_pedagogy(lesson)]);
  const verdict = decide(scores);               // ngưỡng ở 05
  saveReport(round, hard, scores, verdict);
  if (verdict === "pass") break;
  lesson = await routeFixes(collectFeedback(scores)); // gửi feedback tới đúng agent phụ trách target
}
if (verdict !== "pass") lesson.status = "awaiting_teacher" với cờ escalated = true;
```

- `routeFixes` chỉ gửi **phần bị góp ý** (slide/line/qa liên quan) tới agent phụ trách, kèm feedback; agent trả lại **chỉ phần đã sửa**; code ghép lại. Không viết lại cả bài.
- Phát hiện **dao động** (cùng target bị sửa qua lại 2 vòng) → dừng sớm, escalate.

## Yêu cầu prompt

- Prompt lưu trong `packages/agents/prompts/<role>.md`, có `promptVersion` ở đầu file.
- Mỗi prompt gồm: vai trò + persona, ràng buộc cứng (dán từ 01), schema đầu ra, 1–2 ví dụ ngắn, danh sách điều cấm.
- Điều cấm chung: chép nguyên văn SGK; nội dung vượt lớp; số liệu không kiểm được; hù dọa, so sánh trẻ, gây áp lực; hứa hẹn hay nhắc đến thứ ngoài bài; chữ/số trong `ClipRequest.prompt`.
- Dùng structured output/tool-calling của nhà cung cấp với JSON Schema xuất từ Zod.

## Ngân sách mỗi bài (config, ép bằng code)

| Mục | Mặc định |
|---|---|
| Lượt gọi LLM tối đa | 30 |
| Token tối đa | 400k (input + output) |
| Chi phí LLM tối đa | $3 |
| Chi phí đoạn động tối đa | $5 |

Vượt ngân sách → dừng, lưu bản nháp hiện có, escalate cho giáo viên.

## Sửa theo yêu cầu giáo viên

Giáo viên chọn một hoặc nhiều target + ghi chú → Orchestrator gọi đúng agent phụ trách với ghi chú đó → chạy lại **chỉ kiểm tra cứng + reviewer liên quan** cho phần sửa (1 vòng) → trở về `awaiting_teacher`.
