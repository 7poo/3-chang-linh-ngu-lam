-- Tài khoản riêng của bé (đăng nhập bằng tên đăng nhập + PIN ngắn trên thiết bị của bé), độc lập với tài khoản phụ huynh.
-- Phụ huynh tạo/đặt lại PIN/tạm khóa/xóa; bé không tự đổi gì. Phiên sinh ra vẫn là child_sessions (role=child), không bao giờ là phụ huynh.
CREATE TABLE child_accounts (
  child_id        TEXT PRIMARY KEY REFERENCES children(id) ON DELETE CASCADE,
  family_id       TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  login           TEXT NOT NULL UNIQUE,          -- chữ thường, duy nhất toàn hệ thống
  pin_hash        TEXT NOT NULL,                 -- scrypt như PIN phụ huynh, không lưu rõ
  disabled        INTEGER NOT NULL DEFAULT 0,
  session_minutes INTEGER NOT NULL DEFAULT 30,
  failed_attempts INTEGER NOT NULL DEFAULT 0,
  locked_until    INTEGER NOT NULL DEFAULT 0,
  created_at      INTEGER NOT NULL,
  pin_changed_at  INTEGER NOT NULL
);
CREATE INDEX idx_child_accounts_family ON child_accounts(family_id);

-- Đếm lần đăng nhập SAI theo IP để giới hạn tốc độ (không chứa tên đăng nhập hay PIN).
CREATE TABLE child_login_attempts (
  id  INTEGER PRIMARY KEY AUTOINCREMENT,
  key TEXT NOT NULL,
  at  INTEGER NOT NULL
);
CREATE INDEX idx_child_login_attempts_key ON child_login_attempts(key, at);

-- Phiên trẻ sinh từ đăng nhập tài khoản bé (để liệt kê "máy của con đang đăng nhập").
ALTER TABLE child_sessions ADD COLUMN via_account INTEGER NOT NULL DEFAULT 0;
CREATE INDEX idx_child_sessions_account ON child_sessions(child_id, via_account);
