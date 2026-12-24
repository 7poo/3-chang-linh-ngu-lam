-- R6-01..R6-04: bằng chứng học tập gắn chặt vào LẦN CẤP QUYỀN learning_profile (grant).
-- Mỗi lần cấp tạo một grant mới; thu hồi đóng grant và tăng thế hệ cùng giao dịch; cấp lại sinh grant khác.
-- Bằng chứng chỉ đủ điều kiện khi grant_id của nó là grant đang mở và thế hệ khớp.
CREATE TABLE learning_grants (
  id            TEXT PRIMARY KEY,
  child_id      TEXT NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  family_id     TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  generation    INTEGER NOT NULL,
  granted_at    INTEGER NOT NULL,
  closed_at     INTEGER,
  closed_reason TEXT
);
-- Mỗi trẻ tối đa một grant đang mở.
CREATE UNIQUE INDEX learning_grants_open ON learning_grants(child_id) WHERE closed_at IS NULL;
ALTER TABLE study_sessions ADD COLUMN grant_id TEXT;
ALTER TABLE study_events ADD COLUMN grant_id TEXT;
ALTER TABLE lrn_attempts ADD COLUMN grant_id TEXT;
ALTER TABLE lrn_attempts ADD COLUMN generation INTEGER;
ALTER TABLE lrn_observations ADD COLUMN grant_id TEXT;
ALTER TABLE lrn_observations ADD COLUMN generation INTEGER;
-- Dữ liệu lịch sử (trước 870) KHÔNG có grant_id: không chứng minh được quyền tại thời điểm tạo nên mặc định không đủ điều kiện
-- (verify hạ xuống 'supporting', không vào mẫu chuẩn). Chỉ mở grant cho trẻ đang có đồng ý learning_profile để bằng chứng MỚI hợp lệ.
INSERT INTO learning_grants (id, child_id, family_id, generation, granted_at)
SELECT lower(hex(randomblob(16))), c.child_id, ch.family_id, COALESCE((SELECT g.generation FROM evidence_generations g WHERE g.child_id = c.child_id), 0), c.updated_at
FROM consents c JOIN children ch ON ch.id = c.child_id WHERE c.purpose = 'learning_profile' AND c.granted = 1;
