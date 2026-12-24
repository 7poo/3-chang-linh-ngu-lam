-- docs/28: nhật ký "Hành trình lớn lên". Mục đích đồng ý riêng growth_journal (mặc định tắt).
-- SQLite không sửa được CHECK nên dựng lại bảng consents (không bảng nào tham chiếu tới nó).
CREATE TABLE consents_new (
  child_id   TEXT NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  purpose    TEXT NOT NULL CHECK (purpose IN ('guidance','photo','learning_profile','growth_journal')),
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
-- Hồ sơ đã có: thêm mục đích mới ở trạng thái TẮT (đổi đồng ý chỉ cập nhật dòng có sẵn).
INSERT INTO consents (child_id, purpose, granted, version, updated_at, updated_by)
  SELECT id, 'growth_journal', 0, 1, created_at, 'system' FROM children;

CREATE TABLE journal_entries (
  id          TEXT PRIMARY KEY,
  family_id   TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  child_id    TEXT NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  author      TEXT NOT NULL CHECK (author IN ('parent','child')),
  kind        TEXT NOT NULL CHECK (kind IN ('moment','mood','reflection')),
  aspect      TEXT NOT NULL CHECK (aspect IN ('hoc_tap','tam_tu','ki_nang','so_thich','quan_he','suc_khoe')),
  topic       TEXT,
  mood        TEXT CHECK (mood IS NULL OR mood IN ('vui','hao_hung','binh_thuong','met','buon','lo')),
  text        TEXT NOT NULL DEFAULT '' CHECK (length(text) <= 280),
  ans_happy   TEXT NOT NULL DEFAULT '' CHECK (length(ans_happy) <= 280),
  ans_hard    TEXT NOT NULL DEFAULT '' CHECK (length(ans_hard) <= 280),
  ans_try     TEXT NOT NULL DEFAULT '' CHECK (length(ans_try) <= 280),
  marker      TEXT NOT NULL DEFAULT 'thuong' CHECK (marker IN ('thuong','cot_moc','con_kho')),
  visibility  TEXT NOT NULL DEFAULT 'parents' CHECK (visibility IN ('parents','shared')),
  happened_on TEXT NOT NULL CHECK (happened_on GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
  created_at  INTEGER NOT NULL,
  updated_at  INTEGER NOT NULL
);
CREATE INDEX idx_journal_child_day ON journal_entries(child_id, happened_on);
CREATE UNIQUE INDEX idx_journal_reflection_month ON journal_entries(child_id, substr(happened_on, 1, 7)) WHERE kind = 'reflection';
CREATE TRIGGER journal_child_family BEFORE INSERT ON journal_entries
WHEN NOT EXISTS (SELECT 1 FROM children WHERE id = NEW.child_id AND family_id = NEW.family_id)
BEGIN SELECT RAISE(ABORT, 'child_family_mismatch'); END;

-- Khóa gửi lại: chỉ băm yêu cầu và mã mục, không giữ nội dung.
CREATE TABLE journal_idempotency (
  family_id    TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  key          TEXT NOT NULL,
  child_id     TEXT NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  request_hash TEXT NOT NULL,
  entry_id     TEXT NOT NULL,
  created_at   INTEGER NOT NULL,
  PRIMARY KEY (family_id, key)
);

-- Môn học của việc "Học bài" (tùy chọn) và dấu "Con thích" do bé bấm.
ALTER TABLE tasks ADD COLUMN subject TEXT CHECK (subject IS NULL OR subject IN ('toan','tieng_viet','tieng_anh','khoa_hoc','lich_su_dia_li','tin_hoc','nghe_thuat','the_chat','mon_khac'));
ALTER TABLE tasks ADD COLUMN liked_at INTEGER;
