-- R3-02: migration 810 đã gán purpose_version của job cũ bằng phiên bản đồng ý HIỆN TẠI, nên job tạo ở epoch/phiên bản cũ trông như hợp lệ.
-- Không chứng minh được phiên bản đồng ý ban đầu thì không được sống: job được tạo trước khi 810 áp dụng (giá trị suy ra) hoặc lệch epoch hiện tại
-- bị hủy và đánh dấu purpose_version = 0 (isJobLive coi version <= 0 là không có bằng chứng).
UPDATE purpose_jobs SET status = 'cancelled', updated_at = CAST(strftime('%s','now') AS INTEGER) * 1000
 WHERE status IN ('queued','running')
   AND (purpose_version <= 0
        OR created_at <= COALESCE((SELECT applied_at FROM schema_migrations WHERE version = 810), 0)
        OR access_epoch <> (SELECT ch.access_epoch FROM children ch WHERE ch.id = purpose_jobs.child_id));
UPDATE purpose_jobs SET purpose_version = 0
 WHERE created_at <= COALESCE((SELECT applied_at FROM schema_migrations WHERE version = 810), 0);
