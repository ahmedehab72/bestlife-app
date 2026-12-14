import { create } from "zustand";
import { persist } from "zustand/middleware";

import { toDateKey, uid } from "@/lib/date";
import type { MealType } from "@/types";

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
  completed?: boolean;
};

export type CalendarEntry = {
  id: string;
  kind: "meal" | "workout" | "activity";
  title: string;
  date: string;
  time: string;
  reminder: boolean;
  completed: boolean;
  mealType?: MealType;
  savedMealId?: string;
  foodId?: string;
  exerciseId?: string;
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
  updateScheduled: (id: string, patch: Partial<Omit<ScheduledWorkout, "id">>) => void;
  removeScheduled: (id: string) => void;

  calendar: CalendarEntry[];
  saveCalendarEntry: (entry: Omit<CalendarEntry, "id"> & { id?: string }) => void;
  removeCalendarEntry: (id: string) => void;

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
      updateScheduled: (id, patch) =>
        set((s) => ({ schedule: s.schedule.map((item) => item.id === id ? { ...item, ...patch } : item) })),
      removeScheduled: (id) => set((s) => ({ schedule: s.schedule.filter((x) => x.id !== id) })),

      calendar: [],
      saveCalendarEntry: (entry) => set((s) => {
        if (entry.id) {
          const updated = { ...entry, id: entry.id };
          return { calendar: s.calendar.map((item) => item.id === updated.id ? updated : item) };
        }
        return { calendar: [...s.calendar, { ...entry, id: uid() }] };
      }),
      removeCalendarEntry: (id) => set((s) => ({ calendar: s.calendar.filter((entry) => entry.id !== id) })),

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
