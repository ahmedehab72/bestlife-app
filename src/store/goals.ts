import { create } from "zustand";
import { persist } from "zustand/middleware";

import { calcGoals } from "@/lib/goals";
import type { Goals, User } from "@/types";

import { persistOptions } from "./storage";

type GoalsState = {
  goals: Goals | null;
  /** Recompute every goal from the user's body data and plan. */
  recalculate: (user: User) => void;
  /** Manual override from Settings. */
  setGoals: (patch: Partial<Goals>) => void;
  clear: () => void;
};

export const useGoals = create<GoalsState>()(
  persist(
    (set) => ({
      goals: null,
      recalculate: (user) => set({ goals: calcGoals(user) }),
      setGoals: (patch) => set((s) => (s.goals ? { goals: { ...s.goals, ...patch } } : s)),
      clear: () => set({ goals: null }),
    }),
    persistOptions("goals"),
  ),
);
