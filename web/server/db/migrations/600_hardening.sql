-- Sửa lỗi đánh giá độc lập: trẻ đang/đã xóa (BL-01). Không xóa dòng children để giữ khóa ngoại của yêu cầu xóa và sổ cái;
-- hồ sơ được ẩn danh và mọi đường cấp phiên đều bỏ qua trẻ có deleting_at.
ALTER TABLE children ADD COLUMN deleting_at INTEGER;
ALTER TABLE children ADD COLUMN deleted_at INTEGER;
