import { create } from "zustand";

import { calcGoals } from "@/lib/goals";
import type { ActivityLevel, FitnessLevel, GoalFocus, Goals, GoalType, Sex, User } from "@/types";

export type WeightUnit = "kg" | "lb";
export type HeightUnit = "cm" | "ft";

export const GOAL_FOCUS_TO_TYPE: Record<GoalFocus, GoalType> = {
  lose: "lose",
  "gain-muscle": "gain",
  fitness: "maintain",
  healthy: "maintain",
};

/** Training level also sets the starting activity level (the design doesn't ask for it separately). */
const ACTIVITY_FOR_LEVEL: Record<FitnessLevel, ActivityLevel> = {
  beginner: "light",
  intermediate: "moderate",
  advanced: "active",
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
  level: FitnessLevel;
  goalFocus: GoalFocus;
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
  level: "beginner",
  goalFocus: "fitness",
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
    notifications: false,
    activity: ACTIVITY_FOR_LEVEL[d.level],
    level: d.level,
    wakeTime: "07:00",
    sleepTime: "23:00",
  };
}

export const draftToGoals = (user: User): Goals => calcGoals(user);
