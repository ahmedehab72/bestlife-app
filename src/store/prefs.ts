import { create } from "zustand";
import { persist } from "zustand/middleware";

import { toDateKey, uid } from "@/lib/date";

import { persistOptions } from "./storage";

export type Cup = { id: string; name: string; ml: number };
export type ScheduledWorkout = {
  id: string;
  exerciseId: string;
  /** "YYYY-MM-DD" */
  date: string;
  /** "HH:mm" */
  time: string;
  reminder: boolean;
};

type PrefsState = {
  cups: Cup[];
  addCup: (name: string, ml: number) => void;
  removeCup: (id: string) => void;

  favoriteExercises: string[];
  toggleFavoriteExercise: (id: string) => void;

  favoriteFoods: string[];
  toggleFavorite: (foodId: string) => void;

  schedule: ScheduledWorkout[];
  addScheduled: (s: Omit<ScheduledWorkout, "id">) => void;
  removeScheduled: (id: string) => void;

  /** Weight entries in kg, oldest first (one per day). */
  weightLog: { date: string; kg: number }[];
  logWeight: (kg: number) => void;

  /** "YYYY-MM-DD" of the last day the "goal reached" screen was shown. */
  goalCelebratedOn: string | null;
  markGoalCelebrated: (date: string) => void;
};

/** Small user-owned lists and flags that must survive restarts. */
export const usePrefs = create<PrefsState>()(
  persist(
    (set) => ({
      cups: [
        { id: "cup-glass", name: "Glass", ml: 250 },
        { id: "cup-mug", name: "Mug", ml: 300 },
        { id: "cup-bottle", name: "Bottle", ml: 500 },
      ],
      addCup: (name, ml) => set((s) => ({ cups: [...s.cups, { id: uid(), name, ml }] })),
      removeCup: (id) => set((s) => ({ cups: s.cups.filter((c) => c.id !== id) })),

      favoriteExercises: [],
      toggleFavoriteExercise: (id) =>
        set((s) => ({
          favoriteExercises: s.favoriteExercises.includes(id)
            ? s.favoriteExercises.filter((f) => f !== id)
            : [...s.favoriteExercises, id],
        })),

      favoriteFoods: [],
      toggleFavorite: (foodId) =>
        set((s) => ({
          favoriteFoods: s.favoriteFoods.includes(foodId)
            ? s.favoriteFoods.filter((f) => f !== foodId)
            : [...s.favoriteFoods, foodId],
        })),

      schedule: [],
      addScheduled: (item) => set((s) => ({ schedule: [...s.schedule, { ...item, id: uid() }] })),
      removeScheduled: (id) => set((s) => ({ schedule: s.schedule.filter((x) => x.id !== id) })),

      weightLog: [],
      logWeight: (kg) =>
        set((s) => {
          const date = toDateKey();
          const rest = s.weightLog.filter((w) => w.date !== date);
          return { weightLog: [...rest, { date, kg }].sort((a, b) => a.date.localeCompare(b.date)) };
        }),

      goalCelebratedOn: null,
      markGoalCelebrated: (date) => set({ goalCelebratedOn: date }),
    }),
    persistOptions("prefs", { version: 2, migrate: (state) => ({ ...(state as object), schedule: [] }) as never }),
  ),
);
