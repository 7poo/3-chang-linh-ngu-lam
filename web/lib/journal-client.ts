// docs/28, docs/39: gọi /api/journal/* (tâm trạng, lời con kể, ghi chú ba mẹ, lời đáp). Không React. Đọc theo ngày/tuần dùng lib/lac/journey-client.ts.
import { newKey } from "./api.ts";
import { call } from "./lac/journey-client.ts";
import type { Aspect, Marker, Mood, ParentReply, Visibility } from "./growth-catalog.ts";
import type { EntryInput, MineEntry } from "./growth.ts";

export type ChildShare =
  | { kind: "mood"; mood: Mood; text?: string }
  | { kind: "reflection"; happy?: string; hard?: string; try?: string }
  | { kind: "moment"; aspect: Aspect; text: string; mood?: Mood };
export type ParentNote = { aspect: Aspect; topic: string | null; text: string; marker: Marker; visibility: Visibility; happened_on: string };

const enc = encodeURIComponent;
/** Con chọn tâm trạng, kể một điều hoặc nhìn lại tháng. `safety`: hiện lời nhắc và nút "Tìm người lớn". Giữ nguyên `key` khi gửi lại. */
export const shareMine = (body: ChildShare, key = newKey()) => call<{ entry: EntryInput; safety: boolean }>("POST", "/api/journal/mine", body, { "idempotency-key": key });
export const listMine = () => call<{ entries: MineEntry[]; hasNewMail: boolean }>("GET", "/api/journal/mine");
export const markSeen = () => call<{ seen: true }>("POST", "/api/journal/mine/seen", {});
/** Ba mẹ xóa mọi mục; con chỉ xóa được mục của mình. */
export const deleteEntry = (id: string) => call<{ deleted: true }>("DELETE", `/api/journal/entries/${enc(id)}`);
export const createNote = async (childId: string, note: ParentNote, key = newKey()) => (await call<{ entry: EntryInput }>("POST", `/api/journal/${enc(childId)}`, note, { "idempotency-key": key })).entry;
/** Ba mẹ đáp điều con kể bằng lời có sẵn; null để bỏ. */
export const replyTo = async (id: string, reply: ParentReply | null) => (await call<{ entry: EntryInput }>("PUT", `/api/journal/entries/${enc(id)}/reply`, { reply })).entry;
