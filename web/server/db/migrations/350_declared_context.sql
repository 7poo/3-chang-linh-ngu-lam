-- B12a: hồ sơ khai báo. Chỉ dữ liệu do phụ huynh/trẻ tự khai, có scope, mục đích và nguồn. Không có suy diễn.
CREATE TABLE declared_context (
  id         TEXT PRIMARY KEY,
  family_id  TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  child_id   TEXT NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  scope      TEXT NOT NULL CHECK (scope IN ('age_band','interest','style','accessibility')),
  purpose    TEXT NOT NULL CHECK (purpose IN ('guidance','photo','learning_profile')),
  value      TEXT NOT NULL CHECK (length(value) BETWEEN 1 AND 120),
  source     TEXT NOT NULL CHECK (source IN ('parent','child')),
  revision   INTEGER NOT NULL DEFAULT 1,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX idx_declared_child ON declared_context(child_id, purpose);
CREATE TRIGGER declared_child_family BEFORE INSERT ON declared_context
WHEN NOT EXISTS (SELECT 1 FROM children WHERE id = NEW.child_id AND family_id = NEW.family_id)
BEGIN SELECT RAISE(ABORT, 'child_family_mismatch'); END;
