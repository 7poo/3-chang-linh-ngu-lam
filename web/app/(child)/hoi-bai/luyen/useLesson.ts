"use client";
// Nối trang Hỏi bài với máy chủ: đề (version), phiên học, sự kiện theo thứ tự, quan sát sang /api/learning.
// Chấm, gợi ý và cách làm do MÁY CHỦ trả (api.lesson); trình duyệt không giữ đáp án. Chế độ demo (không có máy chủ) nạp bản chấm giả riêng.
import { useEffect, useMemo, useRef, useState } from "react";
import { ApiError, friendly, newKey, type Api, type ApiProblemGraded, type LessonCheck, type LessonFacts, type LessonHint, type LessonTalk, type ProblemGradingView } from "@/lib/api";
import { observationPayload, quantitiesFromText, SerialQueue, studyEventJob, supportOfLevel, type QueueState } from "@/lib/lesson";
import type { PublicItem, Skill } from "@/lib/bank-public";

export type Source = "bank" | "photo" | "text";
type Prob = { key: string; version: number; source: Source; text: string };

export function useLesson(api: Api, live: boolean, recordProfile: boolean) {
  const queue = useMemo(() => new SerialQueue(), []);
  const [q, setQ] = useState<QueueState>({ pending: 0, failed: false, fatal: null });
  const prob = useRef<Prob | null>(null);
  const session = useRef<{ id: string } | null>(null);
  const supportSeq = useRef<number | undefined>(undefined);
  /** Kết luận "chấm được không" do MÁY CHỦ trả lúc xác nhận đề (FIX-00 mục 1). Trình duyệt không tự so khớp đề. */
  const grading = useRef<ProblemGradingView | null>(null);
  const recordRef = useRef(recordProfile);
  recordRef.current = recordProfile;
  const [profileOff, setProfileOff] = useState(false);
  useEffect(() => { queue.onChange = setQ; }, [queue]);
  useEffect(() => { if (q.fatal && (q.fatal.code === "consent_revoked" || q.fatal.code === "purpose_denied")) setProfileOff(true); }, [q.fatal]);

  const ready = () => !!(live && prob.current && session.current);

  /** Tạo hoặc sửa đề (gõ chữ), rồi mở phiên nếu chưa có. Trả về thông báo lỗi hoặc null. Không điền số thay trẻ. */
  async function submitProblem(text: string, source: Source, fromServer?: ApiProblemGraded, bankItemId?: string): Promise<string | null> {
    if (!live) return null;
    try {
      await queue.idle();
      let p = fromServer;
      let reused = false;
      // Lần trước đề đã lưu nhưng mở phiên lỗi mạng: dùng lại đề đó (và kết luận chấm của lần đó), không tạo thêm phiên bản.
      if (!p && prob.current && !session.current && prob.current.text === text) {
        p = { problem_key: prob.current.key, version: prob.current.version, text, quantities: [] };
        reused = true;
      }
      if (!p) {
        p = await api.confirmTextProblem({
          text, quantities: quantitiesFromText(text),
          ...(bankItemId ? { bank_item_id: bankItemId } : {}),
          ...(prob.current ? { problem_key: prob.current.key, expected_version: prob.current.version } : {}),
        });
      }
      prob.current = { key: p.problem_key, version: p.version, source, text: p.text };
      supportSeq.current = undefined;
      if (p.grading) grading.current = p.grading;
      else if (!reused) grading.current = null; // máy chủ cũ chưa trả grading: coi như chấm được (máy chủ vẫn tự từ chối bằng 422)
      // Đề chưa chấm được: giữ đề (để sửa đề tăng version) nhưng KHÔNG mở phiên học.
      if (grading.current && !grading.current.gradable) return null;
      if (!session.current) {
        const s = await api.startStudySession(p.problem_key);
        session.current = { id: s.id };
      }
      return null;
    } catch (e) { return friendly(e); }
  }
  /** Đề do server đã giữ (từ ảnh) hoặc sau khi sửa: dùng lại phiên nếu có. */
  const adopt = (p: ApiProblemGraded, source: Source) => submitProblem(p.text, source, p);

  function post(type: "hint" | "attempt" | "solution_viewed" | "stopped", detail: string, after?: (seq: number) => Promise<void>, graded?: { answer: string; step_key: "plan" | "calc" }) {
    const p = prob.current, s = session.current;
    if (!live || !p || !s) return;
    // Một khóa cố định cho mỗi sự kiện: lần Thử lại sau khi mất phản hồi gửi đúng khóa này nên không thành sự kiện thứ hai.
    queue.push(studyEventJob(
      (eventId) => api.studyEvent(s.id, { type, problem_version: p.version, detail, ...(graded ?? {}) }, eventId), newKey(),
      async (seq) => {
        if (type === "hint" || type === "solution_viewed") supportSeq.current = seq;
        if (after) await after(seq);
      },
    ));
  }

  /** Gọi máy chủ (hoặc bản demo) cho một hành động của bài. Lỗi được ném lên để trang báo bằng lời dễ hiểu. */
  async function act<T>(item: PublicItem, a: { action: "facts" | "check" | "hint" | "ask" | "quiz"; step?: "plan" | "calc"; answer?: string; level?: number; text?: string }, demo: (e: typeof import("@/lib/lesson-demo").demoEngine) => T): Promise<T> {
    if (live) {
      const p = prob.current, s = session.current;
      if (!p || !s) throw new Error("Chưa mở phiên học");
      return api.lesson<T>(s.id, { ...a, problem_version: p.version });
    }
    if (process.env.NEXT_PUBLIC_LAC_MODE === "demo") return demo((await import("@/lib/lesson-demo")).demoEngine);
    throw new Error("Chưa kết nối máy chủ");
  }

  /** Đi qua cùng hàng đợi với các lần thử: lần thử vừa rồi được ghi TRƯỚC phần trợ giúp (thứ tự sự kiện quyết định "lần đầu" và mức hỗ trợ). */
  function ordered<T extends { seq?: number }>(call: () => Promise<T>): Promise<T> {
    const run = async () => {
      const r = await call();
      if (r.seq !== undefined) supportSeq.current = r.seq;
      return r;
    };
    if (!live) return run();
    if (queue.failed) return Promise.reject(new ApiError(0, "queue_failed", "Mạng đang chập chờn nên chưa xin được gợi ý."));
    return new Promise<T>((resolve, reject) => {
      queue.push(async () => { try { resolve(await run()); } catch (e) { reject(e); } });
    });
  }

  return {
    live, q, profileOff, ready, submitProblem, adopt,
    /** Kết luận chấm được hay không của đề vừa xác nhận (null: chưa có hoặc máy chủ cũ). */
    grading: (): ProblemGradingView | null => grading.current,
    hasProblem: () => !!prob.current,
    version: () => prob.current?.version ?? 0,
    retry: () => queue.retry(),
    dismiss: () => queue.clearFatal(),
    reset() { prob.current = null; session.current = null; supportSeq.current = undefined; grading.current = null; },
    facts: (item: PublicItem) => act<{ facts: LessonFacts }>(item, { action: "facts" }, (e) => e.facts(item.id)).then((r) => r.facts),
    check: (item: PublicItem, step: "plan" | "calc", answer: string) => act<LessonCheck>(item, { action: "check", step, answer }, (e) => e.check(item.id, step, answer)),
    /** Mức 1–3 gợi ý, mức 4 cách làm: máy chủ tự ghi sự kiện rồi mới trả nội dung. */
    hint: (item: PublicItem, step: "plan" | "calc", level: number): Promise<LessonHint> =>
      ordered(() => act<LessonHint>(item, { action: "hint", step, level }, (e) => e.hint(item.id, step, level))),
    /** Con hỏi bằng lời của mình. Máy chủ không lưu câu hỏi. */
    ask: (item: PublicItem, step: "plan" | "calc", text: string): Promise<LessonTalk> =>
      ordered(() => act<LessonTalk>(item, { action: "ask", step, text }, (e) => e.ask(item.id, text))),
    quiz: (item: PublicItem, answer: string) => act<{ correct: boolean; why: string }>(item, { action: "quiz", answer }, (e) => e.quiz(item.id, answer)),
    stop(detail: "child" | "done" | "left" = "child") { post("stopped", detail); },
    /** Một lần thử: ghi sự kiện, rồi (nếu có đồng ý hồ sơ và chưa xem cách làm) gửi quan sát. Gửi kèm câu trả lời ngắn để máy chủ tự chấm; bài trong kho mới vào mẫu chuẩn. */
    attempt(item: PublicItem, skill: Skill, correct: boolean, level: number, answer?: string) {
      const p = prob.current, s = session.current;
      if (!live || !p || !s) return;
      const actionId = newKey();
      const record = level < 4 && recordRef.current;
      post("attempt", level >= 4 ? "after_solution" : correct ? "ok" : "wrong", async (seq) => {
        if (!record) return;
        await api.recordObservation(observationPayload({
          sessionId: s.id, problemKey: p.key, problemVersion: p.version, source: p.source, item, skill, correct, level, answer,
          eventSeq: seq, supportEventSeq: level > 0 ? supportSeq.current : undefined, clientActionId: actionId,
        }));
      }, answer !== undefined && answer.length > 0 && answer.length <= 40 ? { answer, step_key: skill === 0 ? "plan" : "calc" } : undefined); // R3-04: đáp án gắn vào chính sự kiện attempt lúc tạo
    },
    supportOf: supportOfLevel,
  };
}
