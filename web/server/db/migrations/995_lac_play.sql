-- docs/39 "Đợt sửa sau khi dùng thử": mã ván do máy chủ cấp lúc bắt đầu, và số lỗi của ván.
-- Mã ván chỉ giữ loại nghĩ, số câu đố, giờ bắt đầu; không có chữ nào của con. Thuộc quyền growth_journal như lac_activity.
ALTER TABLE lac_activity ADD COLUMN errors INTEGER CHECK (errors IS NULL OR errors >= 0);

CREATE TABLE lac_play (
  id         TEXT NOT NULL PRIMARY KEY,
  family_id  TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  child_id   TEXT NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  key        TEXT NOT NULL CHECK (length(key) <= 160),
  game_id    TEXT CHECK (game_id IS NULL OR length(game_id) <= 80),
  brain      TEXT NOT NULL CHECK (length(brain) <= 40),
  level      INTEGER NOT NULL CHECK (level >= 1 AND level <= 5),
  puzzles    INTEGER,
  at         INTEGER NOT NULL,
  UNIQUE (child_id, key)
);
CREATE TRIGGER lac_play_family BEFORE INSERT ON lac_play
WHEN NOT EXISTS (SELECT 1 FROM children WHERE id = NEW.child_id AND family_id = NEW.family_id)
BEGIN SELECT RAISE(ABORT, 'child_family_mismatch'); END;
CREATE TRIGGER lac_play_owner BEFORE UPDATE OF family_id, child_id ON lac_play
BEGIN SELECT RAISE(ABORT, 'child_family_mismatch'); END;
