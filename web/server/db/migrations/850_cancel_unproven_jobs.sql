-- R4-06: migration 820 nhận diện job lịch sử bằng so sánh thời gian nên đồng hồ lệch có thể để lọt job legacy.
-- Bổ sung KHÔNG dựa thời gian: mọi job còn queued/running tại thời điểm nâng cấp này đều không chứng minh được phiên bản đồng ý ban đầu
-- (không có cờ bằng chứng riêng) nên bị hủy (hướng an toàn). Job tạo bằng mã mới sau đó gắn purpose_version thật lúc enqueue.
UPDATE purpose_jobs SET status = 'cancelled', purpose_version = 0 WHERE status IN ('queued','running');
