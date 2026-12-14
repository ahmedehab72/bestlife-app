import { useCallback } from "react";

import { useCatalog } from "@/store/catalog";
import type { MealPlan } from "@/data/meal-plans";
import type { Exercise, FoodItem, Move } from "@/types";

/** Current exercise list (server catalogue, or the bundled one offline). */
export const useExercises = (): Exercise[] => useCatalog((s) => s.exercises);

/** Current food list (server database, or the bundled one offline). */
export const useFoods = (): FoodItem[] => useCatalog((s) => s.foods);

/** Food by id, for code that isn't reactive (totals, labels). */
export const getFood = (id: string): FoodItem | undefined => useCatalog.getState().foods.find((f) => f.id === id);

/** Current meal plans (server catalogue, or the bundled ones offline). */
export const useMealPlans = (): MealPlan[] => useCatalog((s) => s.mealPlans);

/** `lookup(id)` that re-renders the component when the catalogue changes. */
export function useExerciseLookup() {
  const list = useCatalog((s) => s.exercises);
  return useCallback((id: string | undefined) => list.find((e) => e.id === id), [list]);
}

/** Non-reactive lookup for code outside components (e.g. notification text). */
export const findExercise = (id: string): Exercise | undefined => useCatalog.getState().exercises.find((e) => e.id === id);

/** The exercise library (server catalogue; empty offline until first sync). */
export const useMoves = (): Move[] => useCatalog((s) => s.moves);

/** One library move by id (re-renders when the library changes). */
export const useMove = (id: string | undefined): Move | undefined => useCatalog((s) => s.moves.find((m) => m.id === id));

/** Non-reactive move lookup (routine building). */
export const findMove = (id: string): Move | undefined => useCatalog.getState().moves.find((m) => m.id === id);
