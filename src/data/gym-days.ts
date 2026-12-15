import type { Exercise, MuscleGroup, PlannedMove } from "@/types";

type Day = { id: string; name: string; description: string; durationMin: number; kcal: number; image?: string; moves: PlannedMove[] };

const m = (moveId: string, name: string, focus: string, sets: number, repsMin: number, repsMax: number, rest: number, unit: "reps" | "sec" = "reps"): PlannedMove => ({
  moveId, name, focus, sets, repsMin, repsMax, rest, unit,
});

/**
 * The six gym days. Moves are ordered most important first, because shorter sessions keep the first ones.
 * The same days are seeded in the database (migration …1000_gym_training.sql), where admins can edit them;
 * this copy is what the app uses offline or before that arrives.
 */
export const GYM_DAYS: Record<MuscleGroup, Day> = {
  chest: {
    id: "gym-day-chest", name: "Chest Day", description: "Every part of the chest: middle, upper, lower, outer and inner.", durationMin: 50, kcal: 280, image: "ex-bench",
    moves: [
      m("gym-barbell-bench-press-medium-grip", "Barbell Bench Press", "Middle chest", 3, 8, 12, 120),
      m("gym-incline-dumbbell-press", "Incline Dumbbell Press", "Upper chest", 3, 8, 12, 90),
      m("gym-decline-barbell-bench-press", "Decline Barbell Bench Press", "Lower chest", 3, 8, 12, 90),
      m("gym-butterfly", "Butterfly", "Inner chest", 3, 10, 15, 60),
      m("gym-dumbbell-flyes", "Dumbbell Flyes", "Outer chest", 3, 10, 15, 60),
    ],
  },
  back: {
    id: "gym-day-back", name: "Back Day", description: "Width, thickness and a strong lower back.", durationMin: 50, kcal: 290, image: "ex-curl",
    moves: [
      m("gym-wide-grip-lat-pulldown", "Wide-Grip Lat Pulldown", "Lats (width)", 3, 8, 12, 90),
      m("gym-bent-over-barbell-row", "Bent Over Barbell Row", "Upper back (thickness)", 3, 8, 12, 120),
      m("gym-seated-cable-rows", "Seated Cable Rows", "Middle back", 3, 10, 12, 90),
      m("gym-one-arm-dumbbell-row", "One-Arm Dumbbell Row", "Lats (each side)", 3, 10, 12, 60),
      m("gym-hyperextensions-back-extensions", "Back Extensions", "Lower back", 3, 12, 15, 60),
    ],
  },
  legs: {
    id: "gym-day-legs", name: "Leg Day", description: "Knees, front thigh, back thigh, lunges and calves.", durationMin: 55, kcal: 340, image: "ex-athlete",
    moves: [
      m("gym-barbell-squat", "Barbell Squat", "Knees & whole leg", 3, 8, 12, 120),
      m("gym-lying-leg-curls", "Lying Leg Curls", "Back thigh (hamstrings)", 3, 10, 12, 75),
      m("gym-leg-extensions", "Leg Extensions", "Front thigh (quads)", 3, 10, 15, 75),
      m("gym-barbell-lunge", "Barbell Lunge", "Lunge: thighs & glutes", 3, 8, 12, 90),
      m("gym-standing-calf-raises", "Standing Calf Raises", "Calves", 4, 12, 15, 45),
    ],
  },
  shoulders: {
    id: "gym-day-shoulders", name: "Shoulder Day", description: "Front, side and rear shoulder for a balanced shape.", durationMin: 45, kcal: 240,
    moves: [
      m("gym-dumbbell-shoulder-press", "Dumbbell Shoulder Press", "Whole shoulder", 3, 8, 12, 90),
      m("gym-side-lateral-raise", "Side Lateral Raise", "Side shoulder", 3, 12, 15, 60),
      m("gym-reverse-flyes", "Reverse Flyes", "Rear shoulder", 3, 12, 15, 60),
      m("gym-front-dumbbell-raise", "Front Dumbbell Raise", "Front shoulder", 3, 10, 15, 60),
      m("gym-face-pull", "Face Pull", "Rear shoulder & traps", 3, 12, 15, 60),
    ],
  },
  arms: {
    id: "gym-day-arms", name: "Arm Day", description: "Biceps and triceps, one after the other.", durationMin: 45, kcal: 220, image: "ex-curl",
    moves: [
      m("gym-barbell-curl", "Barbell Curl", "Biceps", 3, 8, 12, 75),
      m("gym-triceps-pushdown", "Triceps Pushdown", "Triceps", 3, 10, 12, 60),
      m("gym-hammer-curls", "Hammer Curls", "Forearm & outer biceps", 3, 10, 12, 60),
      m("gym-lying-triceps-press", "Lying Triceps Press", "Triceps (long head)", 3, 8, 12, 75),
      m("gym-seated-dumbbell-curl", "Seated Dumbbell Curl", "Biceps peak", 3, 10, 12, 60),
    ],
  },
  core: {
    id: "gym-day-core", name: "Abs Day", description: "Upper abs, lower abs, sides and deep core.", durationMin: 30, kcal: 150, image: "ex-plank",
    moves: [
      m("gym-cable-crunch", "Cable Crunch", "Upper abs", 3, 12, 15, 60),
      m("gym-lying-leg-raise", "Lying Leg Raise", "Lower abs", 3, 10, 15, 60),
      m("gym-russian-twist", "Russian Twist", "Sides (obliques)", 3, 16, 24, 45),
      m("gym-crunches", "Crunches", "Upper abs", 3, 15, 20, 45),
      m("gym-plank", "Plank", "Deep core", 3, 30, 60, 45, "sec"),
    ],
  },
};

export const GYM_MUSCLES = Object.keys(GYM_DAYS) as MuscleGroup[];
export const MUSCLE_LABEL: Record<MuscleGroup, string> = { chest: "Chest", back: "Back", legs: "Legs", shoulders: "Shoulders", arms: "Arms", core: "Abs" };

/** The gym days as catalogue workouts (bundled fallback). */
export const GYM_DAY_EXERCISES: Exercise[] = GYM_MUSCLES.map((muscle) => {
  const d = GYM_DAYS[muscle];
  return {
    id: d.id, name: d.name, category: "gym", muscle, level: "beginner", durationMin: d.durationMin, kcal: d.kcal, description: d.description,
    ...(d.image ? { image: d.image } : {}),
    moves: d.moves.map(({ moveId, focus, sets, repsMin, repsMax, rest, unit }) => ({ moveId, focus, sets, repsMin, repsMax, rest, unit, seconds: 45 })),
  };
});
