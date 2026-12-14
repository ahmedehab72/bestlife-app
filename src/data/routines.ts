import type { Exercise, ExerciseCategory, Move as LibraryMove, MuscleGroup } from "@/types";

/** One timed segment of a workout. `moveId` links to the exercise library (GIF, details) when the plan has real moves. */
export type Move = { name: string; kind: "work" | "rest"; seconds: number; moveId?: string };

const POOLS: Record<ExerciseCategory | MuscleGroup, string[]> = {
  yoga: ["Mountain pose", "Cat–cow", "Downward dog", "Warrior I", "Warrior II", "Triangle pose", "Child's pose", "Cobra", "Bridge", "Seated twist"],
  stretch: ["Neck rolls", "Shoulder stretch", "Chest opener", "Hamstring stretch", "Quad stretch", "Hip opener", "Spinal twist", "Calf stretch"],
  cardio: ["Jumping jacks", "High knees", "Butt kicks", "Skaters", "Mountain climbers", "Burpees", "Fast feet", "Jump squats"],
  "full-body": ["Squats", "Push-ups", "Lunges", "Plank", "Glute bridges", "Burpees", "Superman", "Bicycle crunches"],
  gym: ["Warm-up set", "Compound lift", "Accessory set", "Core finisher"],
  legs: ["Squats", "Walking lunges", "Leg press", "Romanian deadlift", "Calf raises", "Step-ups", "Glute bridges", "Wall sit"],
  back: ["Bent-over rows", "Lat pull-down", "Deadlift", "Seated cable row", "Superman", "Reverse fly", "Face pulls", "Back extension"],
  shoulders: ["Shoulder press", "Lateral raise", "Front raise", "Face pulls", "Reverse fly", "Arnold press"],
  arms: ["Bicep curls", "Hammer curls", "Triceps pushdown", "Dips", "Skull crushers", "Concentration curl"],
  core: ["Plank", "Crunches", "Leg raises", "Russian twist", "Dead bug", "Bicycle crunches"],
  chest: ["Bench press", "Push-ups", "Incline press", "Chest fly", "Dips", "Cable crossover", "Decline push-ups", "Plank to push-up"],
};

/**
 * Builds the timed routine for a workout: work/rest segments that add up to
 * the workout's duration (uses the plan's real moves from the library; falls back to a generated list offline).
 */
export function getRoutine(ex: Exercise, library: LibraryMove[] = []): Move[] {
  const planned = (ex.moves ?? []).flatMap((pm) => {
    const m = library.find((x) => x.id === pm.moveId);
    return m ? [{ m, pm }] : [];
  });
  if (planned.length > 0) {
    const out: Move[] = [];
    planned.forEach(({ m, pm }, i) => {
      out.push({ name: m.name, kind: "work", seconds: pm.seconds, moveId: m.id });
      if (pm.rest > 0 && i < planned.length - 1) out.push({ name: "Rest", kind: "rest", seconds: pm.rest });
    });
    return out;
  }
  const pool = POOLS[ex.muscle ?? ex.category];
  const slow = ex.category === "yoga" || ex.category === "stretch";
  const work = slow ? 60 : 45;
  const rest = slow ? 0 : 15;
  const count = Math.max(3, Math.round((ex.durationMin * 60) / (work + rest)));

  const moves: Move[] = [];
  for (let i = 0; i < count; i++) {
    moves.push({ name: pool[i % pool.length], kind: "work", seconds: work });
    if (rest > 0 && i < count - 1) moves.push({ name: "Rest", kind: "rest", seconds: rest });
  }
  return moves;
}
