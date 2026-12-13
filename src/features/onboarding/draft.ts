import { create } from "zustand";

import { calcCalorieGoal, calcGoals, calcMacros, calcWaterGoal } from "@/lib/goals";
import type { ActivityLevel, FitnessLevel, GoalFocus, Goals, GoalType, Sex, User } from "@/types";

export type WaterPlan = "easy" | "recommended" | "active" | "athlete";
export type WeightUnit = "kg" | "lb";
export type HeightUnit = "cm" | "ft";

export const WATER_PLAN_FACTOR: Record<WaterPlan, number> = {
  easy: 0.85,
  recommended: 1,
  active: 1.15,
  athlete: 1.3,
};

export const GOAL_FOCUS_TO_TYPE: Record<GoalFocus, GoalType> = {
  lose: "lose",
  "gain-muscle": "gain",
  fitness: "maintain",
  healthy: "maintain",
};

/** Answers collected so far. Every field has a sensible default, so "Skip" simply leaves it. */
export type Draft = {
  interests: string[];
  age: number;
  sex: Sex;
  weightKg: number;
  targetWeightKg: number;
  heightCm: number;
  weightUnit: WeightUnit;
  heightUnit: HeightUnit;
  activity: ActivityLevel;
  level: FitnessLevel;
  goalFocus: GoalFocus;
  wakeHour: number;
  sleepHour: number;
  waterPlan: WaterPlan;
  /** kcal added to / removed from the calculated target. */
  calorieAdjust: number;
  notifications: boolean;
};

const DEFAULTS: Draft = {
  interests: [],
  age: 28,
  sex: "female",
  weightKg: 70,
  targetWeightKg: 65,
  heightCm: 170,
  weightUnit: "kg",
  heightUnit: "cm",
  activity: "light",
  level: "beginner",
  goalFocus: "healthy",
  wakeHour: 7,
  sleepHour: 23,
  waterPlan: "recommended",
  calorieAdjust: 0,
  notifications: false,
};

type DraftStore = Draft & {
  set: (patch: Partial<Draft>) => void;
  reset: () => void;
};

export const useOnboardingDraft = create<DraftStore>((set) => ({
  ...DEFAULTS,
  set: (patch) => set(patch),
  reset: () => set(DEFAULTS),
}));

const hhmm = (h: number) => `${String(h).padStart(2, "0")}:00`;

export function draftToUser(d: Draft, identity: { name: string; email: string }): User {
  return {
    name: identity.name || "Friend",
    email: identity.email,
    sex: d.sex,
    age: d.age,
    weightKg: d.weightKg,
    heightCm: d.heightCm,
    goal: GOAL_FOCUS_TO_TYPE[d.goalFocus],
    goalFocus: d.goalFocus,
    interests: d.interests,
    targetWeightKg: d.targetWeightKg,
    notifications: d.notifications,
    activity: d.activity,
    level: d.level,
    wakeTime: hhmm(d.wakeHour),
    sleepTime: hhmm(d.sleepHour),
  };
}

const roundTo = (n: number, step: number) => Math.round(n / step) * step;

export const waterForPlan = (user: User, plan: WaterPlan) =>
  roundTo(calcWaterGoal(user) * WATER_PLAN_FACTOR[plan], 50);

export const calorieTarget = (user: User, adjust: number) => Math.max(1000, calcCalorieGoal(user) + adjust);

/** Final goals: the calculated ones plus the user's tweaks on steps 10 and 11. */
export function draftToGoals(user: User, d: Draft): Goals {
  const base = calcGoals(user);
  const calories = calorieTarget(user, d.calorieAdjust);
  return {
    ...base,
    waterMl: waterForPlan(user, d.waterPlan),
    calories,
    macros: calcMacros(calories, user),
  };
}
