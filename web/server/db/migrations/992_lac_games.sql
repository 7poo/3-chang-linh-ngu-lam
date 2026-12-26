-- docs/38: trò chơi bé tự dựng ở Xưởng. Thuộc quyền companion: thu hồi, "Quên hết" và xóa hồ sơ đều xóa (server/companion/purge.ts).
-- Chỉ lưu GameSpec và SVG đã làm sạch lại ở máy chủ. Không lưu lời bé nói. Tối đa 12 trò mỗi bé (mã bỏ trò cũ nhất).
CREATE TABLE lac_games (
  id         TEXT NOT NULL PRIMARY KEY,
  family_id  TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  child_id   TEXT NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  spec       TEXT NOT NULL CHECK (length(spec) <= 8000),
  sprites    TEXT NOT NULL CHECK (length(sprites) <= 220000),
  best       INTEGER NOT NULL CHECK (best >= 0 AND best <= 1000000),
  plays      INTEGER NOT NULL CHECK (plays >= 0),
  updated_at INTEGER NOT NULL
);
CREATE INDEX lac_games_child ON lac_games (child_id, updated_at);

CREATE TRIGGER lac_games_family BEFORE INSERT ON lac_games
WHEN NOT EXISTS (SELECT 1 FROM children WHERE id = NEW.child_id AND family_id = NEW.family_id)
BEGIN SELECT RAISE(ABORT, 'child_family_mismatch'); END;
CREATE TRIGGER lac_games_owner BEFORE UPDATE OF family_id, child_id ON lac_games
BEGIN SELECT RAISE(ABORT, 'child_family_mismatch'); END;
