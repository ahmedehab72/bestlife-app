export type Sex = "male" | "female";
export type GoalType = "lose" | "maintain" | "gain";
export type ActivityLevel = "sedentary" | "light" | "moderate" | "active" | "very-active";
export type FitnessLevel = "beginner" | "intermediate" | "advanced";

export type GoalFocus = "lose" | "gain-muscle" | "fitness" | "healthy";

export type User = {
  name: string;
  email: string;
  sex: Sex;
  age: number;
  weightKg: number;
  heightCm: number;
  goal: GoalType;
  /** What the user picked in onboarding (maps onto `goal`). */
  goalFocus: GoalFocus;
  interests: string[];
  targetWeightKg: number;
  notifications: boolean;
  activity: ActivityLevel;
  level: FitnessLevel;
  /** "HH:mm" */
  wakeTime: string;
  sleepTime: string;
};

export type Macros = { protein: number; carbs: number; fat: number };

export type Goals = {
  waterMl: number;
  calories: number;
  macros: Macros;
  steps: number;
  workoutMinutes: number;
};

/* ── Training ───────────────────────────── */

export type ExerciseCategory = "yoga" | "gym" | "cardio" | "stretch" | "full-body";
export type MuscleGroup = "legs" | "back" | "chest" | "shoulders" | "arms" | "core";

export type Exercise = {
  id: string;
  name: string;
  category: ExerciseCategory;
  muscle?: MuscleGroup;
  level: FitnessLevel;
  durationMin: number;
  /** Rough kcal burned for the default duration. */
  kcal: number;
  description: string;
  /** Key into `data/images.ts`. Falls back to the category photo. */
  image?: string;
  /** The ordered moves of this plan (from the server). Empty = a generated routine. */
  moves?: PlanMove[];
};

/** One step of a workout plan: which move, how long, and the rest after it. */
export type PlanMove = { moveId: string; seconds: number; rest: number };

/** A single exercise from the library, with its GIF and what it targets. */
export type Move = {
  id: string;
  name: string;
  category: ExerciseCategory;
  muscle?: MuscleGroup;
  level: FitnessLevel;
  equipment: string;
  primaryMuscles: string[];
  secondaryMuscles: string[];
  instructions: string[];
  tips: string;
  /** Animated GIF (admin upload). When absent, `frames` are flipped to look animated. */
  gifUrl?: string;
  frames: string[];
};

/** A progress check-in: weight and/or a photo, with a note. */
export type Checkin = {
  id: string;
  /** "YYYY-MM-DD" */
  date: string;
  kg?: number;
  /** Local file URI (this device). */
  photoUri?: string;
  /** Path in the private `progress` bucket once uploaded. */
  photoPath?: string;
  note: string;
  /** True once the server has this check-in (and its photo). */
  synced?: boolean;
};

export type WorkoutLog = {
  id: string;
  exerciseId: string;
  durationMin: number;
  kcal: number;
  /** ISO timestamp */
  at: string;
};

/* ── Water ──────────────────────────────── */

export type DrinkType = {
  id: string;
  name: string;
  /** 0–1: how much of the volume counts toward hydration. */
  hydration: number;
  /** mg per 100ml */
  caffeinePer100ml: number;
  /** Lucide icon name, resolved in the UI layer. */
  icon: string;
  category?: "water" | "hot" | "cold" | "dairy" | "juice" | "energy" | "other";
  /** Per 100 ml. */
  kcalPer100ml?: number;
  sugarPer100ml?: number;
  /** https image (from the admin dashboard). */
  image?: string;
  description?: string;
  benefits?: string[];
  tip?: string;
};

export type Drink = {
  id: string;
  typeId: string;
  amountMl: number;
  at: string;
};

/* ── Food ───────────────────────────────── */

export type MealType = "breakfast" | "lunch" | "dinner" | "snack";

export type FoodItem = {
  id: string;
  name: string;
  /** Serving description, e.g. "1 medium" or "100 g". */
  serving: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

export type Meal = {
  id: string;
  type: MealType;
  items: { foodId: string; servings: number }[];
  /** Totals precomputed at log time. */
  calories: number;
  macros: Macros;
  at: string;
};

/* ── Daily log ──────────────────────────── */

export type DailyLog = {
  /** "YYYY-MM-DD" (local date) */
  date: string;
  workouts: WorkoutLog[];
  steps: number;
  sleepHours: number;
  heartRate: number;
  drinks: Drink[];
  meals: Meal[];
};
