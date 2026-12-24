-- docs/30: luồng của bé. Lời đáp có sẵn của ba mẹ, dấu "chưa mở" của con, và ai chọn việc.
ALTER TABLE journal_entries ADD COLUMN parent_reply TEXT CHECK (parent_reply IS NULL OR parent_reply IN ('thuong','cam_on','tu_hao','noi_chuyen'));
ALTER TABLE journal_entries ADD COLUMN child_unread INTEGER NOT NULL DEFAULT 0;
ALTER TABLE tasks ADD COLUMN origin TEXT NOT NULL DEFAULT 'parent' CHECK (origin IN ('parent','child'));
