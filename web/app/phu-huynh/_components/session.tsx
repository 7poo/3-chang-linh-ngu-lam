"use client";
import { createContext, useContext } from "react";

/** Phiên phụ huynh chỉ nằm trong bộ nhớ của layout: rời khu này hoặc tải lại là khóa. */
export const ParentSession = createContext<{ unlock(): void }>({ unlock() {} });
export const useParentSession = () => useContext(ParentSession);
