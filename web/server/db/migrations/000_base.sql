-- Nền: bảng meta. Bảng schema_migrations do migrate() tự tạo.
CREATE TABLE app_meta (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
INSERT INTO app_meta (key, value) VALUES ('schema_family', 'lac-web');
