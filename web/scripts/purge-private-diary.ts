// Chạy theo lịch bởi môi trường vận hành, kể cả khi trẻ không mở ứng dụng.
import { getDb } from "../server/db/index.ts";
import { purgeExpiredDiary } from "../server/journal/private-diary.ts";
purgeExpiredDiary(getDb());
