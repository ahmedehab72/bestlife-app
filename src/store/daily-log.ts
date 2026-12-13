import { create } from "zustand";
import { persist } from "zustand/middleware";

import { emptyDay, generateHistory } from "@/data/history";
import { toDateKey, uid } from "@/lib/date";
import type { DailyLog, Drink, Meal, WorkoutLog } from "@/types";

import { persistOptions } from "./storage";

type DailyLogState = {
  /** Every day, keyed by "YYYY-MM-DD". Seeded with 30 days of mock history. */
  logs: Record<string, DailyLog>;

  addDrink: (typeId: string, amountMl: number, date?: string) => void;
  removeDrink: (id: string, date?: string) => void;

  addMeal: (meal: Meal, date?: string) => void;
  removeMeal: (id: string, date?: string) => void;

  addWorkout: (w: Omit<WorkoutLog, "id" | "at">, date?: string) => void;
  removeWorkout: (id: string, date?: string) => void;

  setActivity: (patch: Partial<Pick<DailyLog, "steps" | "sleepHours" | "heartRate">>, date?: string) => void;
  /** Wipe everything and regenerate the mock history. */
  reset: () => void;
};

/** Immutable update of one day, creating it if it doesn't exist yet. */
function updateDay(
  logs: Record<string, DailyLog>,
  date: string,
  fn: (day: DailyLog) => DailyLog,
): Record<string, DailyLog> {
  return { ...logs, [date]: fn(logs[date] ?? emptyDay(date)) };
}

export const useDailyLog = create<DailyLogState>()(
  persist(
    (set) => ({
      logs: generateHistory(),

      addDrink: (typeId, amountMl, date = toDateKey()) =>
        set((s) => {
          const drink: Drink = { id: uid(), typeId, amountMl, at: new Date().toISOString() };
          return { logs: updateDay(s.logs, date, (d) => ({ ...d, drinks: [...d.drinks, drink] })) };
        }),
      removeDrink: (id, date = toDateKey()) =>
        set((s) => ({
          logs: updateDay(s.logs, date, (d) => ({ ...d, drinks: d.drinks.filter((x) => x.id !== id) })),
        })),

      addMeal: (meal, date = toDateKey()) =>
        set((s) => ({ logs: updateDay(s.logs, date, (d) => ({ ...d, meals: [...d.meals, meal] })) })),
      removeMeal: (id, date = toDateKey()) =>
        set((s) => ({
          logs: updateDay(s.logs, date, (d) => ({ ...d, meals: d.meals.filter((x) => x.id !== id) })),
        })),

      addWorkout: (w, date = toDateKey()) =>
        set((s) => {
          const workout: WorkoutLog = { ...w, id: uid(), at: new Date().toISOString() };
          return { logs: updateDay(s.logs, date, (d) => ({ ...d, workouts: [...d.workouts, workout] })) };
        }),
      removeWorkout: (id, date = toDateKey()) =>
        set((s) => ({
          logs: updateDay(s.logs, date, (d) => ({ ...d, workouts: d.workouts.filter((x) => x.id !== id) })),
        })),

      setActivity: (patch, date = toDateKey()) =>
        set((s) => ({ logs: updateDay(s.logs, date, (d) => ({ ...d, ...patch })) })),

      reset: () => set({ logs: generateHistory() }),
    }),
    persistOptions("daily-log"),
  ),
);
