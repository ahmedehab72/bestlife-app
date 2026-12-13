import type { GoalType, MealType } from "@/types";

export type MealPlan = {
  id: string;
  name: string;
  type: MealType;
  goals: GoalType[];
  items: { foodId: string; servings: number }[];
  /** Photo shown on the featured cards. */
  image?: string;
};

/** Suggested meals shown on the Meal plans screen. */
export const MEAL_PLANS: MealPlan[] = [
  { id: "p-greek", name: "Greek Salad With Lettuce, Green Onion", type: "lunch", goals: ["lose", "maintain"], image: "meal-greek-salad", items: [{ foodId: "salad", servings: 1 }, { foodId: "tomato", servings: 1 }, { foodId: "olive-oil", servings: 1 }] },
  { id: "p-veg", name: "Salad Of Fresh Vegetables", type: "dinner", goals: ["lose", "maintain", "gain"], image: "meal-veg-salad", items: [{ foodId: "salad", servings: 1 }, { foodId: "cucumber", servings: 1 }, { foodId: "tuna", servings: 1 }, { foodId: "olive-oil", servings: 1 }] },
  { id: "p-oats", name: "Oats & banana bowl", type: "breakfast", goals: ["lose", "maintain"], items: [{ foodId: "oats", servings: 1 }, { foodId: "banana", servings: 1 }, { foodId: "honey", servings: 1 }] },
  { id: "p-eggs", name: "Omelette & toast", type: "breakfast", goals: ["maintain", "gain"], items: [{ foodId: "omelette", servings: 1 }, { foodId: "toast", servings: 2 }, { foodId: "tomato", servings: 1 }] },
  { id: "p-foul", name: "Foul & baladi bread", type: "breakfast", goals: ["maintain", "gain"], items: [{ foodId: "foul", servings: 1 }, { foodId: "baladi-bread", servings: 1 }] },
  { id: "p-chicken", name: "Grilled chicken plate", type: "lunch", goals: ["lose", "maintain"], items: [{ foodId: "chicken-grilled", servings: 1 }, { foodId: "brown-rice", servings: 1 }, { foodId: "salad", servings: 1 }] },
  { id: "p-fish", name: "Grilled fish & greens", type: "lunch", goals: ["lose", "maintain"], items: [{ foodId: "fish-grilled", servings: 1 }, { foodId: "broccoli", servings: 1 }, { foodId: "sweet-potato", servings: 1 }] },
  { id: "p-steak", name: "Steak, rice & salad", type: "lunch", goals: ["gain"], items: [{ foodId: "beef-steak", servings: 1 }, { foodId: "rice", servings: 2 }, { foodId: "salad", servings: 1 }] },
  { id: "p-tuna", name: "Tuna salad", type: "dinner", goals: ["lose"], items: [{ foodId: "tuna", servings: 1 }, { foodId: "salad", servings: 1 }, { foodId: "toast", servings: 1 }] },
  { id: "p-lentil", name: "Lentil soup & bread", type: "dinner", goals: ["lose", "maintain"], items: [{ foodId: "lentil-soup", servings: 1 }, { foodId: "baladi-bread", servings: 1 }] },
  { id: "p-pasta", name: "Chicken pasta", type: "dinner", goals: ["gain", "maintain"], items: [{ foodId: "pasta", servings: 2 }, { foodId: "chicken-grilled", servings: 1 }] },
  { id: "p-yogurt", name: "Yogurt & dates", type: "snack", goals: ["lose", "maintain"], items: [{ foodId: "yogurt", servings: 1 }, { foodId: "dates", servings: 1 }] },
  { id: "p-pb", name: "Banana & peanut butter", type: "snack", goals: ["gain", "maintain"], items: [{ foodId: "banana", servings: 1 }, { foodId: "peanut-butter", servings: 2 }] },
  { id: "p-protein", name: "Protein bar & almonds", type: "snack", goals: ["gain"], items: [{ foodId: "protein-bar", servings: 1 }, { foodId: "almonds", servings: 1 }] },
];
