-- docs/39: "Hành trình" tự đầy lên từ việc con làm với Lạc. Thuộc quyền growth_journal: thu hồi, xóa hồ sơ và xóa nhà đều xóa
-- (server/journal/purge.ts, ON DELETE CASCADE). KHÔNG có cột nào chứa câu con nói hay đề con gõ: nhãn do mã soạn hoặc lấy từ kho đã duyệt.
CREATE TABLE lac_activity (
  id         TEXT NOT NULL PRIMARY KEY,
  family_id  TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  child_id   TEXT NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  kind       TEXT NOT NULL CHECK (kind IN ('hoi','bai','tro','van','de')),
  skill      TEXT CHECK (skill IS NULL OR length(skill) <= 40),
  field      TEXT CHECK (field IS NULL OR length(field) <= 40),
  label      TEXT NOT NULL CHECK (length(label) <= 120),
  ok         INTEGER CHECK (ok IS NULL OR ok IN (0,1)),
  alone      INTEGER CHECK (alone IS NULL OR alone IN (0,1)),
  level      INTEGER CHECK (level IS NULL OR (level >= 1 AND level <= 5)),
  ref        TEXT CHECK (ref IS NULL OR length(ref) <= 80),
  dedupe     TEXT NOT NULL CHECK (length(dedupe) <= 160),
  day        TEXT NOT NULL CHECK (day GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
  at         INTEGER NOT NULL,
  UNIQUE (child_id, dedupe)
);
CREATE INDEX lac_activity_child_day ON lac_activity (child_id, day);

CREATE TRIGGER lac_activity_family BEFORE INSERT ON lac_activity
WHEN NOT EXISTS (SELECT 1 FROM children WHERE id = NEW.child_id AND family_id = NEW.family_id)
BEGIN SELECT RAISE(ABORT, 'child_family_mismatch'); END;
CREATE TRIGGER lac_activity_owner BEFORE UPDATE OF family_id, child_id ON lac_activity
BEGIN SELECT RAISE(ABORT, 'child_family_mismatch'); END;
