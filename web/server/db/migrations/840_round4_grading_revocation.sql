-- R4-04: dấu vân tay bất biến của yêu cầu tạo sự kiện attempt (loại, phiên bản, detail, bước, đáp án chuẩn hóa, có muối theo phiên); chỉ để so khi gửi lại cùng Idempotency-Key.
ALTER TABLE study_events ADD COLUMN req_hash TEXT;
-- R4-02: mốc thu hồi bằng chứng học tập theo trẻ. Sự kiện/phiên có trước mốc này không được ghi lại vào hồ sơ dù payload còn nguyên.
CREATE TABLE learning_revocations (
  child_id   TEXT PRIMARY KEY REFERENCES children(id) ON DELETE CASCADE,
  family_id  TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  revoked_at INTEGER NOT NULL
);
