-- M-01: sự kiện phiên có khóa gửi lại. Cùng (phiên, khóa) chỉ ghi một sự kiện và trả lại seq cũ.
ALTER TABLE study_events ADD COLUMN idempotency_key TEXT;
CREATE UNIQUE INDEX study_events_idem ON study_events(session_id, idempotency_key) WHERE idempotency_key IS NOT NULL;
