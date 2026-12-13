import { getFood } from "@/data/foods";
import type { Macros, Meal, MealType } from "@/types";

import { uid } from "./date";

type MealItem = Meal["items"][number];

/** Builds a Meal with its calorie/macro totals computed from the food database. */
export function buildMeal(type: MealType, items: MealItem[], at: Date = new Date()): Meal {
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
    id: uid(),
    type,
    items,
    calories: Math.round(calories),
    macros: {
      protein: Math.round(macros.protein),
      carbs: Math.round(macros.carbs),
      fat: Math.round(macros.fat),
    },
    at: at.toISOString(),
  };
}
