import { create } from "zustand";
import { persist } from "zustand/middleware";

import { EXERCISES } from "@/data/exercises";
import { FOODS } from "@/data/foods";
import { MEAL_PLANS, type MealPlan } from "@/data/meal-plans";
import type { Exercise, FoodItem } from "@/types";

import { persistOptions } from "./storage";

type CatalogState = {
  /** Exercise list. Starts as the bundled list; replaced by the server's catalogue when available. */
  exercises: Exercise[];
  setExercises: (list: Exercise[]) => void;
  /** Food database (bundled list until the server's arrives). */
  foods: FoodItem[];
  setFoods: (list: FoodItem[]) => void;
  /** Suggested meal plans (bundled list until the server's arrives). */
  mealPlans: MealPlan[];
  setMealPlans: (list: MealPlan[]) => void;
};

export const useCatalog = create<CatalogState>()(
  persist(
    (set) => ({
      exercises: EXERCISES,
      setExercises: (exercises) => set({ exercises }),
      foods: FOODS,
      setFoods: (foods) => set({ foods }),
      mealPlans: MEAL_PLANS,
      setMealPlans: (mealPlans) => set({ mealPlans }),
    }),
    persistOptions("catalog"),
  ),
);
