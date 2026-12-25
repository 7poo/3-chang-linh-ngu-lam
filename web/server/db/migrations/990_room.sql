-- docs/34 mục 5: "Căn phòng của tớ". Thuộc quyền companion: thu hồi, "Quên hết" và xóa hồ sơ đều xóa (server/companion/purge.ts).
-- Chỉ lưu mã đồ và nét vẽ; tên, hình, ngày của món được tra lại mỗi lần đọc.
CREATE TABLE companion_rooms (
  family_id  TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  child_id   TEXT NOT NULL PRIMARY KEY REFERENCES children(id) ON DELETE CASCADE,
  state      TEXT NOT NULL CHECK (length(state) <= 4000),
  updated_at INTEGER NOT NULL
);
CREATE TABLE companion_drawings (
  id         TEXT NOT NULL PRIMARY KEY,
  family_id  TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  child_id   TEXT NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  strokes    TEXT NOT NULL CHECK (length(strokes) <= 80000),
  created_at INTEGER NOT NULL
);
CREATE INDEX companion_drawings_child ON companion_drawings (child_id, created_at);

CREATE TRIGGER companion_rooms_family BEFORE INSERT ON companion_rooms
WHEN NOT EXISTS (SELECT 1 FROM children WHERE id = NEW.child_id AND family_id = NEW.family_id)
BEGIN SELECT RAISE(ABORT, 'child_family_mismatch'); END;
CREATE TRIGGER companion_drawings_family BEFORE INSERT ON companion_drawings
WHEN NOT EXISTS (SELECT 1 FROM children WHERE id = NEW.child_id AND family_id = NEW.family_id)
BEGIN SELECT RAISE(ABORT, 'child_family_mismatch'); END;
