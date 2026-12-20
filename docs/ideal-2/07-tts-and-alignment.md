# 07 — TTS tiếng Việt, mốc thời gian và đồng bộ

## Thư viện TTS

Giọng nói **phải dùng thư viện TTS tiếng Việt của chủ dự án**. Tên, cách cài và API của thư viện **chưa có trong tài liệu này** → việc đầu tiên ở M0 là hỏi chủ dự án và ghi vào mục "Thông tin thư viện" bên dưới. Trước khi có, dùng `FakeTtsEngine` (sinh tiếng bíp/khoảng lặng đúng độ dài ước lượng) để phát triển phần còn lại.

### Thông tin thư viện (điền ở M0)

| Mục | Giá trị |
|---|---|
| Tên / repo | _chưa điền_ |
| Ngôn ngữ / cách gọi | _Python package? HTTP server? CLI?_ |
| Danh sách giọng | _..._ |
| Có trả mốc thời gian từng từ/âm vị? | _có / không_ |
| Điều chỉnh tốc độ, cao độ, cảm xúc? | _..._ |
| Sample rate đầu ra | _..._ |
| Giấy phép / đồng ý giọng người thật | _..._ |

### Interface

```ts
interface TtsEngine {
  name: string;
  voices(): Promise<{ id: string; label: string }[]>;
  synthesize(req: {
    text: string;            // đã chuẩn hóa, không còn marker
    voiceId: string;
    speed?: number;          // mặc định 0.95 cho trẻ em
  }): Promise<{
    wav: Buffer;             // mono, chuyển về 48kHz
    durationMs: number;
    words?: { text: string; startMs: number; endMs: number }[]; // nếu thư viện hỗ trợ
  }>;
}
```

Nếu thư viện là Python: bọc bằng FastAPI trong `services/align-py` (endpoint `/tts`), Node gọi qua HTTP.

### Cache

Khóa cache = `sha256(engine.name + voiceId + speed + normalizedText)`. Lưu `storage/tts/<hash>.wav` + `<hash>.json` (duration, words). Sửa một câu chỉ TTS lại câu đó.

## Chuẩn hóa văn bản trước TTS (`packages/tts/normalize.ts`)

1. Bỏ marker `{cue:X}`, nhớ **vị trí ký tự** của từng marker (để map sang thời gian).
2. Áp `spokenOverrides` của Line.
3. Quy tắc mặc định cho Toán: `×`/`x` giữa hai số → "nhân"; `:`/`÷` → "chia"; `=` → "bằng"; `+` → "cộng"; `-` giữa hai số → "trừ"; `<`/`>` → "bé hơn"/"lớn hơn"; số → chữ tiếng Việt ("1 000" → "một nghìn", "105" → "một trăm linh năm"); đơn vị `mm, cm, m, g, kg, ml, l, °C` → đọc đầy đủ.
4. Viết test cho từng quy tắc (≥ 40 ca), gồm các ca khó: "linh/lẻ", "mười/mươi", "mốt/một", "tư/bốn", "lăm/năm".

## Mốc thời gian từng từ

Ưu tiên:
1. TTS trả `words` → dùng trực tiếp.
2. Không có → **forced alignment** câu audio với văn bản đã chuẩn hóa: WhisperX (align model tiếng Việt) hoặc Montreal Forced Aligner (acoustic model tiếng Việt). Chạy trong `services/align-py` (`/align`).
3. Alignment lỗi → **ước lượng tỷ lệ**: chia `durationMs` theo số âm tiết (tiếng Việt: 1 từ ≈ 1 âm tiết), đánh dấu `approx=true` trong log.

Map marker → thời gian: marker đứng trước từ thứ *k* (theo văn bản đã chuẩn hóa, sau khi áp override thì giữ bảng ánh xạ chỉ số từ) → `cueTimeMs = words[k].startMs`. Marker ở cuối câu → `endMs` của từ cuối.

## Dựng Timeline (`packages/timeline`)

Thuật toán, đơn vị frame (30 fps):

```
t = 0
thêm intro (durationFrames của sample); câu chào phát chồng từ frame 12 của intro
for slide in slides:
  start = t
  for line in slide.lines:
    audio[line] tại t; cues của line tại t + cueTimeMs→frame
    t += duration(line) + pauseAfter(line)
  nếu template = quick_quiz: t += waitSec*30 + thời gian câu đọc đáp án
  t += tối thiểu 15 frame "thở" cuối slide
  segment slide = [start, t)
  if slide.clip:
    clipFrames = clip.durationSec*30
    narr = tổng thời lượng narrationLineIds (+pause)
    nếu narr > clipFrames: holdLastFrames = narr - clipFrames   // giữ khung cuối, KHÔNG kéo giãn giọng
    nếu narr < clipFrames: thêm khoảng lặng sau lời
    segment clip = [t, t + max(clipFrames, narr))
    t = cuối segment clip
thêm outro; câu chúc phát chồng
mouth: tính RMS mỗi frame từ wav của line, làm mượt (cửa sổ 3 frame)
```

Lưu ý: `narrationLineIds` của clip là các câu **thuộc slide trước clip** nhưng được dời sang phát trong clip; Timeline phải không phát chúng hai lần.

Agent `director` được báo trước giới hạn: lời thoại của clip nên ≈ `durationSec × 2.3` từ. Kiểm tra cứng HC03 dùng ước lượng này; Timeline dùng thời lượng thật.

## Tiêu chí đồng bộ (test tự động)

- Mọi cue xuất hiện trong khoảng **[−100ms, +150ms]** so với `startMs` của từ đích (với alignment thật).
- Không có hai audio lời thoại chồng nhau.
- Tổng thời lượng Timeline lệch ≤ 1 frame so với tổng audio + pause + clip + sample.
- Sửa một câu → chỉ các segment sau câu đó dịch thời gian; segment trước giữ nguyên frame.
