-- Task: giao việc, bước, sự kiện (ghi cùng giao dịch), khóa gửi lại.
CREATE TABLE tasks (
  id         TEXT PRIMARY KEY,
  family_id  TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  child_id   TEXT NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  title      TEXT NOT NULL,
  kind       TEXT NOT NULL CHECK (kind IN ('hoc','cap')),
  status     TEXT NOT NULL CHECK (status IN ('draft','assigned','in_progress','child_reported_done','parent_confirmed','cancelled')),
  needs_help INTEGER NOT NULL DEFAULT 0,
  paused     INTEGER NOT NULL DEFAULT 0,
  due_date   TEXT NOT NULL,
  version    INTEGER NOT NULL DEFAULT 1,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX idx_tasks_family_child ON tasks(family_id, child_id, due_date);

CREATE TABLE task_steps (
  task_id  TEXT NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  id       TEXT NOT NULL,
  position INTEGER NOT NULL,
  label    TEXT NOT NULL,
  hint     TEXT NOT NULL DEFAULT '',
  done     INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (task_id, id)
);

CREATE TABLE task_events (
  id            TEXT PRIMARY KEY,
  task_id       TEXT NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  family_id     TEXT NOT NULL,
  child_id      TEXT NOT NULL,
  actor         TEXT NOT NULL CHECK (actor IN ('parent','child')),
  type          TEXT NOT NULL,
  detail        TEXT,
  version_after INTEGER NOT NULL,
  at            INTEGER NOT NULL
);
CREATE INDEX idx_task_events_task ON task_events(task_id, at);
CREATE INDEX idx_task_events_child_at ON task_events(family_id, child_id, at);

CREATE TABLE task_idempotency (
  family_id    TEXT NOT NULL,
  key          TEXT NOT NULL,
  child_id     TEXT NOT NULL,
  request_hash TEXT NOT NULL,
  task_id      TEXT,
  response     TEXT NOT NULL,
  created_at   INTEGER NOT NULL,
  PRIMARY KEY (family_id, key)
);
