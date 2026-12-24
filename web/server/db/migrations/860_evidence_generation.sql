-- R5-01/02/04: thế hệ bằng chứng đơn điệu theo trẻ thay cho mốc thời gian. Thu hồi/xóa hồ sơ học tập hoặc xóa media tăng thế hệ;
-- phiên và sự kiện ghi thế hệ lúc tạo. Bằng chứng chỉ được vào hồ sơ khi thế hệ của nó bằng thế hệ hiện hành.
-- profile_eligible: quyền learning_profile có đang bật lúc TẠO bằng chứng hay không (tách quyền hướng dẫn khỏi quyền lưu bằng chứng).
CREATE TABLE evidence_generations (
  child_id   TEXT PRIMARY KEY REFERENCES children(id) ON DELETE CASCADE,
  family_id  TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  generation INTEGER NOT NULL
);
ALTER TABLE study_sessions ADD COLUMN generation INTEGER NOT NULL DEFAULT 0;
ALTER TABLE study_sessions ADD COLUMN profile_eligible INTEGER NOT NULL DEFAULT 1;
ALTER TABLE study_events ADD COLUMN generation INTEGER NOT NULL DEFAULT 0;
ALTER TABLE study_events ADD COLUMN profile_eligible INTEGER NOT NULL DEFAULT 1;
-- Trẻ đã từng có mốc thu hồi (840): mọi phiên/sự kiện hiện có thuộc thế hệ 0 nên bị coi là cũ; thế hệ hiện hành = 1.
INSERT INTO evidence_generations (child_id, family_id, generation) SELECT child_id, family_id, 1 FROM learning_revocations;
