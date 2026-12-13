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
];

export const EXERCISES: Exercise[] = [
  // Yoga
  { id: "yoga-morning-flow", name: "Morning Flow", category: "yoga", level: "beginner", durationMin: 20, kcal: 80, description: "Gentle sun-salutation sequence to wake the body up." },
  { id: "yoga-power", name: "Power Yoga", category: "yoga", level: "intermediate", durationMin: 40, kcal: 220, description: "Strength-building flow with longer holds." },
  { id: "yoga-evening", name: "Evening Wind-down", category: "yoga", level: "beginner", durationMin: 15, kcal: 50, description: "Slow stretches to prepare for sleep." },
  // Gym
  { id: "gym-leg-day", name: "Leg Day", category: "gym", muscle: "legs", level: "intermediate", durationMin: 45, kcal: 320, description: "Squats, lunges and leg press." },
  { id: "gym-glutes", name: "Glute Builder", category: "gym", muscle: "legs", level: "beginner", durationMin: 30, kcal: 210, description: "Hip thrusts, bridges and step-ups." },
  { id: "gym-back", name: "Back Strength", category: "gym", muscle: "back", level: "intermediate", durationMin: 40, kcal: 280, description: "Rows, pull-downs and deadlifts." },
  { id: "gym-posture", name: "Posture Fix", category: "gym", muscle: "back", level: "beginner", durationMin: 20, kcal: 110, description: "Light band work for upper back." },
  { id: "gym-chest", name: "Chest Press", category: "gym", muscle: "chest", level: "intermediate", durationMin: 40, kcal: 290, description: "Bench press, flyes and push-ups." },
  { id: "gym-push-up", name: "Push-up Ladder", category: "gym", muscle: "chest", level: "beginner", durationMin: 15, kcal: 100, description: "Progressive push-up sets." },
  // Cardio
  { id: "cardio-run", name: "Easy Run", category: "cardio", level: "beginner", durationMin: 30, kcal: 300, description: "Steady conversational-pace run." },
  { id: "cardio-hiit", name: "HIIT Blast", category: "cardio", level: "advanced", durationMin: 25, kcal: 320, description: "Intervals of max effort and short rest." },
  { id: "cardio-cycle", name: "Cycling", category: "cardio", level: "beginner", durationMin: 40, kcal: 340, description: "Steady ride, indoor or outdoor." },
  { id: "cardio-jump-rope", name: "Jump Rope", category: "cardio", level: "intermediate", durationMin: 15, kcal: 180, description: "Skipping rounds with short breaks." },
  // Stretch
  { id: "stretch-full", name: "Full Body Stretch", category: "stretch", level: "beginner", durationMin: 15, kcal: 45, description: "Head-to-toe mobility routine." },
  { id: "stretch-desk", name: "Desk Reset", category: "stretch", level: "beginner", durationMin: 8, kcal: 25, description: "Quick neck, shoulder and wrist relief." },
  // Full body
  { id: "fb-circuit", name: "Full Body Circuit", category: "full-body", level: "intermediate", durationMin: 35, kcal: 300, description: "Compound moves, minimal rest." },
  { id: "fb-bodyweight", name: "Bodyweight Basics", category: "full-body", level: "beginner", durationMin: 25, kcal: 180, description: "No equipment needed." },
  { id: "fb-strength", name: "Total Strength", category: "full-body", level: "advanced", durationMin: 50, kcal: 400, description: "Heavy compound lifts across the body." },
];

export const getExercise = (id: string) => EXERCISES.find((e) => e.id === id);
