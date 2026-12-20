# 08 — Học sinh hỏi bằng giọng nói trong lúc xem (STT → LLM → TTS)

## Quyết định

Học sinh **nói câu hỏi**. Hệ thống chuyển giọng nói thành chữ bằng **model STT**, sau đó **LLM soạn câu trả lời** theo ngữ cảnh bài giảng và hồ sơ của bé, rồi **TTS đọc bằng giọng cô giáo đang giảng**. Trả lời xong, video **tự tiếp tục**. Mọi lượt hỏi–đáp đều được **lưu lịch sử**.

Ngân hàng QA đã duyệt (soạn lúc tạo bài) vẫn được giữ, nhưng chỉ làm **nút gợi ý** và **phương án dự phòng** khi LLM lỗi, chậm hoặc câu trả lời bị chặn.

## Luồng một lượt hỏi

```
Bé bấm "Con muốn hỏi"
  → video pause, xác định slideId + currentTime
  → [Ghi âm] bé giữ nút nói (push-to-talk), tối đa 15s
  → STT (streaming) → bản chữ hiện lên màn hình
  → Bé xác nhận: tự gửi sau 2s nếu bé không bấm "Nói lại"
  → Lọc đầu vào (không LLM)
  → LLM trả lời (streaming, đầu ra JSON có cấu trúc)
  → Theo từng câu: lọc đầu ra (không LLM) → TTS → phát ngay
  → Cô hỏi "Con hiểu chưa?"
       ├ "Hiểu rồi" / không thao tác 5s → video tiếp tục từ đầu câu thoại đang dở
       ├ "Giải thích cách khác" → lượt LLM mới với mức gợi ý cao hơn
       └ "Con muốn hỏi tiếp" → lượt mới (tối đa N lượt liên tiếp, config, mặc định 3)
  → Lưu QaTurn vào lịch sử
```

## Trình phát (`/learn/:lessonId`)

- Nút lớn **"Con muốn hỏi"** (≥ 64px, có biểu tượng micro và chữ).
- **Giữ để nói**: nhấn giữ thì ghi âm, thả ra thì gửi. Có sóng âm để bé biết máy đang nghe. Có thêm ô gõ chữ dự phòng (dùng khi không có micro hoặc bé muốn gõ).
- Lần đầu dùng: xin quyền micro của trình duyệt. Chỉ bật micro khi phụ huynh/giáo viên đã đồng ý trong cài đặt (xem "Quyền riêng tư").
- Hiện bản chữ STT để bé thấy cô "nghe" được gì. Có nút **"Nói lại"**.
- Trong lúc chờ: cô giáo 2D làm động tác "suy nghĩ", phát câu đệm thu sẵn ("Để cô xem nào…") nếu sau 1.2s chưa có audio trả lời.
- Khi trả lời: cô giáo 2D nói theo audio, phụ đề hiện từng câu, slide hiện tại vẫn hiển thị mờ phía sau.
- Câu hỏi gợi ý (từ QaItem `isSuggested`) vẫn hiện thành nút. Bấm nút gợi ý thì phát audio đã duyệt ngay, không gọi STT hay LLM.

## STT (`packages/stt`)

```ts
interface SttEngine {
  name: string;
  transcribe(req: { audio: Buffer | ReadableStream; sampleRate: number; language: "vi"; hints?: string[] })
    : Promise<{ text: string; confidence?: number; words?: { text: string; startMs: number; endMs: number }[] }>;
  stream?(...): AsyncIterable<{ partial: string; final: boolean }>;
}
```

- Ứng viên cần benchmark ở M4: **PhoWhisper** (Whisper đã fine-tune cho tiếng Việt, chạy local qua faster-whisper), Whisper large-v3, dịch vụ STT tiếng Việt trên cloud (Google vi-VN, FPT.AI, Viettel AI). Chọn theo độ chính xác **trên giọng trẻ em** và độ trễ.
- `hints`: thuật ngữ của bài (lấy từ `CurriculumRef.knowledge` và nội dung slide hiện tại, ví dụ "gấp", "lần", "nhân") giúp nhận đúng từ chuyên môn nếu engine hỗ trợ.
- Tiền xử lý: VAD cắt khoảng lặng hai đầu, chuẩn hóa âm lượng, chuyển về 16kHz mono.
- `confidence` thấp (dưới ngưỡng config), hoặc kết quả rỗng/quá ngắn → cô nói "Cô nghe chưa rõ, con nói lại giúp cô nhé" (câu thu sẵn), **không gọi LLM**.
- Chạy STT trên server riêng (service Python `services/speech-py`), Node gọi qua HTTP/WebSocket.

## Lọc đầu vào (không LLM)

Giữ nguyên như bản trước, áp dụng lên bản chữ STT:
1. Chuẩn hóa: NFC, chữ thường, bản không dấu, teencode.
2. Regex thông tin cá nhân (số điện thoại, email, địa chỉ) → câu dự phòng FB_PRIVATE. **Không gửi tới LLM.** Phần thông tin cá nhân bị che (`***`) trước khi lưu lịch sử.
3. Danh sách từ nhạy cảm theo nhóm → câu dự phòng tương ứng, **không gửi tới LLM**. Nhóm tự hại / bị bắt nạt / bạo lực → FB_SAFETY và **gắn cờ khẩn cho giáo viên** trong lịch sử.

## LLM trả lời (`packages/qa/answer`)

### Ngữ cảnh gửi cho LLM

| Thành phần | Nội dung |
|---|---|
| Persona | Tên cô, cách xưng hô "cô – con", phong cách: kiên nhẫn, ấm áp, ngắn gọn |
| Phạm vi | `CurriculumRef` (lớp, bài, kiến thức, giới hạn số theo lớp) |
| Vị trí | Slide hiện tại (`content` + lời thoại), 1 slide trước và sau, câu thoại vừa nghe |
| QA đã duyệt | Các QaItem của slide hiện tại, dùng làm ví dụ cách trả lời chuẩn |
| Cá nhân hóa | Tên gọi của bé (nếu có); các câu đã hỏi trong bài này và 3 câu gần nhất ở các bài trước (lấy từ lịch sử); mức gợi ý đang dùng |
| Câu hỏi | Bản chữ STT đã lọc |

**Không gửi:** họ tên đầy đủ, trường, lớp, audio gốc, thông tin phụ huynh.

### Đầu ra bắt buộc (structured output, validate bằng Zod)

```ts
type LiveAnswer = {
  inScope: boolean;              // câu hỏi có thuộc bài/môn không
  intent: "concept" | "calculation" | "example" | "repeat" | "off_topic" | "unclear";
  hintLevel: 1 | 2 | 3 | 4;      // định hướng → gợi ý cụ thể → ví dụ tương tự → lời giải ngắn
  sentences: string[];           // 1–4 câu, mỗi câu ≤ 25 từ, sẽ được TTS đọc
  math?: { expr: string; result: string }[]; // mọi phép tính có trong câu trả lời
  replaySlideId?: string;        // gợi ý tua lại slide nào
  needsAdult: boolean;
};
```

- Có thể streaming: parse dần mảng `sentences`, câu nào xong thì xử lý câu đó.
- Model: mặc định model nhanh (`claude-haiku-5-5`, cấu hình được). Nhiệt độ thấp. `max_tokens` nhỏ (khoảng 300).
- **Chỉ 1 lượt gọi LLM cho mỗi câu hỏi.** Không có vòng LLM kiểm LLM ở thời gian thực.
- Timeout 6s. Lỗi hoặc timeout → phát QaItem gần nhất (BM25 trên ngân hàng QA của slide), nếu không có thì FB_RETRY.
- `inScope=false` hoặc `intent=off_topic` → không đọc `sentences`, phát câu dự phòng "Câu này hay quá! Mình học xong bài rồi con hỏi thầy cô hoặc bố mẹ nhé".

### Lọc đầu ra (không LLM, chạy trên từng câu trước khi TTS)

| Kiểm tra | Nếu không đạt |
|---|---|
| Danh sách từ cấm / nhạy cảm | Chặn cả câu trả lời → dự phòng, gắn cờ |
| Độ dài câu ≤ 25 từ, tổng ≤ 4 câu | Cắt bớt câu thừa |
| **Kiểm phép tính bằng code**: mọi biểu thức trong `math` và mọi mẫu "a × b = c" tìm thấy trong câu được tính lại | Sai → chặn cả câu trả lời → phát QaItem gần nhất hoặc dự phòng |
| Phạm vi số theo lớp (Toán 3 tập 1: ≤ 1000, không số âm, không số thập phân) | Chặn → dự phòng |
| Không chứa URL, số điện thoại, tên thương hiệu trong danh sách | Chặn → dự phòng |
| Không có ký hiệu lạ hoặc markdown | Loại bỏ ký hiệu rồi đọc |

### TTS

- Dùng cùng `TtsEngine` và **cùng giọng** của persona đang giảng (07), chuẩn hóa văn bản giống bước dựng video.
- Đọc theo câu: câu 1 đã lọc xong thì TTS và phát ngay, trong lúc đó các câu sau tiếp tục được xử lý.
- Nếu TTS có chế độ streaming thì dùng; nếu không thì TTS từng câu (câu ngắn nên vẫn nhanh).

## Lịch sử hỏi–đáp

### Lưu gì

```ts
type QaTurn = {
  id: string;
  sessionId: string;
  studentId: string;            // mã định danh ẩn danh do hệ thống cấp, không phải tên thật
  lessonId: string; lessonVersion: number;
  slideId: string; videoTimeSec: number;
  input: { mode: "voice" | "text" | "suggestion"; transcript: string; sttConfidence?: number; sttEngine?: string;
           audioFile?: string };   // chỉ có khi cài đặt cho phép lưu audio (mặc định TẮT)
  answer: { source: "llm" | "qa_bank" | "fallback"; qaId?: string; fallbackId?: string;
            sentences: string[]; hintLevel?: number; audioFiles: string[] };
  safety: { inputFlags: string[]; outputFlags: string[]; blocked: boolean; urgent: boolean };
  llm?: { model: string; promptVersion: string; inputTokens: number; outputTokens: number; costUsd: number };
  latencyMs: { stt?: number; llmFirstSentence?: number; ttsFirstAudio?: number; total: number };
  feedback?: "understood" | "explain_again" | "none";
  teacherReview?: { status: "unreviewed" | "ok" | "wrong" | "inappropriate"; note?: string; promotedQaId?: string };
  createdAt: string;
};
```

### Dùng lịch sử để làm gì

1. **Cá nhân hóa**: đưa các câu đã hỏi vào ngữ cảnh LLM (xem bảng ngữ cảnh), để cô nhớ "lúc nãy con hỏi về…" và tránh giải thích lặp y hệt.
2. **Học sinh xem lại**: mục "Câu con đã hỏi" ở cuối bài, nghe lại câu trả lời.
3. **Giáo viên** (05): xem lịch sử theo bài/slide, lọc câu bị gắn cờ, đánh giá câu trả lời của AI; **chuyển câu trả lời tốt thành QaItem đã duyệt** (`promotedQaId`) để lần sau dùng làm nút gợi ý hoặc ví dụ.
4. **Báo cáo**: slide nào bị hỏi nhiều nhất → gợi ý giáo viên sửa bài hoặc giảng lại trên lớp.

### Quyền riêng tư

- Ghi âm giọng trẻ và lưu câu hỏi chỉ bật khi **phụ huynh (hoặc nhà trường thay mặt) đồng ý**. Cần đối chiếu Nghị định 13/2023/NĐ-CP về bảo vệ dữ liệu cá nhân trước khi dùng với trẻ thật.
- Mặc định **không lưu audio gốc**, chỉ lưu bản chữ đã che thông tin cá nhân. Audio dùng xong cho STT là xóa.
- Thời hạn lưu lịch sử: 90 ngày (config). Phụ huynh/giáo viên có nút xóa lịch sử của một học sinh.
- Không dùng câu hỏi của trẻ để huấn luyện model.
- Với nhà cung cấp LLM/STT trên cloud: chọn gói không lưu dữ liệu, không dùng dữ liệu để huấn luyện (kiểm điều khoản ở M4).

## Độ trễ (mục tiêu)

| Bước | Mục tiêu p50 | p95 |
|---|---|---|
| Thả nút nói → có bản chữ STT | 0.8s | 1.5s |
| Gửi → LLM xong câu đầu tiên | 1.0s | 2.0s |
| Câu đầu → bắt đầu phát audio TTS | 0.4s | 0.8s |
| **Tổng: thả nút → nghe cô nói** | **≈ 2.5s** | **≈ 4.5s** |

Câu đệm "Để cô xem nào…" che khoảng chờ khi vượt 1.2s. Đo và ghi `latencyMs` trong mọi lượt.

## Chi phí và giới hạn

- Mỗi học sinh tối đa 20 câu hỏi mỗi bài, 60 câu mỗi ngày (config). Hết lượt thì cô nói câu dự phòng "Hôm nay con hỏi nhiều quá, mai mình hỏi tiếp nhé".
- Ghi chi phí từng lượt (STT + LLM + TTS). Có trần chi phí theo ngày cho toàn hệ thống, vượt trần thì chỉ còn nút gợi ý và ngân hàng QA.
- Kill switch trong config: tắt LLM trực tiếp ngay lập tức, quay về chế độ chỉ dùng ngân hàng QA.

## Câu dự phòng thu sẵn (`assets/fallbacks/<voice>/`)

| ID | Khi nào | Câu |
|---|---|---|
| FB_FILLER | Chờ > 1.2s | "Để cô xem nào…" |
| FB_UNCLEAR | STT không rõ | "Cô nghe chưa rõ, con nói lại giúp cô nhé." |
| FB_RETRY | LLM lỗi/timeout, không có QaItem phù hợp | "Cô chưa trả lời được câu này. Con chọn một câu bên dưới nhé." |
| FB_OFFTOPIC | Ngoài bài | "Câu này hay quá! Mình học xong bài rồi con hỏi thầy cô hoặc bố mẹ nhé." |
| FB_PRIVATE | Có thông tin cá nhân | "Con đừng chia sẻ thông tin riêng ở đây nhé." |
| FB_SAFETY | Nhóm nhạy cảm | "Nếu con đang buồn hoặc gặp chuyện khó, con hãy nói ngay với bố mẹ hoặc thầy cô nhé." |
| FB_LIMIT | Hết lượt hỏi | "Hôm nay con hỏi nhiều quá, mai mình hỏi tiếp nhé." |
