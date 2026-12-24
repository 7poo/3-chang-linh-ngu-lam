-- N-01: migration 600 chỉ thêm cột deleting_at/deleted_at nên hồ sơ có yêu cầu child_all từ phiên bản trước vẫn hiện sau nâng cấp.
-- Khôi phục trạng thái từ lịch sử deletion_requests: có yêu cầu child_all (bất kể trạng thái) thì hồ sơ đang xóa; yêu cầu done thì đã xóa và ẩn danh.
UPDATE children
SET deleting_at = COALESCE(deleting_at, (SELECT MIN(r.created_at) FROM deletion_requests r WHERE r.child_id = children.id AND r.scope = 'child_all'))
WHERE id IN (SELECT child_id FROM deletion_requests WHERE scope = 'child_all');

UPDATE children
SET deleted_at = COALESCE(deleted_at, (SELECT MAX(COALESCE(r.completed_at, r.updated_at)) FROM deletion_requests r WHERE r.child_id = children.id AND r.scope = 'child_all' AND r.status = 'done')),
    nickname = 'Đã xóa', age = 8, access_epoch = access_epoch + 1
WHERE id IN (SELECT child_id FROM deletion_requests WHERE scope = 'child_all' AND status = 'done');

UPDATE consents SET granted = 0, version = version + 1, updated_at = (SELECT deleting_at FROM children WHERE children.id = consents.child_id), updated_by = 'system'
WHERE granted = 1 AND child_id IN (SELECT id FROM children WHERE deleting_at IS NOT NULL);

UPDATE child_sessions SET revoked_at = COALESCE(revoked_at, (SELECT deleting_at FROM children WHERE children.id = child_sessions.child_id)),
    revoked_reason = COALESCE(revoked_reason, 'deletion_recovered')
WHERE revoked_at IS NULL AND child_id IN (SELECT id FROM children WHERE deleting_at IS NOT NULL);

UPDATE purpose_jobs SET status = 'cancelled', updated_at = (SELECT deleting_at FROM children WHERE children.id = purpose_jobs.child_id)
WHERE status IN ('queued','running') AND child_id IN (SELECT id FROM children WHERE deleting_at IS NOT NULL);
