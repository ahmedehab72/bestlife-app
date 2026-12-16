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
export type PlanMove = {
  moveId: string;
  seconds: number;
  rest: number;
  /** Strength workouts only: sets × reps, and the part of the muscle this move trains ("Front thigh"). */
  sets?: number;
  repsMin?: number;
  repsMax?: number;
  /** "sec" = a timed hold (plank): the rep numbers are seconds. */
  unit?: "reps" | "sec";
  focus?: string;
};

/* ── Training plan (gym) ────────────────── */

export type PlannedMove = {
  moveId: string;
  /** Kept so the plan still reads well if the library isn't loaded. */
  name: string;
  focus: string;
  sets: number;
  repsMin: number;
  repsMax: number;
  unit: "reps" | "sec";
  /** Rest between sets, in seconds. */
  rest: number;
};

export type PlanSession = {
  id: string;
  /** Training week 1–4. Stays the same when the session slides to a later date. */
  week: number;
  /** "YYYY-MM-DD" */
  date: string;
  title: string;
  muscles: MuscleGroup[];
  moves: PlannedMove[];
  done: boolean;
};

export type TrainingPlan = {
  id: string;
  source: "ai" | "template" | "manual";
  /** One line from the coach about why the plan looks like this. */
  note: string;
  startDate: string;
  /** Training weekdays, 0 = Sunday. */
  weekdays: number[];
  /** "HH:mm" */
  time: string;
  minutes: number;
  reminder: boolean;
  sessions: PlanSession[];
};

export type SetLog = { kg: number; reps: number; done: boolean };
export type MoveLog = PlannedMove & { log: SetLog[] };
export type Feel = "easy" | "right" | "hard";

/** A finished strength workout: what was really lifted. */
export type TrainingLog = {
  id: string;
  planSessionId?: string;
  title: string;
  /** "YYYY-MM-DD" */
  date: string;
  /** ISO timestamp */
  at: string;
  durationSec: number;
  kcal: number;
  feel?: Feel;
  /** Deliberately easy session (deload week, tired): not used to judge progress. */
  light: boolean;
  moves: MoveLog[];
  synced?: boolean;
};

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
  /** Meals this food belongs to. Missing or empty = every meal (foods saved before categories existed). */
  meals?: MealType[];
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
