import type { Exercise, ExerciseCategory, MuscleGroup } from "@/types";

export type Move = { name: string; kind: "work" | "rest"; seconds: number };

const POOLS: Record<ExerciseCategory | MuscleGroup, string[]> = {
  yoga: ["Mountain pose", "Cat–cow", "Downward dog", "Warrior I", "Warrior II", "Triangle pose", "Child's pose", "Cobra", "Bridge", "Seated twist"],
  stretch: ["Neck rolls", "Shoulder stretch", "Chest opener", "Hamstring stretch", "Quad stretch", "Hip opener", "Spinal twist", "Calf stretch"],
  cardio: ["Jumping jacks", "High knees", "Butt kicks", "Skaters", "Mountain climbers", "Burpees", "Fast feet", "Jump squats"],
  "full-body": ["Squats", "Push-ups", "Lunges", "Plank", "Glute bridges", "Burpees", "Superman", "Bicycle crunches"],
  gym: ["Warm-up set", "Compound lift", "Accessory set", "Core finisher"],
  legs: ["Squats", "Walking lunges", "Leg press", "Romanian deadlift", "Calf raises", "Step-ups", "Glute bridges", "Wall sit"],
  back: ["Bent-over rows", "Lat pull-down", "Deadlift", "Seated cable row", "Superman", "Reverse fly", "Face pulls", "Back extension"],
  chest: ["Bench press", "Push-ups", "Incline press", "Chest fly", "Dips", "Cable crossover", "Decline push-ups", "Plank to push-up"],
};

/**
 * Builds the timed routine for a workout: work/rest segments that add up to
 * the workout's duration (mock — real content would come from a backend).
 */
export function getRoutine(ex: Exercise): Move[] {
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
