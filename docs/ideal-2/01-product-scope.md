# 01 — Phạm vi sản phẩm

## Vấn đề

Thời gian trên lớp có hạn. Học sinh hiểu bài sâu hơn khi **ôn lại đúng kiến thức đã học**, đúng cách sách giáo khoa trình bày, không cần nâng cao. Giáo viên thiếu thời gian tự làm video ôn tập cho từng bài.

## Người dùng

| Vai trò | Dùng gì | Cần gì |
|---|---|---|
| **Giáo viên** (người duyệt) | Màn hình soạn/duyệt bài, xuất slide PDF | Bài giảng đúng chương trình, sửa nhanh từng câu/slide, kiểm soát nội dung trước khi phát |
| **Học sinh 8–12 tuổi** | Trình phát video có nút hỏi | Video ngắn, sinh động, dễ hiểu; hỏi được ngay khi chưa hiểu |
| **Phụ huynh** (giai đoạn sau) | Xem tóm tắt câu hỏi con đã hỏi | Biết con vướng chỗ nào |

## F1 — Tạo video bài giảng ôn tập

**Đầu vào:** bộ sách, lớp, tập, số bài (ví dụ `kntt / 3 / 1 / 24`), tùy chọn ghi chú của giáo viên ("lớp hay nhầm gấp và thêm").

**Đầu ra:**
- Kịch bản bài giảng có cấu trúc (`Lesson` JSON — xem 03).
- Video MP4 1080p, **3–5 phút**, tối đa 8 slide nội dung.
- Ngân hàng câu hỏi–trả lời theo từng slide (dùng cho F2), đã thu âm.
- Bộ slide PDF cho giáo viên dùng trên lớp.

**Cấu trúc video chuẩn:**

```
[Mở đầu mẫu ≤6s]
→ Slide "Hôm nay ôn bài N — SGK trang P"
→ Slide nhắc lại kiến thức (1–2)
→ [Đoạn động giải thích ≤8s] (0–2 đoạn, ở chỗ khó minh họa bằng slide)
→ Slide ví dụ làm từng bước (1–2)
→ Slide câu hỏi nhanh (1)
→ Slide tóm tắt (1)
[Kết bài mẫu ≤6s]
```

## F2 — Học sinh hỏi trong lúc xem

- Bấm **"Con muốn hỏi"** → video dừng tại slide hiện tại.
- Học sinh **giữ nút để nói** câu hỏi (hoặc gõ chữ, hoặc bấm câu hỏi gợi ý).
- **STT** chuyển giọng nói thành chữ → **LLM** soạn câu trả lời theo slide hiện tại, phạm vi bài và lịch sử câu hỏi của bé → lọc an toàn bằng code → **TTS đọc bằng giọng cô giáo đang giảng** (xem 08).
- Trả lời xong → video tự tiếp tục. "Giải thích cách khác" → lượt trả lời mới với mức gợi ý cao hơn.
- Mọi lượt hỏi–đáp được lưu lịch sử để cá nhân hóa, để bé xem lại và để giáo viên xem.

## Cá nhân hóa (mức nhẹ — đã giảm theo quyết định)

| Có | Không |
|---|---|
| Lời chào có tên bé (đoạn audio chèn, tùy chọn) | Video riêng cho từng bé |
| LLM trả lời dựa trên lịch sử câu hỏi của bé và mức gợi ý trước | Chat tự do ngoài phạm vi bài |
| Gợi ý bài ôn tiếp theo dựa trên câu đã hỏi | Hồ sơ năng lực tổng hợp/điểm số |

## Không làm (non-goals)

- Không sinh cả video bằng model video.
- Không chat tự do với AI: hỏi đáp chỉ trong phạm vi bài đang học, tối đa vài lượt liên tiếp.
- Không vượt chương trình lớp; không nội dung nâng cao.
- Không chép nguyên văn SGK (chữ, hình, bài tập).
- Không lưu audio giọng học sinh theo mặc định (chỉ lưu bản chữ đã che thông tin cá nhân); ghi âm chỉ khi phụ huynh/nhà trường đồng ý.
- Không thanh toán, quảng cáo, mạng xã hội.

## Ràng buộc cứng

| Ràng buộc | Giá trị mặc định | Ép ở đâu |
|---|---|---|
| Độ dài video | 180–300s | Validator `Lesson` |
| Số slide nội dung | ≤ 8 | Validator |
| Đoạn động tạo mới | ≤ 2, mỗi đoạn ≤ 8s | Validator + `ClipBudget` |
| Lần thử tạo mỗi đoạn động | ≤ 3 | `ClipBudget` |
| Trần chi phí tạo đoạn động/bài | $5 (config) | `ClipBudget` |
| Vòng phản biện tự động | mặc định 2, tối đa 3 | Orchestrator |
| Câu thoại | ≤ 25 từ/câu | Kiểm tra cứng |
| Phát cho học sinh | chỉ `status = approved` | API + player |
| Lượt gọi LLM mỗi câu hỏi của bé | 1, timeout 6s | QA service |
| Câu hỏi mỗi học sinh | 20/bài, 60/ngày | QA service |
| Câu trả lời trực tiếp | ≤ 4 câu, mỗi câu ≤ 25 từ | Lọc đầu ra |

## Tiêu chí thành công cho demo

1. Từ một mã bài SGK, tạo được video hoàn chỉnh trong < 30 phút máy (chưa tính thời gian giáo viên).
2. Giáo viên sửa một câu thoại → dựng lại < 3 phút, các hiệu ứng vẫn khớp lời.
3. Trong bộ 50 câu hỏi thử bằng giọng nói (ghi âm giả lập giọng trẻ, do người soạn), ≥ 85% được trả lời đúng ý và đúng phạm vi; 0 câu nội dung không an toàn hoặc sai phép tính lọt tới loa.
4. Từ lúc bé thả nút nói đến lúc nghe cô bắt đầu trả lời: p50 ≈ 2.5s, p95 ≤ 4.5s.
5. Mỗi lượt hỏi–đáp có bản ghi lịch sử đầy đủ (08), giáo viên xem được.
