-- docs/31 phần C: soạn cặp theo thời khóa biểu. Môn theo thứ (1 = Thứ 2 ... 6 = Thứ 7) và các món đã cho vào cặp cho MỘT ngày (chỉ cần ngày mai).
-- Mảng rỗng nghĩa là hôm đó không học; không có dòng nghĩa là chưa chọn môn.
CREATE TABLE bag_days (
  family_id  TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  child_id   TEXT NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  weekday    INTEGER NOT NULL CHECK (weekday BETWEEN 1 AND 6),
  subjects   TEXT NOT NULL,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (child_id, weekday)
);
CREATE TABLE bag_packed (
  family_id  TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  child_id   TEXT NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  for_date   TEXT NOT NULL,
  items      TEXT NOT NULL,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (child_id)
);
