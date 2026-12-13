import type { DrinkType } from "@/types";

export const DRINK_TYPES: DrinkType[] = [
  { id: "water", name: "Water", hydration: 1, caffeinePer100ml: 0, icon: "Droplet" },
  { id: "coffee", name: "Coffee", hydration: 0.8, caffeinePer100ml: 40, icon: "Coffee" },
  { id: "tea", name: "Tea", hydration: 0.95, caffeinePer100ml: 20, icon: "CupSoda" },
  { id: "juice", name: "Juice", hydration: 0.85, caffeinePer100ml: 0, icon: "GlassWater" },
  { id: "milk", name: "Milk", hydration: 0.9, caffeinePer100ml: 0, icon: "Milk" },
  { id: "sparkling", name: "Sparkling Water", hydration: 1, caffeinePer100ml: 0, icon: "Sparkles" },
  { id: "smoothie", name: "Smoothie", hydration: 0.8, caffeinePer100ml: 0, icon: "Blend" },
  { id: "energy", name: "Energy Drink", hydration: 0.7, caffeinePer100ml: 32, icon: "Zap" },
];

export const getDrinkType = (id: string) => DRINK_TYPES.find((d) => d.id === id);

/** Quick-add amounts in ml. */
export const DRINK_PRESETS_ML = [150, 250, 330, 500];

/** Per 100 ml, plus a short tip shown on the drink detail screen. */
export const DRINK_FACTS: Record<string, { kcal: number; sugarG: number; tip: string }> = {
  water: { kcal: 0, sugarG: 0, tip: "The best choice. Sip steadily through the day rather than all at once." },
  coffee: { kcal: 1, sugarG: 0, tip: "Keep caffeine under 400 mg a day and avoid it late in the evening." },
  tea: { kcal: 1, sugarG: 0, tip: "Unsweetened tea hydrates almost as well as water." },
  juice: { kcal: 45, sugarG: 10, tip: "Naturally sweet but sugary — a small glass is plenty." },
  milk: { kcal: 50, sugarG: 5, tip: "Adds protein and calcium. Counts toward your calories too." },
  sparkling: { kcal: 0, sugarG: 0, tip: "A fizzy swap for water. Check the label for added sugar." },
  smoothie: { kcal: 60, sugarG: 11, tip: "Filling and nutritious, but it counts as food as well as drink." },
  energy: { kcal: 45, sugarG: 11, tip: "High caffeine and sugar. Best kept occasional." },
};

/** Recommended maximum daily caffeine, in mg. */
export const CAFFEINE_LIMIT_MG = 400;
