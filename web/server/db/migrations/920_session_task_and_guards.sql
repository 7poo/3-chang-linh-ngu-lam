-- docs/26 FIX-BE-03 (Vòng 2): trạng thái chống dò của luồng Hỏi bài xuống SQLite (bền qua khởi động lại) + khóa liên kết việc học.
-- Không đổi nội dung migration cũ. Mọi bảng mới gắn ON DELETE CASCADE vào study_sessions nên đi theo phiên khi xóa/hết hạn.

-- Việc học (task) mà phiên Hỏi bài này phục vụ. Vòng 3 mới nối vào giao diện; cột để sẵn để khỏi phải thêm migration thứ hai.
ALTER TABLE study_sessions ADD COLUMN task_id TEXT;
CREATE INDEX idx_study_sessions_task ON study_sessions(family_id, child_id, task_id);

-- Cửa sổ tốc độ THEO TOÀN PHIÊN (30 lần/60 giây): đổi bước hay sửa đề không làm reset giới hạn.
CREATE TABLE lesson_session_windows (
  session_id TEXT PRIMARY KEY REFERENCES study_sessions(id) ON DELETE CASCADE,
  times_json TEXT NOT NULL DEFAULT '[]',
  updated_at INTEGER NOT NULL
);

-- Số lần sai, đã giải đúng và số lần thử câu nhỏ theo phiên + phiên bản đề + bước (step_key 'quiz' giữ số lần thử câu nhỏ).
CREATE TABLE lesson_step_guards (
  session_id      TEXT NOT NULL REFERENCES study_sessions(id) ON DELETE CASCADE,
  problem_version INTEGER NOT NULL,
  step_key        TEXT NOT NULL,
  wrong_count     INTEGER NOT NULL DEFAULT 0,
  solved          INTEGER NOT NULL DEFAULT 0,
  quiz_tries      INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (session_id, problem_version, step_key)
);
