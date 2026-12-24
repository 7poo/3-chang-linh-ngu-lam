-- Vòng 27 (PH07): khóa chống tạo trùng hồ sơ bé. Cùng gia đình + cùng khóa thì trả lại hồ sơ đã tạo, không INSERT lần hai.
ALTER TABLE children ADD COLUMN create_key TEXT;
CREATE UNIQUE INDEX idx_children_create_key ON children(family_id, create_key) WHERE create_key IS NOT NULL;
