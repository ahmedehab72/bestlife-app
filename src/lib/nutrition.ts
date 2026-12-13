import { getFood } from "@/lib/catalog";
import type { Macros, Meal, MealType } from "@/types";

import { uid } from "./date";

type MealItem = Meal["items"][number];

/** Calories and macros for a list of foods (from the food database). */
export function totalsFor(items: MealItem[]): { calories: number; macros: Macros } {
  let calories = 0;
  const macros: Macros = { protein: 0, carbs: 0, fat: 0 };
  for (const { foodId, servings } of items) {
    const food = getFood(foodId);
    if (!food) continue;
    calories += food.calories * servings;
    macros.protein += food.protein * servings;
    macros.carbs += food.carbs * servings;
    macros.fat += food.fat * servings;
  }
  return {
    calories: Math.round(calories),
    macros: {
      protein: Math.round(macros.protein),
      carbs: Math.round(macros.carbs),
      fat: Math.round(macros.fat),
    },
  };
}

/** Builds a Meal with its totals computed from the food database. */
export function buildMeal(type: MealType, items: MealItem[], at: Date = new Date()): Meal {
  return { id: uid(), type, items, ...totalsFor(items), at: at.toISOString() };
}

/** Same meal with new items (totals refreshed). */
export function withItems(meal: Meal, items: MealItem[]): Meal {
  return { ...meal, items, ...totalsFor(items) };
}
