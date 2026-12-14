import { create } from "zustand";
import { persist } from "zustand/middleware";

import { uid } from "@/lib/date";
import type { Checkin } from "@/types";

import { persistOptions } from "./storage";

type ProgressState = {
  /** Check-ins, newest first. */
  checkins: Checkin[];
  /** Adds a check-in (weight and/or photo). Returns its id. */
  addCheckin: (c: Omit<Checkin, "id">) => string;
  updateCheckin: (id: string, patch: Partial<Omit<Checkin, "id">>) => void;
  removeCheckin: (id: string) => void;
};

const byNewest = (a: Checkin, b: Checkin) => b.date.localeCompare(a.date);

/** Photo + weight check-ins, kept on the device and synced to the account. */
export const useProgress = create<ProgressState>()(
  persist(
    (set) => ({
      checkins: [],
      addCheckin: (c) => {
        const id = uid();
        set((s) => ({ checkins: [{ ...c, id }, ...s.checkins].sort(byNewest) }));
        return id;
      },
      updateCheckin: (id, patch) => set((s) => ({ checkins: s.checkins.map((c) => (c.id === id ? { ...c, ...patch } : c)).sort(byNewest) })),
      removeCheckin: (id) => set((s) => ({ checkins: s.checkins.filter((c) => c.id !== id) })),
    }),
    persistOptions("progress"),
  ),
);
