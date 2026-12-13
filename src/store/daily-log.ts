import { create } from "zustand";
import { persist } from "zustand/middleware";

import { emptyDay, generateHistory } from "@/data/history";
import { toDateKey, uid } from "@/lib/date";
import { buildMeal, withItems } from "@/lib/nutrition";
import type { DailyLog, Drink, Meal, MealType, WorkoutLog } from "@/types";

import { persistOptions } from "./storage";

type DailyLogState = {
  /** Every day, keyed by "YYYY-MM-DD". Seeded with 30 days of mock history. */
  logs: Record<string, DailyLog>;

  addDrink: (typeId: string, amountMl: number, date?: string, at?: Date) => void;
  updateDrink: (id: string, amountMl: number, date?: string) => void;
  removeDrink: (id: string, date?: string) => void;

  addMeal: (meal: Meal, date?: string) => void;
  removeMeal: (id: string, date?: string) => void;
  /** Adds a food to today's meal of that type (creating the meal if needed). */
  addFoodToMeal: (type: MealType, foodId: string, servings: number, date?: string) => void;
  /** Replaces a meal's items; an empty list deletes the meal. */
  setMealItems: (id: string, items: Meal["items"], date?: string) => void;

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

      addDrink: (typeId, amountMl, date = toDateKey(), at = new Date()) =>
        set((s) => {
          const drink: Drink = { id: uid(), typeId, amountMl, at: at.toISOString() };
          return { logs: updateDay(s.logs, date, (d) => ({ ...d, drinks: [...d.drinks, drink] })) };
        }),
      updateDrink: (id, amountMl, date = toDateKey()) =>
        set((s) => ({
          logs: updateDay(s.logs, date, (d) => ({
            ...d,
            drinks: d.drinks.map((x) => (x.id === id ? { ...x, amountMl } : x)),
          })),
        })),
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

      addFoodToMeal: (type, foodId, servings, date = toDateKey()) =>
        set((s) => ({
          logs: updateDay(s.logs, date, (d) => {
            const existing = d.meals.find((m) => m.type === type);
            if (!existing) return { ...d, meals: [...d.meals, buildMeal(type, [{ foodId, servings }])] };
            const items = [...existing.items];
            const i = items.findIndex((it) => it.foodId === foodId);
            if (i >= 0) items[i] = { ...items[i], servings: items[i].servings + servings };
            else items.push({ foodId, servings });
            return { ...d, meals: d.meals.map((m) => (m.id === existing.id ? withItems(m, items) : m)) };
          }),
        })),
      setMealItems: (id, items, date = toDateKey()) =>
        set((s) => ({
          logs: updateDay(s.logs, date, (d) => ({
            ...d,
            meals:
              items.length === 0
                ? d.meals.filter((m) => m.id !== id)
                : d.meals.map((m) => (m.id === id ? withItems(m, items) : m)),
          })),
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
