-- N-04: job gắn với phiên bản đồng ý của đúng mục đích lúc tạo; thu hồi rồi cấp lại làm version đổi nên job cũ không sống lại.
ALTER TABLE purpose_jobs ADD COLUMN purpose_version INTEGER NOT NULL DEFAULT 0;
UPDATE purpose_jobs SET purpose_version = COALESCE((SELECT c.version FROM consents c WHERE c.child_id = purpose_jobs.child_id AND c.purpose = purpose_jobs.purpose), 0);
-- N-12: token sở hữu lượt xử lý yêu cầu xóa; chỉ worker đang giữ token mới được ghi trạng thái.
ALTER TABLE deletion_requests ADD COLUMN run_token TEXT;
-- N-05: mã bài trong kho do server cấp khi tạo đề (không suy từ nội dung trùng).
ALTER TABLE problem_versions ADD COLUMN bank_item_id TEXT;
