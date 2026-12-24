-- R7-01..R7-03: mọi ĐƯỜNG ĐỌC bằng chứng đi qua một phạm vi duy nhất (view evidence_in_scope*): grant đang mở của trẻ VÀ thế hệ hiện hành.
-- Phiên bản đề và cơ hội học gắn grant lúc tạo: thu hồi rồi cấp lại sinh cơ hội mới, không dùng lại id cũ.
-- R8-06: khóa ngoại con thiếu chỉ mục khiến mỗi lần xóa một lần thử/quan sát quét toàn bảng con (đo được: gần bậc hai, 20 000 quan sát mất ~50 giây).
-- Chỉ mục này cũng là bắt buộc cho xóa dữ liệu (purge) lúc chạy thật.
CREATE INDEX IF NOT EXISTS lrn_obs_initial_att ON lrn_observations(family_id, child_id, initial_attempt_id);
CREATE INDEX IF NOT EXISTS lrn_obs_post_att ON lrn_observations(family_id, child_id, post_attempt_id);
CREATE INDEX IF NOT EXISTS lrn_disputes_obs ON lrn_disputes(family_id, child_id, observation_id);
CREATE INDEX IF NOT EXISTS lrn_sources_obs ON lrn_snapshot_sources(family_id, child_id, observation_id);
ALTER TABLE lrn_problem_versions ADD COLUMN grant_id TEXT;
ALTER TABLE lrn_opportunities ADD COLUMN grant_id TEXT;
-- R10-04: phiên học NGUỒN ghi trực tiếp trên từng lần thử (trước đây suy từ lrn_problem_versions.session_id, sai khi hai phiên dùng chung đề).
ALTER TABLE lrn_attempts ADD COLUMN session_id TEXT;
-- R11-03: nguồn gốc suy ra được ghi lại bất biến cho MỌI lần thử lịch sử, kể cả dòng trùng bị bỏ nhãn session_id bên dưới (không mất truy vết).
ALTER TABLE lrn_attempts ADD COLUMN source_session_hint TEXT;
UPDATE lrn_attempts SET session_id = (SELECT pv.session_id FROM lrn_opportunities o JOIN lrn_problem_versions pv ON pv.id = o.pv_id WHERE o.id = lrn_attempts.opportunity_id)
  WHERE event_seq IS NOT NULL;
UPDATE lrn_attempts SET source_session_hint = session_id WHERE session_id IS NOT NULL;
-- Dữ liệu lịch sử đã trùng (cùng cơ hội, phiên, sự kiện): giữ dòng đầu (rowid nhỏ nhất, tất định), các dòng sau bỏ nhãn session_id (nguồn vẫn còn ở source_session_hint) (không còn bị coi là cùng sự kiện) để chỉ mục duy nhất tạo được.
UPDATE lrn_attempts SET session_id = NULL WHERE session_id IS NOT NULL AND rowid NOT IN (
  SELECT MIN(rowid) FROM lrn_attempts WHERE session_id IS NOT NULL AND event_seq IS NOT NULL GROUP BY opportunity_id, session_id, event_seq);
CREATE UNIQUE INDEX lrn_attempts_event_once ON lrn_attempts(opportunity_id, session_id, event_seq) WHERE session_id IS NOT NULL AND event_seq IS NOT NULL;

-- Điền grant cho cơ hội: từ quan sát hiện hành (nếu có), nếu không thì từ lần thử đầu có grant. Không có bằng chứng grant thì giữ NULL (ngoài phạm vi).
-- R8-06: dựng bảng tạm có khóa chính một lần quét rồi UPDATE ... FROM (tra khóa chính), thay cho truy vấn con tương quan quét lại bảng cho từng dòng.
CREATE TEMP TABLE _og (oid TEXT PRIMARY KEY, gid TEXT NOT NULL) WITHOUT ROWID;
INSERT INTO _og (oid, gid) SELECT opportunity_id, grant_id FROM lrn_observations WHERE is_current = 1 AND grant_id IS NOT NULL
  ON CONFLICT(oid) DO NOTHING;
INSERT INTO _og (oid, gid) SELECT opportunity_id, grant_id FROM (
    SELECT opportunity_id, grant_id, ROW_NUMBER() OVER (PARTITION BY opportunity_id ORDER BY attempt_no) AS rn FROM lrn_attempts WHERE grant_id IS NOT NULL
  ) WHERE rn = 1
  ON CONFLICT(oid) DO NOTHING;
UPDATE lrn_opportunities SET grant_id = _og.gid FROM _og WHERE _og.oid = lrn_opportunities.id;
DROP TABLE _og;

-- R8-01: một phiên bản đề lịch sử có thể chứa cơ hội của NHIỀU grant. Tách theo grant: mỗi (phiên bản đề, grant) có một dòng riêng.
-- Dòng gốc giữ cho grant đang mở (nếu có, nếu không thì grant nhỏ nhất); các grant còn lại nhận bản sao đã "nghỉ hưu" (problem_version_id gắn #retired:<id>,
-- cùng quy ước với recordObservation) và cơ hội của grant đó được chuyển sang bản sao, nên quan hệ cha-con luôn cùng grant.
CREATE TEMP TABLE _pvg (pv_id TEXT NOT NULL, grant_id TEXT NOT NULL, keep INTEGER NOT NULL DEFAULT 0, new_id TEXT, PRIMARY KEY (pv_id, grant_id)) WITHOUT ROWID;
INSERT INTO _pvg (pv_id, grant_id) SELECT DISTINCT pv_id, grant_id FROM lrn_opportunities WHERE grant_id IS NOT NULL;
UPDATE _pvg SET keep = 1 WHERE (pv_id, grant_id) IN (
  SELECT pv_id, grant_id FROM (
    SELECT x.pv_id, x.grant_id, ROW_NUMBER() OVER (PARTITION BY x.pv_id ORDER BY (g.closed_at IS NULL) DESC, x.grant_id) AS rn
    FROM _pvg x LEFT JOIN learning_grants g ON g.id = x.grant_id
  ) WHERE rn = 1);
UPDATE _pvg SET new_id = lower(hex(randomblob(16))) WHERE keep = 0;
INSERT INTO lrn_problem_versions (id, family_id, child_id, problem_version_id, session_id, source, item_key, variant_group, status, reason_code, created_at, expires_at, grant_id)
  SELECT x.new_id, pv.family_id, pv.child_id, pv.problem_version_id || '#retired:' || x.new_id, pv.session_id, pv.source, pv.item_key, pv.variant_group, pv.status, pv.reason_code, pv.created_at, pv.expires_at, x.grant_id
  FROM _pvg x JOIN lrn_problem_versions pv ON pv.id = x.pv_id WHERE x.keep = 0;
UPDATE lrn_opportunities SET pv_id = _pvg.new_id FROM _pvg WHERE _pvg.keep = 0 AND _pvg.pv_id = lrn_opportunities.pv_id AND _pvg.grant_id = lrn_opportunities.grant_id;
UPDATE lrn_problem_versions SET grant_id = _pvg.grant_id FROM _pvg WHERE _pvg.keep = 1 AND _pvg.pv_id = lrn_problem_versions.id;
DROP TABLE _pvg;

-- R7-03: dữ liệu dẫn xuất mồ côi (phiên nguồn đã mất VÀ không thuộc grant đang mở) bị xóa. Bằng chứng hợp lệ của grant mở được giữ.
-- Dọn theo CƠ HỘI (sau khi đã tách theo grant): cơ hội mà phiên nguồn đã mất VÀ grant của nó không phải grant đang mở (hoặc NULL).
CREATE TEMP TABLE _orphan_opp (id TEXT PRIMARY KEY) WITHOUT ROWID;
INSERT INTO _orphan_opp (id) SELECT op.id FROM lrn_opportunities op JOIN lrn_problem_versions pv ON pv.id = op.pv_id
  WHERE NOT EXISTS (SELECT 1 FROM study_sessions ss WHERE ss.id = pv.session_id)
    AND NOT EXISTS (SELECT 1 FROM learning_grants g WHERE g.id = op.grant_id AND g.closed_at IS NULL);
CREATE TEMP TABLE _orphan_obs (id TEXT PRIMARY KEY) WITHOUT ROWID;
INSERT INTO _orphan_obs (id) SELECT ob.id FROM lrn_observations ob WHERE ob.opportunity_id IN (SELECT id FROM _orphan_opp);
DELETE FROM lrn_snapshot_sources WHERE observation_id IN (SELECT id FROM _orphan_obs);
DELETE FROM lrn_disputes WHERE observation_id IN (SELECT id FROM _orphan_obs);
DELETE FROM lrn_observations WHERE id IN (SELECT id FROM _orphan_obs);
DELETE FROM lrn_attempts WHERE opportunity_id IN (SELECT id FROM _orphan_opp);
DELETE FROM lrn_opportunities WHERE id IN (SELECT id FROM _orphan_opp);
DELETE FROM lrn_problem_versions WHERE NOT EXISTS (SELECT 1 FROM study_sessions ss WHERE ss.id = lrn_problem_versions.session_id)
  AND NOT EXISTS (SELECT 1 FROM learning_grants g WHERE g.id = lrn_problem_versions.grant_id AND g.closed_at IS NULL);
DROP TABLE _orphan_obs;
DROP TABLE _orphan_opp;
-- Ảnh chụp hồ sơ là dẫn xuất tổng hợp: bỏ để dựng lại từ phạm vi mới.
DELETE FROM lrn_snapshot_sources;
DELETE FROM lrn_snapshots;

-- Phạm vi bằng chứng: grant đang mở, cùng trẻ, thế hệ của quan sát = thế hệ của grant = thế hệ hiện hành, và cơ hội cùng grant.
CREATE VIEW evidence_in_scope_grants AS
  SELECT g.id AS grant_id, g.child_id, g.generation FROM learning_grants g
  WHERE g.closed_at IS NULL AND g.generation = COALESCE((SELECT e.generation FROM evidence_generations e WHERE e.child_id = g.child_id), 0);
CREATE VIEW evidence_in_scope_problem_versions AS
  SELECT pv.* FROM lrn_problem_versions pv JOIN evidence_in_scope_grants g ON g.grant_id = pv.grant_id AND g.child_id = pv.child_id;
CREATE VIEW evidence_in_scope_opportunities AS
  SELECT op.*, op.rowid AS seq FROM lrn_opportunities op JOIN evidence_in_scope_grants g ON g.grant_id = op.grant_id AND g.child_id = op.child_id
  JOIN evidence_in_scope_problem_versions pv ON pv.id = op.pv_id AND pv.child_id = op.child_id AND pv.grant_id = op.grant_id; -- R8-01: phiên bản đề cha phải cùng grant
CREATE VIEW evidence_in_scope_attempts AS
  SELECT a.* FROM lrn_attempts a JOIN evidence_in_scope_opportunities op ON op.id = a.opportunity_id AND op.grant_id = a.grant_id
  JOIN evidence_in_scope_grants g ON g.grant_id = a.grant_id AND g.generation = a.generation;
-- R9-01: quan sát còn phải chứng minh nguồn của TỪNG lần thử nó tham chiếu (initial/post): lần thử phải nằm trong phạm vi (cùng grant, thế hệ, cùng cơ hội).
-- Quan sát của G2 mà initial_attempt_id trỏ lần thử của G1 (đã thu hồi) bị loại, nên kết quả của quyền cũ không đóng góp vào hồ sơ hiện hành.
-- R10-01: kết quả lưu trên quan sát phải KHỚP lần thử nguồn: không có nguồn thì kết quả phải là 'unobserved'; có nguồn thì bằng đúng outcome của lần thử đó.
CREATE VIEW evidence_in_scope AS
  SELECT ob.*, ob.rowid AS seq FROM lrn_observations ob JOIN evidence_in_scope_opportunities op ON op.id = ob.opportunity_id AND op.grant_id = ob.grant_id
  JOIN evidence_in_scope_grants g ON g.grant_id = ob.grant_id AND g.generation = ob.generation
  WHERE ((ob.initial_attempt_id IS NULL AND ob.initial_outcome = 'unobserved') OR EXISTS (SELECT 1 FROM evidence_in_scope_attempts a WHERE a.id = ob.initial_attempt_id AND a.opportunity_id = ob.opportunity_id AND a.grant_id = ob.grant_id AND a.outcome = ob.initial_outcome))
    AND ((ob.post_attempt_id IS NULL AND ob.post_outcome = 'unobserved') OR EXISTS (SELECT 1 FROM evidence_in_scope_attempts a WHERE a.id = ob.post_attempt_id AND a.opportunity_id = ob.opportunity_id AND a.grant_id = ob.grant_id AND a.outcome = ob.post_outcome));
CREATE VIEW evidence_in_scope_disputes AS
  SELECT d.* FROM lrn_disputes d JOIN evidence_in_scope ob ON ob.id = d.observation_id;
