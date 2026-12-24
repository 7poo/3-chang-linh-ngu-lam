// docs/28: phương thức nhật ký mà giao diện gọi qua useStore().journal. Chế độ api đi /api/journal; chế độ demo giữ trong bộ nhớ tab.
import { ApiError, newKey, type Api, type ChildShare, type ParentNote } from "./api.ts";
import { hasDangerWords, type Aspect, type ParentReply } from "./growth-catalog.ts";
import { addDays, aspectView, buildEvents, byTime, yearView, type EntryInput, type JourneyEvent, type MineEntry, type TaskInput, type YearView } from "./growth.ts";

export type RangeResult = { journal: boolean; learning: boolean; events: JourneyEvent[] };
export type YearResult = YearView & { journal: boolean; learning: boolean; timeline: JourneyEvent[] };
export type JournalClient = {
  listMoments(range: { from: string; to: string }): Promise<RangeResult>;
  yearSummary(year: number, aspect?: Aspect): Promise<YearResult>;
  /** key: giữ nguyên khi bấm gửi lại cùng một biểu mẫu. */
  createMoment(note: ParentNote, key?: string): Promise<EntryInput>;
  updateMoment(id: string, note: ParentNote): Promise<EntryInput>;
  /** Ba mẹ xóa mọi mục; con chỉ xóa mục của con. */
  deleteMoment(id: string): Promise<void>;
  /** hasNewMail: có thư hoặc lời đáp con chưa mở. Cố ý không đếm số. */
  listMine(): Promise<{ entries: MineEntry[]; hasNewMail: boolean }>;
  /** Con mở trang Thư: hết "mới". */
  markSeen(): Promise<void>;
  /** Ba mẹ đáp điều con kể; null để bỏ. */
  reply(id: string, reply: ParentReply | null): Promise<EntryInput>;
  share(body: ChildShare, key?: string): Promise<{ entry: EntryInput; safety: boolean }>;
};

export function apiJournal(api: Api, childId: () => string | null): JournalClient {
  const kid = () => {
    const id = childId();
    if (!id) throw new ApiError(404, "not_found", "Chưa chọn hồ sơ của con");
    return id;
  };
  return {
    listMoments: async ({ from, to }) => api.journalRange(kid(), from, to),
    yearSummary: async (year, aspect) => api.journalYear(kid(), year, aspect),
    createMoment: async (note, key = newKey()) => (await api.journalCreate(kid(), key, note)).entry,
    updateMoment: async (id, note) => (await api.journalUpdate(id, note)).entry,
    deleteMoment: async (id) => { await api.journalDelete(id); },
    listMine: () => api.journalMine(),
    markSeen: async () => { await api.journalSeen(); },
    reply: async (id, reply) => (await api.journalReply(id, reply)).entry,
    share: (body, key = newKey()) => api.journalShare(key, body),
  };
}

export function demoJournal(tasks: () => TaskInput[], today: () => string): JournalClient {
  let entries: EntryInput[] = [];
  const unread = new Set<string>(); // để riêng: dữ liệu của ba mẹ không mang dấu này
  const events = () => buildEvents(entries, tasks(), []);
  const make = (e: Partial<EntryInput> & Pick<EntryInput, "author" | "kind" | "aspect">): EntryInput => ({
    id: "demo-" + newKey(), topic: null, mood: null, text: "", marker: "thuong", visibility: "parents", happenedOn: today(), time: null, answers: { happy: "", hard: "", try: "" }, ...e,
  });
  const fromNote = (n: ParentNote) => ({ author: "parent" as const, kind: "moment" as const, aspect: n.aspect, topic: n.topic, marker: n.marker, visibility: n.visibility, text: n.text.trim(), happenedOn: n.happened_on });
  return {
    async listMoments({ from, to }) { return { journal: true, learning: true, events: events().filter((e) => e.date >= from && e.date <= to) }; },
    async yearSummary(year, aspect) {
      const all = events().filter((e) => e.date >= addDays(today(), -730));
      return { journal: true, learning: true, timeline: aspect ? aspectView(all, aspect, today()).timeline.sort((a, b) => byTime(b, a)) : [], ...yearView(all, year, today()) };
    },
    async createMoment(note) { const e = make(fromNote(note)); entries = [e, ...entries]; if (e.visibility === "shared") unread.add(e.id); return e; },
    async updateMoment(id, note) {
      const before = entries.find((e) => e.id === id)?.visibility;
      entries = entries.map((e) => (e.id === id ? { ...e, ...fromNote(note) } : e));
      if (note.visibility !== "shared") unread.delete(id); else if (before !== "shared") unread.add(id);
      return entries.find((e) => e.id === id)!;
    },
    async deleteMoment(id) { entries = entries.filter((e) => e.id !== id); },
    async listMine() {
      const mine = entries.filter((e) => e.author === "child" || e.visibility === "shared").map((e) => ({ ...e, unread: unread.has(e.id) }));
      return { entries: mine, hasNewMail: mine.some((e) => e.unread) };
    },
    async markSeen() { unread.clear(); },
    async reply(id, reply) {
      const cur = entries.find((e) => e.id === id);
      if (!cur || cur.author !== "child") throw new ApiError(404, "not_found", "Không tìm thấy điều này");
      if ((cur.reply ?? null) !== reply) {
        entries = entries.map((e) => (e.id === id ? { ...e, reply } : e));
        if (reply) unread.add(id); else unread.delete(id);
      }
      return entries.find((e) => e.id === id)!;
    },
    async share(body) {
      const e = body.kind === "moment"
        ? make({ author: "child", kind: "moment", aspect: body.aspect, mood: body.mood ?? null, text: body.text.trim() })
        : body.kind === "mood"
        ? make({ author: "child", kind: "mood", aspect: "tam_tu", mood: body.mood, text: body.text?.trim() ?? "" })
        : make({ author: "child", kind: "reflection", aspect: "tam_tu", answers: { happy: body.happy?.trim() ?? "", hard: body.hard?.trim() ?? "", try: body.try?.trim() ?? "" } });
      entries = [e, ...entries];
      return { entry: e, safety: hasDangerWords(`${e.text} ${e.answers.happy} ${e.answers.hard} ${e.answers.try}`) };
    },
  };
}
