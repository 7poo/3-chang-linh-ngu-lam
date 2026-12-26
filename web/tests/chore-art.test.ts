import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ART_IDS, SUBJECTS } from "../lib/chores/guides.ts";
import { OPTION_ART, STEP_ART, SUBJECT_ICON } from "../components/chores/art-map.ts";

// ChoreArt là tệp TSX: đọc khóa của bảng hình từ mã nguồn.
const source = readFileSync(new URL("../components/chores/ChoreArt.tsx", import.meta.url), "utf8");
const drawn = new Set([...source.matchAll(/^ {2}([a-z_]+):/gm)].map((m) => m[1]));
const has = (id: string) => drawn.has(id.replace(/-/g, "_"));

test("mọi mã hình của kịch bản và mọi môn đều có hình vẽ, không rơi về hình chung", () => {
  const ids = [...ART_IDS, ...Object.values(SUBJECT_ICON), ...Object.values(STEP_ART).flat(), ...Object.values(OPTION_ART)];
  assert.deepEqual(ids.filter((id) => !has(id)), []);
  assert.deepEqual(SUBJECTS.filter((x) => !SUBJECT_ICON[x.name]).map((x) => x.name), []);
});
