-- docs/36 mục 9: gửi câu hỏi bài và ảnh đề tới công ty AI là mục đích MỚI `tutor_ai`, mặc định TẮT; đồng ý cũ không bao phủ.
-- Như 980: SQLite không sửa được CHECK nên dựng lại consents (không bảng nào tham chiếu tới nó).
CREATE TABLE consents_new (
  child_id   TEXT NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  purpose    TEXT NOT NULL CHECK (purpose IN ('guidance','photo','learning_profile','growth_journal','companion','companion_ai','tutor_ai')),
  granted    INTEGER NOT NULL DEFAULT 0,
  version    INTEGER NOT NULL DEFAULT 1,
  updated_at INTEGER NOT NULL,
  updated_by TEXT NOT NULL,
  PRIMARY KEY (child_id, purpose)
);
INSERT INTO consents_new (child_id, purpose, granted, version, updated_at, updated_by)
  SELECT child_id, purpose, granted, version, updated_at, updated_by FROM consents;
DROP TABLE consents;
ALTER TABLE consents_new RENAME TO consents;
INSERT INTO consents (child_id, purpose, granted, version, updated_at, updated_by)
  SELECT id, 'tutor_ai', 0, 1, created_at, 'system' FROM children;
