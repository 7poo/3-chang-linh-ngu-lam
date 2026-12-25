import { notFound } from "next/navigation";
import { Gallery } from "@/components/board/Gallery.tsx";

// Chỉ để xem thử khi phát triển; cờ đọc lúc chạy.
export const dynamic = "force-dynamic";

export default function Page() {
  if (process.env.LAC_DEV_PAGES !== "1") notFound();
  return <Gallery />;
}
