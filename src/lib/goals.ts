import type { ActivityLevel, Goals, GoalType, Macros, User } from "@/types";

const ACTIVITY_FACTOR: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  "very-active": 1.9,
};

/** Extra water per activity level, in ml. */
const ACTIVITY_WATER_ML: Record<ActivityLevel, number> = {
  sedentary: 0,
  light: 250,
  moderate: 500,
  active: 750,
  "very-active": 1000,
};

const GOAL_CALORIE_DELTA: Record<GoalType, number> = { lose: -500, maintain: 0, gain: 400 };

/** Extra water for every hour of training. */
export const WORKOUT_WATER_ML_PER_HOUR = 500;

const roundTo = (n: number, step: number) => Math.round(n / step) * step;

/** Basal metabolic rate — Mifflin-St Jeor. */
export function calcBmr(u: Pick<User, "sex" | "weightKg" | "heightCm" | "age">): number {
  const base = 10 * u.weightKg + 6.25 * u.heightCm - 5 * u.age;
  return u.sex === "male" ? base + 5 : base - 161;
}

/** 35ml per kg + an activity allowance. */
export function calcWaterGoal(u: Pick<User, "weightKg" | "activity">): number {
  return roundTo(35 * u.weightKg + ACTIVITY_WATER_ML[u.activity], 50);
}

export function calcCalorieGoal(u: User): number {
  const tdee = calcBmr(u) * ACTIVITY_FACTOR[u.activity];
  // Never plan below a safe floor.
  const floor = u.sex === "male" ? 1500 : 1200;
  return Math.max(floor, roundTo(tdee + GOAL_CALORIE_DELTA[u.goal], 10));
}

/** Split calories into grams: protein by body weight, fat 28%, carbs the rest. */
export function calcMacros(calories: number, u: Pick<User, "weightKg" | "goal">): Macros {
  const proteinPerKg = u.goal === "gain" ? 2 : u.goal === "lose" ? 1.8 : 1.5;
  const protein = Math.round(u.weightKg * proteinPerKg);
  const fat = Math.round((calories * 0.28) / 9);
  const carbs = Math.max(0, Math.round((calories - protein * 4 - fat * 9) / 4));
  return { protein, carbs, fat };
}

export function calcGoals(u: User): Goals {
  const calories = calcCalorieGoal(u);
  return {
    waterMl: calcWaterGoal(u),
    calories,
    macros: calcMacros(calories, u),
    steps: u.goal === "lose" ? 10000 : 8000,
    workoutMinutes: u.goal === "lose" ? 45 : 30,
  };
}

/** Water goal for a given day: base goal + 500ml per hour of training. */
export function adjustedWaterGoal(baseMl: number, workoutMinutes: number): number {
  return Math.round(baseMl + (workoutMinutes / 60) * WORKOUT_WATER_ML_PER_HOUR);
}
