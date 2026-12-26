CREATE TABLE private_diary_entries (
  id TEXT PRIMARY KEY,
  family_id TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  child_id TEXT NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  text TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE INDEX idx_private_diary_child ON private_diary_entries(family_id, child_id, created_at);
CREATE INDEX idx_private_diary_expiry ON private_diary_entries(expires_at);
