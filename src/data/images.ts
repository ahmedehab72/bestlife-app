import type { ImageSourcePropType } from "react-native";

/** Photos exported from the HealthSync Figma design (assets/images/healthsync). */
export const IMAGES = {
  // Onboarding · favorites
  "fav-running": require("../../assets/images/healthsync/fav-running.png"),
  "fav-walking": require("../../assets/images/healthsync/fav-walking.png"),
  "fav-cycling": require("../../assets/images/healthsync/fav-cycling.png"),
  "fav-meal": require("../../assets/images/healthsync/fav-meal.png"),
  "fav-yoga": require("../../assets/images/healthsync/fav-yoga.png"),
  "fav-health": require("../../assets/images/healthsync/fav-health.png"),
  "start-lifter": require("../../assets/images/healthsync/start-lifter.png"),
  // Categories
  "cat-yoga": require("../../assets/images/healthsync/cat-yoga.png"),
  "cat-gym": require("../../assets/images/healthsync/cat-gym.png"),
  "cat-cardio": require("../../assets/images/healthsync/cat-cardio.png"),
  "cat-stretch": require("../../assets/images/healthsync/cat-stretch.png"),
  "cat-full-body": require("../../assets/images/healthsync/cat-fullbody.png"),
  // Home banner
  "banner-woman": require("../../assets/images/healthsync/banner-woman.png"),
  "banner-dumbbell": require("../../assets/images/healthsync/banner-dumbbell.png"),
  // Exercises
  "ex-stretch-arm": require("../../assets/images/healthsync/ex-stretch-arm.png"),
  "ex-athlete": require("../../assets/images/healthsync/ex-athlete.png"),
  "ex-jump-rope": require("../../assets/images/healthsync/ex-jump-rope.png"),
  "ex-plank": require("../../assets/images/healthsync/ex-plank.png"),
  "ex-curl": require("../../assets/images/healthsync/ex-curl.png"),
  "ex-bench": require("../../assets/images/healthsync/ex-bench.png"),
  "ex-pushup": require("../../assets/images/healthsync/ex-pushup.png"),
  // Meals & macros
  "meal-greek-salad": require("../../assets/images/healthsync/meal-greek-salad.png"),
  "meal-veg-salad": require("../../assets/images/healthsync/meal-veg-salad.png"),
  "macro-protein": require("../../assets/images/healthsync/macro-protein.png"),
  "macro-carbs": require("../../assets/images/healthsync/macro-carbs.png"),
  "macro-fat": require("../../assets/images/healthsync/macro-fat.png"),
  // Big backgrounds
  "bg-landing": require("../../assets/images/healthsync/bg-landing.jpg"),
  "bg-dark": require("../../assets/images/healthsync/bg-dark.jpg"),
  "hero-player": require("../../assets/images/healthsync/hero-player.jpg"),
  "hero-schedule": require("../../assets/images/healthsync/hero-schedule.jpg"),
} as const satisfies Record<string, ImageSourcePropType>;

export type ImageKey = keyof typeof IMAGES;
