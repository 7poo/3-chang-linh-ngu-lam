# 03 — Định dạng dữ liệu

Viết bằng Zod trong `packages/schema`. Dưới đây là mô tả dạng TypeScript; Zod phải có thêm ràng buộc ghi ở comment. Mọi đầu ra LLM được parse bằng các schema này; parse lỗi → retry sửa định dạng **1 lần**, lỗi tiếp → báo lỗi job.

## Curriculum reference

```ts
type CurriculumRef = {
  bookId: "kntt";            // bộ sách
  subject: "math";
  grade: number;             // 3
  volume: number;            // 1
  lessonNo: number;          // 24
  startPage: number;         // lấy từ toan3-kntt-t1-signals.json
  bookTopic: number;         // chủ đề trong sách
  focus: string;             // trọng tâm (từ templates.csv, cột trọng tâm)
  knowledge: string[];       // kiến thức cần ôn
  skills: string[];          // kỹ năng muốn kiểm
  prerequisites: string[];   // kiến thức nền
  sgkSections: SgkSection[]; // thứ tự phần trong bài: kham_pha | hoat_dong | luyen_tap | van_dung
};
type SgkSection = { kind: "kham_pha" | "hoat_dong" | "luyen_tap" | "van_dung"; summary: string };
```

`sgkSections` do agent Chương trình soạn và **giáo viên xác nhận** (không chép nguyên văn sách).

## Lesson

```ts
type Lesson = {
  id: string;
  version: number;
  status: LessonStatus;              // xem 02
  ref: CurriculumRef;
  title: string;                     // "Ôn tập: Gấp một số lên nhiều lần"
  teacherPersonaId: string;          // nhân vật cô giáo (giọng + sprite)
  intro: { sampleClipId: string };   // đoạn mở đầu mẫu
  outro: { sampleClipId: string };   // đoạn kết bài mẫu
  slides: Slide[];                   // 3..8 slide nội dung (không tính intro/outro)
  qaBank: QaItem[];                  // xem dưới
  targetDurationSec: number;         // 180..300
  provenance: Provenance;            // agent/model/prompt version tạo ra
};
```

## Slide

```ts
type Slide = {
  id: string;                        // "s1", "s2"... ổn định khi sửa
  template: SlideTemplate;
  sgkSection: SgkSection["kind"] | "intro" | "summary";
  content: SlideContent;             // phụ thuộc template, xem 06
  lines: Line[];                     // lời thoại theo thứ tự, 1..8 câu
  clip?: ClipRequest;                // đoạn động chèn SAU slide này (tối đa 2 trong cả Lesson)
  teacherPose?: "explain" | "point" | "think" | "cheer";
};

type SlideTemplate =
  | "title"          // tên bài + "SGK trang P"
  | "concept"        // khái niệm + hình minh họa
  | "worked_example" // ví dụ làm từng bước
  | "compare"        // so sánh hai trường hợp (vd: gấp 4 lần vs thêm 4)
  | "quick_quiz"     // câu hỏi nhanh, có khoảng dừng chờ
  | "summary";       // tóm tắt 2–4 ý
```

## Line và Cue (đồng bộ lời–hình)

```ts
type Line = {
  id: string;                        // "s2.l3"
  text: string;                      // văn bản đọc, có thể chứa marker {cue:<cueId>}
  // ràng buộc: sau khi bỏ marker ≤ 25 từ; không chứa ký hiệu TTS đọc sai (xem 07)
  spokenOverrides?: Record<string, string>; // "3 x 4" -> "ba nhân bốn"
  pauseAfterMs?: number;             // mặc định 250
};

// Cue: phần tử trên slide xuất hiện khi lời thoại đọc tới marker
type CueTarget = { cueId: string; elementId: string; action: "show" | "highlight" | "point" | "hide" };
```

Ví dụ:

```json
{
  "id": "s3.l1",
  "text": "Có 4 quả táo {cue:apples}, gấp lên 3 lần {cue:x3} thì được bao nhiêu quả?"
}
```

Mỗi `{cue:X}` phải tham chiếu một `elementId` có trong `content` của slide (kiểm tra cứng).

## Clip (đoạn động)

```ts
type ClipRequest = {
  id: string;
  purpose: string;                   // vì sao slide không đủ (bắt buộc)
  sourceImage: { fromSlideId: string; elementId?: string }; // ảnh đầu vào image-to-video
  prompt: string;                    // mô tả chuyển động, KHÔNG có chữ/số trong hình
  durationSec: 5 | 6 | 7 | 8;
  narrationLineIds: string[];        // câu thoại phát trong lúc clip chạy
};

type ClipAsset = {
  requestId: string;
  status: "pending" | "ok" | "failed" | "fallback";
  attempts: number;                  // ≤ 3
  costUsd: number;
  file?: string;
  fallback?: "ken_burns" | "parallax" | "lottie";
};

type SampleClip = { id: string; kind: "intro" | "outro" | "transition"; file: string; durationSec: number; tags: string[] };
```

## QA bank

```ts
type QaItem = {
  id: string;
  slideIds: string[];                // slide áp dụng (thường 1, có thể slide lân cận)
  questionVariants: string[];        // 3–8 cách hỏi của trẻ, tiếng Việt tự nhiên, có cả không dấu
  isSuggested: boolean;              // hiện thành nút gợi ý
  answers: QaAnswer[];               // theo mức gợi ý tăng dần, 2–4 mức
  // (đã bỏ mẫu có chỗ trống: câu trả lời trực tiếp do LLM soạn, xem 08)
  status: "draft" | "approved" | "rejected";
};

type QaAnswer = {
  level: 1 | 2 | 3 | 4;              // 1 định hướng → 2 gợi ý cụ thể → 3 ví dụ tương tự → 4 lời giải ngắn
  lines: Line[];                     // đọc bằng giọng cô giáo, ≤ 4 câu
  replaySlideId?: string;            // tùy chọn: tua lại slide này sau khi trả lời
};
```

QaItem vẫn được soạn lúc tạo bài và giáo viên duyệt; ở thời gian thực nó dùng làm **nút gợi ý**, **ví dụ trong ngữ cảnh LLM** và **dự phòng** khi LLM lỗi/bị chặn. Trường `template` (mẫu có chỗ trống) không còn bắt buộc.

## Lịch sử hỏi–đáp (QaTurn)

Định nghĩa đầy đủ ở [08](08-live-qa.md#lưu-gì). Lưu trong bảng `qa_turns`, đánh chỉ mục theo `studentId`, `lessonId`, `slideId`, `createdAt`, `safety.urgent`, `teacherReview.status`.

## Review

```ts
type ReviewReport = {
  round: number;
  hardChecks: HardCheckResult[];     // xem 05
  rubric: RubricScore[];             // xem 05
  verdict: "pass" | "revise" | "escalate";
  feedback: { target: string /* slideId | lineId | qaId */; agent: AgentRole; issue: string; suggestion: string }[];
};
```

## Timeline (đầu ra của packages/timeline, đầu vào của Remotion)

```ts
type Timeline = {
  fps: 30;
  totalFrames: number;
  segments: TimelineSegment[];
  audio: { lineId: string; file: string; startFrame: number; durationFrames: number }[];
  music: { file: string; startFrame: number; endFrame: number; duckDb: number }[];
  sfx: { file: string; frame: number }[];
};
type TimelineSegment =
  | { kind: "sample"; clipId: string; startFrame: number; durationFrames: number }
  | { kind: "slide"; slideId: string; startFrame: number; durationFrames: number;
      cues: { elementId: string; action: CueTarget["action"]; frame: number }[];
      mouth: { frame: number; open: number /* 0..1 */ }[] }
  | { kind: "clip"; clipRequestId: string; startFrame: number; durationFrames: number; holdLastFrames: number };
```

## Provenance

```ts
type Provenance = { agent: AgentRole; model: string; promptVersion: string; createdAt: string; inputHash: string }[];
```

Lưu provenance cho mọi đoạn nội dung để biết câu nào do agent nào, model nào, prompt phiên bản nào sinh ra.
