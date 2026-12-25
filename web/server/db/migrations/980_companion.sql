-- docs/33: "Chơi với Lạc". Hai mục đích đồng ý mới, mặc định TẮT: companion (Lạc nhớ khi chơi), companion_ai (AI viết lời).
-- Như 940: SQLite không sửa được CHECK nên dựng lại consents (không bảng nào tham chiếu tới nó).
CREATE TABLE consents_new (
  child_id   TEXT NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  purpose    TEXT NOT NULL CHECK (purpose IN ('guidance','photo','learning_profile','growth_journal','companion','companion_ai')),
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
  SELECT c.id, p.purpose, 0, 1, c.created_at, 'system' FROM children c, (SELECT 'companion' AS purpose UNION ALL SELECT 'companion_ai') p;

-- Chỉ truyện, câu đố và vài điều con thích. Không có chỗ cho tâm sự (noi-voi-lac, tap-noi bị từ chối ở dịch vụ).
CREATE TABLE companion_runs (
  family_id  TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  child_id   TEXT NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  script     TEXT NOT NULL CHECK (length(script) BETWEEN 1 AND 80),
  state      TEXT NOT NULL CHECK (length(state) <= 24000),
  done       INTEGER NOT NULL DEFAULT 0 CHECK (done IN (0,1)),
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (child_id, script)
);
CREATE TABLE companion_games (
  family_id  TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  child_id   TEXT NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  game       TEXT NOT NULL CHECK (game IN ('doan-vat','cau-do','noi-tu','that-hay-bia')),
  state      TEXT NOT NULL CHECK (length(state) <= 16000),
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (child_id, game)
);
CREATE TABLE companion_memory (
  family_id  TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  child_id   TEXT NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  key        TEXT NOT NULL CHECK (key IN ('con_vat','mau','mon_an','tro_choi','ten_nhan_vat')),
  value      TEXT NOT NULL CHECK (length(value) BETWEEN 1 AND 40),
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (child_id, key)
);
-- Một lời hẹn mỗi bé: chỉ mã và ngày được hỏi lại.
CREATE TABLE companion_follow_up (
  family_id  TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  child_id   TEXT NOT NULL PRIMARY KEY REFERENCES children(id) ON DELETE CASCADE,
  code       TEXT NOT NULL CHECK (length(code) BETWEEN 1 AND 30),
  due_on     TEXT NOT NULL CHECK (due_on GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]')
);

CREATE TRIGGER companion_runs_family BEFORE INSERT ON companion_runs
WHEN NOT EXISTS (SELECT 1 FROM children WHERE id = NEW.child_id AND family_id = NEW.family_id)
BEGIN SELECT RAISE(ABORT, 'child_family_mismatch'); END;
CREATE TRIGGER companion_games_family BEFORE INSERT ON companion_games
WHEN NOT EXISTS (SELECT 1 FROM children WHERE id = NEW.child_id AND family_id = NEW.family_id)
BEGIN SELECT RAISE(ABORT, 'child_family_mismatch'); END;
CREATE TRIGGER companion_memory_family BEFORE INSERT ON companion_memory
WHEN NOT EXISTS (SELECT 1 FROM children WHERE id = NEW.child_id AND family_id = NEW.family_id)
BEGIN SELECT RAISE(ABORT, 'child_family_mismatch'); END;
CREATE TRIGGER companion_follow_up_family BEFORE INSERT ON companion_follow_up
WHEN NOT EXISTS (SELECT 1 FROM children WHERE id = NEW.child_id AND family_id = NEW.family_id)
BEGIN SELECT RAISE(ABORT, 'child_family_mismatch'); END;
