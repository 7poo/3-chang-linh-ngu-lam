-- Danh tính: gia đình, phụ huynh, trẻ, phiên, đồng ý theo mục đích.
CREATE TABLE families (
  id           TEXT PRIMARY KEY,
  name         TEXT NOT NULL,
  access_epoch INTEGER NOT NULL DEFAULT 1,
  is_demo      INTEGER NOT NULL DEFAULT 0,
  created_at   INTEGER NOT NULL
);

CREATE TABLE parents (
  id              TEXT PRIMARY KEY,
  family_id       TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  login           TEXT NOT NULL UNIQUE,
  pin_hash        TEXT NOT NULL,
  failed_attempts INTEGER NOT NULL DEFAULT 0,
  locked_until    INTEGER NOT NULL DEFAULT 0,
  created_at      INTEGER NOT NULL
);

CREATE TABLE parent_sessions (
  id           TEXT PRIMARY KEY,
  parent_id    TEXT NOT NULL REFERENCES parents(id) ON DELETE CASCADE,
  family_id    TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  access_epoch INTEGER NOT NULL,
  created_at   INTEGER NOT NULL,
  expires_at   INTEGER NOT NULL,
  revoked_at   INTEGER
);

CREATE TABLE children (
  id           TEXT PRIMARY KEY,
  family_id    TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  nickname     TEXT NOT NULL,
  age          INTEGER NOT NULL CHECK (age BETWEEN 8 AND 12),
  access_epoch INTEGER NOT NULL DEFAULT 1,
  created_at   INTEGER NOT NULL
);
CREATE INDEX idx_children_family ON children(family_id);

CREATE TABLE child_sessions (
  id             TEXT PRIMARY KEY,
  child_id       TEXT NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  family_id      TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  created_by     TEXT NOT NULL,
  purposes       TEXT NOT NULL,
  access_epoch   INTEGER NOT NULL,
  created_at     INTEGER NOT NULL,
  expires_at     INTEGER NOT NULL,
  revoked_at     INTEGER,
  revoked_reason TEXT
);
CREATE INDEX idx_child_sessions_child ON child_sessions(child_id);

CREATE TABLE consents (
  child_id   TEXT NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  purpose    TEXT NOT NULL CHECK (purpose IN ('guidance','photo','learning_profile')),
  granted    INTEGER NOT NULL DEFAULT 0,
  version    INTEGER NOT NULL DEFAULT 1,
  updated_at INTEGER NOT NULL,
  updated_by TEXT NOT NULL,
  PRIMARY KEY (child_id, purpose)
);
