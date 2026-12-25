import { FACTS_RAW, type FactRaw } from "./thathaybia-data.ts";
import { pickByLevel, shuffle, type Level, type Rand } from "./common.ts";

export type FactSet = { id: string; level: Level; topic: FactRaw[2]; truths: string[]; lie: string; why: string; check?: string };
export const FACTS: FactSet[] = FACTS_RAW.map(([id, level, topic, a, b, lie, why, check]) => ({ id, level, topic, truths: [a, b], lie, why, check }));
export const ROUND = 5;
export const nextFact = (seen: readonly string[], level: Level, rand: Rand, skip: string[] = []): FactSet =>
  pickByLevel(FACTS.filter((f) => !skip.includes(f.id)), seen, level, 1, rand)[0];
export const statements = (f: FactSet, rand: Rand): { text: string; lie: boolean }[] =>
  shuffle([...f.truths.map((text) => ({ text, lie: false })), { text: f.lie, lie: true }], rand);
