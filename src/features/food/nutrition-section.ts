import { create } from "zustand";

/** Which half of the Nutrition tab is showing (lets Food flows return to the Food section). */
export const useNutritionSection = create<{ section: "water" | "food"; setSection: (s: "water" | "food") => void }>((set) => ({
  section: "water",
  setSection: (section) => set({ section }),
}));
