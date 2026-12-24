-- B13a: sổ cái đồng ý (chỉ thêm), hàng đợi job theo mục đích, yêu cầu xóa, audit tối thiểu.
CREATE TABLE consent_ledger (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  family_id      TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  child_id       TEXT NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  purpose        TEXT NOT NULL,
  status         TEXT NOT NULL CHECK (status IN ('granted','revoked')),
  policy_version TEXT NOT NULL,
  sequence       INTEGER NOT NULL,
  actor_session  TEXT NOT NULL,
  created_at     INTEGER NOT NULL,
  UNIQUE (child_id, purpose, sequence)
);
CREATE TRIGGER consent_ledger_append_only BEFORE UPDATE ON consent_ledger
BEGIN SELECT RAISE(ABORT, 'ledger_append_only'); END;

CREATE TABLE purpose_jobs (
  id           TEXT PRIMARY KEY,
  family_id    TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  child_id     TEXT NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  purpose      TEXT NOT NULL,
  kind         TEXT NOT NULL,
  status       TEXT NOT NULL CHECK (status IN ('queued','running','done','cancelled')),
  access_epoch INTEGER NOT NULL,
  created_at   INTEGER NOT NULL,
  updated_at   INTEGER NOT NULL
);
CREATE INDEX idx_purpose_jobs_child ON purpose_jobs(child_id, status);

CREATE TABLE deletion_requests (
  id              TEXT PRIMARY KEY,
  family_id       TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  child_id        TEXT NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  scope           TEXT NOT NULL CHECK (scope IN ('child_all','learning_profile','media')),
  status          TEXT NOT NULL CHECK (status IN ('pending','running','partial','failed','done')),
  attempts        INTEGER NOT NULL DEFAULT 0,
  requested_by    TEXT NOT NULL,
  idempotency_key TEXT,
  created_at      INTEGER NOT NULL,
  updated_at      INTEGER NOT NULL,
  completed_at    INTEGER
);
CREATE UNIQUE INDEX idx_deletion_idem ON deletion_requests(family_id, idempotency_key) WHERE idempotency_key IS NOT NULL;
CREATE UNIQUE INDEX idx_deletion_active ON deletion_requests(child_id, scope) WHERE status <> 'done';

CREATE TABLE deletion_steps (
  request_id    TEXT NOT NULL REFERENCES deletion_requests(id) ON DELETE CASCADE,
  step          TEXT NOT NULL,
  status        TEXT NOT NULL CHECK (status IN ('pending','running','done','failed','unconfirmed')),
  deleted_count INTEGER NOT NULL DEFAULT 0,
  attempts      INTEGER NOT NULL DEFAULT 0,
  error_code    TEXT,
  updated_at    INTEGER NOT NULL,
  PRIMARY KEY (request_id, step)
);

-- Audit tối thiểu: hành động và tham chiếu, không chứa nội dung của trẻ.
CREATE TABLE consent_audit (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  family_id  TEXT NOT NULL,
  child_id   TEXT NOT NULL,
  action     TEXT NOT NULL,
  ref        TEXT,
  actor      TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
