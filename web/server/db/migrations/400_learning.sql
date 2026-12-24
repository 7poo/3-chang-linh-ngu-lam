-- B17b: bằng chứng học tập theo từng bước (ĐỀ XUẤT, chờ duyệt chuyên môn). Chỉ dữ liệu giả khi thử.
-- problem_version_id là chuỗi mờ do module khác cấp. Khóa ghép (family_id, child_id, id) giữ cùng phạm vi.
CREATE TABLE lrn_state (
  family_id      TEXT NOT NULL,
  child_id       TEXT NOT NULL PRIMARY KEY REFERENCES children(id) ON DELETE CASCADE,
  evidence_epoch INTEGER NOT NULL DEFAULT 0,
  updated_at     INTEGER NOT NULL
);

CREATE TABLE lrn_problem_versions (
  id                 TEXT PRIMARY KEY,
  family_id          TEXT NOT NULL,
  child_id           TEXT NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  problem_version_id TEXT NOT NULL,
  session_id         TEXT NOT NULL,
  source             TEXT NOT NULL CHECK (source IN ('bank','photo','text')),
  item_key           TEXT NOT NULL,
  variant_group      TEXT NOT NULL,
  status             TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','superseded','excluded')),
  reason_code        TEXT,
  created_at         INTEGER NOT NULL,
  expires_at         INTEGER NOT NULL,
  UNIQUE (family_id, child_id, id),
  UNIQUE (family_id, child_id, problem_version_id)
);
CREATE TRIGGER lrn_pv_scope BEFORE INSERT ON lrn_problem_versions
WHEN NOT EXISTS (SELECT 1 FROM children WHERE id = NEW.child_id AND family_id = NEW.family_id)
BEGIN SELECT RAISE(ABORT, 'lrn: child không thuộc family'); END;

CREATE TABLE lrn_opportunities (
  id          TEXT PRIMARY KEY,
  family_id   TEXT NOT NULL,
  child_id    TEXT NOT NULL,
  pv_id       TEXT NOT NULL,
  step_key    TEXT NOT NULL,
  indicator   TEXT NOT NULL,
  track_id    TEXT NOT NULL,
  step_d      TEXT,
  status      TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','closed')),
  presented_at INTEGER NOT NULL,
  closed_at   INTEGER,
  UNIQUE (family_id, child_id, id),
  UNIQUE (family_id, child_id, pv_id, step_key),
  FOREIGN KEY (family_id, child_id, pv_id) REFERENCES lrn_problem_versions(family_id, child_id, id) ON DELETE CASCADE
);

CREATE TABLE lrn_attempts (
  id                TEXT PRIMARY KEY,
  family_id         TEXT NOT NULL,
  child_id          TEXT NOT NULL,
  opportunity_id    TEXT NOT NULL,
  attempt_no        INTEGER NOT NULL CHECK (attempt_no >= 1),
  client_action_id  TEXT NOT NULL,
  payload_hash      TEXT NOT NULL,
  event_seq         INTEGER,
  support_event_seq INTEGER,
  outcome           TEXT NOT NULL CHECK (outcome IN ('correct','incorrect','unscorable')),
  support_before    TEXT NOT NULL CHECK (support_before IN ('none','orientation','concrete_hint','worked_example','explained_solution')),
  scored_at         INTEGER NOT NULL,
  UNIQUE (family_id, child_id, id),
  UNIQUE (family_id, child_id, client_action_id),
  UNIQUE (family_id, child_id, opportunity_id, attempt_no),
  FOREIGN KEY (family_id, child_id, opportunity_id) REFERENCES lrn_opportunities(family_id, child_id, id) ON DELETE CASCADE
);

CREATE TABLE lrn_observations (
  id                 TEXT PRIMARY KEY,
  family_id          TEXT NOT NULL,
  child_id           TEXT NOT NULL,
  opportunity_id     TEXT NOT NULL,
  revision           INTEGER NOT NULL CHECK (revision >= 1),
  supersedes_id      TEXT,
  is_current         INTEGER NOT NULL DEFAULT 1 CHECK (is_current IN (0,1)),
  source             TEXT NOT NULL CHECK (source IN ('valid_bank','supporting')),
  validity_status    TEXT NOT NULL CHECK (validity_status IN ('valid','review','excluded')),
  reason_code        TEXT,
  indicator          TEXT NOT NULL,
  track_id           TEXT NOT NULL,
  item_key           TEXT NOT NULL,
  variant_group      TEXT NOT NULL,
  initial_attempt_id TEXT,
  post_attempt_id    TEXT,
  initial_outcome    TEXT NOT NULL CHECK (initial_outcome IN ('correct','incorrect','unobserved')),
  post_outcome       TEXT NOT NULL CHECK (post_outcome IN ('correct','incorrect','unobserved')),
  support_level      TEXT NOT NULL CHECK (support_level IN ('none','orientation','concrete_hint','worked_example','explained_solution')),
  observed_at        INTEGER NOT NULL,
  local_day          TEXT NOT NULL,
  timezone           TEXT NOT NULL,
  expires_at         INTEGER NOT NULL,
  UNIQUE (family_id, child_id, id),
  UNIQUE (family_id, child_id, opportunity_id, revision),
  FOREIGN KEY (family_id, child_id, opportunity_id) REFERENCES lrn_opportunities(family_id, child_id, id) ON DELETE CASCADE,
  FOREIGN KEY (family_id, child_id, initial_attempt_id) REFERENCES lrn_attempts(family_id, child_id, id) ON DELETE CASCADE,
  FOREIGN KEY (family_id, child_id, post_attempt_id) REFERENCES lrn_attempts(family_id, child_id, id) ON DELETE CASCADE
);
CREATE UNIQUE INDEX lrn_obs_one_current ON lrn_observations(family_id, child_id, opportunity_id) WHERE is_current = 1;
CREATE INDEX lrn_obs_read ON lrn_observations(family_id, child_id, track_id, validity_status, observed_at DESC, id);

CREATE TABLE lrn_disputes (
  id               TEXT PRIMARY KEY,
  family_id        TEXT NOT NULL,
  child_id         TEXT NOT NULL,
  observation_id   TEXT NOT NULL,
  action_request_id TEXT NOT NULL,
  reason_code      TEXT NOT NULL,
  status           TEXT NOT NULL DEFAULT 'review_pending' CHECK (status IN ('review_pending','reinstated','excluded')),
  opened_at        INTEGER NOT NULL,
  resolved_at      INTEGER,
  UNIQUE (family_id, child_id, action_request_id),
  FOREIGN KEY (family_id, child_id, observation_id) REFERENCES lrn_observations(family_id, child_id, id) ON DELETE CASCADE
);

CREATE TABLE lrn_snapshots (
  id             TEXT PRIMARY KEY,
  family_id      TEXT NOT NULL,
  child_id       TEXT NOT NULL,
  track_id       TEXT NOT NULL,
  rule_version   TEXT NOT NULL,
  evidence_epoch INTEGER NOT NULL,
  as_of          INTEGER NOT NULL,
  window_start   INTEGER NOT NULL,
  n INTEGER NOT NULL, c INTEGER NOT NULL, r INTEGER NOT NULL, a INTEGER NOT NULL,
  distinct_items INTEGER NOT NULL,
  distinct_days  INTEGER NOT NULL,
  status         TEXT NOT NULL CHECK (status IN ('insufficient_evidence','demonstrated_recently','practicing')),
  reason_code    TEXT NOT NULL,
  next_review_day TEXT,
  expires_at     INTEGER NOT NULL,
  CHECK (c >= 0 AND c <= n AND r <= n - c),
  UNIQUE (family_id, child_id, id),
  UNIQUE (family_id, child_id, track_id, rule_version, evidence_epoch, as_of),
  FOREIGN KEY (child_id) REFERENCES children(id) ON DELETE CASCADE
);

CREATE TABLE lrn_snapshot_sources (
  family_id      TEXT NOT NULL,
  child_id       TEXT NOT NULL,
  snapshot_id    TEXT NOT NULL,
  observation_id TEXT NOT NULL,
  role           TEXT NOT NULL CHECK (role IN ('counted','context')),
  PRIMARY KEY (family_id, child_id, snapshot_id, observation_id),
  FOREIGN KEY (family_id, child_id, snapshot_id) REFERENCES lrn_snapshots(family_id, child_id, id) ON DELETE CASCADE,
  FOREIGN KEY (family_id, child_id, observation_id) REFERENCES lrn_observations(family_id, child_id, id) ON DELETE CASCADE
);
