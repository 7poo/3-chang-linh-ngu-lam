// Mọi kịch bản, nạp tĩnh: cho máy chủ (kiểm trạng thái lưu) và cho test. Không import tệp này từ thành phần giao diện.
import type { Script } from "../types.ts";
import { scripts as a } from "./phieu-luu.ts";
import { scripts as b } from "./noi-voi-lac.ts";
import { scripts as c } from "./tap-noi.ts";
import { scripts as d } from "./vi-sao.ts";
import { scripts as e } from "./day-lac.ts";

export const ALL: Script[] = [...a, ...b, ...c, ...d, ...e];
export const scriptById = (id: string): Script | undefined => ALL.find((s) => s.id === id);
