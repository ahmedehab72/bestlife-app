import { create } from "zustand";
import { persist } from "zustand/middleware";

import { uid } from "@/lib/date";
import type { FoodItem, MealType } from "@/types";

import { persistOptions } from "./storage";

/** A food the user created. `synced` is true once the server has it. */
export type MyFood = FoodItem & { synced?: boolean };
/** A meal the user built from foods (own or shared) so they can log it in one tap. */
export type MyMeal = {
  id: string;
  name: string;
  type: MealType;
  items: { foodId: string; servings: number }[];
  /** Photo file on this device, and its type. */
  photoUri?: string;
  photoMime?: string;
  /** The account's copy in the private photos bucket. */
  imagePath?: string;
  synced?: boolean;
};

type MyFoodState = {
  foods: MyFood[];
  meals: MyMeal[];
  addFood: (f: Omit<FoodItem, "id">) => string;
  updateFood: (id: string, patch: Partial<Omit<FoodItem, "id">>) => void;
  removeFood: (id: string) => void;
  addMeal: (m: Omit<MyMeal, "id">) => string;
  updateMeal: (id: string, patch: Partial<Omit<MyMeal, "id">>) => void;
  removeMeal: (id: string) => void;
};

/** The user's own foods and meals, kept on the device and synced to the account. */
export const useMyFood = create<MyFoodState>()(
  persist(
    (set) => ({
      foods: [],
      meals: [],
      addFood: (f) => {
        const id = uid();
        set((s) => ({ foods: [{ ...f, id }, ...s.foods] }));
        return id;
      },
      updateFood: (id, patch) => set((s) => ({ foods: s.foods.map((f) => (f.id === id ? { ...f, ...patch, synced: false } : f)) })),
      removeFood: (id) => set((s) => ({ foods: s.foods.filter((f) => f.id !== id) })),
      addMeal: (m) => {
        const id = uid();
        set((s) => ({ meals: [{ ...m, id }, ...s.meals] }));
        return id;
      },
      updateMeal: (id, patch) => set((s) => ({ meals: s.meals.map((m) => (m.id === id ? { ...m, ...patch, synced: false } : m)) })),
      removeMeal: (id) => set((s) => ({ meals: s.meals.filter((m) => m.id !== id) })),
    }),
    persistOptions("my-food"),
  ),
);
