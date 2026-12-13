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
