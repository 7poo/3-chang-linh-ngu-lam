# 06 — Dựng video (Remotion)

## Khung hình studio

- 1920×1080, 30 fps.
- **Slide** chiếm vùng trái ~70% (khoảng 1344×1080, có lề).
- **Cô giáo 2D** ở góc phải dưới (~520×760), nền studio nhẹ (lớp học/bảng).
- Thanh tiêu đề nhỏ phía trên: "Toán 3 · Bài 24 · SGK trang 70".
- Phụ đề lời thoại (tùy chọn bật) ở dưới vùng slide.

## Composition

```
<LessonVideo timeline={Timeline} lesson={Lesson}>
  <Sequence kind=sample>  → <OffthreadVideo src=intro.mp4 />
  <Sequence kind=slide>   → <Studio><SlideRenderer template=.../><Teacher2D pose mouth/></Studio>
  <Sequence kind=clip>    → <ClipPlayer src hold=holdLastFrames /> + <Teacher2D small corner/>
  <Sequence kind=sample>  → outro.mp4
  <Audio> cho từng Line, nhạc nền (duck), sfx
</LessonVideo>
```

Mọi thời điểm lấy từ `Timeline` (07). Component **không tự tính thời gian**.

## Mẫu slide (`packages/video/templates/`)

Mỗi template là một React component nhận `content` đã validate. Phần tử có `elementId` và `appearsOnCue?: boolean`; khi tới frame cue → hiệu ứng (fade/scale-in 8 frame, highlight nhấp nháy viền, tay chỉ của cô hướng về phần tử).

| Template | `content` |
|---|---|
| `title` | `{ heading, subheading: "SGK trang 70", illustration? }` |
| `concept` | `{ heading, statement, visual: Visual, bullets?: Bullet[] }` |
| `worked_example` | `{ problem, steps: {elementId, text, math?}[], answer }` |
| `compare` | `{ left: Panel, right: Panel, takeaway }` |
| `quick_quiz` | `{ question, options?: string[], answer, waitSec: 3..5 }` — dừng hình có đồng hồ đếm, sau đó hiện đáp án |
| `summary` | `{ points: {elementId, text}[] (2–4) }` |

`Visual` là **mô tả có cấu trúc do code vẽ**, không phải ảnh AI, để số luôn đúng:

```ts
type Visual =
  | { kind: "objects_grid"; elementId: string; emoji_or_icon: string; rows: number; cols: number } // 3 hàng × 4 táo
  | { kind: "number_line"; elementId: string; from: number; to: number; marks: number[] }
  | { kind: "bar_model"; elementId: string; bars: { label: string; units: number }[] }
  | { kind: "shape"; elementId: string; shape: "circle" | "square" | "rectangle" | "triangle"; labels?: string[] }
  | { kind: "image"; elementId: string; assetId: string };  // ảnh minh họa từ thư viện (không chứa số)
```

Thiết kế: một bảng màu, 2 font (tiêu đề + nội dung, hỗ trợ đầy đủ dấu tiếng Việt), cỡ chữ tối thiểu 48px cho nội dung, tương phản đạt WCAG AA. Định nghĩa trong `packages/video/theme.ts`.

## Cô giáo 2D (phương án A)

- Sprite nhiều lớp (PNG/SVG): thân, đầu, mắt (chớp ngẫu nhiên 3–5s), **4–6 khung miệng** (đóng, hé, mở, tròn, rộng), tay theo pose (`explain`, `point`, `think`, `cheer`).
- Khẩu hình: `Timeline.segments[].mouth` sinh từ biên độ âm thanh (RMS mỗi frame, chuẩn hóa 0..1) → map sang khung miệng. Nếu có phoneme/viseme từ alignment thì dùng thay RMS.
- Pose `point`: tay hướng về phần tử đang cue.
- Chuyển động nghỉ: lắc nhẹ, thở (sin, biên độ nhỏ) để không bị "đứng hình".
- Asset cần chuẩn bị (thủ công hoặc vẽ bằng AI rồi tách lớp, **không bắt chước nhân vật có bản quyền**): `assets/teacher/<personaId>/`.

Phương án B (lip-sync người ảo) chỉ làm sau M5 nếu được yêu cầu; giữ interface `TeacherRenderer` để thay thế.

## Đoạn động

### Mở đầu và kết bài: dùng mẫu

- Thư viện `assets/samples/` có sẵn intro (ví dụ: bạn nhỏ tưới cây, cây lớn gấp đôi, gấp ba) và outro (pháo hoa, nhân vật vẫy tay chúc mừng). Mô tả trong `assets/samples/index.json` (`SampleClip`).
- Tên bài được Remotion đặt chồng lên intro; câu chào/câu chúc do cô giáo đọc (TTS) phát chồng lên.

### Đoạn tạo mới giữa bài (0–2 đoạn)

1. Lấy ảnh nguồn: render frame tĩnh của slide/phần tử chỉ định (Remotion `renderStill`) **không có chữ/số** (template hỗ trợ cờ `textless`).
2. Gọi `ClipGenerator.generate({image, prompt, durationSec, audio: false})`.
3. Kiểm tự động: đúng độ dài; khung đầu giống ảnh nguồn (SSIM ≥ ngưỡng); không phát hiện chữ (chạy OCR nhẹ, ví dụ Tesseract `vie+eng`, có chữ → loại).
4. Lỗi hoặc không đạt → thử lại (tổng ≤ 3 lần, trong trần chi phí `ClipBudget`). Vẫn lỗi → **dự phòng**: ảnh nguồn + chuyển động Ken Burns/parallax/Lottie (miễn phí).
5. Chữ/số/phép tính cần hiện trong lúc clip chạy → Remotion đặt chồng lên clip.
6. Clip đã duyệt được lưu vào thư viện với tags để dùng lại.

```ts
interface ClipGenerator {
  name: string;
  estimateCostUsd(durationSec: number): number;
  generate(req: { image: Buffer; prompt: string; durationSec: number; audio: false }): Promise<{ file: string; costUsd: number }>;
}
class ClipBudget { /* maxClips=2, maxSecondsPerClip=8, maxAttempts=3, maxUsdPerLesson=5; throw khi vượt */ }
```

Giá tham khảo (12/2026, cần kiểm lại trang giá chính thức trước khi dùng): Veo 3.1 Lite ~$0.03–0.05/s, Veo 3.1 Fast ~$0.08–0.12/s, Kling ~$0.04+/s. Hai đoạn 8s × 3 lần thử ≈ $2.4–5.8.

## Âm thanh

- **Lời thoại:** chỉ từ `TtsEngine` (07).
- **Nhạc nền và hiệu ứng:** chỉ từ thư viện âm thanh tiếng Việt của chủ dự án, đặt ở `assets/audio/` với `index.json` (`{id, kind: music|sfx, mood, durationSec, loop}`).
- Nhạc nền tự **giảm (duck) −12 dB** khi có lời thoại, fade 300ms.
- SFX gắn sự kiện: cue xuất hiện (pop nhẹ), quick_quiz đếm giờ (tick), đáp án đúng (chime), chuyển slide (whoosh nhẹ). Map trong `packages/timeline/sfx-map.ts`, tối đa 1 SFX mỗi 1.5s.
- Chuẩn hóa loudness đầu ra: −16 LUFS (ffmpeg `loudnorm`).
- Âm thanh của model video luôn tắt.

## Chuyển cảnh

- Slide → slide: trượt ngang hoặc fade 10–12 frame (`@remotion/transitions`).
- Slide → clip: khung đầu clip = ảnh nguồn của slide → **match cut** (không chuyển cảnh lộ).
- Clip → slide: fade 8 frame.
- Không dùng quá 2 kiểu chuyển cảnh trong một video.

## Xuất bản

- MP4 H.264, 1080p, AAC 48kHz. Thêm bản 720p cho mạng yếu.
- `slides.pdf`: render still từng slide ở trạng thái đã hiện đủ phần tử.
- `published.json` cho player: `{ videoUrl, segments: [{slideId, startSec, endSec}], qa: [...approved, audioUrls] }`.
