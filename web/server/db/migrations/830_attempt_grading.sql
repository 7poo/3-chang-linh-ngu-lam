-- R3-04: đáp án đã chấm gắn bất biến vào chính sự kiện attempt lúc tạo (không lưu đáp án thô, chỉ kết quả và băm có muối theo bước).
ALTER TABLE study_events ADD COLUMN graded_step TEXT;
ALTER TABLE study_events ADD COLUMN graded_outcome TEXT CHECK (graded_outcome IN ('correct','incorrect'));
ALTER TABLE study_events ADD COLUMN graded_hash TEXT;
