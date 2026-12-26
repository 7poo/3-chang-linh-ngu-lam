-- Thời gian học ước lượng, không chứa nội dung bài hoặc lời trẻ.
CREATE TABLE lac_study_time (
  id TEXT PRIMARY KEY,
  family_id TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  child_id TEXT NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  day TEXT NOT NULL,
  seconds INTEGER NOT NULL CHECK (seconds BETWEEN 1 AND 15),
  at INTEGER NOT NULL
);
CREATE INDEX lac_study_time_day ON lac_study_time(child_id, day);
CREATE TRIGGER lac_study_time_family BEFORE INSERT ON lac_study_time
WHEN NOT EXISTS (SELECT 1 FROM children WHERE id = NEW.child_id AND family_id = NEW.family_id)
BEGIN SELECT RAISE(ABORT, 'child_family_mismatch'); END;
CREATE TRIGGER lac_study_time_owner BEFORE UPDATE OF family_id, child_id ON lac_study_time
BEGIN SELECT RAISE(ABORT, 'child_family_mismatch'); END;
