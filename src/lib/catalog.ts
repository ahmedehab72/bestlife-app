import { useCallback } from "react";

import { useCatalog } from "@/store/catalog";
import type { MealPlan } from "@/data/meal-plans";
import type { Exercise } from "@/types";

/** Current exercise list (server catalogue, or the bundled one offline). */
export const useExercises = (): Exercise[] => useCatalog((s) => s.exercises);

/** Current meal plans (server catalogue, or the bundled ones offline). */
export const useMealPlans = (): MealPlan[] => useCatalog((s) => s.mealPlans);

/** `lookup(id)` that re-renders the component when the catalogue changes. */
export function useExerciseLookup() {
  const list = useCatalog((s) => s.exercises);
  return useCallback((id: string | undefined) => list.find((e) => e.id === id), [list]);
}

/** Non-reactive lookup for code outside components (e.g. notification text). */
export const findExercise = (id: string): Exercise | undefined => useCatalog.getState().exercises.find((e) => e.id === id);
