// Đề chép từ ảnh bé vừa gửi, nhớ TẠM trong bộ nhớ tiến trình để lượt sau "Câu 2" vẫn hiểu. Không ghi xuống đĩa, không log.
import { now } from "../clock.ts";

export const PAPER_TTL_MS = 20 * 60_000;
const g = globalThis as unknown as { __lacPaper?: Map<string, { questions: string[]; until: number }> };
const papers = (g.__lacPaper ??= new Map());

export function keepPaper(childId: string, questions: string[]): void {
  for (const [id, p] of papers) if (p.until <= now() || papers.size >= 500) papers.delete(id);
  papers.set(childId, { questions, until: now() + PAPER_TTL_MS });
}
export function recallPaper(childId: string): string[] {
  const p = papers.get(childId);
  return p && p.until > now() ? p.questions : [];
}
