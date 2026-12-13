import { create } from "zustand";
import { persist } from "zustand/middleware";

import { EXERCISES } from "@/data/exercises";
import { MEAL_PLANS, type MealPlan } from "@/data/meal-plans";
import type { Exercise } from "@/types";

import { persistOptions } from "./storage";

type CatalogState = {
  /** Exercise list. Starts as the bundled list; replaced by the server's catalogue when available. */
  exercises: Exercise[];
  setExercises: (list: Exercise[]) => void;
  /** Suggested meal plans (bundled list until the server's arrives). */
  mealPlans: MealPlan[];
  setMealPlans: (list: MealPlan[]) => void;
};

export const useCatalog = create<CatalogState>()(
  persist(
    (set) => ({
      exercises: EXERCISES,
      setExercises: (exercises) => set({ exercises }),
      mealPlans: MEAL_PLANS,
      setMealPlans: (mealPlans) => set({ mealPlans }),
    }),
    persistOptions("catalog"),
  ),
);
