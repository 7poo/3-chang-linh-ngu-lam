-- docs/27 mục 4: loại việc (lớp mới trên kind). Cho phép NULL: việc cũ giữ nguyên, khi đọc suy từ kind (lib/task-catalog.ts categoryOf).
ALTER TABLE tasks ADD COLUMN category TEXT CHECK (category IS NULL OR category IN ('hoc','doc','cap','viec_nha','ca_nhan','van_dong','sang_tao','gia_dinh','khac'));
