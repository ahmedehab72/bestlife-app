import { GYM_DAY_EXERCISES } from "@/data/gym-days";
import type { Exercise, ExerciseCategory, MuscleGroup } from "@/types";

export const EXERCISE_CATEGORIES: { id: ExerciseCategory; label: string }[] = [
  { id: "full-body", label: "Full Body" },
  { id: "yoga", label: "Yoga" },
  { id: "gym", label: "Gym" },
  { id: "cardio", label: "Cardio" },
  { id: "stretch", label: "Stretch" },
];

export const MUSCLE_GROUPS: { id: MuscleGroup; label: string }[] = [
  { id: "legs", label: "Legs" },
  { id: "back", label: "Back" },
  { id: "chest", label: "Chest" },
  { id: "shoulders", label: "Shoulders" },
  { id: "arms", label: "Arms" },
  { id: "core", label: "Core" },
];

export const EXERCISES: Exercise[] = [
  ...GYM_DAY_EXERCISES,
  // Cardio
  { id: "cardio-jump-rope", name: "Exercises with Jumping Rope", category: "cardio", level: "beginner", durationMin: 10, kcal: 110, image: "ex-jump-rope", description: "Skipping rounds with short breaks." },
  { id: "cardio-run", name: "Easy Run", category: "cardio", level: "beginner", durationMin: 30, kcal: 300, image: "cat-cardio", description: "Steady conversational-pace run." },
  { id: "cardio-hiit", name: "HIIT Blast", category: "cardio", level: "advanced", durationMin: 25, kcal: 320, image: "ex-pushup", description: "Intervals of max effort and short rest." },
  { id: "cardio-cycle", name: "Cycling", category: "cardio", level: "beginner", durationMin: 40, kcal: 340, image: "fav-cycling", description: "Steady ride, indoor or outdoor." },
  // Full body
  { id: "fb-plank", name: "Plank Exercises for abs", category: "full-body", level: "beginner", durationMin: 5, kcal: 110, image: "ex-plank", description: "Core-strengthening plank holds." },
  { id: "fb-circuit", name: "Full Body Circuit", category: "full-body", level: "intermediate", durationMin: 35, kcal: 300, image: "ex-athlete", description: "Compound moves, minimal rest." },
  { id: "fb-bodyweight", name: "Bodyweight Basics", category: "full-body", level: "beginner", durationMin: 25, kcal: 180, image: "ex-pushup", description: "No equipment needed." },
  { id: "fb-strength", name: "Total Strength", category: "full-body", level: "advanced", durationMin: 50, kcal: 400, description: "Heavy compound lifts across the body." },
  // Yoga
  { id: "yoga-morning-flow", name: "Morning Flow", category: "yoga", level: "beginner", durationMin: 20, kcal: 80, image: "cat-yoga", description: "Gentle sun-salutation sequence to wake the body up." },
  { id: "yoga-power", name: "Power Yoga", category: "yoga", level: "intermediate", durationMin: 40, kcal: 220, description: "Strength-building flow with longer holds." },
  { id: "yoga-evening", name: "Evening Wind-down", category: "yoga", level: "beginner", durationMin: 15, kcal: 50, description: "Slow stretches to prepare for sleep." },
  // Stretch
  { id: "stretch-arm", name: "Full Shot Man Stretching Arm", category: "stretch", level: "beginner", durationMin: 30, kcal: 110, image: "ex-stretch-arm", description: "Band stretches for arms and shoulders." },
  { id: "stretch-full", name: "Full Body Stretch", category: "stretch", level: "beginner", durationMin: 15, kcal: 45, description: "Head-to-toe mobility routine." },
  { id: "stretch-desk", name: "Desk Reset", category: "stretch", level: "beginner", durationMin: 8, kcal: 25, description: "Quick neck, shoulder and wrist relief." },
];

/** Names of workouts that were removed, so old history still shows what was done. */
export const REMOVED_EXERCISE_NAMES: Record<string, string | undefined> = {
  "gym-dumbbell-curl": "Exercises with Sitting Dumbbells",
  "gym-bench-press": "Dumbbell Bench Press",
  "gym-push-up": "Push-up Ladder",
  "gym-chest": "Chest Press",
  "gym-leg-day": "Leg Day",
  "gym-glutes": "Glute Builder",
  "gym-back": "Back Strength",
  "gym-posture": "Posture Fix",
  "athlete-mono": "Athlete Practicing Monochrome",
};

/** Category circle photo (Home, Profile, list fallback). */
export const CATEGORY_IMAGE: Record<ExerciseCategory, string> = {
  yoga: "cat-yoga",
  gym: "cat-gym",
  cardio: "cat-cardio",
  stretch: "cat-stretch",
  "full-body": "ex-jump-rope",
};

/** Photo for an exercise: its own, or its category's. */
export const exerciseImage = (e: Exercise): string => e.image ?? CATEGORY_IMAGE[e.category];
