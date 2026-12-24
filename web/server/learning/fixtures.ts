// T05: bộ sự kiện GIẢ cho phiên ảnh B (SB), cơ hội OP/OC và chuỗi K1–K4 (docs/18 mục 3, docs/19 mục 3). Không phải dữ liệu thật.
import type { ObservationInput } from "./service.ts";

const base = { source: "photo" as const, itemKey: "photo-B", sessionId: "SB", problemVersionId: "B-v1", variantGroup: "photo-B" };

/** E1 nộp PLAN, E2 nộp CALC, E3 gợi ý cụ thể (không phải lượt thử), E4 nộp lại CALC. */
export const SB_EVENTS: ObservationInput[] = [
  { ...base, clientActionId: "SB-A1", stepKey: "SP", indicator: "PLAN.DECREASE", trackId: "PLAN.DECREASE.D1", stepD: "D1", outcome: "correct", supportBefore: "none", eventSeq: 1, closes: true },
  { ...base, clientActionId: "SB-A2", stepKey: "SC", indicator: "CALC.SUB_REGROUP", trackId: "CALC.SUB_REGROUP.D2", stepD: "D2", outcome: "incorrect", supportBefore: "none", eventSeq: 2 },
  { ...base, clientActionId: "SB-A3", stepKey: "SC", indicator: "CALC.SUB_REGROUP", trackId: "CALC.SUB_REGROUP.D2", stepD: "D2", outcome: "correct", supportBefore: "concrete_hint", eventSeq: 4, supportEventSeq: 3, closes: true },
];

export interface KDay { day: string; id: string; a: number; b: number; first: "correct" | "incorrect"; retrySupport?: "orientation"; retryCorrect?: boolean }
/** Ngày tính theo giờ Việt Nam, 12:00 để tránh lệch múi giờ. K1 sai rồi đúng sau gợi ý định hướng. */
export const K_DAYS: KDay[] = [
  { day: "2026-12-02", id: "K1", a: 33, b: 15, first: "incorrect", retrySupport: "orientation", retryCorrect: true },
  { day: "2026-12-03", id: "K2", a: 51, b: 24, first: "correct" },
  { day: "2026-12-04", id: "K3", a: 62, b: 35, first: "correct" },
  { day: "2026-12-07", id: "K4", a: 74, b: 28, first: "correct" },
];
export const noonVN = (day: string): number => Date.parse(`${day}T12:00:00+07:00`);

/** Chuyển một ngày K thành 1–2 sự kiện. Mọi lượt đầu của K2–K4 là tự tính đúng (27, 27, 46); K1 sai 28 rồi đúng 18 sau gợi ý định hướng. */
export function kEvents(k: KDay): ObservationInput[] {
  const common = { source: "bank" as const, itemKey: k.id, variantGroup: `vg-${k.id}`, sessionId: `S-${k.id}`, problemVersionId: `${k.id}-v1`, stepKey: "CALC", indicator: "CALC.SUB_REGROUP", trackId: "CALC.SUB_REGROUP.D2", stepD: "D2" };
  const out: ObservationInput[] = [{ ...common, clientActionId: `${k.id}-1`, outcome: k.first, supportBefore: "none", eventSeq: 1, closes: !k.retrySupport }];
  if (k.retrySupport) out.push({ ...common, clientActionId: `${k.id}-2`, outcome: k.retryCorrect ? "correct" : "incorrect", supportBefore: k.retrySupport, eventSeq: 3, supportEventSeq: 2, closes: true });
  return out;
}
