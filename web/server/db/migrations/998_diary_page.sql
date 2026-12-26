-- docs/40: trang nhật ký có gợi ý đã chọn và nét vẽ (JSON). Cùng luật cất riêng và 30 ngày như chữ.
ALTER TABLE private_diary_entries ADD COLUMN prompt TEXT;
ALTER TABLE private_diary_entries ADD COLUMN strokes TEXT;
