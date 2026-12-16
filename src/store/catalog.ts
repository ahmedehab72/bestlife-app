import { create } from "zustand";
import { persist } from "zustand/middleware";

import { DRINK_TYPES } from "@/data/drinks";
import { EXERCISES } from "@/data/exercises";
import { MEAL_PLANS, type MealPlan } from "@/data/meal-plans";
import type { DrinkType, Exercise, FoodItem, Move } from "@/types";

import { persistOptions } from "./storage";

type CatalogState = {
  /** Exercise list. Starts as the bundled list; replaced by the server's catalogue when available. */
  exercises: Exercise[];
  setExercises: (list: Exercise[]) => void;
  /** Exercise library (single moves with GIFs). Empty until the server's arrives. */
  moves: Move[];
  setMoves: (list: Move[]) => void;
  /** Drink catalogue (bundled list until the server's arrives). */
  drinkTypes: DrinkType[];
  setDrinkTypes: (list: DrinkType[]) => void;
  /** Shared food database from the dashboard. Empty by default: users add their own foods. */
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
      moves: [],
      setMoves: (moves) => set({ moves }),
      drinkTypes: DRINK_TYPES,
      setDrinkTypes: (drinkTypes) => set({ drinkTypes }),
      foods: [],
      setFoods: (foods) => set({ foods }),
      mealPlans: MEAL_PLANS,
      setMealPlans: (mealPlans) => set({ mealPlans }),
    }),
    persistOptions("catalog", {
      // Version 1: the bundled foods are gone. Devices that saved the old list drop it.
      version: 1,
      migrate: (state) => ({ ...(state as object), foods: [] }) as never,
    }),
  ),
);
