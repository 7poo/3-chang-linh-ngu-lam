-- docs/39 (sau phản biện): dấu vân của đề hay bàn chơi (băm số/hạt giống, không phải nội dung) để làm lại cùng đề chỉ tính một lần.
ALTER TABLE lac_activity ADD COLUMN variant TEXT CHECK (variant IS NULL OR length(variant) <= 32);
