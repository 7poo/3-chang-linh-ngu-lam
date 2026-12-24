-- docs/31 B: kế hoạch "Khi… thì…" của con trên một việc. Chỉ mã cố định; xóa cùng hàng việc khi xóa dữ liệu trẻ.
ALTER TABLE tasks ADD COLUMN plan TEXT CHECK (plan IS NULL OR plan IN ('morning','after_school','after_bath','after_dinner','before_bed','weekend'));
