-- B10i: kho ảnh đề, phiên bản đề đã xác nhận, phiên hỏi bài. Ảnh lưu trên đĩa (LAC_MEDIA_DIR), DB chỉ giữ tên tệp ngẫu nhiên.
CREATE TABLE uploads (
  id                 TEXT PRIMARY KEY,
  family_id          TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  child_id           TEXT NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  session_id         TEXT NOT NULL,
  access_epoch       INTEGER NOT NULL,
  status             TEXT NOT NULL CHECK (status IN ('pending','quarantined','verified','rejected','expired')),
  declared_mime      TEXT NOT NULL,
  mime               TEXT,
  size_bytes         INTEGER NOT NULL CHECK (size_bytes > 0),
  sha256             TEXT,
  file_name          TEXT,
  error_code         TEXT,
  extraction_version INTEGER NOT NULL DEFAULT 0,
  extraction_json    TEXT,
  problem_key        TEXT,
  idempotency_key    TEXT,
  created_at         INTEGER NOT NULL,
  expires_at         INTEGER NOT NULL,
  verified_at        INTEGER
);
CREATE INDEX idx_uploads_child ON uploads(child_id, created_at);
CREATE INDEX idx_uploads_expiry ON uploads(expires_at);
CREATE UNIQUE INDEX idx_uploads_idem ON uploads(child_id, idempotency_key) WHERE idempotency_key IS NOT NULL;

CREATE TABLE problem_versions (
  id           TEXT PRIMARY KEY,
  family_id    TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  child_id     TEXT NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  problem_key  TEXT NOT NULL,
  version      INTEGER NOT NULL CHECK (version >= 1),
  upload_id    TEXT REFERENCES uploads(id) ON DELETE SET NULL,
  source       TEXT NOT NULL CHECK (source IN ('photo','text')),
  status       TEXT NOT NULL CHECK (status IN ('current','superseded')),
  content_json TEXT NOT NULL,
  access_epoch INTEGER NOT NULL,
  created_at   INTEGER NOT NULL,
  expires_at   INTEGER NOT NULL,
  UNIQUE (problem_key, version)
);
CREATE UNIQUE INDEX idx_problem_current ON problem_versions(problem_key) WHERE status = 'current';
CREATE INDEX idx_problem_child ON problem_versions(child_id);

CREATE TABLE problem_results (
  id              TEXT PRIMARY KEY,
  problem_key     TEXT NOT NULL,
  problem_version INTEGER NOT NULL,
  child_id        TEXT NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  kind            TEXT NOT NULL,
  payload_json    TEXT NOT NULL,
  status          TEXT NOT NULL CHECK (status IN ('valid','invalidated')),
  created_at      INTEGER NOT NULL,
  FOREIGN KEY (problem_key, problem_version) REFERENCES problem_versions(problem_key, version) ON DELETE CASCADE
);

CREATE TABLE study_sessions (
  id              TEXT PRIMARY KEY,
  family_id       TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  child_id        TEXT NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  problem_key     TEXT NOT NULL,
  problem_version INTEGER NOT NULL,
  status          TEXT NOT NULL CHECK (status IN ('active','ended')),
  next_seq        INTEGER NOT NULL DEFAULT 1,
  access_epoch    INTEGER NOT NULL,
  started_at      INTEGER NOT NULL,
  ended_at        INTEGER,
  expires_at      INTEGER NOT NULL
);
CREATE INDEX idx_study_child ON study_sessions(child_id, status);

-- Thứ tự sự kiện do server gán (seq), không tin đồng hồ hay thứ tự của client. detail chỉ là mã ngắn, không chứa nội dung chat.
CREATE TABLE study_events (
  session_id      TEXT NOT NULL REFERENCES study_sessions(id) ON DELETE CASCADE,
  seq             INTEGER NOT NULL,
  type            TEXT NOT NULL CHECK (type IN ('started','hint','attempt','solution_viewed','stopped','problem_edited')),
  problem_version INTEGER NOT NULL,
  detail          TEXT,
  created_at      INTEGER NOT NULL,
  PRIMARY KEY (session_id, seq)
);

-- Khóa ghép phòng thủ lớp hai: child phải thuộc family ghi trong dòng.
CREATE TRIGGER uploads_child_family BEFORE INSERT ON uploads
WHEN NOT EXISTS (SELECT 1 FROM children WHERE id = NEW.child_id AND family_id = NEW.family_id)
BEGIN SELECT RAISE(ABORT, 'child_family_mismatch'); END;
CREATE TRIGGER problems_child_family BEFORE INSERT ON problem_versions
WHEN NOT EXISTS (SELECT 1 FROM children WHERE id = NEW.child_id AND family_id = NEW.family_id)
BEGIN SELECT RAISE(ABORT, 'child_family_mismatch'); END;
CREATE TRIGGER study_child_family BEFORE INSERT ON study_sessions
WHEN NOT EXISTS (SELECT 1 FROM children WHERE id = NEW.child_id AND family_id = NEW.family_id)
BEGIN SELECT RAISE(ABORT, 'child_family_mismatch'); END;
