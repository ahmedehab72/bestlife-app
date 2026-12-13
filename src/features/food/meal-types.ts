import type { MealType } from "@/types";

export const MEAL_TYPES: { id: MealType; label: string }[] = [
  { id: "breakfast", label: "Breakfast" },
  { id: "lunch", label: "Lunch" },
  { id: "dinner", label: "Dinner" },
  { id: "snack", label: "Snacks" },
];

export const mealLabel = (t: MealType) => MEAL_TYPES.find((m) => m.id === t)?.label ?? t;

/** A sensible default meal for the current time of day. */
export function defaultMealType(now: Date = new Date()): MealType {
  const h = now.getHours();
  if (h < 11) return "breakfast";
  if (h < 16) return "lunch";
  if (h < 21) return "dinner";
  return "snack";
}

export const isMealType = (v: unknown): v is MealType => MEAL_TYPES.some((m) => m.id === v);
