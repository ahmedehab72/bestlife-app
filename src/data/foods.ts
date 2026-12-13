import type { FoodItem } from "@/types";

const f = (
  id: string,
  name: string,
  serving: string,
  calories: number,
  protein: number,
  carbs: number,
  fat: number,
): FoodItem => ({ id, name, serving, calories, protein, carbs, fat });

/** Values per serving (approximate). */
export const FOODS: FoodItem[] = [
  // Breakfast
  f("egg-boiled", "Boiled Egg", "1 large", 78, 6, 0.6, 5),
  f("omelette", "Omelette", "2 eggs", 190, 13, 1, 15),
  f("foul", "Foul Medames", "1 cup", 220, 13, 33, 4),
  f("falafel", "Falafel (Ta'ameya)", "3 pieces", 200, 8, 21, 10),
  f("oats", "Oatmeal", "1 cup cooked", 160, 6, 27, 3),
  f("yogurt", "Greek Yogurt", "170 g", 100, 17, 6, 0.7),
  f("white-cheese", "White Cheese", "50 g", 130, 8, 2, 10),
  f("baladi-bread", "Baladi Bread", "1 loaf", 190, 7, 38, 1),
  f("toast", "Whole Wheat Toast", "1 slice", 80, 4, 14, 1),
  f("honey", "Honey", "1 tbsp", 64, 0, 17, 0),
  // Mains
  f("chicken-grilled", "Grilled Chicken Breast", "150 g", 250, 46, 0, 5),
  f("chicken-fried", "Fried Chicken", "1 piece", 290, 21, 10, 19),
  f("beef-kofta", "Kofta", "3 pieces", 330, 24, 6, 23),
  f("beef-steak", "Beef Steak", "150 g", 380, 38, 0, 24),
  f("fish-grilled", "Grilled Fish", "150 g", 210, 36, 0, 7),
  f("tuna", "Tuna (canned)", "1 can", 120, 26, 0, 1),
  f("shawarma", "Chicken Shawarma Sandwich", "1 sandwich", 480, 30, 42, 20),
  f("koshari", "Koshari", "1 plate", 520, 16, 92, 10),
  f("molokhia", "Molokhia", "1 cup", 90, 6, 10, 3),
  f("mahshi", "Mahshi (Stuffed Veg)", "4 pieces", 260, 6, 42, 8),
  f("lentil-soup", "Lentil Soup", "1 bowl", 180, 12, 30, 2),
  f("pizza", "Pizza Slice", "1 slice", 285, 12, 36, 10),
  f("burger", "Beef Burger", "1 burger", 540, 28, 40, 29),
  // Sides / carbs
  f("rice", "White Rice", "1 cup cooked", 205, 4, 45, 0.4),
  f("brown-rice", "Brown Rice", "1 cup cooked", 215, 5, 45, 1.8),
  f("pasta", "Pasta", "1 cup cooked", 220, 8, 43, 1.3),
  f("potato-boiled", "Boiled Potato", "1 medium", 160, 4, 37, 0.2),
  f("fries", "French Fries", "1 medium", 365, 4, 48, 17),
  f("sweet-potato", "Sweet Potato", "1 medium", 112, 2, 26, 0.1),
  // Veg
  f("salad", "Green Salad", "1 bowl", 45, 2, 8, 0.5),
  f("cucumber", "Cucumber", "1 medium", 30, 1, 7, 0.2),
  f("tomato", "Tomato", "1 medium", 22, 1, 5, 0.2),
  f("broccoli", "Broccoli", "1 cup", 55, 4, 11, 0.6),
  f("carrot", "Carrot", "1 medium", 25, 0.6, 6, 0.1),
  // Fruit
  f("banana", "Banana", "1 medium", 105, 1.3, 27, 0.4),
  f("apple", "Apple", "1 medium", 95, 0.5, 25, 0.3),
  f("orange", "Orange", "1 medium", 62, 1.2, 15, 0.2),
  f("dates", "Dates", "3 pieces", 200, 1.7, 54, 0.2),
  f("mango", "Mango", "1 cup", 100, 1.4, 25, 0.6),
  f("grapes", "Grapes", "1 cup", 104, 1.1, 27, 0.2),
  f("watermelon", "Watermelon", "1 cup", 46, 0.9, 11, 0.2),
  // Snacks / fats / sweets
  f("almonds", "Almonds", "28 g", 165, 6, 6, 14),
  f("peanut-butter", "Peanut Butter", "1 tbsp", 95, 4, 3, 8),
  f("protein-bar", "Protein Bar", "1 bar", 210, 20, 22, 7),
  f("chips", "Potato Chips", "1 small bag", 150, 2, 15, 10),
  f("chocolate", "Dark Chocolate", "30 g", 170, 2, 13, 12),
  f("basbousa", "Basbousa", "1 piece", 250, 3, 40, 9),
  f("kunafa", "Kunafa", "1 piece", 340, 6, 38, 18),
  f("ice-cream", "Ice Cream", "1 scoop", 140, 2, 16, 7),
  f("olive-oil", "Olive Oil", "1 tbsp", 120, 0, 0, 14),
  f("hummus", "Hummus", "3 tbsp", 100, 4, 9, 6),
  f("tahini", "Tahini", "1 tbsp", 90, 3, 3, 8),
];

export const getFood = (id: string) => FOODS.find((x) => x.id === id);
