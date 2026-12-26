"use client";
// Đồ dùng chung của các trang ba mẹ: con đang xem, việc, bật sổ hành trình.
import { useState } from "react";
import { friendly } from "@/lib/api";
import { useStore } from "@/lib/store";
import type { Task, TaskAction } from "@/lib/tasks";

export function useKid() {
  const { mode, activeChildId, consent } = useStore();
  const demo = mode === "demo";
  return { kid: demo ? "demo" : activeChildId, on: demo || !!consent.growthJournal, demo };
}

export function useTaskRun() {
  const { act, busy } = useStore();
  const [error, setError] = useState("");
  const run = async (t: Task, action: TaskAction) => {
    setError("");
    const failed = await act(t.id, "parent", action);
    if (failed) setError(failed);
  };
  return { run, busy, error };
}

export function useEnableJournal(childId: string | null) {
  const { api, refreshFamily, kickIfSession } = useStore();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function enable() {
    if (!childId) return;
    setBusy(true); setError("");
    try {
      await api.updateConsent(childId, "growth_journal", true);
      await refreshFamily();
    } catch (e) {
      if (!kickIfSession(e)) setError(friendly(e));
    }
    setBusy(false);
  }
  return { enable, busy, error };
}
