import type { Script } from "../types.ts";
import { daoSo } from "./dao-so.ts";
import { langNguoc } from "./lang-nguoc.ts";
export const scripts: Script[] = [...daoSo, ...langNguoc];
